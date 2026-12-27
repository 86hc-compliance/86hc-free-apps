'use strict';

/* Pure BigInt fixed-point validator (scale = 10^6) matching examples/check_payment.py */
const SCALE = 1000000n;
const SCALE_DIGITS = 6;

function parseScaled(raw) {
  const s = String(raw ?? '').trim();
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) {
    throw new Error(`Invalid decimal value: "${s}"`);
  }
  const neg = s.startsWith('-');
  const clean = neg ? s.slice(1) : s;
  const parts = clean.split('.');
  const intPart = parts[0] || '0';
  const fracRaw = parts[1] || '';
  if (fracRaw.length > SCALE_DIGITS) {
    const padded = fracRaw.slice(0, SCALE_DIGITS);
    const roundDigit = Number(fracRaw[SCALE_DIGITS] || '0');
    let val = BigInt(intPart) * SCALE + BigInt(padded);
    if (roundDigit >= 5) val += 1n;
    return neg ? -val : val;
  }
  const fracPart = fracRaw.padEnd(SCALE_DIGITS, '0');
  const val = BigInt(intPart) * SCALE + BigInt(fracPart);
  return neg ? -val : val;
}

function formatScaled(val) {
  const neg = val < 0n;
  const abs = neg ? -val : val;
  const intPart = abs / SCALE;
  const fracPart = abs % SCALE;
  const sign = neg ? '-' : '';
  if (fracPart === 0n) {
    return sign + intPart.toString();
  }
  const fracStr = fracPart.toString().padStart(SCALE_DIGITS, '0').replace(/0+$/, '');
  return `${sign}${intPart.toString()}.${fracStr}`;
}

function formatWithCommas(decStr) {
  const neg = decStr.startsWith('-');
  const clean = neg ? decStr.slice(1) : decStr;
  const parts = clean.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? '-' : '') + parts.join('.');
}

function validatePayment(bundle, jurisdictionCode, currencyCode, items, options) {
  const opts = options || {};
  const circulatingOnly = Boolean(opts.circulatingOnly);
  const includePolicy = opts.includePolicy !== false;
  const jCode = String(jurisdictionCode || '').toUpperCase();
  const cCode = String(currencyCode || '').toUpperCase();

  if (!Array.isArray(items) || items.length === 0) {
    return {
      valid: false,
      jurisdiction_code: jCode,
      currency_code: cCode,
      rule_origin: null,
      inherited_from_code: null,
      total_amount: '0',
      violations: [{
        code: 'EMPTY_PAYMENT',
        message: 'Payment must contain at least one banknote or coin item.',
      }],
      warnings: [],
      policy_advisory: null,
    };
  }

  const pairKey = `${jCode}|${cCode}`;
  const rows = (bundle.rules_by_pair && bundle.rules_by_pair[pairKey]) || [];

  if (rows.length === 0) {
    const subdivs = (bundle.countries || [])
      .filter((c) => c.parent_code === jCode && Number(c.is_subdivision) === 1)
      .map((c) => c.code)
      .sort();
    const ccRow = (bundle.country_currencies || [])
      .find((m) => m.jurisdiction_code === jCode && m.currency_code === cCode);
    let violation;
    if (subdivs.length > 0) {
      violation = {
        code: 'NO_RULES_FOUND',
        subdivisions: subdivs,
        message: `Rules for (${jCode}, ${cCode}) diverge at subdivision level. Query one of: ${subdivs.join(', ')}.`,
      };
    } else if (ccRow && ccRow.tender_status === 'customary_tender') {
      violation = {
        code: 'NO_RULES_FOUND',
        tender_status: 'customary_tender',
        message: `(${jCode}, ${cCode}) is recorded as 'customary_tender' (not statutory legal tender); no statutory denomination cap rules apply.`,
      };
    } else {
      violation = {
        code: 'NO_RULES_FOUND',
        message: `No direct or inherited legal tender rules found for (${jCode}, ${cCode}).`,
      };
    }
    return {
      valid: false,
      jurisdiction_code: jCode,
      currency_code: cCode,
      rule_origin: null,
      inherited_from_code: null,
      total_amount: '0',
      violations: [violation],
      warnings: [],
      policy_advisory: null,
    };
  }

  const ruleOrigin = rows[0].ro || null;
  const inheritedFrom = rows[0].ifc || null;

  const rulesByKey = new Map();
  for (const r of rows) {
    const dKey = formatScaled(parseScaled(r.d));
    rulesByKey.set(`${r.i}|${dKey}`, r);
  }

  const violations = [];
  const warnings = [];
  const denomCounts = new Map();
  let totalAmount = 0n;

  for (const item of items) {
    const inst = item.instrument_type;
    const count = Number(item.count);
    let dScaled;
    try {
      dScaled = parseScaled(item.denomination);
    } catch {
      violations.push({
        code: 'INVALID_DENOMINATION',
        message: `Invalid denomination "${item.denomination}".`,
      });
      continue;
    }
    const dKey = formatScaled(dScaled);
    if (!Number.isInteger(count) || count <= 0) {
      violations.push({
        code: 'INVALID_COUNT',
        message: `Count must be a positive integer for ${inst} ${dKey}, got ${item.count}.`,
      });
      continue;
    }
    const mapKey = `${inst}|${dKey}`;
    const prev = denomCounts.get(mapKey) || { inst, dScaled, dKey, count: 0 };
    prev.count += count;
    denomCounts.set(mapKey, prev);
    totalAmount += dScaled * BigInt(count);
  }

  const groupCounts = new Map();
  const groupAmounts = new Map();
  const groupRuleSample = new Map();
  const groupLabels = new Map();

  const sortedEntries = Array.from(denomCounts.values()).sort((a, b) => {
    if (a.inst !== b.inst) return a.inst.localeCompare(b.inst);
    return a.dScaled < b.dScaled ? -1 : a.dScaled > b.dScaled ? 1 : 0;
  });

  for (const entry of sortedEntries) {
    const { inst, dScaled, dKey, count } = entry;
    const rule = rulesByKey.get(`${inst}|${dKey}`);
    if (!rule) {
      violations.push({
        code: 'UNKNOWN_DENOMINATION',
        instrument_type: inst,
        denomination: dKey,
        message: `Denomination ${inst} ${dKey} is not defined in rules for (${jCode}, ${cCode}).`,
      });
      continue;
    }

    const amount = dScaled * BigInt(count);
    const ltype = rule.lt;
    const lscope = rule.ls;
    const lgroup = rule.lg;
    const lval = rule.lv !== undefined && rule.lv !== null && rule.lv !== '' ? parseScaled(rule.lv) : null;
    const lunit = rule.lu || '';
    const label = rule.dl || dKey;
    const circStatus = rule.cs || 'circulating';

    if (circStatus === 'withdrawn_still_legal_tender') {
      if (circulatingOnly) {
        violations.push({
          code: 'WITHDRAWN_NOT_CIRCULATING',
          instrument_type: inst,
          denomination: dKey,
          denomination_label: label,
          legal_basis: rule.lb,
          message: `${label} (${inst}) is withdrawn from active circulation in ${jCode} (excluded by circulating-only filter).`,
        });
      } else {
        warnings.push({
          code: 'WITHDRAWN_STILL_LEGAL_TENDER',
          instrument_type: inst,
          denomination: dKey,
          denomination_label: label,
          legal_basis: rule.lb,
          message: `${label} (${inst}) is withdrawn from new issuance in ${jCode} but retains statutory legal tender status.`,
        });
      }
    } else if (circStatus === 'commemorative_legal_tender') {
      if (circulatingOnly) {
        violations.push({
          code: 'COMMEMORATIVE_NOT_CIRCULATING',
          instrument_type: inst,
          denomination: dKey,
          denomination_label: label,
          legal_basis: rule.lb,
          message: `${label} (${inst}) is commemorative legal tender in ${jCode}, not regular circulating cash (excluded by circulating-only filter).`,
        });
      } else {
        warnings.push({
          code: 'COMMEMORATIVE_LEGAL_TENDER',
          instrument_type: inst,
          denomination: dKey,
          denomination_label: label,
          legal_basis: rule.lb,
          message: `${label} (${inst}) holds commemorative legal tender status in ${jCode} and may not be commonly accepted in retail circulation.`,
        });
      }
    } else if (circStatus === 'demonetized') {
      violations.push({
        code: 'DEMONETIZED',
        instrument_type: inst,
        denomination: dKey,
        denomination_label: label,
        legal_basis: rule.lb,
        message: `${label} (${inst}) is demonetized in ${jCode}.`,
      });
    }

    if (ltype === 'not_legal_tender') {
      violations.push({
        code: 'NOT_LEGAL_TENDER',
        instrument_type: inst,
        denomination: dKey,
        denomination_label: label,
        count: String(count),
        legal_basis: rule.lb,
        message: `${label} (${inst}) is NOT legal tender in ${jCode}.`,
      });
    } else if (ltype === 'unlimited') {
      continue;
    } else if (ltype === 'delegated_to_authority') {
      warnings.push({
        code: 'DELEGATED_STATUTORY_LIMIT',
        instrument_type: inst,
        denomination: dKey,
        denomination_label: label,
        legal_basis: rule.lb,
        message: `${label} (${inst}) acceptance limit in ${jCode} is delegated by primary statute to central bank directives or subordinate regulations.`,
      });
      continue;
    } else if (lscope === 'per_denomination' && lval !== null) {
      if (ltype === 'max_count' && BigInt(count) * SCALE > lval) {
        violations.push({
          code: 'EXCEEDS_PER_DENOMINATION_COUNT',
          instrument_type: inst,
          denomination: dKey,
          denomination_label: label,
          actual: String(count),
          limit: formatScaled(lval),
          unit: lunit,
          legal_basis: rule.lb,
          message: `${label} count ${count} exceeds per-denomination limit of ${formatScaled(lval)} ${lunit}.`,
        });
      } else if (ltype === 'max_amount' && amount > lval) {
        violations.push({
          code: 'EXCEEDS_PER_DENOMINATION_AMOUNT',
          instrument_type: inst,
          denomination: dKey,
          denomination_label: label,
          actual: formatScaled(amount),
          limit: formatScaled(lval),
          unit: lunit,
          legal_basis: rule.lb,
          message: `${label} total ${formatScaled(amount)} ${cCode} exceeds per-denomination limit of ${formatScaled(lval)} ${lunit}.`,
        });
      }
    } else if (lscope === 'per_transaction_total' && lgroup) {
      groupCounts.set(lgroup, (groupCounts.get(lgroup) || 0) + count);
      groupAmounts.set(lgroup, (groupAmounts.get(lgroup) || 0n) + amount);
      groupRuleSample.set(lgroup, rule);
      const labels = groupLabels.get(lgroup) || [];
      labels.push(`${count}×${label}`);
      groupLabels.set(lgroup, labels);
    }
  }

  for (const lgroup of Array.from(groupRuleSample.keys()).sort()) {
    const rule = groupRuleSample.get(lgroup);
    const ltype = rule.lt;
    const lval = parseScaled(rule.lv);
    const lunit = rule.lu || '';
    const gCount = groupCounts.get(lgroup) || 0;
    const gAmount = groupAmounts.get(lgroup) || 0n;
    const gLabels = (groupLabels.get(lgroup) || []).join(', ');
    if (ltype === 'max_count' && BigInt(gCount) * SCALE > lval) {
      violations.push({
        code: 'EXCEEDS_GROUP_COUNT',
        limit_group: lgroup,
        items: groupLabels.get(lgroup) || [],
        actual: String(gCount),
        limit: formatScaled(lval),
        unit: lunit,
        legal_basis: rule.lb,
        message: `Group '${lgroup}' (${gLabels}) count ${gCount} exceeds combined limit of ${formatScaled(lval)} ${lunit}.`,
      });
    } else if (ltype === 'max_amount' && gAmount > lval) {
      violations.push({
        code: 'EXCEEDS_GROUP_AMOUNT',
        limit_group: lgroup,
        items: groupLabels.get(lgroup) || [],
        actual: formatScaled(gAmount),
        limit: formatScaled(lval),
        unit: lunit,
        legal_basis: rule.lb,
        message: `Group '${lgroup}' (${gLabels}) total ${formatScaled(gAmount)} ${cCode} exceeds combined limit of ${formatScaled(lval)} ${lunit}.`,
      });
    }
  }

  const result = {
    valid: violations.length === 0,
    jurisdiction_code: jCode,
    currency_code: cCode,
    rule_origin: ruleOrigin,
    inherited_from_code: inheritedFrom,
    total_amount: formatScaled(totalAmount),
    violations,
    warnings,
    policy_advisory: null,
  };

  if (includePolicy && Array.isArray(bundle.policies)) {
    let pol = bundle.policies.find((p) => p.jurisdiction_code === jCode && p.currency_code === cCode);
    if (!pol && inheritedFrom) {
      pol = bundle.policies.find((p) => p.jurisdiction_code === inheritedFrom && p.currency_code === cCode);
    }
    if (pol) {
      const amlRaw = pol.aml_cash_limit_amount;
      const amlCur = pol.aml_cash_limit_currency;
      const amlOp = pol.aml_cash_limit_operator;
      const retRaw = pol.retail_cash_mandatory_cap_amount;
      const retCur = pol.retail_cash_mandatory_cap_currency;

      let exceedsAml = false;
      if (amlRaw !== null && amlRaw !== undefined && amlCur === cCode) {
        const amlScaled = parseScaled(amlRaw);
        exceedsAml = amlOp === 'lt' ? totalAmount >= amlScaled : totalAmount > amlScaled;
      }

      let exceedsRet = false;
      if (retRaw !== null && retRaw !== undefined && retCur === cCode) {
        exceedsRet = totalAmount > parseScaled(retRaw);
      }

      result.policy_advisory = {
        policy_jurisdiction_code: pol.jurisdiction_code,
        policy_status: pol.policy_status,
        retail_cash_mandatory: pol.retail_cash_mandatory,
        retail_cash_mandatory_cap_amount: retRaw !== null && retRaw !== undefined ? formatScaled(parseScaled(retRaw)) : null,
        retail_cash_mandatory_cap_currency: retCur || null,
        exceeds_retail_mandatory_cap: exceedsRet,
        aml_cash_limit_amount: amlRaw !== null && amlRaw !== undefined ? formatScaled(parseScaled(amlRaw)) : null,
        aml_cash_limit_currency: amlCur || null,
        aml_cash_limit_operator: amlOp || null,
        aml_cash_limit_scope: pol.aml_cash_limit_scope || null,
        exceeds_aml_cash_limit: exceedsAml,
        effective_date: pol.effective_date || null,
        legal_basis: pol.legal_basis || null,
        source_url: pol.source_url || null,
      };

      if (exceedsAml && pol.policy_status === 'in_force') {
        const opSym = amlOp === 'lt' ? '<' : '≤';
        result.warnings.push({
          code: 'AML_CASH_LIMIT_EXCEEDED',
          actual: formatScaled(totalAmount),
          limit: formatScaled(parseScaled(amlRaw)),
          operator: amlOp,
          scope: pol.aml_cash_limit_scope,
          legal_basis: pol.legal_basis,
          message: `Advisory: Total ${formatScaled(totalAmount)} ${cCode} exceeds the separate AML/tax cash payment threshold (${opSym} ${formatScaled(parseScaled(amlRaw))} ${amlCur}, scope: ${pol.aml_cash_limit_scope}) in ${pol.jurisdiction_code}. This does not alter statutory denomination legal tender status.`,
        });
      }
    }
  }

  return result;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { validatePayment, parseScaled, formatScaled };
}

/* Browser Application Controller */
if (typeof document !== 'undefined') {
  const APA_CITATION = 'HC BUSINESS LIMITED (86HC Research). (2026). Global Legal Tender Limits (Version 1.0.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.25626666';
  const BIBTEX_CITATION = `@dataset{86hc_global_legal_tender_2026,
  author    = {{HC BUSINESS LIMITED (86HC Research)}},
  title     = {Global Legal Tender Limits},
  year      = {2026},
  version   = {1.0.0},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.25626666},
  url       = {https://doi.org/10.5281/zenodo.25626666}
}`;

  const state = {
    bundle: null,
    countryByCode: new Map(),
    currencyByCode: new Map(),
    mappingsByJurisdiction: new Map(),
    policiesByJurisdiction: new Map(),
    inheritanceByPair: new Map(),
    filter: 'all',
    search: '',
    selectedCode: 'HK',
    selectedCurrency: 'HKD',
    valItems: [],
    policySortKey: 'jurisdiction_code',
    policySortDir: 1,
    citeMode: 'apa',
  };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw) {
    const s = String(raw || '').trim();
    if (/^https?:\/\//i.test(s)) return s;
    return '';
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || 'Copied to clipboard');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(label || 'Copied to clipboard');
    }
  }

  function retailRuleLabel(val) {
    if (val === 'mandatory') return 'Mandatory';
    if (val === 'mandatory_with_exemptions') return 'Mandatory (w/ exemptions)';
    if (val === 'contractual_opt_out_allowed') return 'Opt-out allowed';
    return val || '—';
  }

  function policyStatusBadge(status) {
    if (status === 'in_force') return '<span class="badge badge-ok">In Force</span>';
    if (status === 'enacted_pending') return '<span class="badge badge-warn">Enacted (Pending)</span>';
    return `<span class="badge">${esc(status || 'Unknown')}</span>`;
  }

  function limitSummary(r) {
    if (r.lt === 'unlimited') return '<span class="badge badge-ok">Unlimited</span>';
    if (r.lt === 'not_legal_tender') return '<span class="badge badge-err">Not Legal Tender</span>';
    if (r.lt === 'delegated_to_authority') return '<span class="badge badge-warn">Delegated</span>';
    const valStr = r.lv ? formatWithCommas(formatScaled(parseScaled(r.lv))) : '';
    const scopeText = r.ls === 'per_transaction_total' ? 'combined' : 'per denom.';
    const unitText = r.lu || (r.lt === 'max_count' ? 'coins' : '');
    const grp = r.lg ? ` <span class="note-text mono">(${esc(r.lg)})</span>` : '';
    return `<span class="num" style="font-weight:500;">Max ${esc(valStr)} ${esc(unitText)}</span> <span class="note-text">(${scopeText})</span>${grp}`;
  }

  function verificationLabel(vt) {
    if (vt === 'primary_statute_verbatim') return 'Primary Statute';
    if (vt === 'monetary_treaty') return 'Monetary Treaty';
    if (vt === 'secondary_compilation') return 'Secondary Source';
    return vt || '—';
  }

  function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.hidden = panel.id !== `panel-${tabId}`;
    });
  }

  function indexBundle(bundle) {
    state.bundle = bundle;
    state.countryByCode.clear();
    state.currencyByCode.clear();
    state.mappingsByJurisdiction.clear();
    state.policiesByJurisdiction.clear();
    state.inheritanceByPair.clear();

    for (const c of bundle.countries) state.countryByCode.set(c.code, c);
    for (const cur of bundle.currencies) state.currencyByCode.set(cur.code, cur);
    for (const m of bundle.country_currencies) {
      const list = state.mappingsByJurisdiction.get(m.jurisdiction_code) || [];
      list.push(m);
      state.mappingsByJurisdiction.set(m.jurisdiction_code, list);
    }
    for (const p of bundle.policies) {
      const list = state.policiesByJurisdiction.get(p.jurisdiction_code) || [];
      list.push(p);
      state.policiesByJurisdiction.set(p.jurisdiction_code, list);
    }
    for (const inh of bundle.inheritance) {
      state.inheritanceByPair.set(`${inh.jurisdiction_code}|${inh.currency_code}`, inh);
    }

    const s = bundle.meta.summary || {};
    document.getElementById('kpiJurisdictions').textContent = (s.total_jurisdictions || bundle.countries.length).toLocaleString('en-US');
    document.getElementById('kpiCurrencies').textContent = (s.currencies_total || bundle.currencies.length).toLocaleString('en-US');
    document.getElementById('kpiRules').textContent = (bundle.meta.effective_rules_count || 0).toLocaleString('en-US');
    document.getElementById('kpiDirect').textContent = (bundle.meta.direct_rules_count || 0).toLocaleString('en-US');
    document.getElementById('kpiPolicies').textContent = (bundle.policies.length).toLocaleString('en-US');
  }

  function jurisdictionMatchesFilter(c) {
    const pols = state.policiesByJurisdiction.get(c.code) || [];
    const maps = state.mappingsByJurisdiction.get(c.code) || [];
    if (state.filter === 'policy' && pols.length === 0) return false;
    if (state.filter === 'mandatory' && !pols.some((p) => p.retail_cash_mandatory_cap_amount !== null && p.retail_cash_mandatory_cap_amount !== undefined)) return false;
    if (state.filter === 'aml' && !pols.some((p) => p.aml_cash_limit_amount !== null && p.aml_cash_limit_amount !== undefined)) return false;
    if (state.filter === 'inherited' && !maps.some((m) => state.inheritanceByPair.has(`${c.code}|${m.currency_code}`))) return false;

    const q = state.search.trim().toLowerCase();
    if (!q) return true;
    const ccyText = maps.map((m) => m.currency_code.toLowerCase()).join(' ');
    return c.code.toLowerCase().includes(q)
      || (c.name_en || '').toLowerCase().includes(q)
      || (c.name_zh || '').toLowerCase().includes(q)
      || (c.alpha3 || '').toLowerCase().includes(q)
      || ccyText.includes(q);
  }

  function renderJurisdictionList() {
    const listEl = document.getElementById('jList');
    const countEl = document.getElementById('jCount');
    const matches = state.bundle.countries
      .filter(jurisdictionMatchesFilter)
      .sort((a, b) => a.name_en.localeCompare(b.name_en));

    countEl.textContent = `${matches.length} ${matches.length === 1 ? 'jurisdiction' : 'jurisdictions'} shown`;
    if (matches.length === 0) {
      listEl.innerHTML = '<div class="empty-state">No matching jurisdictions.</div>';
      return;
    }

    listEl.innerHTML = matches.map((c) => {
      const maps = state.mappingsByJurisdiction.get(c.code) || [];
      const primaryCcy = maps.find((m) => Number(m.is_primary) === 1)?.currency_code || maps[0]?.currency_code || '—';
      const active = c.code === state.selectedCode ? ' active' : '';
      return `<button class="jurisdiction-item${active}" type="button" role="option" aria-selected="${c.code === state.selectedCode}" data-code="${esc(c.code)}">
        <div class="j-main">
          <div class="j-name">${esc(c.name_en)}</div>
          <div class="j-sub">${esc(primaryCcy)}${c.is_subdivision ? ' · Subdivision' : ''}</div>
        </div>
        <span class="j-code">${esc(c.code)}</span>
      </button>`;
    }).join('');
  }

  function selectJurisdiction(code, preferredCurrency) {
    const c = state.countryByCode.get(code);
    if (!c) return;
    state.selectedCode = code;
    const maps = state.mappingsByJurisdiction.get(code) || [];
    if (preferredCurrency && maps.some((m) => m.currency_code === preferredCurrency)) {
      state.selectedCurrency = preferredCurrency;
    } else {
      state.selectedCurrency = maps.find((m) => Number(m.is_primary) === 1)?.currency_code || maps[0]?.currency_code || '';
    }
    renderJurisdictionList();
    renderJurisdictionDetail();
  }

  function renderJurisdictionDetail() {
    const container = document.getElementById('jDetail');
    const c = state.countryByCode.get(state.selectedCode);
    if (!c) {
      container.innerHTML = '<div class="empty-state">Select a jurisdiction to inspect statutory rules.</div>';
      return;
    }

    const maps = state.mappingsByJurisdiction.get(c.code) || [];
    const curCode = state.selectedCurrency;
    const curObj = state.currencyByCode.get(curCode);
    const activeMap = maps.find((m) => m.currency_code === curCode) || maps[0];
    const pairKey = curCode ? `${c.code}|${curCode}` : '';
    const rules = pairKey ? (state.bundle.rules_by_pair[pairKey] || []) : [];
    const inh = pairKey ? state.inheritanceByPair.get(pairKey) : null;
    const pols = state.policiesByJurisdiction.get(c.code) || [];
    const pol = pols.find((p) => p.currency_code === curCode) || pols[0] || null;
    const subdivs = state.bundle.countries.filter((x) => x.parent_code === c.code && Number(x.is_subdivision) === 1);

    const ccyButtons = maps.length > 1
      ? `<div class="currency-switch">${maps.map((m) => `<button class="pill-btn${m.currency_code === curCode ? ' active' : ''}" type="button" data-cur="${esc(m.currency_code)}"><span class="mono">${esc(m.currency_code)}</span> (${esc(m.tender_status.replace(/_/g, ' '))})</button>`).join('')}</div>`
      : '';

    const subdivHtml = subdivs.length > 0
      ? `<div class="callout callout-warn">
          <strong>Subdivision divergence:</strong> Legal tender rules in ${esc(c.name_en)} diverge across sub-jurisdictions. Select one to inspect exact statutes:
          <div class="currency-switch">${subdivs.map((sd) => `<button class="btn btn-sm" type="button" data-jump="${esc(sd.code)}"><span class="mono">${esc(sd.code)}</span> ${esc(sd.name_en)}</button>`).join('')}</div>
        </div>`
      : '';

    const inhHtml = inh
      ? `<div class="callout">
          <strong>Inherited from <span class="mono">${esc(inh.source_jurisdiction_code)}</span>:</strong> ${esc(inh.inheritance_basis || '')}
          ${safeUrl(inh.source_url) ? ` &middot; <a href="${esc(safeUrl(inh.source_url))}" target="_blank" rel="noopener noreferrer">Official source</a>` : ''}
          ${inh.last_verified ? ` <span class="note-text">(Verified ${esc(inh.last_verified)})</span>` : ''}
        </div>`
      : '';

    let policyHtml = '';
    if (pol) {
      const retCap = pol.retail_cash_mandatory_cap_amount !== null && pol.retail_cash_mandatory_cap_amount !== undefined
        ? `${formatWithCommas(formatScaled(parseScaled(pol.retail_cash_mandatory_cap_amount)))} ${pol.retail_cash_mandatory_cap_currency || pol.currency_code}`
        : 'No statutory cap';
      const amlOp = pol.aml_cash_limit_operator === 'lt' ? '< ' : (pol.aml_cash_limit_operator === 'lte' ? '≤ ' : '');
      const amlCap = pol.aml_cash_limit_amount !== null && pol.aml_cash_limit_amount !== undefined
        ? `${amlOp}${formatWithCommas(formatScaled(parseScaled(pol.aml_cash_limit_amount)))} ${pol.aml_cash_limit_currency || pol.currency_code}`
        : 'None recorded';

      policyHtml = `<div class="panel-sub" style="margin-top: 16px;">
        <div class="toolbar">
          <strong style="font-size: 14px; font-weight: 600;">Retail Cash Acceptance &amp; AML Ceiling (Separate Policy Layer)</strong>
          ${policyStatusBadge(pol.policy_status)}
        </div>
        <div class="meta-grid" style="margin-top: 10px;">
          <div class="meta-box">
            <div class="meta-k">Retail Cash Rule</div>
            <div class="meta-v">${esc(retailRuleLabel(pol.retail_cash_mandatory))}</div>
          </div>
          <div class="meta-box">
            <div class="meta-k">Mandatory Retail Cap</div>
            <div class="meta-v num">${esc(retCap)}</div>
          </div>
          <div class="meta-box">
            <div class="meta-k">AML / Tax Cash Ceiling</div>
            <div class="meta-v num">${esc(amlCap)}</div>
          </div>
          <div class="meta-box">
            <div class="meta-k">Effective Date</div>
            <div class="meta-v num">${esc(pol.effective_date || '—')}</div>
          </div>
        </div>
        <p class="note-text" style="margin-top: 10px;">
          <strong>Legal basis:</strong> ${esc(pol.legal_basis || '—')}
          ${pol.aml_cash_limit_scope ? ` &middot; <strong>Scope:</strong> ${esc(pol.aml_cash_limit_scope)}` : ''}
          ${safeUrl(pol.source_url) ? ` &middot; <a href="${esc(safeUrl(pol.source_url))}" target="_blank" rel="noopener noreferrer">Official source</a>` : ''}
        </p>
        ${pol.notes ? `<p class="note-text">${esc(pol.notes)}</p>` : ''}
      </div>`;
    }

    let rulesHtml = '';
    if (rules.length > 0) {
      rulesHtml = `<div class="table-wrap" style="margin-top: 16px;">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Denomination</th>
              <th>Status</th>
              <th>Statutory Limit</th>
              <th>Origin / Source</th>
              <th>Legal Basis</th>
            </tr>
          </thead>
          <tbody>
            ${rules.map((r) => {
              const srcLink = safeUrl(r.su);
              const originBadge = r.ro === 'inherited'
                ? `<span class="badge">Inherited (${esc(r.ifc || 'Union')})</span>`
                : '<span class="badge badge-ok">Direct</span>';
              const statusBadge = r.cs === 'circulating'
                ? '<span class="note-text">Circulating</span>'
                : `<span class="badge badge-warn">${esc(String(r.cs).replace(/_/g, ' '))}</span>`;
              return `<tr>
                <td>${esc(r.i === 'banknote' ? 'Banknote' : (r.i === 'coin' ? 'Coin' : r.i))}</td>
                <td class="num" style="font-weight: 500; white-space: nowrap;">${esc(r.dl || r.d)}</td>
                <td>${statusBadge}</td>
                <td>${limitSummary(r)}</td>
                <td>${originBadge}<div class="note-text">${esc(verificationLabel(r.vt))}</div></td>
                <td>
                  <div>${esc(r.lb || '—')}</div>
                  ${r.ed ? `<div class="note-text num">Effective: ${esc(r.ed)}</div>` : ''}
                  ${srcLink ? `<div class="note-text"><a href="${esc(srcLink)}" target="_blank" rel="noopener noreferrer">Primary statute</a></div>` : ''}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
    } else if (subdivs.length === 0) {
      const statusMsg = activeMap?.tender_status === 'customary_tender'
        ? `This currency pair is classified as customary tender rather than statutory legal tender.`
        : `No direct or inherited denomination rules are recorded for this jurisdiction.`;
      rulesHtml = `<div class="callout">${esc(statusMsg)}</div>`;
    }

    container.innerHTML = `
      <div class="detail-header">
        <div>
          <h2 class="detail-title">${esc(c.name_en)}</h2>
          <p class="detail-subtitle">
            <span class="mono">${esc(c.code)}</span>${c.alpha3 ? ` &middot; <span class="mono">${esc(c.alpha3)}</span>` : ''}${curObj ? ` &middot; ${esc(curObj.name_en)} (<span class="mono">${esc(curObj.code)}</span>)` : ''}
          </p>
          ${ccyButtons}
        </div>
        <div class="toolbar-group">
          ${rules.length > 0 ? `<button class="btn btn-primary btn-sm" type="button" id="openInValidatorBtn">Test in Validator</button>` : ''}
        </div>
      </div>

      <div class="meta-grid">
        <div class="meta-box">
          <div class="meta-k">ISO 3166 Code</div>
          <div class="meta-v mono">${esc(c.code)}</div>
        </div>
        <div class="meta-box">
          <div class="meta-k">Primary Currency</div>
          <div class="meta-v">${activeMap ? `<span class="mono">${esc(activeMap.currency_code)}</span> ${curObj ? esc(curObj.symbol || '') : ''}` : 'None'}</div>
        </div>
        <div class="meta-box">
          <div class="meta-k">Tender Status</div>
          <div class="meta-v">${activeMap ? esc(activeMap.tender_status.replace(/_/g, ' ')) : 'No universal currency'}</div>
        </div>
        <div class="meta-box">
          <div class="meta-k">Denominations Listed</div>
          <div class="meta-v num">${rules.length}</div>
        </div>
      </div>

      ${subdivHtml}
      ${inhHtml}
      ${policyHtml}
      ${rulesHtml}
    `;

    container.querySelectorAll('[data-cur]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedCurrency = btn.dataset.cur;
        renderJurisdictionDetail();
      });
    });
    container.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => selectJurisdiction(btn.dataset.jump, state.selectedCurrency));
    });
    const testBtn = document.getElementById('openInValidatorBtn');
    if (testBtn) {
      testBtn.addEventListener('click', () => {
        loadValidatorPair(c.code, curCode);
        switchTab('validator');
      });
    }
  }

  /* Validator UI */
  function populateValidatorJurisdictions() {
    const selJ = document.getElementById('valJurisdiction');
    const jCodes = Array.from(new Set(Object.keys(state.bundle.rules_by_pair).map((k) => k.split('|')[0])))
      .sort((a, b) => {
        const na = state.countryByCode.get(a)?.name_en || a;
        const nb = state.countryByCode.get(b)?.name_en || b;
        return na.localeCompare(nb);
      });
    selJ.innerHTML = jCodes.map((code) => {
      const c = state.countryByCode.get(code);
      return `<option value="${esc(code)}">${esc(c ? c.name_en : code)} (${esc(code)})</option>`;
    }).join('');
  }

  function populateValidatorCurrencies(jCode, preferredCurrency) {
    const selC = document.getElementById('valCurrency');
    const ccys = Object.keys(state.bundle.rules_by_pair)
      .filter((k) => k.startsWith(`${jCode}|`))
      .map((k) => k.split('|')[1])
      .sort();
    selC.innerHTML = ccys.map((cur) => {
      const co = state.currencyByCode.get(cur);
      return `<option value="${esc(cur)}">${esc(cur)} — ${esc(co ? co.name_en : cur)}</option>`;
    }).join('');
    if (preferredCurrency && ccys.includes(preferredCurrency)) {
      selC.value = preferredCurrency;
    }
  }

  function getPairRules(jCode, cCode) {
    return state.bundle.rules_by_pair[`${jCode}|${cCode}`] || [];
  }

  function renderValidatorItems() {
    const jCode = document.getElementById('valJurisdiction').value;
    const cCode = document.getElementById('valCurrency').value;
    const rules = getPairRules(jCode, cCode);
    const wrap = document.getElementById('valItems');

    if (state.valItems.length === 0) {
      wrap.innerHTML = '<div class="note-text">No items yet. Click "+ Add Item" or pick a scenario.</div>';
      return;
    }

    const optionsHtml = rules.map((r) => {
      const val = `${r.i}|${formatScaled(parseScaled(r.d))}`;
      return `<option value="${esc(val)}">${esc(r.dl || r.d)} (${esc(r.i)})</option>`;
    }).join('');

    wrap.innerHTML = state.valItems.map((it, idx) => {
      const curVal = `${it.instrument_type}|${formatScaled(parseScaled(it.denomination))}`;
      return `<div class="item-row" data-idx="${idx}">
        <select class="select item-denom" aria-label="Denomination">${optionsHtml.replace(`value="${curVal}"`, `value="${curVal}" selected`)}</select>
        <input class="input item-count num" type="number" min="1" step="1" value="${esc(it.count)}" aria-label="Quantity">
        <button class="btn btn-sm item-remove" type="button" aria-label="Remove item">Remove</button>
      </div>`;
    }).join('');

    wrap.querySelectorAll('.item-row').forEach((row) => {
      const idx = Number(row.dataset.idx);
      row.querySelector('.item-denom').addEventListener('change', (e) => {
        const [inst, denom] = e.target.value.split('|');
        state.valItems[idx].instrument_type = inst;
        state.valItems[idx].denomination = denom;
      });
      row.querySelector('.item-count').addEventListener('input', (e) => {
        state.valItems[idx].count = e.target.value;
      });
      row.querySelector('.item-remove').addEventListener('click', () => {
        state.valItems.splice(idx, 1);
        renderValidatorItems();
        runValidation();
      });
    });
  }

  function loadValidatorPair(jCode, cCode, customItems) {
    populateValidatorCurrencies(jCode, cCode);
    document.getElementById('valJurisdiction').value = jCode;
    populateValidatorCurrencies(jCode, cCode);
    const rules = getPairRules(jCode, document.getElementById('valCurrency').value);
    if (customItems) {
      state.valItems = customItems.map((x) => ({ ...x }));
    } else if (rules.length > 0) {
      const first = rules[0];
      state.valItems = [{ instrument_type: first.i, denomination: formatScaled(parseScaled(first.d)), count: 1 }];
    } else {
      state.valItems = [];
    }
    renderValidatorItems();
    runValidation();
  }

  function runValidation() {
    const jCode = document.getElementById('valJurisdiction').value;
    const cCode = document.getElementById('valCurrency').value;
    const circulatingOnly = document.getElementById('valCirculatingOnly').checked;
    const res = validatePayment(state.bundle, jCode, cCode, state.valItems, {
      circulatingOnly,
      includePolicy: true,
    });
    renderValidationResult(res);
  }

  function renderValidationResult(res) {
    const box = document.getElementById('valResult');
    box.className = `verdict-card ${res.valid ? 'pass' : 'fail'}`;
    const totalFmt = formatWithCommas(res.total_amount);

    const originText = res.rule_origin === 'inherited'
      ? `Inherited from ${res.inherited_from_code}`
      : (res.rule_origin === 'direct' ? 'Direct statute' : '—');

    const findingsHtml = [];
    for (const v of res.violations) {
      findingsHtml.push(`<div class="finding-item" style="border-color: var(--err-border);">
        <span class="finding-code" style="color: var(--err-text);">${esc(v.code)}</span>
        <span>${esc(v.message)}</span>
        ${v.legal_basis ? `<div class="note-text">${esc(v.legal_basis)}</div>` : ''}
      </div>`);
    }
    for (const w of res.warnings) {
      findingsHtml.push(`<div class="finding-item" style="border-color: var(--warn-border);">
        <span class="finding-code" style="color: var(--warn-text);">${esc(w.code)}</span>
        <span>${esc(w.message)}</span>
        ${w.legal_basis ? `<div class="note-text">${esc(w.legal_basis)}</div>` : ''}
      </div>`);
    }

    let policyBox = '';
    if (res.policy_advisory) {
      const pa = res.policy_advisory;
      const amlLine = pa.aml_cash_limit_amount
        ? `${pa.aml_cash_limit_operator === 'lt' ? '<' : '≤'} ${formatWithCommas(pa.aml_cash_limit_amount)} ${pa.aml_cash_limit_currency} (${pa.exceeds_aml_cash_limit ? 'EXCEEDED' : 'within cap'})`
        : 'None recorded';
      const retLine = pa.retail_cash_mandatory_cap_amount
        ? `Mandatory up to ${formatWithCommas(pa.retail_cash_mandatory_cap_amount)} ${pa.retail_cash_mandatory_cap_currency}`
        : retailRuleLabel(pa.retail_cash_mandatory);
      policyBox = `<div class="finding-item" style="margin-top: 12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
          <strong style="font-size:12.5px; font-weight:600;">Separate Policy Advisory (${esc(pa.policy_jurisdiction_code)})</strong>
          ${policyStatusBadge(pa.policy_status)}
        </div>
        <div class="note-text"><strong>Retail cash:</strong> ${esc(retLine)}</div>
        <div class="note-text"><strong>AML/tax cap:</strong> <span class="num">${esc(amlLine)}</span></div>
        ${pa.effective_date ? `<div class="note-text"><strong>Effective:</strong> <span class="num">${esc(pa.effective_date)}</span></div>` : ''}
      </div>`;
    }

    box.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
        <h3 class="verdict-title">${res.valid ? 'PASS — Valid Legal Tender' : 'FAIL — Exceeds Statutory Limit'}</h3>
        <span class="badge mono">${esc(res.jurisdiction_code)} · ${esc(res.currency_code)}</span>
      </div>
      <div class="meta-grid" style="margin-top: 12px;">
        <div class="meta-box" style="background: var(--surface);">
          <div class="meta-k">Total Amount</div>
          <div class="meta-v num">${esc(totalFmt)} ${esc(res.currency_code)}</div>
        </div>
        <div class="meta-box" style="background: var(--surface);">
          <div class="meta-k">Rule Origin</div>
          <div class="meta-v">${esc(originText)}</div>
        </div>
      </div>
      ${findingsHtml.length > 0 ? `<div class="finding-list">${findingsHtml.join('')}</div>` : '<p class="note-text" style="margin-top:12px;">No statutory denomination violations or warnings detected.</p>'}
      ${policyBox}
    `;
  }

  /* Policy Matrix Tab */
  function getFilteredPolicies() {
    const q = document.getElementById('pSearch').value.trim().toLowerCase();
    const st = document.getElementById('pStatus').value;
    const rows = state.bundle.policies.map((p) => {
      const c = state.countryByCode.get(p.jurisdiction_code);
      return {
        ...p,
        jurisdiction_name_en: c ? c.name_en : p.jurisdiction_code,
        retail_cap: p.retail_cash_mandatory_cap_amount !== null && p.retail_cash_mandatory_cap_amount !== undefined ? Number(p.retail_cash_mandatory_cap_amount) : -1,
        aml_cap: p.aml_cash_limit_amount !== null && p.aml_cash_limit_amount !== undefined ? Number(p.aml_cash_limit_amount) : -1,
      };
    }).filter((row) => {
      if (st === 'in_force' && row.policy_status !== 'in_force') return false;
      if (st === 'enacted_pending' && row.policy_status !== 'enacted_pending') return false;
      if (st === 'mandatory_cap' && row.retail_cap < 0) return false;
      if (st === 'aml_cap' && row.aml_cap < 0) return false;
      if (!q) return true;
      return row.jurisdiction_code.toLowerCase().includes(q)
        || row.jurisdiction_name_en.toLowerCase().includes(q)
        || (row.currency_code || '').toLowerCase().includes(q)
        || (row.legal_basis || '').toLowerCase().includes(q);
    });

    const k = state.policySortKey;
    const dir = state.policySortDir;
    rows.sort((a, b) => {
      const va = a[k] ?? '';
      const vb = b[k] ?? '';
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });
    return rows;
  }

  function renderPolicyTable() {
    const tbody = document.getElementById('policyTbody');
    const rows = getFilteredPolicies();
    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No policies match the current filter.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map((p) => {
      const retText = p.retail_cap >= 0
        ? `${formatWithCommas(formatScaled(parseScaled(p.retail_cash_mandatory_cap_amount)))} ${p.retail_cash_mandatory_cap_currency || p.currency_code}`
        : '—';
      const amlOp = p.aml_cash_limit_operator === 'lt' ? '< ' : (p.aml_cash_limit_operator === 'lte' ? '≤ ' : '');
      const amlText = p.aml_cap >= 0
        ? `${amlOp}${formatWithCommas(formatScaled(parseScaled(p.aml_cash_limit_amount)))} ${p.aml_cash_limit_currency || p.currency_code}`
        : '—';
      const src = safeUrl(p.source_url);
      return `<tr>
        <td><button class="pill-btn mono" type="button" data-pjump="${esc(p.jurisdiction_code)}|${esc(p.currency_code)}">${esc(p.jurisdiction_code)}</button></td>
        <td>${esc(p.jurisdiction_name_en)}</td>
        <td class="mono">${esc(p.currency_code)}</td>
        <td>${esc(retailRuleLabel(p.retail_cash_mandatory))}</td>
        <td class="align-right num" style="white-space:nowrap;">${esc(retText)}</td>
        <td class="align-right num" style="white-space:nowrap;">${esc(amlText)}</td>
        <td>${policyStatusBadge(p.policy_status)}</td>
        <td class="num" style="white-space:nowrap;">${esc(p.effective_date || '—')}</td>
        <td>
          <div>${esc(p.legal_basis || '—')}</div>
          ${src ? `<div class="note-text"><a href="${esc(src)}" target="_blank" rel="noopener noreferrer">Official source</a></div>` : ''}
        </td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-pjump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [jc, cc] = btn.dataset.pjump.split('|');
        selectJurisdiction(jc, cc);
        switchTab('explorer');
      });
    });
  }

  function exportPoliciesCsv() {
    const rows = getFilteredPolicies();
    const cols = [
      'jurisdiction_code', 'jurisdiction_name_en', 'currency_code',
      'retail_cash_mandatory', 'retail_cash_mandatory_cap_amount', 'retail_cash_mandatory_cap_currency',
      'aml_cash_limit_operator', 'aml_cash_limit_amount', 'aml_cash_limit_currency', 'aml_cash_limit_scope',
      'policy_status', 'effective_date', 'legal_basis', 'source_url', 'last_verified',
    ];
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [cols.join(',')];
    for (const r of rows) lines.push(cols.map((c) => csvEsc(r[c])).join(','));
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '86hc-global-cash-aml-policies.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(`Exported ${rows.length} policy rows to CSV`);
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.getElementById('themeToggle').textContent = 'Light';
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.getElementById('themeToggle').textContent = 'Dark';
    }
  }

  function wireEvents() {
    document.getElementById('themeToggle').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('jSearch').addEventListener('input', (e) => {
      state.search = e.target.value;
      renderJurisdictionList();
    });

    document.querySelectorAll('#jFilters .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#jFilters .pill-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.filter = btn.dataset.filter;
        renderJurisdictionList();
      });
    });

    document.getElementById('jList').addEventListener('click', (e) => {
      const btn = e.target.closest('.jurisdiction-item');
      if (btn) selectJurisdiction(btn.dataset.code);
    });

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [code, ccy] = btn.dataset.preset.split('|');
        state.filter = 'all';
        state.search = '';
        document.getElementById('jSearch').value = '';
        document.querySelectorAll('#jFilters .pill-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.filter === 'all');
        });
        selectJurisdiction(code, ccy);
        switchTab('explorer');
      });
    });

    const scenarios = {
      FR_500: ['FR', 'EUR', [{ instrument_type: 'banknote', denomination: '500', count: 10 }]],
      DE_51: ['DE', 'EUR', [{ instrument_type: 'coin', denomination: '1', count: 51 }]],
      JP_21: ['JP', 'JPY', [{ instrument_type: 'coin', denomination: '500', count: 21 }]],
      HK_101: ['HK', 'HKD', [{ instrument_type: 'coin', denomination: '1', count: 101 }]],
      IN_1200: ['IN', 'INR', [{ instrument_type: 'banknote', denomination: '1', count: 1200 }]],
      GB_SCT_20: ['GB-SCT', 'GBP', [{ instrument_type: 'banknote', denomination: '20', count: 1 }]],
    };

    document.querySelectorAll('[data-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = scenarios[btn.dataset.scenario];
        if (s) loadValidatorPair(s[0], s[1], s[2]);
      });
    });

    document.getElementById('valJurisdiction').addEventListener('change', (e) => {
      loadValidatorPair(e.target.value);
    });
    document.getElementById('valCurrency').addEventListener('change', (e) => {
      const j = document.getElementById('valJurisdiction').value;
      loadValidatorPair(j, e.target.value);
    });
    document.getElementById('valCirculatingOnly').addEventListener('change', runValidation);
    document.getElementById('addItemBtn').addEventListener('click', () => {
      const j = document.getElementById('valJurisdiction').value;
      const c = document.getElementById('valCurrency').value;
      const rules = getPairRules(j, c);
      if (rules.length > 0) {
        state.valItems.push({ instrument_type: rules[0].i, denomination: formatScaled(parseScaled(rules[0].d)), count: 1 });
        renderValidatorItems();
        runValidation();
      }
    });
    document.getElementById('clearItemsBtn').addEventListener('click', () => {
      state.valItems = [];
      renderValidatorItems();
      runValidation();
    });
    document.getElementById('runValidateBtn').addEventListener('click', runValidation);

    document.getElementById('pSearch').addEventListener('input', renderPolicyTable);
    document.getElementById('pStatus').addEventListener('change', renderPolicyTable);
    document.getElementById('exportPolicyCsvBtn').addEventListener('click', exportPoliciesCsv);

    document.querySelectorAll('#policyTable .th-sort').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.dataset.sort;
        if (state.policySortKey === k) {
          state.policySortDir *= -1;
        } else {
          state.policySortKey = k;
          state.policySortDir = 1;
        }
        renderPolicyTable();
      });
    });

    document.getElementById('citePreview').textContent = APA_CITATION;
    document.getElementById('copyApaBtn').addEventListener('click', () => {
      document.getElementById('citePreview').textContent = APA_CITATION;
      copyText(APA_CITATION, 'APA citation copied');
    });
    document.getElementById('copyBibBtn').addEventListener('click', () => {
      document.getElementById('citePreview').textContent = BIBTEX_CITATION;
      copyText(BIBTEX_CITATION, 'BibTeX citation copied');
    });
  }

  async function init() {
    wireEvents();
    try {
      const resp = await fetch('/data/legal_tender_bundle.json');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const bundle = await resp.json();
      indexBundle(bundle);
      selectJurisdiction('HK', 'HKD');
      populateValidatorJurisdictions();
      loadValidatorPair('FR', 'EUR', [{ instrument_type: 'banknote', denomination: '500', count: 10 }]);
      renderPolicyTable();
    } catch (err) {
      const errEl = document.getElementById('loadError');
      errEl.textContent = `Failed to load legal tender dataset: ${err.message || err}`;
      errEl.hidden = false;
    }
  }

  init();
}

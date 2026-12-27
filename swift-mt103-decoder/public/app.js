'use strict';

/* Pure MT103 parser, rail recommender, and PI wire builder (exported for Node tests) */

const FIELD_LABELS = {
  '121': 'UETR (SWIFT GPI Tracking UUID)',
  '20': 'Sender’s Reference',
  '23B': 'Bank Operation Code',
  '32A': 'Value Date / Currency / Settled Amount',
  '33B': 'Currency / Instructed Amount',
  '50K': 'Ordering Customer (Payer)',
  '50F': 'Ordering Customer (Structured)',
  '50A': 'Ordering Customer (BIC)',
  '52A': 'Ordering Institution',
  '56A': 'Intermediary Institution',
  '57A': 'Account With Institution (Beneficiary Bank)',
  '59': 'Beneficiary Customer',
  '59F': 'Beneficiary Customer (Structured)',
  '70': 'Remittance Information / Payment Purpose',
  '71A': 'Details of Charges (OUR / SHA / BEN)',
  '71F': 'Sender’s Charges',
  '72': 'Sender to Receiver Information',
};

function parseSwiftAmount(rawAmt) {
  const clean = String(rawAmt || '').trim().replace(/\s+/g, '').replace(',', '.');
  if (!/^\d+(?:\.\d+)?$/.test(clean)) return null;
  const parts = clean.split('.');
  const cents = Math.round(Number(parts[0]) * 100 + Number((parts[1] || '').padEnd(2, '0').slice(0, 2)));
  return { text: clean, cents };
}

function fmtMoney(cents) {
  return (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function parseMt103(rawText, hkBanks) {
  const text = String(rawText || '').replace(/\r\n/g, '\n');
  const banks = Array.isArray(hkBanks) ? hkBanks : [];
  const fields = {};
  const diagnostics = [];

  // Extract UETR {121:...}
  const uetrMatch = /\{121:([^}]+)\}/i.exec(text);
  const uetr = uetrMatch ? uetrMatch[1].trim() : null;
  if (uetr) {
    fields['121'] = uetr;
    const validUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uetr);
    if (!validUuid) {
      diagnostics.push({ level: 'warn', code: 'INVALID_UETR', message: `Header {121} UETR "${uetr}" does not match standard 36-character UUID format.` });
    }
  } else {
    diagnostics.push({ level: 'warn', code: 'MISSING_UETR', message: 'No {121:...} UETR tracking reference found. Request the 36-char UUID from the sender if tracing a delayed wire.' });
  }

  // Isolate Block 4 if wrapped in {4: ... -}
  let block4 = text;
  const b4Match = /\{4:\s*\n([\s\S]*?)(?:\n-\}|\}$)/.exec(text);
  if (b4Match) block4 = b4Match[1];

  const lines = block4.split('\n');
  let curTag = null;
  let curLines = [];

  function flush() {
    if (!curTag) return;
    const val = curLines.join('\n').trim();
    if (fields[curTag]) {
      fields[curTag] += '\n' + val;
    } else {
      fields[curTag] = val;
    }
    curTag = null;
    curLines = [];
  }

  for (const line of lines) {
    const m = /^:(\d{2}[A-Z]?):(.*)$/.exec(line);
    if (m) {
      flush();
      curTag = m[1];
      curLines = [m[2]];
    } else if (curTag !== null) {
      if (line.trim() === '-}' || line.trim() === '-') continue;
      curLines.push(line);
    }
  }
  flush();

  // Parse :32A: YYMMDDCCCAMOUNT
  let settled = null;
  if (fields['32A']) {
    const m32 = /^(\d{2})(\d{2})(\d{2})([A-Z]{3})([\d,.]+)$/.exec(fields['32A'].replace(/\s+/g, ''));
    if (m32) {
      const amt = parseSwiftAmount(m32[5]);
      if (amt) {
        settled = {
          valueDate: `20${m32[1]}-${m32[2]}-${m32[3]}`,
          currency: m32[4],
          amountCents: amt.cents,
          amountFormatted: fmtMoney(amt.cents),
        };
      }
    }
  }

  // Parse :33B: CCCAMOUNT
  let instructed = null;
  if (fields['33B']) {
    const m33 = /^([A-Z]{3})([\d,.]+)$/.exec(fields['33B'].replace(/\s+/g, ''));
    if (m33) {
      const amt = parseSwiftAmount(m33[2]);
      if (amt) {
        instructed = {
          currency: m33[1],
          amountCents: amt.cents,
          amountFormatted: fmtMoney(amt.cents),
        };
      }
    }
  }

  // Fee deduction check
  let feeDeductedCents = null;
  if (settled && instructed && settled.currency === instructed.currency) {
    feeDeductedCents = instructed.amountCents - settled.amountCents;
  }

  // Match :57A: against HK bank dictionary
  let matchedBank = null;
  if (fields['57A']) {
    const bicCand = fields['57A'].trim().split(/\s+/)[0].replace(/^\//, '').toUpperCase();
    matchedBank = banks.find((b) => {
      const s = String(b.swift_bic || '').toUpperCase();
      return s === bicCand || (bicCand.length === 8 && s.slice(0, 8) === bicCand) || (s.length === 11 && bicCand.length === 11 && s.slice(0, 8) === bicCand.slice(0, 8) && bicCand.endsWith('XXX'));
    }) || null;
  }

  // Beneficiary :59: checks
  const benRaw = fields['59'] || fields['59F'] || '';
  if (benRaw) {
    const benLines = benRaw.split('\n').map((l) => l.trim()).filter(Boolean);
    const acctLine = benLines[0] && benLines[0].startsWith('/') ? benLines[0].slice(1).trim() : '';
    if (/^HK\d{2}[A-Z0-9]{6,}/i.test(acctLine)) {
      diagnostics.push({
        level: 'err',
        code: 'FAKE_HK_IBAN',
        message: `Beneficiary account "${acctLine}" starts with an "HK" IBAN prefix. Hong Kong banks do NOT use IBAN — enter the 3-digit branch code + account number with the SWIFT BIC.`,
      });
    }
    const nameLines = acctLine ? benLines.slice(1) : benLines;
    const tooLong = nameLines.find((l) => l.length > 35);
    if (tooLong) {
      diagnostics.push({
        level: 'warn',
        code: 'BENEFICIARY_LINE_OVER_35',
        message: `Beneficiary line exceeds 35 SWIFT characters (${tooLong.length} chars). Split across consecutive lines without abbreviating or truncating LIMITED.`,
      });
    }
  }

  // Charges :71A: explanation
  const chargeCode = (fields['71A'] || '').trim().toUpperCase();
  if (chargeCode === 'OUR') {
    diagnostics.push({ level: 'ok', code: 'CHARGE_OUR', message: 'Field :71A: OUR — payer bears sending and correspondent bank charges; beneficiary receives full principal (minor local inward fee may still apply).' });
  } else if (chargeCode === 'SHA') {
    const dedText = feeDeductedCents !== null && feeDeductedCents > 0
      ? ` Detected deduction: ${settled.currency} ${fmtMoney(feeDeductedCents)}.`
      : '';
    diagnostics.push({ level: 'warn', code: 'CHARGE_SHA', message: `Field :71A: SHA — intermediary fees are deducted from principal.${dedText} Record invoice gross and book deductions to Bank Charges.` });
  } else if (chargeCode === 'BEN') {
    diagnostics.push({ level: 'warn', code: 'CHARGE_BEN', message: 'Field :71A: BEN — both sending and intermediary charges are deducted from the wire amount.' });
  }

  // Third-party payer note
  if (fields['50K'] || fields['50F'] || fields['50A']) {
    diagnostics.push({ level: 'ok', code: 'CHECK_THIRD_PARTY_PAYER', message: 'Verify Field :50K: ordering customer matches the buyer on the sales contract to avoid AML third-party payment holds.' });
  }

  return {
    uetr,
    fields,
    settled,
    instructed,
    feeDeductedCents,
    chargeCode: chargeCode || null,
    matchedBank,
    diagnostics,
  };
}

function recommendHkRail(opts) {
  const origin = opts && opts.origin === 'hk_local' ? 'hk_local' : 'cross_border';
  const ccy = String((opts && opts.currency) || 'USD').toUpperCase();

  if (origin === 'hk_local' && (ccy === 'HKD' || ccy === 'CNY')) {
    return {
      rail: 'FPS',
      title: 'FPS — Faster Payment System',
      timeline: 'Real-time (24/7)',
      typicalFee: 'Typically HK$ 0 via business e-banking',
      notes: 'Use FPS ID, email, or HK bank account number for HKD/CNY domestic transfers. For very large corporate sums exceeding bank FPS caps, use CHATS (RTGS).',
    };
  }
  if (origin === 'hk_local' && (ccy === 'USD' || ccy === 'EUR')) {
    return {
      rail: 'CHATS',
      title: 'CHATS (HKMA RTGS) — Local FX Clearing',
      timeline: 'Same day (before ~16:30–17:00 cut-off)',
      typicalFee: 'Typically ~HK$ 50–65 local fee',
      notes: 'Clears locally through HKMA’s designated USD/EUR settlement bank — avoids US/EU correspondent deductions and T+2 SWIFT delays.',
    };
  }
  return {
    rail: 'SWIFT',
    title: 'SWIFT Telegraphic Transfer (ISO 20022 pacs.008)',
    timeline: 'T+1 to T+3 business days',
    typicalFee: 'Bank outward fee + correspondent fee (use 71A: OUR for full receipt)',
    notes: 'Required for cross-border transfers between Hong Kong and overseas/Mainland banks. Provide 8/11-char SWIFT BIC + branch/account number (never IBAN).',
  };
}

function wrap35(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= 35) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function formatPiWireInstructions(opts) {
  const bankName = (opts && opts.bankName) || 'The Hongkong and Shanghai Banking Corporation Limited';
  const swift = (opts && opts.swift) || 'HSBCHKHHHKH';
  const clearing = (opts && opts.clearing) || '004';
  const branch = String((opts && opts.branch) || '').trim();
  const acct = String((opts && opts.account) || '').trim();
  const nameLines = wrap35((opts && opts.beneficiaryName) || '');
  const street = String((opts && opts.street) || '').trim();
  const charge = (opts && opts.charge) === 'SHA' ? 'SHA' : 'OUR';
  const ref = String((opts && opts.reference) || '').trim();

  const fullAcct = [clearing, branch, acct].filter(Boolean).join('-');
  const lines = [
    'BANK WIRE TRANSFER INSTRUCTIONS (HONG KONG)',
    `Beneficiary Name (Field :59:):`,
    ...nameLines.map((l) => `  ${l}`),
    `Beneficiary Account (Field :59:): ${branch}${acct}  (Full clearing ref: ${fullAcct})`,
    'IBAN Notice: Hong Kong banks do not use IBAN.',
    `Beneficiary Bank (Field :57A:): ${bankName}`,
    `SWIFT / BIC Code: ${swift}`,
    `Beneficiary Structured Address: ${street} / City: HONG KONG / Country: HK`,
    `Payment Reference (Field :70:): ${ref || 'Quote Invoice No.'}`,
    charge === 'OUR'
      ? 'Bank Charges (Field :71A: OUR): All bank charges inside and outside Hong Kong must be borne by the Payer.'
      : 'Bank Charges (Field :71A: SHA): Sending bank charges borne by Payer; intermediary and inward charges shared.',
  ];
  return { text: lines.join('\n'), nameLines };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { parseMt103, recommendHkRail, formatPiWireInstructions };
}

/* Browser UI */
if (typeof document !== 'undefined') {
  const SAMPLES = {
    sha: `{1:F01USNYUS33AXXX0001000001}{2:I103HSBCHKHHHKHN}{3:{121:e010b031-59c5-41e9-be4c-6a2f1c7e9b21}}{4:
:20:TXN20261227001
:23B:CRED
:32A:261227USD49965,00
:33B:USD50000,00
:50K:/1234567890
ACME BUYER INC
100 MARKET STREET, SAN FRANCISCO, US
:57A:HSBCHKHHHKH
:59:/808123456838
ALPHA GLOBAL TRADING (H.K.) LIMITED
HONG KONG
:70:INVOICE INV-2026-0088
:71A:SHA
:71F:USD0,00
-}`,
    our: `{1:F01DEUTDEFFAXXX0001000002}{2:I103OCBCHKHHXXXN}{3:{121:b7c2d94e-31a8-4b77-92cd-10f4a8d2e5c9}}{4:
:20:TXN20261227002
:23B:CRED
:32A:261227USD25000,00
:33B:USD25000,00
:50K:/DE89370400440532013000
NORDIC IMPORT GMBH
FRANKFURT, DE
:57A:OCBCHKHHXXX
:59:/301889900123
BETA TECH LIMITED
HONG KONG
:70:PO-2026-4410
:71A:OUR
-}`,
    iban: `{1:F01BNPAFRPPXXX0001000003}{2:I103HSBCHKHHHKHN}{3:{121:91d4c682-0a1e-44fe-a2b1-77e89d001f44}}{4:
:20:ERR20261227003
:23B:CRED
:32A:261227EUR12000,00
:50K:/FR7630006000011234567890189
EURO PARTNER SAS
PARIS, FR
:57A:HSBCHKHHHKH
:59:/HK12HSBC808123456838
GAMMA LOGISTICS LIMITED
:70:INV-7712
:71A:SHA
-}`,
    long59: `{1:F01CITIUS33XXX0001000004}{2:I103BKCHHKHHXXXN}{4:
:20:LNG20261227004
:23B:CRED
:32A:261227USD8500,00
:50K:/99887766
PACIFIC RETAIL LLC
NEW YORK, US
:57A:BKCHHKHHXXX
:59:/875123456789
INTERNATIONAL CROSS-BORDER LOGISTICS AND SUPPLY CHAIN LIMITED
:70:SHIPMENT 2026-99
:71A:OUR
-}`,
  };

  let hkBanks = [];

  function esc(v) {
    return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(label);
    }
  }

  function renderDecode() {
    const raw = document.getElementById('mt103Input').value;
    const res = parseMt103(raw, hkBanks);

    const dedStr = res.feeDeductedCents !== null
      ? `${res.settled.currency} ${fmtMoney(res.feeDeductedCents)}`
      : '—';

    document.getElementById('mtKpis').innerHTML = `
      <div class="kpi-box"><div class="kpi-k">Value Date (:32A:)</div><div class="kpi-v num">${esc(res.settled ? res.settled.valueDate : '—')}</div></div>
      <div class="kpi-box"><div class="kpi-k">Settled Amount</div><div class="kpi-v num">${esc(res.settled ? `${res.settled.currency} ${res.settled.amountFormatted}` : '—')}</div></div>
      <div class="kpi-box"><div class="kpi-k">Fee Deducted (33B−32A)</div><div class="kpi-v num">${esc(dedStr)}</div></div>
      <div class="kpi-box"><div class="kpi-k">Charge Code (:71A:)</div><div class="kpi-v mono">${esc(res.chargeCode || '—')}</div></div>
    `;

    document.getElementById('mtDiags').innerHTML = res.diagnostics.map((d) =>
      `<div class="diag-item ${esc(d.level)}"><strong class="mono">${esc(d.code)}</strong> &mdash; ${esc(d.message)}</div>`
    ).join('');

    const tags = Object.keys(res.fields);
    if (tags.length === 0) {
      document.getElementById('mtFieldsTbody').innerHTML = '<tr><td colspan="3" style="color:var(--text-muted); text-align:center;">No standard MT103 tags detected.</td></tr>';
      return;
    }

    document.getElementById('mtFieldsTbody').innerHTML = tags.map((tag) => {
      const bankExtra = tag === '57A' && res.matchedBank
        ? `<div style="margin-top:4px;"><span class="badge badge-ok">Matched: ${esc(res.matchedBank.short_name)} (Clearing ${esc(res.matchedBank.clearing_code)})</span></div>`
        : '';
      return `<tr>
        <td class="mono" style="font-weight:600; white-space:nowrap;">${tag === '121' ? '{121}' : `:${esc(tag)}:`}</td>
        <td>${esc(FIELD_LABELS[tag] || 'SWIFT Field')}</td>
        <td class="mono" style="white-space:pre-wrap; word-break:break-word;">${esc(res.fields[tag])}${bankExtra}</td>
      </tr>`;
    }).join('');
  }

  function populateBanks() {
    const sel = document.getElementById('piBankSel');
    sel.innerHTML = hkBanks.map((b) => `<option value="${esc(b.swift_bic)}">${esc(b.short_name)} — Clearing ${esc(b.clearing_code)} (${esc(b.swift_bic)})</option>`).join('');
    renderPi();
    renderBankTable();
  }

  function renderPi() {
    const bic = document.getElementById('piBankSel').value;
    const bank = hkBanks.find((b) => b.swift_bic === bic);
    const out = formatPiWireInstructions({
      bankName: bank ? bank.name_en : '',
      swift: bank ? bank.swift_bic : bic,
      clearing: bank ? bank.clearing_code : '',
      branch: document.getElementById('piBranch').value,
      account: document.getElementById('piAcct').value,
      beneficiaryName: document.getElementById('piName').value,
      street: document.getElementById('piStreet').value,
      charge: document.getElementById('piCharge').value,
      reference: document.getElementById('piRef').value,
    });
    document.getElementById('piPreview').textContent = out.text;
    const badge = document.getElementById('piLineBadge');
    badge.textContent = `${out.nameLines.length} :59: ${out.nameLines.length === 1 ? 'line' : 'lines'} (max 35 chars/line)`;
  }

  function renderRail() {
    const res = recommendHkRail({
      origin: document.getElementById('railOrigin').value,
      currency: document.getElementById('railCcy').value,
    });
    document.getElementById('railOutput').innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <h3>${esc(res.title)}</h3>
        <span class="badge mono">${esc(res.rail)}</span>
      </div>
      <p style="margin-top:6px;"><strong>Settlement:</strong> ${esc(res.timeline)} &middot; <strong>Indicative fee:</strong> ${esc(res.typicalFee)}</p>
      <p style="margin-top:6px;">${esc(res.notes)}</p>`;
  }

  function renderBankTable() {
    const q = document.getElementById('bankSearch').value.trim().toLowerCase();
    const list = hkBanks.filter((b) => !q
      || (b.clearing_code || '').toLowerCase().includes(q)
      || (b.swift_bic || '').toLowerCase().includes(q)
      || (b.name_en || '').toLowerCase().includes(q)
      || (b.short_name || '').toLowerCase().includes(q));

    document.getElementById('bankTbody').innerHTML = list.map((b) => {
      const portal = String(b.onboarding_portal_url || '').replace(/^https:\/\/www\.86hc\.com\/(?!en\/|tc\/)/, 'https://www.86hc.com/en/');
      const guide = String(b.guide_url || '').replace(/^https:\/\/www\.86hc\.com\/(?!en\/|tc\/)/, 'https://www.86hc.com/en/');
      return `<tr>
        <td><button class="pill-btn mono copy-chip" type="button" data-copy="${esc(b.clearing_code)}">${esc(b.clearing_code)}</button></td>
        <td><button class="pill-btn mono copy-chip" type="button" data-copy="${esc(b.swift_bic)}">${esc(b.swift_bic)}</button></td>
        <td><div style="font-weight:500;">${esc(b.name_en)}</div><div style="font-size:12px; color:var(--text-muted);">${esc(b.short_name)}</div></td>
        <td>${esc(b.category)}</td>
        <td>
          ${portal ? `<a href="${esc(portal)}" target="_blank" rel="noopener noreferrer">Portal</a>` : ''}
          ${guide ? ` &middot; <a href="${esc(guide)}" target="_blank" rel="noopener noreferrer">Guide</a>` : ''}
        </td>
      </tr>`;
    }).join('');
    document.querySelectorAll('.copy-chip').forEach((btn) => btn.addEventListener('click', () => copyText(btn.dataset.copy, `Copied ${btn.dataset.copy}`)));
  }

  async function init() {
    document.getElementById('mt103Input').value = SAMPLES.sha;
    renderDecode();
    renderRail();

    document.getElementById('themeToggle').addEventListener('click', () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (dark) {
        document.documentElement.removeAttribute('data-theme');
        document.getElementById('themeToggle').textContent = 'Dark';
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.getElementById('themeToggle').textContent = 'Light';
      }
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'));
        document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
      });
    });

    document.querySelectorAll('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('mt103Input').value = SAMPLES[btn.dataset.sample] || '';
        renderDecode();
      });
    });

    document.getElementById('decodeBtn').addEventListener('click', renderDecode);
    document.getElementById('mt103Input').addEventListener('input', renderDecode);
    document.getElementById('clearMtBtn').addEventListener('click', () => {
      document.getElementById('mt103Input').value = '';
      renderDecode();
    });

    ['piBankSel', 'piBranch', 'piAcct', 'piName', 'piStreet', 'piCharge', 'piRef'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderPi);
      document.getElementById(id).addEventListener('change', renderPi);
    });
    document.getElementById('copyPiBtn').addEventListener('click', () => copyText(document.getElementById('piPreview').textContent, 'Wire block copied'));

    document.getElementById('railOrigin').addEventListener('change', renderRail);
    document.getElementById('railCcy').addEventListener('change', renderRail);
    document.getElementById('bankSearch').addEventListener('input', renderBankTable);

    try {
      const resp = await fetch('/data/hk_banks.json');
      const data = await resp.json();
      hkBanks = data.banks || [];
      populateBanks();
      renderDecode();
    } catch {
      renderPi();
    }
  }

  init();
}

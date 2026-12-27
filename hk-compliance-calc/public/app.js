'use strict';

/* Pure statutory calculators (exported for Node verification tests) */

const STATUTORY = {
  INC_CR_EREGISTRY: 1545,
  INC_CR_PAPER: 1720,
  BRC_REG_1YR: 2200,
  BRC_LEVY_1YR: 150,
  BRC_TOTAL_1YR: 2350,
  BRC_OVERDUE_PENALTY: 300,
  NAR1_TIERS: [
    { tier: 1, fee: 105, labelEn: '≤ 42 days', labelTc: '42 日內' },
    { tier: 2, fee: 870, labelEn: '> 42d – 3m', labelTc: '42 日至 3 個月' },
    { tier: 3, fee: 1740, labelEn: '> 3m – 6m', labelTc: '3 至 6 個月' },
    { tier: 4, fee: 2610, labelEn: '> 6m – 9m', labelTc: '6 至 9 個月' },
    { tier: 5, fee: 3480, labelEn: '> 9 months', labelTc: '逾 9 個月' },
  ],
  STAMP_FIXED_INSTRUMENT: 5,
  USD_PEG: 7.8,
};

function parseIsoDateUtc(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

function fmtIsoDateUtc(dt) {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysInMonthUtc(year, monthIdx) {
  return new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
}

function anniversaryForYear(incDate, targetYear) {
  const m = incDate.getUTCMonth();
  const d = Math.min(incDate.getUTCDate(), daysInMonthUtc(targetYear, m));
  return new Date(Date.UTC(targetYear, m, d));
}

function addDaysUtc(dt, days) {
  return new Date(dt.getTime() + days * 86400000);
}

function addMonthsUtc(dt, months) {
  const total = dt.getUTCFullYear() * 12 + dt.getUTCMonth() + months;
  const y = Math.floor(total / 12);
  const m = total % 12;
  const d = Math.min(dt.getUTCDate(), daysInMonthUtc(y, m));
  return new Date(Date.UTC(y, m, d));
}

function calculateIncorporation(opts) {
  const channel = opts && opts.channel === 'paper' ? 'paper' : 'eregistry';
  const tier = Math.max(0, Number((opts && opts.tier) || 0));
  const crFee = channel === 'paper' ? STATUTORY.INC_CR_PAPER : STATUTORY.INC_CR_EREGISTRY;
  const brcReg = STATUTORY.BRC_REG_1YR;
  const brcLevy = STATUTORY.BRC_LEVY_1YR;
  const brcTotal = brcReg + brcLevy;
  const govTotal = crFee + brcTotal;
  return {
    channel,
    crFee,
    brcReg,
    brcLevy,
    brcTotal,
    govTotal,
    serviceFee: tier,
    grandTotal: govTotal + tier,
  };
}

function calculateNar1Penalty(opts) {
  const incDate = parseIsoDateUtc(opts && opts.incorporationDate);
  const fileDate = parseIsoDateUtc(opts && opts.filingDate);
  const brcOverdue = Boolean(opts && opts.brcOverdue);

  if (!incDate || !fileDate) {
    return { valid: false, error: 'Invalid date format (expected YYYY-MM-DD).' };
  }
  if (fileDate.getTime() < incDate.getTime()) {
    return { valid: false, error: 'Filing date cannot be earlier than incorporation date.' };
  }

  const firstAnniv = anniversaryForYear(incDate, incDate.getUTCFullYear() + 1);
  if (fileDate.getTime() < firstAnniv.getTime()) {
    const firstDeadline = addDaysUtc(firstAnniv, 42);
    const daysUntil = Math.round((firstAnniv.getTime() - fileDate.getTime()) / 86400000);
    return {
      valid: true,
      notDueYet: true,
      returnDate: fmtIsoDateUtc(firstAnniv),
      deadlineDate: fmtIsoDateUtc(firstDeadline),
      daysSinceReturn: -daysUntil,
      daysOverdue: 0,
      daysRemaining: Math.round((firstDeadline.getTime() - fileDate.getTime()) / 86400000),
      tier: 1,
      nar1Fee: 105,
      brcRenewal: STATUTORY.BRC_TOTAL_1YR,
      brcPenalty: brcOverdue ? STATUTORY.BRC_OVERDUE_PENALTY : 0,
      totalGovFee: 105 + STATUTORY.BRC_TOTAL_1YR + (brcOverdue ? STATUTORY.BRC_OVERDUE_PENALTY : 0),
    };
  }

  let returnYear = fileDate.getUTCFullYear();
  let returnDate = anniversaryForYear(incDate, returnYear);
  if (returnDate.getTime() > fileDate.getTime()) {
    returnYear -= 1;
    returnDate = anniversaryForYear(incDate, returnYear);
  }

  const deadlineDate = addDaysUtc(returnDate, 42);
  const daysSinceReturn = Math.round((fileDate.getTime() - returnDate.getTime()) / 86400000);
  const daysOverdue = Math.max(0, daysSinceReturn - 42);
  const daysRemaining = Math.max(0, 42 - daysSinceReturn);

  const m3 = addMonthsUtc(returnDate, 3);
  const m6 = addMonthsUtc(returnDate, 6);
  const m9 = addMonthsUtc(returnDate, 9);

  let tier = 5;
  let nar1Fee = 3480;
  if (daysSinceReturn <= 42) {
    tier = 1;
    nar1Fee = 105;
  } else if (fileDate.getTime() <= m3.getTime()) {
    tier = 2;
    nar1Fee = 870;
  } else if (fileDate.getTime() <= m6.getTime()) {
    tier = 3;
    nar1Fee = 1740;
  } else if (fileDate.getTime() <= m9.getTime()) {
    tier = 4;
    nar1Fee = 2610;
  }

  const brcPenalty = brcOverdue ? STATUTORY.BRC_OVERDUE_PENALTY : 0;
  return {
    valid: true,
    notDueYet: false,
    returnDate: fmtIsoDateUtc(returnDate),
    deadlineDate: fmtIsoDateUtc(deadlineDate),
    daysSinceReturn,
    daysOverdue,
    daysRemaining,
    tier,
    nar1Fee,
    brcRenewal: STATUTORY.BRC_TOTAL_1YR,
    brcPenalty,
    totalGovFee: nar1Fee + STATUTORY.BRC_TOTAL_1YR + brcPenalty,
  };
}

function calculateProfitsTax(opts) {
  const profit = Math.max(0, Number((opts && opts.profit) || 0));
  const entityType = opts && opts.entityType === 'unincorporated' ? 'unincorporated' : 'corporation';
  const connectedElected = Boolean(opts && opts.connectedElected);

  const rate1 = entityType === 'corporation' ? 0.0825 : 0.075;
  const rate2 = entityType === 'corporation' ? 0.165 : 0.15;
  const threshold = 2000000;

  let tier1Base = 0;
  let tier2Base = 0;
  let tier1Tax = 0;
  let tier2Tax = 0;

  if (connectedElected) {
    tier2Base = profit;
    tier2Tax = Math.round(profit * rate2 * 100) / 100;
  } else {
    tier1Base = Math.min(profit, threshold);
    tier2Base = Math.max(0, profit - threshold);
    tier1Tax = Math.round(tier1Base * rate1 * 100) / 100;
    tier2Tax = Math.round(tier2Base * rate2 * 100) / 100;
  }

  const totalTax = Math.round((tier1Tax + tier2Tax) * 100) / 100;
  const effectiveRatePct = profit > 0 ? Math.round((totalTax / profit) * 10000) / 100 : 0;
  const afterTaxProfit = Math.round((profit - totalTax) * 100) / 100;

  return {
    profit,
    entityType,
    connectedElected,
    rate1Pct: rate1 * 100,
    rate2Pct: rate2 * 100,
    tier1Base,
    tier2Base,
    tier1Tax,
    tier2Tax,
    totalTax,
    effectiveRatePct,
    afterTaxProfit,
  };
}

function calculateStampDuty(opts) {
  const consideration = Math.max(0, Number((opts && opts.consideration) || 0));
  const nav = Math.max(0, Number((opts && opts.nav) || 0));
  const transferPct = Math.max(0, Math.min(100, Number((opts && opts.transferPct) || 0)));
  const executionPlace = opts && opts.executionPlace === 'outside' ? 'outside' : 'hk';

  const navShare = Math.round(nav * (transferPct / 100) * 100) / 100;
  const assessableValue = Math.max(consideration, navShare);
  // Exact 0.1% ceiling avoiding floating-point boundary artifacts
  const buyerDuty = assessableValue > 0 ? Math.ceil(Math.round(assessableValue * 100) / 100000) : 0;
  const sellerDuty = assessableValue > 0 ? Math.ceil(Math.round(assessableValue * 100) / 100000) : 0;
  const instrumentDuty = STATUTORY.STAMP_FIXED_INSTRUMENT;
  const totalDuty = buyerDuty + sellerDuty + instrumentDuty;

  return {
    consideration,
    nav,
    transferPct,
    navShare,
    assessableValue,
    buyerDuty,
    sellerDuty,
    instrumentDuty,
    totalDuty,
    executionPlace,
    deadlineDays: executionPlace === 'outside' ? '30 days' : '2 working days',
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateIncorporation,
    calculateNar1Penalty,
    calculateProfitsTax,
    calculateStampDuty,
    STATUTORY,
  };
}

/* Browser UI Controller */
if (typeof document !== 'undefined') {
  const I18N = {
    en: {
      brandTitle: '86HC Compliance Calculator',
      brandSubtitle: '2026/27 HK statutory fees, Profits Tax & Stamp Duty',
      copyLink: 'Copy Link',
      printBtn: 'Print / PDF',
      langSwitch: '繁體',
      heroTitle: 'Hong Kong Company Compliance & Tax Calculator',
      heroLead: 'Transparent, zero-login calculators anchored to current 2026/27 Hong Kong statutory schedules: Form NAR1 five-tier late penalties (Cap. 622), Business Registration Certificate fees (Cap. 310), two-tiered Profits Tax (Cap. 112), Share Transfer Stamp Duty (Cap. 117), and NNC1 incorporation costs.',
      pillZeroLogin: 'No Sign-In Required',
      tabNar1: 'Form NAR1 & BRC Renewal',
      tabTax: 'Profits Tax (Cap. 112)',
      tabStamp: 'Share Transfer Stamp Duty',
      tabInc: '2026/27 Incorporation (NNC1)',
      nar1Heading: 'Form NAR1 Deadline & Late Fee Tiers',
      nar1Desc: 'Private companies must deliver Form NAR1 within 42 days after the return date (Cap. 622 s.662).',
      lblIncDate: 'Incorporation Date (YYYY-MM-DD)',
      lblFileDate: 'Planned Filing Date (YYYY-MM-DD)',
      lblBrcOverdue: 'Include IRD Business Registration Certificate late penalty (+HK$ 300 if overdue > 1 month)',
      nar1Note: 'Reference: Companies Ordinance (Cap. 622) Schedule 1 & Business Registration Ordinance (Cap. 310) FY 2026/27 fee table.',
      taxHeading: 'Two-Tiered Profits Tax Estimator',
      taxDesc: 'Hong Kong taxes only Hong Kong–sourced assessable profits (Cap. 112 s.14AAC). Zero VAT/GST, capital gains tax, or dividend withholding tax.',
      lblProfit: 'Assessable Profit (HKD)',
      lblEntityType: 'Entity Type',
      optCorp: 'Corporation',
      optUninc: 'Unincorporated',
      lblConnected: 'A connected entity has already elected the two-tiered rate (flat 16.5% / 15%)',
      lblShowUsd: 'Show indicative USD equivalent (@ HK$ 7.80 = USD 1)',
      stampHeading: 'Share Transfer Stamp Duty Calculator',
      stampDesc: 'Combined 0.2% ad valorem rate effective 2023-11-17 (0.1% buyer + 0.1% seller, rounded up to nearest HK$ 1 each) plus HK$ 5 instrument fee.',
      lblConsid: 'Stated Consideration (HKD)',
      lblNav: 'Company Net Asset Value / NAV (HKD)',
      lblPct: 'Percentage of Shares Transferred (%)',
      lblExecPlace: 'Execution Location',
      optExecHk: 'In Hong Kong',
      subExecHk: '2 working days',
      optExecOut: 'Outside Hong Kong',
      subExecOut: '30 days',
      incHeading: '2026/27 Incorporation Cost Breakdown',
      incDesc: 'Statutory government fees (Form NNC1 + 1-year Business Registration Certificate + levy) separated cleanly from optional service tiers.',
      lblChannel: 'Filing Channel (Companies Registry)',
      optEreg: 'e-Registry (Electronic)',
      optPaper: 'Paper Filing',
      lblServiceTier: 'Optional 86HC Service Tier',
      tierGovOnly: 'Government Fees Only',
      tierStd: 'Standard Incorporation',
      tierGrowth: 'Growth Package',
      tierExec: 'Executive Package',
      copySummary: 'Copy Summary',
      officialPricing: 'Official Fee Schedule',
    },
    tc: {
      brandTitle: '86HC 香港公司合規計算器',
      brandSubtitle: '2026/27 法定規費、利得稅與股份轉讓印花稅',
      copyLink: '複製連結',
      printBtn: '打印 / PDF',
      langSwitch: 'EN',
      heroTitle: '香港公司合規規費與稅項計算器',
      heroLead: '無須登入即可按 2026/27 年度香港最新法定收費表精算：周年申報表（Form NAR1）五級逾期費用（第 622 章）、商業登記證續期費（第 310 章）、利得稅兩級制（第 112 章）、股份轉讓印花稅（第 117 章）及新成立公司規費。',
      pillZeroLogin: '無須登入',
      tabNar1: '周年申報表 NAR1 與商業登記證',
      tabTax: '利得稅兩級制（第 112 章）',
      tabStamp: '股份轉讓印花稅',
      tabInc: '2026/27 成立公司（NNC1）',
      nar1Heading: '周年申報表（Form NAR1）期限與五級費用',
      nar1Desc: '私人公司須於成立周年日後 42 日內交付周年申報表（第 622 章第 662 條）。',
      lblIncDate: '公司成立日期（YYYY-MM-DD）',
      lblFileDate: '預計交付日期（YYYY-MM-DD）',
      lblBrcOverdue: '如商業登記證逾期逾 1 個月，計入稅務局罰款（+HK$ 300）',
      nar1Note: '參考依據：《公司條例》（第 622 章）附表 1 及《商業登記條例》（第 310 章）2026/27 年度收費表。',
      taxHeading: '利得稅兩級制估算器',
      taxDesc: '香港採用地域來源徵稅原則（第 112 章第 14AAC 條），不設增值稅／消費稅、資本增值稅或股息預扣稅。',
      lblProfit: '應評稅利潤（港幣）',
      lblEntityType: '實體類型',
      optCorp: '法團（有限公司）',
      optUninc: '非法團業務',
      lblConnected: '已有關連實體選定兩級制稅率（劃一 16.5% / 15%）',
      lblShowUsd: '顯示參考美元折算（按 HK$ 7.80 = USD 1）',
      stampHeading: '股份轉讓印花稅計算器',
      stampDesc: '自 2023-11-17 起合計從價印花稅率 0.2%（買賣雙方各 0.1%，不足 1 港元作 1 港元計），另加轉讓書定額費用 HK$ 5。',
      lblConsid: '協議轉讓代價（港幣）',
      lblNav: '公司資產淨值 NAV（港幣）',
      lblPct: '轉讓股份比例（%）',
      lblExecPlace: '文件簽立地點',
      optExecHk: '香港境內',
      subExecHk: '2 個工作天內打釐印',
      optExecOut: '香港境外',
      subExecOut: '30 日內打釐印',
      incHeading: '2026/27 成立香港有限公司費用明細',
      incDesc: '將政府法定規費（Form NNC1 + 一年期商業登記證 + 破產欠薪保障基金徵費）與可選服務方案分列計算。',
      lblChannel: '公司註冊處遞交方式',
      optEreg: '電子註冊（e-Registry）',
      optPaper: '紙本遞交',
      lblServiceTier: '可選 86HC 服務方案',
      tierGovOnly: '僅計政府規費',
      tierStd: '標準成立服務',
      tierGrowth: '成長方案',
      tierExec: '尊享方案',
      copySummary: '複製測算摘要',
      officialPricing: '官方收費表',
    },
  };

  let lang = 'en';
  let activeTab = 'nar1';
  let latestSummaryText = '';

  function t(k) {
    return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  }

  function hkd(amount) {
    const num = Number(amount || 0);
    const hasCents = Math.abs(num - Math.round(num)) > 0.001;
    return `HK$\u00a0${num.toLocaleString('en-US', {
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0,
    })}`;
  }

  function usdApprox(amount) {
    const val = Number(amount || 0) / STATUTORY.USD_PEG;
    return `≈ USD\u00a0${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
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

  function syncHash() {
    const params = new URLSearchParams();
    params.set('tab', activeTab);
    params.set('lang', lang);
    params.set('incDate', document.getElementById('nar1IncDate').value);
    params.set('fileDate', document.getElementById('nar1FileDate').value);
    if (document.getElementById('nar1BrcOverdue').checked) params.set('brcLate', '1');
    params.set('profit', document.getElementById('taxProfit').value);
    params.set('entity', document.querySelector('input[name="taxEntity"]:checked').value);
    if (document.getElementById('taxConnected').checked) params.set('conn', '1');
    params.set('consid', document.getElementById('stampConsid').value);
    params.set('nav', document.getElementById('stampNav').value);
    params.set('pct', document.getElementById('stampPct').value);
    params.set('place', document.querySelector('input[name="stampPlace"]:checked').value);
    params.set('ch', document.querySelector('input[name="incChannel"]:checked').value);
    params.set('tier', document.querySelector('input[name="incTier"]:checked').value);
    history.replaceState(null, '', '#' + params.toString());
  }

  function loadFromHash() {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return;
    const p = new URLSearchParams(raw);
    if (p.get('lang') === 'tc') lang = 'tc';
    if (['nar1', 'tax', 'stamp', 'inc'].includes(p.get('tab'))) activeTab = p.get('tab');
    if (p.get('incDate')) document.getElementById('nar1IncDate').value = p.get('incDate');
    if (p.get('fileDate')) document.getElementById('nar1FileDate').value = p.get('fileDate');
    if (p.get('brcLate') === '1') document.getElementById('nar1BrcOverdue').checked = true;
    if (p.get('profit')) {
      document.getElementById('taxProfit').value = p.get('profit');
      document.getElementById('taxProfitRange').value = Math.min(20000000, Number(p.get('profit')) || 0);
    }
    if (p.get('entity') === 'unincorporated') {
      document.querySelector('input[name="taxEntity"][value="unincorporated"]').checked = true;
    }
    if (p.get('conn') === '1') document.getElementById('taxConnected').checked = true;
    if (p.get('consid')) document.getElementById('stampConsid').value = p.get('consid');
    if (p.get('nav')) document.getElementById('stampNav').value = p.get('nav');
    if (p.get('pct')) document.getElementById('stampPct').value = p.get('pct');
    if (p.get('place') === 'outside') {
      document.querySelector('input[name="stampPlace"][value="outside"]').checked = true;
    }
    if (p.get('ch') === 'paper') {
      document.querySelector('input[name="incChannel"][value="paper"]').checked = true;
    }
    if (p.get('tier')) {
      const r = document.querySelector(`input[name="incTier"][value="${p.get('tier')}"]`);
      if (r) r.checked = true;
    }
  }

  function updateRadioStyles() {
    document.querySelectorAll('.radio-card, .tier-row').forEach((lbl) => {
      const inp = lbl.querySelector('input[type="radio"]');
      lbl.classList.toggle('selected', Boolean(inp && inp.checked));
    });
  }

  function applyLang() {
    document.documentElement.lang = lang === 'tc' ? 'zh-HK' : 'en';
    document.getElementById('langToggle').textContent = t('langSwitch');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    const base = lang === 'tc' ? 'https://www.86hc.com/tc' : 'https://www.86hc.com/en';
    document.getElementById('fHome').href = base + '/';
    document.getElementById('fPricing').href = base + '/pricing';
    document.getElementById('footerLegal').innerHTML = lang === 'tc'
      ? '由 86HC（恒誠 · 86hc.com）發布 &mdash; 恒誠商務有限公司 HC BUSINESS LIMITED 營運（公司註冊編號：<span class="mono">2442486</span> &middot; 商業登記號碼：<span class="mono">66820292</span> &middot; 持牌 TCSP：<span class="mono">TC006431</span>）。試算僅供參考，最終應繳費用以公司註冊處及稅務局核定為準。'
      : 'Published by 86HC (86hc.com) &mdash; operated by HC BUSINESS LIMITED (CR No. <span class="mono">2442486</span> &middot; BRN/UBI: <span class="mono">66820292</span> &middot; Licensed TCSP: <span class="mono">TC006431</span>). Indicative estimates only; confirm final assessments with the Companies Registry or Inland Revenue Department.';
    renderAll();
  }

  function switchTab(id) {
    activeTab = id;
    document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'));
    document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
    renderAll();
  }

  function renderNar1() {
    const res = calculateNar1Penalty({
      incorporationDate: document.getElementById('nar1IncDate').value,
      filingDate: document.getElementById('nar1FileDate').value,
      brcOverdue: document.getElementById('nar1BrcOverdue').checked,
    });
    const box = document.getElementById('nar1Summary');
    if (!res.valid) {
      box.innerHTML = `<div class="callout callout-warn">${res.error}</div>`;
      return;
    }

    const base = lang === 'tc' ? 'https://www.86hc.com/tc' : 'https://www.86hc.com/en';
    const statusBadge = res.notDueYet
      ? `<span class="badge badge-ok">${lang === 'tc' ? '未到首個周年日' : 'First Return Not Due Yet'}</span>`
      : (res.daysOverdue > 0
        ? `<span class="badge badge-err">${lang === 'tc' ? `逾期 ${res.daysOverdue} 日` : `${res.daysOverdue} days overdue`}</span>`
        : `<span class="badge badge-ok">${lang === 'tc' ? `剩餘 ${res.daysRemaining} 日` : `${res.daysRemaining} days left`}</span>`);

    const escHtml = STATUTORY.NAR1_TIERS.map((st) => {
      const act = st.tier === res.tier;
      const cls = `esc-step${act ? ' active' : ''}${act && st.tier > 1 ? ' late' : ''}`;
      return `<div class="${cls}">
        <div>${lang === 'tc' ? st.labelTc : st.labelEn}</div>
        <div class="esc-fee num">${hkd(st.fee)}</div>
      </div>`;
    }).join('');

    latestSummaryText = `Form NAR1 & BRC Estimate (Return Date: ${res.returnDate}, Deadline: ${res.deadlineDate})\n- CR Form NAR1 Fee (Tier ${res.tier}): ${hkd(res.nar1Fee)}\n- 1-Year BRC Renewal + Levy: ${hkd(res.brcRenewal)}\n- BRC Late Penalty: ${hkd(res.brcPenalty)}\n- Total Statutory Fees: ${hkd(res.totalGovFee)}\nSource: 86HC (https://www.86hc.com/en/company-annual-return)`;

    box.innerHTML = `
      <div class="total-hero">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="total-label">${lang === 'tc' ? '政府法定費用合計' : 'Total Statutory Fees'}</span>
          ${statusBadge}
        </div>
        <div class="total-value">${hkd(res.totalGovFee)}</div>
        <div class="total-sub">${lang === 'tc' ? `周年日：${res.returnDate} · 42 日限期：${res.deadlineDate}` : `Return Date: ${res.returnDate} · 42-Day Deadline: ${res.deadlineDate}`}</div>
      </div>
      <div class="escalation-grid">${escHtml}</div>
      <div class="line-items">
        <div class="line-item"><span>${lang === 'tc' ? '公司註冊處 Form NAR1' : 'CR Form NAR1 Filing Fee'}</span><span class="num">${hkd(res.nar1Fee)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? '一年期商業登記費' : 'IRD Business Registration Fee'}</span><span class="num">${hkd(STATUTORY.BRC_REG_1YR)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? '破產欠薪保障基金徵費' : 'PCWF Levy'}</span><span class="num">${hkd(STATUTORY.BRC_LEVY_1YR)}</span></div>
        ${res.brcPenalty > 0 ? `<div class="line-item"><span>${lang === 'tc' ? '商業登記證逾期罰款' : 'BRC Late Penalty'}</span><span class="num">${hkd(res.brcPenalty)}</span></div>` : ''}
        <div class="line-item total-row"><span>${lang === 'tc' ? '合計' : 'Total'}</span><span class="num">${hkd(res.totalGovFee)}</span></div>
      </div>
      <div class="action-bar">
        <a class="btn btn-primary" href="${base}/company-annual-return" target="_blank" rel="noopener noreferrer">${lang === 'tc' ? '辦理周年申報表 NAR1' : 'File Form NAR1 & BRC'}</a>
        <button class="btn" type="button" id="copyResultBtn">${t('copySummary')}</button>
      </div>`;
    document.getElementById('copyResultBtn').addEventListener('click', () => copyText(latestSummaryText, 'Summary copied'));
  }

  function renderTax() {
    const profit = Number(document.getElementById('taxProfit').value) || 0;
    const entityType = document.querySelector('input[name="taxEntity"]:checked').value;
    const connectedElected = document.getElementById('taxConnected').checked;
    const showUsd = document.getElementById('taxShowUsd').checked;
    const res = calculateProfitsTax({ profit, entityType, connectedElected });

    const pTotal = res.profit > 0 ? res.profit : 1;
    const w1 = (res.tier1Tax / pTotal) * 100;
    const w2 = (res.tier2Tax / pTotal) * 100;
    const wNet = Math.max(0, 100 - w1 - w2);

    latestSummaryText = `HK Profits Tax Estimate (${res.entityType})\n- Assessable Profit: ${hkd(res.profit)}\n- Tier 1 (${res.rate1Pct}%): ${hkd(res.tier1Tax)}\n- Tier 2 (${res.rate2Pct}%): ${hkd(res.tier2Tax)}\n- Total Profits Tax: ${hkd(res.totalTax)} (Effective: ${res.effectiveRatePct.toFixed(2)}%)\n- After-Tax Profit: ${hkd(res.afterTaxProfit)}\nSource: 86HC (https://www.86hc.com/en/)`;

    document.getElementById('taxSummary').innerHTML = `
      <div class="total-hero">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span class="total-label">${lang === 'tc' ? '應繳利得稅估算' : 'Estimated Profits Tax'}</span>
          <span class="badge num">${lang === 'tc' ? `實際稅率 ${res.effectiveRatePct.toFixed(2)}%` : `Effective ${res.effectiveRatePct.toFixed(2)}%`}</span>
        </div>
        <div class="total-value">${hkd(res.totalTax)}</div>
        <div class="total-sub">${showUsd ? usdApprox(res.totalTax) + ' · ' : ''}${lang === 'tc' ? `稅後利潤：${hkd(res.afterTaxProfit)}` : `After-tax profit: ${hkd(res.afterTaxProfit)}`}</div>
      </div>
      <div class="stack-bar" role="img" aria-label="Tax versus after-tax profit split">
        <div class="stack-seg" style="width:${w1.toFixed(2)}%; background:var(--bar-tax);"></div>
        <div class="stack-seg" style="width:${w2.toFixed(2)}%; background:var(--bar-tier2);"></div>
        <div class="stack-seg" style="width:${wNet.toFixed(2)}%; background:var(--bar-net);"></div>
      </div>
      <div class="legend-row">
        <span><span class="legend-dot" style="background:var(--bar-tax);"></span>${lang === 'tc' ? '首級稅款' : 'Tier 1 Tax'}</span>
        <span><span class="legend-dot" style="background:var(--bar-tier2);"></span>${lang === 'tc' ? '次級稅款' : 'Tier 2 Tax'}</span>
        <span><span class="legend-dot" style="background:var(--bar-net);"></span>${lang === 'tc' ? '稅後利潤' : 'After-Tax Profit'}</span>
      </div>
      <div class="line-items">
        <div class="line-item"><span>${lang === 'tc' ? `首 HK$ 2,000,000（${res.rate1Pct}%）` : `Tier 1 (${res.rate1Pct}% on first HK$ 2M)`}</span><span class="num">${hkd(res.tier1Tax)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? `餘額 ${hkd(res.tier2Base)}（${res.rate2Pct}%）` : `Tier 2 (${res.rate2Pct}% on ${hkd(res.tier2Base)})`}</span><span class="num">${hkd(res.tier2Tax)}</span></div>
        <div class="line-item total-row"><span>${lang === 'tc' ? '利得稅總額' : 'Total Profits Tax'}</span><span class="num">${hkd(res.totalTax)}</span></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>${lang === 'tc' ? '稅制基準參考（法定標準稅率）' : 'Statutory Headline Corporate Rates'}</th><th class="align-right">${lang === 'tc' ? '標準稅率' : 'Rate'}</th></tr></thead>
          <tbody>
            <tr><td>Hong Kong SAR (Two-Tiered, Cap. 112)</td><td class="align-right num">8.25% / 16.5%</td></tr>
            <tr><td>Singapore (Headline Corporate)</td><td class="align-right num">17.0%</td></tr>
            <tr><td>United Kingdom (Main Rate)</td><td class="align-right num">25.0%</td></tr>
            <tr><td>Mainland China (Standard CIT)</td><td class="align-right num">25.0%</td></tr>
          </tbody>
        </table>
      </div>
      <div class="note-text" style="font-size:11.5px; color:var(--text-muted); margin-top:8px;">
        ${lang === 'tc' ? '僅列法定標準稅率作宏觀參考；香港免徵增值稅、股息預扣稅及資本增值稅。' : 'Headline statutory rates for macro context only; excludes local exemptions, reliefs, and sub-national taxes.'}
      </div>
      <div class="action-bar">
        <button class="btn btn-primary" type="button" id="copyResultBtn">${t('copySummary')}</button>
      </div>`;
    document.getElementById('copyResultBtn').addEventListener('click', () => copyText(latestSummaryText, 'Summary copied'));
  }

  function renderStamp() {
    const res = calculateStampDuty({
      consideration: document.getElementById('stampConsid').value,
      nav: document.getElementById('stampNav').value,
      transferPct: document.getElementById('stampPct').value,
      executionPlace: document.querySelector('input[name="stampPlace"]:checked').value,
    });
    const base = lang === 'tc' ? 'https://www.86hc.com/tc' : 'https://www.86hc.com/en';
    const deadlineText = lang === 'tc'
      ? (res.executionPlace === 'outside' ? '簽立後 30 日內' : '簽立後 2 個工作天內')
      : res.deadlineDays;

    latestSummaryText = `HK Share Transfer Stamp Duty Estimate\n- Assessable Value: ${hkd(res.assessableValue)}\n- Buyer Duty (0.1%): ${hkd(res.buyerDuty)}\n- Seller Duty (0.1%): ${hkd(res.sellerDuty)}\n- Fixed Instrument Fee: ${hkd(res.instrumentDuty)}\n- Total Stamp Duty: ${hkd(res.totalDuty)}\n- Stamping Deadline: ${res.deadlineDays}\nSource: 86HC (https://www.86hc.com/en/company-alteration)`;

    document.getElementById('stampSummary').innerHTML = `
      <div class="total-hero">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span class="total-label">${lang === 'tc' ? '印花稅總額估算' : 'Total Stamp Duty'}</span>
          <span class="badge">${deadlineText}</span>
        </div>
        <div class="total-value">${hkd(res.totalDuty)}</div>
        <div class="total-sub">${lang === 'tc' ? `應課稅價值：${hkd(res.assessableValue)}（取協議代價與 NAV 份額較高者）` : `Assessable value: ${hkd(res.assessableValue)} (higher of consideration or NAV share)`}</div>
      </div>
      <div class="line-items">
        <div class="line-item"><span>${lang === 'tc' ? '轉讓比例對應 NAV' : 'Proportional NAV'}</span><span class="num">${hkd(res.navShare)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? '買方從價印花稅（0.1%）' : 'Buyer Ad Valorem Duty (0.1%)'}</span><span class="num">${hkd(res.buyerDuty)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? '賣方從價印花稅（0.1%）' : 'Seller Ad Valorem Duty (0.1%)'}</span><span class="num">${hkd(res.sellerDuty)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? '轉讓文書定額稅款' : 'Fixed Instrument of Transfer Fee'}</span><span class="num">${hkd(res.instrumentDuty)}</span></div>
        <div class="line-item total-row"><span>${lang === 'tc' ? '合計' : 'Total'}</span><span class="num">${hkd(res.totalDuty)}</span></div>
      </div>
      <div class="action-bar">
        <a class="btn btn-primary" href="${base}/company-alteration" target="_blank" rel="noopener noreferrer">${lang === 'tc' ? '了解股份轉讓服務' : 'Share Transfer Service'}</a>
        <button class="btn" type="button" id="copyResultBtn">${t('copySummary')}</button>
      </div>`;
    document.getElementById('copyResultBtn').addEventListener('click', () => copyText(latestSummaryText, 'Summary copied'));
  }

  function renderInc() {
    const channel = document.querySelector('input[name="incChannel"]:checked').value;
    const tier = Number(document.querySelector('input[name="incTier"]:checked').value) || 0;
    const res = calculateIncorporation({ channel, tier });
    const base = lang === 'tc' ? 'https://www.86hc.com/tc' : 'https://www.86hc.com/en';

    latestSummaryText = `2026/27 HK Company Incorporation Estimate (${res.channel})\n- CR Form NNC1 Fee: ${hkd(res.crFee)}\n- IRD 1-Year BRC Fee: ${hkd(res.brcReg)}\n- PCWF Levy: ${hkd(res.brcLevy)}\n- Government Fees Subtotal: ${hkd(res.govTotal)}\n- Optional Service Fee: ${hkd(res.serviceFee)}\n- Grand Total: ${hkd(res.grandTotal)}\nSource: 86HC (https://www.86hc.com/en/company-incorporation)`;

    document.getElementById('incSummary').innerHTML = `
      <div class="total-hero">
        <span class="total-label">${lang === 'tc' ? '設立預算總計（首年）' : 'Estimated First-Year Total'}</span>
        <div class="total-value">${hkd(res.grandTotal)}</div>
        <div class="total-sub">${lang === 'tc' ? `政府規費小計：${hkd(res.govTotal)} · 服務費：${hkd(res.serviceFee)}` : `Statutory gov. fees: ${hkd(res.govTotal)} · Service fee: ${hkd(res.serviceFee)}`}</div>
      </div>
      <div class="line-items">
        <div class="line-item"><span>${lang === 'tc' ? '公司註冊處 Form NNC1' : 'Companies Registry Form NNC1'}</span><span class="num">${hkd(res.crFee)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? '稅務局一年期商業登記費' : 'IRD 1-Year BRC Fee'}</span><span class="num">${hkd(res.brcReg)}</span></div>
        <div class="line-item"><span>${lang === 'tc' ? '破產欠薪保障基金徵費' : 'PCWF Levy'}</span><span class="num">${hkd(res.brcLevy)}</span></div>
        <div class="line-item"><span><strong>${lang === 'tc' ? '政府規費小計' : 'Statutory Gov. Subtotal'}</strong></span><span class="num"><strong>${hkd(res.govTotal)}</strong></span></div>
        <div class="line-item"><span>${lang === 'tc' ? '可選服務方案' : 'Optional Service Tier'}</span><span class="num">${hkd(res.serviceFee)}</span></div>
        <div class="line-item total-row"><span>${lang === 'tc' ? '總計' : 'Grand Total'}</span><span class="num">${hkd(res.grandTotal)}</span></div>
      </div>
      <div class="action-bar">
        <a class="btn btn-primary" href="${base}/company-incorporation" target="_blank" rel="noopener noreferrer">${lang === 'tc' ? '開展成立公司申請' : 'Start Incorporation'}</a>
        <button class="btn" type="button" id="copyResultBtn">${t('copySummary')}</button>
      </div>`;
    document.getElementById('copyResultBtn').addEventListener('click', () => copyText(latestSummaryText, 'Summary copied'));
  }

  function renderAll() {
    updateRadioStyles();
    if (activeTab === 'nar1') renderNar1();
    else if (activeTab === 'tax') renderTax();
    else if (activeTab === 'stamp') renderStamp();
    else if (activeTab === 'inc') renderInc();
    syncHash();
  }

  function init() {
    const today = new Date();
    document.getElementById('nar1FileDate').value = fmtIsoDateUtc(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())));
    loadFromHash();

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

    document.getElementById('langToggle').addEventListener('click', () => {
      lang = lang === 'en' ? 'tc' : 'en';
      applyLang();
    });

    document.getElementById('printBtn').addEventListener('click', () => window.print());
    document.getElementById('copyLinkBtn').addEventListener('click', () => {
      syncHash();
      copyText(window.location.href, lang === 'tc' ? '已複製分享連結' : 'Shareable link copied');
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('taxProfit').addEventListener('input', (e) => {
      document.getElementById('taxProfitRange').value = Math.min(20000000, Math.max(0, Number(e.target.value) || 0));
      renderAll();
    });
    document.getElementById('taxProfitRange').addEventListener('input', (e) => {
      document.getElementById('taxProfit').value = e.target.value;
      renderAll();
    });

    document.querySelectorAll('input').forEach((inp) => {
      if (inp.id === 'taxProfit' || inp.id === 'taxProfitRange') return;
      inp.addEventListener('input', renderAll);
      inp.addEventListener('change', renderAll);
    });

    switchTab(activeTab);
    applyLang();
  }

  init();
}

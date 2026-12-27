'use strict';

const I18N = {
  en: {
    brandTitle: '86HC HK Registry Atlas',
    brandSubtitle: 'Open macro census & statutory reference (1960–2026 YTD)',
    printBtn: 'Print Report',
    openDataLink: 'Open Data',
    langSwitch: '繁體',
    heroTitle: 'Hong Kong Corporate Registry 67-Year Macro Atlas',
    heroLead: 'Open, zero-login reference dashboard compiled from Hong Kong statutory public registers: annual incorporations and survival cohorts (1960–2026 YTD), Top 50 commercial buildings, 32 regulatory licensing authorities, HKEX active issuers, bank clearing codes, and Cap. 622 forms.',
    kpiYearsLbl: 'Years Covered',
    kpiBuildingsLbl: 'Top Commercial Buildings',
    kpiBuildingsSub: 'Ranked by entity count',
    kpiRegulatorsLbl: 'Statutory Regulators',
    kpiRegulatorsSub: 'Public licence registers',
    kpiIssuersLbl: 'HKEX Active Issuers',
    kpiIssuersSub: 'Main Board + GEM',
    tabYearly: '67-Year Formations & Survival',
    tabBuildings: 'Top 50 Commercial Buildings',
    tabRegulators: '32 Regulators & HKEX',
    tabBanks: 'Banks & Cap. 622 Forms',
    yearlyHeading: 'Annual Incorporations & Cohort Retention (1960–2026 YTD)',
    yearlyDesc: 'Snapshot compiled 2026-10-28. Hover or select any year bar to inspect exact figures.',
    rangeAll: 'All (1960–2026)',
    range2000: '2000–2026',
    range2015: '2015–2026',
    metricStack: 'Live vs Dissolved',
    metricRetention: 'Retention %',
    exportCsv: 'Export CSV',
    colYear: 'Year',
    colTotal: 'Incorporated',
    colLive: 'Live',
    colDissolved: 'Dissolved',
    colRetention: 'Retention %',
    colPeriod: 'Period',
    colArchive: 'Archive',
    bldgHeading: 'Top 50 Commercial Buildings by Registered Entity Density',
    bldgDesc: 'Snapshot compiled 2026-10-28. High density often reflects registered office service addresses.',
    colRank: 'Rank',
    colBuilding: 'Building',
    colDistrict: 'District',
    colEntities: 'Registered Entities',
    colDirectory: 'Directory',
    hkexHeading: 'HKEX Active Listed Issuers Summary',
    hkexDesc: 'Macro breakdown across Main Board and GEM as of 2026-10-28.',
    regHeading: '32 Statutory Regulatory Licence Registers',
    regDesc: 'Cross-sectional count of licensed records compiled 2026-10-28.',
    colRegulator: 'Regulatory Register',
    colRecords: 'Licensed Records',
    authHeading: 'Core Licensing Authorities & Governing Ordinances',
    colAuthority: 'Authority & Register',
    colOrdinance: 'Governing Ordinance',
    bankHeading: 'Hong Kong Licensed Banks — Clearing Codes & SWIFT BICs',
    bankDesc: 'Reference dictionary (snapshot 2026-10-18). Click any code to copy.',
    colClear: 'Clearing',
    colBankName: 'Bank Name',
    colCategory: 'Category',
    colLinks: 'Resources',
    formHeading: 'Cap. 622 Companies Registry Statutory Forms Dictionary',
    formDesc: 'Snapshot 2026-10-18. Core filing codes, statutory deadlines, and fee ranges.',
    colFormCode: 'Form',
    colFormName: 'Title',
    colSection: 'Cap. 622',
    colDeadline: 'Statutory Deadline',
    citeTitle: 'Journalist & Academic Citation Kit',
    citeSub: 'One-click formatted citations for articles, reports, and academic papers (DOI: 10.5281/zenodo.23722562).',
    allDistricts: 'All Districts',
    viewDir: 'View',
    stockConnect: 'Stock Connect',
    hsiMembers: 'HSI Constituents',
    totalIssuers: 'Total Issuers',
    legendLive: 'Live / Registered',
    legendDissolved: 'Dissolved / Deregistered',
    legendYtd: '2026 YTD (to 2026-10-28)',
    legendRetention: 'Active Retention Rate (%)',
    bldgPlaceholder: 'Search building…',
    regPlaceholder: 'Filter register…',
    bankPlaceholder: 'Search bank, code, SWIFT…',
  },
  tc: {
    brandTitle: '86HC 香港公司註冊宏觀圖譜',
    brandSubtitle: '開放宏觀統計與法定參考資料（1960–2026 年初至今）',
    printBtn: '打印報告',
    openDataLink: '開放數據',
    langSwitch: 'EN',
    heroTitle: '香港公司註冊處 67 年宏觀圖譜',
    heroLead: '無須登入即可查閱的開放統計看板，整合香港法定公開登記冊：歷年新成立公司與存續率（1960–2026 年初至今）、Top 50 商業大廈、32 個法定監管牌照名冊、港交所上市公司、銀行清算代碼及第 622 章指明表格。',
    kpiYearsLbl: '涵蓋年份',
    kpiBuildingsLbl: '熱門商業大廈',
    kpiBuildingsSub: '按註冊法團數目排序',
    kpiRegulatorsLbl: '法定監管機構',
    kpiRegulatorsSub: '公開持牌人名冊',
    kpiIssuersLbl: '港交所活躍發行人',
    kpiIssuersSub: '主板 + GEM',
    tabYearly: '67 年成立與存續',
    tabBuildings: 'Top 50 商業大廈',
    tabRegulators: '32 家監管名冊與港交所',
    tabBanks: '銀行代碼與第 622 章表格',
    yearlyHeading: '歷年新成立法團與存續率（1960–2026 年初至今）',
    yearlyDesc: '快照日期：2026-10-28。懸停或點選柱狀圖可查看精確數字。',
    rangeAll: '全部（1960–2026）',
    range2000: '2000–2026',
    range2015: '2015–2026',
    metricStack: '仍註冊 vs 已解散',
    metricRetention: '存續率 %',
    exportCsv: '匯出 CSV',
    colYear: '年份',
    colTotal: '新成立數',
    colLive: '仍註冊',
    colDissolved: '已解散',
    colRetention: '存續率 %',
    colPeriod: '口徑',
    colArchive: '年鑑',
    bldgHeading: 'Top 50 商業大廈註冊法團密度排行',
    bldgDesc: '快照日期：2026-10-28。高度集中通常反映該大廈設有多個註冊辦事處服務地址。',
    colRank: '排名',
    colBuilding: '大廈名稱',
    colDistrict: '地區',
    colEntities: '註冊法團數',
    colDirectory: '名冊',
    hkexHeading: '港交所活躍上市發行人概覽',
    hkexDesc: '截至 2026-10-28 之主板與 GEM 宏觀統計。',
    regHeading: '32 個法定監管牌照名冊統計',
    regDesc: '快照日期：2026-10-28 之持牌紀錄總量。',
    colRegulator: '監管名冊',
    colRecords: '持牌紀錄數',
    authHeading: '主要發牌機構與適用法例',
    colAuthority: '機構與公開名冊',
    colOrdinance: '相關法例',
    bankHeading: '香港持牌銀行 — 3 位清算代碼與 SWIFT BIC',
    bankDesc: '參考字典（快照日期：2026-10-18），點擊代碼即可複製。',
    colClear: '清算碼',
    colBankName: '銀行名稱',
    colCategory: '類別',
    colLinks: '指南',
    formHeading: '《公司條例》（第 622 章）常用指明表格字典',
    formDesc: '快照日期：2026-10-18，涵蓋核心表格代碼與法定交付期限。',
    colFormCode: '表格',
    colFormName: '法定名稱',
    colSection: '第 622 章條文',
    colDeadline: '法定交付期限',
    citeTitle: '傳媒與學術引文工具',
    citeSub: '一鍵複製文章、報告及學術論文標準引文（DOI: 10.5281/zenodo.23722562）。',
    allDistricts: '全部地區',
    viewDir: '查閱',
    stockConnect: '港股通合資格',
    hsiMembers: '恒指成分股',
    totalIssuers: '發行人總數',
    legendLive: '仍註冊',
    legendDissolved: '已解散／撤銷註冊',
    legendYtd: '2026 年初至今（截至 2026-10-28）',
    legendRetention: '存續率（%）',
    bldgPlaceholder: '搜尋大廈名稱…',
    regPlaceholder: '篩選監管名冊…',
    bankPlaceholder: '搜尋銀行、清算碼、SWIFT…',
  },
};

const CITATIONS = {
  apa: 'HC BUSINESS LIMITED (86HC). (2026). Hong Kong Corporate Registry, Statutory Compliance & Macro Census Open Datasets (1960–2026) (Version 1.1.2) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.23722562',
  bibtex: `@dataset{86hc_hk_corporate_census_2026,
  author    = {{HC BUSINESS LIMITED (86HC)}},
  title     = {Hong Kong Corporate Registry, Statutory Compliance and Macro Census Open Datasets (1960--2026)},
  year      = {2026},
  version   = {1.1.2},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.23722562},
  url       = {https://doi.org/10.5281/zenodo.23722562}
}`,
  chicago: 'HC BUSINESS LIMITED (86HC). 2026. "Hong Kong Corporate Registry, Statutory Compliance & Macro Census Open Datasets (1960–2026)." Version 1.1.2. Zenodo. https://doi.org/10.5281/zenodo.23722562.',
  plain: 'Source: 86HC (86hc.com), Hong Kong Corporate Registry Open Datasets v1.1.2 (CC-BY-4.0), DOI: 10.5281/zenodo.23722562 — https://www.86hc.com/en/open-data',
};

const state = {
  bundle: null,
  lang: 'en',
  yearRange: 'all',
  metric: 'stack',
  yearlySortKey: 'incorporation_year',
  yearlySortDir: -1,
  focusedYear: null,
  selectedDistrict: 'all',
  bldgSearch: '',
  regSearch: '',
  bankSearch: '',
};

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(raw) {
  const s = String(raw || '').trim();
  return /^https?:\/\//i.test(s) ? s : '';
}

function langUrl(rawUrl) {
  const s = safeUrl(rawUrl);
  if (!s) return '';
  if (state.lang === 'tc') {
    return s.replace(/^https:\/\/www\.86hc\.com\/(?!tc\/|en\/)/, 'https://www.86hc.com/tc/');
  }
  return s.replace(/^https:\/\/www\.86hc\.com\/(?!tc\/|en\/)/, 'https://www.86hc.com/en/');
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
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

function downloadCsv(filename, cols, rows) {
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [cols.join(',')];
  for (const r of rows) lines.push(cols.map((c) => csvEsc(r[c])).join(','));
  const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast(`Exported ${rows.length} rows`);
}

function applyLanguage() {
  document.documentElement.lang = state.lang === 'tc' ? 'zh-HK' : 'en';
  document.getElementById('langToggle').textContent = t('langSwitch');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.getElementById('bldgSearch').placeholder = t('bldgPlaceholder');
  document.getElementById('regSearch').placeholder = t('regPlaceholder');
  document.getElementById('bankSearch').placeholder = t('bankPlaceholder');

  const openDataUrl = state.lang === 'tc' ? 'https://www.86hc.com/tc/open-data' : 'https://www.86hc.com/en/open-data';
  document.getElementById('openDataNav').href = openDataUrl;
  document.getElementById('fOpenData').href = openDataUrl;
  document.getElementById('fHome').href = state.lang === 'tc' ? 'https://www.86hc.com/tc/' : 'https://www.86hc.com/en/';

  const footerLegal = document.getElementById('footerLegal');
  if (state.lang === 'tc') {
    footerLegal.innerHTML = '由 86HC（恒誠 · 86hc.com）發布 &mdash; 恒誠商務有限公司 HC BUSINESS LIMITED 營運（公司註冊編號：<span class="mono">2442486</span> &middot; 商業登記號碼：<span class="mono">66820292</span> &middot; 持牌 TCSP：<span class="mono">TC006431</span>）。數據授權：<span class="mono">CC-BY-4.0</span>。';
  } else {
    footerLegal.innerHTML = 'Published by 86HC (86hc.com) &mdash; operated by HC BUSINESS LIMITED (CR No. <span class="mono">2442486</span> &middot; BRN/UBI: <span class="mono">66820292</span> &middot; Licensed TCSP: <span class="mono">TC006431</span>). Data licence: <span class="mono">CC-BY-4.0</span>.';
  }

  if (state.bundle) {
    document.getElementById('comparabilityNotice').textContent = state.lang === 'tc'
      ? `口徑提示：${state.bundle.meta.comparability_notice_tc}`
      : `Comparability Notice: ${state.bundle.meta.comparability_notice_en}`;
    populateDistrictFilter();
    renderAll();
  }
}

function getFilteredYearlyAsc() {
  const all = state.bundle.yearly.slice().sort((a, b) => a.incorporation_year - b.incorporation_year);
  if (state.yearRange === '2000') return all.filter((r) => r.incorporation_year >= 2000);
  if (state.yearRange === '2015') return all.filter((r) => r.incorporation_year >= 2015);
  return all;
}

function updateYearlyReadout(row) {
  const el = document.getElementById('yearlyReadout');
  if (!row) return;
  const periodTag = row.period_type === 'ytd'
    ? `<span class="badge badge-warn mono">YTD ${esc(row.snapshot_date)}</span>`
    : `<span class="badge mono">Full Year</span>`;
  el.innerHTML = `
    <div>
      <strong class="num" style="font-size:15px;">${esc(row.incorporation_year)}</strong> ${periodTag}
    </div>
    <div class="toolbar-group" style="gap: 16px;">
      <span>${esc(t('colTotal'))}: <strong class="num">${fmtNum(row.total_incorporated)}</strong></span>
      <span>${esc(t('colLive'))}: <strong class="num">${fmtNum(row.live_active_count)}</strong></span>
      <span>${esc(t('colDissolved'))}: <strong class="num">${fmtNum(row.dissolved_or_inactive_count)}</strong></span>
      <span>${esc(t('colRetention'))}: <strong class="num">${Number(row.active_retention_rate_pct).toFixed(2)}%</strong></span>
    </div>`;
}

function renderYearlyChart() {
  const data = getFilteredYearlyAsc();
  if (!state.focusedYear || !data.some((r) => r.incorporation_year === state.focusedYear)) {
    state.focusedYear = data[data.length - 1]?.incorporation_year || null;
  }
  const focused = data.find((r) => r.incorporation_year === state.focusedYear) || data[data.length - 1];
  updateYearlyReadout(focused);

  const W = 920;
  const H = 290;
  const padL = 58;
  const padR = 18;
  const padT = 16;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const n = data.length;

  const wrap = document.getElementById('yearlyChartWrap');
  const legend = document.getElementById('yearlyLegend');

  if (state.metric === 'stack') {
    const maxTotal = Math.max(...data.map((r) => r.total_incorporated), 1);
    const yMax = Math.ceil(maxTotal / 50000) * 50000;
    const ticks = 4;
    const stepW = plotW / n;
    const barW = Math.max(4, stepW * 0.72);

    let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Annual Hong Kong company incorporations chart">`;
    for (let i = 0; i <= ticks; i++) {
      const val = (yMax / ticks) * i;
      const y = padT + plotH - (val / yMax) * plotH;
      svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid-line)" stroke-width="1"/>`;
      svg += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)">${Math.round(val / 1000)}k</text>`;
    }

    const labelEvery = n > 40 ? 10 : (n > 20 ? 5 : 2);
    data.forEach((r, idx) => {
      const x = padL + idx * stepW + (stepW - barW) / 2;
      const liveH = (r.live_active_count / yMax) * plotH;
      const disH = (r.dissolved_or_inactive_count / yMax) * plotH;
      const liveY = padT + plotH - liveH;
      const disY = liveY - disH;
      const isYtd = r.period_type === 'ytd';
      const fillLive = isYtd ? 'var(--series-ytd)' : 'var(--series-live)';
      const strokeAttr = isYtd ? 'stroke="var(--text)" stroke-dasharray="3 2" stroke-width="1"' : '';

      svg += `<g class="ybar" data-year="${r.incorporation_year}" style="cursor:pointer;">`;
      svg += `<rect x="${x}" y="${padT}" width="${barW}" height="${plotH}" fill="transparent"/>`;
      svg += `<rect x="${x}" y="${liveY}" width="${barW}" height="${Math.max(1, liveH)}" fill="${fillLive}" ${strokeAttr} rx="1.5"/>`;
      if (disH > 0.5) {
        svg += `<rect x="${x}" y="${disY}" width="${barW}" height="${disH}" fill="var(--series-dissolved)" rx="1"/>`;
      }
      if (idx % labelEvery === 0 || idx === n - 1) {
        const lbl = isYtd ? `${r.incorporation_year}*` : String(r.incorporation_year);
        svg += `<text x="${x + barW / 2}" y="${H - 12}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${lbl}</text>`;
      }
      svg += '</g>';
    });
    svg += '</svg>';
    wrap.innerHTML = svg;
    legend.innerHTML = `
      <span class="legend-item"><span class="swatch" style="background:var(--series-live);"></span>${esc(t('legendLive'))}</span>
      <span class="legend-item"><span class="swatch" style="background:var(--series-dissolved);"></span>${esc(t('legendDissolved'))}</span>
      <span class="legend-item"><span class="swatch" style="background:var(--series-ytd); border:1px dashed var(--text);"></span>${esc(t('legendYtd'))}</span>`;
  } else {
    const ticks = 4;
    let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hong Kong company cohort retention rate chart">`;
    for (let i = 0; i <= ticks; i++) {
      const val = i * 25;
      const y = padT + plotH - (val / 100) * plotH;
      svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--grid-line)" stroke-width="1"/>`;
      svg += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--text-muted)">${val}%</text>`;
    }

    const pts = data.map((r, idx) => {
      const x = n === 1 ? padL + plotW / 2 : padL + (idx / (n - 1)) * plotW;
      const y = padT + plotH - (Math.min(100, Math.max(0, r.active_retention_rate_pct)) / 100) * plotH;
      return { x, y, r };
    });

    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)},${padT + plotH} L${pts[0].x.toFixed(1)},${padT + plotH} Z`;
    svg += `<path d="${areaD}" fill="var(--series-area)"/>`;
    svg += `<path d="${lineD}" fill="none" stroke="var(--series-line)" stroke-width="2.2" stroke-linejoin="round"/>`;

    const labelEvery = n > 40 ? 10 : (n > 20 ? 5 : 2);
    pts.forEach((p, idx) => {
      const isYtd = p.r.period_type === 'ytd';
      svg += `<g class="ybar" data-year="${p.r.incorporation_year}" style="cursor:pointer;">`;
      svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isYtd ? 5 : 3.2}" fill="${isYtd ? 'var(--series-ytd)' : 'var(--series-line)'}" stroke="var(--surface)" stroke-width="1.2"/>`;
      if (idx % labelEvery === 0 || idx === n - 1) {
        svg += `<text x="${p.x.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${p.r.incorporation_year}${isYtd ? '*' : ''}</text>`;
      }
      svg += '</g>';
    });
    svg += '</svg>';
    wrap.innerHTML = svg;
    legend.innerHTML = `<span class="legend-item"><span class="swatch" style="background:var(--series-line);"></span>${esc(t('legendRetention'))}</span>`;
  }

  wrap.querySelectorAll('.ybar').forEach((g) => {
    const yr = Number(g.dataset.year);
    const show = () => {
      state.focusedYear = yr;
      const row = data.find((r) => r.incorporation_year === yr);
      if (row) updateYearlyReadout(row);
    };
    g.addEventListener('mouseenter', show);
    g.addEventListener('click', show);
  });
}

function renderYearlyTable() {
  const rows = getFilteredYearlyAsc().slice();
  const k = state.yearlySortKey;
  const dir = state.yearlySortDir;
  rows.sort((a, b) => (Number(a[k]) - Number(b[k])) * dir);

  document.getElementById('yearlyTbody').innerHTML = rows.map((r) => {
    const url = state.lang === 'tc' ? safeUrl(r.archive_url_tc) : safeUrl(r.archive_url_en);
    const periodBadge = r.period_type === 'ytd'
      ? `<span class="badge badge-warn mono">YTD (${esc(r.snapshot_date)})</span>`
      : '<span class="badge">Full Year</span>';
    return `<tr>
      <td class="num" style="font-weight:500;">${esc(r.incorporation_year)}</td>
      <td class="align-right num">${fmtNum(r.total_incorporated)}</td>
      <td class="align-right num">${fmtNum(r.live_active_count)}</td>
      <td class="align-right num">${fmtNum(r.dissolved_or_inactive_count)}</td>
      <td class="align-right num">${Number(r.active_retention_rate_pct).toFixed(2)}%</td>
      <td>${periodBadge}</td>
      <td>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t('viewDir'))}</a>` : '—'}</td>
    </tr>`;
  }).join('');
}

function populateDistrictFilter() {
  const sel = document.getElementById('districtFilter');
  const prev = state.selectedDistrict;
  const map = new Map();
  for (const b of state.bundle.buildings) {
    if (!map.has(b.district_en)) {
      map.set(b.district_en, state.lang === 'tc' ? b.district_zh_hant : b.district_en);
    }
  }
  const entries = Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  sel.innerHTML = `<option value="all">${esc(t('allDistricts'))}</option>`
    + entries.map(([val, lbl]) => `<option value="${esc(val)}">${esc(lbl)}</option>`).join('');
  sel.value = map.has(prev) ? prev : 'all';
  state.selectedDistrict = sel.value;
}

function getFilteredBuildings() {
  const q = state.bldgSearch.trim().toLowerCase();
  return state.bundle.buildings.filter((b) => {
    if (state.selectedDistrict !== 'all' && b.district_en !== state.selectedDistrict) return false;
    if (!q) return true;
    return (b.name_en || '').toLowerCase().includes(q)
      || (b.name_zh_hant || '').toLowerCase().includes(q)
      || (b.district_en || '').toLowerCase().includes(q)
      || (b.district_zh_hant || '').toLowerCase().includes(q);
  });
}

function renderBuildings() {
  const top15 = state.bundle.buildings.slice(0, 15);
  const maxVal = Math.max(...top15.map((b) => b.registered_entities_count), 1);
  const W = 900;
  const rowH = 26;
  const padL = 250;
  const padR = 72;
  const padT = 10;
  const H = padT + top15.length * rowH + 10;
  const barAreaW = W - padL - padR;

  let svg = `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Top 15 Hong Kong commercial buildings by registered entity density">`;
  top15.forEach((b, idx) => {
    const y = padT + idx * rowH;
    const bw = (b.registered_entities_count / maxVal) * barAreaW;
    const label = state.lang === 'tc' ? b.name_zh_hant : b.name_en;
    const shortLbl = label.length > 32 ? label.slice(0, 31) + '…' : label;
    svg += `<text x="${padL - 10}" y="${y + 16}" text-anchor="end" font-size="12" fill="var(--text-secondary)">${esc(shortLbl)}</text>`;
    svg += `<rect x="${padL}" y="${y + 4}" width="${bw.toFixed(1)}" height="16" rx="3" fill="var(--series-live)"/>`;
    svg += `<text x="${(padL + bw + 8).toFixed(1)}" y="${y + 16}" font-size="11.5" fill="var(--text)">${fmtNum(b.registered_entities_count)}</text>`;
  });
  svg += '</svg>';
  document.getElementById('bldgChartWrap').innerHTML = svg;

  const filtered = getFilteredBuildings();
  document.getElementById('bldgTbody').innerHTML = filtered.map((b) => {
    const name = state.lang === 'tc' ? `${b.name_zh_hant}` : `${b.name_en}`;
    const sub = state.lang === 'tc' ? b.name_en : b.name_zh_hant;
    const district = state.lang === 'tc' ? b.district_zh_hant : b.district_en;
    const url = state.lang === 'tc' ? safeUrl(b.directory_url_tc) : safeUrl(b.directory_url_en);
    return `<tr>
      <td class="num" style="font-weight:500;">${esc(b.rank)}</td>
      <td><div style="font-weight:500;">${esc(name)}</div><div style="font-size:12px; color:var(--text-muted);">${esc(sub)}</div></td>
      <td>${esc(district)}</td>
      <td class="align-right num">${fmtNum(b.registered_entities_count)}</td>
      <td>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t('viewDir'))}</a>` : '—'}</td>
    </tr>`;
  }).join('');
}

function renderRegulatorsAndHkex() {
  document.getElementById('hkexGrid').innerHTML = state.bundle.listed_boards.map((bd) => {
    const url = state.lang === 'tc' ? safeUrl(bd.directory_url_tc) : safeUrl(bd.directory_url_en);
    return `<div class="board-card">
      <div class="toolbar">
        <strong style="font-size:16px; font-weight:500;">${esc(bd.board)}</strong>
        ${url ? `<a class="btn btn-sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t('viewDir'))}</a>` : ''}
      </div>
      <div class="board-stats">
        <div>
          <div class="stat-mini-val">${fmtNum(bd.total_issuers)}</div>
          <div class="stat-mini-lbl">${esc(t('totalIssuers'))}</div>
        </div>
        <div>
          <div class="stat-mini-val">${fmtNum(bd.stock_connect_eligible)}</div>
          <div class="stat-mini-lbl">${esc(t('stockConnect'))}</div>
        </div>
        <div>
          <div class="stat-mini-val">${fmtNum(bd.hang_seng_index_constituents)}</div>
          <div class="stat-mini-lbl">${esc(t('hsiMembers'))}</div>
        </div>
      </div>
    </div>`;
  }).join('');

  const q = state.regSearch.trim().toLowerCase();
  const regs = state.bundle.regulator_census.filter((r) => !q
    || (r.regulator_name || '').toLowerCase().includes(q)
    || (r.canonical_slug || '').toLowerCase().includes(q));

  document.getElementById('regTbody').innerHTML = regs.map((r) => {
    const url = state.lang === 'tc' ? safeUrl(r.registry_url_tc) : safeUrl(r.registry_url_en);
    return `<tr>
      <td><div style="font-weight:500;">${esc(r.regulator_name)}</div><div class="mono" style="font-size:11.5px; color:var(--text-muted);">${esc(r.canonical_slug)}</div></td>
      <td class="align-right num">${fmtNum(r.licensed_records_count)}</td>
      <td>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t('viewDir'))}</a>` : '—'}</td>
    </tr>`;
  }).join('');

  document.getElementById('authTbody').innerHTML = state.bundle.authorities.map((a) => {
    const name = state.lang === 'tc' ? a.name_zh_hant : a.name_en;
    const url = state.lang === 'tc' ? safeUrl(a.directory_url_tc) : safeUrl(a.directory_url_en);
    return `<tr>
      <td style="font-weight:500;">${esc(name)}</td>
      <td>${esc(a.ordinance)}</td>
      <td>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t('viewDir'))}</a>` : '—'}</td>
    </tr>`;
  }).join('');
}

function renderBanksAndForms() {
  const q = state.bankSearch.trim().toLowerCase();
  const banks = state.bundle.banks.filter((b) => !q
    || (b.clearing_code || '').toLowerCase().includes(q)
    || (b.swift_bic || '').toLowerCase().includes(q)
    || (b.name_en || '').toLowerCase().includes(q)
    || (b.name_zh_hant || '').toLowerCase().includes(q)
    || (b.short_name || '').toLowerCase().includes(q));

  document.getElementById('bankTbody').innerHTML = banks.map((b) => {
    const name = state.lang === 'tc' ? b.name_zh_hant : b.name_en;
    const sub = state.lang === 'tc' ? b.name_en : b.name_zh_hant;
    const guide = langUrl(b.guide_url);
    const portal = langUrl(b.onboarding_portal_url);
    return `<tr>
      <td><button class="pill-btn mono copy-chip" type="button" data-copy="${esc(b.clearing_code)}">${esc(b.clearing_code)}</button></td>
      <td><button class="pill-btn mono copy-chip" type="button" data-copy="${esc(b.swift_bic)}">${esc(b.swift_bic)}</button></td>
      <td><div style="font-weight:500;">${esc(name)}</div><div style="font-size:12px; color:var(--text-muted);">${esc(sub)}</div></td>
      <td>${esc(b.category)}</td>
      <td>
        ${portal ? `<a href="${esc(portal)}" target="_blank" rel="noopener noreferrer">Portal</a>` : ''}
        ${guide ? ` &middot; <a href="${esc(guide)}" target="_blank" rel="noopener noreferrer">Guide</a>` : ''}
      </td>
    </tr>`;
  }).join('');

  document.querySelectorAll('.copy-chip').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy, `Copied ${btn.dataset.copy}`));
  });

  document.getElementById('formTbody').innerHTML = state.bundle.forms.map((f) => {
    const name = state.lang === 'tc' ? f.name_zh_hant : f.name_en;
    const svc = langUrl(f.service_url);
    const smp = langUrl(f.sample_url);
    return `<tr>
      <td><span class="badge mono">${esc(f.form_code)}</span></td>
      <td style="font-weight:500;">${esc(name)}</td>
      <td>${esc(f.cap622_section)}</td>
      <td>${esc(f.filing_deadline)}</td>
      <td>
        ${svc ? `<a href="${esc(svc)}" target="_blank" rel="noopener noreferrer">Service</a>` : ''}
        ${smp ? ` &middot; <a href="${esc(smp)}" target="_blank" rel="noopener noreferrer">Sample</a>` : ''}
      </td>
    </tr>`;
  }).join('');
}

function renderAll() {
  renderYearlyChart();
  renderYearlyTable();
  renderBuildings();
  renderRegulatorsAndHkex();
  renderBanksAndForms();
}

function wireEvents() {
  document.getElementById('themeToggle').addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      document.getElementById('themeToggle').textContent = 'Dark';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.getElementById('themeToggle').textContent = 'Light';
    }
  });

  document.getElementById('langToggle').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'tc' : 'en';
    applyLanguage();
  });

  document.getElementById('printBtn').addEventListener('click', () => window.print());

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'));
      document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
    });
  });

  document.querySelectorAll('#yearRangeGroup .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#yearRangeGroup .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.yearRange = btn.dataset.range;
      renderYearlyChart();
      renderYearlyTable();
    });
  });

  document.querySelectorAll('#metricGroup .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#metricGroup .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.metric = btn.dataset.metric;
      renderYearlyChart();
    });
  });

  document.querySelectorAll('[data-ysort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.ysort;
      if (state.yearlySortKey === k) state.yearlySortDir *= -1;
      else {
        state.yearlySortKey = k;
        state.yearlySortDir = -1;
      }
      renderYearlyTable();
    });
  });

  document.getElementById('districtFilter').addEventListener('change', (e) => {
    state.selectedDistrict = e.target.value;
    renderBuildings();
  });
  document.getElementById('bldgSearch').addEventListener('input', (e) => {
    state.bldgSearch = e.target.value;
    renderBuildings();
  });
  document.getElementById('regSearch').addEventListener('input', (e) => {
    state.regSearch = e.target.value;
    renderRegulatorsAndHkex();
  });
  document.getElementById('bankSearch').addEventListener('input', (e) => {
    state.bankSearch = e.target.value;
    renderBanksAndForms();
  });

  document.getElementById('exportYearlyCsv').addEventListener('click', () => {
    downloadCsv('86hc-hk-incorporations-1960-2026-ytd.csv', [
      'incorporation_year', 'total_incorporated', 'live_active_count',
      'dissolved_or_inactive_count', 'active_retention_rate_pct', 'period_type', 'snapshot_date',
    ], getFilteredYearlyAsc());
  });
  document.getElementById('exportBldgCsv').addEventListener('click', () => {
    downloadCsv('86hc-hk-top50-buildings.csv', [
      'rank', 'name_en', 'name_zh_hant', 'district_en', 'district_zh_hant', 'registered_entities_count',
    ], getFilteredBuildings());
  });
  document.getElementById('exportRegCsv').addEventListener('click', () => {
    downloadCsv('86hc-hk-32-regulators-census.csv', [
      'canonical_slug', 'regulator_name', 'licensed_records_count',
    ], state.bundle.regulator_census);
  });

  document.getElementById('citePreview').textContent = CITATIONS.apa;
  document.querySelectorAll('[data-cite]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.cite;
      const text = CITATIONS[mode];
      if (!text) return;
      document.getElementById('citePreview').textContent = text;
      copyText(text, `Copied ${mode.toUpperCase()} citation`);
    });
  });
}

async function init() {
  wireEvents();
  const resp = await fetch('/data/hk_registry_bundle.json');
  state.bundle = await resp.json();
  document.getElementById('kpiYears').textContent = String(state.bundle.meta.counts.years);
  document.getElementById('kpiBuildings').textContent = String(state.bundle.meta.counts.buildings);
  document.getElementById('kpiRegulators').textContent = String(state.bundle.meta.counts.regulators_census);
  document.getElementById('kpiIssuers').textContent = fmtNum(state.bundle.meta.counts.listed_issuers_total);
  applyLanguage();
}

init().catch((err) => {
  document.getElementById('comparabilityNotice').textContent = `Failed to load registry dataset: ${err.message || err}`;
});

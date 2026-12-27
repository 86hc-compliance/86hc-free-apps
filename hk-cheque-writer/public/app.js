'use strict';

/* Pure HK Cheque Amount-in-Words & Date Status Converters */

const EN_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const EN_SCALES = ['', 'Thousand', 'Million', 'Billion'];

function enBelow100(n) {
  if (n < 20) return EN_ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o === 0 ? EN_TENS[t] : `${EN_TENS[t]}-${EN_ONES[o]}`;
}

function enBelow1000(n) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (h === 0) return enBelow100(rest);
  if (rest === 0) return `${EN_ONES[h]} Hundred`;
  return `${EN_ONES[h]} Hundred and ${enBelow100(rest)}`;
}

function amountToEnglishWords(rawAmount) {
  const num = Number(rawAmount);
  if (!Number.isFinite(num) || num <= 0) return 'Zero Only';
  const totalCents = Math.round(num * 100);
  if (totalCents > 99999999999999) return 'Amount exceeds supported limit';

  const whole = Math.floor(totalCents / 100);
  const cents = totalCents % 100;

  let wholeStr = '';
  if (whole > 0) {
    const groups = [];
    let rem = whole;
    let idx = 0;
    while (rem > 0) {
      const g = rem % 1000;
      if (g > 0) {
        groups.push({ g, idx, text: enBelow1000(g) + (EN_SCALES[idx] ? ` ${EN_SCALES[idx]}` : '') });
      }
      rem = Math.floor(rem / 1000);
      idx += 1;
    }
    groups.reverse();
    wholeStr = groups.map((item, pos) => {
      if (pos > 0 && item.idx === 0 && item.g < 100) {
        return `and ${item.text}`;
      }
      return item.text;
    }).join(' ');
  }

  if (whole === 0 && cents > 0) {
    return `Cents ${enBelow100(cents)} Only`;
  }
  if (cents === 0) {
    return `${wholeStr} Only`;
  }
  return `${wholeStr} and Cents ${enBelow100(cents)} Only`;
}

const TC_DIGITS = ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'];
const TC_SMALL_UNITS = ['', '拾', '佰', '仟'];
const TC_SECTIONS = ['', '萬', '億'];

function tcSectionToWords(sectionVal) {
  let str = '';
  let zeroPending = false;
  for (let pos = 3; pos >= 0; pos -= 1) {
    const div = Math.pow(10, pos);
    const d = Math.floor(sectionVal / div) % 10;
    if (d === 0) {
      if (str.length > 0) zeroPending = true;
    } else {
      if (zeroPending) {
        str += '零';
        zeroPending = false;
      }
      str += TC_DIGITS[d] + TC_SMALL_UNITS[pos];
    }
  }
  return str;
}

function amountToHkTraditionalWords(rawAmount) {
  const num = Number(rawAmount);
  if (!Number.isFinite(num) || num <= 0) return '零圓正';
  const totalCents = Math.round(num * 100);
  if (totalCents > 99999999999999) return '金額超出支援上限';

  const whole = Math.floor(totalCents / 100);
  const cents = totalCents % 100;
  const jiao = Math.floor(cents / 10);
  const fen = cents % 10;

  let result = '';
  if (whole > 0) {
    const sections = [
      Math.floor(whole / 100000000) % 10000,
      Math.floor(whole / 10000) % 10000,
      whole % 10000,
    ];
    let hasOutput = false;
    let gapZero = false;
    for (let i = 0; i < 3; i += 1) {
      const val = sections[i];
      if (val === 0) {
        if (hasOutput) gapZero = true;
        continue;
      }
      if (hasOutput && (gapZero || val < 1000)) {
        result += '零';
      }
      result += tcSectionToWords(val) + TC_SECTIONS[2 - i];
      hasOutput = true;
      gapZero = false;
    }
    result += '圓';
  }

  if (jiao === 0 && fen === 0) {
    return result + '正';
  }
  if (whole === 0) {
    if (jiao > 0 && fen === 0) return `${TC_DIGITS[jiao]}角正`;
    if (jiao > 0 && fen > 0) return `${TC_DIGITS[jiao]}角${TC_DIGITS[fen]}分正`;
    return `${TC_DIGITS[fen]}分正`;
  }
  if (jiao > 0 && fen === 0) return `${result}${TC_DIGITS[jiao]}角正`;
  if (jiao > 0 && fen > 0) return `${result}${TC_DIGITS[jiao]}角${TC_DIGITS[fen]}分正`;
  return `${result}零${TC_DIGITS[fen]}分正`;
}

function parseIsoUtc(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function fmtIsoUtc(dt) {
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function addMonthsUtc(dt, months) {
  const total = dt.getUTCFullYear() * 12 + dt.getUTCMonth() + months;
  const y = Math.floor(total / 12);
  const m = total % 12;
  const maxD = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(dt.getUTCDate(), maxD)));
}

function checkChequeDateStatus(issueDateStr, todayStr) {
  const issue = parseIsoUtc(issueDateStr);
  const today = parseIsoUtc(todayStr);
  if (!issue || !today) {
    return { status: 'invalid', displayDate: '-- / -- / ----', expiryDate: '—' };
  }
  const dd = String(issue.getUTCDate()).padStart(2, '0');
  const mm = String(issue.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = issue.getUTCFullYear();
  const displayDate = `${dd} / ${mm} / ${yyyy}`;

  const expiry = addMonthsUtc(issue, 6);
  const expiryDate = fmtIsoUtc(expiry);

  if (issue.getTime() > today.getTime()) {
    const daysAhead = Math.round((issue.getTime() - today.getTime()) / 86400000);
    return { status: 'post_dated', displayDate, expiryDate, daysAhead };
  }
  if (today.getTime() > expiry.getTime()) {
    const daysStale = Math.round((today.getTime() - expiry.getTime()) / 86400000);
    return { status: 'stale', displayDate, expiryDate, daysStale };
  }
  const daysRemaining = Math.round((expiry.getTime() - today.getTime()) / 86400000);
  return { status: 'valid', displayDate, expiryDate, daysRemaining };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { amountToEnglishWords, amountToHkTraditionalWords, checkChequeDateStatus };
}

/* Browser UI */
if (typeof document !== 'undefined') {
  const I18N = {
    en: {
      brandTitle: '86HC HK Cheque Writer',
      brandSubtitle: 'Cap. 19 crossed cheque preview & EN / HK TC amount in words',
      langSwitch: '繁體',
      printBtn: 'Print Cheat Sheet',
      heroTitle: 'Hong Kong Cheque Writer & Amount-in-Words Converter',
      pillLocal: 'Zero Data Uploaded',
      ctrlHeading: 'Cheque Details',
      lblAmount: 'Amount',
      lblCurrency: 'Currency',
      lblPayee: 'Payee Name (Exact Legal Title)',
      lblDate: 'Issue Date (YYYY-MM-DD)',
      lblChequeLang: 'Cheque Preview Text Language',
      chkCrossed: 'Crossed cheque — A/C Payee Only',
      chkNonNeg: 'Add “Not Negotiable”',
      chkBearer: 'Strike out “Or Bearer”',
      lblFigsOut: 'Formatted Figures (no leading gap, trailing dash)',
      chkHeading: 'Bounce Prevention Checklist (Cap. 19)',
      readGuide: 'Read Full Cheque Guide',
    },
    tc: {
      brandTitle: '86HC 香港支票寫法與大寫轉換',
      brandSubtitle: '第 19 章劃線支票預覽及英文／港繁大寫金額換算',
      langSwitch: 'EN',
      printBtn: '打印速查頁',
      heroTitle: '香港公司支票寫法與大寫金額轉換器',
      pillLocal: '零數據上傳',
      ctrlHeading: '支票填寫資料',
      lblAmount: '金額',
      lblCurrency: '幣種',
      lblPayee: '收款人抬頭（法定全稱）',
      lblDate: '支票日期（YYYY-MM-DD）',
      lblChequeLang: '支票預覽文字語言',
      chkCrossed: '劃線支票 — A/C Payee Only',
      chkNonNeg: '加註「Not Negotiable」',
      chkBearer: '劃去「Or Bearer / 或持票人」',
      lblFigsOut: '標準數字寫法（緊靠幣種符號，末尾加橫線）',
      chkHeading: '防彈票核對清單（第 19 章）',
      readGuide: '查閱完整支票寫法指南',
    },
  };

  const PAYEE_PRESETS = {
    ird: {
      en: 'The Government of the Hong Kong Special Administrative Region',
      tc: '香港特別行政區政府',
      backEn: 'Write on back of cheque: Tax / Shroff Account No., 8-digit BRN, and company phone number. Never address to “Inland Revenue Department”.',
      backTc: '支票背面須填寫：稅單號碼（Shroff Account No.）、8 位商業登記號碼（BRN）及聯絡電話。切勿寫作「香港稅務局」。',
    },
    cr: {
      en: 'Companies Registry',
      tc: '公司註冊處',
      backEn: 'Write on back of cheque: Company Registration Number (CR No. / BRN), company name, and submitter phone number.',
      backTc: '支票背面須填寫：公司編號（CR No. / BRN）、公司全稱及遞交人聯絡電話。',
    },
    supplier: {
      en: 'ALPHA GLOBAL TRADING (H.K.) LIMITED',
      tc: 'ALPHA GLOBAL TRADING (H.K.) LIMITED',
      backEn: 'Match the exact legal name on the payee’s Certificate of Incorporation (brackets, abbreviations, and LIMITED spelling).',
      backTc: '須與收款公司之《公司註冊證明書》（CI）法定全稱一字不差（包括括號與縮寫）。',
    },
  };

  let lang = 'en';
  let activePresetKey = 'ird';

  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; }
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

  function formatFigures(rawAmount) {
    const num = Number(rawAmount);
    if (!Number.isFinite(num) || num <= 0) return '0.00—';
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '—';
  }

  function render() {
    const amount = Number(document.getElementById('amountInput').value) || 0;
    const ccy = document.getElementById('currencySel').value;
    const payee = document.getElementById('payeeInput').value.trim();
    const issueDate = document.getElementById('dateInput').value;
    const chqLang = document.getElementById('chequeLangSel').value;
    const crossed = document.getElementById('optCrossed').checked;
    const nonNeg = document.getElementById('optNonNeg').checked;
    const strikeBearer = document.getElementById('optStrikeBearer').checked;

    const enWords = amountToEnglishWords(amount);
    const tcWords = amountToHkTraditionalWords(amount);
    const figs = formatFigures(amount);

    const today = new Date();
    const todayStr = fmtIsoUtc(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())));
    const ds = checkChequeDateStatus(issueDate, todayStr);

    document.getElementById('crossingSvg').style.display = crossed ? 'block' : 'none';
    document.getElementById('nonNegSvgText').style.display = nonNeg ? 'block' : 'none';
    document.getElementById('pvBearer').classList.toggle('struck', strikeBearer);
    document.getElementById('pvDate').textContent = ds.displayDate;
    document.getElementById('pvPayee').textContent = payee || '—';
    document.getElementById('pvCcy').textContent = ccy === 'HKD' ? 'HK$' : (ccy === 'USD' ? 'US$' : 'RMB');
    document.getElementById('pvFigures').textContent = figs;

    if (chqLang === 'tc') {
      document.getElementById('pvDateLbl').textContent = '日期';
      document.getElementById('pvPayLbl').textContent = '祈付';
      document.getElementById('pvWordsLbl').textContent = ccy === 'HKD' ? '港幣' : (ccy === 'USD' ? '美元' : '人民幣');
      document.getElementById('pvBearer').textContent = '或持票人';
      document.getElementById('pvSigLbl').textContent = '獲授權簽署';
      document.getElementById('pvWords').textContent = tcWords;
    } else {
      document.getElementById('pvDateLbl').textContent = 'Date';
      document.getElementById('pvPayLbl').textContent = 'Pay';
      document.getElementById('pvWordsLbl').textContent = ccy === 'HKD' ? 'HK Dollars' : (ccy === 'USD' ? 'US Dollars' : 'CNY');
      document.getElementById('pvBearer').textContent = 'Or Bearer';
      document.getElementById('pvSigLbl').textContent = 'Authorized Signature(s)';
      document.getElementById('pvWords').textContent = enWords;
    }

    document.getElementById('outEnWords').textContent = enWords;
    document.getElementById('outTcWords').textContent = tcWords;
    document.getElementById('outFigures').textContent = `${ccy === 'HKD' ? 'HK$' : ccy} ${figs}`;

    const dBox = document.getElementById('dateStatusBox');
    if (ds.status === 'post_dated') {
      dBox.className = 'callout callout-warn';
      dBox.textContent = lang === 'tc'
        ? `期票提醒：票面日期晚於今日 ${ds.daysAhead} 日。切勿於到期日前存入銀行，以免被當場退票。`
        : `Post-dated cheque (${ds.daysAhead} days ahead). Do NOT deposit early — banks will bounce post-dated cheques.`;
    } else if (ds.status === 'stale') {
      dBox.className = 'callout callout-err';
      dBox.textContent = lang === 'tc'
        ? `逾期支票：已超過 6 個日曆月有效兌付期（到期日 ${ds.expiryDate}，逾期 ${ds.daysStale} 日），請要求出票方重開。`
        : `Stale cheque: exceeded 6-calendar-month validity (expired ${ds.expiryDate}, ${ds.daysStale} days past). Request a replacement cheque.`;
    } else if (ds.status === 'valid') {
      dBox.className = 'callout callout-ok';
      dBox.textContent = lang === 'tc'
        ? `日期有效：須於 ${ds.expiryDate} 前存入（剩餘 ${ds.daysRemaining} 日，格式 DD / MM / YYYY）。`
        : `Valid issue date: deposit before ${ds.expiryDate} (${ds.daysRemaining} days remaining, HK format DD / MM / YYYY).`;
    } else {
      dBox.className = 'callout';
      dBox.textContent = lang === 'tc' ? '請選擇有效支票日期。' : 'Select a valid issue date.';
    }

    const p = PAYEE_PRESETS[activePresetKey] || PAYEE_PRESETS.ird;
    document.getElementById('backNoteBox').textContent = lang === 'tc' ? p.backTc : p.backEn;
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
    document.getElementById('fGuide').href = base + '/insights/hk-company-cheque-writing-crossed-guide';
    document.getElementById('guideLinkBtn').href = base + '/insights/hk-company-cheque-writing-crossed-guide';
    document.getElementById('fAnnual').href = base + '/company-annual-return';
    document.getElementById('footerLegal').innerHTML = lang === 'tc'
      ? '由 86HC（恒誠 · 86hc.com）發布 &mdash; 恒誠商務有限公司 HC BUSINESS LIMITED 營運（公司註冊編號：<span class="mono">2442486</span> &middot; 商業登記號碼：<span class="mono">66820292</span> &middot; 持牌 TCSP：<span class="mono">TC006431</span>）。樣張僅供書寫格式參考，簽發前請核對銀行授權印鑑要求。'
      : 'Published by 86HC (86hc.com) &mdash; operated by HC BUSINESS LIMITED (CR No. <span class="mono">2442486</span> &middot; BRN/UBI: <span class="mono">66820292</span> &middot; Licensed TCSP: <span class="mono">TC006431</span>). Specimen layout for formatting guidance only; verify exact bank mandate requirements before issuing cheques.';
    render();
  }

  function init() {
    const today = new Date();
    document.getElementById('dateInput').value = fmtIsoUtc(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())));
    applyLang();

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
      document.getElementById('chequeLangSel').value = lang;
      applyLang();
    });
    document.getElementById('printBtn').addEventListener('click', () => window.print());

    document.querySelectorAll('[data-payee]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePresetKey = btn.dataset.payee;
        const p = PAYEE_PRESETS[activePresetKey];
        if (p) {
          document.getElementById('payeeInput').value = lang === 'tc' ? p.tc : p.en;
          render();
        }
      });
    });

    document.querySelectorAll('input, select').forEach((el) => {
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });

    document.getElementById('copyEnBtn').addEventListener('click', () => copyText(document.getElementById('outEnWords').textContent, 'English words copied'));
    document.getElementById('copyTcBtn').addEventListener('click', () => copyText(document.getElementById('outTcWords').textContent, 'Traditional Chinese words copied'));
    document.getElementById('copyFigBtn').addEventListener('click', () => copyText(document.getElementById('outFigures').textContent, 'Formatted figures copied'));
  }

  init();
}

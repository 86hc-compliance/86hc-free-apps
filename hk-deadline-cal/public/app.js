'use strict';

(function () {
  const I18N = {
    en: {
      brandTitle: 'HK Company Deadline Calendar',
      brandSub: 'Form NAR1 42-day countdown, BRC renewal & Profits Tax (.ics)',
      calcLink: 'Fee Calculator ↗',
      heroTitle: 'Hong Kong Company Annual Return (NAR1) & Tax Deadline Calendar',
      heroLead: 'Enter your incorporation date and financial year-end to compute exact Cap. 622 Form NAR1 42-day due dates, all 5 late-fee escalation dates, Business Registration renewal, and IRD Profits Tax block-extension windows—then export directly to Apple, Google, or Outlook Calendar (.ics).',
      inputHeading: 'Company Profile',
      lblCompany: 'Company Name (Optional, shown in calendar events)',
      lblIncorp: 'Date of Incorporation (YYYY-MM-DD)',
      lblFye: 'Financial Year-End (Accounting Date)',
      lblBrc: 'Business Registration Certificate (BRC) Term',
      lblYear: 'Target Anniversary / Compliance Cycle Year',
      exportIcs: 'Download .ics Calendar File',
      copySummary: 'Copy Schedule',
      resultsHeading: 'Statutory Deadline Schedule',
      escalationHeading: 'Form NAR1 5-Tier Statutory Fee Escalation',
      colTier: 'Fee Tier',
      colWindow: 'Delivery Window',
      colFee: 'Statutory Fee',
      disclaimer: 'Reference schedule for Hong Kong private companies limited by shares under Companies Ordinance (Cap. 622) and Inland Revenue Department block extension practice. Confirm actual IRD return issue dates and public holiday rollovers with your licensed TCSP or tax representative.',
      copied: 'Deadline schedule copied',
      exported: 'Calendar (.ics) downloaded',
      daysLeft: (d) => (d >= 0 ? `${d} days until NAR1 due` : `${Math.abs(d)} days past NAR1 due`),
    },
    tc: {
      brandTitle: '香港公司周年申報及報稅日曆',
      brandSub: 'NAR1 42 日截止倒數、商業登記續期及利得稅日期 (.ics)',
      calcLink: '稅費計算器 ↗',
      heroTitle: '香港公司周年申報表（NAR1）42 日期限與報稅日曆生成器',
      heroLead: '輸入公司成立日期與年結日，即時計算《公司條例》（第 622 章）NAR1 42 日法定申報期、五級逾期罰款遞增日期、商業登記證（BRC）續期及稅務局利得稅整批延期窗口，並支援一鍵匯出 .ics 行事曆檔。',
      inputHeading: '公司資料設定',
      lblCompany: '公司名稱（選填，將顯示於行事曆事件標題）',
      lblIncorp: '公司成立日期 (YYYY-MM-DD)',
      lblFye: '會計年結日（財務年度終結日）',
      lblBrc: '商業登記證（BRC）有效期',
      lblYear: '目標周年／合規年度',
      exportIcs: '下載 .ics 行事曆檔案',
      copySummary: '複製期限摘要',
      resultsHeading: '法定申報與續期時間表',
      escalationHeading: '表格 NAR1 五級法定登記費遞增表',
      colTier: '費用級別',
      colWindow: '遞交時段',
      colFee: '法定費用',
      disclaimer: '本時間表僅供香港私人股份有限公司參考（依據《公司條例》第 622 章及稅務局整批延期慣例）。實際報稅表發出日及公眾假期順延請以持牌 TCSP 或稅務代表核實為準。',
      copied: '已複製期限時間表',
      exported: '已下載 .ics 行事曆檔案',
      daysLeft: (d) => (d >= 0 ? `距離 NAR1 截止尚餘 ${d} 日` : `已逾 NAR1 期限 ${Math.abs(d)} 日`),
    },
  };

  let lang = localStorage.getItem('86hc_cal_lang') || 'en';
  let theme = localStorage.getItem('86hc_cal_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  const els = {
    companyName: document.getElementById('companyName'),
    incorpDate: document.getElementById('incorpDate'),
    fyeCode: document.getElementById('fyeCode'),
    brcTerm: document.getElementById('brcTerm'),
    targetYear: document.getElementById('targetYear'),
    cycleSummary: document.getElementById('cycleSummary'),
    countdownBadge: document.getElementById('countdownBadge'),
    timelineList: document.getElementById('timelineList'),
    tierTableBody: document.getElementById('tierTableBody'),
    downloadIcsBtn: document.getElementById('downloadIcsBtn'),
    copySummaryBtn: document.getElementById('copySummaryBtn'),
    langToggle: document.getElementById('langToggle'),
    themeToggle: document.getElementById('themeToggle'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2200);
  }

  function parseDateUtc(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  }

  function formatIso(d) {
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatIcsDate(d) {
    return formatIso(d).replace(/-/g, '');
  }

  function addDays(d, days) {
    return new Date(d.getTime() + days * 86400000);
  }

  function addMonths(d, months) {
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + months;
    const day = d.getUTCDate();
    const tentative = new Date(Date.UTC(y, m, 1));
    const maxDay = new Date(Date.UTC(tentative.getUTCFullYear(), tentative.getUTCMonth() + 1, 0)).getUTCDate();
    return new Date(Date.UTC(tentative.getUTCFullYear(), tentative.getUTCMonth(), Math.min(day, maxDay)));
  }

  function computeSchedule() {
    const incorp = parseDateUtc(els.incorpDate.value || '2024-03-15');
    const targetYr = Math.max(incorp.getUTCFullYear() + 1, Number(els.targetYear.value) || 2027);
    const fye = els.fyeCode.value;
    const brcYears = Number(els.brcTerm.value) || 1;
    const company = els.companyName.value.trim() || (lang === 'tc' ? '香港有限公司' : 'HK Company');

    const anniv = new Date(Date.UTC(targetYr, incorp.getUTCMonth(), Math.min(
      incorp.getUTCDate(),
      new Date(Date.UTC(targetYr, incorp.getUTCMonth() + 1, 0)).getUTCDate()
    )));
    const nar1Due = addDays(anniv, 42);
    const t2End = addMonths(anniv, 3);
    const t3End = addMonths(anniv, 6);
    const t4End = addMonths(anniv, 9);

    const yearsElapsed = targetYr - incorp.getUTCFullYear();
    const brcDueYear = brcYears === 3
      ? incorp.getUTCFullYear() + Math.ceil(yearsElapsed / 3) * 3
      : targetYr;
    const brcExpiry = new Date(Date.UTC(brcDueYear, incorp.getUTCMonth(), incorp.getUTCDate()));
    const brcRenewNotice = addDays(brcExpiry, -30);

    let taxDue;
    let taxNote;
    if (fye === 'M') {
      taxDue = new Date(Date.UTC(targetYr, 10, 15));
      taxNote = lang === 'tc' ? '稅務局整批延期（M 類：3 月 31 日年結，通常延至 11 月 15 日）' : 'IRD Block Extension (Code M: 31 Mar FYE, indicative 15 Nov)';
    } else if (fye === 'D') {
      taxDue = new Date(Date.UTC(targetYr, 7, 15));
      taxNote = lang === 'tc' ? '稅務局整批延期（D 類：12 月 31 日年結，通常延至 8 月 15 日）' : 'IRD Block Extension (Code D: 31 Dec FYE, indicative 15 Aug)';
    } else {
      taxDue = new Date(Date.UTC(targetYr, 4, 2));
      taxNote = lang === 'tc' ? '稅務局 N 類通常於每年 4 月初發出後 1 個月內遞交' : 'IRD Code N: typically due within 1 month of early April issue';
    }

    const events = [
      {
        title: lang === 'tc' ? `${company} — NAR1 周年申報表日期` : `${company} — Form NAR1 Return Date`,
        date: anniv,
        note: lang === 'tc' ? '公司成立周年日，42 日法定申報窗口開始' : 'Incorporation anniversary; 42-day statutory filing window opens',
      },
      {
        title: lang === 'tc' ? `${company} — NAR1 42 日截止日（HK$105）` : `${company} — Form NAR1 42-Day Deadline (HK$105)`,
        date: nar1Due,
        note: lang === 'tc' ? '此日或之前遞交只需基本登記費 HK$105，逾期立即跳至 HK$870' : 'Deliver on or before this date for HK$105 fee; late filing jumps to HK$870',
      },
      {
        title: lang === 'tc' ? `${company} — 商業登記證（BRC）續期提醒` : `${company} — BRC Renewal Reminder (${brcYears}-Yr)`,
        date: brcRenewNotice,
        note: lang === 'tc' ? `商業登記證於 ${formatIso(brcExpiry)} 到期，建議提前 1 個月繳費續期` : `Certificate expires ${formatIso(brcExpiry)}; IRD issues renewal demand ~1 month prior`,
      },
      {
        title: lang === 'tc' ? `${company} — 利得稅報稅表（BIR51）參考期限` : `${company} — Profits Tax Return (BIR51) Window`,
        date: taxDue,
        note: taxNote,
      },
    ];

    const tiers = [
      {
        tier: lang === 'tc' ? '第 1 級（準時）' : 'Tier 1 (On Time)',
        window: `${formatIso(anniv)} – ${formatIso(nar1Due)}`,
        fee: 'HK$105',
      },
      {
        tier: lang === 'tc' ? '第 2 級（逾期 42 日後至 3 個月）' : 'Tier 2 (>42 days to 3 months)',
        window: `${formatIso(addDays(nar1Due, 1))} – ${formatIso(t2End)}`,
        fee: 'HK$870',
      },
      {
        tier: lang === 'tc' ? '第 3 級（3 至 6 個月）' : 'Tier 3 (>3 to 6 months)',
        window: `${formatIso(addDays(t2End, 1))} – ${formatIso(t3End)}`,
        fee: 'HK$1,740',
      },
      {
        tier: lang === 'tc' ? '第 4 級（6 至 9 個月）' : 'Tier 4 (>6 to 9 months)',
        window: `${formatIso(addDays(t3End, 1))} – ${formatIso(t4End)}`,
        fee: 'HK$2,610',
      },
      {
        tier: lang === 'tc' ? '第 5 級（超過 9 個月）' : 'Tier 5 (>9 months)',
        window: `${formatIso(addDays(t4End, 1))}+`,
        fee: 'HK$3,480',
      },
    ];

    return { company, targetYr, anniv, nar1Due, events, tiers };
  }

  function render() {
    const dict = I18N[lang];
    document.documentElement.lang = lang === 'tc' ? 'zh-Hant-HK' : 'en';
    document.documentElement.setAttribute('data-theme', theme);
    els.langToggle.textContent = lang === 'tc' ? 'EN' : '繁體';
    els.themeToggle.textContent = theme === 'dark' ? (lang === 'tc' ? '淺色' : 'Light') : (lang === 'tc' ? '深色' : 'Dark');

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const k = node.getAttribute('data-i18n');
      if (dict[k]) node.textContent = dict[k];
    });

    const data = computeSchedule();
    const todayUtc = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
    const diffDays = Math.round((data.nar1Due.getTime() - todayUtc.getTime()) / 86400000);

    els.cycleSummary.textContent = lang === 'tc'
      ? `${data.company} · ${data.targetYr} 年度周年申報與稅務合規期`
      : `${data.company} · ${data.targetYr} Annual Return & Tax Compliance Cycle`;
    els.countdownBadge.textContent = dict.daysLeft(diffDays);
    els.countdownBadge.className = `badge ${diffDays >= 0 ? 'badge-ok' : 'badge-warn'}`;

    els.timelineList.innerHTML = data.events.map((ev) => `
      <div class="event-card">
        <div>
          <div class="event-title">${ev.title}</div>
          <div class="event-note">${ev.note}</div>
        </div>
        <div class="event-date">${formatIso(ev.date)}</div>
      </div>
    `).join('');

    els.tierTableBody.innerHTML = data.tiers.map((t) => `
      <tr>
        <td>${t.tier}</td>
        <td class="mono">${t.window}</td>
        <td class="align-right mono"><strong>${t.fee}</strong></td>
      </tr>
    `).join('');
  }

  function buildIcs() {
    const data = computeSchedule();
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//86HC//HK Company Deadline Calendar//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];
    data.events.forEach((ev, idx) => {
      const dtStart = formatIcsDate(ev.date);
      const dtEnd = formatIcsDate(addDays(ev.date, 1));
      const cleanSummary = ev.title.replace(/[,;\\]/g, ' ');
      const cleanDesc = ev.note.replace(/[,;\\]/g, ' ');
      lines.push(
        'BEGIN:VEVENT',
        `UID:86hc-hk-cal-${data.targetYr}-${idx}-${dtStart}@hk-company.cloud.run`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART;VALUE=DATE:${dtStart}`,
        `DTEND;VALUE=DATE:${dtEnd}`,
        `SUMMARY:${cleanSummary}`,
        `DESCRIPTION:${cleanDesc} (https://hk-company.cloud.run/)`,
        'BEGIN:VALARM',
        'TRIGGER:-P14D',
        'ACTION:DISPLAY',
        `DESCRIPTION:14-day reminder: ${cleanSummary}`,
        'END:VALARM',
        'BEGIN:VALARM',
        'TRIGGER:-P3D',
        'ACTION:DISPLAY',
        `DESCRIPTION:3-day reminder: ${cleanSummary}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  els.downloadIcsBtn.addEventListener('click', () => {
    const ics = buildIcs();
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `hk-company-deadlines-${els.targetYear.value || '2027'}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    showToast(I18N[lang].exported);
  });

  els.copySummaryBtn.addEventListener('click', async () => {
    const data = computeSchedule();
    const text = data.events.map((e) => `${formatIso(e.date)} — ${e.title}: ${e.note}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(I18N[lang].copied);
    } catch {
      showToast(text.slice(0, 60));
    }
  });

  [els.companyName, els.incorpDate, els.fyeCode, els.brcTerm, els.targetYear].forEach((input) => {
    input.addEventListener('input', render);
    input.addEventListener('change', render);
  });

  els.langToggle.addEventListener('click', () => {
    lang = lang === 'en' ? 'tc' : 'en';
    localStorage.setItem('86hc_cal_lang', lang);
    render();
  });

  els.themeToggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('86hc_cal_theme', theme);
    render();
  });

  render();
})();

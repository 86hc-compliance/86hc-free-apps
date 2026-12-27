'use strict';

/* Curated major commercial jurisdictions anchored to HCCH 1961 Apostille Convention (cid=41) */
const APOSTILLE_PARTIES = [
  { code: 'HK', nameEn: 'Hong Kong SAR (China)', nameTc: '中國香港特別行政區', party: true, eif: '1965-04-25', sovereignGroup: 'PRC', notes: 'High Court LG115, 38 Queensway, Admiralty (HK$ 125/Apostille).' },
  { code: 'CN', nameEn: 'China (Mainland)', nameTc: '中國內地', party: true, eif: '2023-11-07', sovereignGroup: 'PRC', notes: 'Convention does NOT apply between Mainland China and HK/Macao SARs.' },
  { code: 'MO', nameEn: 'Macao SAR (China)', nameTc: '中國澳門特別行政區', party: true, eif: '1969-02-04', sovereignGroup: 'PRC', notes: 'Separate intra-PRC arrangements apply with Mainland China.' },
  { code: 'US', nameEn: 'United States', nameTc: '美國', party: true, eif: '1981-10-15' },
  { code: 'GB', nameEn: 'United Kingdom', nameTc: '英國', party: true, eif: '1965-01-24' },
  { code: 'CA', nameEn: 'Canada', nameTc: '加拿大', party: true, eif: '2024-01-11', notes: 'Recent accession (effective 2024-01-11).' },
  { code: 'SG', nameEn: 'Singapore', nameTc: '新加坡', party: true, eif: '2021-09-16', notes: 'Singapore Academy of Law issues e-Apostilles.' },
  { code: 'JP', nameEn: 'Japan', nameTc: '日本', party: true, eif: '1970-07-27' },
  { code: 'KR', nameEn: 'South Korea', nameTc: '韓國', party: true, eif: '2007-07-14' },
  { code: 'AU', nameEn: 'Australia', nameTc: '澳洲', party: true, eif: '1995-03-16' },
  { code: 'NZ', nameEn: 'New Zealand', nameTc: '新西蘭', party: true, eif: '2001-11-22' },
  { code: 'DE', nameEn: 'Germany', nameTc: '德國', party: true, eif: '1966-02-13' },
  { code: 'FR', nameEn: 'France', nameTc: '法國', party: true, eif: '1965-01-24' },
  { code: 'NL', nameEn: 'Netherlands', nameTc: '荷蘭', party: true, eif: '1965-10-08' },
  { code: 'CH', nameEn: 'Switzerland', nameTc: '瑞士', party: true, eif: '1973-03-11' },
  { code: 'IE', nameEn: 'Ireland', nameTc: '愛爾蘭', party: true, eif: '1999-03-09' },
  { code: 'LU', nameEn: 'Luxembourg', nameTc: '盧森堡', party: true, eif: '1979-06-03' },
  { code: 'IT', nameEn: 'Italy', nameTc: '意大利', party: true, eif: '1978-02-11' },
  { code: 'ES', nameEn: 'Spain', nameTc: '西班牙', party: true, eif: '1978-09-25' },
  { code: 'PT', nameEn: 'Portugal', nameTc: '葡萄牙', party: true, eif: '1969-02-04' },
  { code: 'BE', nameEn: 'Belgium', nameTc: '比利時', party: true, eif: '1976-02-09' },
  { code: 'AT', nameEn: 'Austria', nameTc: '奧地利', party: true, eif: '1968-01-13' },
  { code: 'SE', nameEn: 'Sweden', nameTc: '瑞典', party: true, eif: '1999-05-01' },
  { code: 'NO', nameEn: 'Norway', nameTc: '挪威', party: true, eif: '1983-07-29' },
  { code: 'DK', nameEn: 'Denmark', nameTc: '丹麥', party: true, eif: '2006-12-29' },
  { code: 'FI', nameEn: 'Finland', nameTc: '芬蘭', party: true, eif: '1985-08-26' },
  { code: 'PL', nameEn: 'Poland', nameTc: '波蘭', party: true, eif: '2005-08-14' },
  { code: 'CZ', nameEn: 'Czechia', nameTc: '捷克', party: true, eif: '1999-03-16' },
  { code: 'GR', nameEn: 'Greece', nameTc: '希臘', party: true, eif: '1985-05-18' },
  { code: 'HU', nameEn: 'Hungary', nameTc: '匈牙利', party: true, eif: '1973-01-18' },
  { code: 'RO', nameEn: 'Romania', nameTc: '羅馬尼亞', party: true, eif: '2001-03-16' },
  { code: 'BG', nameEn: 'Bulgaria', nameTc: '保加利亞', party: true, eif: '2001-04-29' },
  { code: 'HR', nameEn: 'Croatia', nameTc: '克羅地亞', party: true, eif: '1991-10-08' },
  { code: 'SK', nameEn: 'Slovakia', nameTc: '斯洛伐克', party: true, eif: '2002-02-18' },
  { code: 'SI', nameEn: 'Slovenia', nameTc: '斯洛文尼亞', party: true, eif: '1991-06-25' },
  { code: 'EE', nameEn: 'Estonia', nameTc: '愛沙尼亞', party: true, eif: '2001-09-30' },
  { code: 'LV', nameEn: 'Latvia', nameTc: '拉脫維亞', party: true, eif: '1996-01-30' },
  { code: 'LT', nameEn: 'Lithuania', nameTc: '立陶宛', party: true, eif: '1997-07-19' },
  { code: 'CY', nameEn: 'Cyprus', nameTc: '塞浦路斯', party: true, eif: '1973-04-30' },
  { code: 'MT', nameEn: 'Malta', nameTc: '馬耳他', party: true, eif: '1968-03-03' },
  { code: 'IS', nameEn: 'Iceland', nameTc: '冰島', party: true, eif: '2004-11-27' },
  { code: 'LI', nameEn: 'Liechtenstein', nameTc: '列支敦士登', party: true, eif: '1972-09-17' },
  { code: 'MC', nameEn: 'Monaco', nameTc: '摩納哥', party: true, eif: '2002-12-31' },
  { code: 'AD', nameEn: 'Andorra', nameTc: '安道爾', party: true, eif: '1996-12-31' },
  { code: 'SM', nameEn: 'San Marino', nameTc: '聖馬力諾', party: true, eif: '1995-02-13' },
  { code: 'AL', nameEn: 'Albania', nameTc: '阿爾巴尼亞', party: true, eif: '2004-05-09' },
  { code: 'BA', nameEn: 'Bosnia and Herzegovina', nameTc: '波斯尼亞和黑塞哥維那', party: true, eif: '1992-03-06' },
  { code: 'ME', nameEn: 'Montenegro', nameTc: '黑山', party: true, eif: '2006-06-03' },
  { code: 'MK', nameEn: 'North Macedonia', nameTc: '北馬其頓', party: true, eif: '1991-11-17' },
  { code: 'RS', nameEn: 'Serbia', nameTc: '塞爾維亞', party: true, eif: '1992-04-27' },
  { code: 'UA', nameEn: 'Ukraine', nameTc: '烏克蘭', party: true, eif: '2003-12-22' },
  { code: 'MD', nameEn: 'Moldova', nameTc: '摩爾多瓦', party: true, eif: '2007-03-16' },
  { code: 'GE', nameEn: 'Georgia', nameTc: '格魯吉亞', party: true, eif: '2007-05-14' },
  { code: 'AM', nameEn: 'Armenia', nameTc: '亞美尼亞', party: true, eif: '1994-08-14' },
  { code: 'AZ', nameEn: 'Azerbaijan', nameTc: '阿塞拜疆', party: true, eif: '2005-03-02' },
  { code: 'KZ', nameEn: 'Kazakhstan', nameTc: '哈薩克', party: true, eif: '2001-01-30' },
  { code: 'UZ', nameEn: 'Uzbekistan', nameTc: '烏茲別克', party: true, eif: '2012-04-15' },
  { code: 'KG', nameEn: 'Kyrgyzstan', nameTc: '吉爾吉斯', party: true, eif: '2011-07-31' },
  { code: 'TJ', nameEn: 'Tajikistan', nameTc: '塔吉克', party: true, eif: '2015-10-31' },
  { code: 'MN', nameEn: 'Mongolia', nameTc: '蒙古', party: true, eif: '2009-12-31' },
  { code: 'RU', nameEn: 'Russia', nameTc: '俄羅斯', party: true, eif: '1992-05-31' },
  { code: 'BY', nameEn: 'Belarus', nameTc: '白俄羅斯', party: true, eif: '1992-05-31' },
  { code: 'TR', nameEn: 'Türkiye', nameTc: '土耳其', party: true, eif: '1985-09-29' },
  { code: 'IL', nameEn: 'Israel', nameTc: '以色列', party: true, eif: '1978-08-14' },
  { code: 'SA', nameEn: 'Saudi Arabia', nameTc: '沙特阿拉伯', party: true, eif: '2022-12-07' },
  { code: 'BH', nameEn: 'Bahrain', nameTc: '巴林', party: true, eif: '2013-12-31' },
  { code: 'OM', nameEn: 'Oman', nameTc: '阿曼', party: true, eif: '2012-01-30' },
  { code: 'IN', nameEn: 'India', nameTc: '印度', party: true, eif: '2005-07-14', hasBilateralObjections: true, notes: 'Verify bilateral objection list before dispatch.' },
  { code: 'PK', nameEn: 'Pakistan', nameTc: '巴基斯坦', party: true, eif: '2023-03-09', hasBilateralObjections: true, notes: 'Verify bilateral objection list before dispatch.' },
  { code: 'BD', nameEn: 'Bangladesh', nameTc: '孟加拉國', party: true, eif: '2025-03-30', hasBilateralObjections: true, notes: 'Effective 2025-03-30; check bilateral objections.' },
  { code: 'ID', nameEn: 'Indonesia', nameTc: '印度尼西亞', party: true, eif: '2022-06-04' },
  { code: 'PH', nameEn: 'Philippines', nameTc: '菲律賓', party: true, eif: '2019-05-14' },
  { code: 'BN', nameEn: 'Brunei', nameTc: '文萊', party: true, eif: '1987-12-03' },
  { code: 'VN', nameEn: 'Vietnam', nameTc: '越南', party: true, eif: '2026-09-11', hasBilateralObjections: true, notes: 'Effective 2026-09-11; check bilateral objections with receiving authority.' },
  { code: 'TH', nameEn: 'Thailand', nameTc: '泰國', party: false, pendingEif: '2027-02-28', notes: 'Consular legalisation required until 2027-02-28; Apostille applies thereafter.' },
  { code: 'ZA', nameEn: 'South Africa', nameTc: '南非', party: true, eif: '1995-04-30' },
  { code: 'MU', nameEn: 'Mauritius', nameTc: '毛里求斯', party: true, eif: '1968-12-20' },
  { code: 'SC', nameEn: 'Seychelles', nameTc: '塞舌爾', party: true, eif: '1979-03-31' },
  { code: 'MA', nameEn: 'Morocco', nameTc: '摩洛哥', party: true, eif: '2016-08-14' },
  { code: 'TN', nameEn: 'Tunisia', nameTc: '突尼斯', party: true, eif: '2018-03-30' },
  { code: 'DZ', nameEn: 'Algeria', nameTc: '阿爾及利亞', party: true, eif: '2026-07-09', notes: 'Recent accession (effective 2026-07-09).' },
  { code: 'RW', nameEn: 'Rwanda', nameTc: '盧旺達', party: true, eif: '2024-06-05', notes: 'Recent accession (effective 2024-06-05).' },
  { code: 'NA', nameEn: 'Namibia', nameTc: '納米比亞', party: true, eif: '2001-01-30' },
  { code: 'BW', nameEn: 'Botswana', nameTc: '博茨瓦納', party: true, eif: '1968-09-16' },
  { code: 'SN', nameEn: 'Senegal', nameTc: '塞內加爾', party: true, eif: '2023-03-23' },
  { code: 'BR', nameEn: 'Brazil', nameTc: '巴西', party: true, eif: '2016-08-14' },
  { code: 'MX', nameEn: 'Mexico', nameTc: '墨西哥', party: true, eif: '1995-08-14' },
  { code: 'AR', nameEn: 'Argentina', nameTc: '阿根廷', party: true, eif: '1988-02-18' },
  { code: 'CL', nameEn: 'Chile', nameTc: '智利', party: true, eif: '2016-08-30' },
  { code: 'CO', nameEn: 'Colombia', nameTc: '哥倫比亞', party: true, eif: '2001-01-30' },
  { code: 'PE', nameEn: 'Peru', nameTc: '秘魯', party: true, eif: '2010-09-30' },
  { code: 'UY', nameEn: 'Uruguay', nameTc: '烏拉圭', party: true, eif: '2012-10-14' },
  { code: 'EC', nameEn: 'Ecuador', nameTc: '厄瓜多爾', party: true, eif: '2005-04-02' },
  { code: 'CR', nameEn: 'Costa Rica', nameTc: '哥斯達黎加', party: true, eif: '2011-12-14' },
  { code: 'PA', nameEn: 'Panama', nameTc: '巴拿馬', party: true, eif: '1991-08-04' },
  { code: 'DO', nameEn: 'Dominican Republic', nameTc: '多明尼加', party: true, eif: '2009-08-30' },
  { code: 'KY', nameEn: 'Cayman Islands (UK)', nameTc: '開曼群島', party: true, eif: '1965-04-25' },
  { code: 'VG', nameEn: 'British Virgin Islands (UK)', nameTc: '英屬維爾京群島 (BVI)', party: true, eif: '1965-04-25' },
  { code: 'BM', nameEn: 'Bermuda (UK)', nameTc: '百慕達', party: true, eif: '1965-04-25' },
  { code: 'JE', nameEn: 'Jersey (UK)', nameTc: '澤西島', party: true, eif: '1965-04-25' },
  { code: 'GG', nameEn: 'Guernsey (UK)', nameTc: '根西島', party: true, eif: '1965-04-25' },
  { code: 'IM', nameEn: 'Isle of Man (UK)', nameTc: '曼島', party: true, eif: '1965-04-25' },
  { code: 'GI', nameEn: 'Gibraltar (UK)', nameTc: '直布羅陀', party: true, eif: '1965-04-25' },
  { code: 'WS', nameEn: 'Samoa', nameTc: '薩摩亞', party: true, eif: '1999-09-13' },
  { code: 'MH', nameEn: 'Marshall Islands', nameTc: '馬紹爾群島', party: true, eif: '1992-08-14' },
  { code: 'BB', nameEn: 'Barbados', nameTc: '巴巴多斯', party: true, eif: '1966-11-30' },
  { code: 'BS', nameEn: 'Bahamas', nameTc: '巴哈馬', party: true, eif: '1973-07-10' },
  /* Major non-parties requiring consular legalisation */
  { code: 'AE', nameEn: 'United Arab Emirates', nameTc: '阿聯酋', party: false, notes: 'Non-party: consular legalisation required (MOFA / Embassy).' },
  { code: 'MY', nameEn: 'Malaysia', nameTc: '馬來西亞', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'QA', nameEn: 'Qatar', nameTc: '卡塔爾', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'KW', nameEn: 'Kuwait', nameTc: '科威特', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'EG', nameEn: 'Egypt', nameTc: '埃及', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'TW', nameEn: 'Taiwan', nameTc: '台灣地區', party: false, notes: 'Not an HCCH contracting party; separate authentication rules apply.' },
  { code: 'KH', nameEn: 'Cambodia', nameTc: '柬埔寨', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'MM', nameEn: 'Myanmar', nameTc: '緬甸', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'LA', nameEn: 'Laos', nameTc: '老撾', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'JO', nameEn: 'Jordan', nameTc: '約旦', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'LB', nameEn: 'Lebanon', nameTc: '黎巴嫩', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'NG', nameEn: 'Nigeria', nameTc: '尼日利亞', party: false, notes: 'Non-party: consular legalisation required.' },
  { code: 'KE', nameEn: 'Kenya', nameTc: '肯尼亞', party: false, notes: 'Non-party: consular legalisation required.' },
];

function getParty(code) {
  return APOSTILLE_PARTIES.find((p) => p.code === String(code || '').toUpperCase()) || null;
}

function resolveLegalisationRoute(opts) {
  const origin = getParty(opts && opts.origin);
  const dest = getParty(opts && opts.destination);
  const docType = opts && opts.docType === 'private' ? 'private' : 'public';

  if (!origin || !dest) {
    return { route: 'INVALID_SELECTION', steps: [], titleEn: 'Select valid jurisdictions', titleTc: '請選擇有效司法管轄區' };
  }

  if (origin.code === dest.code) {
    return {
      route: 'DOMESTIC_NO_APOSTILLE',
      category: 'apostille',
      timelineEn: 'Domestic',
      timelineTc: '本地適用',
      titleEn: 'No Apostille or Legalisation Required (Domestic Use)',
      titleTc: '無須辦理海牙認證或領事認證（本地使用）',
      summaryEn: `Documents issued and used inside ${origin.nameEn} follow standard domestic certification rules.`,
      summaryTc: `在${origin.nameTc}境內簽發及使用的文件按本地常規核證規則辦理即可。`,
      stepsEn: ['Obtain an official certified copy or standard notarization if requested by the local authority.'],
      stepsTc: ['如接收機構要求，直接申請本地官方核證副本或常規公證即可。'],
    };
  }

  if (origin.code === 'HK' && dest.code === 'CN') {
    return {
      route: 'CAAO_TRANSFER',
      category: 'caao',
      timelineEn: '5–8 working days',
      timelineTc: '約 5–8 個工作天',
      titleEn: 'China-Appointed Attesting Officer (CAAO) + Transfer Stamp',
      titleTc: '中國委託公證人公證 + 中國法律服務（香港）轉遞專用章',
      summaryEn: 'Despite China joining the 1961 Hague Convention on 2023-11-07, the Convention does NOT apply between Hong Kong SAR and Mainland China (same sovereign state). High Court Apostilles are rejected at Mainland China counters.',
      summaryTc: '儘管中國內地已於 2023-11-07 生效適用 1961 年《海牙公約》，惟公約不適用於香港特別行政區與中國內地之間。僅持香港高等法院海牙認證的文件在內地窗口將不獲受理。',
      stepsEn: docType === 'private'
        ? [
            'Conduct official Companies Registry / IRD searches (latest CI, BRC, NAR1/NNC1).',
            'Director signs Board Resolution / POA in person before a Hong Kong China-Appointed Attesting Officer (CAAO).',
            'CAAO issues attested certificate (1 original + 1 duplicate specifying exact Mainland city & purpose).',
            'Submit to China Legal Service (H.K.) Ltd. for review and official transfer stamp.',
          ]
        : [
            'Conduct official Companies Registry / IRD searches (latest CI, BRC, NAR1/NNC1).',
            'CAAO prepares Corporate Status Certificate (typically no director visit required for pure registry filings).',
            'Issue 1 original + 1 duplicate specifying exact Mainland city and intended use.',
            'Submit to China Legal Service (H.K.) Ltd. for official transfer stamp.',
          ],
      stepsTc: docType === 'private'
        ? [
            '先向香港公司註冊處及稅務局執行官方查冊（核驗最新 CI、BRC、NAR1/NNC1）。',
            '董事須親臨中國委託公證人（CAAO）律師樓當面簽署董事會決議或授權委託書。',
            '由委託公證人出具一正一副制式公證書（列明內地指定省市及用途）。',
            '送交中國法律服務（香港）有限公司審核並加蓋轉遞專用章。',
          ]
        : [
            '先向香港公司註冊處及稅務局執行官方查冊（核驗最新 CI、BRC、NAR1/NNC1）。',
            '由中國委託公證人出具公司資料（狀況）證明書（純客觀查冊通常無須董事親臨面簽）。',
            '出具一正一副制式公證書（列明內地指定省市及用途）。',
            '送交中國法律服務（香港）有限公司審核並加蓋轉遞專用章。',
          ],
    };
  }

  if (
    (origin.code === 'CN' && dest.code === 'HK')
    || (origin.sovereignGroup === 'PRC' && dest.sovereignGroup === 'PRC')
  ) {
    return {
      route: 'INTRA_PRC_NOTARIZATION',
      category: 'caao',
      timelineEn: '5–10 working days',
      timelineTc: '約 5–10 個工作天',
      titleEn: 'Intra-PRC Notarisation Rules (Hague Apostille Does Not Apply)',
      titleTc: '內地／港澳跨法域公證機制（不適用海牙認證）',
      summaryEn: `The 1961 Hague Convention does not apply between ${origin.nameEn} and ${dest.nameEn}. Follow Mainland Notary Public / Macao notarisation procedures rather than Apostille.`,
      summaryTc: `1961 年《海牙公約》不適用於${origin.nameTc}與${dest.nameTc}之間，請按內地公證處或港澳既有轉遞安排辦理。`,
      stepsEn: [
        'Prepare original corporate or personal documents in the issuing jurisdiction.',
        'Notarise through an authorized local notary office (e.g. Mainland Notary Public Office for cross-border use).',
        'Confirm whether the receiving Hong Kong / Macao institution requires bilingual translation or certified copy.',
      ],
      stepsTc: [
        '於文件簽發地準備公司或個人文件正本。',
        '經當地合資格公證機構出具涉外／涉港澳使用公證書。',
        '向接收機構確認是否須附英文或中文譯本。',
      ],
    };
  }

  if (origin.pendingEif || dest.pendingEif) {
    const pSide = origin.pendingEif ? origin : dest;
    return {
      route: 'CONSULAR_PENDING_APOSTILLE',
      category: 'consular',
      timelineEn: '10–20 working days',
      timelineTc: '約 10–20 個工作天',
      titleEn: `Consular Legalisation (Until ${pSide.pendingEif})`,
      titleTc: `領事認證（${pSide.pendingEif} 起方改適用海牙認證）`,
      summaryEn: `${pSide.nameEn} has deposited accession with pending entry into force on ${pSide.pendingEif}. Before that date, consular legalisation is still required.`,
      summaryTc: `${pSide.nameTc}的海牙公約預計於 ${pSide.pendingEif} 正式生效；生效前仍須辦理領事認證，生效後可改辦海牙認證。`,
      stepsEn: [
        origin.code === 'HK' && docType === 'public'
          ? 'Obtain Registrar-certified public copy (or HK Notary Public certificate).'
          : `Have the document notarized by a qualified Notary Public in ${origin.nameEn}.`,
        `Authenticate the notary/official signature at ${origin.code === 'HK' ? 'High Court of Hong Kong (LG115)' : 'origin MFA / competent authority'}.`,
        `Submit to the ${dest.nameEn} Consulate General / Embassy for consular legalisation (or switch to Apostille on/after ${pSide.pendingEif}).`,
      ],
      stepsTc: [
        origin.code === 'HK' && docType === 'public'
          ? '向公司註冊處／稅務局申領官方核證本（或經香港國際公證人公證）。'
          : `先於${origin.nameTc}經合資格公證人出具公證書。`,
        `送交${origin.code === 'HK' ? '香港高等法院登記處（LG115 室）' : '簽發地外交部／主管機關'}核驗簽名。`,
        `送交${dest.nameTc}駐當地總領事館／大使館加蓋領事認證章（${pSide.pendingEif} 起可改辦海牙認證）。`,
      ],
    };
  }

  if (origin.party && dest.party) {
    const hasObj = Boolean(origin.hasBilateralObjections || dest.hasBilateralObjections);
    const isHk = origin.code === 'HK';
    const stepsEn = isHk && docType === 'public'
      ? [
          'Channel A (Public Document): Request a Registrar-certified copy directly from the Companies Registry or IRD — no Notary Public required.',
          'Submit directly to the High Court of Hong Kong Apostille Service Office (LG115, 38 Queensway, Admiralty) with HK$ 125 statutory fee.',
          'Collect the affixed Hague Apostille certificate (no further embassy legalisation needed).',
        ]
      : isHk
        ? [
            'Channel B (Private Document): Engage a Hong Kong Notary Public to verify records and issue a Notarial Certificate.',
            'Submit the notarized bundle to the High Court of Hong Kong (LG115, 38 Queensway, Admiralty) with HK$ 125 statutory fee.',
            'Collect the affixed Hague Apostille certificate.',
          ]
        : [
            docType === 'public'
              ? `Obtain the official public document from the issuing government authority in ${origin.nameEn}.`
              : `Have the private document notarized by a qualified Notary Public in ${origin.nameEn}.`,
            `Apply for a 1961 Hague Apostille from the designated Competent Authority of ${origin.nameEn}.`,
            `Present directly in ${dest.nameEn} without consular legalisation.`,
          ];
    const stepsTc = isHk && docType === 'public'
      ? [
          '通道 A（政府公開核證本）：直接向公司註冊處或稅務局申領官方核證本，可免聘香港國際公證人。',
          '遞交至香港高等法院海牙認證服務處（金鐘道 38 號 LG115 室），繳交官費 HK$ 125。',
          '領取附加證明書（Apostille），無須再經目的地領事館加簽。',
        ]
      : isHk
        ? [
            '通道 B（公司內部及商業文件）：先聘請香港國際公證人（Notary Public）查冊核實並出具公證書。',
            '送交香港高等法院登記處（LG115 室）核驗公證人簽名並繳付官費 HK$ 125。',
            '領取海牙認證附加證明書（Apostille）。',
          ]
        : [
            docType === 'public'
              ? `向${origin.nameTc}相關政府機關申領正式公開核證文件。`
              : `於${origin.nameTc}經合資格公證人出具公證書。`,
            `向${origin.nameTc}指定主管機關申請 1961 年海牙認證（Apostille）。`,
            `直接送交${dest.nameTc}使用，免辦領事認證。`,
          ];

    return {
      route: hasObj ? 'HAGUE_APOSTILLE_WITH_OBJECTIONS' : 'HAGUE_APOSTILLE',
      category: 'apostille',
      timelineEn: isHk && docType === 'public' ? '3–5 working days (HK$ 125 fee)' : '4–6 working days',
      timelineTc: isHk && docType === 'public' ? '約 3–5 個工作天（官費 HK$ 125）' : '約 4–6 個工作天',
      titleEn: hasObj ? '1961 Hague Apostille (Check Bilateral Objections)' : '1961 Hague Apostille Applicable',
      titleTc: hasObj ? '適用 1961 年海牙認證（請核實雙邊異議）' : '適用 1961 年海牙認證（Apostille）',
      summaryEn: hasObj
        ? `Both ${origin.nameEn} and ${dest.nameEn} are contracting parties, but at least one holds bilateral objections under the Convention. Confirm acceptance with the HCCH table and receiving authority before filing.`
        : `Both ${origin.nameEn} and ${dest.nameEn} are active contracting parties to the 1961 Hague Apostille Convention. Embassy/consular legalisation is abolished.`,
      summaryTc: hasObj
        ? `${origin.nameTc}與${dest.nameTc}均為海牙公約締約方，惟其中一方存有雙邊異議紀錄。遞件前請查核 HCCH 官方異議表及接收機構要求。`
        : `${origin.nameTc}與${dest.nameTc}均為 1961 年《海牙公約》生效締約方，可免辦駐港／駐外領事館認證，直接辦理海牙認證。`,
      stepsEn,
      stepsTc,
    };
  }

  return {
    route: 'CONSULAR_LEGALISATION',
    category: 'consular',
    timelineEn: '10–20 working days',
    timelineTc: '約 10–20 個工作天',
    titleEn: 'Consular Legalisation Required (3-Step Chain)',
    titleTc: '須辦理三級領事認證（非海牙締約國）',
    summaryEn: `At least one side (${!origin.party ? origin.nameEn : dest.nameEn}) is not a contracting party to the 1961 Hague Convention. An Apostille alone will be rejected.`,
    summaryTc: `${!origin.party ? origin.nameTc : dest.nameTc}尚未生效適用 1961 年《海牙公約》，僅辦海牙認證將不獲受理，須走三級領事認證流程。`,
    stepsEn: [
      `Have the document notarized by a qualified Notary Public in ${origin.nameEn}.`,
      `Authenticate the notary signature at ${origin.code === 'HK' ? 'the High Court of Hong Kong (LG115)' : 'the origin Ministry of Foreign Affairs / competent office'}.`,
      `Submit to the ${dest.nameEn} Consulate General / Embassy for final consular legalisation (some jurisdictions require sworn translation).`,
    ],
    stepsTc: [
      `先由${origin.nameTc}合資格公證人出具公證書。`,
      `送交${origin.code === 'HK' ? '香港高等法院登記處（LG115 室）' : '簽發地外交部／主管機構'}核驗公證人簽名。`,
      `送交${dest.nameTc}駐當地總領事館／大使館辦理最終領事加簽（部分國家須附指定譯本）。`,
    ],
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { resolveLegalisationRoute, APOSTILLE_PARTIES };
}

/* Browser UI */
if (typeof document !== 'undefined') {
  const I18N = {
    en: {
      brandTitle: '86HC Apostille Route Checker',
      brandSubtitle: '1961 Hague Convention (HCCH cid=41) & HK CAAO routing',
      langSwitch: '繁體',
      heroTitle: '1961 Hague Apostille & Legalisation Route Checker',
      heroLead: 'Select document origin, destination, and type to identify the exact cross-border authentication route — distinguishing 1961 Hague Apostilles (130 contracting parties), consular legalisation, pending accessions (Thailand 2027-02-28), and Hong Kong’s China-Appointed Attesting Officer (CAAO) transfer mechanism for Mainland China.',
      tabChecker: 'Route Checker',
      tabDirectory: 'Contracting Parties & Status Directory',
      lblOrigin: 'Document Origin (Issued In)',
      lblDest: 'Destination (Used In)',
      lblDocType: 'Document Type',
      optPublic: 'Official Public Record',
      subPublic: 'e.g. Registrar-certified CI / NAR1 / BRC',
      optPrivate: 'Private Corporate Document',
      subPrivate: 'Board resolution, POA, SCR, contracts',
      swapBtn: 'Swap Origin & Destination',
      dirHeading: 'Curated HCCH 1961 Convention Status Directory',
      dirDesc: 'Covers 110+ major commercial jurisdictions (full official list of 130 contracting parties maintained on hcch.net).',
      colJurisdiction: 'Jurisdiction',
      colStatus: 'Convention Status',
      colEif: 'Entry Into Force',
      colNotes: 'Notes',
      readGuide: 'Read Apostille vs CAAO Guide',
    },
    tc: {
      brandTitle: '86HC 海牙認證與公證路徑速查',
      brandSubtitle: '1961 年海牙公約（HCCH cid=41）與香港委託公證人路徑',
      langSwitch: 'EN',
      heroTitle: '1961 年海牙認證與涉外公證路徑速查器',
      heroLead: '選擇文件簽發地、使用目的地與文件類型，即刻判別跨境認證路徑：區分海牙認證（全球 130 個締約方）、三級領事認證、待生效國家（泰國 2027-02-28），以及香港文件往中國內地適用的中國委託公證人轉遞機制。',
      tabChecker: '認證路徑速查',
      tabDirectory: '締約方與生效日期名冊',
      lblOrigin: '文件簽發地',
      lblDest: '文件使用目的地',
      lblDocType: '文件類型',
      optPublic: '官方核證公開文件',
      subPublic: '例如處長核證 CI / NAR1 / BRC',
      optPrivate: '公司內部及商業文件',
      subPrivate: '董事會決議、授權書、SCR、合約',
      swapBtn: '互換簽發地與目的地',
      dirHeading: '1961 年海牙公約主要司法管轄區狀態名冊',
      dirDesc: '收錄 110+ 個主要商業法域（全球 130 個締約方完整官方清單請參閱 hcch.net）。',
      colJurisdiction: '司法管轄區',
      colStatus: '公約狀態',
      colEif: '生效日期',
      colNotes: '備註',
      readGuide: '查閱海牙認證與委託公證指南',
    },
  };

  let lang = 'en';

  function esc(v) {
    return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; }
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function populateSelectors() {
    const prevO = document.getElementById('originSel').value || 'HK';
    const prevD = document.getElementById('destSel').value || 'CN';
    const sorted = APOSTILLE_PARTIES.slice().sort((a, b) => {
      if (a.code === 'HK') return -1;
      if (b.code === 'HK') return 1;
      return (lang === 'tc' ? a.nameTc : a.nameEn).localeCompare(lang === 'tc' ? b.nameTc : b.nameEn);
    });
    const html = sorted.map((p) => `<option value="${esc(p.code)}">${esc(lang === 'tc' ? p.nameTc : p.nameEn)} (${esc(p.code)})</option>`).join('');
    document.getElementById('originSel').innerHTML = html;
    document.getElementById('destSel').innerHTML = html;
    document.getElementById('originSel').value = prevO;
    document.getElementById('destSel').value = prevD;
  }

  function renderRoute() {
    const origin = document.getElementById('originSel').value;
    const dest = document.getElementById('destSel').value;
    const docType = document.querySelector('input[name="docType"]:checked').value;
    document.querySelectorAll('#docTypeGroup .radio-card').forEach((lbl) => {
      lbl.classList.toggle('selected', lbl.querySelector('input').checked);
    });

    const res = resolveLegalisationRoute({ origin, destination: dest, docType });
    const box = document.getElementById('routeResult');
    box.className = `verdict-card ${res.category || ''}`;
    const title = lang === 'tc' ? res.titleTc : res.titleEn;
    const summary = lang === 'tc' ? res.summaryTc : res.summaryEn;
    const steps = lang === 'tc' ? res.stepsTc : res.stepsEn;
    const guideBase = lang === 'tc' ? 'https://www.86hc.com/tc' : 'https://www.86hc.com/en';

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">
        <h2 class="verdict-title">${esc(title)}</h2>
        <span class="badge mono">${esc(origin)} → ${esc(dest)}</span>
      </div>
      <p style="margin:10px 0 0; font-size:13.5px; line-height:1.6;">${esc(summary)}</p>
      <div class="meta-grid">
        <div class="meta-box">
          <div class="meta-k">${lang === 'tc' ? '預計周期' : 'Typical Timeline'}</div>
          <div class="meta-v">${esc(lang === 'tc' ? res.timelineTc : res.timelineEn)}</div>
        </div>
        <div class="meta-box">
          <div class="meta-k">${lang === 'tc' ? '路徑代碼' : 'Route Code'}</div>
          <div class="meta-v mono" style="font-size:12px;">${esc(res.route)}</div>
        </div>
      </div>
      <ol class="step-list">
        ${steps.map((s, idx) => `<li class="step-item"><span class="step-num num">${idx + 1}</span><span>${esc(s)}</span></li>`).join('')}
      </ol>
      <div style="margin-top:14px; display:flex; gap:8px; flex-wrap:wrap;">
        <a class="btn btn-primary btn-sm" href="${guideBase}/insights/hk-company-apostille-caao-notarization-guide" target="_blank" rel="noopener noreferrer">${esc(t('readGuide'))}</a>
        <a class="btn btn-sm" href="${guideBase}/due-diligence" target="_blank" rel="noopener noreferrer">${lang === 'tc' ? '香港查冊與盡職審查' : 'HK Corporate Search'}</a>
      </div>`;
  }

  function getFilteredDir() {
    const flt = document.getElementById('dirFilter').value;
    const q = document.getElementById('dirSearch').value.trim().toLowerCase();
    return APOSTILLE_PARTIES.filter((p) => {
      if (flt === 'party' && !p.party) return false;
      if (flt === 'recent' && !(p.eif && p.eif >= '2023-01-01')) return false;
      if (flt === 'pending' && !p.pendingEif) return false;
      if (flt === 'non_party' && (p.party || p.pendingEif)) return false;
      if (!q) return true;
      return p.code.toLowerCase().includes(q) || p.nameEn.toLowerCase().includes(q) || p.nameTc.includes(q);
    });
  }

  function renderDir() {
    const rows = getFilteredDir();
    document.getElementById('dirTbody').innerHTML = rows.map((p) => {
      let badge;
      if (p.party) badge = `<span class="badge badge-ok">${lang === 'tc' ? '締約方' : 'Party'}</span>`;
      else if (p.pendingEif) badge = `<span class="badge badge-warn">${lang === 'tc' ? '待生效' : 'Pending'}</span>`;
      else badge = `<span class="badge badge-err">${lang === 'tc' ? '非締約方' : 'Non-Party'}</span>`;
      return `<tr>
        <td class="mono" style="font-weight:600;">${esc(p.code)}</td>
        <td style="font-weight:500;">${esc(lang === 'tc' ? p.nameTc : p.nameEn)}</td>
        <td>${badge}</td>
        <td class="num">${esc(p.eif || p.pendingEif || '—')}</td>
        <td style="color:var(--text-secondary);">${esc(p.notes || '—')}</td>
      </tr>`;
    }).join('');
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
    document.getElementById('fGuide').href = base + '/insights/hk-company-apostille-caao-notarization-guide';
    document.getElementById('footerLegal').innerHTML = lang === 'tc'
      ? '由 86HC（恒誠 · 86hc.com）發布 &mdash; 恒誠商務有限公司 HC BUSINESS LIMITED 營運（公司註冊編號：<span class="mono">2442486</span> &middot; 商業登記號碼：<span class="mono">66820292</span> &middot; 持牌 TCSP：<span class="mono">TC006431</span>）。寄件前請於 HCCH 官方狀態表複核雙邊異議及接收機構要求。'
      : 'Published by 86HC (86hc.com) &mdash; operated by HC BUSINESS LIMITED (CR No. <span class="mono">2442486</span> &middot; BRN/UBI: <span class="mono">66820292</span> &middot; Licensed TCSP: <span class="mono">TC006431</span>). Always verify bilateral objections and receiving-authority requirements on the official HCCH status table prior to dispatch.';
    populateSelectors();
    renderRoute();
    renderDir();
  }

  function init() {
    populateSelectors();
    document.getElementById('originSel').value = 'HK';
    document.getElementById('destSel').value = 'CN';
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
      applyLang();
    });
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'));
        document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
      });
    });

    document.getElementById('originSel').addEventListener('change', renderRoute);
    document.getElementById('destSel').addEventListener('change', renderRoute);
    document.querySelectorAll('input[name="docType"]').forEach((r) => r.addEventListener('change', renderRoute));
    document.getElementById('swapBtn').addEventListener('click', () => {
      const o = document.getElementById('originSel').value;
      const d = document.getElementById('destSel').value;
      document.getElementById('originSel').value = d;
      document.getElementById('destSel').value = o;
      renderRoute();
    });
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [o, d, dt] = btn.dataset.preset.split('|');
        document.getElementById('originSel').value = o;
        document.getElementById('destSel').value = d;
        document.querySelector(`input[name="docType"][value="${dt}"]`).checked = true;
        renderRoute();
      });
    });

    document.getElementById('dirFilter').addEventListener('change', renderDir);
    document.getElementById('dirSearch').addEventListener('input', renderDir);
    document.getElementById('exportCsvBtn').addEventListener('click', () => {
      const rows = getFilteredDir();
      const cols = ['code', 'nameEn', 'nameTc', 'party', 'eif', 'pendingEif', 'notes'];
      const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [cols.join(',')];
      for (const r of rows) lines.push(cols.map((c) => csvEsc(r[c])).join(','));
      const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '86hc-hague-apostille-status-directory.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      showToast(`Exported ${rows.length} jurisdictions`);
    });
  }

  init();
}

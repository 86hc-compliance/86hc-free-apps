'use strict';

/* Checksum helpers */
const USCC_CHARS = '0123456789ABCDEFGHJKLMNPQRTUWXY';
const USCC_WEIGHTS = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28];

function verifyChinaUscc(raw) {
  const s = String(raw || '').trim().toUpperCase();
  if (!/^[0-9A-HJ-NPQRTUWXY]{18}$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 17; i += 1) {
    const idx = USCC_CHARS.indexOf(s[i]);
    if (idx < 0) return false;
    sum += idx * USCC_WEIGHTS[i];
  }
  const expected = USCC_CHARS[(31 - (sum % 31)) % 31];
  return s[17] === expected;
}

function verifyAustraliaAbn(raw) {
  const digits = String(raw || '').replace(/[\s-]/g, '');
  if (!/^\d{11}$/.test(digits)) return false;
  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  let sum = 0;
  for (let i = 0; i < 11; i += 1) {
    const d = Number(digits[i]) - (i === 0 ? 1 : 0);
    sum += d * weights[i];
  }
  return sum % 89 === 0;
}

function verifyLuhn(raw) {
  const digits = String(raw || '').replace(/[\s-]/g, '');
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

/* 61 Economies Reference Table */
const TIN_ECONOMIES = [
  { code: 'HK', name: 'Hong Kong SAR', region: 'APAC', tinName: 'BRN / UBI (Cap. 310)', tinPattern: '^\\d{8}$', tinFormatDesc: '8 digits (omit -000 branch suffix)', tinExample: '66820292', registryIdName: 'Legacy 7-digit CR No. (stopped 2023-12-26)', tinRequiredForW8: true, checksumType: 'hk_brn', verifyUrl: 'https://www.86hc.com/en/w8bene-hk-tin-validator', notes: 'Mandatory Unique Business Identifier since 2023-12-27. Never enter 7-digit CR No. on W-8BEN-E Line 9b.' },
  { code: 'SG', name: 'Singapore', region: 'APAC', tinName: 'UEN (Unique Entity Number)', tinPattern: '^(?:\\d{8}[A-Z]|\\d{9}[A-Z]|[ST]\\d{2}[A-Z]{2}\\d{4}[A-Z])$', tinFormatDesc: '9 or 10 alphanumeric chars ending in letter', tinExample: '201234567A', registryIdName: 'UEN (same identifier)', tinRequiredForW8: true, checksumType: 'regex', notes: 'ACRA-issued UEN serves as both corporate registration and IRAS tax reference.' },
  { code: 'US', name: 'United States', region: 'Americas', tinName: 'EIN (use Form W-9, not W-8BEN-E)', tinPattern: '^\\d{2}-?\\d{7}$', tinFormatDesc: 'XX-XXXXXXX (9 digits)', tinExample: '12-3456789', registryIdName: 'State Filing Number', tinRequiredForW8: true, checksumType: 'regex', notes: 'US entities submit IRS Form W-9 rather than W-8BEN-E.' },
  { code: 'GB', name: 'United Kingdom', region: 'Europe', tinName: 'UTR (Unique Taxpayer Reference)', tinPattern: '^\\d{10}$', tinFormatDesc: '10 digits (HMRC Corporation Tax)', tinExample: '1234567890', registryIdName: 'Companies House CRN (8 chars)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Do not confuse HMRC 10-digit UTR with Companies House 8-character number.' },
  { code: 'CN', name: 'China (Mainland)', region: 'APAC', tinName: 'USCC (Unified Social Credit Code)', tinPattern: '^[0-9A-HJ-NPQRTUWXY]{18}$', tinFormatDesc: '18 alphanumeric chars (GB 32100-2015)', tinExample: '91110000000000001H', registryIdName: 'USCC (unified since 2015)', tinRequiredForW8: true, checksumType: 'cn_uscc', notes: 'Validated using mod-31 weighted check character.' },
  { code: 'TW', name: 'Taiwan', region: 'APAC', tinName: 'UBN (Tax ID / Unified Business No.)', tinPattern: '^\\d{8}$', tinFormatDesc: '8 digits', tinExample: '12345678', registryIdName: 'UBN (same identifier)', tinRequiredForW8: true, checksumType: 'regex', notes: '8-digit unified business number used for corporate tax filings.' },
  { code: 'JP', name: 'Japan', region: 'APAC', tinName: 'Corporate Number (Hōjin Bangō)', tinPattern: '^\\d{13}$', tinFormatDesc: '13 digits', tinExample: '1000012010001', registryIdName: '12-digit Company Corp. No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'NTA 13-digit Corporate Number adds 1 check digit before the 12-digit registry number.' },
  { code: 'KR', name: 'South Korea', region: 'APAC', tinName: 'BRN (Business Registration No.)', tinPattern: '^\\d{3}-?\\d{2}-?\\d{5}$', tinFormatDesc: '10 digits (XXX-XX-XXXXX)', tinExample: '123-45-67890', registryIdName: '13-digit Corp. Reg. No. (CRN)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Tax BRN (10 digits) differs from Supreme Court Corporate Registration Number (13 digits).' },
  { code: 'AU', name: 'Australia', region: 'APAC', tinName: 'ABN (Australian Business Number) / TFN', tinPattern: '^\\d{11}$', tinFormatDesc: '11 digits (ABN mod-89 checksum)', tinExample: '51824753556', registryIdName: '9-digit ACN', tinRequiredForW8: true, checksumType: 'au_abn', notes: 'ABN passes ATO weighted mod-89 check; 9-digit TFN also issued for income tax.' },
  { code: 'NZ', name: 'New Zealand', region: 'APAC', tinName: 'IRD Number', tinPattern: '^\\d{8,9}$', tinFormatDesc: '8 or 9 digits', tinExample: '049123456', registryIdName: '13-digit NZBN / Co. No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Inland Revenue Department tax identifier.' },
  { code: 'CA', name: 'Canada', region: 'Americas', tinName: 'CRA Business Number (BN)', tinPattern: '^\\d{9}(?:RC\\d{4})?$', tinFormatDesc: '9 digits (or + RC0001 corp. suffix)', tinExample: '123456789RC0001', registryIdName: 'Federal / Provincial Corp. No.', tinRequiredForW8: true, checksumType: 'regex', notes: '9-digit base BN identifies the legal entity across CRA programmes.' },
  { code: 'DE', name: 'Germany', region: 'Europe', tinName: 'Steuernummer / W-IdNr', tinPattern: '^(?:DE\\d{9}|\\d{10,13}|\\d{2,3}/\\d{3}/\\d{5})$', tinFormatDesc: '10–13 digits or DE+9 digits', tinExample: 'DE123456789', registryIdName: 'Handelsregister HRB/HRA', tinRequiredForW8: true, checksumType: 'regex', notes: 'Keep separate from commercial register docket (HRB/HRA).' },
  { code: 'FR', name: 'France', region: 'Europe', tinName: 'SIREN', tinPattern: '^\\d{9}$', tinFormatDesc: '9 digits (Luhn mod-10 checksum)', tinExample: '552032534', registryIdName: 'RCS + SIREN / 14-digit SIRET', tinRequiredForW8: true, checksumType: 'fr_siren', notes: '9-digit SIREN identifies the legal entity; verified with Luhn checksum.' },
  { code: 'NL', name: 'Netherlands', region: 'Europe', tinName: 'RSIN (Fiscaal Nummer)', tinPattern: '^\\d{9}$', tinFormatDesc: '9 digits', tinExample: '123456789', registryIdName: '8-digit KvK Number', tinRequiredForW8: true, checksumType: 'regex', notes: 'RSIN is distinct from the 8-digit Chamber of Commerce (KvK) number.' },
  { code: 'IE', name: 'Ireland', region: 'Europe', tinName: 'CT Tax Reference Number', tinPattern: '^\\d{7}[A-W]{1,2}$', tinFormatDesc: '7 digits + 1 or 2 check letters', tinExample: '1234567T', registryIdName: 'CRO Number (up to 6 digits)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Issued by Revenue Commissioners; distinct from CRO company number.' },
  { code: 'LU', name: 'Luxembourg', region: 'Europe', tinName: 'Matricule National (TIN)', tinPattern: '^\\d{11}$', tinFormatDesc: '11 digits', tinExample: '20192401234', registryIdName: 'RCS Number (B + digits)', tinRequiredForW8: true, checksumType: 'regex', notes: '11-digit national tax identifier issued to Luxembourg companies.' },
  { code: 'CH', name: 'Switzerland', region: 'Europe', tinName: 'UID / IDE (CHE format)', tinPattern: '^CHE-?\\d{3}\\.?\\d{3}\\.?\\d{3}$', tinFormatDesc: 'CHE-XXX.XXX.XXX', tinExample: 'CHE-105.847.291', registryIdName: 'UID (same identifier)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Federal Statistical Office UID underpins commercial and tax registers.' },
  { code: 'IT', name: 'Italy', region: 'Europe', tinName: 'Codice Fiscale / Partita IVA', tinPattern: '^\\d{11}$', tinFormatDesc: '11 digits', tinExample: '01234567890', registryIdName: 'REA / Registro Imprese', tinRequiredForW8: true, checksumType: 'regex', notes: '11-digit tax code for companies.' },
  { code: 'ES', name: 'Spain', region: 'Europe', tinName: 'NIF (formerly CIF)', tinPattern: '^[A-HJNP-SUVW]\\d{7}[0-9A-J]$', tinFormatDesc: '1 letter + 7 digits + 1 control char', tinExample: 'A12345674', registryIdName: 'Registro Mercantil entry', tinRequiredForW8: true, checksumType: 'regex', notes: 'Issued by Agencia Tributaria.' },
  { code: 'BE', name: 'Belgium', region: 'Europe', tinName: 'Enterprise / CBE Number', tinPattern: '^[01]\\d{3}\\.?\\d{3}\\.?\\d{3}$', tinFormatDesc: '10 digits starting with 0 or 1', tinExample: '0403170701', registryIdName: 'CBE Number (same identifier)', tinRequiredForW8: true, checksumType: 'regex', notes: '10-digit Crossroads Bank for Enterprises number.' },
  { code: 'AT', name: 'Austria', region: 'Europe', tinName: 'Steuernummer', tinPattern: '^\\d{2}-?\\d{3}/?\\d{4}$', tinFormatDesc: '9 digits (XX-XXX/XXXX)', tinExample: '09-123/4567', registryIdName: 'Firmenbuch FN number', tinRequiredForW8: true, checksumType: 'regex', notes: 'Distinct from Firmenbuch court registration number.' },
  { code: 'SE', name: 'Sweden', region: 'Europe', tinName: 'Organisationsnummer', tinPattern: '^\\d{6}-?\\d{4}$', tinFormatDesc: '10 digits (XXXXXX-XXXX)', tinExample: '556016-0680', registryIdName: 'Organisationsnummer (same)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Used across Bolagsverket and Skatteverket.' },
  { code: 'NO', name: 'Norway', region: 'Europe', tinName: 'Organisasjonsnummer', tinPattern: '^\\d{9}$', tinFormatDesc: '9 digits', tinExample: '912345678', registryIdName: 'Organisasjonsnummer (same)', tinRequiredForW8: true, checksumType: 'regex', notes: '9-digit Brønnøysund Register Centre identifier.' },
  { code: 'DK', name: 'Denmark', region: 'Europe', tinName: 'CVR Number', tinPattern: '^\\d{8}$', tinFormatDesc: '8 digits', tinExample: '12345678', registryIdName: 'CVR Number (same)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Central Business Register 8-digit identifier.' },
  { code: 'FI', name: 'Finland', region: 'Europe', tinName: 'Y-tunnus (Business ID)', tinPattern: '^\\d{7}-\\d$', tinFormatDesc: '7 digits + hyphen + 1 check digit', tinExample: '1234567-1', registryIdName: 'Y-tunnus (same)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Shared between PRH and Finnish Tax Administration.' },
  { code: 'PL', name: 'Poland', region: 'Europe', tinName: 'NIP (Tax Identification No.)', tinPattern: '^\\d{10}$', tinFormatDesc: '10 digits', tinExample: '5260250995', registryIdName: 'KRS (10 digits) / REGON', tinRequiredForW8: true, checksumType: 'regex', notes: 'Do not confuse 10-digit NIP with 10-digit KRS court number.' },
  { code: 'PT', name: 'Portugal', region: 'Europe', tinName: 'NIPC / NIF', tinPattern: '^[56]\\d{8}$', tinFormatDesc: '9 digits starting with 5 or 6', tinExample: '500123456', registryIdName: 'NIPC (same)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Collective entity tax identification number.' },
  { code: 'CZ', name: 'Czechia', region: 'Europe', tinName: 'DIČ (Tax ID)', tinPattern: '^CZ\\d{8,10}$', tinFormatDesc: 'CZ + 8–10 digits', tinExample: 'CZ12345678', registryIdName: 'IČO (8 digits)', tinRequiredForW8: true, checksumType: 'regex', notes: 'DIČ carries CZ prefix; IČO is the commercial register number.' },
  { code: 'GR', name: 'Greece', region: 'Europe', tinName: 'AFM (TIN)', tinPattern: '^\\d{9}$', tinFormatDesc: '9 digits', tinExample: '094014201', registryIdName: 'GEMI number', tinRequiredForW8: true, checksumType: 'regex', notes: '9-digit tax ID issued by AADE.' },
  { code: 'HU', name: 'Hungary', region: 'Europe', tinName: 'Adószám (Tax No.)', tinPattern: '^\\d{8}-?\\d-?\\d{2}$', tinFormatDesc: '11 digits (XXXXXXXX-X-XX)', tinExample: '12345678-2-41', registryIdName: 'Cégjegyzékszám', tinRequiredForW8: true, checksumType: 'regex', notes: 'First 8 digits identify the core entity.' },
  { code: 'RO', name: 'Romania', region: 'Europe', tinName: 'CIF / CUI', tinPattern: '^(?:RO)?\\d{2,10}$', tinFormatDesc: '2–10 digits (optional RO for VAT)', tinExample: '12345678', registryIdName: 'Trade Register J-number', tinRequiredForW8: true, checksumType: 'regex', notes: 'Unique fiscal registration code.' },
  { code: 'BG', name: 'Bulgaria', region: 'Europe', tinName: 'EIK / BULSTAT', tinPattern: '^\\d{9}(?:\\d{4})?$', tinFormatDesc: '9 digits (13 for branches)', tinExample: '123456789', registryIdName: 'EIK (same)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Unified identification code for Bulgarian entities.' },
  { code: 'HR', name: 'Croatia', region: 'Europe', tinName: 'OIB', tinPattern: '^\\d{11}$', tinFormatDesc: '11 digits', tinExample: '12345678901', registryIdName: 'MBS court number', tinRequiredForW8: true, checksumType: 'regex', notes: 'Personal/corporate identification number.' },
  { code: 'SK', name: 'Slovakia', region: 'Europe', tinName: 'DIČ', tinPattern: '^\\d{10}$', tinFormatDesc: '10 digits', tinExample: '2020123456', registryIdName: 'IČO (8 digits)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Tax identifier distinct from 8-digit IČO.' },
  { code: 'SI', name: 'Slovenia', region: 'Europe', tinName: 'Davčna številka', tinPattern: '^(?:SI)?\\d{8}$', tinFormatDesc: '8 digits (optional SI for VAT)', tinExample: '12345678', registryIdName: 'Matična številka (10 digits)', tinRequiredForW8: true, checksumType: 'regex', notes: '8-digit FURS tax number.' },
  { code: 'EE', name: 'Estonia', region: 'Europe', tinName: 'Registrikood (Registry Code)', tinPattern: '^\\d{8}$', tinFormatDesc: '8 digits', tinExample: '12345678', registryIdName: 'Registrikood (same)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Single 8-digit identifier across e-Business Register and EMTA.' },
  { code: 'LV', name: 'Latvia', region: 'Europe', tinName: 'Reģistrācijas numurs', tinPattern: '^\\d{11}$', tinFormatDesc: '11 digits', tinExample: '40003123456', registryIdName: 'Registration No. (same)', tinRequiredForW8: true, checksumType: 'regex', notes: '11-digit unified registration and tax number.' },
  { code: 'LT', name: 'Lithuania', region: 'Europe', tinName: 'Juridinio asmens kodas', tinPattern: '^\\d{9}$', tinFormatDesc: '9 digits', tinExample: '123456789', registryIdName: 'Legal entity code (same)', tinRequiredForW8: true, checksumType: 'regex', notes: '9-digit code used for tax and commercial registry.' },
  { code: 'CY', name: 'Cyprus', region: 'Europe', tinName: 'TIC (Tax Identification Code)', tinPattern: '^\\d{8}[A-Z]$', tinFormatDesc: '8 digits + 1 letter', tinExample: '12345678A', registryIdName: 'HE Company Reg. No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Distinct from Department of Registrar HE number.' },
  { code: 'MT', name: 'Malta', region: 'Europe', tinName: 'TIN (Income Tax Reg. No.)', tinPattern: '^\\d{8,9}$', tinFormatDesc: '8–9 digits', tinExample: '991234567', registryIdName: 'MBR C-number', tinRequiredForW8: true, checksumType: 'regex', notes: 'Issued by Commissioner for Revenue.' },
  { code: 'IN', name: 'India', region: 'APAC', tinName: 'PAN (Permanent Account Number)', tinPattern: '^[A-Z]{5}\\d{4}[A-Z]$', tinFormatDesc: '5 letters + 4 digits + 1 letter', tinExample: 'AAACM1234F', registryIdName: '21-char CIN', tinRequiredForW8: true, checksumType: 'regex', notes: '4th character "C" indicates a company; distinct from MCA 21-char CIN.' },
  { code: 'ID', name: 'Indonesia', region: 'APAC', tinName: 'NPWP (16-digit NIK/NPWP format)', tinPattern: '^\\d{15,16}$', tinFormatDesc: '15 or 16 digits', tinExample: '0123456789012345', registryIdName: 'NIB (13 digits)', tinRequiredForW8: true, checksumType: 'regex', notes: 'DJP migrated to 16-digit NPWP format.' },
  { code: 'MY', name: 'Malaysia', region: 'APAC', tinName: 'LHDN TIN (C-prefix)', tinPattern: '^C\\d{10,11}$', tinFormatDesc: 'C + 10 or 11 digits', tinExample: 'C1234567890', registryIdName: 'SSM 12-digit Reg. No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Corporate LHDN TIN differs from SSM registration number.' },
  { code: 'TH', name: 'Thailand', region: 'APAC', tinName: '13-digit Tax ID', tinPattern: '^\\d{13}$', tinFormatDesc: '13 digits', tinExample: '0105560123456', registryIdName: 'DBD 13-digit Juristic ID', tinRequiredForW8: true, checksumType: 'regex', notes: 'Revenue Department and DBD share the 13-digit ID.' },
  { code: 'VN', name: 'Vietnam', region: 'APAC', tinName: 'MST (Enterprise Tax Code)', tinPattern: '^\\d{10}(?:-\\d{3})?$', tinFormatDesc: '10 digits (13 for branches)', tinExample: '0312345678', registryIdName: 'Enterprise Code (same)', tinRequiredForW8: true, checksumType: 'regex', notes: '10-digit parent code; branches append -001.' },
  { code: 'PH', name: 'Philippines', region: 'APAC', tinName: 'BIR TIN', tinPattern: '^\\d{3}-?\\d{3}-?\\d{3}(?:-?\\d{3,5})?$', tinFormatDesc: '9 digits (+ optional branch code)', tinExample: '123-456-789-000', registryIdName: 'SEC Registration No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'BIR tax ID differs from SEC company number.' },
  { code: 'AE', name: 'United Arab Emirates', region: 'MEA', tinName: 'FTA TRN (Corporate Tax / VAT)', tinPattern: '^1\\d{14}$', tinFormatDesc: '15 digits starting with 1', tinExample: '100123456789012', registryIdName: 'Trade / Free Zone Licence No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Required since UAE Federal Corporate Tax took effect (2023).' },
  { code: 'SA', name: 'Saudi Arabia', region: 'MEA', tinName: 'ZATCA TIN', tinPattern: '^3\\d{9}$', tinFormatDesc: '10 digits starting with 3 (15 for VAT)', tinExample: '3001234567', registryIdName: 'CR Number (10 digits)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Distinct from Ministry of Commerce CR number.' },
  { code: 'IL', name: 'Israel', region: 'MEA', tinName: 'HP Company Tax ID', tinPattern: '^5\\d{8}$', tinFormatDesc: '9 digits starting with 5', tinExample: '512345678', registryIdName: 'Registrar HP No. (same)', tinRequiredForW8: true, checksumType: 'regex', notes: '9-digit identifier starting with 51/52/55/56.' },
  { code: 'TR', name: 'Türkiye', region: 'MEA', tinName: 'VKN (Tax ID)', tinPattern: '^\\d{10}$', tinFormatDesc: '10 digits', tinExample: '1234567890', registryIdName: 'MERSİS (16 digits)', tinRequiredForW8: true, checksumType: 'regex', notes: '10-digit tax ID distinct from 16-digit MERSİS number.' },
  { code: 'ZA', name: 'South Africa', region: 'MEA', tinName: 'SARS Income Tax Ref.', tinPattern: '^9\\d{9}$', tinFormatDesc: '10 digits starting with 9', tinExample: '9012345678', registryIdName: 'CIPC Reg. (YYYY/XXXXXX/07)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Income tax number differs from CIPC company number.' },
  { code: 'BR', name: 'Brazil', region: 'Americas', tinName: 'CNPJ', tinPattern: '^\\d{2}\\.?\\d{3}\\.?\\d{3}/?\\d{4}-?\\d{2}$', tinFormatDesc: '14 digits (XX.XXX.XXX/XXXX-XX)', tinExample: '12.345.678/0001-95', registryIdName: 'NIRE state registry', tinRequiredForW8: true, checksumType: 'regex', notes: 'Federal Receita Federal entity identifier.' },
  { code: 'MX', name: 'Mexico', region: 'Americas', tinName: 'RFC (Persona Moral)', tinPattern: '^[A-Z&Ñ]{3}\\d{6}[A-Z0-9]{3}$', tinFormatDesc: '12 alphanumeric chars', tinExample: 'ABC120315XY1', registryIdName: 'FME Folio Mercantil', tinRequiredForW8: true, checksumType: 'regex', notes: '3 letters + 6-digit incorporation date + 3-char homoclave.' },
  { code: 'AR', name: 'Argentina', region: 'Americas', tinName: 'CUIT', tinPattern: '^3[034]-?\\d{8}-?\\d$', tinFormatDesc: '11 digits (30/33/34-XXXXXXXX-X)', tinExample: '30-12345678-9', registryIdName: 'IGJ / Provincial File No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Corporate CUIT begins with 30, 33, or 34.' },
  { code: 'CL', name: 'Chile', region: 'Americas', tinName: 'RUT (Rol Único Tributario)', tinPattern: '^\\d{1,2}\\.?\\d{3}\\.?\\d{3}-[0-9K]$', tinFormatDesc: 'XX.XXX.XXX-X (check digit 0-9 or K)', tinExample: '76.123.456-K', registryIdName: 'RUT (same)', tinRequiredForW8: true, checksumType: 'regex', notes: 'Unified SII tax and legal entity number.' },
  { code: 'KY', name: 'Cayman Islands', region: 'Offshore', tinName: 'Not legally required (no CIT)', tinPattern: '^$', tinFormatDesc: 'Tick W-8BEN-E Line 9c', tinExample: 'N/A', registryIdName: 'CIMA / General Registry Co. No.', tinRequiredForW8: false, checksumType: 'exempt', notes: 'Cayman Islands does not issue corporate income tax TINs. Check "FTIN not legally required" on IRS Form W-8BEN-E.' },
  { code: 'VG', name: 'British Virgin Islands', region: 'Offshore', tinName: 'Not legally required (no CIT)', tinPattern: '^$', tinFormatDesc: 'Tick W-8BEN-E Line 9c', tinExample: 'N/A', registryIdName: 'BVI FSC Company No.', tinRequiredForW8: false, checksumType: 'exempt', notes: 'No corporate income tax TIN is issued for standard BVI business companies; tick Line 9c.' },
  { code: 'BM', name: 'Bermuda', region: 'Offshore', tinName: 'Exempt (check CIT applicability)', tinPattern: '^$', tinFormatDesc: 'Tick Line 9c if no corporate TIN issued', tinExample: 'N/A', registryIdName: 'ROC Registration No.', tinRequiredForW8: false, checksumType: 'exempt', notes: 'Confirm whether the entity falls within the 2025 Bermuda Corporate Income Tax MNE scope before relying on Line 9c.' },
  { code: 'JE', name: 'Jersey', region: 'Offshore', tinName: 'TIN (10 digits)', tinPattern: '^\\d{10}$', tinFormatDesc: '10 digits', tinExample: '1234567890', registryIdName: 'JFSC Co. No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Issued by Revenue Jersey.' },
  { code: 'GG', name: 'Guernsey', region: 'Offshore', tinName: 'Tax Reference No.', tinPattern: '^[A-Z0-9]{6,10}$', tinFormatDesc: '6–10 alphanumeric chars', tinExample: 'CO123456', registryIdName: 'Guernsey Registry No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Issued by Revenue Service Guernsey.' },
  { code: 'IM', name: 'Isle of Man', region: 'Offshore', tinName: 'Tax Reference No.', tinPattern: '^C\\d{6}-\\d{2}$', tinFormatDesc: 'CXXXXXX-XX', tinExample: 'C123456-01', registryIdName: 'IOM Companies Registry No.', tinRequiredForW8: true, checksumType: 'regex', notes: 'Income Tax Division corporate tax reference.' },
];

function validateForeignTin(countryCode, rawInput) {
  const code = String(countryCode || '').toUpperCase();
  const econ = TIN_ECONOMIES.find((e) => e.code === code);
  if (!econ) {
    return { valid: false, status: 'invalid', code: 'UNKNOWN_JURISDICTION', message: `Unsupported jurisdiction code: ${code}.` };
  }

  const input = String(rawInput || '').trim();

  if (econ.checksumType === 'exempt') {
    return {
      valid: true,
      status: 'not_legally_required',
      code: 'TIN_NOT_LEGALLY_REQUIRED',
      economy: econ,
      normalized: '',
      message: `${econ.name} typically does not issue a corporate income tax FTIN. Per IRS Form W-8BEN-E instructions, tick Line 9c ("FTIN not legally required") unless a tax-authority-issued TIN applies.`,
    };
  }

  if (!input) {
    return {
      valid: false,
      status: 'invalid',
      code: 'EMPTY_INPUT',
      economy: econ,
      normalized: '',
      message: `Enter a ${econ.tinName} to validate against ${econ.name} rules.`,
    };
  }

  if (code === 'HK') {
    const upper = input.toUpperCase().replace(/\s+/g, '');
    if (/^\d{8}$/.test(upper)) {
      return {
        valid: true,
        status: 'valid',
        code: 'VALID_HK_BRN',
        economy: econ,
        normalized: upper,
        message: 'Valid 8-digit Hong Kong Business Registration Number (BRN / UBI) format for IRS Form W-8BEN-E Part I, Line 9b.',
      };
    }
    if (/^\d{8}-?\d{3}$/.test(upper)) {
      const base = upper.slice(0, 8);
      return {
        valid: true,
        status: 'valid',
        code: 'VALID_HK_BRN_NORMALIZED',
        economy: econ,
        normalized: base,
        message: `Branch suffix detected. Strip the 3-digit branch code and enter only "${base}" on IRS Form W-8BEN-E Part I, Line 9b.`,
      };
    }
    if (/^\d{7}$/.test(upper)) {
      return {
        valid: false,
        status: 'invalid',
        code: 'HK_CR_NOT_TIN',
        economy: econ,
        normalized: '',
        message: 'Rejected: 7-digit number matches a legacy Companies Registry Number (CR No., discontinued 2023-12-26), NOT a Foreign TIN. Retrieve the 8-digit BRN/UBI instead.',
      };
    }
    if (/^F\d{7}$/i.test(upper)) {
      return {
        valid: false,
        status: 'invalid',
        code: 'HK_NON_HK_CR_NOT_TIN',
        economy: econ,
        normalized: '',
        message: 'Rejected: "F" + 7 digits is a Registered Non-Hong Kong Company CR No., NOT a Foreign TIN. Retrieve the 8-digit BRN/UBI instead.',
      };
    }
    return {
      valid: false,
      status: 'invalid',
      code: 'INVALID_FORMAT',
      economy: econ,
      normalized: '',
      message: 'Invalid format. A Hong Kong Foreign TIN (BRN / UBI) must be exactly 8 numeric digits (optionally followed by a 3-digit branch suffix such as -000).',
    };
  }

  const re = new RegExp(econ.tinPattern, 'i');
  if (!re.test(input)) {
    return {
      valid: false,
      status: 'invalid',
      code: 'INVALID_FORMAT',
      economy: econ,
      normalized: '',
      message: `Format mismatch for ${econ.name}. Expected ${econ.tinFormatDesc} (example: ${econ.tinExample}).`,
    };
  }

  if (econ.checksumType === 'cn_uscc') {
    if (!verifyChinaUscc(input)) {
      return {
        valid: false,
        status: 'invalid',
        code: 'CHECKSUM_FAILED',
        economy: econ,
        normalized: input.toUpperCase(),
        message: 'Format matches 18 characters, but the GB 32100-2015 mod-31 check character is invalid.',
      };
    }
    return {
      valid: true,
      status: 'valid',
      code: 'VALID_CN_USCC',
      economy: econ,
      normalized: input.toUpperCase(),
      message: 'Valid 18-character Unified Social Credit Code (passed GB 32100-2015 mod-31 checksum).',
    };
  }

  if (econ.checksumType === 'au_abn') {
    const clean = input.replace(/[\s-]/g, '');
    if (!verifyAustraliaAbn(clean)) {
      return {
        valid: false,
        status: 'invalid',
        code: 'CHECKSUM_FAILED',
        economy: econ,
        normalized: clean,
        message: 'Format matches 11 digits, but the ATO weighted mod-89 ABN checksum failed.',
      };
    }
    return {
      valid: true,
      status: 'valid',
      code: 'VALID_AU_ABN',
      economy: econ,
      normalized: clean,
      message: 'Valid 11-digit Australian Business Number (passed ATO mod-89 checksum).',
    };
  }

  if (econ.checksumType === 'fr_siren') {
    const clean = input.replace(/[\s-]/g, '');
    if (!verifyLuhn(clean)) {
      return {
        valid: false,
        status: 'invalid',
        code: 'CHECKSUM_FAILED',
        economy: econ,
        normalized: clean,
        message: 'Format matches 9 digits, but the Luhn mod-10 SIREN checksum failed.',
      };
    }
    return {
      valid: true,
      status: 'valid',
      code: 'VALID_FR_SIREN',
      economy: econ,
      normalized: clean,
      message: 'Valid 9-digit French SIREN (passed Luhn mod-10 checksum).',
    };
  }

  return {
    valid: true,
    status: 'valid',
    code: 'VALID_FORMAT',
    economy: econ,
    normalized: input.toUpperCase(),
    message: `Matches expected ${econ.name} Foreign TIN format (${econ.tinFormatDesc}). Confirm live tax status with the issuing authority.`,
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    validateForeignTin,
    TIN_ECONOMIES,
    verifyChinaUscc,
    verifyAustraliaAbn,
    verifyLuhn,
  };
}

/* Browser UI */
if (typeof document !== 'undefined') {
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

  function populateSelect() {
    const sel = document.getElementById('tinCountry');
    const sorted = TIN_ECONOMIES.slice().sort((a, b) => a.name.localeCompare(b.name));
    sel.innerHTML = sorted.map((e) => `<option value="${esc(e.code)}">${esc(e.name)} (${esc(e.code)})</option>`).join('');
    sel.value = 'HK';
  }

  function renderCountryFormat() {
    const code = document.getElementById('tinCountry').value;
    const e = TIN_ECONOMIES.find((x) => x.code === code);
    if (!e) return;
    document.getElementById('countryFormatBox').innerHTML = `
      <div><strong>${esc(e.tinName)}</strong></div>
      <div style="margin-top:4px;">Format: ${esc(e.tinFormatDesc)} &middot; Example: <span class="mono">${esc(e.tinExample)}</span></div>
      <div style="margin-top:4px;">Registry ID: ${esc(e.registryIdName)}</div>
      <div style="margin-top:4px; color:var(--text-muted); font-size:12px;">${esc(e.notes)}</div>`;
  }

  function runValidate() {
    const code = document.getElementById('tinCountry').value;
    const raw = document.getElementById('tinInput').value;
    const res = validateForeignTin(code, raw);
    const box = document.getElementById('verdictBox');
    const econ = res.economy || TIN_ECONOMIES.find((x) => x.code === code);

    let cls = 'fail';
    let heading = 'FAIL — Invalid or Non-TIN Identifier';
    if (res.status === 'valid') {
      cls = 'pass';
      heading = 'PASS — Valid Format';
    } else if (res.status === 'not_legally_required') {
      cls = 'exempt';
      heading = 'EXEMPT — Tick W-8BEN-E Line 9c';
    }
    box.className = `verdict-card ${cls}`;

    const hkLinks = code === 'HK'
      ? `<div class="callout" style="margin-top:12px;">
          <strong>Verify live registration status:</strong>
          <div style="margin-top:6px; display:flex; gap:8px; flex-wrap:wrap;">
            <a class="btn btn-primary btn-sm" href="https://www.86hc.com/en/w8bene-hk-tin-validator" target="_blank" rel="noopener noreferrer">Open Live HK BRN Validator</a>
            <a class="btn btn-sm" href="https://www.86hc.com/en/business-registration-search" target="_blank" rel="noopener noreferrer">8-Digit BRN Search</a>
            <a class="btn btn-sm" href="https://www.86hc.com/en/due-diligence" target="_blank" rel="noopener noreferrer">Full KYB Dossier</a>
          </div>
        </div>`
      : '';

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <h2 class="verdict-title">${esc(heading)}</h2>
        <span class="badge mono">${esc(res.code)}</span>
      </div>
      <p style="margin:10px 0 0; font-size:13.5px; line-height:1.55;">${esc(res.message)}</p>
      <div class="meta-grid">
        <div class="meta-box">
          <div class="meta-k">Jurisdiction</div>
          <div class="meta-v">${esc(econ ? econ.name : code)} (<span class="mono">${esc(code)}</span>)</div>
        </div>
        <div class="meta-box">
          <div class="meta-k">Normalized Line 9b Value</div>
          <div class="meta-v mono">${esc(res.normalized || (res.status === 'not_legally_required' ? 'Tick Line 9c' : '—'))}</div>
        </div>
      </div>
      ${hkLinks}
    `;
  }

  function getFilteredMatrix() {
    const region = document.getElementById('regionFilter').value;
    const q = document.getElementById('matrixSearch').value.trim().toLowerCase();
    return TIN_ECONOMIES.filter((e) => {
      if (region !== 'all' && e.region !== region) return false;
      if (!q) return true;
      return e.code.toLowerCase().includes(q)
        || e.name.toLowerCase().includes(q)
        || e.tinName.toLowerCase().includes(q)
        || e.registryIdName.toLowerCase().includes(q);
    });
  }

  function renderMatrix() {
    const rows = getFilteredMatrix();
    document.getElementById('matrixTbody').innerHTML = rows.map((e) => {
      const ruleBadge = e.tinRequiredForW8
        ? '<span class="badge badge-ok">Line 9b Required</span>'
        : '<span class="badge badge-warn">Line 9c Exempt</span>';
      return `<tr>
        <td><button class="btn btn-sm mono" type="button" data-jump="${esc(e.code)}">${esc(e.code)}</button></td>
        <td style="font-weight:500;">${esc(e.name)}</td>
        <td>${esc(e.region)}</td>
        <td>${esc(e.tinName)}</td>
        <td><div>${esc(e.tinFormatDesc)}</div><div class="mono" style="font-size:11.5px; color:var(--text-muted);">${esc(e.tinExample)}</div></td>
        <td>${esc(e.registryIdName)}</td>
        <td>${ruleBadge}</td>
      </tr>`;
    }).join('');
    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.jump;
        const econ = TIN_ECONOMIES.find((x) => x.code === code);
        document.getElementById('tinCountry').value = code;
        document.getElementById('tinInput').value = econ && econ.tinExample !== 'N/A' ? econ.tinExample : '';
        renderCountryFormat();
        runValidate();
        switchTab('validator');
      });
    });
  }

  function switchTab(id) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === id ? 'true' : 'false'));
    document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
  }

  function exportCsv() {
    const rows = getFilteredMatrix();
    const cols = ['code', 'name', 'region', 'tinName', 'tinFormatDesc', 'tinExample', 'registryIdName', 'tinRequiredForW8', 'notes'];
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [cols.join(',')];
    for (const r of rows) lines.push(cols.map((c) => csvEsc(r[c])).join(','));
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = '86hc-global-foreign-tin-reference.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(`Exported ${rows.length} economies`);
  }

  function init() {
    document.getElementById('kpiTotal').textContent = String(TIN_ECONOMIES.length);
    document.getElementById('kpiExempt').textContent = String(TIN_ECONOMIES.filter((e) => !e.tinRequiredForW8).length);
    populateSelect();
    renderCountryFormat();
    runValidate();
    renderMatrix();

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

    document.querySelectorAll('.tab-btn').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));

    document.getElementById('tinCountry').addEventListener('change', () => {
      renderCountryFormat();
      runValidate();
    });
    document.getElementById('tinInput').addEventListener('input', runValidate);
    document.getElementById('validateBtn').addEventListener('click', runValidate);
    document.getElementById('clearBtn').addEventListener('click', () => {
      document.getElementById('tinInput').value = '';
      runValidate();
    });

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [c, v] = btn.dataset.preset.split('|');
        document.getElementById('tinCountry').value = c;
        document.getElementById('tinInput').value = v;
        renderCountryFormat();
        runValidate();
      });
    });

    document.getElementById('regionFilter').addEventListener('change', renderMatrix);
    document.getElementById('matrixSearch').addEventListener('input', renderMatrix);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);
  }

  init();
}

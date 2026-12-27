# 86HC Global Foreign TIN & W-8BEN-E Format Checker (`foreign-tin-checker`)

Validate Foreign Tax Identification Number (FTIN) formats and statutory checksums across **61 economies** for IRS Form W-8BEN-E (Part I, Line 9b).

- **Recommended `.cloud.run` subdomain**: `foreign-tin-checker.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Features

- **Real Statutory Checksums**: Hong Kong 8-digit BRN/UBI (rejects legacy 7-digit CR No. & `F`+7 Non-HK CR No., strips `-000` branch suffixes), China USCC (`GB 32100-2015` mod-31), Australia ABN (ATO mod-89), and France SIREN (Luhn mod-10).
- **Offshore FTIN Exemptions**: Flags Cayman Islands, BVI, and Bermuda for Line 9c ("FTIN not legally required").
- **61-Economy Reference Matrix**: Filterable by region with 1-click CSV export.

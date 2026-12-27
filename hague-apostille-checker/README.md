# 86HC 1961 Hague Apostille Route & Legalisation Checker (`hague-apostille-checker`)

Bilingual (English / Hong Kong Traditional Chinese) authentication route checker anchored to the **HCCH 1961 Apostille Convention status table (cid=41)** and Hong Kong cross-border notarisation rules.

- **Recommended `.cloud.run` subdomain**: `hague-apostille-checker.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Key Rules Handled

- **Hong Kong → Mainland China**: Explicitly routes to **China-Appointed Attesting Officer (CAAO) + China Legal Service (H.K.) Ltd. Transfer Stamp** (explaining why the Convention does not apply intra-PRC despite China's `2023-11-07` accession).
- **Hong Kong Public vs Private Documents**: Separates Registrar-certified copies direct to High Court LG115 (`HK$ 125`, no notary required) from private documents needing an HK Notary Public first.
- **Recent & Pending Accessions**: Canada (`2024-01-11`), Bangladesh (`2025-03-30`), Algeria (`2026-07-09`), Vietnam (`2026-09-11`), and Thailand (consular legalisation until `2027-02-28`).

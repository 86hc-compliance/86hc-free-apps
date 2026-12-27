# 86HC Hong Kong Company Compliance Calculator (`hk-compliance-calc`)

Bilingual (English / Hong Kong Traditional Chinese) statutory fee & tax calculator anchored to 2026/27 Hong Kong Ordinances.

- **Recommended `.cloud.run` subdomain**: `hk-compliance-calc.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Calculators

1. **Form NAR1 & BRC Annual Renewal (`Cap. 622 s.662` / `Cap. 310`)**: 42-day deadline and 5-tier Companies Registry fee escalation (`HK$ 105` – `HK$ 3,480`) + BRC renewal (`HK$ 2,350`).
2. **Two-Tiered Profits Tax (`Cap. 112 s.14AAC`)**: Corporation (`8.25% / 16.5%`) and unincorporated (`7.5% / 15%`), connected-entity election toggle, indicative USD conversion.
3. **Share Transfer Stamp Duty (`Cap. 117`)**: `0.2%` combined ad valorem (`0.1%` buyer + `0.1%` seller, ceiling rounded) + `HK$ 5` instrument fee.
4. **2026/27 Incorporation Cost Breakdown (`Form NNC1` + `BRC`)**: e-Registry (`HK$ 3,895`) vs paper (`HK$ 4,070`) + optional service tiers.

Supports shareable URL hash state and print-ready A4 budget sheets.

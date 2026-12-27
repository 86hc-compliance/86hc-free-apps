# 86HC Legal Tender Atlas (`legal-tender-atlas`)

Interactive explorer and exact fixed-point cash payment validator backed by **Global Legal Tender Limits v1.0.0** (`CC-BY-4.0`, DOI `10.5281/zenodo.25626666`).

- **Recommended `.cloud.run` subdomain**: `legal-tender-atlas.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Run Locally

```bash
node server.js
# Visit http://localhost:8080
```

## Rebuild Data Bundle

```bash
python ../scripts/build_apps_data.py
```

## Features

- **Jurisdiction Explorer**: Filter and search 259 jurisdictions (155 active ISO 4217 currencies, 3,435 effective statutory rules, monetary union inheritance, subdivision divergence links).
- **Cash Payment Validator**: Zero floating-point `BigInt` (`10^6`) port of `examples/check_payment.py` separating statutory denomination limits from AML and mandatory retail cash caps.
- **Policy Matrix (46 Economies / 100% G20)**: Sortable table, CSV export, and APA / BibTeX citations.

## Attribution

Published by 86HC (86hc.com) — operated by HC BUSINESS LIMITED (CR No. `2442486`, BRN/UBI: `66820292`, Licensed TCSP: `TC006431`).

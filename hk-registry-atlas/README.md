# 86HC Hong Kong Corporate Registry 67-Year Macro Atlas (`hk-registry-atlas`)

Bilingual (English / Hong Kong Traditional Chinese) open dashboard built from **Hong Kong Corporate Registry, Statutory Compliance & Macro Census Open Datasets v1.1.2** (`CC-BY-4.0`, DOI `10.5281/zenodo.23722562`).

- **Recommended `.cloud.run` subdomain**: `hk-registry-atlas.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Run Locally

```bash
node server.js
# Visit http://localhost:8080
```

## Features

- **67-Year Formations & Survival (1960–2026 YTD)**: Interactive inline SVG stacked bar & retention charts with explicit `2026 YTD` comparability notice (`2026-10-28`).
- **Top 50 Commercial Buildings**: Horizontal Top-15 chart, district filter, search, and CSV export.
- **32 Regulators & HKEX Active Issuers**: Searchable census + 12 licensing authorities & ordinances.
- **Banks & Cap. 622 Forms**: 3-digit HKICL clearing codes, SWIFT BICs (click to copy), and 9 statutory filing forms.
- **Journalist & Academic Citation Kit**: 1-click APA, BibTeX, Chicago, and plain attribution.

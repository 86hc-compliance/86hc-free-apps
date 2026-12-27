# 86HC Free Micro-Apps Suite (Antigravity Apps / Cloud Run Starter Tier)

Nine standalone, zero-dependency Node.js web applications built for **Antigravity Apps** (`https://antigravity.google/docs/apps`) under Google Cloud Starter Tier (`--no-build`, `0.0.0.0:${PORT:-8080}`), paired with the companion portal hub [86hc-compliance/86hc-portal-hub](https://github.com/86hc-compliance/86hc-portal-hub). Each app operates as an independent public utility with canonical attribution back to `86hc.com`.

> **Starter Tier Quota Note**: Personal Google AI Pro / Ultra Starter Tier accounts include up to **10 no-cost live apps** per project. These 9 standalone apps plus the unified portal hub (`hk-company-hub`) utilize all 10 free slots with 5 flagship `.cloud.run` custom domains.

## Live Public Deployments (10 Free Apps · 5 Flagship `.cloud.run` Domains)

### Flagship Portals & Direct `.cloud.run` Domains

| Portal / App | Live `.cloud.run` URL | Focus & Capabilities |
| :--- | :--- | :--- |
| **Global Company Operations Hub** (Single-Word Portal) | https://company.cloud.run | Global & HK company hub covering all 9 tools, 8 statutory guides, voting & B2B inquiries |
| **HK Company Tools Hub** (Bilingual Portal + 8 Guides) | https://hk-company.cloud.run | Hong Kong company compliance hub, 8 statutory guides, B2B inquiry & tool voting |
| **Global FinTech Tools Hub** (Host-Aware Portal) | https://fintech-tools.cloud.run | Cross-border payments, SWIFT MT103, Foreign TIN, Legal Tender & KYB hub |
| **HK Corporate Registry 67-Year Atlas** | https://hk-registry-atlas.cloud.run | 1960–2026 YTD macro census, Top 50 buildings, 32 regulators, HKEX, Cap. 622 |
| **1961 Hague Apostille & CAAO Checker** | https://apostille.cloud.run | 130 HCCH contracting parties + HK–Mainland China CAAO transfer stamp |

- **Sitemaps**: https://company.cloud.run/sitemap.xml · https://hk-company.cloud.run/sitemap.xml · https://fintech-tools.cloud.run/sitemap.xml
- **AI Index (`llms.txt`)**: https://company.cloud.run/llms.txt · https://hk-company.cloud.run/llms.txt · https://fintech-tools.cloud.run/llms.txt

## App Catalog (9 Standalone Apps)

| # | Directory | Live Short Link / Domain | Category & Core Capability | Languages |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `legal-tender-atlas/` | https://fintech-tools.cloud.run/go/legal-tender | Open Data · Global Legal Tender & Cash-Limit Explorer + exact `BigInt` validator (`259` jurisdictions, `155` currencies, `3,435` rules, `46` G20/global policies · DOI `10.5281/zenodo.25626666`) | EN |
| 2 | `hk-registry-atlas/` | https://hk-registry-atlas.cloud.run | Open Data · Hong Kong Corporate Registry 67-Year Macro Atlas (`1960–2026 YTD`, Top 50 buildings, 32 regulators, HKEX, 12 banks, 9 Cap. 622 forms · DOI `10.5281/zenodo.23722562`) | EN / HK TC |
| 3 | `hk-compliance-calc/` | https://hk-company.cloud.run/go/hk-tax | Compliance · 2026/27 HK Company Compliance Calculator (`NAR1` 5-tier fees, `BRC`, two-tiered Profits Tax, Stamp Duty, `NNC1` incorporation costs) | EN / HK TC |
| 4 | `hk-kyb-mcp-studio/` | https://hk-company.cloud.run/go/kyb-mcp | Developer · Live browser playground for `com.86hc/hongkong-company` MCP (6 safe read-only tools + 4 discovery methods), 8-platform config generator, and roadmap | EN |
| 5 | `foreign-tin-checker/` | https://fintech-tools.cloud.run/go/foreign-tin | Industry Tool · Global Foreign TIN & W-8BEN-E Format Checker (`61` economies, real HK BRN vs CR trap, CN USCC mod-31, AU ABN mod-89, FR SIREN Luhn, offshore Line 9c exemptions) | EN |
| 6 | `hague-apostille-checker/` | https://apostille.cloud.run | Industry Tool · 1961 Hague Apostille Route & Legalisation Checker (HCCH `cid=41`, `130` parties, HK → Mainland China `CAAO` transfer stamp, Vietnam `2026-09-11`, Thailand pending `2027-02-28`) | EN / HK TC |
| 7 | `hk-cheque-writer/` | https://hk-company.cloud.run/go/hk-cheque | Industry Tool · Hong Kong Cheque Writer & Amount-in-Words Converter (EN banking words + HK `壹貳參肆` numerals, crossed `A/C Payee Only` preview, Cap. 19 date checks) | EN / HK TC |
| 8 | `swift-mt103-decoder/` | https://fintech-tools.cloud.run/go/swift-mt103 | Industry Tool · Local Browser SWIFT MT103 Field Decoder (`{121}`, `:32A:`, `:33B:`, `:59:`, `:71A:`), PI Wire Builder (35-char wrap), and HK FPS / CHATS / SWIFT Rail Selector | EN |
| 9 | `hk-deadline-cal/` | https://hk-company.cloud.run/go/hk-deadline | Compliance · HK Form NAR1 42-Day Deadline, 5-Tier Escalation, BRC Renewal & Profits Tax Block-Extension Calendar Generator with RFC 5545 `.ics` export | EN / HK TC |

## Local Development & Verification

```bash
# 1. Rebuild compiled JSON bundles and copy official SVG mark to all 8 apps
python apps/scripts/build_apps_data.py

# 2. Run any single app locally
node apps/legal-tender-atlas/server.js
node apps/hk-registry-atlas/server.js
node apps/hk-compliance-calc/server.js
node apps/hk-kyb-mcp-studio/server.js
node apps/foreign-tin-checker/server.js
node apps/hague-apostille-checker/server.js
node apps/hk-cheque-writer/server.js
node apps/swift-mt103-decoder/server.js

# 3. Run full automated verification suite across all 8 apps
python apps/scripts/verify_apps.py
```

All 8 apps expose `GET /healthz` returning `200 OK` JSON and `GET /robots.txt`, serve static assets with gzip compression and strict traversal protection, and have zero external npm dependencies (`"dependencies": {}`, Node.js `>= 22`).

---

## Antigravity Remote Agents Deployment Prompts

Upload the target folder as a **Resource** (or push to a standalone GitHub repo), switch Antigravity from **This Computer** to **Remote** (or run `agy --remote-agent`), and paste the matching prompt:

### 1. Deploy `legal-tender-atlas`
```text
Deploy the existing zero-dependency Node.js app in legal-tender-atlas/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build) without rewriting the UI or data bundle. Map the custom subdomain legal-tender-atlas.cloud.run (or suggest the closest available name if taken) and return the live HTTPS URL.
```

### 2. Deploy `hk-registry-atlas`
```text
Deploy the existing zero-dependency Node.js app in hk-registry-atlas/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build) without altering the bilingual EN/HK TC text, comparability notice, or SVG charts. Map the custom subdomain hk-registry-atlas.cloud.run and return the live HTTPS URL.
```

### 3. Deploy `hk-compliance-calc`
```text
Deploy the existing zero-dependency Node.js app in hk-compliance-calc/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build) keeping all statutory fee formulas and shareable URL hash logic intact. Map the custom subdomain hk-compliance-calc.cloud.run and return the live HTTPS URL.
```

### 4. Deploy `hk-kyb-mcp-studio` (Optional Firestore + Google Sign-In Upgrade)
```text
Deploy the existing zero-dependency Node.js app in hk-kyb-mcp-studio/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build). Keep API keys strictly in browser memory (never persisted or proxied through Cloud Run). Map the custom subdomain hk-kyb-mcp-studio.cloud.run.

Optional upgrade: wire the Public Roadmap tab's RoadmapStore adapter to Cloud Firestore with public read access and Google Sign-In (Firebase Authentication) for once-per-user upvotes, deploying scoped firestore.rules and authorizing the mapped .cloud.run domain.
```

### 5. Deploy `foreign-tin-checker`
```text
Deploy the existing zero-dependency Node.js app in foreign-tin-checker/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build) preserving all 61 economy definitions and checksum functions verbatim. Map the custom subdomain foreign-tin-checker.cloud.run and return the live HTTPS URL.
```

### 6. Deploy `hague-apostille-checker`
```text
Deploy the existing zero-dependency Node.js app in hague-apostille-checker/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build) keeping all EN/HK TC text, HCCH entry-into-force dates, and HK-to-Mainland China CAAO routing intact. Map the custom subdomain hague-apostille-checker.cloud.run and return the live HTTPS URL.
```

### 7. Deploy `hk-cheque-writer`
```text
Deploy the existing zero-dependency Node.js app in hk-cheque-writer/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build) keeping the specimen cheque preview, English/HK TC amount-in-words converters, and Cap. 19 date checks intact. Map the custom subdomain hk-cheque-writer.cloud.run and return the live HTTPS URL.
```

### 8. Deploy `swift-mt103-decoder`
```text
Deploy the existing zero-dependency Node.js app in swift-mt103-decoder/ (server.js listens on 0.0.0.0:${PORT:-8080}, GET /healthz returns 200 JSON) directly to Google Cloud Run Starter Tier (--no-build). Ensure MT103 parsing remains 100% local in the browser with no backend message logging or upload. Map the custom subdomain swift-mt103-decoder.cloud.run and return the live HTTPS URL.
```

---

## Attribution

Published by **86HC (86hc.com)** — operated by **HC BUSINESS LIMITED** (CR No. `2442486` · BRN/UBI: `66820292` · Licensed TCSP: `TC006431`).

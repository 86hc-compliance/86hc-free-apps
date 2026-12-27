# 86HC Hong Kong KYB & MCP Live Playground (`hk-kyb-mcp-studio`)

Interactive browser sandbox for **`com.86hc/hongkong-company`** Streamable HTTP MCP gateway (`https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc`), 8-platform client configuration generator, and public ecosystem roadmap.

- **Recommended `.cloud.run` subdomain**: `hk-kyb-mcp-studio.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Security Design

- Browser calls `www.86hc.com` directly using CORS-whitelisted headers (`Content-Type`, `Accept`, optional `X-API-Key`).
- No API keys are stored in `localStorage`, `sessionStorage`, or proxied through Cloud Run.
- Order and submission tools (`create_filing_order`, `submit_bank_account_application`, `create_annual_return_order`) are intentionally excluded from unauthenticated browser execution.
- `RoadmapStore` checks optional `window.__FIREBASE_CONFIG__` for drop-in Firestore + Google Sign-In wiring when deployed via Antigravity Remote Agents.

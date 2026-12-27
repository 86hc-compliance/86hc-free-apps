# 86HC SWIFT MT103 Decoder & HK Wire Routing Studio (`swift-mt103-decoder`)

Local in-browser SWIFT MT103 parser, Proforma Invoice (PI) wire instruction builder, and Hong Kong FPS / CHATS / SWIFT payment rail selector.

- **Recommended `.cloud.run` subdomain**: `swift-mt103-decoder.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Privacy & Security

- Raw MT103 messages are parsed **100% locally in your browser** — never uploaded to Cloud Run or any external API.
- Loads Hong Kong bank clearing codes and SWIFT BICs from local compiled bundle `public/data/hk_banks.json` (12 banks, `CC-BY-4.0`, snapshot `2026-10-18`).

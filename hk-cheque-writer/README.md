# 86HC Hong Kong Cheque Writer & Amount-in-Words Converter (`hk-cheque-writer`)

Bilingual (English / Hong Kong Traditional Chinese) Cap. 19 cheque formatting helper with live crossed specimen preview, exact amount-in-words conversion (`壹貳參肆`), and 6-month stale/post-dated cheque validation.

- **Recommended `.cloud.run` subdomain**: `hk-cheque-writer.cloud.run`
- **Runtime**: Node.js `>= 22`, zero external dependencies (`--no-build`, listens on `0.0.0.0:${PORT:-8080}`)
- **Health check**: `GET /healthz`

## Features

- Exact British/HK banking English words (`One Hundred and Sixty-Five Thousand Only`) and orthodox HK Traditional Chinese financial numerals (`壹拾陸萬伍仟圓正`).
- Crossed cheque (`A/C Payee Only`), `Not Negotiable`, and `Or Bearer` strike-through preview (Cap. 19 s.9(2), s.76, s.81A).
- One-click HKSAR payee presets (`IRD`, `Companies Registry`, corporate supplier) with back-of-cheque endorsement reminders.

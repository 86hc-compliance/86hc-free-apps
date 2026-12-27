#!/usr/bin/env python3
"""Automated verification suite for all 4 standalone 86HC Antigravity Apps."""

from __future__ import annotations

import gzip
import http.client
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
APPS_DIR = ROOT / "apps"
FAVICON_SRC = ROOT / "favicon.svg"

APPS = [
    ("legal-tender-atlas", 18081),
    ("hk-registry-atlas", 18082),
    ("hk-compliance-calc", 18083),
    ("hk-kyb-mcp-studio", 18084),
    ("foreign-tin-checker", 18085),
    ("hague-apostille-checker", 18086),
    ("hk-cheque-writer", 18087),
    ("swift-mt103-decoder", 18088),
]

FORBIDDEN_COPY = [
    "商事主体",
    "法人代表",
    "营业执照",
    "工商局",
    "年检",
    "底册",
    "存盘",
    "列印",
    "快取",
    "線上",
    "資訊",
    "軟體",
    "帳號",
    "隱私",
    "賬戶",
    "週年",
    "匯豐",
    "恆誠",
    "hicare",
    "hc35.com",
]

PRIVATE_IP_RE = re.compile(r"\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b")
PEM_KEY_RE = re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")

failures: list[str] = []


def ok(msg: str) -> None:
    print(f"  [PASS] {msg}")


def fail(msg: str) -> None:
    print(f"  [FAIL] {msg}")
    failures.append(msg)


def check_syntax() -> None:
    print("\n1. JS Syntax Checks (node --check)")
    for app_id, _ in APPS:
        for rel in ("server.js", "public/app.js"):
            p = APPS_DIR / app_id / rel
            proc = subprocess.run(["node", "--check", str(p)], capture_output=True, text=True)
            if proc.returncode == 0:
                ok(f"{app_id}/{rel}")
            else:
                fail(f"{app_id}/{rel}: {proc.stderr.strip()}")


def check_data_and_icons() -> None:
    print("\n2. Data Bundles & Official SVG Integrity")
    src_bytes = FAVICON_SRC.read_bytes()
    for app_id, _ in APPS:
        dst = APPS_DIR / app_id / "public" / "favicon.svg"
        if dst.is_file() and dst.read_bytes() == src_bytes:
            ok(f"{app_id}/public/favicon.svg byte-identical ({len(src_bytes)} B)")
        else:
            fail(f"{app_id}/public/favicon.svg missing or differs from root favicon.svg")

    lt_path = APPS_DIR / "legal-tender-atlas" / "public" / "data" / "legal_tender_bundle.json"
    lt_size = lt_path.stat().st_size
    lt = json.loads(lt_path.read_text(encoding="utf-8"))
    total_eff = sum(len(v) for v in lt["rules_by_pair"].values())
    if lt_size < 5 * 1024 * 1024:
        ok(f"legal_tender_bundle.json size {lt_size / 1024:.1f} KiB (< 5 MiB)")
    else:
        fail(f"legal_tender_bundle.json exceeds 5 MiB: {lt_size}")
    for label, got, exp in [
        ("countries", len(lt["countries"]), 259),
        ("currencies", len(lt["currencies"]), 155),
        ("country_currencies", len(lt["country_currencies"]), 270),
        ("policies", len(lt["policies"]), 46),
        ("effective rules", total_eff, 3435),
    ]:
        if got == exp:
            ok(f"App 1 {label} == {exp}")
        else:
            fail(f"App 1 {label}: got {got}, expected {exp}")

    hk_path = APPS_DIR / "hk-registry-atlas" / "public" / "data" / "hk_registry_bundle.json"
    hk = json.loads(hk_path.read_text(encoding="utf-8"))
    row_2026 = next((r for r in hk["yearly"] if r["incorporation_year"] == 2026), None)
    for label, got, exp in [
        ("yearly rows", len(hk["yearly"]), 67),
        ("2026 period_type", row_2026 and row_2026["period_type"], "ytd"),
        ("buildings", len(hk["buildings"]), 50),
        ("regulator_census", len(hk["regulator_census"]), 32),
        ("listed_boards", len(hk["listed_boards"]), 2),
        ("banks", len(hk["banks"]), 12),
        ("forms", len(hk["forms"]), 9),
        ("authorities", len(hk["authorities"]), 12),
    ]:
        if got == exp:
            ok(f"App 2 {label} == {exp}")
        else:
            fail(f"App 2 {label}: got {got}, expected {exp}")

    banks_path = APPS_DIR / "swift-mt103-decoder" / "public" / "data" / "hk_banks.json"
    banks_data = json.loads(banks_path.read_text(encoding="utf-8"))
    if len(banks_data.get("banks", [])) == 12:
        ok("App 8 hk_banks.json banks == 12")
    else:
        fail(f"App 8 hk_banks.json banks: got {len(banks_data.get('banks', []))}, expected 12")


def raw_http_get(port: int, path: str, headers: dict[str, str] | None = None) -> tuple[int, dict[str, str], bytes]:
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
    try:
        conn.request("GET", path, headers=headers or {})
        resp = conn.getresponse()
        body = resp.read()
        hdrs = {k.lower(): v for k, v in resp.getheaders()}
        return resp.status, hdrs, body
    finally:
        conn.close()


def check_live_servers() -> None:
    print("\n3. Live HTTP Server Smoke & Traversal Tests")
    procs: list[tuple[str, int, subprocess.Popen[str]]] = []
    try:
        for app_id, port in APPS:
            env = os.environ.copy()
            env["PORT"] = str(port)
            p = subprocess.Popen(
                ["node", str(APPS_DIR / app_id / "server.js")],
                env=env,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
            )
            procs.append((app_id, port, p))

        # Wait until all healthz respond
        deadline = time.time() + 10
        for app_id, port, _ in procs:
            ready = False
            while time.time() < deadline:
                try:
                    st, _, body = raw_http_get(port, "/healthz")
                    if st == 200:
                        data = json.loads(body.decode("utf-8"))
                        if data.get("status") == "ok" and data.get("app") == app_id:
                            ready = True
                            break
                except OSError:
                    time.sleep(0.1)
            if ready:
                ok(f"{app_id} (:{port}) /healthz 200 OK")
            else:
                fail(f"{app_id} (:{port}) /healthz failed to become ready")

        for app_id, port, _ in procs:
            for path, want_ct in [
                ("/", "text/html"),
                ("/styles.css", "text/css"),
                ("/app.js", "text/javascript"),
                ("/favicon.svg", "image/svg+xml"),
                ("/robots.txt", "text/plain"),
            ]:
                st, hdrs, body = raw_http_get(port, path)
                if st == 200 and want_ct in hdrs.get("content-type", "") and len(body) > 0:
                    if hdrs.get("x-content-type-options") == "nosniff":
                        ok(f"{app_id} GET {path} -> 200 ({len(body)} B)")
                    else:
                        fail(f"{app_id} GET {path} missing nosniff header")
                else:
                    fail(f"{app_id} GET {path} -> status={st}, ct={hdrs.get('content-type')}")

            # Gzip test on HTML (and data JSON where present)
            gz_paths = ["/"]
            if app_id == "legal-tender-atlas":
                gz_paths.append("/data/legal_tender_bundle.json")
            elif app_id == "hk-registry-atlas":
                gz_paths.append("/data/hk_registry_bundle.json")
            elif app_id == "swift-mt103-decoder":
                gz_paths.append("/data/hk_banks.json")
            for path in gz_paths:
                st, hdrs, body = raw_http_get(port, path, {"Accept-Encoding": "gzip"})
                if st == 200 and hdrs.get("content-encoding") == "gzip":
                    decompressed = gzip.decompress(body)
                    if path.endswith(".json"):
                        json.loads(decompressed.decode("utf-8"))
                    ok(f"{app_id} GET {path} gzip {len(body)} B -> {len(decompressed)} B")
                else:
                    fail(f"{app_id} GET {path} gzip failed: status={st}, enc={hdrs.get('content-encoding')}")

            # Path traversal tests (raw HTTP so client does not normalize ..)
            for bad in ["/../server.js", "/%2e%2e/server.js", "/data/../../server.js"]:
                st, _, _ = raw_http_get(port, bad)
                if st in (400, 403, 404):
                    ok(f"{app_id} traversal {bad} blocked -> {st}")
                else:
                    fail(f"{app_id} traversal {bad} NOT blocked -> {st}")
    finally:
        for _, _, p in procs:
            p.terminate()
        for _, _, p in procs:
            try:
                p.wait(timeout=5)
            except subprocess.TimeoutExpired:
                p.kill()


def check_unit_parity() -> None:
    print("\n4. Algorithmic Parity & Statutory Calculator Unit Tests")
    js_script = r"""
const assert = require('node:assert/strict');
const fs = require('node:fs');
const lt = require('./apps/legal-tender-atlas/public/app.js');
const bundle = JSON.parse(fs.readFileSync('./apps/legal-tender-atlas/public/data/legal_tender_bundle.json', 'utf8'));

// DE + EUR 50 coin cap
let r = lt.validatePayment(bundle, 'DE', 'EUR', [{ instrument_type: 'coin', denomination: '1', count: 50 }]);
assert.equal(r.valid, true, 'DE 50x1EUR should pass');
r = lt.validatePayment(bundle, 'DE', 'EUR', [{ instrument_type: 'coin', denomination: '1', count: 51 }]);
assert.equal(r.valid, false, 'DE 51x1EUR should fail');
assert.ok(r.violations.some(v => v.code === 'EXCEEDS_GROUP_COUNT'), 'DE violation code');

// JP + JPY 20 per denomination
r = lt.validatePayment(bundle, 'JP', 'JPY', [{ instrument_type: 'coin', denomination: '500', count: 20 }]);
assert.equal(r.valid, true, 'JP 20x500JPY should pass');
r = lt.validatePayment(bundle, 'JP', 'JPY', [{ instrument_type: 'coin', denomination: '500', count: 21 }]);
assert.equal(r.valid, false, 'JP 21x500JPY should fail');
assert.ok(r.violations.some(v => v.code === 'EXCEEDS_PER_DENOMINATION_COUNT'), 'JP violation code');

// HK + HKD HK$100 combined cap for >= HK$1 coins
r = lt.validatePayment(bundle, 'HK', 'HKD', [{ instrument_type: 'coin', denomination: '1', count: 100 }]);
assert.equal(r.valid, true, 'HK 100x1HKD should pass');
r = lt.validatePayment(bundle, 'HK', 'HKD', [{ instrument_type: 'coin', denomination: '1', count: 101 }]);
assert.equal(r.valid, false, 'HK 101x1HKD should fail');
assert.ok(r.violations.some(v => v.code === 'EXCEEDS_GROUP_AMOUNT'), 'HK violation code');

// IN + INR ₹1 banknote shares ₹1,000 coin cap
r = lt.validatePayment(bundle, 'IN', 'INR', [{ instrument_type: 'banknote', denomination: '1', count: 1200 }]);
assert.equal(r.valid, false, 'IN 1200x1INR note should fail');
assert.ok(r.violations.some(v => v.code === 'EXCEEDS_GROUP_AMOUNT'), 'IN violation code');

// GB-SCT + GBP £20 banknote not legal tender
r = lt.validatePayment(bundle, 'GB-SCT', 'GBP', [{ instrument_type: 'banknote', denomination: '20', count: 1 }]);
assert.equal(r.valid, false, 'GB-SCT 1x20GBP should fail');
assert.ok(r.violations.some(v => v.code === 'NOT_LEGAL_TENDER'), 'GB-SCT violation code');

// FR + EUR 10x€500 valid statutorily + AML advisory warning
r = lt.validatePayment(bundle, 'FR', 'EUR', [{ instrument_type: 'banknote', denomination: '500', count: 10 }], { includePolicy: true });
assert.equal(r.valid, true, 'FR 10x500EUR statutorily valid');
assert.equal(r.total_amount, '5000');
assert.equal(r.policy_advisory.exceeds_aml_cash_limit, true, 'FR exceeds AML cap');
assert.ok(r.warnings.some(w => w.code === 'AML_CASH_LIMIT_EXCEEDED'), 'FR AML warning code');

// AU + AUD 1x$50 mandatory cap advisory
r = lt.validatePayment(bundle, 'AU', 'AUD', [{ instrument_type: 'banknote', denomination: '50', count: 1 }], { includePolicy: true });
assert.equal(r.valid, true, 'AU 1x50AUD valid');
assert.equal(r.policy_advisory.retail_cash_mandatory_cap_amount, '500', 'AU retail cap 500');

// App 3 Statutory Calculators
const calc = require('./apps/hk-compliance-calc/public/app.js');

// Incorporation
assert.equal(calc.calculateIncorporation({ channel: 'eregistry', tier: 0 }).govTotal, 3895);
assert.equal(calc.calculateIncorporation({ channel: 'paper', tier: 0 }).govTotal, 4070);

// NAR1 5 tiers (inc 2024-06-15 -> return 2025-06-15)
assert.equal(calc.calculateNar1Penalty({ incorporationDate: '2024-06-15', filingDate: '2025-07-27' }).nar1Fee, 105);  // day 42
assert.equal(calc.calculateNar1Penalty({ incorporationDate: '2024-06-15', filingDate: '2025-07-28' }).nar1Fee, 870);  // day 43
assert.equal(calc.calculateNar1Penalty({ incorporationDate: '2024-06-15', filingDate: '2025-10-15' }).nar1Fee, 1740); // month 4
assert.equal(calc.calculateNar1Penalty({ incorporationDate: '2024-06-15', filingDate: '2026-01-15' }).nar1Fee, 2610); // month 7
assert.equal(calc.calculateNar1Penalty({ incorporationDate: '2024-06-15', filingDate: '2026-04-15' }).nar1Fee, 3480); // month 10

// Profits Tax
let pt = calc.calculateProfitsTax({ profit: 2000000, entityType: 'corporation', connectedElected: false });
assert.equal(pt.totalTax, 165000);
assert.equal(pt.effectiveRatePct, 8.25);

pt = calc.calculateProfitsTax({ profit: 5000000, entityType: 'corporation', connectedElected: false });
assert.equal(pt.totalTax, 660000);
assert.equal(pt.effectiveRatePct, 13.2);

pt = calc.calculateProfitsTax({ profit: 2000000, entityType: 'corporation', connectedElected: true });
assert.equal(pt.totalTax, 330000);
assert.equal(pt.effectiveRatePct, 16.5);

// Share Transfer Stamp Duty
let sd = calc.calculateStampDuty({ consideration: 1000000, nav: 2000000, transferPct: 50 });
assert.equal(sd.buyerDuty, 1000);
assert.equal(sd.sellerDuty, 1000);
assert.equal(sd.instrumentDuty, 5);
assert.equal(sd.totalDuty, 2005);

sd = calc.calculateStampDuty({ consideration: 500000, nav: 3000000, transferPct: 50 });
assert.equal(sd.assessableValue, 1500000);
assert.equal(sd.buyerDuty, 1500);
assert.equal(sd.sellerDuty, 1500);
assert.equal(sd.totalDuty, 3005);

// App 5 Foreign TIN Checker
const tin = require('./apps/foreign-tin-checker/public/app.js');
assert.ok(tin.TIN_ECONOMIES.length >= 55, 'Expected >= 55 economies');
assert.equal(tin.validateForeignTin('HK', '66820292').code, 'VALID_HK_BRN');
assert.equal(tin.validateForeignTin('HK', '66820292-000').normalized, '66820292');
assert.equal(tin.validateForeignTin('HK', '66820292-000').code, 'VALID_HK_BRN_NORMALIZED');
assert.equal(tin.validateForeignTin('HK', '2442486').code, 'HK_CR_NOT_TIN');
assert.equal(tin.validateForeignTin('HK', 'F0012345').code, 'HK_NON_HK_CR_NOT_TIN');
assert.equal(tin.validateForeignTin('CN', '91110000000000001H').code, 'VALID_CN_USCC');
assert.equal(tin.validateForeignTin('CN', '91110000000000001A').code, 'CHECKSUM_FAILED');
assert.equal(tin.validateForeignTin('AU', '51824753556').code, 'VALID_AU_ABN');
assert.equal(tin.validateForeignTin('AU', '51824753557').code, 'CHECKSUM_FAILED');
assert.equal(tin.validateForeignTin('FR', '552032534').code, 'VALID_FR_SIREN');
assert.equal(tin.validateForeignTin('FR', '552032535').code, 'CHECKSUM_FAILED');
assert.equal(tin.validateForeignTin('KY', '').code, 'TIN_NOT_LEGALLY_REQUIRED');
assert.equal(tin.validateForeignTin('VG', '').code, 'TIN_NOT_LEGALLY_REQUIRED');
assert.equal(tin.validateForeignTin('BM', '').code, 'TIN_NOT_LEGALLY_REQUIRED');

// App 6 Hague Apostille Route Checker
const apo = require('./apps/hague-apostille-checker/public/app.js');
assert.equal(apo.resolveLegalisationRoute({ origin: 'HK', destination: 'CN', docType: 'private' }).route, 'CAAO_TRANSFER');
assert.equal(apo.resolveLegalisationRoute({ origin: 'CN', destination: 'HK', docType: 'public' }).route, 'INTRA_PRC_NOTARIZATION');
assert.equal(apo.resolveLegalisationRoute({ origin: 'HK', destination: 'US', docType: 'public' }).route, 'HAGUE_APOSTILLE');
assert.equal(apo.resolveLegalisationRoute({ origin: 'HK', destination: 'CA', docType: 'private' }).route, 'HAGUE_APOSTILLE');
assert.equal(apo.resolveLegalisationRoute({ origin: 'HK', destination: 'VN', docType: 'private' }).route, 'HAGUE_APOSTILLE_WITH_OBJECTIONS');
assert.equal(apo.resolveLegalisationRoute({ origin: 'HK', destination: 'TH', docType: 'private' }).route, 'CONSULAR_PENDING_APOSTILLE');
assert.equal(apo.resolveLegalisationRoute({ origin: 'HK', destination: 'AE', docType: 'private' }).route, 'CONSULAR_LEGALISATION');
assert.equal(apo.resolveLegalisationRoute({ origin: 'HK', destination: 'HK', docType: 'public' }).route, 'DOMESTIC_NO_APOSTILLE');

// App 7 HK Cheque Writer
const chq = require('./apps/hk-cheque-writer/public/app.js');
assert.equal(chq.amountToEnglishWords(165000), 'One Hundred and Sixty-Five Thousand Only');
assert.equal(chq.amountToEnglishWords(12340.5), 'Twelve Thousand Three Hundred and Forty and Cents Fifty Only');
assert.equal(chq.amountToEnglishWords(8520.75), 'Eight Thousand Five Hundred and Twenty and Cents Seventy-Five Only');
assert.equal(chq.amountToEnglishWords(1000001), 'One Million and One Only');
assert.equal(chq.amountToEnglishWords(0.05), 'Cents Five Only');
assert.equal(chq.amountToHkTraditionalWords(165000), '壹拾陸萬伍仟圓正');
assert.equal(chq.amountToHkTraditionalWords(12340.5), '壹萬貳仟參佰肆拾圓伍角正');
assert.equal(chq.amountToHkTraditionalWords(8520.75), '捌仟伍佰貳拾圓柒角伍分正');
assert.equal(chq.amountToHkTraditionalWords(100500), '壹拾萬零伍佰圓正');
assert.equal(chq.amountToHkTraditionalWords(1000005), '壹佰萬零伍圓正');
assert.equal(chq.amountToHkTraditionalWords(100010000), '壹億零壹萬圓正');
assert.equal(chq.amountToHkTraditionalWords(0.5), '伍角正');
assert.equal(chq.amountToHkTraditionalWords(0.05), '伍分正');
assert.equal(chq.checkChequeDateStatus('2027-01-10', '2026-12-27').status, 'post_dated');
assert.equal(chq.checkChequeDateStatus('2026-01-01', '2026-12-27').status, 'stale');
assert.equal(chq.checkChequeDateStatus('2026-12-01', '2026-12-27').status, 'valid');
assert.equal(chq.checkChequeDateStatus('2026-12-01', '2026-12-27').displayDate, '01 / 12 / 2026');

// App 8 SWIFT MT103 Decoder
const mt = require('./apps/swift-mt103-decoder/public/app.js');
const banksJson = JSON.parse(fs.readFileSync('./apps/swift-mt103-decoder/public/data/hk_banks.json', 'utf8')).banks;
const sampleSha = `{3:{121:e010b031-59c5-41e9-be4c-6a2f1c7e9b21}}{4:\n:20:TXN1\n:32A:261227USD49965,00\n:33B:USD50000,00\n:50K:/123\nACME INC\n:57A:HSBCHKHHHKH\n:59:/808123456838\nALPHA LIMITED\n:71A:SHA\n-}`;
const pSha = mt.parseMt103(sampleSha, banksJson);
assert.equal(pSha.uetr, 'e010b031-59c5-41e9-be4c-6a2f1c7e9b21');
assert.equal(pSha.settled.valueDate, '2026-12-27');
assert.equal(pSha.settled.currency, 'USD');
assert.equal(pSha.feeDeductedCents, 3500);
assert.equal(pSha.matchedBank.clearing_code, '004');
const sampleIban = `{4:\n:20:E1\n:32A:261227EUR1000,00\n:59:/HK12HSBC808123456\nTEST LIMITED\n:71A:OUR\n-}`;
const pIban = mt.parseMt103(sampleIban, banksJson);
assert.ok(pIban.diagnostics.some(d => d.code === 'FAKE_HK_IBAN'), 'Fake HK IBAN flag');
assert.ok(pIban.diagnostics.some(d => d.code === 'MISSING_UETR'), 'Missing UETR flag');
const sampleLong = `{4:\n:20:L1\n:32A:261227USD1000,00\n:59:/808123\nINTERNATIONAL CROSS-BORDER LOGISTICS AND SUPPLY CHAIN LIMITED\n:71A:OUR\n-}`;
const pLong = mt.parseMt103(sampleLong, banksJson);
assert.ok(pLong.diagnostics.some(d => d.code === 'BENEFICIARY_LINE_OVER_35'), 'Over 35 chars flag');
assert.equal(mt.recommendHkRail({ origin: 'hk_local', currency: 'HKD' }).rail, 'FPS');
assert.equal(mt.recommendHkRail({ origin: 'hk_local', currency: 'USD' }).rail, 'CHATS');
assert.equal(mt.recommendHkRail({ origin: 'cross_border', currency: 'USD' }).rail, 'SWIFT');
assert.ok(mt.formatPiWireInstructions({ beneficiaryName: 'INTERNATIONAL CROSS-BORDER LOGISTICS AND SUPPLY CHAIN LIMITED', branch: '808', account: '123456' }).nameLines.every(l => l.length <= 35));

console.log('ALL_UNIT_TESTS_PASSED');
"""
    proc = subprocess.run(["node", "-e", js_script], cwd=str(ROOT), capture_output=True, text=True)
    if proc.returncode == 0 and "ALL_UNIT_TESTS_PASSED" in proc.stdout:
        ok("Apps 1, 3, 5, 6, 7 & 8 unit parity tests (all assertions passed)")
    else:
        fail(f"Unit tests failed:\nSTDOUT: {proc.stdout}\nSTDERR: {proc.stderr}")


def check_governance_static_audit() -> None:
    print("\n5. Governance, UI, Localization & Security Static Audit")
    checked = 0
    for p in APPS_DIR.rglob("*"):
        if not p.is_file():
            continue
        if p.name == "verify_apps.py" or p.suffix not in {".html", ".css", ".js", ".json", ".md"}:
            continue
        # Skip huge compiled open-data JSON content from UI/copy regexes (still scan for IPs/keys)
        is_data_json = "public/data/" in p.as_posix()
        text = p.read_text(encoding="utf-8")
        checked += 1
        rel = p.relative_to(ROOT).as_posix()

        if PRIVATE_IP_RE.search(text):
            fail(f"{rel}: leaked RFC1918 private IP address")

        if PEM_KEY_RE.search(text):
            fail(f"{rel}: leaked PEM private key header")

        if re.search(r"hkq_live_[0-9a-f]{10,}", text):
            fail(f"{rel}: leaked live API key")

        if is_data_json:
            continue

        if p.suffix == ".css":
            if re.search(r"border-left\s*:\s*[2-9](?:\.\d+)?px", text):
                fail(f"{rel}: forbidden lateral color bar border-left >= 2px")
            if "fonts.googleapis.com" in text or "fonts.gstatic.com" in text:
                fail(f"{rel}: forbidden external font CDN")
            for m in re.finditer(r"(\.hero-title|\.brand-title|\.section-heading|\bh1\b|\bh2\b)[^{]*\{([^}]*)\}", text, re.S):
                if re.search(r"font-weight\s*:\s*(700|800|900)", m.group(2)):
                    fail(f"{rel}: forbidden heavy font-weight on heading selector {m.group(1)}")

        if p.suffix == ".html":
            if "fonts.googleapis.com" in text or "fonts.gstatic.com" in text:
                fail(f"{rel}: forbidden external font CDN")
            # Strip footer to assert zero TC006431 outside footer, and <= 1 visible text match inside footer
            footer_m = re.search(r"<footer[^>]*>(.*?)</footer>", text, re.S | re.I)
            outside = re.sub(r"<footer[^>]*>.*?</footer>", "", text, flags=re.S | re.I)
            if "TC006431" in outside:
                fail(f"{rel}: TC006431 found outside <footer>")
            if footer_m:
                visible_footer = re.sub(r"<[^>]+>", " ", footer_m.group(1))
                vis_count = visible_footer.count("TC006431")
                if vis_count > 1:
                    fail(f"{rel}: TC006431 appears {vis_count} times in visible footer text (max 1)")
                else:
                    ok(f"{rel}: TC006431 footer-only ({vis_count} visible occurrence)")

        for term in FORBIDDEN_COPY:
            if term in text:
                fail(f"{rel}: forbidden term '{term}'")

    ok(f"Static governance scan completed across {checked} files")


def main() -> None:
    check_syntax()
    check_data_and_icons()
    check_live_servers()
    check_unit_parity()
    check_governance_static_audit()

    print("\n========================================")
    if failures:
        print(f"FAILED: {len(failures)} check(s) failed:")
        for f in failures:
            print(f"  - {f}")
        sys.exit(1)
    print("ALL CHECKS PASSED (0 failures)")


if __name__ == "__main__":
    main()

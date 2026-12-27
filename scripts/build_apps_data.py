#!/usr/bin/env python3
"""Compile canonical 86HC open datasets and official logo mark into standalone app bundles.

Zero third-party dependencies (Python 3 standard library only).
"""

from __future__ import annotations

import csv
import json
import shutil
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
APPS_DIR = ROOT / "apps"
FAVICON_SRC = ROOT / "favicon.svg"

APP_IDS = [
    "legal-tender-atlas",
    "hk-registry-atlas",
    "hk-compliance-calc",
    "hk-kyb-mcp-studio",
    "foreign-tin-checker",
    "hague-apostille-checker",
    "hk-cheque-writer",
    "swift-mt103-decoder",
]

GLT_DIR = ROOT / "datasets" / "global-legal-tender-limits"
HKD_DIR = ROOT / "datasets" / "hk-corporate-open-data" / "data"


def compact_dict(d: dict[str, Any]) -> dict[str, Any]:
    return {k: v for k, v in d.items() if v is not None and v != ""}


def copy_favicons() -> None:
    if not FAVICON_SRC.is_file():
        raise FileNotFoundError(f"Missing official favicon.svg at {FAVICON_SRC}")
    for app_id in APP_IDS:
        dest = APPS_DIR / app_id / "public" / "favicon.svg"
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(FAVICON_SRC, dest)
        print(f"Copied favicon.svg -> {dest.relative_to(ROOT)} ({dest.stat().st_size} B)")


def build_legal_tender_bundle() -> None:
    countries = json.loads((GLT_DIR / "data" / "countries.json").read_text(encoding="utf-8"))
    currencies = json.loads((GLT_DIR / "data" / "currencies.json").read_text(encoding="utf-8"))
    country_currencies = json.loads((GLT_DIR / "data" / "country_currencies.json").read_text(encoding="utf-8"))
    policies = json.loads((GLT_DIR / "data" / "cash_acceptance_policies.json").read_text(encoding="utf-8"))
    inheritance = json.loads((GLT_DIR / "data" / "rule_inheritance.json").read_text(encoding="utf-8"))
    coverage = json.loads((GLT_DIR / "dist" / "coverage_matrix.json").read_text(encoding="utf-8"))

    # Read direct rule count from legal_tender_full.csv
    with (GLT_DIR / "dist" / "legal_tender_full.csv").open("r", encoding="utf-8", newline="") as f:
        direct_rules_count = sum(1 for _ in csv.DictReader(f))

    rules_by_pair: dict[str, list[dict[str, Any]]] = {}
    effective_count = 0

    with (GLT_DIR / "dist" / "legal_tender_effective.csv").open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            effective_count += 1
            pair_key = f"{row['jurisdiction_code']}|{row['currency_code']}"
            entry = compact_dict({
                "i": row.get("instrument_type"),
                "d": row.get("denomination"),
                "dl": row.get("denomination_label"),
                "cs": row.get("circulation_status") or "circulating",
                "lt": row.get("limit_type"),
                "ls": row.get("limit_scope"),
                "lg": row.get("limit_group"),
                "lv": row.get("limit_value"),
                "lu": row.get("limit_unit"),
                "ro": row.get("rule_origin"),
                "ifc": row.get("inherited_from_code"),
                "ib": row.get("inheritance_basis"),
                "lb": row.get("legal_basis"),
                "vt": row.get("verification_tier"),
                "ed": row.get("effective_date"),
                "su": row.get("source_url"),
                "lv_date": row.get("last_verified"),
                "n": row.get("notes"),
            })
            rules_by_pair.setdefault(pair_key, []).append(entry)

    # Sort denominations stably inside each pair: banknotes first, then coins, ascending numeric denomination
    def rule_sort_key(r: dict[str, Any]) -> tuple[int, float, str]:
        inst_order = 0 if r.get("i") == "banknote" else (1 if r.get("i") == "coin" else 2)
        try:
            denom = float(r.get("d", "0"))
        except ValueError:
            denom = 0.0
        return (inst_order, denom, str(r.get("dl", "")))

    for pair_key in rules_by_pair:
        rules_by_pair[pair_key].sort(key=rule_sort_key)

    bundle = {
        "meta": {
            "version": "1.0.0",
            "doi": "10.5281/zenodo.25626666",
            "figshare_doi": "10.6084/m9.figshare.35493373",
            "licence": "CC-BY-4.0",
            "source_repo": "https://github.com/86hc-compliance/global-legal-tender-limits",
            "open_data_url": "https://www.86hc.com/en/open-data",
            "direct_rules_count": direct_rules_count,
            "effective_rules_count": effective_count,
            "summary": coverage.get("summary", {}),
            "provenance_summary": coverage.get("provenance_summary", {}),
        },
        "countries": countries,
        "currencies": currencies,
        "country_currencies": country_currencies,
        "policies": policies,
        "inheritance": inheritance,
        "rules_by_pair": rules_by_pair,
    }

    out_path = APPS_DIR / "legal-tender-atlas" / "public" / "data" / "legal_tender_bundle.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(bundle, ensure_ascii=False, separators=(",", ":"))
    out_path.write_text(text, encoding="utf-8")
    size_bytes = out_path.stat().st_size
    print(
        f"Built {out_path.relative_to(ROOT)}: "
        f"{len(countries)} countries, {len(currencies)} currencies, "
        f"{len(country_currencies)} mappings, {len(policies)} policies, "
        f"{len(rules_by_pair)} pairs, {effective_count} effective rules "
        f"({size_bytes / 1024:.1f} KiB)"
    )


def build_hk_registry_bundle() -> None:
    yearly_raw = json.loads((HKD_DIR / "hk-corporate-incorporation-yearly-1960-2026.json").read_text(encoding="utf-8"))
    buildings_raw = json.loads((HKD_DIR / "hk-commercial-buildings-corporate-density-top50.json").read_text(encoding="utf-8"))
    reg_census_raw = json.loads((HKD_DIR / "hk-statutory-regulatory-license-census.json").read_text(encoding="utf-8"))
    listed_raw = json.loads((HKD_DIR / "hk-listed-companies-board-summary.json").read_text(encoding="utf-8"))
    banks_raw = json.loads((HKD_DIR / "hk-bank-clearing-swift-codes.json").read_text(encoding="utf-8"))
    forms_raw = json.loads((HKD_DIR / "hk-cr-statutory-forms.json").read_text(encoding="utf-8"))
    authorities_raw = json.loads((HKD_DIR / "hk-regulatory-authorities.json").read_text(encoding="utf-8"))

    yearly = sorted(yearly_raw["data"], key=lambda x: int(x["incorporation_year"]))
    buildings = sorted(buildings_raw["data"], key=lambda x: int(x["rank"]))
    reg_census = sorted(reg_census_raw["data"], key=lambda x: -int(x["licensed_records_count"]))
    listed = listed_raw["data"]
    banks = banks_raw["banks"]
    forms = forms_raw["forms"]
    authorities = authorities_raw["registries"]

    bundle = {
        "meta": {
            "version": "1.1.2",
            "doi": "10.5281/zenodo.23722562",
            "licence": "CC-BY-4.0",
            "source_repo": "https://github.com/86hc-compliance/hk-statutory-compliance-datasets",
            "open_data_url": "https://www.86hc.com/en/open-data",
            "open_data_url_tc": "https://www.86hc.com/tc/open-data",
            "macro_snapshot_date": "2026-10-28",
            "reference_snapshot_date": "2026-10-18",
            "comparability_notice_en": (
                "Rows for 1960–2025 cover full calendar years (full_year). "
                "The 2026 row (193,619 incorporations) is a year-to-date snapshot "
                "from 2026-01-01 through 2026-10-28 (ytd) and must not be directly "
                "compared with prior full calendar years."
            ),
            "comparability_notice_tc": (
                "1960 至 2025 年數據為完整曆年（full_year）。"
                "2026 年數據（193,619 間新成立法團）僅屬截至 2026-10-28 的年初至今快照（ytd），"
                "請勿與過往完整曆年直接橫向比較。"
            ),
            "counts": {
                "years": len(yearly),
                "buildings": len(buildings),
                "regulators_census": len(reg_census),
                "listed_boards": len(listed),
                "listed_issuers_total": sum(int(x["total_issuers"]) for x in listed),
                "banks": len(banks),
                "forms": len(forms),
                "authorities": len(authorities),
            },
        },
        "yearly": yearly,
        "buildings": buildings,
        "regulator_census": reg_census,
        "listed_boards": listed,
        "banks": banks,
        "forms": forms,
        "authorities": authorities,
    }

    out_path = APPS_DIR / "hk-registry-atlas" / "public" / "data" / "hk_registry_bundle.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(bundle, ensure_ascii=False, separators=(",", ":"))
    out_path.write_text(text, encoding="utf-8")
    size_bytes = out_path.stat().st_size
    print(
        f"Built {out_path.relative_to(ROOT)}: "
        f"{len(yearly)} years, {len(buildings)} buildings, "
        f"{len(reg_census)} regulators, {len(listed)} boards, "
        f"{len(banks)} banks, {len(forms)} forms, {len(authorities)} authorities "
        f"({size_bytes / 1024:.1f} KiB)"
    )


def build_hk_banks_bundle() -> None:
    raw = json.loads((HKD_DIR / "hk-bank-clearing-swift-codes.json").read_text(encoding="utf-8"))
    bundle = {
        "dataset": raw.get("dataset", "hk-bank-clearing-swift-codes"),
        "maintainer": raw.get("maintainer", "HC BUSINESS LIMITED (86HC)"),
        "regulatory_authority": raw.get("regulatory_authority", "HKMA / HKICL"),
        "snapshot_date": raw.get("snapshot_date", "2026-10-18"),
        "banks": raw.get("banks", []),
    }
    out_path = APPS_DIR / "swift-mt103-decoder" / "public" / "data" / "hk_banks.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(bundle, ensure_ascii=False, separators=(",", ":"))
    out_path.write_text(text, encoding="utf-8")
    print(
        f"Built {out_path.relative_to(ROOT)}: "
        f"{len(bundle['banks'])} banks ({out_path.stat().st_size / 1024:.1f} KiB)"
    )


def main() -> None:
    copy_favicons()
    build_legal_tender_bundle()
    build_hk_registry_bundle()
    build_hk_banks_bundle()
    print("Done.")


if __name__ == "__main__":
    main()

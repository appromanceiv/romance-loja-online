#!/usr/bin/env python3
"""Generate data/products.js from the private Estoque spreadsheet.

Usage:
  ESTOQUE_SPREADSHEET_ID=<id> python3 tools/sync_estoque.py

The public catalog intentionally does not publish exact stock counts.
It publishes available sizes and a per-size quantity cap of at most 5.
"""
import json
import os
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TABS = ["01/12", "08/12", "21/12"]
SIZES = ["P", "M", "G", "GG", "EGG", "U"]
PLACEHOLDERS = [
    "assets/placeholder-rosa.svg",
    "assets/placeholder-roxo.svg",
    "assets/placeholder-azul.svg",
    "assets/placeholder-verde.svg",
]


def slug(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii").lower()
    return re.sub(r"[^a-z0-9]+", "-", ascii_value).strip("-")


def category(name: str) -> str:
    text = slug(name).replace("-", " ")
    rules = [
        ("Masculino", ["cueca", "camiseta masculina", "bermuda"]),
        ("Calcinhas", ["tanga", "tangao", "calcinha", "calcola"]),
        ("Leggings", ["legging", "legg", "calca"]),
        ("Conjuntos", ["conjunto"]),
        ("Sutiãs e tops", ["sutia", "top"]),
        ("Dormir", ["pijama", "short doll"]),
        ("Shorts e saias", ["short"]),
        ("Blusas e camisetas", ["blusa", "camiseta"]),
        ("Meias", ["meia"]),
        ("Modeladores", ["cinta", "redutora"]),
    ]
    for label, keywords in rules:
        if any(keyword in text for keyword in keywords):
            return label
    return "Outras peças"


def read_tab(spreadsheet_id: str, tab: str):
    params = json.dumps({"spreadsheetId": spreadsheet_id, "range": f"{tab}!A1:H200"})
    output = subprocess.check_output(
        [
            "/opt/hatch/bin/hatch_gws_cli",
            "sheets",
            "spreadsheets",
            "values",
            "get",
            "--params",
            params,
        ],
        text=True,
    )
    return json.loads(output).get("values", [])


def main() -> None:
    spreadsheet_id = os.environ.get("ESTOQUE_SPREADSHEET_ID", "").strip()
    if not spreadsheet_id:
        raise SystemExit("Defina ESTOQUE_SPREADSHEET_ID antes de sincronizar.")

    combined = {}
    for tab in TABS:
        values = read_tab(spreadsheet_id, tab)
        for row in values[1:]:
            if not row or not str(row[0]).strip():
                continue
            name = " ".join(str(row[0]).strip().split())
            key = slug(name)
            product = combined.setdefault(
                key,
                {
                    "id": key,
                    "name": name,
                    "reference": "",
                    "category": category(name),
                    "description": "",
                    "price": None,
                    "image": PLACEHOLDERS[len(combined) % len(PLACEHOLDERS)],
                    "availableSizes": [],
                    "maxQtyBySize": {},
                    "colors": [],
                    "_stock": {size: 0 for size in SIZES},
                },
            )
            disponivel = str(row[7]).strip().lower() if len(row) > 7 else ""
            if disponivel in ("não", "nao", "no"):
                continue
            for index, size in enumerate(SIZES, start=1):
                raw = row[index] if index < len(row) else ""
                try:
                    qty = int(str(raw).strip() or 0)
                except ValueError:
                    qty = 0
                product["_stock"][size] += qty

    status_path = ROOT / "data" / "product-status.json"
    product_status = {}
    if status_path.exists():
        product_status = json.loads(status_path.read_text(encoding="utf-8") or "{}")

    overrides_path = ROOT / "data" / "photo-overrides.json"
    photo_overrides = {}
    if overrides_path.exists():
        photo_overrides = json.loads(overrides_path.read_text(encoding="utf-8") or "{}")

    products = []
    for product in combined.values():
        override = photo_overrides.get(product["id"], {})
        if isinstance(override, str):
            override = {"image": override}
        if override.get("image"):
            product["image"] = override["image"]
        if override.get("images"):
            product["images"] = override["images"]
        if override.get("reference"):
            product["reference"] = override["reference"]
        if override.get("description"):
            product["description"] = override["description"]
        status = product_status.get(product["id"], {})
        product["active"] = status.get("active", True)
        product["inactiveReason"] = status.get("reason", "") if not product["active"] else ""
        stock = product.pop("_stock")
        product["availableSizes"] = [size for size in SIZES if stock[size] > 0]
        product["maxQtyBySize"] = {
            size: min(stock[size], 5) for size in product["availableSizes"]
        }
        if product["availableSizes"]:
            products.append(product)

    products.sort(key=lambda item: (item["category"], item["name"].lower()))
    payload = json.dumps(products, ensure_ascii=False, indent=2)
    target = ROOT / "data" / "products.js"
    target.write_text(
        "// Gerado a partir da planilha Estoque (01/12 + 08/12 + 21/12).\n"
        "// Não edite manualmente: use tools/sync_estoque.py.\n"
        f"window.PRODUCTS = {payload};\n",
        encoding="utf-8",
    )
    print(f"{len(products)} produtos gerados em {target}")


if __name__ == "__main__":
    main()

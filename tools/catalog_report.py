#!/usr/bin/env python3
"""Gera um relatório privado de itens ocultos do catálogo.

Uso:
  python3 tools/catalog_report.py /caminho/relatorio.md
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
text = (ROOT / "data" / "products.js").read_text(encoding="utf-8")
products = json.loads(re.search(r"window\.PRODUCTS = (\[.*\]);", text, re.S).group(1))
visible = [p for p in products if p.get("active") is not False and p.get("images")]
no_image = [p for p in products if not p.get("images")]
disabled = [p for p in products if p.get("active") is False]

lines = [
    "# Catálogo Romance — itens ocultos",
    "",
    f"- Total em Estoque: {len(products)}",
    f"- Visíveis no catálogo: {len(visible)}",
    f"- Ocultos por falta de imagem: {len(no_image)}",
    f"- Desativados/reservados: {len(disabled)}",
    "",
    "## Ocultos por falta de imagem",
    "",
]
for product in no_image:
    sizes = ", ".join(product.get("availableSizes", []))
    lines.append(f"- {product['name']} — {product['category']} — tamanhos: {sizes} — slug: `{product['id']}`")
lines += ["", "## Desativados/reservados", ""]
if disabled:
    for product in disabled:
        lines.append(f"- {product['name']} — slug: `{product['id']}` — motivo: {product.get('inactiveReason') or 'sem motivo registrado'}")
else:
    lines.append("- Nenhum produto desativado no momento.")
lines.append("")

output = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "catalog-report.md"
output.write_text("\n".join(lines), encoding="utf-8")
print(output)

#!/usr/bin/env python3
"""Download externally linked catalog photos into assets/products/.

Romance changes its weekly photo links, so the catalog must keep its own
copies. This rewrites data/photo-overrides.json and data/products.js to
point at the local files. Safe to re-run: already-local photos are skipped.
"""
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OVERRIDES = ROOT / "data" / "photo-overrides.json"
PRODUCTS = ROOT / "data" / "products.js"


def local_path(slug: str, url: str) -> Path:
    match = re.search(r"\?([^/]+)\.(?:jpg|jpeg|png|webp)/", url, re.I)
    stem = match.group(1) if match else re.sub(r"[^A-Za-z0-9_-]+", "-", url)[-40:]
    return ROOT / "assets" / "products" / slug / f"{stem}.jpg"


def download(url: str, target: Path) -> None:
    if target.exists() and target.stat().st_size > 0:
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        data = response.read()
    if not data.startswith(b"\xff\xd8"):
        raise SystemExit(f"La foto no llegó como JPEG válido: {url}")
    target.write_bytes(data)


def main() -> None:
    overrides = json.loads(OVERRIDES.read_text(encoding="utf-8"))
    mapping = {}
    for slug, entry in overrides.items():
        urls = []
        if isinstance(entry, dict):
            urls = [entry.get("image", "")] + list(entry.get("images", []))
        for url in urls:
            if isinstance(url, str) and url.startswith("http") and url not in mapping:
                target = local_path(slug, url)
                download(url, target)
                mapping[url] = target.relative_to(ROOT).as_posix()

    if not mapping:
        print("Sin fotos externas: el catálogo ya usa copias locales.")
        return

    for path in (OVERRIDES, PRODUCTS):
        text = path.read_text(encoding="utf-8")
        for url, local in mapping.items():
            text = text.replace(url, local)
        path.write_text(text, encoding="utf-8")

    total = sum((ROOT / local).stat().st_size for local in mapping.values())
    print(f"{len(mapping)} fotos guardadas en assets/products/ ({total/1024/1024:.2f} MB)")


if __name__ == "__main__":
    main()

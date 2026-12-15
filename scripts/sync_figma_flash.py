#!/usr/bin/env python3
"""Arma el catálogo flash desde la página «Trazos individuales» de Figma.

Lee FIGMA_TOKEN del entorno y no lo imprime.
Con --from-metadata usa un volcado XML local (misma forma que la lectura del archivo)
para dejar una foto del catálogo sin llamar a la red.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

FILE_KEY = "9qC19XZwmYCZz0SbGnlSlH"
PAGE_PREFIX = "Trazos individuales"
ROOT = Path(__file__).resolve().parents[1]
CATALOG_PATH = ROOT / "content" / "flash-catalog.json"
IMAGE_DIR = ROOT / "public" / "flash"

THEMES = {
    "botanica": {"es": "Botánica", "pt": "Botânica"},
    "cafe": {"es": "Café", "pt": "Café"},
    "tech": {"es": "Tech retro", "pt": "Tech retrô"},
    "mate": {"es": "Matemática", "pt": "Matemática"},
    "animal": {"es": "Animales", "pt": "Animais"},
    "simbolo": {"es": "Símbolos", "pt": "Símbolos"},
    "flash": {"es": "Flash tradicional", "pt": "Flash tradicional"},
    "mat": {"es": "Matemáticos", "pt": "Matemáticos"},
    "ghibli": {"es": "Ghibli", "pt": "Ghibli"},
}

PRICES = [
    {"id": "5cm", "label": "5 cm", "clp": 15000},
    {"id": "cm", "label": "CM", "clp": 25000},
    {"id": "40cm", "label": "40 cm", "clp": 180000},
]

SMALL_WORDS = {"de", "del", "la", "el", "los", "las", "y", "e", "o", "u", "en", "con", "para", "por", "al"}
FRAME_RE = re.compile(
    r'<frame id="([^"]+)" name="([^"]+)" x="[^"]+" y="[^"]+" width="240"(?:\.0)? height="240"'
)
SECTION_RE = re.compile(r'<section id="[^"]+" name="([^"]+)"')


def display_name(slug: str) -> str:
    parts = slug.split("-")[1:]
    if parts and parts[-1].isdigit():
        parts = parts[:-1]
    words: list[str] = []
    for index, word in enumerate(parts):
        if index > 0 and word in SMALL_WORDS:
            words.append(word)
        elif word:
            words.append(word[0].upper() + word[1:])
    return " ".join(words) or slug


def theme_of(slug: str) -> str | None:
    prefix = slug.split("-", 1)[0]
    return prefix if prefix in THEMES else None


def catalog_document(designs: list[dict], source: str) -> dict:
    theme_ids: list[str] = []
    for design in designs:
        if design["theme"] not in theme_ids:
            theme_ids.append(design["theme"])
    return {
        "title": {"es": "Catálogo flash", "pt": "Catálogo flash"},
        "sourcePage": PAGE_PREFIX,
        "source": source,
        "prices": PRICES,
        "themes": [
            {"id": theme_id, "label": THEMES[theme_id]}
            for theme_id in theme_ids
        ],
        "designs": designs,
    }


def designs_from_metadata(path: Path) -> list[dict]:
    text = path.read_text(encoding="utf-8", errors="replace")
    start = text.find("<canvas")
    end = text.rfind("</canvas>")
    if start < 0 or end < 0:
        raise SystemExit("El volcado no trae la página de trazos.")
    body = text[start:end]
    designs: list[dict] = []
    seen: set[str] = set()
    section_name = ""
    events: list[tuple[int, str, str]] = []
    for match in SECTION_RE.finditer(body):
        events.append((match.start(), "section", match.group(1)))
    for match in FRAME_RE.finditer(body):
        events.append((match.start(), "frame", match.group(1) + "\t" + match.group(2)))
    for _, kind, payload in sorted(events, key=lambda item: item[0]):
        if kind == "section":
            section_name = payload
            continue
        node_id, slug = payload.split("\t", 1)
        theme = theme_of(slug)
        if theme is None or slug in seen:
            continue
        seen.add(slug)
        designs.append(
            {
                "id": slug,
                "name": display_name(slug),
                "theme": theme,
                "nodeId": node_id,
                "image": None,
                "needsReview": "no usar" in section_name.lower(),
            }
        )
    if not designs:
        raise SystemExit("No encontré diseños en el volcado.")
    return designs


def api_json(token: str, url: str) -> dict:
    request = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.loads(response.read().decode())
        except urllib.error.HTTPError as error:
            if error.code == 429 and attempt < 3:
                time.sleep(2 + attempt * 3)
                continue
            detail = error.read(180).decode(errors="replace")
            raise SystemExit(f"Figma respondió {error.code}. {detail[:120]}") from None
    raise SystemExit("Figma no respondió a tiempo.")


def page_id(token: str) -> str:
    payload = api_json(token, f"https://api.figma.com/v1/files/{FILE_KEY}?depth=1")
    for child in payload.get("document", {}).get("children", []):
        if str(child.get("name", "")).startswith(PAGE_PREFIX):
            return str(child["id"])
    raise SystemExit("No está la página de trazos individuales en el archivo.")


def designs_from_api(token: str) -> list[dict]:
    target = urllib.parse.quote(page_id(token), safe="")
    payload = api_json(token, f"https://api.figma.com/v1/files/{FILE_KEY}/nodes?ids={target}")
    nodes = payload.get("nodes") or {}
    document = next(iter(nodes.values()), {}).get("document") or {}
    designs: list[dict] = []
    seen: set[str] = set()
    for section in document.get("children") or []:
        section_name = str(section.get("name") or "")
        for node in section.get("children") or []:
            slug = str(node.get("name") or "")
            theme = theme_of(slug)
            if theme is None or slug in seen:
                continue
            seen.add(slug)
            designs.append(
                {
                    "id": slug,
                    "name": display_name(slug),
                    "theme": theme,
                    "nodeId": str(node.get("id")),
                    "image": None,
                    "needsReview": "no usar" in section_name.lower(),
                }
            )
    if not designs:
        raise SystemExit("La página de trazos no devolvió diseños.")
    return designs


def download_images(token: str, designs: list[dict]) -> None:
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    batch_size = 20
    for start in range(0, len(designs), batch_size):
        batch = designs[start : start + batch_size]
        ids = ",".join(urllib.parse.quote(item["nodeId"], safe=":") for item in batch)
        payload = api_json(
            token,
            f"https://api.figma.com/v1/images/{FILE_KEY}?ids={ids}&format=png&scale=2",
        )
        images = payload.get("images") or {}
        for item in batch:
            url = images.get(item["nodeId"])
            if not url:
                continue
            destination = IMAGE_DIR / f"{item['id']}.png"
            urllib.request.urlretrieve(url, destination)
            item["image"] = f"/flash/{item['id']}.png"
        time.sleep(0.4)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--from-metadata", type=Path)
    parser.add_argument("--skip-images", action="store_true")
    args = parser.parse_args()

    if args.from_metadata:
        designs = designs_from_metadata(args.from_metadata)
        source = "metadata"
    else:
        token = os.environ.get("FIGMA_TOKEN", "").strip()
        if not token:
            raise SystemExit("Falta FIGMA_TOKEN.")
        designs = designs_from_api(token)
        if not args.skip_images:
            download_images(token, designs)
        source = "figma-api"

    document = catalog_document(designs, source)
    CATALOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CATALOG_PATH.write_text(
        json.dumps(document, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    counts: dict[str, int] = {}
    for design in designs:
        counts[design["theme"]] = counts.get(design["theme"], 0) + 1
    print(f"designs {len(designs)}")
    for theme_id, count in counts.items():
        print(f"{theme_id} {count}")


if __name__ == "__main__":
    main()

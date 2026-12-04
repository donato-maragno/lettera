"""Import additional Wiktionary dictionaries from Kaikki's English-edition extracts.

Run: python scripts/import-dictionaries.py [es de fr pt nl pl]
Downloads stay in ignored data-source/. Compact derived data is CC BY-SA 4.0.
"""
import concurrent.futures
import gzip
import hashlib
import json
import re
import unicodedata
import urllib.request
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "data-source"
OUT = ROOT / "dist" / "data"
LANGUAGES = {"es": "Spanish", "de": "German", "fr": "French",
             "pt": "Portuguese", "nl": "Dutch", "pl": "Polish"}

def valid_word(word):
    return bool(word) and len(word) <= 32 and all(
        unicodedata.category(char).startswith("L") for char in word)

def import_language(code):
    name = LANGUAGES[code]
    url = f"https://kaikki.org/dictionary/{name}/kaikki.org-dictionary-{name}.jsonl.gz"
    destination = SOURCES / f"{code}-kaikki.jsonl.gz"
    metadata_file = SOURCES / f"{code}-kaikki-source.json"
    if not destination.exists():
        temporary = destination.with_suffix(".partial")
        request = urllib.request.Request(url, headers={"User-Agent": "Lettera-dictionary-import/1.0"})
        with urllib.request.urlopen(request, timeout=90) as response, temporary.open("wb") as file:
            modified = response.headers.get("Last-Modified")
            while chunk := response.read(1024 * 1024):
                file.write(chunk)
        temporary.replace(destination)
        metadata_file.write_text(json.dumps({"url": url, "lastModified": modified}), encoding="utf-8")
    print(f"{code}: downloaded {destination.stat().st_size / 1e6:.1f} MB", flush=True)
    entries = {}
    with gzip.open(destination, "rt", encoding="utf-8") as file:
        for line in file:
            item = json.loads(line)
            word = unicodedata.normalize("NFC", item.get("word", ""))
            if item.get("lang") != name or not valid_word(word):
                continue
            definitions = []
            for sense in item.get("senses", []):
                for gloss in sense.get("glosses", []):
                    gloss = re.sub(r"\s+", " ", gloss).strip()
                    if gloss and gloss not in definitions:
                        definitions.append(gloss)
            if not definitions:
                continue
            record = entries.setdefault(word, {"definitions": [], "pos": item.get("pos", "")})
            for definition in definitions:
                if definition not in record["definitions"]:
                    record["definitions"].append(definition)
    rows = [[word, " / ".join(record["definitions"])[:4000], record["pos"], "wiktionary"]
            for word, record in sorted(entries.items())]
    with (OUT / f"{code}.json.gz").open("wb") as raw:
        with gzip.GzipFile(filename="", mode="wb", fileobj=raw, mtime=0, compresslevel=9) as compressed:
            compressed.write(json.dumps(rows, ensure_ascii=False, separators=(",", ":")).encode())
    digest = hashlib.file_digest(destination.open("rb"), "sha256").hexdigest()
    provenance = json.loads(metadata_file.read_text(encoding="utf-8")) if metadata_file.exists() else {"url": url}
    provenance.update({"name": name, "entries": len(rows), "sourceSha256": digest,
                       "license": "CC BY-SA 4.0", "definitionLanguage": "en",
                       "source": f"https://kaikki.org/dictionary/{name}/",
                       "modifications": "Single words of at most 32 letters; senses combined, whitespace normalized, definitions limited to 4000 characters."})
    print(f"{code}: {len(rows):,} entries, {(OUT / (code + '.json.gz')).stat().st_size / 1e6:.1f} MB compact", flush=True)
    return code, provenance

if __name__ == "__main__":
    SOURCES.mkdir(exist_ok=True)
    selected = sys.argv[1:] or list(LANGUAGES)
    for code in selected:
        if code not in LANGUAGES:
            raise SystemExit(f"Unknown language: {code}")
    manifest_path = OUT / "manifest.json"
    provenance_path = OUT / "sources.json"
    manifest = json.loads(manifest_path.read_text())
    provenance = json.loads(provenance_path.read_text()) if provenance_path.exists() else {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for code, info in pool.map(import_language, selected):
            manifest[code] = info["entries"]
            provenance[code] = info
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    provenance_path.write_text(json.dumps(provenance, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

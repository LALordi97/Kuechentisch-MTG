#!/usr/bin/env python3
"""Holt den Kartentext aller Karten aus decks/*.txt aus den Scryfall-Massendaten (oracle-cards)
und schreibt tests/oracle_decks.json im Format der Prüfdateien:
    ["Name", "Typzeile", "Regeltext", "{Manakosten}", Manawert]
Der Text wird so übernommen, wie die App ihn sieht (wie tpl() in index.html: Vorderseite bei doppelseitigen Karten).
Dazu tests/oracle_parts.json: zugehörige Teile, die selbst in keinem Deck stehen (Meld-Partner und Meld-Ergebnis),
im selben Format mit einem sechsten Eintrag: Name der Deck-Karte, zu der der Teil gehört.

Schreibt ausserdem tests/oracle_schemes.json (alle Komplotte für Archenemy) und tests/oracle_planes.json (Ebenen und Phänomene für Planechase).

Aufruf:  python3 tools/oracle.py            # lädt die aktuelle Datei von Scryfall
         python3 tools/oracle.py bulk.json  # nimmt eine schon geladene Datei (zum Testen)
"""
import gzip, json, pathlib, re, sys, unicodedata, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
HEAD = {"User-Agent": "KuechentischMTG/1.0 (github.com/LALordi97/Kuechentisch-MTG)", "Accept": "application/json"}
BASIC = re.compile(r"^(Snow-Covered )?(Plains|Island|Swamp|Mountain|Forest|Wastes)$", re.I)


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEAD), timeout=300) as r:
        data = r.read()
    return gzip.decompress(data) if data[:2] == b"\x1f\x8b" else data


def norm(n):
    """Vergleichsform: ohne Akzente (Khazad-dûm), «A/B» wie «A // B», klein."""
    n = unicodedata.normalize("NFKD", n).encode("ascii", "ignore").decode()
    n = re.sub(r"\s*/{1,2}\s*", " // ", n)
    return n.strip().lower()


def parse_cards(raw):
    """Massendaten als JSON-Liste oder als eine Karte pro Zeile (JSON Lines)."""
    text = raw.decode("utf8")
    try:
        data = json.loads(text)
        return data if isinstance(data, list) else data.get("data", [])
    except json.JSONDecodeError:
        out = []
        for line in text.splitlines():
            line = line.strip().rstrip(",")
            if line and line not in ("[", "]"):
                out.append(json.loads(line))
        return out


def deck_names():
    names = []
    for f in ("cedh.txt", "modern.txt", "legacy.txt", "standard.txt", "pauper.txt", "bracket3.txt", "bracket4.txt"):
        p = ROOT / "decks" / f
        if not p.exists():
            continue
        for line in p.read_text(encoding="utf8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or line in ("Commander", "Deck", "Sideboard", "Companion"):
                continue
            n = re.sub(r"^\d+x?\s+", "", line)
            n = re.sub(r"\s+\([A-Z0-9]+\)\s*\S*$", "", n).strip()
            if not BASIC.match(n) and n.lower() not in (x.lower() for x in names):
                names.append(n)
    return names


PARTS = ("meld_part", "meld_result")


def card_row(sc):
    f0 = (sc.get("card_faces") or [{}])[0]
    return [sc["name"], sc.get("type_line") or f0.get("type_line", ""),
            (sc.get("oracle_text") or f0.get("oracle_text") or "")[:1500],
            sc.get("mana_cost") or f0.get("mana_cost") or "", sc.get("cmc") or 0]


def main():
    if len(sys.argv) > 1:
        cards = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf8"))
    else:
        meta = json.loads(get("https://api.scryfall.com/bulk-data"))
        item = next((b for b in meta.get("data", []) if b.get("type") == "oracle_cards"), None)
        if not item:
            sys.exit("Scryfall-Antwort ohne oracle_cards: " + json.dumps(meta)[:500])
        url = item.get("download_uri") or next((v for k, v in item.items() if "download" in k and isinstance(v, str) and v.startswith("http")), None)
        if not url:
            sys.exit("oracle_cards ohne Download-Adresse: " + json.dumps(item)[:800])
        cards = parse_cards(get(url))
    idx = {}
    for sc in cards:
        if sc.get("layout") in ("token", "double_faced_token", "emblem", "art_series") or "Scheme" in (sc.get("type_line") or ""):
            continue
        keys = [sc.get("name", "")] + [f.get("name", "") for f in (sc.get("card_faces") or [])[:1]]
        for k in keys:
            if k:
                idx.setdefault(norm(k), sc)
    out, missing, found = [], [], []
    for n in deck_names():
        sc = idx.get(norm(n)) or idx.get(norm(n).split(" // ")[0])
        if not sc:
            missing.append(n)
            continue
        found.append(sc)
        out.append(card_row(sc))
    out.sort(key=lambda c: c[0])
    # Komplotte (Archenemy): alle Scheme-Karten, für die Komplott-Funktion der App
    schemes = sorted({sc["name"]: [sc["name"], sc.get("type_line", ""), sc.get("oracle_text") or "", "", 0] for sc in cards if "Scheme" in (sc.get("type_line") or "")}.values())
    (ROOT / "tests" / "oracle_schemes.json").write_text(json.dumps(schemes, ensure_ascii=False, indent=0) + "\n", encoding="utf8")
    print(f"{len(schemes)} Komplotte geschrieben")
    # Ebenen und Phänomene (Planechase, geplante Spielvariante): Text für die Prüfdateien der Nachtarbeit
    planes = sorted({sc["name"]: [sc["name"], sc.get("type_line", ""), sc.get("oracle_text") or "", "", 0] for sc in cards if sc.get("layout") == "planar" or re.search(r"^(Plane|Phenomenon)\b", sc.get("type_line") or "")}.values())
    (ROOT / "tests" / "oracle_planes.json").write_text(json.dumps(planes, ensure_ascii=False, indent=0) + "\n", encoding="utf8")
    print(f"{len(planes)} Ebenen und Phänomene geschrieben")
    (ROOT / "tests" / "oracle_decks.json").write_text(json.dumps(out, ensure_ascii=False, indent=0) + "\n", encoding="utf8")
    print(f"{len(out)} Karten geschrieben, {len(missing)} nicht gefunden" + (": " + ", ".join(missing) if missing else ""))
    # Zugehörige Teile (Meld): nur solche, die nicht schon als Deck-Karte dabei sind
    have = {norm(c[0]) for c in out}
    parts, seen = [], set()
    for sc in found:
        for p in sc.get("all_parts") or []:
            pn = p.get("name", "")
            if p.get("component") not in PARTS or not pn or norm(pn) in have or norm(pn) in seen:
                continue
            ps = idx.get(norm(pn))
            if not ps:
                missing.append(pn)
                continue
            seen.add(norm(pn))
            parts.append(card_row(ps) + [sc["name"]])
    # Rückseiten und zweite Hälften (prepared, Adventure, Transform, Disturb …): Text der zweiten Seite, sechster Eintrag = Deck-Karte, dann Stärke und Widerstandskraft der zweiten Seite
    faces = []
    for sc in found:
        fs = sc.get("card_faces") or []
        if len(fs) < 2:
            continue
        f1 = fs[1]
        faces.append([f1.get("name", ""), f1.get("type_line", ""), (f1.get("oracle_text") or "")[:1500], f1.get("mana_cost") or "", 0, sc["name"], f1.get("power"), f1.get("toughness")])
    faces.sort(key=lambda c: c[5])
    (ROOT / "tests" / "oracle_faces.json").write_text(json.dumps(faces, ensure_ascii=False, indent=0) + "\n", encoding="utf8")
    print(f"{len(faces)} zweite Seiten geschrieben")
    parts.sort(key=lambda c: c[0])
    (ROOT / "tests" / "oracle_parts.json").write_text(json.dumps(parts, ensure_ascii=False, indent=0) + "\n", encoding="utf8")
    print(f"{len(parts)} zugehörige Teile (Meld) geschrieben" + (": " + ", ".join(c[0] for c in parts) if parts else ""))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""The grain's table (M99 point 3, ask 3):  python3 grain_table.py grain.rough.json grain.film.json > table.md
The rows with more dots on the shadow first (by the rough tier)."""
import json, sys
from pathlib import Path

rough, film = (json.loads(Path(f).read_text()) for f in sys.argv[1:3])
print("| try | the wide light's shadow: map px, bias, normalBias, radius | dots on the shadow alone, rough | film | shadow px, rough | film | dots (skin and all), rough | film |")
print("|---|---|---|---|---|---|---|---|")
for n in sorted(rough, key=lambda n: -(rough[n]["shadowDots"] or 0)):
    r, f = rough[n], film.get(n, {})
    w = next(x for x in r["shadowOf"] if x["light"].endswith("wide"))
    off = " (weight 0)" if r["noShadow"] else ""
    print(f"| {n}{off} | {w['mapPx']}, {w['bias']}, {w['normalBias']}, {w['radius']} | {r['shadowDots']} | {f.get('shadowDots', 'not drawn')} | {r['shadowPx']} | {f.get('shadowPx', 'not drawn')} | {r['dots']} | {f.get('dots', 'not drawn')} |")

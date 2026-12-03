#!/usr/bin/env python3
"""The casters' table (M99 point 3, ask 1) from gap.py's files: the tries by how far the brow gap moves, largest first.
  python3 table.py GAP.rough.json GAP.film.json > table.md"""
import json, sys
from pathlib import Path
rough = next(iter(json.loads(Path(sys.argv[1]).read_text()).values()))
film = next(iter(json.loads(Path(sys.argv[2]).read_text()).values()))
base = next(iter(rough.values()))
fbase = next(iter(film.values()))
names = sorted(rough, key=lambda n: (-abs(rough[n]["gap"] - base["gap"]), n != "main", n))
print("| try | what is switched off | brow gap: rough | less the first row | brow gap: film | less the first row | band brow to brow: rough, film | under the brow, picture's left: rough, film | under the brow, picture's right: rough, film | pixels of 38,400 that differ from the first row: rough, film |")
print("|---|---|---:|---:|---:|---:|---|---|---|---|")
for n in names:
    r, f = rough[n], film.get(n)
    g = lambda k: f"{r[k]:.2f}, " + (f"{f[k]:.2f}" if f else "not drawn")
    print(f"| {n.split('-')[0]} | {r['say']} | {r['gap']:.2f} | {r['gap'] - base['gap']:+.2f} | " + (f"{f['gap']:.2f} | {f['gap'] - fbase['gap']:+.2f}" if f else "not drawn | ") + f" | {g('band')} | {g('underBrowPictureLeft')} | {g('underBrowPictureRight')} | {r['differ']}, {f['differ'] if f else 'not drawn'} |")

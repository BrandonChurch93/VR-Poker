#!/usr/bin/env python3
"""A count of the card's memory (glmem.mjs --all) as tables: by unit and by kind, worst first (the lead's ruling
B863, item 4).
  python3 pipeline/look/bench/table_pack/glmem_table.py <glmem.all.json> [--top 25]
Reads only the record; prints Markdown. A UNIT is the owner glmem.mjs gave each picture by the shape that draws it
(table, hands, Sal, room, ...), with two more rows that are no unit's: "the frame" (the lamp's shadow picture,
the target the frame is drawn into, the renderbuffers and the canvas) and "not met" (made, drawn by no shape the
walk met). A KIND is what the bytes are for, read from the material's slot the picture sits in: colour (`map`),
normal (`normalMap`), rough-metal (`roughnessMap`), shine (`specular...Map`), a shader's own picture (`uniform`),
a face's shapes (morph targets), bones, the lamp's shadow, the frame's target, renderbuffer, canvas. The megabytes
are those glmem.mjs reckoned (width x height x bytes a point x 4/3 where the picture has smaller copies of itself);
the card's own figure is not read by anything here."""
import json, sys
from collections import defaultdict
a = sys.argv[1:]
top = int(a[a.index("--top") + 1]) if "--top" in a else 25
d = json.load(open(a[0]))
def kind(t):
    w = t.get("where") or ""
    if w.startswith("morph-target"): return "a face's shapes"
    if w.startswith("bone texture"): return "bones"
    if w.startswith("shadow map"): return "the lamp's shadow"
    if " uniform " in w: return "a shader's own picture"
    slot = w.rsplit(".", 1)[-1] if "." in w else ""
    if slot == "map": return "colour"
    if slot == "normalMap": return "normal"
    if slot in ("roughnessMap", "metalnessMap", "aoMap"): return "rough-metal"
    if slot.startswith("specular"): return "shine"
    if slot in ("emissiveMap",): return "glow"
    if t.get("target"): return "the frame's target"
    return "other (slot not read)" if w else "made, in no slot"
FRAME = "the frame (no unit's)"
rows = []
for t in d["list"]:
    owner = FRAME if t["owner"] in ("the frame's own",) or (t.get("target") and t["owner"].startswith("not met")) else t["owner"]
    rows.append({"unit": owner, "kind": kind(t), "mb": t["mb"], "what": f'{t.get("name") or (t.get("where") or "")[:60] or "no name"}', "size": t["size"], "levels": t["levels"], "drawn": bool(t.get("drawn")), "where": t.get("where") or ""})
for r in d["renderbuffers"]:
    rows.append({"unit": FRAME, "kind": "renderbuffer", "mb": r["mb"], "what": f'renderbuffer, {r["samples"]} samples, format {r["format"]}', "size": r["size"], "levels": 1, "drawn": True, "where": ""})
rows.append({"unit": FRAME, "kind": "canvas (stated, not read)", "mb": d["canvas"]["mbStated"], "what": "the canvas", "size": f'{d["canvas"]["w"]}x{d["canvas"]["h"]}', "levels": 1, "drawn": True, "where": ""})
whole = sum(r["mb"] for r in rows)
units, kinds, cell = defaultdict(float), defaultdict(float), defaultdict(float)
count = defaultdict(int)
for r in rows:
    units[r["unit"]] += r["mb"]; kinds[r["kind"]] += r["mb"]; cell[(r["unit"], r["kind"])] += r["mb"]; count[r["unit"]] += 1
print(f'{d["commit"]}: whole {d["wholeMb"]} MB of {d["budgetMb"]} (pictures {d["texturesMb"]}, renderbuffers {d["renderbuffersMb"]}, canvas {d["canvas"]["mbStated"]} stated); the rows below sum to {whole:.2f} MB; {d["texturesAlive"]} pictures alive, {d["texturesDeleted"]} deleted\n')
print("BY UNIT, worst first (MB; each unit's kinds, worst first)\n")
print("| unit | MB | share | pictures | by kind |\n|---|---:|---:|---:|---|")
for u, mb in sorted(units.items(), key=lambda x: -x[1]):
    ks = sorted(((k, v) for (uu, k), v in cell.items() if uu == u and v >= 0.005), key=lambda x: -x[1])
    print(f'| {u} | {mb:.2f} | {100 * mb / whole:.1f}% | {count[u]} | ' + "; ".join(f"{k} {v:.2f}" for k, v in ks) + " |")
print("\nBY KIND, worst first (MB; each kind's units, worst first)\n")
print("| kind | MB | share | by unit |\n|---|---:|---:|---|")
for k, mb in sorted(kinds.items(), key=lambda x: -x[1]):
    us = sorted(((u, v) for (u, kk), v in cell.items() if kk == k and v >= 0.005), key=lambda x: -x[1])
    print(f'| {k} | {mb:.2f} | {100 * mb / whole:.1f}% | ' + "; ".join(f"{u} {v:.2f}" for u, v in us) + " |")
print(f"\nTHE {top} LARGEST, worst first\n")
print("| MB | unit | kind | picture | size | smaller copies | drawn on this frame |\n|---:|---|---|---|---|---:|---|")
for r in sorted(rows, key=lambda x: -x["mb"])[:top]:
    print(f'| {r["mb"]:.2f} | {r["unit"]} | {r["kind"]} | {r["what"]} | {r["size"]} | {r["levels"] - 1} | {"yes" if r["drawn"] else "NO"} |')
nd = [r for r in rows if not r["drawn"] and r["mb"] >= 0.005]
print(f'\nNOT DRAWN on this frame but held by the card: {sum(r["mb"] for r in nd):.2f} MB in {len(nd)}: ' + "; ".join(f'{r["mb"]:.2f} {r["unit"]} {r["what"]} {r["size"]}' for r in sorted(nd, key=lambda x: -x["mb"])))
same = defaultdict(list)
for r in rows:
    if r["what"] and r["mb"] >= 0.3 and r["kind"] not in ("renderbuffer",): same[(r["what"], r["size"], r["kind"])].append(r)
twice = [(k, v) for k, v in same.items() if len(v) > 1]
print("\nONE NAME AND SIZE HELD MORE THAN ONCE (whether the bytes are the same is not read here): " + ("; ".join(f'{k[0]} {k[1]} x{len(v)} = {sum(r["mb"] for r in v):.2f} MB ({", ".join(sorted(set(r["where"].split("/")[1] if "/" in r["where"] else r["unit"] for r in v)))})' for k, v in sorted(twice, key=lambda x: -sum(r["mb"] for r in x[1]))) or "none"))

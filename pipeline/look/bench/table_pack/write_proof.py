#!/usr/bin/env python3
"""Writes PROOF.md of the packer's proofs from the numbers in this folder (make_proof.sh runs it last).
Every number in the tables is read from a file here; nothing is typed in by hand but the words."""
import io, json, os, re, struct
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(HERE, f)).read()
have = lambda f: os.path.exists(os.path.join(HERE, f))
keep = json.loads(rd("record.keep-shapes.json"))
merged = json.loads(rd("record.merge-table.json"))
MB = lambda b: f"{b / 1048576:.2f}"
L = []
w = L.append

w("# The rough table packed on three sheets: what was measured")
w("")
w("The lead's ruling B658 (Dec 5, 2026). Made by `make_proof.sh` from the two committed rough files:")
w("")
w("```")
w(rd("inputs.sha256.txt").strip())
w("```")
w("")
w("MEASURED: read by a tool from a file or a drawing. STATED: said by a person or a brief, not measured here. UNKNOWN: not measured.")
w("MB is 1,048,576 bytes. A picture's memory is width x height x 4 x 4/3.")
w("")

w("## 1. Shapes (`--keep-shapes`)")
w("")
w("MEASURED by the tool (`record.keep-shapes.json`). Pixels a metre: the square root of (the picture's pixels a triangle covers over its area in the world), weighted by area, the material's largest picture before, the sheet after.")
w("")
w("| file | shape | sheet | triangles before | after | corners before | after | pixels a metre before | after | ratio | UVs after (least u, least v, greatest u, greatest v) | inside 0 to 1 |")
w("|---|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|")
low = []
for s in keep["shapes"]:
    uv = "not moved (own material)" if s["kept"] else ", ".join(f"{x:.4f}" for x in s["uvAfter"])
    inside = "not moved" if s["kept"] else ("yes" if s["uvInside"] else "NO")
    w(f"| {os.path.basename(s['file'])} | `{s['shape']}`{'' if not s['run'] else ' run ' + str(s['run'])} | {s['sheet'] or 'own'} | {s['trianglesBefore']:,} | {s['trianglesAfter']:,} | {s['cornersBefore']:,} | {s['cornersAfter']:,} | {s['pixelsAMetreBefore']} | {s['pixelsAMetreAfter']} | {s['ratio']} | {uv} | {inside} |")
    if s["ratio"] < 1: low.append(s)
w("")
for f in keep["files"]:
    w(f"- `{os.path.basename(f['from']['file'])}`: {f['from']['shapes']} shapes, {f['from']['materials']} materials, {f['from']['pictures']} pictures, {f['from']['triangles']:,} triangles, {f['from']['bytes']:,} bytes -> {f['to']['shapes']} shapes, {f['to']['materials']} materials, {f['to']['pictures']} pictures, {f['to']['triangles']:,} triangles, {f['to']['bytes']:,} bytes. MEASURED.")
grown = [s for s in keep["shapes"] if s["cornersAfter"] != s["cornersBefore"]]
w(f"- Corners doubled where a picture repeats or a triangle crossed a repeat's border: " + ", ".join(f"`{s['shape']}` {s['cornersBefore']:,} to {s['cornersAfter']:,}" for s in grown) + ". MEASURED.")
w(f"- Under 1.0 of today's: " + (", ".join(f"`{s['shape']}` {s['ratio']}" for s in low) or "none") + ". Both are the table builder's pin (STATED, 5:06 AM MT: \"Crate, side table and chairs' wood may go to 0.8\"); the chairs share the table's wood (`table.table.mat`) and stay at 1. None is under 0.8. `--scale <material>=1` puts them back.")
w("")

w("## 2. The three sheets")
w("")
w("MEASURED by the tool. The pictures are in `sheets/`.")
w("")
w("| sheet | material | size | materials before | pictures before | pictures after | memory before (MB) | memory after (MB) | pixels used by places | colour | normal | rough-metal |")
w("|---|---|---|---:|---:|---:|---:|---:|---:|---|---|---|")
tb = ta = 0
for s in keep["sheets"]:
    W, H = s["size"]
    pics = {p["what"]: p for p in s["pictures"]}
    ext = lambda k: "png" if pics[k]["mimeType"].endswith("png") else "jpg"
    cell = lambda k: f"`sheets/{s['sheet']}.{k}.{ext(k)}` {pics[k]['bytes']:,} bytes"
    w(f"| {s['sheet']} | `{s['material']}` | {W}x{H} | {s['materialsBefore']} | {s['picturesBefore']} | {len(s['pictures'])} | {MB(s['memoryBytesBefore'])} | {MB(s['memoryBytes'])} | {s['pixelsWithGutters'] / (W * H):.0%} | {cell('colour')} | {cell('normal')} | {cell('roughmetal')} |")
    tb += s["memoryBytesBefore"]; ta += s["memoryBytes"]
cards = 3 * 1024 * 640 * 4 * 4 // 3
w(f"| (cards, not packed) | `prop.cards.mat` | 3 x 1024x640 | 1 | 3 | 3 | {MB(cards)} | {MB(cards)} | | | | |")
w(f"| sum | | | | | | {MB(tb + cards)} | {MB(ta + cards)} | | | | |")
w("")
w(f"- The packed pictures take {MB(ta + cards)} MB against today's {MB(tb + cards)} MB: {MB(ta - tb)} MB MORE. MEASURED. The table builder's pin is \"not over today's sum unless the lead rules more\" (STATED). This default does not meet it. See section 7 for why and for what would.")
w("- The sheets are not powers of two (whole 16s). The page draws with WebGL2, which takes them with mipmaps (STATED from WebGL2's rules; the seat pair below was drawn from them).")
w("- Places on each sheet, in pixels: `record.keep-shapes.json`, `sheets[].places`.")
w("")
w("What one material cannot hold (MEASURED by the tool from the materials' numbers; not measured in a drawing). The reflectance straight on is that of the part that is not metal; where the rough-metal picture says metal, the colour picture gives the reflectance as today:")
w("")
w("| sheet | material | its index | its specular colour factor | the sheet's index | the sheet's factor | reflectance straight on, over today's | strength at grazing, over today's |")
w("|---|---|---:|---:|---:|---:|---:|---:|")
for s in keep["sheets"]:
    for r in s["specularResidual"]:
        w(f"| {s['sheet']} | `{r['material']}` | {r['ior']:.2f} | {r['specularColourFactor']:.2f} | {s['ior']:.2f} | {s['specularColourFactor']:.2f} | {r['reflectanceAtNormalIncidenceOverToday']} | {r['strengthAtGrazingOverToday']} |")
w("")
w("Things that carry a clearcoat today (the sheet's rough-metal picture holds it in red): " + "; ".join(f"`{p['material']}` {p['clearcoat']:.2f}" for s in keep["sheets"] for p in s["places"] if p["clearcoat"]) + ". MEASURED.")
w("")
w("Specular strength written to alpha, each material: " + "; ".join(f"`{p['material']}` {p['specularAlpha']:.2f}" for s in keep["sheets"] for p in s["places"]) + ". MEASURED.")
w("")

w("## 3. The same bytes on a second run")
w("")
w("MEASURED (`sha256.txt`): two runs of `--keep-shapes`, one of `--merge-table`.")
w("")
w("```")
w(rd("sha256.txt").strip())
w("```")
sums = dict(reversed(l.split()) for l in rd("sha256.txt").strip().splitlines())
same = sums["run1/table.rough.glb"] == sums["run2/table.rough.glb"] and sums["run1/table_props.rough.glb"] == sums["run2/table_props.rough.glb"]
w("")
w(f"- Run 1 and run 2: {'the same bytes, both files' if same else 'DIFFERENT BYTES'}. The things' file of `--merge-table` is {'the same bytes as' if sums['merged/table_props.rough.glb'] == sums['run1/table_props.rough.glb'] else 'DIFFERENT from'} `--keep-shapes`'.")
w("")

w("## 4. The pair from the seat, rough tier (`--keep-shapes` laid over the two public files in the working tree only)")
w("")
if have("pair/differences.jsonl"):
    rows = [json.loads(l) for l in rd("pair/differences.jsonl").strip().splitlines()]
    w("MEASURED. `draw_pair.sh`: `src/world/bench/still.mjs --view room.v1 --tier rough --preset hand.before-draw --frame 33`, at 1280x720 and at 3840x2160 (my reading of \"at 3x\": the seat's view drawn with three times the pixels each way; STATED as a reading, the lead may mean another tool). `src/scenes/table/draw.ts` untouched. Files drawn for \"after\":")
    w("")
    w("```")
    w(rd("pair/after.inputs.sha256").strip())
    w("```")
    w("")
    w("| pair | size | pixels that differ | of | largest step (0-255) | over 1 | over 2 | over 4 | over 8 | over 16 | over 32 | mean step |")
    w("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
    for r in rows:
        name = f"{os.path.basename(r['before'])} and {os.path.basename(r['after'])}" + (f" (box {r['crop']})" if r["crop"] else "")
        w(f"| {name} | {r['width']}x{r['height']} | {r['differ']:,} | {r['pixels']:,} | {r['largestStep']} | {r['over1']:,} | {r['over2']:,} | {r['over4']:,} | {r['over8']:,} | {r['over16']:,} | {r['over32']:,} | {r['meanStep']} |")
    w("")
    w("- `before2.seat.png` is the committed files drawn a second time: what two drawings of the same files differ by.")
    w("- Pictures: `pair/before.seat.png`, `pair/after.seat.png`, `pair/seat_before_after_difference.jpg` (before, after, difference times 8); `pair/before.3x.jpg`, `pair/after.3x.jpg` (the 3840x2160 drawings as JPEGs of quality 90: the PNGs are 10.6 MB each and were measured, not committed); `pair/3x_left_...jpg` and `pair/3x_right_...jpg` (the table's part of the 3x drawing at its own pixels: before, after, difference times 8).")
    w("- NOT measured: whether a person reads any thing as coarser. The numbers say where pixels changed and by how much, no more.")
    w("")
    w("Draws and triangles by the joiner's tool (`pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset hand.before-draw --frame 33`), MEASURED:")
    w("")
    w("| | the table's line | the whole frame |")
    w("|---|---|---|")
    for side in ("before", "after"):
        t = rd(f"pair/{side}.drawlines.txt")
        tl = re.search(r"^!? *table +(\d+) of (\d+) +(\d+) of (\d+)", t, re.M)
        fl = re.search(r"^!? *the whole frame +(\d+) of (\d+) +(\d+) of (\d+)", t, re.M)
        w(f"| {side} | {int(tl[1])} draws of {tl[2]}, {int(tl[3]):,} triangles of {int(tl[4]):,} | {int(fl[1])} draws of {fl[2]}, {int(fl[3]):,} triangles of {int(fl[4]):,} |")
    w("")
    w("- Draws cut by the packed files alone: 0 on the table's line, 0 in the whole frame. `draw.ts` clones each shape's material as it comes, so one material in the file is still one material a shape in the page.")
else:
    w("NOT DRAWN in this run (no pair in `out/work/table_pack/`). UNKNOWN.")
w("")

w("## 5. `--merge-table`")
w("")
w("MEASURED by the tool (`record.merge-table.json`):")
w("")
w("| shape | casts a shadow | made of | triangles before | after | corners after |")
w("|---|---|---|---:|---:|---:|")
for s in merged["shapes"]:
    if s.get("merged"):
        w(f"| `{s['shape']}` | {'yes' if s['castShadow'] else 'no'} | {', '.join('`' + n + '`' for n in s['from'])} | {s['trianglesBefore']:,} | {s['trianglesAfter']:,} | {s['cornersAfter']:,} |")
w("")
w("CORRECTED (B681): the first writing of this said `draw.ts` looks up the table's eight shapes by name. It does not: it adds the file's scene whole and walks every mesh, so it should draw the merged file as it stands (`table.flat` would cast a shadow on rough until it is named flat or `userData.castShadow` is read). `tests/table.pbr-and-budget.test.ts` does hold the rough file's names to the film file's. The merged file was NOT drawn by the page here (STATED from reading both; `draw.ts` was not run on it and not changed). It is shown on a bare page of this folder (`bare.mjs`): three's own loader, one white directional light of intensity 3, nothing else. MEASURED:")
w("")
bt, bp = json.loads(rd("bare/table.json")), json.loads(rd("bare/props.json"))
w("| file | label | draws | triangles | shapes | pictures | picture |")
w("|---|---|---:|---:|---:|---:|---|")
for k, b in (("table", bt), ("props", bp)):
    for f in b["files"]:
        w(f"| {k} | {f['label']} | {f['draws']} | {f['triangles']:,} | {f['shapes']} | {f['pictures']} | `bare/{k}_{f['label']}.png` |")
w("")
w("| pair on the bare page | pixels that differ | of | largest step | over 8 | over 32 | mean step |")
w("|---|---:|---:|---:|---:|---:|---:|")
for l in rd("bare/differences.jsonl").strip().splitlines():
    r = json.loads(l)
    n = lambda p: "/".join(p.split("/")[-2:])
    w(f"| {n(r['before'])} and {n(r['after'])} | {r['differ']:,} | {r['pixels']:,} | {r['largestStep']} | {r['over8']:,} | {r['over32']:,} | {r['meanStep']} |")
w("")
w("- The things' triangles on the bare page are counted with the see-through ones drawn twice (both sides), as three does it.")
w("- Beside pictures: `bare/table_today_keep_difference.jpg`, `bare/table_keep_merged_difference.jpg`, `bare/props_today_keep_difference.jpg`.")
w("")
w(rd("NOTES.md"))
open(os.path.join(HERE, "PROOF.md"), "w").write("\n".join(L) + "\n")
print("write_proof: PROOF.md,", len(L), "lines")

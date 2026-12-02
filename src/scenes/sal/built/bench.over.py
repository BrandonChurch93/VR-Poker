"""The strips of a line started in the middle of an action (set `over` of bench.shots.mjs), one sheet a row.

  python3 src/scenes/sal/built/bench.over.py <folder of bench.shots.mjs --only over> <out folder> [first sheet number]

Reads <folder>/shots.json and the pictures of its set `over` (from the player's eye). For each performance it
writes one JPEG, at most 1568 px wide, four pictures across, each with its step, the line's frame, jawOpen, the
node that holds the cigar, and two counts from the reading picture (ids): the cigar's pixels seen and the head's
skin's pixels seen. It writes over.json with the same numbers. Nothing here says how a picture looks.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
first = int(sys.argv[3]) if len(sys.argv) > 3 else 1
os.makedirs(out, exist_ok=True)
job = json.load(open(os.path.join(src, "shots.json")))
font = ImageFont.load_default()
rows = {}
for s in job["sets"]["over"]:
    rows.setdefault(s["asked"]["name"], []).append(s)


def seen(s, meshes):
    ids = np.asarray(Image.open(os.path.join(src, s["ids"]["picture"])).convert("RGB")).astype(int)
    n = 0
    for l in s["ids"]["legend"]:
        if l["mesh"] in meshes:
            n += int((np.abs(ids - np.array(l["rgb"])).sum(axis=2) == 0).sum())
    return n


record = {"folder": src, "files": job.get("files"), "note": job.get("note"), "line": job["over"]["line"], "sheets": []}
for k, (name, shots) in enumerate(rows.items()):
    across, cell, text_h, top = 4, 390, 44, 34
    down = (len(shots) + across - 1) // across
    sheet = Image.new("RGB", (across * cell + 8, top + down * (cell + text_h)), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    d.text((6, 4), f"Sheet {first + k}. Built Sal from the player's eye, {job.get('note', '')}. Row {name}; the line {job['over']['line']} started at step {shots[0]['asked']['step']}.", fill=(0, 0, 0), font=font)
    d.text((6, 18), "Under each picture: the row's step, the line's frame, jawOpen, the node the cigar is under, the cigar's pixels seen, the head's skin's pixels seen (of 390 x 390).", fill=(0, 0, 0), font=font)
    cells = []
    for i, s in enumerate(shots):
        n = s["numbers"]
        im = Image.open(os.path.join(src, s["picture"])).convert("RGB")
        cigar = seen(s, ("cigar_1", "cigar_2", "cigar_3"))
        head = seen(s, ("head",))
        x, y = 4 + (i % across) * cell, top + (i // across) * (cell + text_h)
        sheet.paste(im.resize((cell, cell), Image.LANCZOS) if im.size != (cell, cell) else im, (x, y))
        d.text((x + 4, y + cell + 4), f"step {n['step']}  line frame {n['line']['frame']} ({n['line']['state']})  jawOpen {n['jawOpen']:.3f}", fill=(0, 0, 0), font=font)
        d.text((x + 4, y + cell + 20), f"cigar under {s['cigarNode']['under']}  cigar px {cigar}  head skin px {head}", fill=(0, 0, 0), font=font)
        cells.append({"step": n["step"], "lineFrame": n["line"]["frame"], "jawOpen": round(n["jawOpen"], 3), "cigarUnder": s["cigarNode"]["under"], "cigarPixels": cigar, "headSkinPixels": head, "size": n["size"]})
    path = os.path.join(out, f"sheet{first + k}.jpg")
    sheet.save(path, quality=90)
    record["sheets"].append({"sheet": first + k, "file": path, "size": list(sheet.size), "performance": name, "pictures": cells})
    print(f"bench.over: {path} {sheet.size[0]} x {sheet.size[1]}")
    for c in cells:
        print("  ", c)
json.dump(record, open(os.path.join(out, "over.json"), "w"), indent=1)

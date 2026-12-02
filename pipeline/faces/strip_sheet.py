#!/usr/bin/env python3
"""Lay the stills of a job of pipeline/faces/strip.ts on one sheet, for a reviewer who is told nothing.

  python3 pipeline/faces/strip_sheet.py <job.json> [<job.json> ...] [--beside out/work/look/ref/F1.png] [--name sheet1] [--out <folder>] [--cols 6] [--by view]

It writes <out>/<name>.png (full size), <out>/<name>.jpg (at most 1568 pixels wide) and, apart,
<out>/<name>.key.md: for each picture only its letter and what it is. On the sheet a still carries its letter,
and its seconds when it has them; nothing on the sheet says what a face is meant to be. Two stills a row,
in the order of the job (time order for a row of the script). With more than one job, each job is a block
and its letters get the block's number in front (1a, 1b, 2a ...). `--beside` lays a COPY of a picture under
the stills at the sheet's width (give a copy under out/work/, never a file of references/approved/).
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

args = [a for a in sys.argv[1:] if not a.startswith("--")]
flags = {}
argv = sys.argv[1:]
jobs = []
i = 0
while i < len(argv):
    if argv[i].startswith("--"):
        flags[argv[i][2:]] = argv[i + 1]
        i += 2
    else:
        jobs.append(argv[i])
        i += 1
if any("references/approved" in os.path.abspath(v) for v in flags.values()):
    raise SystemExit("FAIL: give a copy under out/work/, never a file of references/approved/")
J = [json.load(open(j)) for j in jobs]
out = flags.get("out", os.path.dirname(jobs[0]))
name = flags.get("name", J[0]["name"] + ".sheet")
W, H = J[0]["size"]
# --cols 6: so many pictures in a line (2 when left out). --by view: a job's stills are laid one view after the
# other (all of the player's eye, then all of the front), so with --cols equal to the stills of a job each line is
# one view of one job and the same moment stands in the same column of every block.
COLS, PAD, LABEL = int(flags.get("cols", 2)), 0, 56
BY_VIEW = flags.get("by") == "view"
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 34)
except OSError:
    font = ImageFont.load_default()
cells, key = [], []
for n, job in enumerate(J):
    pre = str(n + 1) if len(J) > 1 else ""
    for s, v in ([(s, v) for v in job["views"] for s in job["stills"]] if BY_VIEW else [(s, v) for s in job["stills"] for v in job["views"]]):
        if True:
            label = pre + s["letter"] + (f" ({v})" if len(job["views"]) > 1 else "") + (f"   {s['seconds']:.3f} s" if s.get("seconds") is not None else "")
            cells.append((os.path.join(job["folder"], f"{s['letter']}_{v}.png"), label))
            key.append(f"- {pre}{s['letter']}{' (' + v + ')' if len(job['views']) > 1 else ''}: {job['title']}; {s['what']}" + (f", {s['seconds']} s" if s.get("seconds") is not None else "") + (", the cigar out" if s.get("cigar") == "out" else "") + f"; view {v}")
rows = (len(cells) + COLS - 1) // COLS
beside = Image.open(flags["beside"]).convert("RGB") if "beside" in flags else None
full = COLS * W
bw = min(full, 2 * W)
bh = round(beside.height * bw / beside.width) if beside else 0
sheet = Image.new("RGB", (full, rows * (H + LABEL) + (bh + LABEL if beside else 0)), (255, 255, 255))
d = ImageDraw.Draw(sheet)
for k, (file, label) in enumerate(cells):
    x, y = (k % COLS) * W, (k // COLS) * (H + LABEL)
    sheet.paste(Image.open(file).convert("RGB"), (x, y))
    d.text((x + 12, y + H + 8), label, fill=(0, 0, 0), font=font)
if beside:
    y = rows * (H + LABEL)
    d.text((12, y + 8), "R", fill=(0, 0, 0), font=font)
    sheet.paste(beside.resize((bw, bh), Image.LANCZOS), (0, y + LABEL))
    key.append(f"- R: a copy of {flags['beside']}")
os.makedirs(out, exist_ok=True)
sheet.save(os.path.join(out, name + ".png"))
small = sheet if sheet.width <= 1568 else sheet.resize((1568, round(sheet.height * 1568 / sheet.width)), Image.LANCZOS)
small.save(os.path.join(out, name + ".jpg"), quality=90)
open(os.path.join(out, name + ".key.md"), "w").write(f"Key of {name} (kept apart from the sheet). Head: {J[0]['head']}.\n\n" + "\n".join(key) + "\n")
print(f"{name}: {len(cells)} stills, {sheet.width} x {sheet.height}; jpg {small.width} x {small.height}")

#!/usr/bin/env python3
"""LAYS OUT THE BENCH'S STILLS OF THE BUILT SAL AND COUNTS CHANGED PIXELS (after bench.shots.mjs).

  python3 src/scenes/sal/built/bench.sheets.py out/work/sal_bench [--p1 out/work/sal_bench/P1.copy.png]

Reads <folder>/shots.json and the pictures it names. Writes, into <folder>/send/, sheets at most 1568
pixels wide and KEY.md: one line a picture with what was asked and what was measured. The approved
picture P1 is read from a COPY under out/work/ (never from references/approved/).
A count of changed pixels says how many pixels differ between two pictures; it says nothing about how
either looks. Needs Python 3 with Pillow.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw

folder = sys.argv[1]
p1 = sys.argv[sys.argv.index("--p1") + 1] if "--p1" in sys.argv else os.path.join(folder, "P1.copy.png")
if "references/approved" in os.path.abspath(p1).replace("\\", "/"):
    sys.exit("bench.sheets: P1 must be a copy under out/work/, never the file in references/approved/")
job = json.load(open(os.path.join(folder, "shots.json")))
send = os.path.join(folder, "send")
os.makedirs(send, exist_ok=True)
MAX = 1568
STRIP = 34
key = []

def changed(a, b, over):
    """Pixels where any of red, green, blue differs by more than `over` (of 255)."""
    d = ImageChops.difference(a.convert("RGB"), b.convert("RGB"))
    r, g, bl = d.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v > over else 0)
    return m.histogram()[255]

def sheet(name, cells, across):
    """cells: (picture, words). All of one size."""
    w, h = cells[0][0].size
    cw = min(w, MAX // across)
    ch = round(h * cw / w)
    rows = (len(cells) + across - 1) // across
    out = Image.new("RGB", (cw * across, rows * (ch + STRIP)), (32, 35, 38))
    draw = ImageDraw.Draw(out)
    for i, (im, words) in enumerate(cells):
        x, y = (i % across) * cw, (i // across) * (ch + STRIP)
        out.paste(im.convert("RGB").resize((cw, ch), Image.LANCZOS), (x, y))
        for j, line in enumerate(words[:2]):
            draw.text((x + 6, y + ch + 3 + j * 14), line, fill=(235, 235, 235))
    path = os.path.join(send, name)
    out.save(path, quality=92)
    return path, out.size

def fix(v, n=1):
    return "none" if v is None else ", ".join(f"{x:.{n}f}" for x in v)

note = job.get("note", "")
key.append("# Key to the bench's stills of the built Sal")
key.append("")
key.append(f"Made by src/scenes/sal/built/bench.shots.mjs and bench.sheets.py. Files: {job['files']} ({note}). The page: {job.get('ready', '')}.")
key.append(f"The camera stands at the player's eye, {fix(job['eye'], 3)} (metres, the room's axes). \"head\": aimed at the point between his eyes; \"body\": aimed at the bone chest. The man alone: no table, no room, no other man; the world's live lights with the lamp at rest; the files' own materials.")
key.append("Every number below is MEASURED by the page or counted on the pictures. Nothing here says how a picture looks. \"changed pixels\" = pixels of the full-size picture where red, green or blue differs by more than 8 of 255 from the picture named.")
key.append(f"Error lines the page wrote: {len(job.get('pageErrors', []))}{(' (' + '; '.join(job['pageErrors'][:2]) + ')') if job.get('pageErrors') else ''}.")
key.append("")

if "d179" in job["sets"]:
    shots = job["sets"]["d179"]
    ims = [Image.open(os.path.join(folder, s["picture"])) for s in shots]
    rest = None
    rest_path = os.path.join(folder, "d179rest", "rest.head.png")
    if os.path.exists(rest_path):
        rest = Image.open(rest_path)
    key.append("## The row D1.79 at ten frames of its baked face file, smooth (the frame itself), head view")
    key.append("")
    key.append("| Sheet | Frame asked | Frame the player showed | jawOpen | Cigar tip on the picture (px, of the full-size picture) | Cigar tip in the room (m) | Changed pixels against the frame before | Changed pixels against his rest face |")
    key.append("| --- | --- | --- | --- | --- | --- | --- | --- |")
    cells = []
    for i, (s, im) in enumerate(zip(shots, ims)):
        n = s["numbers"]
        before = changed(im, ims[i - 1], 8) if i else None
        against = changed(im, rest, 8) if rest is not None and rest.size == im.size else None
        cells.append((im, [f"D1.79 frame {s['asked']['frame']} (shown {n['line']['frame']}, {n['line']['state']})", f"jawOpen {n['jawOpen']:.3f}  cigar tip px {fix(n['cigarTipPx'])}"]))
        sheet_name = f"D1.79.sheet{i // 2 + 1}.jpg"
        key.append(f"| {sheet_name} | {s['asked']['frame']} | {n['line']['frame']} ({n['line']['state']}) | {n['jawOpen']:.3f} | {fix(n['cigarTipPx'])} | {fix(n['cigarTipM'], 4)} | {'' if before is None else before} | {'' if against is None else against} |")
    for k in range(0, len(cells), 2):
        path, size = sheet(f"D1.79.sheet{k // 2 + 1}.jpg", cells[k:k + 2], 2)
        print(path, size)
    w, h = ims[0].size
    key.append("")
    key.append(f"Each full-size picture is {w} x {h} pixels ({w * h} pixels); on a sheet each is {min(w, MAX // 2)} pixels wide. Head view: {shots[0]['asked']['degrees']} degrees high.")
    key.append("")

if "rest" in job["sets"]:
    s = job["sets"]["rest"][0]
    im = Image.open(os.path.join(folder, s["picture"])).convert("RGB")
    p = Image.open(p1).convert("RGB")
    h = 697
    a = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    b = p.resize((min(MAX - a.width, round(p.width * h / p.height)), h), Image.LANCZOS)
    if b.width < round(p.width * h / p.height):
        h2 = round(p.height * b.width / p.width)
        b = p.resize((b.width, h2), Image.LANCZOS)
    out = Image.new("RGB", (a.width + b.width, max(a.height, b.height) + STRIP), (32, 35, 38))
    out.paste(a, (0, 0))
    out.paste(b, (a.width, 0))
    d = ImageDraw.Draw(out)
    d.text((6, out.height - STRIP + 3), "built Sal, rest pose (no line, home pose), player's eye", fill=(235, 235, 235))
    d.text((a.width + 6, out.height - STRIP + 3), "a COPY of the approved picture P1 (R4 P1, 2400 x 1792), scaled", fill=(235, 235, 235))
    path = os.path.join(send, "rest.beside.P1.jpg")
    out.save(path, quality=92)
    print(path, out.size)
    n = s["numbers"]
    key.append("## His rest pose from the player's eye, beside a copy of P1")
    key.append("")
    key.append(f"rest.beside.P1.jpg: left, the built Sal at rest ({n['performance']} step {n['step']}, {n['as']}; no line; body view, {s['asked']['degrees']} degrees high; full size {im.width} x {im.height}); right, the copy of P1 ({p.width} x {p.height}) scaled. Cigar: {n['cigar']}; its tip on the full-size picture at {fix(n['cigarTipPx'])} px, in the room at {fix(n['cigarTipM'], 4)} m; the point between his eyes at {fix(n['eyesPx'])} px. The two pictures are not drawn through the same camera: no pixel count is made between them.")
    key.append("")

if "hands" in job["sets"]:
    shots = job["sets"]["hands"]
    ims = [Image.open(os.path.join(folder, s["picture"])) for s in shots]
    key.append("## Three performances that use his hands, each at its first, middle and last step (body view)")
    key.append("")
    key.append("| Performance | Step | Of | Cigar | Cigar tip on the picture (px) | Cigar tip in the room (m) | Changed pixels against the step before in this row |")
    key.append("| --- | --- | --- | --- | --- | --- | --- |")
    cells = []
    for i, (s, im) in enumerate(zip(shots, ims)):
        n, a = s["numbers"], s["asked"]
        before = changed(im, ims[i - 1], 8) if i % 3 else None
        cells.append((im, [f"{a['name'].replace('sal.action.', '')} step {a['step']} ({a['word']} of {a['steps']})", f"cigar {n['cigar']}  tip px {fix(n['cigarTipPx'])}"]))
        key.append(f"| `{a['name']}` | {a['step']} ({a['word']}) | {a['steps']} | {n['cigar']} | {fix(n['cigarTipPx'])} | {fix(n['cigarTipM'], 4)} | {'' if before is None else before} |")
    path, size = sheet("hands.sheet.jpg", cells, 3)
    print(path, size)
    w, h = ims[0].size
    key.append("")
    key.append(f"hands.sheet.jpg: one row a performance; first, middle, last. Each full-size picture is {w} x {h} pixels ({w * h} pixels).")
    key.append("")

open(os.path.join(send, "KEY.md"), "w").write("\n".join(key) + "\n")
print(os.path.join(send, "KEY.md"))

#!/usr/bin/env python3
"""Large stills of the mouth on named frames of a row, on one head or two, with counts of what shows.

  python3 pipeline/faces/mouth_sheet.py render --row D1.79 --frames 49,52,63 --head <name>=<film.glb> [--head ...]
          [--ride on|off|both] [--out out/work/faces/mouth] [--px 8] [--width 760] [--height 400] [--drop 12]
  python3 pipeline/faces/mouth_sheet.py sheets --out out/work/faces/mouth --ride on --older <name> --newer <name>

`render` reads the shipped file of the row (`public/faces/<row>.json`, the letters' way), and has
Blender draw each frame on each head (`mouth_stills.py`): a lit still and, for every pixel, which
part of the head is in front. It then counts on the drawn frames and writes `numbers.json`.
THE CIGAR: `--ride on` (what is done when nothing is asked) moves the cigar by the head file's own
ride, as the face player moves it in the game. `--ride off` leaves it at rest, which the game never
draws; every review pair before Dec 2, 2026, 8:20 AM MT was drawn that way (README.md).
`measure` counts on the drawn frames again and prints the table. For the numbers of the groove under
the lip to be read from the mouth's middle, draw with `--drop 14`.
`sheets` lays the stills of two heads out, one over the other, twice (the rows swapped), with
neutral file names and a key. It counts; it never says how a mouth looks. Stills only: nobody
watched the motion.
"""
import argparse, base64, json, os, subprocess, sys
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def curves_of(row):
    f = json.load(open(os.path.join(ROOT, "public/faces", row + ".json")))
    out = {}
    for name, v in f["curves"].items():
        if isinstance(v, str):
            out[name] = [b / 255 for b in base64.b64decode(v)]
        else:
            out[name] = [v / 255] * f["frames"]
    return f, out


def word_at(f, frame):
    for a, b, w in f["words"]:
        if a <= frame <= b:
            return w
    return ""


def render(args):
    f, curves = curves_of(args.row)
    frames = [int(x) for x in args.frames.split(",")]
    rides = {"both": [True, False], "on": [True], "off": [False]}[args.ride]
    for head in args.head:
        name, glb = head.split("=", 1)
        for ride in rides:
            d = os.path.join(ROOT, args.out, name, "ride" if ride else "rest")
            os.makedirs(d, exist_ok=True)
            job = {"glb": os.path.abspath(glb), "ride": ride, "pxPerMm": args.px, "width": args.width, "height": args.height, "dropM": args.drop / 1000,
                   "samples": args.samples, "report": os.path.join(d, "report.json"),
                   "stills": [{"file": os.path.join(d, f"f{fr:03d}"), "frame": fr, "shapes": {n: c[fr] for n, c in curves.items() if c[fr] != 0}} for fr in frames]}
            json.dump(job, open(os.path.join(d, "job.json"), "w"))
            subprocess.run([os.path.join(ROOT, ".tools/blender/blender"), "-b", "--python", os.path.join(ROOT, "pipeline/faces/mouth_stills.py"), "--", os.path.join(d, "job.json")],
                           check=True, stdout=subprocess.DEVNULL)
            print("drawn:", name, "cigar rides" if ride else "cigar at rest", len(frames), "frames ->", os.path.relpath(d, ROOT))



INSIDE = (1, 2, 3, 4, 5)          # the head file's parts that are not skin: teeth, tongue, gums, the dark inside
NAMES = {1: "upperTeeth", 2: "lowerTeeth", 3: "tongue", 4: "gums", 5: "darkInside"}


def fill(depth_line):
    """How far each place of a line lies BEHIND both a nearer place before it and a nearer place after it (metres)."""
    d = depth_line.copy()
    ok = ~np.isnan(d)
    if ok.sum() < 3:
        return np.zeros_like(d)
    big = np.where(ok, d, np.inf)
    before = np.minimum.accumulate(big)
    after = np.minimum.accumulate(big[::-1])[::-1]
    out = np.where(ok, d - np.maximum(before, after), 0.0)
    return np.maximum(out, 0.0)


def measure_one(d, frame, px):
    from PIL import Image
    z = np.load(os.path.join(d, f"f{frame:03d}.npz"))
    part, depth = z["part"], z["depth"].astype(np.float64)
    lit = np.asarray(Image.open(os.path.join(d, f"f{frame:03d}.png")).convert("RGB"), dtype=np.float64) / 255
    lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
    H, W = part.shape
    mm2 = 1 / (px * px)
    inside = np.isin(part, INSIDE)
    cig = part == 200
    out = {"frame": frame}
    out["insideShowsPx"] = int(inside.sum())
    out["insideByPartPx"] = {NAMES[k]: int((part == k).sum()) for k in INSIDE if (part == k).any()}
    # under and over the cigar: in each column the cigar covers, the inside of the mouth that shows below its lowest pixel and above its highest
    under = np.zeros_like(inside); over = np.zeros_like(inside)
    for c in np.where(cig.any(axis=0))[0]:
        rows = np.where(cig[:, c])[0]
        under[rows[-1] + 1:, c] = inside[rows[-1] + 1:, c]
        over[:rows[0], c] = inside[:rows[0], c]
    for name, m in (("underCigar", under), ("overCigar", over)):
        rr, cc = np.where(m)
        out[name] = {"px": int(m.sum()), "mm2": round(float(m.sum() * mm2), 1),
                     "byPartPx": {NAMES[k]: int((m & (part == k)).sum()) for k in INSIDE if (m & (part == k)).any()},
                     "darkPx": int((m & (lum < 0.15)).sum()), "palePx": int((m & (lum > 0.45)).sum()),
                     "boxMm": [round(float((cc.max() - cc.min() + 1) / px), 1), round(float((rr.max() - rr.min() + 1) / px), 1)] if m.any() else [0, 0]}
    # the mouth's width in the picture: twice the reach of the inside of the mouth on the side away from the cigar
    cols = np.where(inside.any(axis=0))[0]
    out["mouthHalfWidthAwayFromCigarPx"] = int(W // 2 - cols.min()) if len(cols) else 0
    # the skin under the lower lip, read in the columns the cigar does not cover: grooves and lumps, in millimetres
    skin = part == 0
    lowest_inside = np.where(inside.any(axis=0), H - 1 - np.argmax(inside[::-1], axis=0), -1)
    mid_row = int(round(H / 2 - 14 * px))            # the mouth's middle (the picture's middle lies 14 mm under it)
    groove = np.zeros((H, W)); clear = []
    for c in range(W):
        if cig[:, c].any():
            continue
        start = max(lowest_inside[c] + 1, mid_row)
        line = np.where(skin[start:, c], depth[start:, c], np.nan)
        groove[start:, c] = fill(line)
        clear.append(c)
    g = groove * 1000
    if clear:
        r, c = np.unravel_index(np.argmax(g), g.shape)
        wide = (g.max(axis=0) >= 1.5)
        deep_by_col = g.max(axis=0)
        step = int(round(px))                         # one millimetre of columns
        cl = np.array(clear)
        pairs = [(a, a + step) for a in cl if (a + step) in set(cl.tolist())]
        wall = max((abs(deep_by_col[b] - deep_by_col[a]) for a, b in pairs), default=0.0)
        out["grooveUnderLip"] = {"deepestMm": round(float(g.max()), 2), "atMmFromMiddle": [round(float((c - W / 2) / px), 1), round(float((r - mid_row) / px), 1)],
                                 "columnsAtLeast1_5mmDeepMm": round(float(wide.sum() / px), 1), "steepestSideMmPerMm": round(float(wall), 2),
                                 "pxAtLeast1_5mmDeep": int((g >= 1.5).sum())}
    # lumps on the lower lip: along each row under the mouth, how far a place of skin stands IN FRONT of both a farther place to its left and to its right
    lump = np.zeros((H, W))
    for r in range(mid_row, H):
        line = np.where(skin[r], -depth[r], np.nan)
        lump[r] = fill(line)
    l = lump * 1000
    r, c = np.unravel_index(np.argmax(l), l.shape)
    out["lumpUnderMouth"] = {"highestMm": round(float(l.max()), 2), "atMmFromMiddle": [round(float((c - W / 2) / px), 1), round(float((r - mid_row) / px), 1)], "pxAtLeast3mm": int((l >= 3).sum())}
    return out


def measure(args):
    out = {"note": "MEASURED on the drawn frames by pipeline/faces/mouth_sheet.py: counts of pixels and millimetres, one ray a pixel. No number says how a mouth looks.", "row": args.row, "heads": {}}
    for name in sorted(os.listdir(os.path.join(ROOT, args.out))):
        base = os.path.join(ROOT, args.out, name)
        if not os.path.isdir(base):
            continue
        for mode in ("ride", "rest"):
            d = os.path.join(base, mode)
            if not os.path.exists(os.path.join(d, "report.json")):
                continue
            rep = json.load(open(d + "/report.json"))
            rows = []
            for s in rep["stills"]:
                m = measure_one(d, s["frame"], rep["pxPerMm"])
                m["cigarMovedMm"] = [round(v * 1000, 1) for v in s["cigarMovedM"]]
                rows.append(m)
            out["heads"].setdefault(name, {})[mode] = {"glb": rep["glb"], "pxPerMm": rep["pxPerMm"], "frames": rows}
    json.dump(out, open(os.path.join(ROOT, args.out, "numbers.json"), "w"), indent=1)
    for name, modes in out["heads"].items():
        for mode, v in modes.items():
            print(f"\n{name}, cigar {'rides (as the player moves it)' if mode == 'ride' else 'left at rest (as sheet_frames.py draws it)'}")
            print("frame | inside of the mouth showing under the cigar: px (dark, pale) box mm | over the cigar: px | groove under the lip: deepest mm, width mm, steepest side | lump: mm, px at 3 mm | cigar moved mm | mouth half width px")
            for m in v["frames"]:
                u, o, g, l = m["underCigar"], m["overCigar"], m.get("grooveUnderLip", {}), m["lumpUnderMouth"]
                print(f"{m['frame']:5d} | {u['px']:6d} ({u['darkPx']}, {u['palePx']}) {u['boxMm']} | {o['px']:6d} | {g.get('deepestMm')}, {g.get('columnsAtLeast1_5mmDeepMm')}, {g.get('steepestSideMmPerMm')} | {l['highestMm']}, {l['pxAtLeast3mm']} | {m['cigarMovedMm']} | {m['mouthHalfWidthAwayFromCigarPx']}")


def sheets(args):
    from PIL import Image, ImageDraw, ImageFont
    font = next((ImageFont.truetype(f, 20) for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/lato/Lato-Medium.ttf"] if os.path.exists(f)), ImageFont.load_default())
    base = os.path.join(ROOT, args.out)
    mode = "ride" if args.ride == "on" else "rest"
    frames = [s["frame"] for s in json.load(open(os.path.join(base, args.older, mode, "report.json")))["stills"]]
    to = os.path.join(base, "sheets-" + mode)
    os.makedirs(to, exist_ok=True)
    names = args.names.split(",")
    key = {"note": "Which head is the upper picture (A) and which the lower (B) of every frame, in each file. Not for a reviewer.", "row": args.row, "frames": frames,
           "cigar": "moved by the head file's rideM, as the face player moves it" if mode == "ride" else "left where the head file has it at rest, as pipeline/faces/sheet_frames.py draws it",
           "older": args.older_says, "newer": args.newer_says, "files": {}}
    for label, (top, bottom) in zip(names, ((args.older, args.newer), (args.newer, args.older))):
        cells = []
        for fr in frames:
            a = Image.open(os.path.join(base, top, mode, f"f{fr:03d}.png")).convert("RGB")
            b = Image.open(os.path.join(base, bottom, mode, f"f{fr:03d}.png")).convert("RGB")
            w, h = a.size
            cell = Image.new("RGB", (w + 8, 2 * h + 34), "white")
            dr = ImageDraw.Draw(cell)
            dr.text((6, 3), f"frame {fr}     upper picture: A     lower picture: B", fill="black", font=font)
            cell.paste(a, (4, 28)); cell.paste(b, (4, 28 + h + 4))
            for tag, y in (("A", 28), ("B", 28 + h + 4)):
                dr.rectangle([4, y, 30, y + 26], fill="white"); dr.text((10, y + 2), tag, fill="black", font=font)
            cells.append(cell)
        cw, ch = cells[0].size

        def page(some, path):
            rows = (len(some) + 1) // 2
            im = Image.new("RGB", (2 * cw, rows * ch), "white")
            for i, c in enumerate(some):
                im.paste(c, ((i % 2) * cw, (i // 2) * ch))
            im.save(path, quality=90)
            return im.size
        files = {}
        files[f"{label}.jpg"] = page(cells, os.path.join(to, f"{label}.jpg"))
        per = args.per                                    # frames on one page: a page stays under 1568 pixels both ways
        for n in range(0, len(cells), per):
            files[f"{label}-{n // per + 1}.jpg"] = page(cells[n:n + per], os.path.join(to, f"{label}-{n // per + 1}.jpg"))
        key["files"][label] = {"A (upper picture)": "older" if top == args.older else "newer", "B (lower picture)": "older" if bottom == args.older else "newer", "sizes": files}
        print(label, files)
    json.dump(key, open(os.path.join(to, "key.json"), "w"), indent=1)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("render")
    r.add_argument("--row", default="D1.79"); r.add_argument("--frames", required=True); r.add_argument("--head", action="append", required=True)
    r.add_argument("--ride", default="on"); r.add_argument("--out", default="out/work/faces/mouth")
    r.add_argument("--px", type=float, default=8); r.add_argument("--width", type=int, default=760); r.add_argument("--height", type=int, default=400)
    r.add_argument("--drop", type=float, default=12); r.add_argument("--samples", type=int, default=16)
    m = sub.add_parser("measure"); m.add_argument("--row", default="D1.79"); m.add_argument("--out", default="out/work/faces/mouth")
    s = sub.add_parser("sheets"); s.add_argument("--row", default="D1.79"); s.add_argument("--out", default="out/work/faces/mouth"); s.add_argument("--ride", default="on")
    s.add_argument("--older", required=True); s.add_argument("--newer", required=True); s.add_argument("--names", default="sheet-K,sheet-R")
    s.add_argument("--per", type=int, default=2)
    s.add_argument("--older-says", dest="older_says", default=""); s.add_argument("--newer-says", dest="newer_says", default="")
    a = p.parse_args()
    {"render": render, "measure": measure, "sheets": sheets}[a.cmd](a)

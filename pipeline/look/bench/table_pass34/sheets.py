#!/usr/bin/env python3
"""The sheets of wayturn.mjs's pictures (the lead's B1066 (2c), Dec 5, 2026).

  python3 pipeline/look/bench/table_pass34/sheets.py NAME [NAME ...]

For each NAME: the pictures out/work/table_pass34/NAME_tick<T>_<tier>.png, in tick order, each cut to the
part where the man's cards go (CROP, the same for every picture), tiled six to a row with the tick under each,
and written as a JPEG of quality 90 to pipeline/look/bench/table_pass34/cards_way_<commit's first 8>_<tier>.jpg
with a .record.json beside it. The record's commit is the one the pictures' own records name (all the same,
with no +changes, or this stops). Nothing in a sheet says which commit is which or what differs.
"""
import glob
import hashlib
import json
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
WORK = os.path.join(ROOT, "out", "work", "table_pass34")
HERE = os.path.dirname(os.path.abspath(__file__))
# left, top, right, bottom of a 1280 x 720 picture: from the man's row to his left hand.
CROP = (600, 270, 1120, 560)
COLS = 6
PAD = 16
LABEL = 34
QUALITY = 90


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def sheet(name):
    files = sorted(glob.glob(os.path.join(WORK, f"{name}_tick*_*.png")), key=lambda f: int(re.search(r"_tick(\d+)_", f).group(1)))
    if not files:
        raise SystemExit(f"no pictures of {name} in {WORK}")
    records = [json.load(open(f + ".record.json")) for f in files]
    commits = {r["commit"] for r in records}
    tiers = {r["tier"] for r in records}
    if len(commits) != 1 or len(tiers) != 1 or "+" in next(iter(commits)):
        raise SystemExit(f"{name}: the pictures are not of one clean commit and tier: {sorted(commits)} {sorted(tiers)}")
    commit, tier = next(iter(commits)), next(iter(tiers))
    w, h = CROP[2] - CROP[0], CROP[3] - CROP[1]
    rows = (len(files) + COLS - 1) // COLS
    out = Image.new("RGB", (PAD + COLS * (w + PAD), PAD + rows * (h + LABEL + PAD)), (20, 17, 16))
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24)
    for i, (f, r) in enumerate(zip(files, records)):
        im = Image.open(f).convert("RGB")
        if im.size != (1280, 720):
            raise SystemExit(f"{f}: {im.size}, not 1280 x 720 (CROP is for the rough tier's picture)")
        x = PAD + (i % COLS) * (w + PAD)
        y = PAD + (i // COLS) * (h + LABEL + PAD)
        out.paste(im.crop(CROP), (x, y))
        draw.text((x, y + h + 4), f"tick {r['tick']}", fill=(232, 226, 214), font=font)
    path = os.path.join(HERE, f"cards_way_{commit[:8]}_{tier}.jpg")
    out.save(path, "JPEG", quality=QUALITY)
    first = records[0]
    record = {
        "commit": commit,
        "what": f"{first['what']}: one picture a tick, each cut to {CROP} of the {first['format']['name']} picture, tiled {COLS} to a row",
        "tier": tier,
        "seed": first["seed"],
        "preset": first["preset"],
        "camera": first["camera"],
        "times": first["times"],
        "ticks": [r["tick"] for r in records],
        "fanUpOfHisCards": {str(r["tick"]): [c["fanUp"] for c in r["cards"]] for r in records},
        "sameAsFirstPass": all(r["sameAsFirstPass"] for r in records),
        "renderer": first.get("renderer"),
        "browser": first.get("browser"),
        "machine": first.get("machine"),
        "made": first.get("made"),
        "jpegQuality": QUALITY,
        "size": list(out.size),
        "sha256": sha(path),
        "picturesSha256": {os.path.basename(f): sha(f) for f in files},
        "tools": ["pipeline/look/bench/table_pass34/wayturn.mjs", "pipeline/look/bench/table_pass34/sheets.py"],
    }
    json.dump(record, open(path + ".record.json", "w"), indent=2)
    open(path + ".record.json", "a").write("\n")
    print(os.path.relpath(path, ROOT), out.size, os.path.getsize(path), "bytes", commit)


for n in sys.argv[1:]:
    sheet(n)

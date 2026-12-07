#!/usr/bin/env python3
"""The sheets of showturn.mjs's pictures (the lead's B1066 (1) and B1193 (1), Dec 5, 2026).

  python3 pipeline/look/bench/table_pass36/sheets.py [--caption TEXT] NAME [NAME ...]

For each NAME: the pictures out/work/table_pass36/NAME_tick<T>_<tier>.png, in tick order, each cut to the
part where the man's row lies (CROP of a 1280 x 720 picture, scaled for the film tier's 2720 x 1530; the
camera is aimed at the row's middle, so it is the picture's middle) and brought to CROP's size, tiled five to
a row with the tick under each, and written as a JPEG of quality 90 to
pipeline/look/bench/table_pass36/cards_show_NAME_<tier>.jpg with a .record.json beside it. The record's
commit is the one the pictures' own records name (all the same, with no +changes, or this stops), with that
commit's parents when it is a merge. --caption: words for the record alone ("caption"), not drawn in the
sheet. Nothing in a sheet says which commit is which or what differs.
"""
import glob
import hashlib
import json
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
WORK = os.path.join(ROOT, "out", "work", "table_pass36")
HERE = os.path.dirname(os.path.abspath(__file__))
# left, top, right, bottom of a 1280 x 720 picture: the man's row, in the picture's middle.
CROP = (340, 210, 940, 510)
COLS = 5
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
        if im.size not in ((1280, 720), (2720, 1530)):
            raise SystemExit(f"{f}: {im.size}, not 1280 x 720 or 2720 x 1530")
        k = im.size[0] / 1280
        cut = im.crop(tuple(round(v * k) for v in CROP))
        if cut.size != (w, h):
            cut = cut.resize((w, h), Image.LANCZOS)
        x = PAD + (i % COLS) * (w + PAD)
        y = PAD + (i // COLS) * (h + LABEL + PAD)
        out.paste(cut, (x, y))
        draw.text((x, y + h + 4), f"tick {r['tick']}", fill=(232, 226, 214), font=font)
    path = os.path.join(HERE, f"cards_show_{name}_{tier}.jpg")
    out.save(path, "JPEG", quality=QUALITY)
    first = records[0]
    record = {
        "commit": commit,
        "parents": first.get("parents"),
        **({"caption": CAPTION} if CAPTION else {}),
        "what": f"{first['what']}: one picture a tick, each cut to {CROP} of the {first['format']['name']} picture, tiled {COLS} to a row",
        "tier": tier,
        "seed": first["seed"],
        "preset": first["preset"],
        "camera": first["camera"],
        "ticks": [r["tick"] for r in records],
        "cards": {str(r["tick"]): r["cards"] for r in records},
        "renderer": first.get("renderer"),
        "browser": first.get("browser"),
        "machine": first.get("machine"),
        "made": first.get("made"),
        "jpegQuality": QUALITY,
        "size": list(out.size),
        "sha256": sha(path),
        "picturesSha256": {os.path.basename(f): sha(f) for f in files},
        "tools": ["pipeline/look/bench/table_pass36/showturn.mjs", "pipeline/look/bench/table_pass36/sheets.py"],
    }
    json.dump(record, open(path + ".record.json", "w"), indent=2)
    open(path + ".record.json", "a").write("\n")
    print(os.path.relpath(path, ROOT), out.size, os.path.getsize(path), "bytes", commit)


ARGS = sys.argv[1:]
CAPTION = None
if ARGS[:1] == ["--caption"]:
    CAPTION, ARGS = ARGS[1], ARGS[2:]
for n in ARGS:
    sheet(n)

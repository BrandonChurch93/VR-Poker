#!/usr/bin/env python3
"""The sheets of the strip of the peanut bowl let go beside its seat (the lead's B3871 (1) d).

  python3 pipeline/look/bench/table_bowlseat/sheet.py --from DIR --out pipeline/look/bench/table_bowlseat

DIR is the folder strip.mjs wrote for both tiers. For each tier one sheet, <tier>.jpg: the stills in the order of
their ticks, left to right and then down, four in a row, each the middle 640 by 360 of its 1280 by 720 still at
its own size (no still is scaled). No sheet carries a word; which still is which tick is in <tier>.jpg.record.json,
with the bowl's place off its own on every tick from the opening as strip.mjs read it from the world. The sheets
are JPEG at quality 90 (B909); no number in a record is read from a sheet's pixels.
"""
import argparse, glob, hashlib, json, os, subprocess
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("--from", dest="src", required=True)
p.add_argument("--out", required=True)
a = p.parse_args()
GAP = 8
GROUND = (24, 24, 24)
COLS = 4
BOX = (320, 180, 960, 540)

def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()

for tier in ("rough", "film"):
    files = sorted(glob.glob(os.path.join(a.src, tier + "_t*.png")))
    assert files, tier
    recs = [json.load(open(f + ".record.json")) for f in files]
    commits = {r["commit"] for r in recs}
    assert len(commits) == 1, commits
    commit = commits.pop()
    assert "+changes" not in commit and len(commit) == 40, commit
    ticks = json.load(open(os.path.join(a.src, tier + ".ticks.json")))
    assert ticks["commit"] == commit
    w, h = BOX[2] - BOX[0], BOX[3] - BOX[1]
    rows = (len(files) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * w + (COLS + 1) * GAP, rows * h + (rows + 1) * GAP), GROUND)
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGB")
        assert im.size == (1280, 720), im.size
        sheet.paste(im.crop(BOX), (GAP + (i % COLS) * (w + GAP), GAP + (i // COLS) * (h + GAP)))
    out = os.path.join(a.out, tier + ".jpg")
    sheet.save(out, "JPEG", quality=90)
    made = subprocess.check_output(["date", "+%b %-d, %Y, %-I:%M %p MT"], env={"TZ": "America/Denver", "PATH": "/usr/bin:/bin"}, text=True).strip()
    json.dump({
        "made": made,
        "commit": commit,
        "what": "the peanut bowl let go beside its seat: the stills of the strip in the order of their ticks, left to right and then down",
        "madeBy": ["pipeline/look/bench/table_bowlseat/strip.mjs", "pipeline/look/bench/table_bowlseat/sheet.py"],
        "tier": tier, "format": recs[0]["format"], "samples": recs[0].get("samples"), "preset": recs[0]["preset"], "seed": recs[0]["seed"],
        "view": recs[0]["view"], "camera": recs[0]["camera"], "cropOfEachStill": {"left": BOX[0], "top": BOX[1], "right": BOX[2], "bottom": BOX[3]},
        "askedOffM": ticks["askedOffM"], "start": ticks["start"], "sitsFromTicksAfterTheHandOpens": ticks["sitsFromTicksAfterTheHandOpens"],
        "stills": [{"place": i + 1, "ticksAfterTheHandOpens": r["ticksAfterTheHandOpens"], "bowlOffMm": round(r["bowl"]["offMm"], 2), "bowlUpMm": round(r["bowl"]["upMm"], 2), "bowlFlatSpeed": round(r["bowl"]["flatSpeed"], 4), "where": r["bowl"]["where"], "sha256": sha(f)} for i, (f, r) in enumerate(zip(files, recs))],
        "everyTick": [{"ticksAfterTheHandOpens": t["afterOpening"], "offMm": round(t["offMm"], 2), "upMm": round(t["upMm"], 2), "flatSpeed": round(t["flatSpeed"], 4), "where": t["where"], "heldBy": t["heldBy"]} for t in ticks["ticks"]],
        "jpegQuality": 90, "sha256": sha(out), "renderer": recs[0].get("renderer"), "men": recs[0].get("men"), "standIns": recs[0].get("standIns"), "headset": "UNKNOWN",
    }, open(out + ".record.json", "w"), indent=1)
    print(f"{out}: {len(files)} stills, {sheet.size[0]}x{sheet.size[1]}, {os.path.getsize(out)} bytes, from {commit}")

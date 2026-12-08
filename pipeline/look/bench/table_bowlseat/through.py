#!/usr/bin/env python3
"""The pixels of the drawn hand over and behind the drawn bowl of peanuts, from the seat (the lead's B3937 (3)).

  python3 pipeline/look/bench/table_bowlseat/through.py --from DIR --out pipeline/look/bench/table_bowlseat [--tag T]

DIR is the folder through.mjs wrote for both tiers: four stills of one tick, <tier>_both.png (the open hand at
rest in the opening of the seated bowl), <tier>_bowl.png (the bowl alone), <tier>_hand.png (the hand alone, the
bowl carried away first) and <tier>_none.png (neither). Read inside the box BOX of the 1280 by 720 still:

  a pixel is the bowl's   where bowl.png differs from none.png by more than THR in any of its three channels;
  a pixel is the hand's   where hand.png differs from none.png by more than THR in any channel;
  (a thing's shadow is its own where it moves a pixel by more than THR);
  on a pixel that is both the hand's and the bowl's, both.png shows
    the hand      where it is nearer hand.png than bowl.png (summed over the channels) and within THR of it,
    the bowl      where it is nearer bowl.png and within THR of it: the hand is behind the bowl's wall or its
                  peanuts there, or through them,
    neither       where it is farther than THR from both (one thing's shadow on the other),
    not told      where hand.png and bowl.png are within THR of each other.

Writes for each tier through_<tier>.jpg: the four boxes at their own size, both and bowl above, hand and none
below, no word on it (JPEG, quality 90, B909), with through_<tier>.jpg.record.json holding the counts, and prints
the counts. No number is read from the JPEG. With --tag T (through.mjs --tag T: a tick of the hand's level leave)
the stills read are <tier><T>_<name>.png and the sheet is through_<tier><T>.jpg.
--tiers rough,film names the tiers read. --trial reads stills of a tree with changes (their records say
"+changes"): for a trial only, never for a proof.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("--from", dest="src", required=True)
p.add_argument("--out", required=True)
p.add_argument("--tag", default="")
p.add_argument("--tiers", default="rough,film")
p.add_argument("--trial", action="store_true", help="read stills of a tree with changes; for a trial only, never for a proof")
a = p.parse_args()
BOX = (400, 160, 880, 560)
THR = 32
GAP = 8
GROUND = (24, 24, 24)
NAMES = ("both", "bowl", "hand", "none")

def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()

for tier in a.tiers.split(","):
    files = {n: os.path.join(a.src, f"{tier}{a.tag}_{n}.png") for n in NAMES}
    recs = {n: json.load(open(f + ".record.json")) for n, f in files.items()}
    commits = {r["commit"] for r in recs.values()}
    assert len(commits) == 1, commits
    commit = commits.pop()
    assert a.trial or ("+changes" not in commit and len(commit) == 40), commit
    ticks = {r["world"]["tick"] for r in recs.values()}
    assert len(ticks) == 1, ticks
    crops = {n: Image.open(f).convert("RGB").crop(BOX) for n, f in files.items()}
    px = {n: np.asarray(c).astype(np.int32) for n, c in crops.items()}
    far = lambda x, y: np.abs(px[x] - px[y]).max(axis=2)
    summed = lambda x, y: np.abs(px[x] - px[y]).sum(axis=2)
    bowl = far("bowl", "none") > THR
    hand = far("hand", "none") > THR
    over = bowl & hand
    told = far("hand", "bowl") > THR
    near_hand = summed("both", "hand") < summed("both", "bowl")
    shows_hand = over & told & near_hand & (far("both", "hand") <= THR)
    shows_bowl = over & told & ~near_hand & (far("both", "bowl") <= THR)
    not_told = over & ~told
    neither = over & told & ~shows_hand & ~shows_bowl
    counts = {
        "theBowlsPx": int(bowl.sum()), "theHandsPx": int(hand.sum()), "bothTheHandsAndTheBowlsPx": int(over.sum()),
        "ofThoseShowTheHand": int(shows_hand.sum()), "ofThoseShowTheBowl": int(shows_bowl.sum()),
        "ofThoseShowNeither": int(neither.sum()), "ofThoseNotTold": int(not_told.sum()),
    }
    w, h = BOX[2] - BOX[0], BOX[3] - BOX[1]
    sheet = Image.new("RGB", (2 * w + 3 * GAP, 2 * h + 3 * GAP), GROUND)
    for i, n in enumerate(NAMES):
        sheet.paste(crops[n], (GAP + (i % 2) * (w + GAP), GAP + (i // 2) * (h + GAP)))
    out = os.path.join(a.out, f"through_{tier}{a.tag}.jpg")
    sheet.save(out, quality=90)
    head = subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    json.dump({
        "commit": commit, "sheetMadeAt": head, "what": "the hand in the opening of the bowl of peanuts: four stills of one tick, boxes at their own size; both and bowl above, hand and none below",
        "madeBy": ["pipeline/look/bench/table_bowlseat/through.mjs", "pipeline/look/bench/table_bowlseat/through.py"],
        "tier": tier, "samples": recs["both"]["samples"], "preset": recs["both"]["preset"], "seed": recs["both"]["seed"], "tick": ticks.pop(),
        "camera": recs["both"]["camera"], "captions": "off", "leaveMmATick": recs["both"].get("leaveMmATick", 0), "leaveTicks": recs["both"].get("leaveTicks", 0), "box": BOX, "thresholdOf255": THR, "counts": counts,
        "world": {n: {k: recs[n]["world"][k] for k in ("bowlOffMm", "bowlWhere", "handHolds", "heldTicks", "wrist")} for n in NAMES},
        "stills": {n: {"sha256": sha(f), "bytes": os.path.getsize(f)} for n, f in files.items()},
        "jpegQuality": 90, "headset": "UNKNOWN",
    }, open(out + ".record.json", "w"), indent=1)
    open(out + ".record.json", "a").write("\n")
    c = counts
    print(f"Through ({tier}), tick {recs['both']['world']['tick']}, box {BOX}, threshold {THR} of 255: the bowl's px {c['theBowlsPx']}; the hand's px {c['theHandsPx']}; both the hand's and the bowl's {c['bothTheHandsAndTheBowlsPx']}: of those the picture shows the hand on {c['ofThoseShowTheHand']}, the bowl on {c['ofThoseShowTheBowl']}, neither on {c['ofThoseShowNeither']}, not told on {c['ofThoseNotTold']}. {out} {os.path.getsize(out)} bytes")

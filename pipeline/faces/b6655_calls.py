#!/usr/bin/env python3
"""B6646 + B6655 (b): Apply man-level bound = 2 px + rule's worst miss on that man's built rest eyes by (3).
- Donnie: max miss = 1 px -> bound = 3 px outside blind [least..greatest]
- Vince:  max miss = 1 px -> bound = 3 px outside blind [least..greatest]
- Sal:    max miss = 4 px -> bound = 6 px outside blind [least..greatest]
(Also prints exact per-eye rest miss bound beside Sal for completeness.)"""
import hashlib, json, statistics, sys
import numpy as np
from PIL import Image
from pathlib import Path

sys.path.insert(0, "/dev/shm/b6327_repo/pipeline/faces")
from b6636_frozen_rule import frozen_rule
from b6646_built_calls import BUILT, COPY_IPD, FROZEN_COPY, READERS, FROZEN_COMMIT, DRAW, REPO

def call_verdict(val: float, lo: int, hi: int, bound: int) -> str:
    if val > hi + bound:
        return "MORE OPEN"
    if val < lo - bound:
        return "LESS OPEN"
    return "NOT TOLD APART"

with open(REPO / "pipeline/faces/b6623_blind_lot_key.json") as f:
    key = {item["blind_number"]: item["eye"] for item in json.load(f)["lot"]}

blind_ref = {}
for cell in range(1, 13):
    eye = key[cell]
    all_o, four_o = [], []
    for rk in ("ka7_eye", "ka7_cnt", "mo2_eye", "mo2_cnt"):
        os_ = [o for (_, _, o) in READERS[rk][cell]]
        all_o.extend(os_)
        four_o.append(sum(os_) / len(os_))
    blind_ref[eye] = (statistics.median(four_o), min(all_o), max(all_o))

cache = {}
def load_still(fn):
    if fn not in cache:
        p = DRAW / fn
        cache[fn] = (np.array(Image.open(p).convert("RGB"), dtype=np.float32), hashlib.sha256(p.read_bytes()).hexdigest()[:12])
    return cache[fn]

MAN_BOUND = {"sal": 6, "vince": 3, "donnie": 3}

lines = [
    "# B6655 (b) Updated 24 Built-Eye Calls (Bound = 2 px + Man's Worst Rule Miss on Built Rest Eyes)",
    "",
    f"- Frozen rule commit: `{FROZEN_COMMIT}` (untouched)",
    "- Man-level bounds by B6655 (b): Sal `2 + 4 = 6 px` (worst rest miss `-4 px` on `sal_rough_rest R/VL`), Vince `2 + 1 = 3 px` (worst rest miss `1 px`), Donnie `2 + 1 = 3 px` (worst rest miss `1 px`).",
    "- Scale set by IPD ratio `scale = IPD_copy / IPD_still`. On a build still, the opening is the exact judge's (B6581 (3)); frozen rule's scaled count is printed beside it.",
    "",
    "| Still (PNG sha256) | Eye | Approved Eye | Bound | Scale (`IPD_copy/IPD_still`) | Exact Judge -> Scaled | Verdict (Exact Judge) | Frozen Rule -> Scaled (aside) | Blind `[least..greatest]` (Band) |",
    "|---|---|---|---:|---|---|---|---|---|",
]

for fn, side, ceye, cx, cy, sipd, j_open, jt, jb in BUILT:
    man = fn.split("_")[0]
    b = MAN_BOUND[man]
    arr, sha = load_still(fn)
    r_open, rt, rb, br = frozen_rule(arr, cx, cy)
    pose_key = " ".join(ceye.split()[:2])
    cipd = COPY_IPD[pose_key]
    scale = cipd / sipd
    js, rs = j_open * scale, r_open * scale
    med, lo, hi = blind_ref[ceye]
    vj = call_verdict(js, lo, hi, b)
    vr = call_verdict(rs, lo, hi, b)
    aside = f"{r_open} -> {rs:.2f}" if vr == vj else f"{r_open} -> {rs:.2f} (rule says {vr})"
    lines.append(
        f"| `{fn}` (`{sha}`) | {side} | {ceye} | ±{b} px | {scale:.4f} (`{cipd:.2f}/{sipd:.2f}`) | {j_open} -> {js:.2f} | **{vj}** | {aside} | `{lo}..{hi}` (`{lo-b}..{hi+b}`) |"
    )

(REPO / "pipeline/faces/b6655_built_calls_print.md").write_text("\n".join(lines) + "\n")
print("\n".join(lines))

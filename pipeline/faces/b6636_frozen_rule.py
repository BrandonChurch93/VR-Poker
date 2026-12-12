#!/usr/bin/env python3
"""B6636 (3): Frozen Half-Way Lightness Rule (upward walk from dark iris; no colour class).
Runs on all 12 copy eyes (F1, F2, F3) and Donnie's 4 built rest eyes (film & rough),
printing each eye's two ends (TOP, BOT), span, and branch taken."""
import hashlib
import numpy as np
from PIL import Image
from pathlib import Path

REPO = Path("/dev/shm/b6327_repo")
DRAW = Path("/dev/shm/b6565_exact_judge_draw")
COPIES = Path("/dev/shm/b6636_copies")

COPY_CELLS = [
    ("F1 rest VL",  "F1",  505, 349),
    ("F1 rest VR",  "F1",  693, 346),
    ("F1 laugh VL", "F1", 1714, 339),
    ("F1 laugh VR", "F1", 1895, 337),
    ("F2 rest VL",  "F2",  515, 388),
    ("F2 rest VR",  "F2",  682, 386),
    ("F2 laugh VL", "F2", 1716, 384),
    ("F2 laugh VR", "F2", 1882, 383),
    ("F3 rest VL",  "F3",  520, 361),
    ("F3 rest VR",  "F3",  674, 360),
    ("F3 laugh VL", "F3", 1722, 354),
    ("F3 laugh VR", "F3", 1873, 355),
]

DONNIE_BUILT_REST = [
    ("donnie_film_rest R/VL",  "donnie_film_rest.png",  168, 192, "23 (174..196)"),
    ("donnie_film_rest L/VR",  "donnie_film_rest.png",  315, 193, "22 (174..195)"),
    ("donnie_rough_rest R/VL", "donnie_rough_rest.png", 167, 194, "22 (174..195)"),
    ("donnie_rough_rest L/VR", "donnie_rough_rest.png", 315, 193, "21 (174..194)"),
]

def frozen_rule(arr: np.ndarray, cx: int, cy: int):
    """Frozen Half-Way Lightness Rule (colour-class-free, upward walk from dark iris):
    Along pupil-middle column x=cx:
    1. Dark eye interior: y_dark = argmin L[cy-4 : cy+5], L_dark = L(y_dark).
    2. Upper reference: L_top_ref = max L[cy-22 : cy-5], mid_top = 0.5 * (L_top_ref + L_dark).
    3. Walk UPWARD from y_dark to cy-22 to find the first contiguous bright band (L >= mid_top):
       - y_b0: first row going upward with L(y) >= mid_top.
       - y_b1: topmost row of that contiguous bright band before L drops below mid_top (or cy-22).
       - If y_b1 > cy-22, band height (y_b0 - y_b1 + 1) <= 12, L(y_b1) > L_dark + 100, and
         immediately above y_b1 sits a dark upper-lid/lash rim (L_rim = min L[y_b1-4 : y_b1] <= L(y_b1) - 60):
         branch = 'white-over-iris'. Walk upward from y_b1 to the first row < (L(y_b1) + L_rim)/2;
         TOP = that row + 1 (lower edge of upper lid rim).
       - Otherwise: branch = 'iris-at-lid'. The first bright band is the upper eyelid skin, so
         y_u = y_b0 + 1 is the first dark row below mid_top. If y_u+1 is a local dark lash trough
         (L(y_u+1) < L(y_u) and L(y_u+1) < L(y_u+2)), TOP = y_u + 2; else TOP = y_u + 1.
    4. Lower edge (BOT): y_bot_peak = argmax L[cy+6 : cy+25], L_bot = L(y_bot_peak),
       mid_bot = 0.5 * (L_bot + L_dark). Walk upward from y_bot_peak to y_dark to first row y_b
       with L(y_b) < mid_bot; BOT = y_b.
    Returns (span, TOP, BOT, branch)."""
    L = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    col = L[:, cx]
    y_dark = (cy - 4) + int(np.argmin(col[cy - 4 : cy + 5]))
    L_dark = float(col[y_dark])

    L_top_ref = float(np.max(col[cy - 22 : cy - 5]))
    mid_top = 0.5 * (L_top_ref + L_dark)

    # Walk upward from y_dark to find first bright band (L >= mid_top)
    y_b0 = None
    for y in range(y_dark - 1, cy - 23, -1):
        if float(col[y]) >= mid_top:
            y_b0 = y
            break
    if y_b0 is None:
        y_b0 = cy - 22

    y_b1 = y_b0
    while y_b1 > cy - 22 and float(col[y_b1 - 1]) >= mid_top:
        y_b1 -= 1

    band_h = y_b0 - y_b1 + 1
    L_b1 = float(col[y_b1])
    L_rim = float(np.min(col[y_b1 - 4 : y_b1]))
    if (y_b1 > cy - 22) and (band_h <= 12) and (L_b1 > L_dark + 100.0) and (L_rim <= L_b1 - 60.0):
        mid_sc = 0.5 * (L_b1 + L_rim)
        y_top = y_b1
        for y in range(y_b1, y_b1 - 6, -1):
            if float(col[y]) < mid_sc:
                y_top = y + 1
                break
        branch = "white-over-iris"
    else:
        y_u = y_b0 + 1
        if float(col[y_u + 1]) < float(col[y_u]) and float(col[y_u + 1]) < float(col[y_u + 2]):
            y_top = y_u + 2
        else:
            y_top = y_u + 1
        branch = "iris-at-lid"

    y_bot_peak = (cy + 6) + int(np.argmax(col[cy + 6 : cy + 25]))
    L_bot = float(col[y_bot_peak])
    mid_bot = 0.5 * (L_bot + L_dark)
    y_bot = y_bot_peak
    for y in range(y_bot_peak, y_dark - 1, -1):
        if float(col[y]) < mid_bot:
            y_bot = y
            break
    return y_bot - y_top + 1, y_top, y_bot, branch

def main():
    imgs = {}
    shas = {}
    for k in ("F1", "F2", "F3"):
        p = COPIES / f"{k}.png"
        shas[k] = hashlib.sha256(p.read_bytes()).hexdigest()
        imgs[k] = np.array(Image.open(p).convert("RGB"), dtype=np.float32)

    print("# B6636 (3) Frozen Rule Print: 12 Copy Eyes (F1, F2, F3) & Donnie 4 Built Rest Eyes\n")
    for k in ("F1", "F2", "F3"):
        print(f"- {k}.png sha256: `{shas[k]}`")
    print("\n## 1. Twelve Copy Eyes\n")
    print("| Eye | x | TOP | BOT | Span | Branch |")
    print("|---|---:|---:|---:|---:|---|")
    for label, k, cx, cy in COPY_CELLS:
        span, yt, yb, branch = frozen_rule(imgs[k], cx, cy)
        print(f"| {label} | {cx} | {yt} | {yb} | **{span}** | `{branch}` |")

    print("\n## 2. Donnie Four Built Rest Eyes (Control)\n")
    print("| Still & Eye | PNG sha256 (12) | x | TOP | BOT | Span | Branch | Exact Judge |")
    print("|---|---|---:|---:|---:|---:|---|---|")
    for label, fn, cx, cy, j_str in DONNIE_BUILT_REST:
        p = DRAW / fn
        psha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
        arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
        span, yt, yb, branch = frozen_rule(arr, cx, cy)
        print(f"| `{label}` | `{psha}` | {cx} | {yt} | {yb} | **{span}** | `{branch}` | {j_str} |")

if __name__ == "__main__":
    main()

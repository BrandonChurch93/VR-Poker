#!/usr/bin/env python3
"""B6498 (5): Vince (F2 / C6.21) & Donnie (F3 / F1.33) scratch rows under ruled B6463 anchor.

Usage:
  python3 row_b6498_vd_eye_marks.py /dev/shm/b6498_vd_draw /dev/shm/tmp_f2.png /dev/shm/tmp_f3.png

Scratch only. No test of record changed; not offered.
"""
import os
import sys
import numpy as np
from PIL import Image

HEAD_MAX_ERR = 0.90
SHARE = 0.70
TARGET_IOD = 94.0
SKIN_THR = 80


def measure_boundary_span(arr, x, cy, iod, max_up_px=None, max_dn_px=None):
    H = arr.shape[0]
    if max_up_px is None:
        max_up_px = int(round(0.16 * iod))
    if max_dn_px is None:
        max_dn_px = int(round(0.22 * iod))
    y_min = max(0, cy - max_up_px)
    y_max = min(H - 1, cy + max_dn_px)

    yt = cy
    sr = 0
    while yt > y_min:
        d = int(arr[yt, x, 0]) - int(arr[yt, x, 2])
        sr = sr + 1 if d >= SKIN_THR else 0
        if sr >= 2:
            break
        yt -= 1
    else:
        lo = max(y_min, cy - max_up_px)
        hi = max(lo + 1, cy - 5)
        yt = max(range(lo, hi), key=lambda y: int(arr[y, x, 0]) - int(arr[y, x, 2]))

    yb = cy
    sr = 0
    while yb < y_max:
        d = int(arr[yb, x, 0]) - int(arr[yb, x, 2])
        sr = sr + 1 if d >= SKIN_THR else 0
        if sr >= 2:
            break
        yb += 1
    else:
        lo = min(y_max - 1, cy + 5)
        hi = min(y_max + 1, cy + max_dn_px + 1)
        yb = max(range(lo, hi), key=lambda y: int(arr[y, x, 0]) - int(arr[y, x, 2]))

    rb = [int(arr[y, x, 0]) - int(arr[y, x, 2]) for y in range(yt, yb + 1)]
    skin = 0.5 * (rb[0] + rb[-1])
    cut = SHARE * skin
    idx = [i for i, v in enumerate(rb) if v < cut]
    span = (idx[-1] - idx[0] + 1) if idx else 0
    px94 = span * TARGET_IOD / iod
    return {
        "x": x, "yt": yt, "yb": yb, "r0": rb[0], "r1": rb[-1],
        "skin": skin, "cut": cut, "span": span, "px94": px94,
    }


def find_head_eye_centers(arr):
    """Locate pupil centres strictly inside the eye sockets (excluding sideburns/hair at frame edges)."""
    rb = arr[:, :, 0] - arr[:, :, 2]
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    centers = {}
    for side, (x0, x1) in (("R", (78, 138)), ("L", (182, 242))):
        sub_rb = rb[100:142, x0:x1]
        sub_lum = lum[100:142, x0:x1]
        mask = (sub_rb < 25) & (sub_lum < 45)
        ys, xs = np.where(mask)
        if len(xs) < 4:
            mask = (sub_rb < 30) & (sub_lum < 75)
            ys, xs = np.where(mask)
        centers[side] = (float(xs.mean() + x0), float(ys.mean() + 100))
    iod = float(np.hypot(centers["L"][0] - centers["R"][0], centers["L"][1] - centers["R"][1]))
    return centers, iod


def derive_man_marks(arr, man_label, specs):
    print(f"\n=== {man_label} MARKS BY RULED ANCHOR (70% mean(first,last), IOD=94) ===")
    marks = {}
    for pose, side, iod, x0, cy in specs:
        cols = {dx: measure_boundary_span(arr, x0 + dx, cy, iod, max_up_px=24, max_dn_px=34) for dx in (-3, 0, 3)}
        mid = cols[0]["px94"]
        vals = [cols[-3]["px94"], cols[0]["px94"], cols[3]["px94"]]
        spread = max(vals) - min(vals)
        hw = max(HEAD_MAX_ERR, spread, TARGET_IOD / iod)
        lo, hi = mid - hw, mid + hw
        min_m = min(min(v - lo, hi - v) for v in vals)
        marks[(pose, side)] = (mid, hw, lo, hi, spread)
        cstr = ", ".join(f"x={cols[d]['x']}:{cols[d]['px94']:.2f}" for d in (-3, 0, 3))
        print(f"  {pose:5s} {side}: mid={mid:5.2f} ({cstr}) spread={spread:.2f} -> hw={hw:.2f} band=[{lo:5.2f}, {hi:5.2f}] min_m={min_m:+.2f}")
    return marks


def eval_man(draw_dir, man_key, laugh_key, marks):
    print(f"\n=== {man_key.upper()} ON TIP 0743e0b4 (REST & {laugh_key.upper()}) ===")
    reds = []
    for tier in ("film", "rough"):
        for pose in ("rest", laugh_key):
            img = np.array(Image.open(os.path.join(draw_dir, f"{man_key}_{tier}_{pose}.png")).convert("RGB"), dtype=np.int32)
            centers, iod = find_head_eye_centers(img)
            for side in ("L", "R"):
                cx, cy = centers[side]
                res = measure_boundary_span(img, int(round(cx)), int(round(cy)), iod)
                mid, hw, lo, hi, _ = marks[(pose, side)]
                val = res["px94"]
                if val < lo:
                    status = f"OUTSIDE ({val - lo:+.2f} px under {lo:.2f})"
                    reds.append((f"{man_key}_{tier}_{pose}_{side}", val, lo, hi, val - lo))
                elif val > hi:
                    status = f"OUTSIDE ({val - hi:+.2f} px over {hi:.2f})"
                    reds.append((f"{man_key}_{tier}_{pose}_{side}", val, lo, hi, val - hi))
                else:
                    margin = min(val - lo, hi - val)
                    status = f"INSIDE (+{margin:.2f} px)"
                print(
                    f"  {tier:5s} {pose:5s} {side}: IOD={iod:6.2f} span={res['span']:2d}px -> {val:5.2f} px @94 "
                    f"(y={res['yt']}..{res['yb']}, r={res['r0']}/{res['r1']}, cut={res['cut']:.1f}) "
                    f"vs [{lo:5.2f}, {hi:5.2f}] -> {status}"
                )
    print(f"  --> {man_key.upper()} REDS: {len(reds)}")
    for r in reds:
        print(f"      RED BY NAME: {r[0]} = {r[1]:.2f} px vs [{r[2]:.2f}, {r[3]:.2f}] ({r[4]:+.2f} px)")
    return reds


def main():
    if len(sys.argv) < 4:
        sys.exit("Usage: row_b6498_vd_eye_marks.py <draw_dir> <f2_png> <f3_png>")
    draw_dir, f2_path, f3_path = sys.argv[1], sys.argv[2], sys.argv[3]
    f2_arr = np.array(Image.open(f2_path).convert("RGB"), dtype=np.int32)
    f3_arr = np.array(Image.open(f3_path).convert("RGB"), dtype=np.int32)

    vince_marks = derive_man_marks(f2_arr, "VINCE (F2)", [
        ("rest", "L", 167.20, 682, 386),
        ("rest", "R", 167.20, 515, 388),
        ("c621", "L", 165.65, 1882, 383),
        ("c621", "R", 165.65, 1716, 384),
    ])
    donnie_marks = derive_man_marks(f3_arr, "DONNIE (F3)", [
        ("rest", "L", 153.75, 674, 360),
        ("rest", "R", 153.75, 520, 361),
        ("f133", "L", 151.71, 1873, 355),
        ("f133", "R", 151.71, 1722, 354),
    ])

    reds_v = eval_man(draw_dir, "vince", "c621", vince_marks)
    reds_d = eval_man(draw_dir, "donnie", "f133", donnie_marks)
    if reds_v or reds_d:
        sys.exit(1)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""B6483 (3)-(5): One scratch row for Sal's eye marks under the ruled B6463 skin-boundary anchor.

Usage:
  python3 row_b6483_sal_eye_marks.py /dev/shm/b6441_draw /dev/shm/tmp_f1_copy.png

Scratch only. No test of record changed; not offered.
Exits 1 when any of the 8 rest/F1.03 head cells stands outside its mark (forecast: RED on rough F1.03 L & R).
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
    """Ruled B6463 anchor: walk up/down from cy until 2 consecutive px have (R - B) >= 80."""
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
        # Fallback if upper lid skin peaks just below 80 (e.g. F1_rest R upper lid at 79):
        # pick the local upper-lid skin peak within [y_min, cy - 6] so brow never bleeds.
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
    """Locate pupil centres on 320x240 front-on Sal head panels (same ROI as B6441)."""
    H, W, _ = arr.shape
    rb = arr[:, :, 0] - arr[:, :, 2]
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    centers = {}
    for side, (x0, x1) in (("R", (W // 8, W // 2 - 10)), ("L", (W // 2 + 10, W - W // 8))):
        sub_rb = rb[H // 3 : 2 * H // 3, x0:x1]
        sub_lum = lum[H // 3 : 2 * H // 3, x0:x1]
        mask = (sub_rb < 15) & (sub_lum < 75)
        ys, xs = np.where(mask)
        if len(xs) == 0:
            mask = sub_lum < 85
            ys, xs = np.where(mask)
        cx = float(xs.mean() + x0)
        cy = float(ys.mean() + H // 3)
        centers[side] = (cx, cy)
    iod = float(np.hypot(centers["L"][0] - centers["R"][0], centers["L"][1] - centers["R"][1]))
    return centers, iod


def main():
    if len(sys.argv) < 3:
        sys.exit("Usage: row_b6483_sal_eye_marks.py <b6441_draw_dir> <f1_copy_png>")
    draw_dir, f1_path = sys.argv[1], sys.argv[2]
    f1_arr = np.array(Image.open(f1_path).convert("RGB"), dtype=np.int32)

    f1_eyes = [
        ("rest", "L", 180.02, 692, 345),
        ("rest", "R", 180.02, 512, 346),
        ("f103", "L", 180.47, 1895, 337),
        ("f103", "R", 180.47, 1714, 340),
    ]

    print("=== B6483 (3) FOUR MARKS BY THE RULED ANCHOR (70% mean(first,last), IOD=94) ===")
    marks = {}
    f1_ok = True
    for pose, side, iod, x0, cy in f1_eyes:
        cols = {}
        for dx in (-3, 0, 3):
            cols[dx] = measure_boundary_span(f1_arr, x0 + dx, cy, iod, max_up_px=22, max_dn_px=32)
        mid = cols[0]["px94"]
        vals = [cols[-3]["px94"], cols[0]["px94"], cols[3]["px94"]]
        spread = max(vals) - min(vals)
        one_nat = TARGET_IOD / iod
        hw = max(HEAD_MAX_ERR, spread, one_nat)
        lo, hi = mid - hw, mid + hw
        min_margin = min(min(v - lo, hi - v) for v in vals)
        all_in = min_margin >= -1e-9
        f1_ok = f1_ok and all_in
        marks[(pose, side)] = (mid, hw, lo, hi, spread, cols)
        cstr = ", ".join(f"x={cols[d]['x']}:{cols[d]['px94']:.2f}" for d in (-3, 0, 3))
        print(
            f"  {pose:4s} {side}: mid={mid:5.2f} ({cstr}) spread={spread:.2f} "
            f"-> hw={hw:.2f} band=[{lo:5.2f}, {hi:5.2f}] F1_min_margin={min_margin:+.2f}px all_in={all_in}"
        )

    print("\n=== B6483 (5) ONE SCRATCH ROW ON TIP 0743e0b4 (REST & F1.03 BARRED; D2.10 HOLD BESIDE) ===")
    reds = []
    for tier in ("film", "rough"):
        for pose in ("rest", "f103", "d210"):
            img = np.array(Image.open(os.path.join(draw_dir, f"{tier}_{pose}.png")).convert("RGB"), dtype=np.int32)
            centers, iod = find_head_eye_centers(img)
            ref_pose = "f103" if pose == "d210" else pose
            for side in ("L", "R"):
                cx, cy = centers[side]
                res = measure_boundary_span(img, int(round(cx)), int(round(cy)), iod)
                mid, hw, lo, hi, _, _ = marks[(ref_pose, side)]
                val = res["px94"]
                if val < lo:
                    status = f"OUTSIDE ({val - lo:+.2f} px under {lo:.2f})"
                    if pose != "d210":
                        reds.append((f"{tier}_{pose}_{side}", val, lo, hi, val - lo))
                elif val > hi:
                    status = f"OUTSIDE ({val - hi:+.2f} px over {hi:.2f})"
                    if pose != "d210":
                        reds.append((f"{tier}_{pose}_{side}", val, lo, hi, val - hi))
                else:
                    margin = min(val - lo, hi - val)
                    status = f"INSIDE (+{margin:.2f} px)"
                tag = " [HOLD, NO BAR]" if pose == "d210" else ""
                print(
                    f"  {tier:5s} {pose:4s} {side}: IOD={iod:6.2f} span={res['span']:2d}px -> {val:5.2f} px @94 "
                    f"(y={res['yt']}..{res['yb']}, r={res['r0']}/{res['r1']}, cut={res['cut']:.1f}) "
                    f"vs [{lo:5.2f}, {hi:5.2f}] -> {status}{tag}"
                )

    print(f"\n=== SCRATCH ROW SUMMARY: f1_cols_in={f1_ok}, reds={len(reds)} ===")
    for r in reds:
        print(f"  RED BY NAME: {r[0]} = {r[1]:.2f} px vs [{r[2]:.2f}, {r[3]:.2f}] ({r[4]:+.2f} px)")
    if not f1_ok or reds:
        sys.exit(1)


if __name__ == "__main__":
    main()

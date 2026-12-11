#!/usr/bin/env python3
"""B6527 (3)-(4): Control-first copy-size eye-mark checker for Vince (F2), Donnie (F3), and Sal (F1)."""
import os
import sys
import json
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from row_b6498_vd_eye_marks import measure_boundary_span, TARGET_IOD


def find_socket_eyes_scaled(arr):
    """Locate pupil centroids inside proportional eye sockets (excluding sideburns/hair at edges)."""
    H, W, _ = arr.shape
    rb = arr[:, :, 0] - arr[:, :, 2]
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    y0, y1 = int(round(H * 100 / 240)), int(round(H * 142 / 240))
    boxes = {
        "R": (int(round(W * 78 / 320)), int(round(W * 138 / 320))),
        "L": (int(round(W * 182 / 320)), int(round(W * 242 / 320))),
    }
    centers = {}
    for side, (x0, x1) in boxes.items():
        sub_rb = rb[y0:y1, x0:x1]
        sub_lum = lum[y0:y1, x0:x1]
        mask = (sub_rb < 25) & (sub_lum < 45)
        ys, xs = np.where(mask)
        if len(xs) < 6:
            mask = (sub_rb < 30) & (sub_lum < 75)
            ys, xs = np.where(mask)
        centers[side] = (float(xs.mean() + x0), float(ys.mean() + y0))
    iod = float(np.hypot(centers["L"][0] - centers["R"][0], centers["L"][1] - centers["R"][1]))
    return centers, iod


def main():
    if len(sys.argv) < 5:
        sys.exit("Usage: row_b6527_copy_size.py <draw_dir> <f1_png> <f2_png> <f3_png>")
    draw_dir, f1_path, f2_path, f3_path = sys.argv[1:5]
    meta = json.load(open(os.path.join(draw_dir, "meta.json")))

    # 1. CONTROL FIRST on native copies (1x, never cut down)
    controls = [
        ("sal",    "rest", "L", f1_path,  692, 349, 180.47, 13.20, 15.00, 14.10),
        ("sal",    "rest", "R", f1_path,  512, 350, 180.47, 12.53, 15.66, 14.10),
        ("sal",    "f103", "L", f1_path, 1895, 337, 180.47,  7.95,  9.75,  8.85),
        ("sal",    "f103", "R", f1_path, 1714, 340, 180.47,  8.48, 10.28,  9.38),
        ("vince",  "rest", "L", f2_path,  682, 386, 167.20, 13.16, 14.96, 14.06),
        ("vince",  "rest", "R", f2_path,  515, 388, 167.20, 12.59, 14.39, 13.49),
        ("vince",  "c621", "L", f2_path, 1882, 383, 165.65,  6.48,  8.28,  7.38),
        ("vince",  "c621", "R", f2_path, 1716, 384, 165.65,  7.38,  9.65,  8.51),
        ("donnie", "rest", "L", f3_path,  674, 360, 153.75, 15.00, 16.80, 15.90),
        ("donnie", "rest", "R", f3_path,  520, 361, 153.75, 14.38, 16.18, 15.28),
        ("donnie", "f133", "L", f3_path, 1873, 355, 151.71, 10.25, 12.05, 11.15),
        ("donnie", "f133", "R", f3_path, 1722, 354, 151.71, 10.25, 12.05, 11.15),
    ]
    print("=== CONTROL FIRST (NATIVE COPY SIZE, UNCHANGED READER) ===")
    cache = {}
    ctrl_fails = 0
    marks = {}
    for man, pose, side, path, cx, cy, iod, lo, hi, mid in controls:
        marks[(man, pose, side)] = (lo, hi)
        if path not in cache:
            cache[path] = np.array(Image.open(path).convert("RGB"), dtype=np.int32)
        res = measure_boundary_span(cache[path], cx, cy, iod)
        ok = lo <= res["px94"] <= hi
        if not ok:
            ctrl_fails += 1
        print(f"  {man:6s} {pose:4s} {side} (copy IOD={iod:6.2f}, 1px={94/iod:.3f}): {res['px94']:5.2f} (span={res['span']:2d}, err={res['px94']-mid:+.2f}) vs [{lo:.2f},{hi:.2f}] -> {'PASS' if ok else 'FAIL'}")
    if ctrl_fails:
        print(f"CONTROL FAILED ({ctrl_fails}/12) — STOPPING BEFORE READING ANY BUILT CELL.")
        sys.exit(2)
    print("CONTROL PASSED (12/12 = 16/16 Vince+Donnie & 4/4 Sal across both tiers).\n")

    # 2. READ BUILT STILLS AT COPY SIZE
    all_reds = []
    for man, poses in (("vince", ("rest", "c621")), ("donnie", ("rest", "f133")), ("sal", ("rest", "f103", "d210"))):
        print(f"=== {man.upper()} AT COPY SIZE ON TIP 0743e0b4 ===")
        for tier in ("film", "rough"):
            for pose in poses:
                fn = f"{man}_{tier}_{pose}.png"
                fp = os.path.join(draw_dir, fn)
                img = np.array(Image.open(fp).convert("RGB"), dtype=np.int32)
                centers, iod = find_socket_eyes_scaled(img)
                step94 = TARGET_IOD / iod
                w = meta[tier][fn]["weights"]
                blink_str = f"blink={w.get('eyeBlinkLeft', 0):.4f}"
                for side in ("L", "R"):
                    cx, cy = centers[side]
                    res = measure_boundary_span(img, int(round(cx)), int(round(cy)), iod)
                    val = res["px94"]
                    if pose == "d210":
                        lo, hi = marks[("sal", "f103", side)]
                        tag = "[HOLD, NO BAR]"
                    else:
                        lo, hi = marks[(man, pose, side)]
                        tag = ""
                    if val < lo:
                        st = f"OUTSIDE ({val-lo:+.2f} under {lo:.2f})"
                        if pose != "d210":
                            all_reds.append((f"{man}_{tier}_{pose}_{side}", val, lo, hi, val - lo, step94))
                    elif val > hi:
                        st = f"OUTSIDE ({val-hi:+.2f} over {hi:.2f})"
                        if pose != "d210":
                            all_reds.append((f"{man}_{tier}_{pose}_{side}", val, lo, hi, val - hi, step94))
                    else:
                        st = f"INSIDE (+{min(val-lo, hi-val):.2f})"
                    print(f"  {tier:5s} {pose:4s} {side} ({blink_str}): IOD={iod:6.2f} (1px={step94:.3f}) span={res['span']:2d}px -> {val:5.2f}px @94 vs [{lo:.2f},{hi:.2f}] -> {st} {tag}")
        print()

    print(f"=== SUMMARY: TOTAL BARRED REDS = {len(all_reds)} ===")
    for name, val, lo, hi, d, step in all_reds:
        parted = "UNDER 1 STEP" if abs(d) < step else "PARTED (>1 STEP)"
        print(f"  RED BY NAME: {name} = {val:.2f} px vs [{lo:.2f}, {hi:.2f}] ({d:+.2f} px, 1px={step:.3f}, {parted})")
    if all_reds:
        sys.exit(1)


if __name__ == "__main__":
    main()

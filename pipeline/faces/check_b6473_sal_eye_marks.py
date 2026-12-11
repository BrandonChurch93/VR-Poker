#!/usr/bin/env python3
"""B6473 (3)-(4): build Sal's four 70% relative skin-level eye marks from F1 copy
and evaluate the front-on drawn stills of tip 0743e0b4 (rest, F1.03, D2.10 hold).

Usage:
  python3 pipeline/faces/check_b6473_sal_eye_marks.py <drawnDir> <f1TmpPath>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

SHARE = 0.70
TARGET_IOD = 94.0
HEAD_MAX_ERR = 0.90


def find_pupil(arr: np.ndarray, box: tuple[int, int, int, int], dark_lum: float):
    x0, y0, x1, y1 = box
    patch = arr[y0:y1, x0:x1]
    lum = 0.299 * patch[:, :, 0] + 0.587 * patch[:, :, 1] + 0.114 * patch[:, :, 2]
    py, px = np.where(lum < dark_lum)
    if len(px) == 0:
        py, px = np.where(lum < dark_lum + 25.0)
    cx = x0 + float(np.mean(px))
    cy = y0 + float(np.mean(py))
    return cx, cy


def measure_col_70(arr: np.ndarray, x_col: int, cy: float, iod: float):
    cy_i = int(round(cy))
    # Scale-invariant lid-skin peak bands (strictly below brow, above nose)
    yt0 = max(0, cy_i - int(round(0.11 * iod)))
    yt1 = max(yt0 + 1, cy_i - int(round(0.03 * iod)))
    yb0 = min(arr.shape[0] - 1, cy_i + int(round(0.03 * iod)))
    yb1 = min(arr.shape[0], cy_i + int(round(0.14 * iod)) + 1)

    rb_top = [int(arr[y, x_col, 0]) - int(arr[y, x_col, 2]) for y in range(yt0, yt1)]
    rb_bot = [int(arr[y, x_col, 0]) - int(arr[y, x_col, 2]) for y in range(yb0, yb1)]
    y_top = yt0 + int(np.argmax(rb_top))
    y_bot = yb0 + int(np.argmax(rb_bot))

    rb = [int(arr[y, x_col, 0]) - int(arr[y, x_col, 2]) for y in range(y_top, y_bot + 1)]
    skin = 0.5 * (rb[0] + rb[-1])
    cut = SHARE * skin
    idx = [i for i, v in enumerate(rb) if v < cut]
    span = (idx[-1] - idx[0] + 1) if idx else 0
    px94 = span * TARGET_IOD / iod
    return {
        "x_col": x_col,
        "y_top": y_top,
        "y_bot": y_bot,
        "skin": skin,
        "cut": cut,
        "span_px": span,
        "px94": px94,
    }


def main():
    if len(sys.argv) < 3:
        print("Usage: check_b6473_sal_eye_marks.py <drawnDir> <f1TmpPath>", file=sys.stderr)
        sys.exit(1)
    drawn_dir = Path(sys.argv[1])
    f1_arr = np.array(Image.open(sys.argv[2]).convert("RGB"), dtype=np.int32)

    # 1. Derive the four marks from F1 copy (rest = TL, laugh = TR)
    f1_panels = {
        "rest":  {"R": (470, 340, 580, 430), "L": (630, 340, 740, 430), "lum": 40.0},
        "f103":  {"R": (1670, 290, 1780, 410), "L": (1830, 290, 1940, 410), "lum": 35.0},
    }
    marks = {}
    print("=== B6473 (3) DRAFT MARKS FROM F1 COPY (70% RELATIVE SKIN-LEVEL, IOD = 94) ===")
    for pose, spec in f1_panels.items():
        cxR, cyR = find_pupil(f1_arr, spec["R"], spec["lum"])
        cxL, cyL = find_pupil(f1_arr, spec["L"], spec["lum"])
        iod = float(np.hypot(cxL - cxR, cyL - cyR))
        native_1px_f1 = TARGET_IOD / iod
        for side, (cx, cy) in [("L", (cxL, cyL)), ("R", (cxR, cyR))]:
            xc = int(round(cx))
            cols = {dx: measure_col_70(f1_arr, xc + dx, cy, iod) for dx in (-3, 0, 3)}
            mid = cols[0]["px94"]
            vals = [cols[dx]["px94"] for dx in (-3, 0, 3)]
            spread = max(vals) - min(vals)
            # Half-width = max(0.90, cell_spread, 1_native_px_head(0.65), 1_native_px_f1)
            hw = max(HEAD_MAX_ERR, spread, 0.65, native_1px_f1)
            lo, hi = mid - hw, mid + hw
            # Headroom of all 3 F1 columns inside [lo, hi]
            margins = {dx: min(cols[dx]["px94"] - lo, hi - cols[dx]["px94"]) for dx in (-3, 0, 3)}
            min_margin = min(margins.values())
            marks[(pose, side)] = {"mid": mid, "hw": hw, "lo": lo, "hi": hi, "spread": spread, "iod": iod}
            print(
                f"  {pose:4s} {side}: IOD={iod:.2f} mid={mid:.2f} (x={xc}, y={cols[0]['y_top']}..{cols[0]['y_bot']}, skin={cols[0]['skin']:.1f}) "
                f"cols(-3/0/+3)={cols[-3]['px94']:.2f}/{cols[0]['px94']:.2f}/{cols[3]['px94']:.2f} "
                f"spread={spread:.2f} -> hw={hw:.2f} band=[{lo:.2f}, {hi:.2f}] "
                f"F1_min_margin={min_margin:+.2f}px (all_in={min_margin >= -1e-9})"
            )

    # 2. Evaluate the 6 drawn stills of tip 0743e0b4
    print("\n=== B6473 (4) TIP 0743e0b4 FRONT-ON STILLS AGAINST DRAFT MARKS ===")
    drawn_specs = [
        ("film",  "rest", "rest", drawn_dir / "film_rest.png"),
        ("film",  "f103", "f103", drawn_dir / "film_f103.png"),
        ("rough", "rest", "rest", drawn_dir / "rough_rest.png"),
        ("rough", "f103", "f103", drawn_dir / "rough_f103.png"),
        ("film",  "d210", "f103", drawn_dir / "film_d210.png"),
        ("rough", "d210", "f103", drawn_dir / "rough_d210.png"),
    ]
    d_box_r = (60, 95, 125, 145)
    d_box_l = (195, 95, 260, 145)
    for tier, label, mark_pose, path in drawn_specs:
        arr = np.array(Image.open(path).convert("RGB"), dtype=np.int32)
        cxR, cyR = find_pupil(arr, d_box_r, 30.0)
        cxL, cyL = find_pupil(arr, d_box_l, 30.0)
        iod = float(np.hypot(cxL - cxR, cyL - cyR))
        for side, (cx, cy) in [("L", (cxL, cyL)), ("R", (cxR, cyR))]:
            m = measure_col_70(arr, int(round(cx)), cy, iod)
            mk = marks[(mark_pose, side)]
            v = m["px94"]
            if v < mk["lo"]:
                status = f"OUTSIDE ({v - mk['lo']:+.2f} px under {mk['lo']:.2f})"
            elif v > mk["hi"]:
                status = f"OUTSIDE (+{v - mk['hi']:.2f} px over {mk['hi']:.2f})"
            else:
                margin = min(v - mk["lo"], mk["hi"] - v)
                status = f"INSIDE (by {margin:.2f} px; vs mid {v - mk['mid']:+.2f})"
            print(
                f"  {tier:5s} {label:4s} {side}: IOD={iod:.2f} span={m['span_px']}px -> {v:5.2f} px @94 "
                f"(y={m['y_top']}..{m['y_bot']}, skin={m['skin']:.1f}) vs [{mk['lo']:.2f}, {mk['hi']:.2f}] -> {status}"
            )


if __name__ == "__main__":
    main()

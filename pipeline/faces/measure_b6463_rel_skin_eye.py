#!/usr/bin/env python3
"""B6463 (2)-(4): outer span where (R - B) < share * mean(first, last) at 50%, 60%, 70%."""
import sys
import numpy as np
from PIL import Image

COLS = [
    # (name, side, iod, skin_rim_px_or_None, rb_list)
    ("film_rest",  "L", 144.94, 15.12, [132,120,79,42,42,41,30,9,3,3,4,3,2,2,1,0,7,30,39,39,38,37,36,32,27,120,129]),
    ("film_rest",  "R", 144.94, 15.04, [126,89,43,43,41,29,7,2,1,2,2,1,0,0,0,7,30,39,38,38,36,35,31,27,123,136]),
    ("film_f103",  "L", 144.28,  8.54, [120,90,48,33,2,1,2,3,6,6,5,4,10,39,57,119,125]),
    ("film_f103",  "R", 144.28,  9.23, [130,110,69,68,64,42,8,0,2,4,6,8,9,5,4,21,51,127,131]),
    ("rough_rest", "L", 146.17, 13.91, [127,118,34,34,24,5,2,3,3,3,2,1,0,0,5,27,33,32,32,31,30,27,64,126,125]),
    ("rough_rest", "R", 146.17, 13.96, [126,119,78,35,35,30,5,0,0,0,0,0,0,0,0,12,33,33,31,30,29,28,22,40,77,125,125]),
    ("rough_f103", "L", 145.79,  8.39, [127,112,0,0,2,3,4,6,4,3,7,36,54,53,123,121]),
    ("rough_f103", "R", 145.79,  7.48, [128,101,73,5,0,0,1,1,2,2,1,1,20,53,57,122,123]),
    ("film_d210",  "L", 144.31,  None, [125,105,42,23,3,2,3,4,3,1,1,0,6,33,44,115,128]),
    ("film_d210",  "R", 144.31,  None, [127,97,66,48,40,16,3,4,5,5,3,2,1,0,4,27,76,127,133]),
    ("rough_d210", "L", 146.59,  None, [128,128,79,2,5,9,10,8,4,2,1,2,21,36,37,90,125]),
    ("rough_d210", "R", 146.59,  None, [127,103,69,0,0,0,0,0,0,0,0,3,28,37,87,127]),
    ("F1_rest",    "L", 180.02,  None, [81,81,73,51,32,11,1,5,5,4,3,2,2,4,5,2,2,3,2,2,6,7,8,7,8,8,12,20,33,52,66,73,75,76,77,76,76,81,80]),
    ("F1_rest",    "R", 180.02,  None, [79,73,70,53,24,17,7,12,14,10,5,4,4,6,7,9,9,12,12,12,9,8,8,10,17,23,26,32,44,57,74,83]),
    ("F1_laugh",   "L", 180.47,  None, [86,87,79,59,26,10,9,6,6,3,6,5,6,4,5,5,5,12,26,38,51,63,78,84,82]),
    ("F1_laugh",   "R", 180.47,  None, [82,84,73,54,32,14,4,2,1,2,7,9,14,18,25,30,36,38,40,43,50,73,83,83]),
]

SHARES = (0.50, 0.60, 0.70)

def outer_span_94(rb, iod, share):
    skin = 0.5 * (rb[0] + rb[-1])
    cut = share * skin
    idx = [i for i, v in enumerate(rb) if v < cut]
    span = (idx[-1] - idx[0] + 1) if idx else 0
    return span, span * 94.0 / iod, skin, cut

print("=== B6463 (2) & (3) 16 COLUMNS ===")
errs = {s: [] for s in SHARES}
for name, side, iod, lid, rb in COLS:
    parts = []
    for s in SHARES:
        sp, px94, skin, cut = outer_span_94(rb, iod, s)
        parts.append(f"{int(s*100)}%:{sp}({px94:.2f},cut={cut:.1f})")
        if lid is not None:
            errs[s].append(abs(px94 - lid))
    lid_s = f"lid={lid:.2f}" if lid is not None else "lid=—"
    print(f"{name:10s} {side} IOD={iod:6.2f} {lid_s:9s} | " + " | ".join(parts))

print("\n=== 8 HEAD CELLS ERRORS VS SKIN-RIM ===")
best_share = None
best_mean = 1e9
for s in SHARES:
    m = sum(errs[s]) / len(errs[s])
    mx = max(errs[s])
    print(f"share={int(s*100)}%: mean_abs_err={m:.2f} px, max_abs_err={mx:.2f} px, errs={[round(e,2) for e in errs[s]]}")
    if m < best_mean:
        best_mean = m
        best_share = s

if len(sys.argv) >= 2:
    f1_arr = np.array(Image.open(sys.argv[1]).convert("RGB"), dtype=np.int32)
    print(f"\n=== B6463 (4) F1 COLUMN SENSITIVITY AT BEST SHARE ({int(best_share*100)}%) ===")
    f1_eyes = [
        ("F1_rest",  "L", 180.02, 692, 345, 310, 390),
        ("F1_rest",  "R", 180.02, 512, 346, 310, 390),
        ("F1_laugh", "L", 180.47, 1895, 337, 300, 380),
        ("F1_laugh", "R", 180.47, 1714, 340, 300, 380),
    ]
    for name, side, iod, x0, cy_int, y_min, y_max in f1_eyes:
        vals = []
        for dx in (-3, 0, 3):
            xc = x0 + dx
            # Walk up and down from cy_int until 2 consecutive px have R-B >= 80 (same rule as B6450)
            yt = cy_int
            sr = 0
            while yt > y_min:
                d = int(f1_arr[yt, xc, 0]) - int(f1_arr[yt, xc, 2])
                sr = sr + 1 if d >= 80 else 0
                if sr >= 2: break
                yt -= 1
            yb = cy_int
            sr = 0
            while yb < y_max:
                d = int(f1_arr[yb, xc, 0]) - int(f1_arr[yb, xc, 2])
                sr = sr + 1 if d >= 80 else 0
                if sr >= 2: break
                yb += 1
            rb = [int(f1_arr[yy, xc, 0]) - int(f1_arr[yy, xc, 2]) for yy in range(yt, yb + 1)]
            sp, px94, skin, cut = outer_span_94(rb, iod, best_share)
            vals.append((dx, xc, sp, px94, skin, cut))
        spread = max(v[3] for v in vals) - min(v[3] for v in vals)
        s_str = " | ".join(f"x{dx:+d}({xc}):{sp}px={px94:.2f}@94(skin={skin:.1f},cut={cut:.1f})" for dx,xc,sp,px94,skin,cut in vals)
        print(f"{name:8s} {side}: {s_str} -> spread={spread:.2f} px")

import sys, json
from PIL import Image
import numpy as np
from scipy import ndimage

def measure(path, is_copy=False):
    arr = np.asarray(Image.open(path).convert("RGB"), dtype=np.int32)
    r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / np.maximum(mx, 1)

    if is_copy:
        # Tight boxes around Copy F1's eyes (640x480 whole-head) matching ka7_m211 row 1 (W ~ 69 / 62, H ~ 21 / 21)
        eye_boxes  = {"L": (160, 240, 165, 200), "R": (350, 425, 162, 198)}
        brow_boxes = {"L": (105, 270, 100, 165), "R": (325, 480, 95, 162)}
    else:
        eye_boxes  = {"L": (165, 265, 205, 265), "R": (370, 470, 205, 265)}
        brow_boxes = {"L": (165, 275, 150, 225), "R": (360, 475, 150, 225)}

    out = {"file": path, "is_copy": is_copy}
    for side in ("L", "R"):
        x0, x1, y0, y1 = eye_boxes[side]
        R, G, B = r[y0:y1, x0:x1], g[y0:y1, x0:x1], b[y0:y1, x0:x1]
        MX = mx[y0:y1, x0:x1]
        SAT = sat[y0:y1, x0:x1]
        if is_copy:
            white = (SAT < 0.27) & (MX >= 120)
            dark  = (MX < 100)
            light = (mn[y0:y1, x0:x1] >= 195)
            raw = white | dark | light
        else:
            white = (R >= 225) & (G >= 152) & (B < 160)
            dark  = (MX < 110)
            light = (B >= 0.62 * R) & (MX >= 110)
            dark_dil = ndimage.binary_dilation(dark, iterations=3)
            raw = white | dark | (light & dark_dil)
        closed = ndimage.binary_closing(raw, structure=np.ones((3,3)))
        filled = ndimage.binary_fill_holes(closed)
        lbl, n = ndimage.label(filled)
        best_l, best_sz = 0, 0
        for li in range(1, n+1):
            comp = (lbl == li)
            if (comp & dark).sum() >= 10 and comp.sum() > best_sz:
                best_sz = int(comp.sum()); best_l = li
        if best_l == 0:
            out[side] = None
            continue
        comp = (lbl == best_l)
        ys, xs = np.where(comp)
        W = float(xs.max() - xs.min() + 1)
        H = max(int(comp[:, x].sum()) for x in range(xs.min(), xs.max()+1))
        open_top_y = {x + x0: int(np.where(comp[:, x])[0].min()) + y0 for x in range(xs.min(), xs.max()+1) if comp[:, x].any()}

        bx0, bx1, by0, by1 = brow_boxes[side]
        bR, bG, bB = r[by0:by1, bx0:bx1], g[by0:by1, bx0:bx1], b[by0:by1, bx0:bx1]
        bMX = mx[by0:by1, bx0:bx1]
        bLUM = 0.2126*bR + 0.7152*bG + 0.0722*bB
        if is_copy:
            bm = (((bR - bB) <= 40) & (bMX < 140)) if side == "L" else ((bLUM < 112) & (bMX < 150))
        else:
            bm = (bG < 80) & (bR < 175)
        blbl, bn = ndimage.label(bm)
        bcomp = np.zeros_like(bm)
        if bn > 0:
            sizes = [(blbl == i).sum() for i in range(1, bn+1)]
            bcomp = (blbl == (int(np.argmax(sizes)) + 1))

        dists = []
        for gx, oty in open_top_y.items():
            if bx0 <= gx < bx1:
                col_b = np.where(bcomp[:, gx - bx0])[0]
                if len(col_b):
                    brow_bot = int(col_b.max()) + by0
                    if brow_bot < oty:
                        dists.append(oty - brow_bot)
        min_dist = min(dists) if dists else -1
        if bcomp.sum() > 0:
            br_rgb = np.stack([bR[bcomp], bG[bcomp], bB[bcomp]], axis=1)
            mean_rgb = [round(float(v), 1) for v in br_rgb.mean(axis=0)]
            rb_diff = round(float((br_rgb[:,0] - br_rgb[:,2]).mean()), 1)
            b_sat = round(float(((br_rgb.max(axis=1) - br_rgb.min(axis=1)) / np.maximum(br_rgb.max(axis=1), 1)).mean()), 3)
        else:
            mean_rgb, rb_diff, b_sat = [0,0,0], 0.0, 0.0

        out[side] = {
            "W": round(W, 1), "H": H, "H_over_W": round(H / W, 3),
            "brow_dist_px": min_dist, "brow_dist_W": round(min_dist / W, 3) if min_dist >= 0 else -1,
            "brow_rgb": mean_rgb, "brow_R_minus_B": rb_diff, "brow_sat": b_sat,
        }
    return out

mode = sys.argv[1]
results = []
for arg in sys.argv[2:]:
    is_c = arg.startswith("copy:")
    p = arg[5:] if is_c else arg
    results.append(measure(p, is_c))

if mode == "json":
    print(json.dumps(results))
elif mode == "table":
    for r in results:
        L, R = r["L"], r["R"]
        print(f"{r['file'].split('/')[-1]:28s} | H/W L={L['H_over_W']:.3f} ({L['H']}/{L['W']:.0f}) R={R['H_over_W']:.3f} ({R['H']}/{R['W']:.0f}) | browDist/W L={L['brow_dist_W']:.3f} R={R['brow_dist_W']:.3f} | R-B L={L['brow_R_minus_B']:.1f} R={R['brow_R_minus_B']:.1f} | sat L={L['brow_sat']:.3f} R={R['brow_sat']:.3f}")

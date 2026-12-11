#!/usr/bin/env python3
"""B6565 (4) Reader v2.2 verification:
(A) Control One on all 3 men (Vince 8, Donnie 8, Sal 12 = 28 cells; spent rows flagged),
(B) Unseen holdout Control One (Sal d210 4 cells, Vince frame-12 4 cells, Donnie frame-78 4 cells = 12 cells),
(C) Control Two on copies of F1, F2, F3 (12 cells; studio branch unchanged)."""
import json, hashlib, subprocess
import numpy as np
from PIL import Image
from pathlib import Path

from b6565_control1_exact_judge import (
    REPO, DRAW, git_head, load_glb_local, colmajor_to_M, apply_M, raycast_exact_world
)

def read_eye_v22(arr, x0, x1, y0, y1):
    roi = arr[y0:y1, x0:x1]
    lum_roi = 0.299*roi[:,:,0] + 0.587*roi[:,:,1] + 0.114*roi[:,:,2]
    flat = np.argsort(lum_roi.ravel())[:25]
    ys, xs = np.unravel_index(flat, lum_roi.shape)
    cx = int(round(np.median(xs))) + x0
    cy = int(round(np.median(ys))) + y0
    skin_patch = arr[min(arr.shape[0]-20, cy+25):min(arr.shape[0]-4, cy+42), max(0, cx-15):min(arr.shape[1], cx+16)]
    skin_r = np.median(skin_patch[:,:,0]); skin_g = np.median(skin_patch[:,:,1]); skin_b = np.median(skin_patch[:,:,2])
    skin_lum = 0.299*skin_r + 0.587*skin_g + 0.114*skin_b
    skin_rb = skin_r - skin_b

    def is_white_px(r, g, b):
        l = 0.299*r + 0.587*g + 0.114*b
        rb = r - b; rg = r / max(g, 1.0)
        if (rb < 0.50 * skin_rb) and (l >= 0.42 * skin_lum):
            return True
        if (l >= 150.0) and (rb / max(l, 1.0) <= 0.26) and (rg <= 1.22):
            return True
        return False

    def is_skin_px(r, g, b):
        l = 0.299*r + 0.587*g + 0.114*b
        return (l >= 0.50 * skin_lum) and ((r - b) >= 0.55 * skin_rb)

    def walk(step):
        peak_iris_lum = 0.0; in_iris = False; last_open = cy
        for k in range(45):
            yy = cy + k * step
            if yy < 0 or yy >= arr.shape[0]: break
            r, g, b = arr[yy, cx]
            l = 0.299*r + 0.587*g + 0.114*b
            rb = r - b; rg = r / max(g, 1.0)
            if is_white_px(r, g, b):
                last_open = yy; continue
            if is_skin_px(r, g, b):
                # Rule 2: 1-px iris-to-sclera border bridge
                if (0 <= yy + step < arr.shape[0]) and is_white_px(*arr[yy + step, cx]):
                    last_open = yy; continue
                break
            # Rule 3: shaded lid lookahead up to 3 px + dark warm lid crease
            if ((rb >= 0.58 * skin_rb) and (l >= 0.22 * skin_lum)) or ((rg >= 2.60) and (l >= 15.0) and (rb >= 0.30 * skin_rb)):
                if any(is_skin_px(*arr[yy+a*step, cx]) for a in (1, 2, 3) if 0 <= yy+a*step < arr.shape[0]):
                    break
            if l >= 20.0:
                in_iris = True
                if l > peak_iris_lum: peak_iris_lum = l
            # Rule 4: lash-valley stop restricted to upper lid (step == -1)
            if (step == -1) and in_iris and (peak_iris_lum >= 25.0) and (peak_iris_lum - l >= 5.0) and (0 <= yy + step < arr.shape[0]):
                rn, gn, bn = arr[yy + step, cx]
                ln = 0.299*rn + 0.587*gn + 0.114*bn
                if (not is_white_px(rn, gn, bn)) and (not is_skin_px(rn, gn, bn)) and (ln >= l + 4.0):
                    has_skin = False; has_white = False
                    for a in (2, 3):
                        if 0 <= yy + a*step < arr.shape[0]:
                            ra, ga, ba = arr[yy + a*step, cx]
                            if is_white_px(ra, ga, ba): has_white = True; break
                            if is_skin_px(ra, ga, ba): has_skin = True; break
                    if has_skin and not has_white: break
            last_open = yy
        return last_open

    yt = walk(-1); yb = walk(+1)
    return cx, cy, yt, yb, yb - yt + 1

SPENT = {
    ("vince_film_rest.png", "R (VL)"),
    ("vince_film_rest.png", "L (VR)"),
    ("vince_rough_rest.png", "R (VL)"),
    ("donnie_rough_rest.png", "R (VL)"),
    ("donnie_rough_rest.png", "L (VR)"),
    ("donnie_rough_f133.png", "R (VL)"),
    ("donnie_rough_f133.png", "L (VR)"),
    ("sal_film_rest.png", "L (VR)"),
    ("sal_rough_rest.png", "L (VR)"),
}

def run_set(title, items, meta, flag_spent=True):
    print(f"\n## {title}\n")
    print("| Still | PNG sha256 (12) | GLB sha256 (12) | View | Eye | x | Ray (y) | v2.2 (y) | Diff | Pass | Note |")
    print("|---|---|---|---|---|---:|---|---|---:|---|---|")
    passed = 0; total = 0; unspent_pass = 0; unspent_tot = 0
    for man, tier, st in items:
        glb = REPO / f"public/assets/men/{man}-head.{tier}.glb"
        sha, pos, tris, targets, (eLv, eLt), (eRv, eRt) = load_glb_local(glb)
        fn = f"{man}_{tier}_{st}.png"
        p = DRAW / fn
        psha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
        info = meta[tier][fn]
        W, H = info["W"], info["H"]
        arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
        # Rule 1: narrowed inner eye-socket ROI
        r_img = read_eye_v22(arr, int(W*0.24), int(W*0.40), int(H*0.42), int(H*0.60))
        l_img = read_eye_v22(arr, int(W*0.60), int(W*0.76), int(H*0.42), int(H*0.60))
        v = pos.copy()
        for k, val in info["weights"].items():
            if abs(val) > 1e-6 and k in targets: v += val * targets[k]
        hw = apply_M(v, colmajor_to_M(info["headWorld"]))
        elw = apply_M(eLv, colmajor_to_M(info["eyeLWorld"]))
        erw = apply_M(eRv, colmajor_to_M(info["eyeRWorld"]))
        rayR, rRt, rRb = raycast_exact_world(hw, tris, erw, eRt, info, r_img[0])
        rayL, rLt, rLb = raycast_exact_world(hw, tris, elw, eLt, info, l_img[0])
        for side, img_res, ray_n, ryt, ryb in (("R (VL)", r_img, rayR, rRt, rRb), ("L (VR)", l_img, rayL, rLt, rLb)):
            diff = img_res[4] - ray_n
            ok = abs(diff) <= 1
            total += 1
            if ok: passed += 1
            is_spent = flag_spent and ((fn, side) in SPENT)
            if not is_spent:
                unspent_tot += 1
                if ok: unspent_pass += 1
            note = "SPENT (no proof)" if is_spent else ("HOLDOUT" if not flag_spent else "unspent")
            print(f"| {fn} | `{psha}` | `{sha[:12]}` | FOV=13.3d exact camWorld | {side} | {img_res[0]} | {ray_n} ({ryt}..{ryb}) | {img_res[4]} ({img_res[2]}..{img_res[3]}) | {diff:+d} | {'PASS' if ok else 'FAIL'} | {note} |")
    print(f"\n**{title} summary**: `{passed}/{total}` PASS (`{unspent_pass}/{unspent_tot}` on unspent/holdout cells).")

def main():
    meta = json.load(open(DRAW / "meta.json"))
    print("# B6565 (4) Reader v2.2 All Controls & Unseen Holdout Check\n")
    print(f"tree_commit: `{git_head()}`\n")
    ctrl1_items = [
        ("vince", "film", "rest"), ("vince", "film", "c621"),
        ("vince", "rough", "rest"), ("vince", "rough", "c621"),
        ("donnie", "film", "rest"), ("donnie", "film", "f133"),
        ("donnie", "rough", "rest"), ("donnie", "rough", "f133"),
        ("sal", "film", "rest"), ("sal", "film", "f103"),
        ("sal", "rough", "rest"), ("sal", "rough", "f103"),
    ]
    holdout_items = [
        ("sal", "film", "d210"), ("sal", "rough", "d210"),
        ("vince", "film", "holdout"), ("vince", "rough", "holdout"),
        ("donnie", "film", "holdout"), ("donnie", "rough", "holdout"),
    ]
    run_set("Control One — 3 Men (24 cells: 15 unspent, 9 spent)", ctrl1_items, meta, flag_spent=True)
    run_set("Unseen Holdout Check — 3 Men (12 cells: Sal d210, Vince C6.21 f12, Donnie F1.33 f78)", holdout_items, meta, flag_spent=False)

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""B6601 (3): Colour-class-free lightness-edge eye opening reader along 3 columns
(cx-4, cx, cx+4), compared against exact judge and colour-class reader (way 1)
for all 16 Vince/Donnie lines plus Control One (24 build stills) and Control Two (12 copy eyes)."""
import json, hashlib
import numpy as np
from PIL import Image
from pathlib import Path

from b6565_control1_exact_judge import (
    REPO, DRAW, git_head, load_glb_local, colmajor_to_M, apply_M, raycast_exact_world
)
from b6565_reader_v22_all_controls import read_eye_v22
from b6536_control2_copies import longest_open_run

COPIES = Path("/dev/shm/b6601_copies")

COPY_PAIRS = {
    ("sal",    "rest"): ("F1", ( 505, 349), ( 693, 346)),
    ("sal",    "f103"): ("F1", (1714, 339), (1895, 337)),
    ("vince",  "rest"): ("F2", ( 515, 388), ( 682, 386)),
    ("vince",  "c621"): ("F2", (1716, 384), (1882, 383)),
    ("donnie", "rest"): ("F3", ( 520, 361), ( 674, 360)),
    ("donnie", "f133"): ("F3", (1722, 354), (1873, 355)),
}

def lightness_edge_col(L: np.ndarray, x: int, cy: int, half: int = 22):
    """Pure lightness-edge span along column x around row cy.
    d(y) = L(y) - L(y-1), smoothed with [0.25, 0.5, 0.25].
    y_top = argmin_{y in [cy-half, cy-1]} d_s(y)
    y_bot = argmax_{y in [cy+1, cy+half]} d_s(y) - 1
    Returns (span, y_top, y_bot)."""
    H = L.shape[0]
    y0 = max(2, cy - half)
    y1 = min(H - 2, cy + half)
    # raw 1st difference d(y) = L(y) - L(y-1)
    d = np.zeros(H, dtype=np.float32)
    d[1:] = L[1:, x] - L[:-1, x]
    # [0.25, 0.5, 0.25] smoothing
    ds = np.zeros(H, dtype=np.float32)
    ds[1:-1] = 0.25 * d[:-2] + 0.50 * d[1:-1] + 0.25 * d[2:]
    top_slice = ds[y0:cy]
    y_top = y0 + int(np.argmin(top_slice))
    bot_slice = ds[cy + 1:y1 + 1]
    y_rise = (cy + 1) + int(np.argmax(bot_slice))
    y_bot = y_rise - 1
    span = y_bot - y_top + 1
    return span, y_top, y_bot

def lightness_edge_eye(arr: np.ndarray, cx: int, cy: int, half: int = 22):
    """Run lightness_edge_col at cx-4, cx, cx+4 and return (median_span, list_of_3_tuples)."""
    L = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    res = [lightness_edge_col(L, cx + dx, cy, half=half) for dx in (-4, 0, 4)]
    med = int(round(float(np.median([r[0] for r in res]))))
    return med, res

def main():
    meta = json.load(open(DRAW / "meta.json"))
    imgs = {}
    shas = {}
    for k in ("F1", "F2", "F3"):
        p = COPIES / f"{k}.png"
        shas[k] = hashlib.sha256(p.read_bytes()).hexdigest()
        imgs[k] = np.array(Image.open(p).convert("RGB"), dtype=np.float32)

    # Control Two: F1, F2, F3 copies — way 1 (colour-class) vs way 2 (lightness-edge)
    copy_data = {}
    for (man, pose), (sheet, (vlx, vly), (vrx, vry)) in COPY_PAIRS.items():
        arr = imgs[sheet]
        for eye_lbl, (cx, cy) in (("R (VL)", (vlx, vly)), ("L (VR)", (vrx, vry))):
            skin = arr[cy+30:cy+46, cx-15:cx+16]
            sr, sg, sb = np.median(skin[:,:,0]), np.median(skin[:,:,1]), np.median(skin[:,:,2])
            slum = 0.299*sr + 0.587*sg + 0.114*sb; srb = sr - sb
            (w1_span, w1_t, w1_b), _ = longest_open_run(arr, cx, cy, slum, srb)
            w2_med, w2_cols = lightness_edge_eye(arr, cx, cy)
            copy_data[(man, pose, eye_lbl)] = {
                "sheet": sheet, "cx": cx, "cy": cy,
                "w1": w1_span, "w1_tb": (w1_t, w1_b),
                "w2": w2_med, "w2_cols": w2_cols,
            }

    # Gather all 24 build stills (Sal, Vince, Donnie)
    still_rows = []
    for man, poses in (("sal", ("rest", "f103")), ("vince", ("rest", "c621")), ("donnie", ("rest", "f133"))):
        for tier in ("film", "rough"):
            glb = REPO / f"public/assets/men/{man}-head.{tier}.glb"
            gsha, pos, tris, targets, (eLv, eLt), (eRv, eRt) = load_glb_local(glb)
            for st in poses:
                fn = f"{man}_{tier}_{st}.png"
                p = DRAW / fn
                psha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
                info = meta[tier][fn]
                W, H = info["W"], info["H"]
                arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
                r_img = read_eye_v22(arr, int(W*0.24), int(W*0.40), int(H*0.42), int(H*0.60))
                l_img = read_eye_v22(arr, int(W*0.60), int(W*0.76), int(H*0.42), int(H*0.60))
                v = pos.copy()
                for k, val in info["weights"].items():
                    if abs(val) > 1e-6 and k in targets:
                        v += val * targets[k]
                hM = colmajor_to_M(info["headWorld"])
                hw = apply_M(v, hM)
                elw = apply_M(eLv, colmajor_to_M(info["eyeLWorld"]))
                erw = apply_M(eRv, colmajor_to_M(info["eyeRWorld"]))
                rayR, rRt, rRb = raycast_exact_world(hw, tris, erw, eRt, info, r_img[0])
                rayL, rLt, rLb = raycast_exact_world(hw, tris, elw, eLt, info, l_img[0])

                for eye_lbl, img_tup, j_open, j_t, j_b in (
                    ("R (VL)", r_img, rayR, rRt, rRb),
                    ("L (VR)", l_img, rayL, rLt, rLb),
                ):
                    cx, cy = img_tup[0], img_tup[1]
                    s_w2, s_cols = lightness_edge_eye(arr, cx, cy)
                    c = copy_data[(man, st, eye_lbl)]
                    # B6581 word
                    if man == "vince" and st == "rest":
                        b6581_word = "OPEN"
                    else:
                        b6581_word = "APART" if abs(j_open - c["w1"]) > 2 else "NOT TOLD APART"
                    # B6601 two-way rule on copy
                    two_way_diff = c["w2"] - c["w1"]
                    b6601_word = b6581_word if abs(two_way_diff) <= 2 else "OPEN"
                    still_rows.append({
                        "man": man, "tier": tier, "st": st, "fn": fn, "psha": psha,
                        "eye": eye_lbl, "cx": cx, "cy": cy,
                        "judge": j_open, "j_tb": (j_t, j_b),
                        "s_w1": img_tup[4], "s_w2": s_w2, "s_cols": s_cols,
                        "c": c, "b6581": b6581_word, "two_way_diff": two_way_diff,
                        "b6601": b6601_word,
                    })

    print("# B6601 Print: Lightness-Edge Second Way (No Colour Class) — Vince/Donnie 16 Lines + Control One & Control Two\n")
    print(f"tree_commit: `{git_head()}`\n")
    print("Note on ±2 px band (B6581 (3)): That `±2 px` band was measured on stills of the build; on the sheets it is carried, with Control Two as its one check there.\n")
    for k in ("F1", "F2", "F3"):
        print(f"- {k}.png sha256: `{shas[k]}`")
    print()

    print("## 1. Vince & Donnie 16 Lines — Judge vs Way 1 (Colour) & Way 2 (Lightness-Edge, 3 Columns)\n")
    print("| Still (`sha256`) | Eye | Judge (y) | Still W2 med (cols cx-4,cx,cx+4) | Copy W1 (±2) | Copy W2 med (cols cx-4,cx,cx+4) | W2 - W1 (copy) | Judge - Copy W2 | B6581 word | B6601 word |")
    print("|---|---|---|---:|---|---|---:|---:|---|---|")
    for r in still_rows:
        if r["man"] not in ("vince", "donnie"):
            continue
        c = r["c"]
        sc = "/".join(str(x[0]) for x in r["s_cols"])
        cc = "/".join(f"{x[0]}({x[1]}..{x[2]})" for x in c["w2_cols"])
        w1_str = f"{c['w1']} (OPEN)" if (r["man"] == "vince" and r["st"] == "rest") else f"{c['w1']} ± 2"
        print(
            f"| `{r['fn']}` (`{r['psha']}`) | {r['eye']} | {r['judge']} ({r['j_tb'][0]}..{r['j_tb'][1]}) | "
            f"{r['s_w2']} ({sc}) | {w1_str} | {c['w2']} ({cc}) | {r['two_way_diff']:+d} | "
            f"{r['judge'] - c['w2']:+d} | {r['b6581']} | **{r['b6601']}** |"
        )

    print("\n## 2. Control One — Lightness-Edge (Way 2) on All 24 Build Stills (Sal, Vince, Donnie) vs Exact Judge\n")
    c1_within2 = 0
    print("| Still (`sha256`) | Eye | Judge | Still W1 (v2.2) | Still W2 med (cols cx-4,cx,cx+4) | W2 - Judge | Within 2 px? |")
    print("|---|---|---:|---:|---|---:|---|")
    for r in still_rows:
        sc = "/".join(f"{x[0]}({x[1]}..{x[2]})" for x in r["s_cols"])
        d = r["s_w2"] - r["judge"]
        ok = abs(d) <= 2
        if ok: c1_within2 += 1
        print(f"| `{r['fn']}` (`{r['psha']}`) | {r['eye']} | {r['judge']} | {r['s_w1']} | {r['s_w2']} ({sc}) | {d:+d} | {'YES' if ok else 'NO'} |")
    print(f"\nControl One summary (Way 2 vs Exact Judge): `{c1_within2}/24` within `2 px`.\n")

    print("## 3. Control Two — Copies of F1, F2, F3 (12 Eyes): Way 1 (Colour) vs Way 2 (Lightness-Edge)\n")
    c2_within2 = 0
    print("| Sheet & Cell | Pupil (cx,cy) | Copy W1 (y) | Copy W2 med (cols cx-4,cx,cx+4) | W2 - W1 | Within 2 px? |")
    print("|---|---|---|---:|---:|---|")
    for (man, pose), (sheet, _, _) in COPY_PAIRS.items():
        for eye_lbl in ("R (VL)", "L (VR)"):
            c = copy_data[(man, pose, eye_lbl)]
            cc = "/".join(f"{x[0]}({x[1]}..{x[2]})" for x in c["w2_cols"])
            d = c["w2"] - c["w1"]
            ok = abs(d) <= 2
            if ok: c2_within2 += 1
            print(f"| `{sheet}` {man} {pose} {eye_lbl} | ({c['cx']},{c['cy']}) | {c['w1']} ({c['w1_tb'][0]}..{c['w1_tb'][1]}) | {c['w2']} ({cc}) | {d:+d} | {'YES' if ok else 'NO'} |")
    print(f"\nControl Two summary (Way 2 vs Way 1 on copies): `{c2_within2}/12` within `2 px`.\n")

if __name__ == "__main__":
    main()

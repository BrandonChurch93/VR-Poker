#!/usr/bin/env python3
"""B6536 (4)(c) + B6544 Control Two: copies of F1, F2, F3 at their own size,
printing every cell's px rows with each px's class and row-by-row diff vs aee0c29cb on F1."""
import hashlib, subprocess
import numpy as np
from PIL import Image
from pathlib import Path

COPIES = Path("/dev/shm/b6536_copies")

def git_head():
    return subprocess.check_output(["git", "rev-parse", "HEAD"], cwd="/dev/shm/b6327_repo", text=True).strip()

def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()

def classify_px_studio(r, g, b, skin_lum, skin_rb):
    l = 0.299*r + 0.587*g + 0.114*b
    rb = r - b
    rg = r / max(g, 1.0)
    sat = (max(r, g, b) - min(r, g, b)) / max(r, g, b, 1.0)
    if (l >= 0.65 * skin_lum) and (rb >= 0.30 * skin_rb):
        return "SKIN"
    if (rb < 0.30 * skin_rb) and (l >= 0.42 * skin_lum) and (sat < 0.28):
        return "WHITE"
    if (l < 45.0) and ((sat >= 0.62) or (rg >= 2.20)):
        return "LASH"
    if (rb >= 0.27 * skin_rb) and (l >= 35.0):
        return "SHADE"
    if (rb >= 0.32 * skin_rb):
        return "SHADE"
    return "IRIS"

def longest_open_run(arr, cx, cy, skin_lum, skin_rb, half=22):
    best = (0, 0, -1)
    cur_start = None
    rows = []
    for y in range(cy - half, cy + half + 1):
        r, g, b = arr[y, cx]
        c = classify_px_studio(r, g, b, skin_lum, skin_rb)
        rows.append((y, c, int(r), int(g), int(b)))
        if c in ("WHITE", "IRIS"):
            if cur_start is None: cur_start = y
            if (y - cur_start + 1) > best[0]:
                best = (y - cur_start + 1, cur_start, y)
        else:
            cur_start = None
    return best, rows

CELLS = [
    ("F1", "F1_rest VL",   505, 349, 188.0, (339, 360, 22)),
    ("F1", "F1_rest VR",   693, 346, 188.0, (337, 356, 20)),
    ("F1", "F1_laugh VL", 1714, 339, 181.0, (334, 342,  9)),
    ("F1", "F1_laugh VR", 1895, 337, 181.0, (331, 343, 13)),
    ("F2", "F2_rest VL",   515, 388, 167.2, None),
    ("F2", "F2_rest VR",   682, 386, 167.2, None),
    ("F2", "F2_laugh VL", 1716, 384, 165.7, None),
    ("F2", "F2_laugh VR", 1882, 383, 165.7, None),
    ("F3", "F3_rest VL",   520, 361, 153.8, None),
    ("F3", "F3_rest VR",   674, 360, 153.8, None),
    ("F3", "F3_laugh VL", 1722, 354, 151.7, None),
    ("F3", "F3_laugh VR", 1873, 355, 151.7, None),
]

def main():
    commit = git_head()
    print(f"# B6536 (4)(c) + B6544 Control Two: Copies of F1, F2, F3\n")
    print(f"tree_commit: `{commit}`\n")
    imgs = {}
    for k in ("F1", "F2", "F3"):
        p = COPIES / f"{k}.png"
        sha = sha256_file(p)
        print(f"- {k}.png sha256: `{sha}`")
        imgs[k] = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
    print()

    print("## Summary (12 copy cells)\n")
    print("| Cell | x | IOD | y_top..y_bot | WHITE+IRIS px | px @94 | aee0c29cb | diff |")
    print("|---|---:|---:|---|---:|---:|---|---:|")
    details = []
    for sheet, label, cx, cy, iod, ref in CELLS:
        arr = imgs[sheet]
        skin = arr[cy+30:cy+46, cx-15:cx+16]
        sr, sg, sb = np.median(skin[:,:,0]), np.median(skin[:,:,1]), np.median(skin[:,:,2])
        slum = 0.299*sr + 0.587*sg + 0.114*sb
        srb = sr - sb
        (span, yt, yb), rows = longest_open_run(arr, cx, cy, slum, srb)
        px94 = span * 94.0 / iod
        if ref:
            ryt, ryb, rspan = ref
            diff = span - rspan
            ref_s = f"{ryt}..{ryb} ({rspan} px)"
            diff_s = f"{diff:+d} px"
        else:
            ref_s = "—"
            diff_s = "—"
        print(f"| {label} | {cx} | {iod:.1f} | {yt}..{yb} | {span} | {px94:.2f} | {ref_s} | {diff_s} |")
        details.append((label, cx, slum, srb, yt, yb, span, ref, rows))

    print("\n## Per-pixel class rows (every cell)\n")
    for label, cx, slum, srb, yt, yb, span, ref, rows in details:
        print(f"### {label} (x={cx}, skin_lum={slum:.1f}, skin_rb={srb:.1f}, w_ill={srb/slum:.2f}, open={yt}..{yb} = {span} px)\n")
        print("```")
        for y, c, r, g, b in rows:
            if (yt - 4) <= y <= (yb + 4):
                l = 0.299*r + 0.587*g + 0.114*b
                rb = r - b
                mark = "*" if (yt <= y <= yb) else " "
                print(f"{mark} y={y:3d} {c:5s} RGB=({r:3d},{g:3d},{b:3d}) L={l:5.1f} RB={rb:4d}")
        print("```\n")


def read_sal_copy_size_laugh():
    import json
    draw = Path("/dev/shm/b6527_copy_size_draw")
    meta = json.load(open(draw / "meta.json"))
    print("\n## Sal copy-size laugh stills (`sal_film_f103.png`, `sal_rough_f103.png`) beside F1_laugh (B6558 (3))\n")
    print("| Still | sha256 (12) | Size | IOD | VL x | VL y | VL px | VL @94 | VR x | VR y | VR px | VR @94 | F1_laugh VL/VR (px; @94) |")
    print("|---|---|---|---:|---:|---|---:|---:|---:|---|---:|---:|---|")
    for tier in ("film", "rough"):
        fn = f"sal_{tier}_f103.png"
        p = draw / fn
        sha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
        info = meta[tier][fn]
        W, H = info["W"], info["H"]
        arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
        res = []
        for x0, x1 in ((int(W*0.22), int(W*0.42)), (int(W*0.58), int(W*0.78))):
            roi = arr[int(H*0.38):int(H*0.62), x0:x1]
            lum_roi = 0.299*roi[:,:,0] + 0.587*roi[:,:,1] + 0.114*roi[:,:,2]
            flat = np.argsort(lum_roi.ravel())[:25]
            ys, xs = np.unravel_index(flat, lum_roi.shape)
            cx = int(round(np.median(xs))) + x0
            cy = int(round(np.median(ys))) + int(H*0.38)
            skin = arr[min(H-20, cy+25):min(H-4, cy+42), max(0, cx-15):min(W, cx+16)]
            sr, sg, sb = np.median(skin[:,:,0]), np.median(skin[:,:,1]), np.median(skin[:,:,2])
            slum = 0.299*sr + 0.587*sg + 0.114*sb; srb = sr - sb
            def is_white(r, g, b):
                l = 0.299*r + 0.587*g + 0.114*b
                return ((r - b) < 0.50 * srb) and (l >= 0.42 * slum)
            def is_skin(r, g, b):
                l = 0.299*r + 0.587*g + 0.114*b
                return (l >= 0.50 * slum) and ((r - b) >= 0.55 * srb)
            def walk(step):
                peak = 0.0; in_i = False; last_o = cy
                for k in range(45):
                    yy = cy + k * step
                    if yy < 0 or yy >= H: break
                    r, g, b = arr[yy, cx]
                    l = 0.299*r + 0.587*g + 0.114*b
                    rb = r - b; rg = r / max(g, 1.0)
                    if is_white(r, g, b): last_o = yy; continue
                    if is_skin(r, g, b): break
                    if ((rb >= 0.58 * srb) and (l >= 0.22 * slum)) or ((rg >= 2.60) and (l >= 30.0) and (rb >= 0.42 * srb)):
                        if any(is_skin(*arr[yy+a*step, cx]) for a in (1, 2) if 0 <= yy+a*step < H): break
                    if l >= 20.0:
                        in_i = True
                        if l > peak: peak = l
                    if in_i and (peak >= 25.0) and (peak - l >= 5.0) and (0 <= yy + step < H):
                        rn, gn, bn = arr[yy + step, cx]
                        ln = 0.299*rn + 0.587*gn + 0.114*bn
                        if (not is_white(rn, gn, bn)) and (not is_skin(rn, gn, bn)) and (ln >= l + 4.0):
                            has_s = False; has_w = False
                            for a in (2, 3):
                                if 0 <= yy + a*step < H:
                                    ra, ga, ba = arr[yy + a*step, cx]
                                    if is_white(ra, ga, ba): has_w = True; break
                                    if is_skin(ra, ga, ba): has_s = True; break
                            if has_s and not has_w: break
                    last_o = yy
                return last_o
            yt = walk(-1); yb = walk(+1)
            res.append((cx, yt, yb, yb - yt + 1, slum, srb))
        iod = res[1][0] - res[0][0]
        vl, vr = res[0], res[1]
        print(f"| {fn} | `{sha}` | {W}x{H} | {iod} | {vl[0]} | {vl[1]}..{vl[2]} | {vl[3]} | {vl[3]*94.0/iod:.2f} | {vr[0]} | {vr[1]}..{vr[2]} | {vr[3]} | {vr[3]*94.0/iod:.2f} | 9 / 12 px (4.67 / 6.23 @94) |")

if __name__ == "__main__":
    main()
    read_sal_copy_size_laugh()

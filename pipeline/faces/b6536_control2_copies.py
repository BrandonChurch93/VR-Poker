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

if __name__ == "__main__":
    main()

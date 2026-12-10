# B5937 (3) drawn upper-tooth px touching cigar px bar (committed before any shift).
# Usage: python3 pipeline/faces/measure_b5937_cigar_tooth_touch.py <cells_dir> <prefix> <f1_copy_path>
# Example: python3 pipeline/faces/measure_b5937_cigar_tooth_touch.py /dev/shm/b5915_cells trial /dev/shm/tmp_f1.png
import sys
import os
from collections import deque
import numpy as np
from PIL import Image

MAX_TOUCH_PX = 12
CROP_LAUGH = (1352, 0, 2248, 896)


def keep_largest_component(mask, min_size=100):
    h, w = mask.shape
    vis = np.zeros((h, w), dtype=bool)
    best = None
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not vis[y, x]:
                q = deque([(y, x)])
                vis[y, x] = True
                pts = []
                while q:
                    cy, cx = q.popleft()
                    pts.append((cy, cx))
                    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not vis[ny, nx]:
                            vis[ny, nx] = True
                            q.append((ny, nx))
                if len(pts) >= min_size and (best is None or len(pts) > len(best)):
                    best = pts
    out = np.zeros_like(mask)
    if best:
        for py, px in best:
            out[py, px] = True
    return out


def measure_touch(im_arr, roi):
    x0, y0, x1, y1 = roi
    sub = im_arr[y0:y1, x0:x1].astype(np.int32)
    R, G, B = sub[:, :, 0], sub[:, :, 1], sub[:, :, 2]
    lum = 0.2126 * R + 0.7152 * G + 0.0722 * B

    tooth_raw = (lum >= 100) & (B >= 78) & ((R - G) <= 40) & ((G - B) <= 42)
    cigar_raw = (
        (lum >= 18)
        & (lum <= 98)
        & (R >= 28)
        & (G <= 86)
        & (B <= 52)
        & ((R - B) >= 20)
        & ((R - G) >= 16)
        & ((R - G) <= 53)
        & ((G - B) >= 8)
    )
    cigar = keep_largest_component(cigar_raw, min_size=100)
    c_ys, c_xs = np.where(cigar)
    c_cx = float(c_xs.mean()) if len(c_xs) else 9999.0

    h, w = tooth_raw.shape
    vis_t = np.zeros((h, w), dtype=bool)
    tooth = np.zeros_like(tooth_raw)
    for y in range(h):
        for x in range(w):
            if tooth_raw[y, x] and not vis_t[y, x]:
                q = deque([(y, x)])
                vis_t[y, x] = True
                pts = []
                while q:
                    cy, cx = q.popleft()
                    pts.append((cy, cx))
                    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and tooth_raw[ny, nx] and not vis_t[ny, nx]:
                            vis_t[ny, nx] = True
                            q.append((ny, nx))
                if len(pts) >= 25:
                    mx = sum(p[1] for p in pts) / len(pts)
                    my = sum(p[0] for p in pts) / len(pts)
                    if mx < c_cx and my < h * 0.65:
                        for py, px in pts:
                            tooth[py, px] = True

    cd = np.zeros_like(cigar)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            ys0, ys1 = max(0, -dy), min(h, h - dy)
            xs0, xs1 = max(0, -dx), min(w, w - dx)
            cd[ys0 + dy : ys1 + dy, xs0 + dx : xs1 + dx] |= cigar[ys0:ys1, xs0:xs1]

    touch = tooth & cd
    return int(tooth.sum()), int(cigar.sum()), int(touch.sum())


def main():
    cells_dir, prefix, f1_copy_path = sys.argv[1:4]
    f1 = (
        Image.open(f1_copy_path)
        .convert("RGB")
        .crop(CROP_LAUGH)
        .resize((640, 640), Image.Resampling.LANCZOS)
    )
    ft, fc, fk = measure_touch(np.asarray(f1), (255, 360, 405, 405))
    print(f"MEASURED B5937(3) F1_copy_smile_640: toothPx={ft} cigarPx={fc} touchPx={fk} (bar <= {MAX_TOUCH_PX})")

    failures = []
    for tier in ("film", "rough"):
        for pose in ("smile", "laugh"):
            path = os.path.join(cells_dir, f"{prefix}_{tier}_{pose}_close.png")
            im = np.asarray(Image.open(path).convert("RGB"))
            t, c, k = measure_touch(im, (260, 435, 440, 490))
            status = "PASS" if k <= MAX_TOUCH_PX else "FAIL"
            print(f"MEASURED B5937(3) {tier}_{pose}: toothPx={t} cigarPx={c} touchPx={k} (bar <= {MAX_TOUCH_PX}) [{status}]")
            if k > MAX_TOUCH_PX:
                failures.append(f"{tier}_{pose}: touchPx={k} > {MAX_TOUCH_PX}")

    if failures:
        print("RED:", "; ".join(failures), file=sys.stderr)
        sys.exit(1)
    print("GREEN: all 4 cells <= bar")


if __name__ == "__main__":
    main()

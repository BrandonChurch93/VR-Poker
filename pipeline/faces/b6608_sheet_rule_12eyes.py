#!/usr/bin/env python3
"""B6608 (4): One proposed rule in words for the two edges of a painted eye's opening
on a sheet face, marked on a single 8x contact sheet of all 12 copy eyes (F1, F2, F3)
with W1 (colour-class) and W2 (lightness-edge) printed beside each eye."""
import hashlib
import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path

from b6536_control2_copies import longest_open_run
from b6601_lightness_edge_read import lightness_edge_eye

REPO = Path("/dev/shm/b6327_repo")
COPIES = Path("/dev/shm/b6608_copies")
OUT_PNG = REPO / "pipeline/faces/b6608_12_copy_eyes_rule_8x.png"

CELLS = [
    # Row 0: Sal F1
    ("F1 rest VL",  "F1",  505, 349),
    ("F1 rest VR",  "F1",  693, 346),
    ("F1 laugh VL", "F1", 1714, 339),
    ("F1 laugh VR", "F1", 1895, 337),
    # Row 1: Vince F2
    ("F2 rest VL",  "F2",  515, 388),
    ("F2 rest VR",  "F2",  682, 386),
    ("F2 laugh VL", "F2", 1716, 384),
    ("F2 laugh VR", "F2", 1882, 383),
    # Row 2: Donnie F3
    ("F3 rest VL",  "F3",  520, 361),
    ("F3 rest VR",  "F3",  674, 360),
    ("F3 laugh VL", "F3", 1722, 354),
    ("F3 laugh VR", "F3", 1873, 355),
]

def proposed_rule(arr: np.ndarray, cx: int, cy: int):
    """Proposed half-way lightness rule on column x=cx:
    1. L_dark = min L in [cy-5, cy+5].
    2. L_top = max L in [cy-22, cy-6] (at y_top_peak); L_bot = max L in [cy+6, cy+24] (at y_bot_peak).
    3. Upper edge (lower edge of upper lash band):
       Walk downward from y_top_peak to cy; find first y_u with L(y_u) < (L_top + L_dark)/2.
       If y_u+1 is a local dark trough (L(y_u+1) < L(y_u) and L(y_u+1) < L(y_u+2)),
       that trough is the upper lash core and TOP = y_u + 2; else TOP = y_u + 1.
    4. Lower edge (upper edge of lower lid):
       Walk upward from y_bot_peak to cy; find first y_b with L(y_b) < (L_bot + L_dark)/2.
       BOT = y_b.
    Returns (span, TOP, BOT, L_dark, L_top, L_bot)."""
    L = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    col = L[:, cx]
    L_dark = float(np.min(col[cy - 5 : cy + 6]))
    top_win = col[cy - 22 : cy - 5]
    y_top_peak = (cy - 22) + int(np.argmax(top_win))
    L_top = float(col[y_top_peak])
    bot_win = col[cy + 6 : cy + 25]
    y_bot_peak = (cy + 6) + int(np.argmax(bot_win))
    L_bot = float(col[y_bot_peak])

    mid_top = 0.5 * (L_top + L_dark)
    y_u = y_top_peak
    for y in range(y_top_peak, cy + 1):
        if col[y] < mid_top:
            y_u = y
            break
    if col[y_u + 1] < col[y_u] and col[y_u + 1] < col[y_u + 2]:
        y_top = y_u + 2
    else:
        y_top = y_u + 1

    mid_bot = 0.5 * (L_bot + L_dark)
    y_b = y_bot_peak
    for y in range(y_bot_peak, cy - 1, -1):
        if col[y] < mid_bot:
            y_b = y
            break
    y_bot = y_b
    return y_bot - y_top + 1, y_top, y_bot, L_dark, L_top, L_bot

def main():
    imgs = {}
    shas = {}
    for k in ("F1", "F2", "F3"):
        p = COPIES / f"{k}.png"
        shas[k] = hashlib.sha256(p.read_bytes()).hexdigest()
        imgs[k] = np.array(Image.open(p).convert("RGB"), dtype=np.float32)

    scale = 8
    half_x = 26
    half_y = 20
    pad_left = 104
    pad_right = 24
    pad_top = 46
    pad_bot = 24
    gap_x = 18
    gap_y = 22
    w_panel = (2 * half_x + 1) * scale + pad_left + pad_right
    h_panel = (2 * half_y + 1) * scale + pad_top + pad_bot
    canvas = Image.new("RGB", (w_panel * 4 + gap_x * 3, h_panel * 3 + gap_y * 2), (24, 24, 24))
    draw = ImageDraw.Draw(canvas)

    print("# B6608 (4) Proposed Sheet-Face Eye Opening Rule — All 12 Copy Eyes\n")
    for k in ("F1", "F2", "F3"):
        print(f"- {k}.png sha256: `{shas[k]}`")
    print()
    print("| Eye | x | Rule span (TOP..BOT) | W1 (colour) | W2 (lightness-edge) | L_dark / L_top / L_bot |")
    print("|---|---:|---|---:|---:|---|")

    for idx, (label, k, cx, cy) in enumerate(CELLS):
        arr = imgs[k]
        r_span, r_top, r_bot, l_dark, l_top, l_bot = proposed_rule(arr, cx, cy)
        # W1
        skin = arr[cy+30:cy+46, cx-15:cx+16]
        sr, sg, sb = np.median(skin[:,:,0]), np.median(skin[:,:,1]), np.median(skin[:,:,2])
        slum = 0.299*sr + 0.587*sg + 0.114*sb; srb = sr - sb
        (w1_span, w1_t, w1_b), _ = longest_open_run(arr, cx, cy, slum, srb)
        # W2
        w2_span, _ = lightness_edge_eye(arr, cx, cy)

        print(f"| {label} | {cx} | **{r_span}** ({r_top}..{r_bot}) | {w1_span} ({w1_t}..{w1_b}) | {w2_span} | {l_dark:.0f} / {l_top:.0f} / {l_bot:.0f} |")

        row_i = idx // 4
        col_i = idx % 4
        ox = col_i * (w_panel + gap_x)
        oy = row_i * (h_panel + gap_y)

        x0 = cx - half_x
        x1 = cx + half_x + 1
        y0 = cy - half_y
        y1 = cy + half_y
        sub = arr[y0:y1+1, x0:x1].astype(np.uint8)
        im_big = Image.fromarray(sub, mode="RGB").resize(
            (sub.shape[1] * scale, sub.shape[0] * scale), resample=Image.NEAREST
        )
        canvas.paste(im_big, (ox + pad_left, oy + pad_top))

        # Two-line crisp ASCII header
        draw.text((ox + 8, oy + 6),  f"{label} (x={cx}, 8x)", fill=(245, 245, 245))
        draw.text((ox + 8, oy + 22), f"Rule:{r_span} ({r_top}..{r_bot}) | W1:{w1_span} | W2:{w2_span}", fill=(120, 240, 170))

        # Pupil column x tick
        px_col_x = ox + pad_left + (cx - x0) * scale + scale // 2
        draw.line([(px_col_x, oy + pad_top - 7), (px_col_x, oy + pad_top - 1)], fill=(255, 220, 80), width=2)
        draw.line([(px_col_x, oy + pad_top + im_big.height + 1), (px_col_x, oy + pad_top + im_big.height + 7)], fill=(255, 220, 80), width=2)
        draw.text((px_col_x - 16, oy + pad_top + im_big.height + 8), f"x={cx}", fill=(255, 220, 80))

        # Staggered y row labels + Rule TOP (cyan) & BOT (magenta/lime) markers on BOTH sides + thin bracket on right
        for yi, y in enumerate(range(y0, y1 + 1)):
            yc = oy + pad_top + yi * scale + scale // 2
            is_top = (y == r_top)
            is_bot = (y == r_bot)
            if is_top:
                col = (0, 255, 255)
            elif is_bot:
                col = (255, 100, 255)
            elif y % 5 == 0:
                col = (255, 240, 120)
            else:
                col = (190, 190, 190)

            if y % 2 == 0:
                draw.text((ox + 52, yc - 5), f"{y}", fill=col)
                draw.line([(ox + 76, yc), (ox + pad_left - 2, yc)], fill=col, width=2 if (is_top or is_bot) else 1)
            else:
                draw.text((ox + 10, yc - 5), f"{y}", fill=col)
                draw.line([(ox + 34, yc), (ox + pad_left - 2, yc)], fill=col if (is_top or is_bot) else (120, 120, 120), width=2 if (is_top or is_bot) else 1)

            # Mark TOP and BOT on the right margin & subtle horizontal tick at x=cx
            if is_top or is_bot:
                rx = ox + pad_left + im_big.width + 2
                draw.line([(rx, yc), (rx + 16, yc)], fill=col, width=2)
                # Also draw short non-occluding 1-px ticks on left/right edges of the image
                draw.line([(ox + pad_left, yc), (ox + pad_left + 12, yc)], fill=col, width=2)
                draw.line([(ox + pad_left + im_big.width - 12, yc), (ox + pad_left + im_big.width - 1, yc)], fill=col, width=2)

    canvas.save(OUT_PNG)
    print(f"\nSaved `{OUT_PNG.name}` sha256: `{hashlib.sha256(OUT_PNG.read_bytes()).hexdigest()}`")

if __name__ == "__main__":
    main()

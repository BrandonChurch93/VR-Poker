#!/usr/bin/env python3
"""B6623 (5)(a)-(c):
- Whole Half-Way Lightness Rule (handling both iris-at-lid and white-over-iris).
- (5)(b) 8x control sheet of Donnie's built rest eyes (film & rough) with rule marks.
- (5)(c) Blind 12-copy-eye 8x sheet titled 1..12 only in an order drawn by lot (lot key kept separately)."""
import hashlib, json, secrets
import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path

REPO = Path("/dev/shm/b6327_repo")
DRAW = Path("/dev/shm/b6565_exact_judge_draw")
COPIES = Path("/dev/shm/b6623_copies")
OUT_CTRL  = REPO / "pipeline/faces/b6623_donnie_built_rest_control_8x.png"
OUT_BLIND = REPO / "pipeline/faces/b6623_blind_12_copy_eyes_8x.png"
OUT_LOT   = REPO / "pipeline/faces/b6623_blind_lot_key.json"

COPY_CELLS = [
    ("F1 rest VL",  "F1",  505, 349),
    ("F1 rest VR",  "F1",  693, 346),
    ("F1 laugh VL", "F1", 1714, 339),
    ("F1 laugh VR", "F1", 1895, 337),
    ("F2 rest VL",  "F2",  515, 388),
    ("F2 rest VR",  "F2",  682, 386),
    ("F2 laugh VL", "F2", 1716, 384),
    ("F2 laugh VR", "F2", 1882, 383),
    ("F3 rest VL",  "F3",  520, 361),
    ("F3 rest VR",  "F3",  674, 360),
    ("F3 laugh VL", "F3", 1722, 354),
    ("F3 laugh VR", "F3", 1873, 355),
]

def whole_rule(arr: np.ndarray, cx: int, cy: int):
    """Whole Half-Way Lightness Rule (colour-class-free, handles both iris-at-lid and white-over-iris):
    Along column x=cx:
    1. L_dark = min L in [cy-5, cy+5].
    2. Upper edge (TOP):
       Check for white-over-iris: find brightest row y_sc in [cy-20, cy-6].
       If L(y_sc) > L_dark + 100 and there is a darker upper-lid/lash rim above it
       (L_rim = min L[y_sc-5 : y_sc] <= L(y_sc) - 60), then white sclera sits between
       the upper lid and the iris: walk upward from y_sc to the first row dropping below
       (L(y_sc) + L_rim)/2; TOP is the row immediately below that drop (lower edge of upper lid rim).
       Otherwise (no white sclera above iris): let y_top_peak = argmax L[cy-22 : cy-5],
       L_top = L(y_top_peak). Walk downward from y_top_peak to cy to the first row y_u with
       L(y_u) < (L_top + L_dark)/2. If y_u+1 is a local dark lash trough
       (L(y_u+1) < L(y_u) and L(y_u+1) < L(y_u+2)), TOP = y_u + 2; else TOP = y_u + 1.
    3. Lower edge (BOT):
       Let y_bot_peak = argmax L[cy+6 : cy+25], L_bot = L(y_bot_peak).
       Walk upward from y_bot_peak to cy to the first row y_b with L(y_b) < (L_bot + L_dark)/2.
       BOT = y_b.
    Returns (span, TOP, BOT, mode_top)."""
    L = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    col = L[:, cx]
    L_dark = float(np.min(col[cy - 5 : cy + 6]))

    # Check white-over-iris: pick the TOPMOST bright sclera row in [cy-20, cy-6]
    # that sits immediately below a darker upper-lid/lash rim (prevents a lower iris catchlight from stealing y_sc).
    y_sc = None
    for y in range(cy - 20, cy - 5):
        if float(col[y]) > L_dark + 100.0:
            rim = float(np.min(col[y - 5 : y]))
            if rim <= float(col[y]) - 60.0:
                y_sc = y
                L_sc = float(col[y])
                L_rim = rim
                break
    if y_sc is not None:
        mid_sc = 0.5 * (L_sc + L_rim)
        y_top = y_sc
        for y in range(y_sc, y_sc - 6, -1):
            if col[y] < mid_sc:
                y_top = y + 1
                break
        mode_top = "white-over-iris"
    else:
        top_win = col[cy - 22 : cy - 5]
        y_top_peak = (cy - 22) + int(np.argmax(top_win))
        L_top = float(col[y_top_peak])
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
        mode_top = "iris-at-lid"

    bot_win = col[cy + 6 : cy + 25]
    y_bot_peak = (cy + 6) + int(np.argmax(bot_win))
    L_bot = float(col[y_bot_peak])
    mid_bot = 0.5 * (L_bot + L_dark)
    y_b = y_bot_peak
    for y in range(y_bot_peak, cy - 1, -1):
        if col[y] < mid_bot:
            y_b = y
            break
    y_bot = y_b
    return y_bot - y_top + 1, y_top, y_bot, mode_top

def render_panel(canvas, draw, ox, oy, arr, cx, cy_mid, half_x, half_y, scale, pad_left, pad_top,
                 title_line1, title_line2=None, mark_top=None, mark_bot=None):
    H, W = arr.shape[:2]
    x0 = max(0, cx - half_x)
    x1 = min(W, x0 + 2 * half_x + 1)
    y0 = max(0, cy_mid - half_y)
    y1 = min(H - 1, y0 + 2 * half_y)
    sub = arr[y0:y1+1, x0:x1].astype(np.uint8)
    im_big = Image.fromarray(sub, mode="RGB").resize(
        (sub.shape[1] * scale, sub.shape[0] * scale), resample=Image.NEAREST
    )
    canvas.paste(im_big, (ox + pad_left, oy + pad_top))
    draw.text((ox + 8, oy + 6), title_line1, fill=(245, 245, 245))
    if title_line2:
        draw.text((ox + 8, oy + 22), title_line2, fill=(120, 240, 170))

    # Pupil column x tick
    px_col_x = ox + pad_left + (cx - x0) * scale + scale // 2
    draw.line([(px_col_x, oy + pad_top - 7), (px_col_x, oy + pad_top - 1)], fill=(255, 220, 80), width=2)
    draw.line([(px_col_x, oy + pad_top + im_big.height + 1), (px_col_x, oy + pad_top + im_big.height + 7)], fill=(255, 220, 80), width=2)
    draw.text((px_col_x - 16, oy + pad_top + im_big.height + 8), f"x={cx}", fill=(255, 220, 80))

    for yi, y in enumerate(range(y0, y1 + 1)):
        yc = oy + pad_top + yi * scale + scale // 2
        is_top = (mark_top is not None and y == mark_top)
        is_bot = (mark_bot is not None and y == mark_bot)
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

        if is_top or is_bot:
            rx = ox + pad_left + im_big.width + 2
            draw.line([(rx, yc), (rx + 16, yc)], fill=col, width=2)
            draw.line([(ox + pad_left, yc), (ox + pad_left + 12, yc)], fill=col, width=2)
            draw.line([(ox + pad_left + im_big.width - 12, yc), (ox + pad_left + im_big.width - 1, yc)], fill=col, width=2)

def main():
    # ---- (5)(b): Donnie built rest control sheet (film & rough, both eyes = 4 panels, 2x2) ----
    scale = 8
    half_x, half_y = 30, 22
    pad_left, pad_right, pad_top, pad_bot = 104, 24, 46, 26
    gap_x, gap_y = 24, 24
    w_p = (2 * half_x + 1) * scale + pad_left + pad_right
    h_p = (2 * half_y + 1) * scale + pad_top + pad_bot
    c_ctrl = Image.new("RGB", (w_p * 2 + gap_x, h_p * 2 + gap_y), (24, 24, 24))
    d_ctrl = ImageDraw.Draw(c_ctrl)

    donnie_specs = [
        (0, 0, "donnie_film_rest.png",  "donnie_film_rest R/VL",  168, 192, 185, "23 (174..196)"),
        (0, 1, "donnie_film_rest.png",  "donnie_film_rest L/VR",  315, 193, 185, "22 (174..195)"),
        (1, 0, "donnie_rough_rest.png", "donnie_rough_rest R/VL", 167, 194, 185, "22 (174..195)"),
        (1, 1, "donnie_rough_rest.png", "donnie_rough_rest L/VR", 315, 193, 185, "21 (174..194)"),
    ]
    print("# B6623 (5)(b) Control: Whole Rule on Donnie Built Rest Eyes (Film & Rough)\n")
    for r_i, c_i, fn, lbl, cx, cy_p, cy_mid, j_str in donnie_specs:
        arr = np.array(Image.open(DRAW / fn).convert("RGB"), dtype=np.float32)
        span, yt, yb, mode = whole_rule(arr, cx, cy_p)
        print(f"- `{lbl}` (x={cx}): Whole Rule = **{span}** (`{yt}..{yb}`, mode=`{mode}`) | Exact Judge = `{j_str}`")
        render_panel(
            c_ctrl, d_ctrl,
            c_i * (w_p + gap_x), r_i * (h_p + gap_y),
            arr, cx, cy_mid, half_x, half_y, scale, pad_left, pad_top,
            f"{lbl} (x={cx}, 8x)",
            f"Rule:{span} ({yt}..{yb}, {mode}) | Judge:{j_str}",
            mark_top=yt, mark_bot=yb,
        )
    c_ctrl.save(OUT_CTRL)
    print(f"\nSaved `{OUT_CTRL.name}` sha256: `{hashlib.sha256(OUT_CTRL.read_bytes()).hexdigest()}`\n")

    # ---- (5)(c): Blind 12-copy-eye 8x sheet, titled 1..12 only, random order drawn by lot ----
    imgs = {k: np.array(Image.open(COPIES / f"{k}.png").convert("RGB"), dtype=np.float32) for k in ("F1", "F2", "F3")}
    # Draw lot with secrets.SystemRandom()
    rng = secrets.SystemRandom()
    order = list(range(len(COPY_CELLS)))
    rng.shuffle(order)

    lot_key = []
    half_x_b, half_y_b = 26, 20
    pad_top_b = 30
    w_b = (2 * half_x_b + 1) * scale + pad_left + 16
    h_b = (2 * half_y_b + 1) * scale + pad_top_b + pad_bot
    c_blind = Image.new("RGB", (w_b * 4 + 18 * 3, h_b * 3 + 22 * 2), (24, 24, 24))
    d_blind = ImageDraw.Draw(c_blind)

    for blind_num, cell_idx in enumerate(order, start=1):
        label, k, cx, cy = COPY_CELLS[cell_idx]
        arr = imgs[k]
        span, yt, yb, mode = whole_rule(arr, cx, cy)
        lot_key.append({
            "blind_number": blind_num,
            "eye": label,
            "sheet": k,
            "x": cx,
            "cy": cy,
            "rule_span": span,
            "rule_top": yt,
            "rule_bot": yb,
            "rule_mode": mode,
        })
        ri = (blind_num - 1) // 4
        ci = (blind_num - 1) % 4
        render_panel(
            c_blind, d_blind,
            ci * (w_b + 18), ri * (h_b + 22),
            arr, cx, cy, half_x_b, half_y_b, scale, pad_left, pad_top_b,
            f"{blind_num}",
            title_line2=None,
            mark_top=None, mark_bot=None,
        )
    c_blind.save(OUT_BLIND)
    OUT_LOT.write_text(json.dumps({"blind_sheet_sha256": hashlib.sha256(OUT_BLIND.read_bytes()).hexdigest(), "lot": lot_key}, indent=2))
    print(f"Saved `{OUT_BLIND.name}` sha256: `{hashlib.sha256(OUT_BLIND.read_bytes()).hexdigest()}`")
    print(f"Lot key kept privately in `{OUT_LOT.name}` (NOT printed on blind sheet).")

if __name__ == "__main__":
    main()

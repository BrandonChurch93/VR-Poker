#!/usr/bin/env python3
"""B6662 (5): Cut one 8x comparison sheet of 4 built eyes beside their approved copy eyes
brought to one scale by IPD ratio (scale = IPD_copy / IPD_still):
  1. Vince film rest L (VR)  vs F2 rest VR
  2. Vince rough rest L (VR) vs F2 rest VR
  3. Sal film rest R (VL)    vs F1 rest VL
  4. Sal film rest L (VR)    vs F1 rest VR
Marks: exact judge rows on built eye; frozen rule (644c10d0e) rows on copy eye;
four blind readers' least..greatest written beside."""
import hashlib
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

REPO = Path("/dev/shm/b6327_repo")
OUT = REPO / "out"
DRAW = Path("/dev/shm/b6565_exact_judge_draw")

HW = 32
HH = 24
MAG = 8
PANEL_W = (2 * HW + 1) * MAG  # 520
PANEL_H = (2 * HH + 1) * MAG  # 392

ROWS = [
    {
        "b_l1": "Vince film rest L (VR)  |  IPD scale 1.0056",
        "b_l2": "Exact judge: 19 px (152..170) -> 19.11 px scaled",
        "c_l1": "Approved F2 rest VR (8x)  |  LESS OPEN (±3 px)",
        "c_l2": "Frozen rule: 23 px (375..397)  |  Readers: 23..24",
        "still": "vince_film_rest.png", "bx": 297, "by": 164, "b_top": 152, "b_bot": 170, "scale": 167.01 / 166.08,
        "copy": "F2.png", "cx": 682, "cy": 386, "c_top": 375, "c_bot": 397,
    },
    {
        "b_l1": "Vince rough rest L (VR)  |  IPD scale 0.9824",
        "b_l2": "Exact judge: 19 px (153..171) -> 18.67 px scaled",
        "c_l1": "Approved F2 rest VR (8x)  |  LESS OPEN (±3 px)",
        "c_l2": "Frozen rule: 23 px (375..397)  |  Readers: 23..24",
        "still": "vince_rough_rest.png", "bx": 302, "by": 162, "b_top": 153, "b_bot": 171, "scale": 167.01 / 170.00,
        "copy": "F2.png", "cx": 682, "cy": 386, "c_top": 375, "c_bot": 397,
    },
    {
        "b_l1": "Sal film rest R (VL)  |  IPD scale 1.0502",
        "b_l2": "Exact judge: 28 px (140..167) -> 29.41 px scaled",
        "c_l1": "Approved F1 rest VL (8x)  |  NOT TOLD APART (±6 px)",
        "c_l2": "Frozen rule: 23 px (339..361)  |  Readers: 25..25",
        "still": "sal_film_rest.png", "bx": 107, "by": 154, "b_top": 140, "b_bot": 167, "scale": 188.02 / 179.03,
        "copy": "F1.png", "cx": 505, "cy": 349, "c_top": 339, "c_bot": 361,
    },
    {
        "b_l1": "Sal film rest L (VR)  |  IPD scale 1.0502",
        "b_l2": "Exact judge: 27 px (139..165) -> 28.36 px scaled",
        "c_l1": "Approved F1 rest VR (8x)  |  NOT TOLD APART (±6 px)",
        "c_l2": "Frozen rule: 23 px (337..359)  |  Readers: 22..24",
        "still": "sal_film_rest.png", "bx": 286, "by": 151, "b_top": 139, "b_bot": 165, "scale": 188.02 / 179.03,
        "copy": "F1.png", "cx": 693, "cy": 346, "c_top": 337, "c_bot": 359,
    },
]

def load_font(size, bold=True):
    paths = (
        ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]
        if bold else
        ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"]
    )
    for p in paths:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def crop_scaled(img: Image.Image, cx: int, cy: int, scale: float) -> Image.Image:
    inv = 1.0 / (MAG * scale)
    src_x0 = (cx + 0.5) - (HW + 0.5) / scale
    src_y0 = (cy + 0.5) - (HH + 0.5) / scale
    return img.transform(
        (PANEL_W, PANEL_H),
        Image.Transform.AFFINE,
        (inv, 0.0, src_x0, 0.0, inv, src_y0),
        resample=Image.Resampling.NEAREST,
    )

def draw_marks(panel: Image.Image, cy: int, y_top: int, y_bot: int, scale: float, color_top, color_bot, label_top: str, label_bot: str, font):
    d = ImageDraw.Draw(panel)
    x_mid = HW * MAG + MAG // 2
    d.line([(x_mid, 0), (x_mid, 14)], fill=(255, 255, 0), width=2)
    d.line([(x_mid, PANEL_H - 15), (x_mid, PANEL_H - 1)], fill=(255, 255, 0), width=2)

    src_y0 = (cy + 0.5) - (HH + 0.5) / scale
    py_top = int(round((y_top - src_y0) * MAG * scale))
    py_bot = int(round((y_bot + 1.0 - src_y0) * MAG * scale)) - 1

    for py, col, lbl, above in [(py_top, color_top, label_top, True), (py_bot, color_bot, label_bot, False)]:
        py = max(2, min(PANEL_H - 3, py))
        for x0, x1 in [(0, x_mid - 20), (x_mid + 20, PANEL_W - 1)]:
            d.line([(x0, py), (x1, py)], fill=(0, 0, 0), width=4)
            d.line([(x0, py), (x1, py)], fill=col, width=2)
        d.rectangle([x_mid - 20, py - 2, x_mid - 16, py + 2], fill=col)
        d.rectangle([x_mid + 16, py - 2, x_mid + 20, py + 2], fill=col)
        ty = max(4, py - 18) if above else min(PANEL_H - 20, py + 4)
        bbox = d.textbbox((6, ty), lbl, font=font)
        d.rectangle([bbox[0] - 3, bbox[1] - 2, bbox[2] + 3, bbox[3] + 2], fill=(0, 0, 0))
        d.text((6, ty), lbl, fill=col, font=font)

def main():
    f_hdr = load_font(17, bold=True)
    f_sub = load_font(13, bold=False)
    f_l1  = load_font(14, bold=True)
    f_l2  = load_font(13, bold=False)
    f_tag = load_font(12, bold=True)

    pad_x = 24
    gap_x = 32
    pad_y = 20
    hdr_h = 56
    row_lbl_h = 42
    row_gap = 24

    W = pad_x * 2 + PANEL_W * 2 + gap_x
    H = pad_y * 2 + hdr_h + len(ROWS) * (row_lbl_h + PANEL_H) + (len(ROWS) - 1) * row_gap

    canvas = Image.new("RGB", (W, H), (22, 24, 28))
    draw = ImageDraw.Draw(canvas)

    draw.text((pad_x, pad_y), "B6662 Four Built Eyes vs Approved Copy Eyes — IPD-Scaled at 8x (Frozen Rule 644c10d0e)", fill=(240, 242, 245), font=f_hdr)
    draw.text((pad_x, pad_y + 26), "Left: built eye scaled by IPD ratio (CYAN = exact judge TOP, LIME = BOT).  Right: copy at 8x (CYAN = frozen rule TOP, LIME = BOT).  Unlettered.", fill=(185, 195, 205), font=f_sub)

    imgs = {}
    def get_img(path: Path):
        k = str(path)
        if k not in imgs:
            imgs[k] = Image.open(path).convert("RGB")
        return imgs[k]

    y = pad_y + hdr_h
    for r in ROWS:
        b_img = get_img(DRAW / r["still"])
        c_img = get_img(OUT / r["copy"])

        p_built = crop_scaled(b_img, r["bx"], r["by"], r["scale"])
        p_copy = crop_scaled(c_img, r["cx"], r["cy"], 1.0)

        draw_marks(p_built, r["by"], r["b_top"], r["b_bot"], r["scale"],
                   (0, 235, 255), (80, 255, 110),
                   f"TOP y={r['b_top']}", f"BOT y={r['b_bot']}", f_tag)
        draw_marks(p_copy, r["cy"], r["c_top"], r["c_bot"], 1.0,
                   (0, 235, 255), (80, 255, 110),
                   f"TOP y={r['c_top']}", f"BOT y={r['c_bot']}", f_tag)

        x_left = pad_x
        x_right = pad_x + PANEL_W + gap_x

        draw.text((x_left, y),      r["b_l1"], fill=(240, 244, 248), font=f_l1)
        draw.text((x_left, y + 19), r["b_l2"], fill=(185, 210, 230), font=f_l2)
        draw.text((x_right, y),      r["c_l1"], fill=(255, 224, 130), font=f_l1)
        draw.text((x_right, y + 19), r["c_l2"], fill=(215, 220, 228), font=f_l2)

        canvas.paste(p_built, (x_left, y + row_lbl_h))
        canvas.paste(p_copy, (x_right, y + row_lbl_h))
        draw.rectangle([x_left - 1, y + row_lbl_h - 1, x_left + PANEL_W, y + row_lbl_h + PANEL_H], outline=(90, 96, 108), width=1)
        draw.rectangle([x_right - 1, y + row_lbl_h - 1, x_right + PANEL_W, y + row_lbl_h + PANEL_H], outline=(90, 96, 108), width=1)

        y += row_lbl_h + PANEL_H + row_gap

    out_path = REPO / "pipeline/faces/b6662_four_built_eyes_8x.png"
    canvas.save(out_path, optimize=True)
    sha = hashlib.sha256(out_path.read_bytes()).hexdigest()
    print(f"SAVED {out_path} ({W}x{H}) sha256={sha}")

if __name__ == "__main__":
    main()

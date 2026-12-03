#!/usr/bin/env python3
"""Build Call 207 blind comparison sheets (NO main/K/L3 labels on any sheet)
and write the shared blind key apart to call207_light.key.txt."""

import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/call207"

# Shared blind key (fresh uppercase letters, stored apart in call207_light.key.txt)
BLIND_ORDER = [
    ("D", "main"),
    ("H", "L3"),
    ("M", "K"),
]

BG = (18, 18, 20)
PANEL = (28, 28, 32)
FG = (238, 238, 238)
MUTED = (170, 170, 178)
BORDER = (70, 70, 78)

# 1:1 native crop boxes (same as Call 203)
V1_BOXES = {
    "sal":    (1188, 395, 1548, 755),   # 360x360
    "vince":  (280, 360, 700, 780),     # 420x420
    "donnie": (2130, 390, 2550, 810),   # 420x420
}
REN_BOXES = {
    "sal":    (1603, 520, 1963, 880),   # 360x360
    "vince":  (0, 230, 640, 770),       # 640x540
    "donnie": (2870, 350, 3510, 890),   # 640x540
}


def load_font(size):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F_TITLE = load_font(34)
F_HEAD = load_font(28)
F_SUB = load_font(22)

v1_img = Image.open(ROOT / "out/work/refs/V1.png").convert("RGB")


def load_v1_render(tier, trial):
    return Image.open(ROOT / f"out/work/call207/final_{tier}/{trial}.on.v1.png").convert("RGB")


def load_close(tier, trial, man):
    return Image.open(ROOT / f"out/work/call207/final_{tier}/{trial}.on.{man}.png").convert("RGB")


def make_seat_heads():
    """1:1 native seat crops of Sal, Vince, Donnie beside V1 (film & rough)."""
    pad = 24
    col_w = 640
    cols = ["V1"] + [code for code, _ in BLIND_ORDER]
    W = pad + len(cols) * (col_w + pad)

    rows = [
        ("Sal — film (1:1 native, 360x360)",    "sal",    "film",  360),
        ("Sal — rough (1:1 native, 360x360)",   "sal",    "rough", 360),
        ("Vince — film (1:1 native)",           "vince",  "film",  540),
        ("Vince — rough (1:1 native)",          "vince",  "rough", 540),
        ("Donnie — film (1:1 native)",          "donnie", "film",  540),
        ("Donnie — rough (1:1 native)",         "donnie", "rough", 540),
    ]
    top_h = 110
    row_lbl_h = 40
    H = top_h + sum(row_lbl_h + rh + pad for _, _, _, rh in rows) + pad

    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 20), "Call 207 — Seat Head Crops (1:1 native pixels, blind)", fill=FG, font=F_TITLE)
    for ci, cname in enumerate(cols):
        cx = pad + ci * (col_w + pad) + col_w // 2
        bb = draw.textbbox((0, 0), cname, font=F_HEAD)
        tw = bb[2] - bb[0]
        draw.text((cx - tw // 2, 68), cname, fill=FG, font=F_HEAD)

    y = top_h
    for rtitle, man, tier, rh in rows:
        draw.text((pad, y + 6), rtitle, fill=MUTED, font=F_SUB)
        y += row_lbl_h
        v_crop = v1_img.crop(V1_BOXES[man])
        x0 = pad
        draw.rectangle([x0, y, x0 + col_w - 1, y + rh - 1], fill=PANEL, outline=BORDER)
        vx = x0 + (col_w - v_crop.width) // 2
        vy = y + (rh - v_crop.height) // 2
        canvas.paste(v_crop, (vx, vy))

        for ci, (code, trial) in enumerate(BLIND_ORDER, start=1):
            ren = load_v1_render(tier, trial)
            r_crop = ren.crop(REN_BOXES[man])
            x = pad + ci * (col_w + pad)
            draw.rectangle([x, y, x + col_w - 1, y + rh - 1], fill=PANEL, outline=BORDER)
            rx = x + (col_w - r_crop.width) // 2
            ry = y + (rh - r_crop.height) // 2
            canvas.paste(r_crop, (rx, ry))
        y += rh + pad

    out_path = OUT / "call207_seat_heads.jpg"
    canvas.save(out_path, quality=93)
    print("Saved", out_path, canvas.size)


def make_seat_full():
    """Full seat view beside V1 (film & rough)."""
    pad = 24
    tw, th = 1200, 675
    lbl_h = 38
    sec_h = 54
    top_h = 72
    W = pad + 2 * (tw + pad)
    block_h = sec_h + 2 * (lbl_h + th + pad)
    H = top_h + 2 * block_h + pad

    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 18), "Call 207 — Full Seat View (blind)", fill=FG, font=F_TITLE)

    y = top_h
    for tier_label, tier in [("FILM — full seat", "film"), ("ROUGH — full seat", "rough")]:
        draw.text((pad, y + 10), tier_label, fill=MUTED, font=F_HEAD)
        y += sec_h
        tiles = [("V1", v1_img)] + [(code, load_v1_render(tier, trial)) for code, trial in BLIND_ORDER]
        for idx, (label, img) in enumerate(tiles):
            r, c = divmod(idx, 2)
            x = pad + c * (tw + pad)
            ty = y + r * (lbl_h + th + pad)
            draw.text((x + 6, ty + 4), label, fill=FG, font=F_HEAD)
            scaled = img.resize((tw, th), Image.LANCZOS)
            canvas.paste(scaled, (x, ty + lbl_h))
        y += 2 * (lbl_h + th + pad)

    out_path = OUT / "call207_seat_full.jpg"
    canvas.save(out_path, quality=92)
    print("Saved", out_path, canvas.size)


def make_places():
    """The three places (Sal, Vince, Donnie close stills) beside V1 (film & rough)."""
    pad = 20
    tw, th = 480, 480
    cols = ["V1"] + [code for code, _ in BLIND_ORDER]
    W = pad + len(cols) * (tw + pad)
    top_h = 104
    row_lbl_h = 36

    rows = [
        ("Sal — film",    "sal",    "film"),
        ("Sal — rough",   "sal",    "rough"),
        ("Vince — film",  "vince",  "film"),
        ("Vince — rough", "vince",  "rough"),
        ("Donnie — film", "donnie", "film"),
        ("Donnie — rough","donnie", "rough"),
    ]
    H = top_h + len(rows) * (row_lbl_h + th + pad) + pad

    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 18), "Call 207 — Three Places Close Stills (blind)", fill=FG, font=F_TITLE)
    for ci, cname in enumerate(cols):
        cx = pad + ci * (tw + pad) + tw // 2
        bb = draw.textbbox((0, 0), cname, font=F_HEAD)
        draw.text((cx - (bb[2] - bb[0]) // 2, 62), cname, fill=FG, font=F_HEAD)

    y = top_h
    for rtitle, man, tier in rows:
        draw.text((pad, y + 4), rtitle, fill=MUTED, font=F_SUB)
        y += row_lbl_h
        v_tile = v1_img.crop(V1_BOXES[man]).resize((tw, th), Image.LANCZOS)
        canvas.paste(v_tile, (pad, y))
        for ci, (code, trial) in enumerate(BLIND_ORDER, start=1):
            c_img = load_close(tier, trial, man).resize((tw, th), Image.LANCZOS)
            x = pad + ci * (tw + pad)
            canvas.paste(c_img, (x, y))
        y += th + pad

    out_path = OUT / "call207_places.jpg"
    canvas.save(out_path, quality=92)
    print("Saved", out_path, canvas.size)


def write_key():
    lines = [
        "Call 207 (M119 pt 3) — Shared Blind Key",
        "Applies to: call207_seat_heads.jpg, call207_seat_full.jpg, call207_places.jpg",
        "",
    ]
    for code, trial in BLIND_ORDER:
        desc = {
            "main": "main (pre-Call 207 config/look.json: lamp 72 deg / 0.55 softness / 0.7 focus; wide strength 3.0; bounce #4a382a / #5d6e48 / strength 1.0)",
            "L3":   "L3 (Call 207 live config/look.json + src/world/lights.ts: angleDegrees 72 & softness 0.55 untouched for smoke/bake; liveAngleDegrees 48 / liveSoftness 0.12 / liveShadowFocus 0.95; wide strength 2.8; bounce sky #ffe6c2 / ground #000000 / strength 1.4)",
            "K":    "K = Call 203 L1 (lamp 42 deg / 0.25 softness / 0.7 focus; wide strength 2.8; bounce sky #ffe6c2 / ground #000000 / strength 1.4)",
        }[trial]
        lines.append(f"{code} = {desc}")
    key_path = OUT / "call207_light.key.txt"
    key_path.write_text("\n".join(lines) + "\n")
    print("Saved", key_path)


if __name__ == "__main__":
    make_seat_heads()
    make_seat_full()
    make_places()
    write_key()

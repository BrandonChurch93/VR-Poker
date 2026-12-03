#!/usr/bin/env python3
"""Build the four blind Call 200 skin-trial sheets, metrics.json, and key file."""

import hashlib
import json
import pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT_DIR = ROOT / "pipeline/look/bench/call200"
WORK_DIR = ROOT / "out/work/call200"
REFS_DIR = ROOT / "out/work/refs"

# Exact boxes from look_builder_ten (d3ba098d:pipeline/look/bench/m107/make_sheets.py)
SAL_BOX = (1603, 520, 1963, 880)  # 360x360 in 3566x2006
V1_BOX = (1188, 395, 1548, 755)   # 360x360 in 2720x1530

SAL_SUBS = {
    "cheek.L": (202, 167, 222, 187),
    "cheek.R": (132, 167, 152, 187),
    "forehead": (165, 82, 197, 114),
}
V1_SUBS = {
    "cheek.L": (205, 150, 225, 170),
    "cheek.R": (135, 150, 155, 170),
    "forehead": (170, 64, 202, 96),
}

# F1 panel crops (600x600 in 2400x1792 F1.png)
F1_CROPS = {
    "R": (300, 60, 900, 660),      # upper-left: rest
    "X": (1500, 60, 2100, 660),    # upper-right: smile/laugh
    "C": (1500, 60, 2100, 660),    # upper-right: smile/laugh
    "S": (300, 956, 900, 1556),    # lower-left: scowl
}

FACE_LABELS = {
    "R": "R  rest",
    "X": "X  smile",
    "C": "C  chuckle",
    "S": "S  scowl",
}

# Shared blind key (NEVER written onto any sheet)
# M = S1 (#c67668), N = main (#d9a08e)
BLIND_MAP = {
    "M": {
        "trial": "S1",
        "hex": "#c67668",
        "seat_rough": WORK_DIR / "seat_rough_S1/main.on.v1.png",
        "seat_film": WORK_DIR / "seat_film_S1/main.on.v1.png",
        "bench_rough": WORK_DIR / "bench_rough_S1",
        "bench_film": WORK_DIR / "bench_film_S1",
    },
    "N": {
        "trial": "main",
        "hex": "#d9a08e",
        "seat_rough": WORK_DIR / "seat_rough_main/main.on.v1.png",
        "seat_film": WORK_DIR / "seat_film_main/main.on.v1.png",
        "bench_rough": WORK_DIR / "bench_rough_main",
        "bench_film": WORK_DIR / "bench_film_main",
    },
}

BG = (20, 20, 22)
TEXT = (232, 232, 236)
MUTED = (165, 165, 174)


def load_font(size: int):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def srgb_to_linear_channel(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_info(hx: str) -> dict:
    h = hx.lstrip("#")
    r, g, b = [int(h[i:i+2], 16) for i in (0, 2, 4)]
    rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
    rl, gl, bl = [srgb_to_linear_channel(c) for c in (rf, gf, bf)]
    mx, mn = max(rf, gf, bf), min(rf, gf, bf)
    sat = (mx - mn) / mx if mx > 0 else 0.0
    return {
        "hex": hx,
        "srgb_255": [r, g, b],
        "linear_rgb": [round(rl, 4), round(gl, 4), round(bl, 4)],
        "hsv_sat": round(sat, 4),
        "linear_r_over_g": round(rl / gl, 3) if gl > 0 else None,
        "linear_r_over_b": round(rl / bl, 3) if bl > 0 else None,
    }


def measure_box(crop_img: Image.Image, box: tuple[int, int, int, int]) -> dict:
    arr = np.asarray(crop_img.crop(box).convert("RGB"), dtype=np.float64)
    mean_rgb = arr.mean(axis=(0, 1))
    r, g, b = float(mean_rgb[0]), float(mean_rgb[1]), float(mean_rgb[2])
    luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mx, mn = max(r, g, b), min(r, g, b)
    sat = (mx - mn) / mx if mx > 0 else 0.0
    rb = r / b if b > 0 else None
    return {
        "rgb": [round(r, 1), round(g, 1), round(b, 1)],
        "luma": round(luma, 1),
        "r_over_b": round(rb, 2) if rb is not None else None,
        "sat": round(sat, 3),
    }


def measure_brow_gap(crop_img: Image.Image, center: tuple[int, int]) -> dict:
    cx, cy = center
    arr = np.asarray(crop_img.crop((cx - 5, cy - 5, cx + 5, cy + 5)).convert("RGB"), dtype=np.float64)
    luma_patch = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    return {
        "min_luma": round(float(luma_patch.min()), 1),
        "mean_luma": round(float(luma_patch.mean()), 1),
    }


def measure_seat_image(path: pathlib.Path, crop_box: tuple, subs: dict, brow_center: tuple) -> dict:
    img = Image.open(path).convert("RGB")
    crop = img.crop(crop_box)
    out = {k: measure_box(crop, b) for k, b in subs.items()}
    out["brow_gap"] = measure_brow_gap(crop, brow_center)
    return out


def make_seat_heads(v1_img: Image.Image):
    """Way 1A: 1:1 native 360x360 Look 93 crops beside V1, rough above / film below."""
    f_title = load_font(22)
    f_sub = load_font(15)
    f_lbl = load_font(18)

    w_tile, h_tile = 360, 360
    pad = 20
    top_h = 84
    row_lbl_w = 88
    col_lbl_h = 34
    cols = ["M", "N", "V1"]
    rows = ["rough", "film"]

    W = row_lbl_w + len(cols) * w_tile + (len(cols) + 1) * pad
    H = top_h + col_lbl_h + len(rows) * h_tile + (len(rows) + 1) * pad
    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)

    draw.text((pad, 16), "Call 200  —  Look 93 seat heads (1:1 native 360x360)", fill=TEXT, font=f_title)
    draw.text((pad, 48), "Blind letters M and N beside V1 copy  |  rough above, film below  |  main light untouched", fill=MUTED, font=f_sub)

    v1_crop = v1_img.crop(V1_BOX)

    for ci, col in enumerate(cols):
        x = row_lbl_w + pad + ci * (w_tile + pad)
        draw.text((x + 6, top_h + 4), col, fill=TEXT, font=f_lbl)

    for ri, tier in enumerate(rows):
        y = top_h + col_lbl_h + pad + ri * (h_tile + pad)
        draw.text((pad, y + h_tile // 2 - 12), tier, fill=TEXT, font=f_lbl)

        for ci, col in enumerate(cols):
            x = row_lbl_w + pad + ci * (w_tile + pad)
            if col == "V1":
                tile = v1_crop
            else:
                src = BLIND_MAP[col][f"seat_{tier}"]
                tile = Image.open(src).convert("RGB").crop(SAL_BOX)
            canvas.paste(tile, (x, y))

    png_path = WORK_DIR / "call200_seat_heads.png"
    jpg_path = OUT_DIR / "call200_seat_heads.jpg"
    canvas.save(png_path)
    canvas.save(jpg_path, quality=94, subsampling=0)
    return jpg_path, canvas.size


def make_seat_full(v1_img: Image.Image):
    """Way 1B: Full Look 93 seat view, 3 cols (M, N, V1), 2 rows (rough above, film below)."""
    f_title = load_font(36)
    f_sub = load_font(24)
    f_lbl = load_font(32)

    # Full native tile width = 1120 (16:9 -> 1120x630) for crisp 1:1 PNG, then scale JPG to 1568px wide
    tw, th = 1120, 630
    pad = 28
    top_h = 116
    row_lbl_w = 136
    col_lbl_h = 52
    cols = ["M", "N", "V1"]
    rows = ["rough", "film"]

    W = row_lbl_w + len(cols) * tw + (len(cols) + 1) * pad
    H = top_h + col_lbl_h + len(rows) * th + (len(rows) + 1) * pad
    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)

    draw.text((pad, 20), "Call 200  —  Look 93 full seat view beside V1", fill=TEXT, font=f_title)
    draw.text((pad, 68), "Blind letters M and N beside V1 copy  |  rough above, film below  |  main light untouched  |  JPG scaled to 1568px wide", fill=MUTED, font=f_sub)

    v1_tile = v1_img.resize((tw, th), Image.Resampling.LANCZOS)

    for ci, col in enumerate(cols):
        x = row_lbl_w + pad + ci * (tw + pad)
        draw.text((x + 8, top_h + 6), col, fill=TEXT, font=f_lbl)

    for ri, tier in enumerate(rows):
        y = top_h + col_lbl_h + pad + ri * (th + pad)
        draw.text((pad, y + th // 2 - 18), tier, fill=TEXT, font=f_lbl)
        for ci, col in enumerate(cols):
            x = row_lbl_w + pad + ci * (tw + pad)
            if col == "V1":
                tile = v1_tile
            else:
                src = BLIND_MAP[col][f"seat_{tier}"]
                tile = Image.open(src).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
            canvas.paste(tile, (x, y))

    png_path = WORK_DIR / "call200_seat_full.png"
    canvas.save(png_path)

    target_w = 1568
    target_h = round(H * target_w / W)
    scaled = canvas.resize((target_w, target_h), Image.Resampling.LANCZOS)
    jpg_path = OUT_DIR / "call200_seat_full.jpg"
    scaled.save(jpg_path, quality=92, subsampling=0)
    return jpg_path, (W, H), (target_w, target_h)


def make_bench_faces(f1_img: Image.Image, tier: str):
    """Way 2: 4 faces (R, X, C, S) on bench.page.ts beside F1 (including F1 lower-left scowl panel)."""
    f_title = load_font(26)
    f_sub = load_font(17)
    f_lbl = load_font(22)

    tw, th = 440, 440
    pad = 20
    top_h = 90
    row_lbl_w = 136
    col_lbl_h = 38
    cols = ["M", "N", "F1"]
    faces = ["R", "X", "C", "S"]

    W = row_lbl_w + len(cols) * tw + (len(cols) + 1) * pad
    H = top_h + col_lbl_h + len(faces) * th + (len(faces) + 1) * pad
    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)

    draw.text((pad, 16), f"Call 200  —  Sal on bench ({tier}, grade=page, player's eye) beside F1", fill=TEXT, font=f_title)
    draw.text((pad, 52), "Blind letters M and N beside F1 copy  |  R rest, X smile, C chuckle, S scowl (F1 lower-left)  |  main light untouched", fill=MUTED, font=f_sub)

    for ci, col in enumerate(cols):
        x = row_lbl_w + pad + ci * (tw + pad)
        draw.text((x + 6, top_h + 6), col, fill=TEXT, font=f_lbl)

    for ri, face in enumerate(faces):
        y = top_h + col_lbl_h + pad + ri * (th + pad)
        draw.text((pad, y + th // 2 - 14), FACE_LABELS[face], fill=TEXT, font=f_lbl)

        for ci, col in enumerate(cols):
            x = row_lbl_w + pad + ci * (tw + pad)
            if col == "F1":
                tile = f1_img.crop(F1_CROPS[face]).resize((tw, th), Image.Resampling.LANCZOS)
            else:
                src = BLIND_MAP[col][f"bench_{tier}"] / f"{face}.png"
                tile = Image.open(src).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
            canvas.paste(tile, (x, y))

    png_path = WORK_DIR / f"call200_bench_{tier}_faces.png"
    jpg_path = OUT_DIR / f"call200_bench_{tier}_faces.jpg"
    canvas.save(png_path)
    canvas.save(jpg_path, quality=93, subsampling=0)
    return jpg_path, canvas.size


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    v1_img = Image.open(REFS_DIR / "V1.png").convert("RGB")
    f1_img = Image.open(REFS_DIR / "F1.png").convert("RGB")

    # 1. Measure Look 93 seat exactly as look_builder_ten measured m107
    v1_metrics = measure_seat_image(REFS_DIR / "V1.png", V1_BOX, V1_SUBS, (180, 109))
    main_rough = measure_seat_image(BLIND_MAP["N"]["seat_rough"], SAL_BOX, SAL_SUBS, (177, 126))
    main_film = measure_seat_image(BLIND_MAP["N"]["seat_film"], SAL_BOX, SAL_SUBS, (177, 126))
    s1_rough = measure_seat_image(BLIND_MAP["M"]["seat_rough"], SAL_BOX, SAL_SUBS, (177, 126))
    s1_film = measure_seat_image(BLIND_MAP["M"]["seat_film"], SAL_BOX, SAL_SUBS, (177, 126))

    # 2. Build all 4 blind sheets
    p1, sz1 = make_seat_heads(v1_img)
    p2, sz2_raw, sz2_jpg = make_seat_full(v1_img)
    p3, sz3 = make_bench_faces(f1_img, "film")
    p4, sz4 = make_bench_faces(f1_img, "rough")

    # 3. Write blind key file (apart from sheets)
    key_text = """Call 200 — Skin clay colour trial (M111 pt 3)
Shared blind letter key for all four sheets:
  call200_seat_heads.jpg
  call200_seat_full.jpg
  call200_bench_film_faces.jpg
  call200_bench_rough_faces.jpg

Blind mapping:
  M = S1   (trial skin clay colour alone: config/look.json materials.clay.colourA = "#c67668",
            sRGB [198, 118, 104], linear [0.5647, 0.1812, 0.1384])
  N = main (current origin/main skin clay colour: config/look.json materials.clay.colourA = "#d9a08e",
            sRGB [217, 160, 142], linear [0.6939, 0.3515, 0.2705])

Shared invariants across M and N:
  - Base head: B (96483569), geometry untouched
  - Body: main (sal-body), untouched
  - Light: main (r44), untouched
  - Only change between N and M: materials.clay.colourA (#d9a08e -> #c67668)
"""
    (OUT_DIR / "call200_skin.key.txt").write_text(key_text, encoding="utf-8")

    # 4. Write metrics.json
    metrics = {
        "call": "Call 200 (M111 pt 3)",
        "method": "Exact look_builder_ten (d3ba098d:pipeline/look/bench/m107) cheek boxes & formula: Sat=(max-min)/max on mean sRGB; Luma=0.2126*R+0.7152*G+0.0722*B",
        "boxes": {
            "SAL_BOX_in_3566x2006": list(SAL_BOX),
            "SAL_SUBS_in_360x360": {k: list(v) for k, v in SAL_SUBS.items()},
            "V1_BOX_in_2720x1530": list(V1_BOX),
            "V1_SUBS_in_360x360": {k: list(v) for k, v in V1_SUBS.items()},
        },
        "clay_colours": {
            "main": hex_info("#d9a08e"),
            "S1": hex_info("#c67668"),
        },
        "assets_sha256": {
            "head_B_film": sha256_file(ROOT / "out/work/head_B/sal-head.film.glb"),
            "head_B_rough": sha256_file(ROOT / "out/work/head_B/sal-head.rough.glb"),
            "head_S1_film": sha256_file(ROOT / "out/work/head_S1/sal-head.film.glb"),
            "head_S1_rough": sha256_file(ROOT / "out/work/head_S1/sal-head.rough.glb"),
            "body_film": sha256_file(ROOT / "out/work/sal/sal-body.film.glb"),
            "body_rough": sha256_file(ROOT / "out/work/sal/sal-body.rough.glb"),
        },
        "seat_measurements": {
            "V1": v1_metrics,
            "main_rough": main_rough,
            "main_film": main_film,
            "S1_rough": s1_rough,
            "S1_film": s1_film,
        },
        "sheets": {
            "call200_seat_heads.jpg": {"size": list(sz1)},
            "call200_seat_full.jpg": {"native_png_size": list(sz2_raw), "jpg_size": list(sz2_jpg)},
            "call200_bench_film_faces.jpg": {"size": list(sz3)},
            "call200_bench_rough_faces.jpg": {"size": list(sz4)},
        },
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")

    print("MEASURED Look 93 seat metrics (exact look_builder_ten boxes):")
    for name, m in [
        ("V1", v1_metrics),
        ("main rough", main_rough),
        ("S1   rough", s1_rough),
        ("main film ", main_film),
        ("S1   film ", s1_film),
    ]:
        cl, cr, fh = m["cheek.L"], m["cheek.R"], m["forehead"]
        print(
            f"  {name:10s} | cheek.L Sat={cl['sat']:.3f} R/B={cl['r_over_b']:.2f} L={cl['luma']:5.1f} RGB={cl['rgb']} | "
            f"cheek.R Sat={cr['sat']:.3f} R/B={cr['r_over_b']:.2f} L={cr['luma']:5.1f} RGB={cr['rgb']} | "
            f"forehead Sat={fh['sat']:.3f} L={fh['luma']:5.1f}"
        )
    print("Wrote 4 sheets + call200_skin.key.txt + metrics.json")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Compose M185 Point 7 one-sheet, blind review pairs/trio, and metrics.json.

Reads read-only copies of approved F1 and P1 (copied to /tmp/ first) and the 8
shared-studio 600x600 renders from /tmp/m185_p7_raw/.
"""

from __future__ import annotations

import json
import os
import shutil
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = "/home/user/workspace/VR-Poker"
RAW_DIR = "/tmp/m185_p7_raw"
OUT_DIR = os.path.join(REPO, "pipeline", "look", "bench", "m185_p7_onesheet")
TABLE_PATH = "/tmp/wt_try2/pipeline/blender/look/sal_table.json"
APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")

os.makedirs(OUT_DIR, exist_ok=True)


def load_font(size: int = 20):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.isfile(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def make_f1_tile_600(tbl: dict) -> tuple[Image.Image, list[int], int]:
    """Copy approved F1 to /tmp, crop rest tile (700x740), uniformly scale to 568x600, center in 600x600."""
    tmp_f1 = "/tmp/m185_p7_f1_readonly.png"
    shutil.copyfile(APPROVED_F1, tmp_f1)
    f1 = Image.open(tmp_f1).convert("RGB")
    box = tuple(tbl["f1_front"]["cut_box"])  # [250, 60, 950, 800] -> 700x740
    crop = f1.crop(box)
    cw, ch = crop.size
    scale = 600.0 / float(ch)  # sx == sy
    sw = int(round(cw * scale))  # 568
    sh = 600
    resized = crop.resize((sw, sh), Image.Resampling.LANCZOS)
    bg = resized.getpixel((6, 6))
    canvas = Image.new("RGB", (600, 600), bg)
    x_off = (600 - sw) // 2
    canvas.paste(resized, (x_off, 0))
    return canvas, [sw, sh], x_off


def make_p1_side_600(tbl: dict) -> tuple[Image.Image, list[int], int]:
    """Copy approved P1 to /tmp, crop side [1090, 150, 1460, 510] (370x360), uniformly scale to 600x584 (sx == sy), center in 600x600."""
    tmp_p1 = "/tmp/m185_p7_p1_readonly.png"
    shutil.copyfile(APPROVED_P1, tmp_p1)
    p1 = Image.open(tmp_p1).convert("RGB")
    box = tuple(tbl["p1_side"]["cut_box"])  # [1090, 150, 1460, 510] -> 370x360
    crop = p1.crop(box)
    cw, ch = crop.size
    scale = 600.0 / float(cw)  # sx == sy = 1.621622
    sw = 600
    sh = int(round(ch * scale))  # 584
    resized = crop.resize((sw, sh), Image.Resampling.LANCZOS)
    bg = resized.getpixel((6, 6))
    canvas = Image.new("RGB", (600, 600), bg)
    y_off = (600 - sh) // 2  # 8
    canvas.paste(resized, (0, y_off))
    return canvas, [sw, sh], y_off


def measure_fg_bbox(img: Image.Image, tol: float = 16.0) -> dict:
    arr = np.asarray(img, dtype=np.float32)
    corners = np.concatenate(
        [
            arr[:12, :12].reshape(-1, 3),
            arr[:12, -12:].reshape(-1, 3),
            arr[-12:, :12].reshape(-1, 3),
        ],
        axis=0,
    )
    bg = np.median(corners, axis=0)
    mask = np.linalg.norm(arr - bg[None, None, :], axis=2) > tol
    ys, xs = np.where(mask)
    if len(ys) == 0:
        return {"bg_rgb": [round(float(c), 1) for c in bg], "bbox": None}
    return {
        "bg_rgb": [round(float(c), 1) for c in bg],
        "x_min": int(xs.min()),
        "x_max": int(xs.max()),
        "y_min": int(ys.min()),
        "y_max": int(ys.max()),
        "width_px": int(xs.max() - xs.min() + 1),
        "height_px": int(ys.max() - ys.min() + 1),
    }


def draw_centered_text(draw: ImageDraw.ImageDraw, cx: int, cy: int, text: str, font, fill=(25, 25, 28)):
    bb = draw.textbbox((0, 0), text, font=font)
    tw = bb[2] - bb[0]
    th = bb[3] - bb[1]
    draw.text((cx - tw // 2, cy - th // 2), text, font=font, fill=fill)


def make_panel_strip(panels: list[tuple[str, Image.Image]], header_h: int = 44, gap: int = 8, bg=(242, 242, 244)) -> Image.Image:
    n = len(panels)
    w = n * 600 + (n + 1) * gap
    h = header_h + 600 + 2 * gap
    canvas = Image.new("RGB", (w, h), bg)
    draw = ImageDraw.Draw(canvas)
    font = load_font(20)
    for i, (label, img) in enumerate(panels):
        x = gap + i * (600 + gap)
        draw_centered_text(draw, x + 300, gap + header_h // 2, label, font)
        canvas.paste(img, (x, gap + header_h))
    return canvas


def make_blank_label_tile(title: str, subtitle: str) -> Image.Image:
    tile = Image.new("RGB", (600, 600), (235, 235, 237))
    draw = ImageDraw.Draw(tile)
    draw.rectangle([16, 16, 583, 583], outline=(205, 205, 210), width=2)
    draw_centered_text(draw, 300, 278, title, load_font(28), fill=(55, 55, 62))
    draw_centered_text(draw, 300, 322, subtitle, load_font(18), fill=(105, 105, 115))
    return tile


def main():
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    with open(os.path.join(RAW_DIR, "render_spec.json"), "r", encoding="utf-8") as f:
        render_spec = json.load(f)

    f1_600, f1_scaled_sz, f1_x_off = make_f1_tile_600(tbl)
    p1_600, p1_scaled_sz, p1_y_off = make_p1_side_600(tbl)

    imgs = {}
    for head in ("try2", "second_take"):
        for view in ("front", "side", "turn_30", "turn_50"):
            p = os.path.join(RAW_DIR, f"{head}_{view}.png")
            im = Image.open(p).convert("RGB")
            assert im.size == (600, 600), f"{p} has size {im.size}, expected (600, 600)"
            imgs[f"{head}_{view}"] = im

    # 1. Main 4-row x 3-column comparison one-sheet
    gap = 10
    title_h = 56
    row_hdr_h = 38
    tile_sz = 600
    cols = 3
    rows = 4
    total_w = cols * tile_sz + (cols + 1) * gap
    total_h = title_h + rows * (row_hdr_h + tile_sz + gap) + gap

    sheet = Image.new("RGB", (total_w, total_h), (242, 242, 244))
    draw = ImageDraw.Draw(sheet)
    draw_centered_text(
        draw,
        total_w // 2,
        title_h // 2 + 2,
        "M185 Point 7 — Both Sal Heads: One Sheet, One Size, One Studio Light (64-Sample Cycles AgX)",
        load_font(22),
        fill=(20, 20, 24),
    )

    row_specs = [
        (
            ("Approved F1 Rest Tile", f1_600),
            ("Try 2 (68-Shape Rig, f45fe998)", imgs["try2_front"]),
            ("Second Take (Pass 8, 402be592)", imgs["second_take_front"]),
        ),
        (
            ("Approved P1 Side (Unstretched 600x584)", p1_600),
            ("Try 2 Side (f45fe998)", imgs["try2_side"]),
            ("Second Take Side (402be592)", imgs["second_take_side"]),
        ),
        (
            ("30° Turn Reference", make_blank_label_tile("30° Three-Quarter Turn", "(No approved 30° still — side-by-side comparison)")),
            ("Try 2 30° Turn", imgs["try2_turn_30"]),
            ("Second Take 30° Turn", imgs["second_take_turn_30"]),
        ),
        (
            ("50° Turn Reference", make_blank_label_tile("50° Three-Quarter Turn", "(No approved 50° still — side-by-side comparison)")),
            ("Try 2 50° Turn", imgs["try2_turn_50"]),
            ("Second Take 50° Turn", imgs["second_take_turn_50"]),
        ),
    ]

    font_hdr = load_font(19)
    for r_idx, row in enumerate(row_specs):
        y_top = title_h + r_idx * (row_hdr_h + tile_sz + gap)
        for c_idx, (label, tile_img) in enumerate(row):
            x_left = gap + c_idx * (tile_sz + gap)
            draw_centered_text(draw, x_left + tile_sz // 2, y_top + row_hdr_h // 2, label, font_hdr, fill=(25, 25, 30))
            sheet.paste(tile_img, (x_left, y_top + row_hdr_h))

    onesheet_path = os.path.join(OUT_DIR, "m185_p7_both_heads_onesheet.png")
    sheet.save(onesheet_path, optimize=True)

    # 2. Blind front pair — Try 2 (NO commit hashes, NO branch names, NO scores)
    pair_try2 = make_panel_strip([
        ("Built Front", imgs["try2_front"]),
        ("Approved F1 Rest Tile", f1_600),
    ])
    pair_try2.save(os.path.join(OUT_DIR, "blind_front_pair_try2.png"), optimize=True)

    # 3. Blind front pair — Second Take (NO commit hashes, NO branch names, NO scores)
    pair_second = make_panel_strip([
        ("Built Front", imgs["second_take_front"]),
        ("Approved F1 Rest Tile", f1_600),
    ])
    pair_second.save(os.path.join(OUT_DIR, "blind_front_pair_second_take.png"), optimize=True)

    # 4. Blind front trio (Approved F1 Rest Tile | Head A | Head B)
    trio = make_panel_strip([
        ("Approved F1 Rest Tile", f1_600),
        ("Head A", imgs["try2_front"]),
        ("Head B", imgs["second_take_front"]),
    ])
    trio.save(os.path.join(OUT_DIR, "blind_front_trio.png"), optimize=True)

    # 5. metrics.json
    metrics = {
        "m185_point": 7,
        "clean_tree": True,
        "base_branch_commit": "336d781e",
        "heads": {
            "try2": {
                "label": "Try 2 (68-Shape Rig)",
                "blind_trio_slot": "Head A",
                "branch": "origin/agent/blender-look",
                "code_commit": "f45fe998",
                "code_commit_full": "f45fe99807d25932152237823851b7d7c89ee25b",
                "proof_commit": "82082204",
            },
            "second_take": {
                "label": "Second Take (Pass 8)",
                "blind_trio_slot": "Head B",
                "branch": "origin/agent/blender-look-alt",
                "code_commit": "402be592",
                "code_commit_full": "402be592531f7e2ba1f5ce758b8cbf778665e687",
                "proof_commit": "589f8076",
            },
        },
        "f1_unstretched_size": f1_scaled_sz,
        "f1_x_off": f1_x_off,
        "f1_cut_box": tbl["f1_front"]["cut_box"],
        "p1_unstretched_size": p1_scaled_sz,
        "p1_y_off": p1_y_off,
        "p1_cut_box": tbl["p1_side"]["cut_box"],
        "p1_uniform_scale_sx_eq_sy": True,
        "p1_scale_xy": round(600.0 / float(tbl["p1_side"]["cut_box"][2] - tbl["p1_side"]["cut_box"][0]), 6),
        "shared_render_spec": render_spec,
        "tile_measurements": {
            "f1_front": measure_fg_bbox(f1_600),
            "try2_front": measure_fg_bbox(imgs["try2_front"]),
            "second_take_front": measure_fg_bbox(imgs["second_take_front"]),
            "p1_side": measure_fg_bbox(p1_600),
            "try2_side": measure_fg_bbox(imgs["try2_side"]),
            "second_take_side": measure_fg_bbox(imgs["second_take_side"]),
        },
        "outputs": [
            "m185_p7_both_heads_onesheet.png",
            "blind_front_pair_try2.png",
            "blind_front_pair_second_take.png",
            "blind_front_trio.png",
            "metrics.json",
        ],
    }
    with open(os.path.join(OUT_DIR, "metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("COMPOSED ALL 5 OUTPUTS ->", OUT_DIR)
    print(json.dumps(metrics["tile_measurements"], indent=2))


if __name__ == "__main__":
    main()

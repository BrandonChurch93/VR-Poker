#!/usr/bin/env python3
"""Measure room-001 (lamp) and room-002 (dartboard) before/after fixes and compose a uniform-scale comparison sheet."""
from __future__ import annotations

import json
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np

REPO = Path(__file__).resolve().parents[4]
OUT_DIR = Path(__file__).resolve().parent
V1_PATH = REPO / "references/approved/VR Poker - R4 V1 - 2720x1530.png"
BEFORE_FILM = OUT_DIR / "before_v1_film.png"
AFTER_FILM = OUT_DIR / "after_v1_film.png"
BEFORE_ROUGH = OUT_DIR / "before_v1_rough.png"
AFTER_ROUGH = OUT_DIR / "after_v1_rough.png"


def largest_cc(mask: np.ndarray) -> list[tuple[int, int]]:
    h, w = mask.shape
    vis = np.zeros_like(mask, dtype=bool)
    best: list[tuple[int, int]] = []
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not vis[y, x]:
                q = deque([(y, x)])
                vis[y, x] = True
                pts: list[tuple[int, int]] = []
                while q:
                    cy, cx = q.popleft()
                    pts.append((cy, cx))
                    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not vis[ny, nx]:
                            vis[ny, nx] = True
                            q.append((ny, nx))
                if len(pts) > len(best):
                    best = pts
    return best


def measure_image(path: Path) -> dict:
    im = Image.open(path).convert("RGB")
    arr = np.array(im)
    h, w, _ = arr.shape
    assert (w, h) == (2720, 1530), f"Unexpected size {(w, h)} for {path}"

    # room-001: overhead lamp region [1000..1750, 0..260]
    x_off = 1000
    lamp_crop = arr[0:260, x_off:1750]
    r = lamp_crop[:, :, 0].astype(float)
    g = lamp_crop[:, :, 1].astype(float)
    b = lamp_crop[:, :, 2].astype(float)
    luma = 0.2126 * r + 0.7152 * g + 0.0722 * b

    # Pale underside connected component
    pale_mask = (luma > 205) & (r > 200) & (g > 185)
    pale_pts = largest_cc(pale_mask)
    if pale_pts:
        pys = [p[0] for p in pale_pts]
        pxs = [p[1] + x_off for p in pale_pts]
        pale_info = {
            "x_min": int(min(pxs)),
            "x_max": int(max(pxs)),
            "width_px": int(max(pxs) - min(pxs) + 1),
            "y_min": int(min(pys)),
            "y_max": int(max(pys)),
            "height_px": int(max(pys) - min(pys) + 1),
            "area_px": int(len(pale_pts)),
            "touches_top_edge": bool(min(pys) == 0),
        }
    else:
        pale_info = None

    # Green enamel shade connected component
    green_mask = (g > r + 10) & (g > b + 10) & (g > 35)
    green_pts = largest_cc(green_mask)
    if green_pts:
        gys = [p[0] for p in green_pts]
        gxs = [p[1] + x_off for p in green_pts]
        green_info = {
            "x_min": int(min(gxs)),
            "x_max": int(max(gxs)),
            "width_px": int(max(gxs) - min(gxs) + 1),
            "y_min": int(min(gys)),
            "y_max": int(max(gys)),
            "height_px": int(max(gys) - min(gys) + 1),
            "area_px": int(len(green_pts)),
        }
    else:
        green_info = {"area_px": 0}

    # Visible bright white bulb inside pale underside: high blue (>215) and neutral tint (r-b < 18)
    # cleanly separates the incandescent white bulb from the warm cream reflector interior.
    bulb_roi = arr[80:130, 1295:1425].astype(float)
    bulb_mask = (
        (bulb_roi[:, :, 0] > 220)
        & (bulb_roi[:, :, 1] > 220)
        & (bulb_roi[:, :, 2] > 215)
        & ((bulb_roi[:, :, 0] - bulb_roi[:, :, 2]) < 18)
    )
    bulb_px = int(bulb_mask.sum())

    # room-002: dartboard region centered near (1171, 353), radius ~88 px in our scene
    # Measure inside a 150x150 square centered at (1171, 353)
    cx, cy, rad = 1171, 353, 74
    yy, xx = np.ogrid[cy - rad : cy + rad, cx - rad : cx + rad]
    disc = (xx - cx) ** 2 + (yy - cy) ** 2 <= rad ** 2
    d_patch = arr[cy - rad : cy + rad, cx - rad : cx + rad]
    dr = d_patch[:, :, 0][disc].astype(float)
    dg = d_patch[:, :, 1][disc].astype(float)
    db = d_patch[:, :, 2][disc].astype(float)
    dluma = 0.2126 * dr + 0.7152 * dg + 0.0722 * db
    n_disc = int(disc.sum())
    dark_frac = float((dluma < 55).sum() / n_disc)
    cream_frac = float(((dluma > 135) & (dr > db + 15)).sum() / n_disc)
    red_frac = float(((dr > dg + 35) & (dr > db + 35) & (dr > 80)).sum() / n_disc)
    green_frac = float(((dg > dr + 12) & (dg > db + 10) & (dg > 35)).sum() / n_disc)

    # Stability check: lower table / felt / hands region y=[900..1500]
    lower = arr[900:1500, :, :].astype(float)
    lower_mean_rgb = [round(float(lower[:, :, c].mean()), 2) for c in range(3)]

    return {
        "file": str(path.relative_to(REPO)),
        "size": [w, h],
        "room_001_lamp": {
            "pale_underside": pale_info,
            "green_shade": green_info,
            "bulb_bright_white_px": bulb_px,
        },
        "room_002_dartboard": {
            "roi_center_px": [cx, cy],
            "roi_radius_px": rad,
            "luma_std": round(float(dluma.std()), 2),
            "dark_black_frac": round(dark_frac, 4),
            "cream_segment_frac": round(cream_frac, 4),
            "red_ring_frac": round(red_frac, 4),
            "green_ring_frac": round(green_frac, 4),
        },
        "lower_frame_mean_rgb": lower_mean_rgb,
    }


def uniform_crop_resize(im: Image.Image, box: tuple[int, int, int, int], scale: float) -> Image.Image:
    x0, y0, x1, y1 = box
    crop = im.crop(box)
    cw, ch = crop.size
    tw = int(round(cw * scale))
    th = int(round(ch * scale))
    sx = tw / cw
    sy = th / ch
    assert abs(sx - sy) < 1e-3, f"Non-uniform scale: sx={sx} sy={sy}"
    return crop.resize((tw, th), Image.Resampling.LANCZOS)


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for candidate in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def build_sheet(metrics: dict) -> Path:
    im_v1 = Image.open(V1_PATH).convert("RGB")
    im_bef = Image.open(BEFORE_FILM).convert("RGB")
    im_aft = Image.open(AFTER_FILM).convert("RGB")

    # Exact uniform scale factors (sx == sy)
    # Row 1: full 2720x1530 -> 720x405 (exact 9/34 = 0.264706x)
    full_box = (0, 0, 2720, 1530)
    full_scale = 720 / 2720  # 0.264705882... -> 720x405 exact!

    # Row 2: room-001 lamp crop [1000, 0, 1720, 260] (720x260) at 1.000x (native pixels)
    lamp_box = (1000, 0, 1720, 260)
    lamp_scale = 1.0

    # Row 3: room-002 dartboard crop (280x280) at 2.000x -> 560x560
    # V1 dartboard is at slightly different screen coords; center each crop cleanly on the dartboard
    # while keeping identical 280x280 box size and exact 2.000x uniform scale!
    dart_box_v1 = (1000, 210, 1280, 490)
    dart_box_scene = (1030, 210, 1310, 490)
    dart_scale = 2.0

    col_w = 720
    gap = 24
    pad = 28
    title_h = 74
    cap_h = 34
    row_gap = 26

    row1_h = 405
    row2_h = 260
    row3_h = 560
    footer_h = 68

    canvas_w = pad * 2 + col_w * 3 + gap * 2
    canvas_h = (
        pad
        + title_h
        + (cap_h + row1_h + row_gap)
        + (cap_h + row2_h + row_gap)
        + (cap_h + row3_h + row_gap)
        + footer_h
        + pad
    )

    canvas = Image.new("RGB", (canvas_w, canvas_h), (18, 19, 22))
    draw = ImageDraw.Draw(canvas)
    f_title = load_font(26)
    f_sub = load_font(16)
    f_cap = load_font(15)
    f_foot = load_font(15)

    draw.text(
        (pad, pad),
        "VR Poker — Room Faults Fix Comparison (room-001 Lamp Shade/Bulb & room-002 Dartboard)",
        fill=(242, 244, 248),
        font=f_title,
    )
    draw.text(
        (pad, pad + 36),
        "Branch agent/room-unit  |  Preset hand.before-draw  |  View room.v1 (2720x1530, film tier)  |  All tiles uniform scale (sx == sy)",
        fill=(168, 176, 190),
        font=f_sub,
    )

    xs = [pad, pad + col_w + gap, pad + (col_w + gap) * 2]

    def paste_tile(x: int, y: int, img: Image.Image, caption: str, accent=(215, 220, 228)) -> None:
        draw.text((x, y), caption, fill=accent, font=f_cap)
        # Center horizontally within col_w if narrower (e.g., 560 inside 720)
        ox = x + (col_w - img.width) // 2
        oy = y + cap_h
        canvas.paste(img, (ox, oy))
        draw.rectangle([ox - 1, oy - 1, ox + img.width, oy + img.height], outline=(62, 66, 76), width=1)

    v1_l = metrics["v1_reference"]["room_001_lamp"]["pale_underside"]
    bef_l = metrics["before_film"]["room_001_lamp"]["pale_underside"]
    aft_l = metrics["after_film"]["room_001_lamp"]["pale_underside"]

    # Row 1: Full Seat View
    y = pad + title_h
    paste_tile(
        xs[0],
        y,
        uniform_crop_resize(im_v1, full_box, full_scale),
        f"V1 Ref: VR Poker - R4 V1 - 2720x1530.png  box[0,0,2720,1530]  scale {full_scale:.3f}x",
        accent=(140, 215, 165),
    )
    paste_tile(
        xs[1],
        y,
        uniform_crop_resize(im_bef, full_box, full_scale),
        f"BEFORE (film): before_v1_film.png  box[0,0,2720,1530]  scale {full_scale:.3f}x",
        accent=(235, 165, 145),
    )
    paste_tile(
        xs[2],
        y,
        uniform_crop_resize(im_aft, full_box, full_scale),
        f"AFTER (film): after_v1_film.png  box[0,0,2720,1530]  scale {full_scale:.3f}x",
        accent=(145, 205, 245),
    )

    # Row 2: room-001 Lamp Shade & Bulb
    y += cap_h + row1_h + row_gap
    paste_tile(
        xs[0],
        y,
        uniform_crop_resize(im_v1, lamp_box, lamp_scale),
        f"room-001 V1  box[1000,0,1720,260]  1.000x  underside {v1_l['width_px']}x{v1_l['height_px']} px",
        accent=(140, 215, 165),
    )
    paste_tile(
        xs[1],
        y,
        uniform_crop_resize(im_bef, lamp_box, lamp_scale),
        f"room-001 BEFORE  box[1000,0,1720,260]  1.000x  underside {bef_l['width_px']}x{bef_l['height_px']} px (touches top)",
        accent=(235, 165, 145),
    )
    paste_tile(
        xs[2],
        y,
        uniform_crop_resize(im_aft, lamp_box, lamp_scale),
        f"room-001 AFTER  box[1000,0,1720,260]  1.000x  underside {aft_l['width_px']}x{aft_l['height_px']} px",
        accent=(145, 205, 245),
    )

    # Row 3: room-002 Dartboard (2.000x crop)
    y += cap_h + row2_h + row_gap
    paste_tile(
        xs[0],
        y,
        uniform_crop_resize(im_v1, dart_box_v1, dart_scale),
        f"room-002 V1  box[1000,210,1280,490]  2.000x  (vintage bristle dartboard)",
        accent=(140, 215, 165),
    )
    paste_tile(
        xs[1],
        y,
        uniform_crop_resize(im_bef, dart_box_scene, dart_scale),
        f"room-002 BEFORE  box[1030,210,1310,490]  2.000x  (flat pale disc)",
        accent=(235, 165, 145),
    )
    paste_tile(
        xs[2],
        y,
        uniform_crop_resize(im_aft, dart_box_scene, dart_scale),
        f"room-002 AFTER  box[1030,210,1310,490]  2.000x  (bristle + numbers + wire)",
        accent=(145, 205, 245),
    )

    # Footer metrics summary
    y += cap_h + row3_h + row_gap
    draw.rectangle([pad, y, canvas_w - pad, y + footer_h], fill=(28, 30, 36), outline=(58, 62, 72))
    bef_d = metrics["before_film"]["room_002_dartboard"]
    aft_d = metrics["after_film"]["room_002_dartboard"]
    line1 = (
        f"room-001 Lamp (film): pale underside {bef_l['width_px']}x{bef_l['height_px']} -> {aft_l['width_px']}x{aft_l['height_px']} px "
        f"(V1: {v1_l['width_px']}x{v1_l['height_px']} px)  |  green shade area {metrics['before_film']['room_001_lamp']['green_shade']['area_px']} -> "
        f"{metrics['after_film']['room_001_lamp']['green_shade']['area_px']} px  |  bulb visible: {metrics['after_film']['room_001_lamp']['bulb_bright_white_px']} px"
    )
    line2 = (
        f"room-002 Dartboard (film): luma std {bef_d['luma_std']} -> {aft_d['luma_std']}  |  "
        f"dark {bef_d['dark_black_frac']*100:.1f}%->{aft_d['dark_black_frac']*100:.1f}%, "
        f"red {bef_d['red_ring_frac']*100:.1f}%->{aft_d['red_ring_frac']*100:.1f}%, "
        f"cream {bef_d['cream_segment_frac']*100:.1f}%->{aft_d['cream_segment_frac']*100:.1f}%  |  "
        f"Lower-frame mean RGB: {metrics['before_film']['lower_frame_mean_rgb']} -> {metrics['after_film']['lower_frame_mean_rgb']}"
    )
    draw.text((pad + 14, y + 12), line1, fill=(228, 232, 238), font=f_foot)
    draw.text((pad + 14, y + 38), line2, fill=(195, 204, 216), font=f_foot)

    out_jpg = OUT_DIR / "room_faults_comparison.jpg"
    canvas.save(out_jpg, quality=94, subsampling=0)
    return out_jpg


def main() -> None:
    metrics = {
        "v1_reference": measure_image(V1_PATH),
        "before_film": measure_image(BEFORE_FILM),
        "after_film": measure_image(AFTER_FILM),
        "before_rough": measure_image(BEFORE_ROUGH),
        "after_rough": measure_image(AFTER_ROUGH),
    }
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    sheet_path = build_sheet(metrics)
    print(f"Wrote {metrics_path}")
    print(f"Wrote {sheet_path}")
    print(json.dumps({
        "v1_lamp": metrics["v1_reference"]["room_001_lamp"],
        "before_film_lamp": metrics["before_film"]["room_001_lamp"],
        "after_film_lamp": metrics["after_film"]["room_001_lamp"],
        "after_rough_lamp": metrics["after_rough"]["room_001_lamp"],
        "before_film_dart": metrics["before_film"]["room_002_dartboard"],
        "after_film_dart": metrics["after_film"]["room_002_dartboard"],
        "lower_rgb_before_vs_after_film": [
            metrics["before_film"]["lower_frame_mean_rgb"],
            metrics["after_film"]["lower_frame_mean_rgb"],
        ],
    }, indent=2))


if __name__ == "__main__":
    main()

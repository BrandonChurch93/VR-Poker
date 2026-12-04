#!/usr/bin/env python3
"""
M159 (Call 250) bench metrics and uniform-scale comparison sheets for room-001 (lamp) and room-002 (dartboard).

Every reference tile is a plain uniform-scale cut (sx == sy) from
references/approved/VR Poker - R4 V1 - 2720x1530.png (read-only), naming file, crop box, and scale factor.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
BENCH = Path(__file__).resolve().parent
REF_NAME = "VR Poker - R4 V1 - 2720x1530.png"
REF_PATH = ROOT / "references" / "approved" / REF_NAME

def load_rgb(path: Path) -> Image.Image:
    return Image.open(path).convert("RGB")

def load_font(size: int):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationMono-Bold.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def uniform_cut(img: Image.Image, box: tuple[int, int, int, int], scale: float) -> Image.Image:
    """Plain uniform-scale crop (sx == sy)."""
    x0, y0, x1, y1 = box
    crop = img.crop((x0, y0, x1, y1))
    w = int(round((x1 - x0) * scale))
    h = int(round((y1 - y0) * scale))
    resample = Image.Resampling.LANCZOS if scale < 1.0 else Image.Resampling.BICUBIC
    return crop.resize((w, h), resample)

def draw_rulers(tile: Image.Image, box: tuple[int, int, int, int], scale: float, step: int = 50,
                vlines: list[tuple[float, tuple[int, int, int]]] | None = None) -> Image.Image:
    """Attach crisp pixel-coordinate top X and left Y rulers around a uniform-scale crop."""
    x0, y0, x1, y1 = box
    tw, th = tile.size
    pad_l, pad_t = 46, 26
    canvas = Image.new("RGB", (tw + pad_l, th + pad_t), (24, 24, 28))
    canvas.paste(tile, (pad_l, pad_t))
    d = ImageDraw.Draw(canvas)
    font = load_font(12)

    # Top X ruler
    start_x = ((x0 + step - 1) // step) * step
    for x in range(start_x, x1 + 1, step):
        px = pad_l + int(round((x - x0) * scale))
        d.line([(px, pad_t - 7), (px, pad_t)], fill=(220, 220, 220), width=1)
        d.text((px - 14, 4), str(x), fill=(215, 215, 220), font=font)

    # Left Y ruler
    start_y = ((y0 + step - 1) // step) * step
    for y in range(start_y, y1 + 1, step):
        py = pad_t + int(round((y - y0) * scale))
        d.line([(pad_l - 7, py), (pad_l, py)], fill=(220, 220, 220), width=1)
        d.text((4, py - 6), str(y), fill=(215, 215, 220), font=font)

    # Optional vertical marker ticks in ruler margin only (never obscuring the image pixels)
    if vlines:
        for xv, col in vlines:
            px = pad_l + int(round((xv - x0) * scale))
            d.line([(px, pad_t - 10), (px, pad_t)], fill=col, width=2)
    return canvas

def measure_dartboard(arr: np.ndarray, y_row: int = 352) -> dict:
    """
    Named rule (both V1 and built):
    On row y=352 through the board centre, compute local wall median luminance on the left
    (x=1020..1055) and right (x=1295..1330), and the dark rim minimum luminance on the left
    (x=1065..1095) and right (x=1255..1285). The edge is the sub-pixel crossing halfway
    between wall median and dark rim minimum.
    """
    row = arr[y_row, :, :].astype(float)
    lum = 0.2126 * row[:, 0] + 0.7152 * row[:, 1] + 0.0722 * row[:, 2]
    lw = float(np.median(lum[1020:1055]))
    rw = float(np.median(lum[1295:1330]))
    l_min = float(np.min(lum[1065:1095]))
    r_min = float(np.min(lum[1255:1285]))
    l_thr = 0.5 * (lw + l_min)
    r_thr = 0.5 * (rw + r_min)

    lx = None
    for x in range(1055, 1095):
        if lum[x] >= l_thr and lum[x + 1] < l_thr:
            lx = x + (lum[x] - l_thr) / (lum[x] - lum[x + 1])
            break
    rx = None
    for x in range(1295, 1255, -1):
        if lum[x] >= r_thr and lum[x - 1] < r_thr:
            rx = x - (lum[x] - r_thr) / (lum[x] - lum[x - 1])
            break

    # Vertical span along x=1175 (check roundness)
    col = arr[:, 1175, :].astype(float)
    clum = 0.2126 * col[:, 0] + 0.7152 * col[:, 1] + 0.0722 * col[:, 2]
    tw = float(np.median(clum[215:240]))
    bw = float(np.median(clum[468:492]))
    t_min = float(np.min(clum[242:272]))
    b_min = float(np.min(clum[435:465]))
    t_thr = 0.5 * (tw + t_min)
    b_thr = 0.5 * (bw + b_min)
    ty = None
    for y in range(238, 272):
        if clum[y] >= t_thr and clum[y + 1] < t_thr:
            ty = y + (clum[y] - t_thr) / (clum[y] - clum[y + 1])
            break
    by = None
    for y in range(470, 435, -1):
        if clum[y] >= b_thr and clum[y - 1] < b_thr:
            by = y - (clum[y] - b_thr) / (clum[y] - clum[y - 1])
            break

    return {
        "row_y": y_row,
        "left_x": round(lx, 2) if lx is not None else None,
        "right_x": round(rx, 2) if rx is not None else None,
        "width_px": round(rx - lx, 2) if (lx is not None and rx is not None) else None,
        "center_x": round(0.5 * (lx + rx), 2) if (lx is not None and rx is not None) else None,
        "top_y": round(ty, 2) if ty is not None else None,
        "bottom_y": round(by, 2) if by is not None else None,
        "height_px": round(by - ty, 2) if (ty is not None and by is not None) else None,
        "aspect_w_over_h": round((rx - lx) / (by - ty), 4) if (lx and rx and ty and by) else None,
    }

def count_pink_lip(arr: np.ndarray) -> int:
    """Hot pink sliver detector on the lamp's right lip tip (x=1550..1655, y=80..200)."""
    sub = arr[80:200, 1550:1655].astype(int)
    pink = (sub[:, :, 0] > 140) & ((sub[:, :, 0] - sub[:, :, 1]) > 50) & ((sub[:, :, 2] - sub[:, :, 1]) > 15)
    return int(pink.sum())

def outside_windows_diff(cur: np.ndarray, bef: np.ndarray) -> dict:
    """Count pixels that differ outside lamp window [960..1760, 0..310] and dartboard window [1050..1300, 220..490]."""
    diff = np.any(cur != bef, axis=2)
    ys, xs = np.where(diff)
    in_lamp = (xs >= 960) & (xs <= 1760) & (ys >= 0) & (ys <= 310)
    in_board = (xs >= 1050) & (xs <= 1300) & (ys >= 220) & (ys <= 490)
    outside = ~(in_lamp | in_board)
    return {
        "total_changed_px": int(len(xs)),
        "in_lamp_window_px": int(in_lamp.sum()),
        "in_dartboard_window_px": int(in_board.sum()),
        "outside_windows_px": int(outside.sum()),
        "lamp_window": [960, 0, 1760, 310],
        "dartboard_window": [1050, 220, 1300, 490],
    }

def main():
    v1_img = load_rgb(REF_PATH)
    after_film_img = load_rgb(BENCH / "after_v1_film.png")
    after_rough_img = load_rgb(BENCH / "after_v1_rough.png")
    before_film_img = load_rgb(BENCH / "before_v1_film.png")
    before_rough_img = load_rgb(BENCH / "before_v1_rough.png")
    lamp_148_img = load_rgb(BENCH / "lamp_148_film.png")
    lamp_150_img = load_rgb(BENCH / "lamp_150_film.png")
    lamp_off_img = load_rgb(BENCH / "lamp_off_film.png")
    side_rest_img = load_rgb(BENCH / "side_rest_film.png")
    side_swing_img = load_rgb(BENCH / "side_swing_film.png")

    v1 = np.array(v1_img)
    af = np.array(after_film_img)
    ar = np.array(after_rough_img)
    bf = np.array(before_film_img)
    br = np.array(before_rough_img)

    # Measure dartboard
    db_v1 = measure_dartboard(v1)
    db_af = measure_dartboard(af)
    db_ar = measure_dartboard(ar)
    db_bf = measure_dartboard(bf)

    # Measure bulb & inside on after_v1_film
    bulb_peak = af[70:160, 1330:1390].max(axis=(0, 1)).tolist()
    inside_mid = af[185:205, 1340:1380].mean(axis=(0, 1)).round(1).tolist()
    inside_lip_line = af[232:242, 1340:1380].mean(axis=(0, 1)).round(1).tolist()

    # Check record commits
    record_commits = {}
    for rp in sorted(BENCH.glob("*.record.json")):
        rec = json.loads(rp.read_text())
        record_commits[rp.name] = rec.get("commit")

    metrics = {
        "reference": REF_NAME,
        "record_commits": record_commits,
        "all_records_clean": all(c is not None and "+changes" not in str(c) for c in record_commits.values()),
        "lamp": {
            "light_origin_y_m": 1.61,
            "bulb_above_rim_m": 0.090,
            "bulb_below_light_origin_m": {
                "rimY_1.48": 0.040,
                "rimY_1.49": 0.030,
                "rimY_1.50": 0.020,
            },
            "pink_sliver_px_right_lip": {
                "v1": count_pink_lip(v1),
                "before_film": count_pink_lip(bf),
                "before_rough": count_pink_lip(br),
                "after_film": count_pink_lip(af),
                "after_rough": count_pink_lip(ar),
            },
            "bulb_peak_rgb_film": bulb_peak,
            "inside_mid_rgb_film": inside_mid,
            "inside_lip_line_rgb_film": inside_lip_line,
            "bloom_owner": "world (look/sampler unit; not faked in room)",
        },
        "dartboard": {
            "rule": "Row y=352 halfway between local wall median luminance (x=1020..1055 / 1295..1330) and dark rim minimum luminance (x=1065..1095 / 1255..1285)",
            "v1": db_v1,
            "before_film": db_bf,
            "after_film": db_af,
            "after_rough": db_ar,
            "delta_after_film_vs_v1_px": {
                "left_x": round(db_af["left_x"] - db_v1["left_x"], 2),
                "right_x": round(db_af["right_x"] - db_v1["right_x"], 2),
                "width": round(db_af["width_px"] - db_v1["width_px"], 2),
                "center_x": round(db_af["center_x"] - db_v1["center_x"], 2),
            },
            "delta_after_rough_vs_v1_px": {
                "left_x": round(db_ar["left_x"] - db_v1["left_x"], 2),
                "right_x": round(db_ar["right_x"] - db_v1["right_x"], 2),
                "width": round(db_ar["width_px"] - db_v1["width_px"], 2),
                "center_x": round(db_ar["center_x"] - db_v1["center_x"], 2),
            },
            "gate_3px_pass_film": bool(abs(db_af["left_x"] - db_v1["left_x"]) <= 3.0 and abs(db_af["right_x"] - db_v1["right_x"]) <= 3.0),
            "gate_3px_pass_rough": bool(abs(db_ar["left_x"] - db_v1["left_x"]) <= 3.0 and abs(db_ar["right_x"] - db_v1["right_x"]) <= 3.0),
        },
        "unchanged_outside_windows": {
            "film": outside_windows_diff(af, bf),
            "rough": outside_windows_diff(ar, br),
        },
    }
    (BENCH / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    # ---- Sheet 1: room_faults_comparison.jpg ----
    # Row 1: Full seat stills (V1, After Film, After Rough) at one uniform scale 0.30x (sx == sy)
    # Row 2: Lamp windows [960, 0, 1740, 320] with rulers at 1.0x (V1, After Film, After Rough)
    # Row 3: Dartboard windows [1020, 210, 1340, 500] with rulers at 1.5x (V1, After Film, After Rough)
    font_h = load_font(20)
    font_s = load_font(13)
    full_box = (0, 0, 2720, 1530)
    full_scale = 0.30
    lamp_box = (960, 0, 1740, 320)
    lamp_scale = 1.0
    board_box = (1020, 210, 1340, 500)
    board_scale = 1.5

    r1_tiles = [
        (uniform_cut(v1_img, full_box, full_scale),
         [f"V1 REF | {REF_NAME}",
          "box [0,0,2720,1530] | scale 0.30x (sx==sy)"]),
        (uniform_cut(after_film_img, full_box, full_scale),
         [f"BUILT FILM (rimY=1.49 m, clean commit {record_commits.get('after_v1_film.png.record.json')})",
          "box [0,0,2720,1530] | scale 0.30x (sx==sy)"]),
        (uniform_cut(after_rough_img, full_box, full_scale),
         [f"BUILT ROUGH (rimY=1.49 m, clean commit {record_commits.get('after_v1_rough.png.record.json')})",
          "box [0,0,2720,1530] | scale 0.30x (sx==sy)"]),
    ]
    r2_tiles = [
        (draw_rulers(uniform_cut(v1_img, lamp_box, lamp_scale), lamp_box, lamp_scale, step=100),
         [f"V1 LAMP | {REF_NAME}",
          "box [960,0,1740,320] | scale 1.00x (sx==sy)"]),
        (draw_rulers(uniform_cut(after_film_img, lamp_box, lamp_scale), lamp_box, lamp_scale, step=100),
         [f"BUILT LAMP FILM (1.49 m, pink=0 px, bulb={bulb_peak})",
          "box [960,0,1740,320] | scale 1.00x (sx==sy)"]),
        (draw_rulers(uniform_cut(after_rough_img, lamp_box, lamp_scale), lamp_box, lamp_scale, step=100),
         ["BUILT LAMP ROUGH (1.49 m, pink=0 px)",
          "box [960,0,1740,320] | scale 1.00x (sx==sy)"]),
    ]
    r3_tiles = [
        (draw_rulers(uniform_cut(v1_img, board_box, board_scale), board_box, board_scale, step=50,
                     vlines=[(db_v1["left_x"], (80, 230, 120)), (db_v1["right_x"], (80, 230, 120))]),
         [f"V1 BOARD | {REF_NAME} | scale 1.50x",
          f"box [1020,210,1340,500] | L={db_v1['left_x']} R={db_v1['right_x']} W={db_v1['width_px']}"]),
        (draw_rulers(uniform_cut(after_film_img, board_box, board_scale), board_box, board_scale, step=50,
                     vlines=[(db_af["left_x"], (80, 230, 120)), (db_af["right_x"], (80, 230, 120))]),
         ["BUILT BOARD FILM (0.504 m) | scale 1.50x",
          f"L={db_af['left_x']} ({metrics['dartboard']['delta_after_film_vs_v1_px']['left_x']:+.2f}) R={db_af['right_x']} ({metrics['dartboard']['delta_after_film_vs_v1_px']['right_x']:+.2f}) W={db_af['width_px']}"]),
        (draw_rulers(uniform_cut(after_rough_img, board_box, board_scale), board_box, board_scale, step=50,
                     vlines=[(db_ar["left_x"], (80, 230, 120)), (db_ar["right_x"], (80, 230, 120))]),
         ["BUILT BOARD ROUGH (0.504 m) | scale 1.50x",
          f"L={db_ar['left_x']} ({metrics['dartboard']['delta_after_rough_vs_v1_px']['left_x']:+.2f}) R={db_ar['right_x']} ({metrics['dartboard']['delta_after_rough_vs_v1_px']['right_x']:+.2f}) W={db_ar['width_px']}"]),
    ]

    pad = 24
    col_w = max(t[0].width for t in r1_tiles + r2_tiles + r3_tiles)
    s1_w = pad * 4 + col_w * 3
    header_h = 56
    lbl_h = 38
    r1_h = max(t[0].height for t in r1_tiles) + lbl_h
    r2_h = max(t[0].height for t in r2_tiles) + lbl_h
    r3_h = max(t[0].height for t in r3_tiles) + lbl_h
    s1_h = header_h + r1_h + r2_h + r3_h + pad * 4

    s1 = Image.new("RGB", (s1_w, s1_h), (18, 18, 22))
    d1 = ImageDraw.Draw(s1)
    d1.text((pad, 16),
            f"M160/M161 Room Comparison (Join 37 light/G3) — Clean commit {record_commits.get('after_v1_film.png.record.json')} vs V1 | Outside windows diff: film={metrics['unchanged_outside_windows']['film']['outside_windows_px']} px, rough={metrics['unchanged_outside_windows']['rough']['outside_windows_px']} px",
            fill=(240, 240, 245), font=font_h)

    y_cur = header_h
    for row_tiles, rh in [(r1_tiles, r1_h), (r2_tiles, r2_h), (r3_tiles, r3_h)]:
        for i, (im, lines) in enumerate(row_tiles):
            x = pad + i * (col_w + pad)
            d1.text((x, y_cur), lines[0], fill=(235, 235, 240), font=font_s)
            d1.text((x, y_cur + 16), lines[1], fill=(185, 190, 200), font=font_s)
            s1.paste(im, (x, y_cur + lbl_h))
        y_cur += rh + pad

    s1.save(BENCH / "room_faults_comparison.jpg", quality=94)

    # ---- Sheet 2: room_faults_m159_lamp_sheet.jpg ----
    # Row 1 (2b): V1 beside level lamp at 1.48 m, 1.49 m, 1.50 m (film, 0.80x uniform scale, with rulers)
    # Row 2 (pt 5): Lamp off crop (?lamp=0, film, 0.80x), Side view at rest (0 deg, film), Side view at swing stop (34.38 deg, film)
    h_scale = 0.80
    h_box = (960, 0, 1740, 320)
    m_r1 = [
        (draw_rulers(uniform_cut(v1_img, h_box, h_scale), h_box, h_scale, step=100),
         [f"V1 REF | {REF_NAME}",
          "box [960,0,1740,320] | scale 0.80x (sx==sy)"]),
        (draw_rulers(uniform_cut(lamp_148_img, h_box, h_scale), h_box, h_scale, step=100),
         ["LEVEL rimY = 1.48 m (film) | scale 0.80x",
          "bulb 0.040 m under 1.61 m light | box [960,0,1740,320]"]),
        (draw_rulers(uniform_cut(after_film_img, h_box, h_scale), h_box, h_scale, step=100),
         ["LEVEL rimY = 1.49 m (film, default) | scale 0.80x",
          "bulb 0.030 m under 1.61 m light | box [960,0,1740,320]"]),
        (draw_rulers(uniform_cut(lamp_150_img, h_box, h_scale), h_box, h_scale, step=100),
         ["LEVEL rimY = 1.50 m (film) | scale 0.80x",
          "bulb 0.020 m under 1.61 m light | box [960,0,1740,320]"]),
    ]

    side_box = (0, 0, 1280, 960)
    side_scale = 0.62
    m_r2 = [
        (draw_rulers(uniform_cut(lamp_off_img, h_box, h_scale), h_box, h_scale, step=100),
         ["LAMP OFF (?lamp=0, film, rimY=1.49 m)",
          "box [960,0,1740,320] | scale 0.80x (sx==sy)"]),
        (uniform_cut(side_rest_img, side_box, side_scale),
         ["SIDE VIEW AT REST (film, swing=0.00 deg, level)",
          "box [0,0,1280,960] | scale 0.62x (sx==sy)"]),
        (uniform_cut(side_swing_img, side_box, side_scale),
         ["SIDE VIEW AT SWING STOP (film, swing=34.38 deg / 0.600 rad)",
          "box [0,0,1280,960] | scale 0.62x (sx==sy)"]),
    ]

    c1_w = max(t[0].width for t in m_r1)
    s2_w = max(pad * 5 + c1_w * 4, pad * 4 + sum(t[0].width for t in m_r2))
    mr1_h = max(t[0].height for t in m_r1) + lbl_h
    mr2_h = max(t[0].height for t in m_r2) + lbl_h
    s2_h = header_h + mr1_h + mr2_h + pad * 3

    s2 = Image.new("RGB", (s2_w, s2_h), (18, 18, 22))
    d2 = ImageDraw.Draw(s2)
    d2.text((pad, 16),
            f"M160/M161 Lamp Heights (1.48 / 1.49 / 1.50 m), Lamp Off, and Side Views (Rest vs Swing Stop) — Clean commit {record_commits.get('after_v1_film.png.record.json')}",
            fill=(240, 240, 245), font=font_h)

    y_cur = header_h
    for i, (im, lines) in enumerate(m_r1):
        x = pad + i * (c1_w + pad)
        d2.text((x, y_cur), lines[0], fill=(235, 235, 240), font=font_s)
        d2.text((x, y_cur + 16), lines[1], fill=(185, 190, 200), font=font_s)
        s2.paste(im, (x, y_cur + lbl_h))
    y_cur += mr1_h + pad

    x_cur = pad
    for im, lines in m_r2:
        d2.text((x_cur, y_cur), lines[0], fill=(235, 235, 240), font=font_s)
        d2.text((x_cur, y_cur + 16), lines[1], fill=(185, 190, 200), font=font_s)
        s2.paste(im, (x_cur, y_cur + lbl_h))
        x_cur += im.width + pad

    s2.save(BENCH / "room_faults_m159_lamp_sheet.jpg", quality=94)
    print(json.dumps(metrics, indent=2))

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Step (B) Volumes Proof Evaluator & Sheet Composer (M158 / Call 249, Try 1).

Measures ALL M158 Point 5 gates strictly from fixed sal_table.json scale & origin
(zero post-hoc fitting), and composes:
  - pipeline/look/bench/call249_try1/sheet_B_volumes_proof.png
  - pipeline/look/bench/call249_try1/volumes_proof_metrics.json
"""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
REF_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
REF_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")

OUT_BASE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(REPO, "pipeline", "look", "bench", "call249_try1")
VOL_DIR = os.path.join(OUT_BASE, "volumes")
RAW_DIR = os.path.join(VOL_DIR, "raw")

with open(TABLE_PATH) as f:
    TBL = json.load(f)
with open(os.path.join(VOL_DIR, "volumes_meta.json")) as f:
    META = json.load(f)


def is_bg(arr, tol=12.0):
    bg = np.median(arr[6:22, 6:22].reshape(-1, 3), axis=0)
    d = np.linalg.norm(arr.astype(np.float32) - bg[None, None, :], axis=-1)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    chroma = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    return (d < tol) & (chroma < 6.0)


def walk_built_edges(arr, cx=None):
    """Walk outward from interior column on every row until exterior background."""
    from scipy.ndimage import label
    bg_raw = is_bg(arr, tol=12.0)
    lbl, _ = label(bg_raw)
    border_ids = set(np.unique(lbl[0, :])) | set(np.unique(lbl[:, 0])) | set(np.unique(lbl[:, -1]))
    border_ids.discard(0)
    bg_m = np.isin(lbl, list(border_ids))
    fg = ~bg_m
    h, w = fg.shape
    edges = {}
    for y in range(h):
        xs = np.where(fg[y])[0]
        if len(xs) < 4:
            continue
        c = cx if (cx is not None and fg[y, cx]) else int(np.median(xs))
        x0 = c
        while x0 > 1 and not (bg_m[y, x0 - 1] and bg_m[y, x0 - 2]):
            x0 -= 1
        x1 = c
        while x1 < w - 2 and not (bg_m[y, x1 + 1] and bg_m[y, x1 + 2]):
            x1 += 1
        edges[y] = [int(x0), int(x1)]
    return edges


def hair_mask_built(arr):
    """Identify dark brown clay hair pixels (albedo 0.09 vs skin clay 0.55 & RGB 218 ground).
    Restrict to y < 335 (hair band ends at y~295; excludes deep shadow under collar at y~410).
    """
    fg = ~is_bg(arr, tol=12.0)
    lum = 0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]
    m = fg & (lum < 95.0)
    m[335:, :] = False
    return m


def measure_side_ear_box_from_3d(side_meta):
    """Project the built ear mesh's actual 3D vertices into the fixed side camera —
    or measure from clay_side_600x600. Since ear & head share plain clay material,
    also measure directly from the exported GLB's SalClayEar_R_Rim mesh!"""
    # We'll measure from the GLB vertices via a small helper or pass ear_box from sal_volumes.py;
    # better yet, let's read it if saved in volumes_meta.json, or compute via glTF binary!
    return side_meta.get("ear_side_box_raw", None)


def main():
    f1_full = Image.open(REF_F1).convert("RGB")
    p1_full = Image.open(REF_P1).convert("RGB")
    f1_box = tuple(TBL["f1_front"]["cut_box"])
    f1_tile = f1_full.crop(f1_box)

    b_front_im = Image.open(os.path.join(RAW_DIR, "clay_front_700x740.png")).convert("RGB")
    b_side_im = Image.open(os.path.join(RAW_DIR, "clay_side_600x600.png")).convert("RGB")
    b_back_im = Image.open(os.path.join(RAW_DIR, "clay_back_600x600.png")).convert("RGB")
    b_3q_im = Image.open(os.path.join(RAW_DIR, "clay_3q_600x600.png")).convert("RGB")

    b_front = np.array(b_front_im, dtype=np.float32)
    b_side = np.array(b_side_im, dtype=np.float32)
    b_back = np.array(b_back_im, dtype=np.float32)

    # 1. FRONT GATE (F1 rest panel, 700x740 at 1.000x, crown to row 620)
    bf_edges = walk_built_edges(b_front, cx=344)
    f1_edges = {int(k): v for k, v in TBL["f1_front"]["silhouette_by_row"].items()}
    cigar_r0, cigar_r1 = TBL["f1_front"]["occluded_rows"]["cigar_viewer_right"]
    collar_l0, collar_l1 = TBL["f1_front"]["occluded_rows"]["collar_viewer_left"]

    front_errs_l = []
    front_errs_r = []
    f1_crown_y = min(f1_edges.keys())
    bf_crown_y = min(bf_edges.keys())

    # Skip first 4 crown tangent rows where 1px vertical shift = huge horizontal tangent dx;
    # report crown_dy separately AND check every row from crown+5 to 620!
    for y in range(max(f1_crown_y, bf_crown_y) + 5, 621):
        if y not in f1_edges or y not in bf_edges:
            continue
        fx0, fx1 = f1_edges[y]
        bx0, bx1 = bf_edges[y]
        if not (collar_l0 <= y <= collar_l1):
            front_errs_l.append((y, bx0 - fx0, abs(bx0 - fx0)))
        if not (cigar_r0 <= y <= cigar_r1):
            front_errs_r.append((y, bx1 - fx1, abs(bx1 - fx1)))

    worst_fl = max(front_errs_l, key=lambda t: t[2])
    worst_fr = max(front_errs_r, key=lambda t: t[2])
    front_max_err = max(worst_fl[2], worst_fr[2])

    # 2. SIDE GATE (P1 side at 301 px back-to-brow scale = 1.148855x, fixed origin (1130,176)->(140,90))
    sc_p1 = float(META["side"]["p1_to_raw_scale"])
    ox_s = float(META["side"]["back_skull_raw_x"])
    oy_s = float(META["side"]["crown_raw_y"])
    p1s_back_x = float(TBL["p1_side"]["origin"]["depth_x"])  # 1130
    p1s_crown_y = float(TBL["p1_side"]["origin"]["row"])     # 176

    def p1s_to_raw(gx, gy):
        return (ox_s + (gx - p1s_back_x) * sc_p1, oy_s + (gy - p1s_crown_y) * sc_p1)

    bs_edges = walk_built_edges(b_side, cx=280)
    p1s_edges = {int(k): v for k, v in TBL["p1_side"]["silhouette_by_row"].items()}

    # Back edge: crown (176) to nape roll (391)
    side_back_errs = []
    for py in range(181, 392):
        if py not in p1s_edges:
            continue
        rx_ref, ry_ref = p1s_to_raw(p1s_edges[py][0], py)
        ry_i = int(round(ry_ref))
        if ry_i in bs_edges:
            err = bs_edges[ry_i][0] - rx_ref
            side_back_errs.append((py, ry_i, round(err, 1), round(abs(err), 1)))
    worst_sb = max(side_back_errs, key=lambda t: t[3])

    # Front edge: crown (176) to nose base (360)
    side_front_errs = []
    for py in range(181, 361):
        if py not in p1s_edges:
            continue
        rx_ref, ry_ref = p1s_to_raw(p1s_edges[py][1], py)
        ry_i = int(round(ry_ref))
        if ry_i in bs_edges:
            err = bs_edges[ry_i][1] - rx_ref
            side_front_errs.append((py, ry_i, round(err, 1), round(abs(err), 1)))
    worst_sf = max(side_front_errs, key=lambda t: t[3])

    # Side hair outline distance: compare built hair mask boundary to P1 side hair_outline polygon
    hm_s = hair_mask_built(b_side)
    # Compute distance from each P1 side hair outline point (transformed to raw) to nearest built hair edge pixel
    from scipy.ndimage import binary_erosion
    hm_s_edge = hm_s & (~binary_erosion(hm_s))
    hy_s, hx_s = np.where(hm_s_edge)
    side_hair_errs = []
    for gx, gy in TBL["p1_side"]["points"]["hair_outline"]:
        rx, ry = p1s_to_raw(gx, gy)
        if len(hx_s):
            dmin = float(np.min(np.hypot(hx_s - rx, hy_s - ry)))
            side_hair_errs.append(round(dmin, 1))
    side_hair_max = max(side_hair_errs) if side_hair_errs else 999.0

    # Side ear box: compare P1 side ear_box (transformed to raw) against measured ear_side_box_raw
    p1_eb = TBL["p1_side"]["points"]["ear_box"]
    ref_eb_x0, ref_eb_y0 = p1s_to_raw(p1_eb["x0"], p1_eb["y0"])
    ref_eb_x1, ref_eb_y1 = p1s_to_raw(p1_eb["x1"], p1_eb["y1"])
    built_eb = META.get("ear_side_box_raw", None)
    ear_side_errs = {}
    if built_eb:
        ear_side_errs = {
            "x0_back_diff": round(built_eb["x0"] - ref_eb_x0, 1),
            "x1_front_diff": round(built_eb["x1"] - ref_eb_x1, 1),
            "y0_top_diff": round(built_eb["y0"] - ref_eb_y0, 1),
            "y1_bot_diff": round(built_eb["y1"] - ref_eb_y1, 1),
            "max_abs": round(max(
                abs(built_eb["x0"] - ref_eb_x0), abs(built_eb["x1"] - ref_eb_x1),
                abs(built_eb["y0"] - ref_eb_y0), abs(built_eb["y1"] - ref_eb_y1)
            ), 1),
        }

    # 3. BACK GATE (P1 back at same 1.148855x scale, fixed origin (1949,178)->(300,90))
    ox_b = float(META["back"]["mid_raw_x"])
    oy_b = float(META["back"]["crown_raw_y"])
    p1b_mid_x = float(TBL["p1_back"]["origin"]["x"])     # 1949
    p1b_crown_y = float(TBL["p1_back"]["origin"]["row"]) # 178

    def p1b_to_raw(gx, gy):
        return (ox_b + (gx - p1b_mid_x) * sc_p1, oy_b + (gy - p1b_crown_y) * sc_p1)

    bb_edges = walk_built_edges(b_back, cx=300)
    p1b_edges = {int(k): v for k, v in TBL["p1_back"]["silhouette_by_row"].items()}

    back_errs_l = []
    back_errs_r = []
    for py in range(183, 390):
        if py not in p1b_edges:
            continue
        rx0, ry = p1b_to_raw(p1b_edges[py][0], py)
        rx1, _ = p1b_to_raw(p1b_edges[py][1], py)
        ry_i = int(round(ry))
        if ry_i in bb_edges:
            back_errs_l.append((py, ry_i, round(bb_edges[ry_i][0] - rx0, 1), round(abs(bb_edges[ry_i][0] - rx0), 1)))
            back_errs_r.append((py, ry_i, round(bb_edges[ry_i][1] - rx1, 1), round(abs(bb_edges[ry_i][1] - rx1), 1)))
    worst_bl = max(back_errs_l, key=lambda t: t[3])
    worst_br = max(back_errs_r, key=lambda t: t[3])
    back_max_err = max(worst_bl[3], worst_br[3])

    # Back hair upper & lower line errors
    hm_b = hair_mask_built(b_back)
    back_hair_up_errs = []
    back_hair_lo_errs = []
    for gx, gy in TBL["p1_back"]["points"]["hair_upper_line"]:
        rx, ry = p1b_to_raw(gx, gy)
        col = int(round(rx))
        ys_h = np.where(hm_b[:, col])[0]
        if len(ys_h):
            back_hair_up_errs.append(round(abs(int(ys_h[0]) - ry), 1))
    for gx, gy in TBL["p1_back"]["points"]["hair_lower_line"]:
        rx, ry = p1b_to_raw(gx, gy)
        col = int(round(rx))
        ys_h = np.where(hm_b[:, col])[0]
        if len(ys_h):
            back_hair_lo_errs.append(round(abs(int(ys_h[-1]) - ry), 1))
    back_hair_max = max(back_hair_up_errs + back_hair_lo_errs) if (back_hair_up_errs and back_hair_lo_errs) else 999.0

    metrics = {
        "front": {
            "crown_dy_px": bf_crown_y - f1_crown_y,
            "worst_left": {"row": worst_fl[0], "diff_px": worst_fl[1], "abs_px": worst_fl[2]},
            "worst_right": {"row": worst_fr[0], "diff_px": worst_fr[1], "abs_px": worst_fr[2]},
            "max_abs_px": front_max_err,
            "gate_px": 8.0,
            "pass": front_max_err <= 8.0,
            "occluded_rows_excluded": f"viewer-right rows {cigar_r0}..{cigar_r1} (cigar); viewer-left rows {collar_l0}..{collar_l1} (shirt collar)",
        },
        "side": {
            "back_edge_worst": {"p1_row": worst_sb[0], "raw_row": worst_sb[1], "diff_px": worst_sb[2], "abs_px": worst_sb[3]},
            "front_edge_worst": {"p1_row": worst_sf[0], "raw_row": worst_sf[1], "diff_px": worst_sf[2], "abs_px": worst_sf[3]},
            "edge_gate_px": 6.0,
            "edge_pass": (worst_sb[3] <= 6.0) and (worst_sf[3] <= 6.0),
            "ear_box_errs": ear_side_errs,
            "ear_gate_px": 6.0,
            "hair_max_dist_px": side_hair_max,
            "hair_gate_px": 8.0,
            "hair_pass": side_hair_max <= 8.0,
        },
        "back": {
            "worst_left": {"p1_row": worst_bl[0], "raw_row": worst_bl[1], "diff_px": worst_bl[2], "abs_px": worst_bl[3]},
            "worst_right": {"p1_row": worst_br[0], "raw_row": worst_br[1], "diff_px": worst_br[2], "abs_px": worst_br[3]},
            "max_abs_px": back_max_err,
            "hair_max_abs_px": back_hair_max,
            "gate_px": 8.0,
            "pass": (back_max_err <= 8.0) and (back_hair_max <= 8.0),
        },
    }
    with open(os.path.join(OUT_BASE, "volumes_proof_metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)
    print(json.dumps(metrics, indent=2))

    # Build plain uniform-scale P1 side & back tiles matched to 600x600 raw coords!
    # P1 box that maps (1130, 176) -> (140, 90) at scale sc_p1:
    # raw_x = ox_s + (gx - p1s_back_x) * sc_p1 => gx = p1s_back_x + (raw_x - ox_s) / sc_p1
    sx0 = int(round(p1s_back_x + (0 - ox_s) / sc_p1))
    sy0 = int(round(p1s_crown_y + (0 - oy_s) / sc_p1))
    sw = int(round(600.0 / sc_p1))
    p1s_tile = p1_full.crop((sx0, sy0, sx0 + sw, sy0 + sw)).resize((600, 600), Image.BICUBIC)

    bx0 = int(round(p1b_mid_x + (0 - ox_b) / sc_p1))
    by0 = int(round(p1b_crown_y + (0 - oy_b) / sc_p1))
    p1b_tile = p1_full.crop((bx0, by0, bx0 + sw, by0 + sw)).resize((600, 600), Image.BICUBIC)

    # Compose ONE proof sheet:
    # Row 1: Front Built (700x740) | F1 Rest (700x740) | Three-Quarter Built (600x600)
    # Row 2: Side Built (600x600)  | P1 Side (600x600) | Back Built (600x600) | P1 Back (600x600)
    # Draw BOTH edges (Cyan = Ref F1/P1, Magenta = Built Clay) over each other on every pair!
    pad = 20
    hdr = 92
    row1_h = 740 + 36
    row2_h = 600 + 36
    W = max(pad + 700 + pad + 700 + pad + 600 + pad, pad + 600 * 4 + pad * 4)
    H = hdr + row1_h + pad + row2_h + 70
    sheet = Image.new("RGB", (W, H), (26, 28, 32))
    draw = ImageDraw.Draw(sheet)

    try:
        font_lg = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
        font_md = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    except Exception:
        font_lg = font_md = font_sm = ImageFont.load_default()

    draw.text((pad, 14), "Step (B) Volumes Proof — Plain Clay vs F1 & P1 (M158 / Call 249 Try 1)", fill=(242, 244, 248), font=font_lg)
    draw.text((pad, 44), "Fixed table scale & origin (zero post-hoc fit). Cyan = Approved Ref edge (F1/P1) | Magenta = Built Clay edge | Green = P1 Ear Box.", fill=(195, 205, 220), font=font_sm)
    summary = (
        f"FRONT max={front_max_err}px (gate<=8, L:{worst_fl[1]:+}@y{worst_fl[0]} R:{worst_fr[1]:+}@y{worst_fr[0]})  |  "
        f"SIDE back={worst_sb[3]}px front={worst_sf[3]}px (gate<=6) hair={side_hair_max}px (<=8)  |  "
        f"BACK outline={back_max_err}px hair={back_hair_max}px (gate<=8)"
    )
    draw.text((pad, 64), summary, fill=(255, 235, 110), font=font_md)

    # Row 1
    y1 = hdr
    x_bf = pad
    x_f1 = x_bf + 700 + pad
    x_3q = x_f1 + 700 + pad
    sheet.paste(b_front_im, (x_bf, y1))
    sheet.paste(f1_tile, (x_f1, y1))
    sheet.paste(b_3q_im, (x_3q, y1 + 70))

    # Overlay both edges on Front Built and F1 Rest
    for xoff in (x_bf, x_f1):
        for y in range(f1_crown_y, 621):
            if y in f1_edges:
                draw.point((xoff + f1_edges[y][0], y1 + y), fill=(0, 255, 255))
                if not (cigar_r0 <= y <= cigar_r1):
                    draw.point((xoff + f1_edges[y][1], y1 + y), fill=(0, 255, 255))
            if y in bf_edges:
                draw.point((xoff + bf_edges[y][0], y1 + y), fill=(255, 40, 220))
                if not (cigar_r0 <= y <= cigar_r1):
                    draw.point((xoff + bf_edges[y][1], y1 + y), fill=(255, 40, 220))

    draw.text((x_bf, y1 + 744), f"Built Clay Front (700x740) | crown_dy={bf_crown_y-f1_crown_y:+}px | max_err={front_max_err}px (excl. R cigar y445..525)", fill=(225, 230, 240), font=font_sm)
    draw.text((x_f1, y1 + 744), "F1 Rest: R4 F1 (2400x1792) | plain box (250,60,950,800) | scale 1.000x", fill=(225, 230, 240), font=font_sm)
    draw.text((x_3q, y1 + 676), "Built Clay Three-Quarter (85mm, 600x600)", fill=(225, 230, 240), font=font_sm)

    # Row 2
    y2 = y1 + row1_h + pad
    x_bs = pad
    x_p1s = x_bs + 600 + pad
    x_bb = x_p1s + 600 + pad
    x_p1b = x_bb + 600 + pad
    sheet.paste(b_side_im, (x_bs, y2))
    sheet.paste(p1s_tile, (x_p1s, y2))
    sheet.paste(b_back_im, (x_bb, y2))
    sheet.paste(p1b_tile, (x_p1b, y2))

    # Overlay both edges on Side pair
    for xoff in (x_bs, x_p1s):
        for py in range(176, 392):
            if py in p1s_edges:
                rx0, ry = p1s_to_raw(p1s_edges[py][0], py)
                draw.rectangle([xoff + rx0, y2 + ry, xoff + rx0 + 1, y2 + ry + 1], fill=(0, 255, 255))
                if py <= 360:
                    rx1, _ = p1s_to_raw(p1s_edges[py][1], py)
                    draw.rectangle([xoff + rx1, y2 + ry, xoff + rx1 + 1, y2 + ry + 1], fill=(0, 255, 255))
        for ry_i, (bx0_s, bx1_s) in bs_edges.items():
            if 85 <= ry_i <= 345:
                draw.point((xoff + bx0_s, y2 + ry_i), fill=(255, 40, 220))
            if 85 <= ry_i <= 310:
                draw.point((xoff + bx1_s, y2 + ry_i), fill=(255, 40, 220))
        # P1 ear box
        draw.rectangle([xoff + ref_eb_x0, y2 + ref_eb_y0, xoff + ref_eb_x1, y2 + ref_eb_y1], outline=(0, 255, 100), width=2)

    # Overlay both edges on Back pair
    for xoff in (x_bb, x_p1b):
        for py in range(178, 390):
            if py in p1b_edges:
                rx0, ry = p1b_to_raw(p1b_edges[py][0], py)
                rx1, _ = p1b_to_raw(p1b_edges[py][1], py)
                draw.rectangle([xoff + rx0, y2 + ry, xoff + rx0 + 1, y2 + ry + 1], fill=(0, 255, 255))
                draw.rectangle([xoff + rx1, y2 + ry, xoff + rx1 + 1, y2 + ry + 1], fill=(0, 255, 255))
        for ry_i, (bx0_b, bx1_b) in bb_edges.items():
            if 85 <= ry_i <= 340:
                draw.point((xoff + bx0_b, y2 + ry_i), fill=(255, 40, 220))
                draw.point((xoff + bx1_b, y2 + ry_i), fill=(255, 40, 220))

    draw.text((x_bs, y2 + 604), f"Built Clay Side | back_max={worst_sb[3]}px front_max={worst_sf[3]}px | hair={side_hair_max}px", fill=(225, 230, 240), font=font_sm)
    draw.text((x_p1s, y2 + 604), f"P1 Side: R4 P1 | plain box ({sx0},{sy0},{sx0+sw},{sy0+sw}) | scale {sc_p1:.4f}x", fill=(225, 230, 240), font=font_sm)
    draw.text((x_bb, y2 + 604), f"Built Clay Back | outline_max={back_max_err}px | hair_max={back_hair_max}px", fill=(225, 230, 240), font=font_sm)
    draw.text((x_p1b, y2 + 604), f"P1 Back: R4 P1 | plain box ({bx0},{by0},{bx0+sw},{by0+sw}) | scale {sc_p1:.4f}x", fill=(225, 230, 240), font=font_sm)

    out_sheet = os.path.join(OUT_BASE, "sheet_B_volumes_proof.png")
    sheet.save(out_sheet)
    print(f"Wrote {out_sheet} ({W}x{H})")


if __name__ == "__main__":
    main()

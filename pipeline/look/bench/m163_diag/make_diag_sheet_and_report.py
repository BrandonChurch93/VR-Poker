#!/usr/bin/env python3
"""Build m163_diag_sheet.png and diag_report.json for M163 Points 3(c), 3(d), and 5.
Every reference tile is a plain uniform-scale cut (sx == sy) of references/approved/
naming file, box, and scale factor.
"""
import json
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = "pipeline/look/bench/m163_diag"
REF_V1_FILE = "VR Poker - R4 V1 - 2720x1530.png"
REF_V1_PATH = os.path.join("references/approved", REF_V1_FILE)


def load_font(size):
    for path in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def load_mono(size):
    for path in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def rgb_to_lab(rgb):
    a = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    X = a[..., 0] * 0.4124564 + a[..., 1] * 0.3575761 + a[..., 2] * 0.1804375
    Y = a[..., 0] * 0.2126729 + a[..., 1] * 0.7151522 + a[..., 2] * 0.0721750
    Z = a[..., 0] * 0.0193339 + a[..., 1] * 0.1191920 + a[..., 2] * 0.9503041

    def f(t):
        return np.where(t > (6 / 29) ** 3, np.cbrt(t), t / (3 * (6 / 29) ** 2) + 4 / 29)

    fx, fy, fz = f(X / 0.95047), f(Y / 1.0), f(Z / 1.08883)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def box_stats(path, box):
    x0, y0, x1, y1 = box
    im = np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255.0
    crop = im[y0:y1, x0:x1]
    L, a, b = rgb_to_lab(crop)
    return {
        "median_L": round(float(np.median(L)), 2),
        "mean_L": round(float(L.mean()), 2),
        "std_L": round(float(L.std()), 2),
        "median_a": round(float(np.median(a)), 2),
        "median_b": round(float(np.median(b)), 2),
        "mean_rgb": [round(float(v), 1) for v in crop.mean((0, 1)) * 255.0],
    }


def uniform_cut(img, box, scale, resample=Image.LANCZOS):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    dst_w = int(round(w * scale))
    dst_h = int(round(h * scale))
    sx = dst_w / w
    sy = dst_h / h
    assert abs(sx - sy) < 1e-6, f"Non-uniform scale: sx={sx}, sy={sy}"
    crop = img.crop(box)
    if dst_w != w or dst_h != h:
        crop = crop.resize((dst_w, dst_h), resample)
    return crop, sx


def draw_tile(canvas, x, y, tile_img, title, subtitle, border_col=(90, 95, 105), title_size=15):
    f_title = load_font(title_size)
    f_sub = load_mono(11 if title_size < 14 else 12)
    draw = ImageDraw.Draw(canvas)
    w, h = tile_img.size
    header_h = 44
    draw.rectangle([x, y, x + w + 2, y + h + header_h + 2], fill=(24, 26, 32), outline=border_col, width=1)
    draw.text((x + 8, y + 6), title, fill=(242, 244, 248), font=f_title)
    draw.text((x + 8, y + 25), subtitle, fill=(185, 192, 205), font=f_sub)
    canvas.paste(tile_img, (x + 1, y + header_h + 1))


def main():
    # Clean temporary inspection crops
    for fn in os.listdir(OUT_DIR):
        if fn.startswith("_tmp_"):
            os.remove(os.path.join(OUT_DIR, fn))

    with open(os.path.join(OUT_DIR, "capture_log.json")) as f:
        cap_log = json.load(f)

    # --- Compute all metrics for diag_report.json ---
    box_3c = [12, 610, 52, 690]
    p3c_metrics = {
        "box_v1": box_3c,
        "v1_ref": box_stats(REF_V1_PATH, box_3c),
        "pass7_v1": box_stats("pipeline/look/bench/room_props_pass7/after_v1_film.png", box_3c),
        "pass8_v1": box_stats("pipeline/look/bench/room_props_pass8/after_v1_film.png", box_3c),
        "main_v1_with_standins": box_stats(os.path.join(OUT_DIR, "v1_with_standins.png"), box_3c),
        "main_v1_with_standins_no_cal_ao": box_stats(os.path.join(OUT_DIR, "v1_with_standins_no_cal_ao.png"), box_3c),
        "main_v1_no_standins": box_stats(os.path.join(OUT_DIR, "v1_no_standins.png"), box_3c),
        "main_v1_no_standins_no_cal_ao": box_stats(os.path.join(OUT_DIR, "v1_no_standins_no_cal_ao.png"), box_3c),
        "left_wall_no_standins_near_cal": box_stats(os.path.join(OUT_DIR, "left_wall_no_standins.png"), [670, 680, 735, 820]),
        "left_wall_no_standins_open_wall": box_stats(os.path.join(OUT_DIR, "left_wall_no_standins.png"), [400, 680, 550, 820]),
        "left_wall_no_standins_no_cal_ao_near_cal": box_stats(os.path.join(OUT_DIR, "left_wall_no_standins_no_cal_ao.png"), [670, 680, 735, 820]),
        "attribution_median_L": {
            "standin_vince_delta_L": round(
                box_stats(os.path.join(OUT_DIR, "v1_no_standins.png"), box_3c)["median_L"]
                - box_stats(os.path.join(OUT_DIR, "v1_with_standins.png"), box_3c)["median_L"],
                2,
            ),
            "pass8_cal_ao_delta_L": round(
                box_stats(os.path.join(OUT_DIR, "v1_no_standins_no_cal_ao.png"), box_3c)["median_L"]
                - box_stats(os.path.join(OUT_DIR, "v1_no_standins.png"), box_3c)["median_L"],
                2,
            ),
            "remaining_bake_light_gap_vs_v1_ref_L": round(
                box_stats(REF_V1_PATH, box_3c)["median_L"]
                - box_stats(os.path.join(OUT_DIR, "v1_no_standins_no_cal_ao.png"), box_3c)["median_L"],
                2,
            ),
        },
        "world_3d_center_of_box": [-1.300, 1.123, -0.173],
        "shader_terms_at_center": {
            "distZ_m": 1.827,
            "cornerAO": 0.0,
            "dCal_m": 0.027,
            "calTight_plus_calDrop": 0.130,
            "angle_from_bulb_down_deg": 69.6,
            "bake_wide_side_weight": 0.009,
        },
        "root_cause": (
            "NOT the left stand-in (hiding all men changes box median L* by only +0.15, from 29.55 to 29.70; "
            "live spot world.light.lamp has liveAngleDegrees=38 and never reaches the left wall at 69.6 deg). "
            "Two room/light causes split the 21.12 L* gap vs V1 ref (50.67): "
            "(1) +4.15 L* is Pass 8 calendar contact AO (src/scenes/room/surfaces.ts:173-177, calTight + calDrop = 0.130 at center), "
            "which took Pass 7 (33.73) down to Pass 8 (29.55); "
            "(2) the remaining 16.82 L* (33.85 vs 50.67) is the baked room light (config/look.json bake.lamp.sides.left=0.0, leftPower=1.0; "
            "pipeline/blender/room/bake_light.py:343-352; public/models/room/room.film.light.png), which attenuates wideDirect to 0.9% "
            "at (-1.30, 1.12, -0.17) while the 72 deg cone is at its 69.6 deg outer skirt and Pass 7 cornerAO is 0.000."
        ),
    }

    # Point 3(d) metrics
    v2_box = [1600, 200, 2500, 900]
    def v2_blotch_stats(path):
        im = np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255.0
        crop = im[v2_box[1]:v2_box[3], v2_box[0]:v2_box[2]]
        L, a, b = rgb_to_lab(crop)
        rg = (crop[..., 0] - crop[..., 1]) * 255.0
        return {
            "mean_L": round(float(L.mean()), 2),
            "mean_a": round(float(a.mean()), 2),
            "std_a": round(float(a.std()), 2),
            "mean_R_minus_G": round(float(rg.mean()), 2),
            "std_R_minus_G": round(float(rg.std()), 2),
            "p95_minus_p05_R_minus_G": round(float(np.percentile(rg, 95) - np.percentile(rg, 5)), 2),
        }

    p3d_metrics = {
        "v2_right_wall_box": v2_box,
        "v2_lamp0_default": v2_blotch_stats(os.path.join(OUT_DIR, "v2_lamp0_film.png")),
        "v2_lamp0_no_neon_bake": v2_blotch_stats(os.path.join(OUT_DIR, "v2_lamp0_no_neon_bake.png")),
        "cause_1_pink_red_wall_blotches": {
            "files": [
                "pipeline/blender/room/bake_light.py:44,142,167-184,389-399",
                "public/models/room/room.film.light.png (green channel, top=5.460573, samples=48)",
                "config/look.json:80-83 (lightGroups.neon.colour=#ff3d8c, baked=3.0)",
                "src/world/materials.ts:193-206 (fromNeon = uNeonColour * neonLevel * uGain.y * value.g)",
                "src/scenes/room/HAND-OVER.md:54 (known 48-sample neon grain blotches from gain >= 3)",
            ],
            "mechanism": (
                "Cycles bakes the neon group at only 48 samples with OpenImageDenoise + SMOOTH_TEXELS=2.0 from a small "
                "recessed emissive tube behind the doorway. Sparse indirect rays hitting the main room walls produce low-frequency "
                "denoiser clouds in the green channel of room.film.light.png, amplified 3.0x by config/look.json lightGroups.neon.baked. "
                "Zeroing uGain.y removes 100% of the pink-red wall blotches in V2 ?lamp=0 (a* 11.09 std 2.03 -> 7.92 std 1.42)."
            ),
        },
        "cause_2_dark_blobs_behind_beads": {
            "files": [
                "config/look.json:318-325 (materials.plaster.layer.steps[1] kind='peel', cellsU=9, cellsV=9, octaves=4, level=0.73, amount=-0.6, tone=1)",
                "src/world/textures.ts:136-156 (peel step writes height drop to B and wTone=1 to A of plaster DataTexture)",
                "src/world/materials.ts:169-178 (diffuseColor mixes to wColourB via wTone and multiplies by cavity 1 - wDetail.z*(1 - wHeight))",
                "src/scenes/room/surfaces.ts:27-38,149-155,193-194 (wallsMaterial applies plaster peel + wBand=#7a8272 across all room.walls including alcove)",
            ],
            "mechanism": (
                "The alcove walls behind the beads share room.walls and tile the plaster peel layer (tileM=1.7m). "
                "Under intense neon bake inside the alcove, normal upper plaster (#c8c0b5) rolls onto the bright desaturated ACES shoulder, "
                "while recessed peel patches (wColourB=#b8ac9a + cavity darkening wDetail.z=0.11 + peelShadow) drop into saturated dark crimson/maroon blobs. "
                "The neon lightmap green channel on the alcove back wall itself is smooth."
            ),
        },
    }

    # Point 5 metrics
    im_l0 = np.asarray(Image.open(os.path.join(OUT_DIR, "v1_lamp0_film.png")).convert("RGB"), dtype=np.float32)
    im_l0_nc = np.asarray(Image.open(os.path.join(OUT_DIR, "v1_lamp0_no_cradle.png")).convert("RGB"), dtype=np.float32)
    b5 = im_l0[394:471, 1971:1997]
    b5_nc = im_l0_nc[394:471, 1971:1997]
    p5_metrics = {
        "box_v1_lamp0": [1971, 394, 1997, 471],
        "default_max_rgb": [round(float(v), 1) for v in b5.max((0, 1))],
        "default_pink_px_Rgt40_BgtG_RmGgt20": int(((b5[..., 0] > 40) & (b5[..., 2] > b5[..., 1]) & (b5[..., 0] - b5[..., 1] > 20)).sum()),
        "default_hot_pink_px_Rgt220_RmGgt100": int(((b5[..., 0] > 220) & (b5[..., 0] - b5[..., 1] > 100)).sum()),
        "default_diff_vs_no_cradle_Rgt15_px": int(((b5[..., 0] - b5_nc[..., 0]) > 15).sum()),
        "no_cradle_max_rgb": [round(float(v), 1) for v in b5_nc.max((0, 1))],
        "no_cradle_pink_px": int(((b5_nc[..., 0] > 40) & (b5_nc[..., 2] > b5_nc[..., 1]) & (b5_nc[..., 0] - b5_nc[..., 1] > 20)).sum()),
        "bottom_grommet_extra_pink_px": int(((im_l0[490:530, 1930:2080, 0] - im_l0_nc[490:530, 1930:2080, 0]) > 20).sum()),
        "files": [
            "src/scenes/room/shapes.ts:500-506 (room.phone.cradle uses phoneCradleMaterial(stage.tier) without baked)",
            "src/scenes/room/surfaces.ts:974-1012 (buildPhoneCradleGeometry: twin chrome cradle prongs + bottom cord grommet)",
            "src/scenes/room/surfaces.ts:1014-1059 (phoneCradleMaterial calls worldMaterial('steel', tier, { space: 'object' }) with NO baked option -> W_BAKED undefined)",
            "src/world/lights.ts:88-90 (world.light.neon PointLight at [1.27, 1.83, -2.77], #ff3d8c, 11.94 cd, reachM=6, castShadow=false)",
        ],
        "mechanism": (
            "room.phone.cradle is unbaked (W_BAKED undefined), so Three.js evaluates live lights on its metallic prongs (metalness=0.60) "
            "at [1.64, 1.53, -1.965]. The unshadowed live neon PointLight (world.light.neon, 11.94 cd, #ff3d8c, 0.935 m away behind the z=-2.0 back wall) "
            "shines straight through the solid wall onto the cradle prongs and bottom grommet even at ?lamp=0. "
            "Hiding room.phone.cradle drops box maxRGB from [255, 213, 235] to [14, 5, 2] (0 pink pixels)."
        ),
        "recommended_fix": (
            "Pass bakedUniforms into phoneCradleMaterial(stage.tier, bakedUniforms) in src/scenes/room/shapes.ts:501 and "
            "src/scenes/room/surfaces.ts:1014-1015 (enabling W_BAKED so live world.light.neon is never evaluated on the cradle), "
            "and assign lightmap UVs from room.phone's front housing onto buildPhoneCradleGeometry (using baked lampLevel/uLampColour instead of uCradleLampLevel)."
        ),
    }

    report = {
        "branch": "agent/room-m163-diag",
        "diagnostic_only": True,
        "point_3c_left_of_calendar": p3c_metrics,
        "point_3d_wall_blotches_and_beads_blobs": p3d_metrics,
        "point_5_phone_rests_pink_pixels": p5_metrics,
        "scene_inspection": {
            "phoneCradleInfo": cap_log["sceneInspection"].get("phoneCradleInfo"),
            "neonLight": cap_log["sceneInspection"].get("neonLight"),
            "lampLight": cap_log["sceneInspection"].get("lampLight"),
            "wallsUniforms": cap_log["sceneInspection"].get("wallsUniforms"),
        },
    }
    with open(os.path.join(OUT_DIR, "diag_report.json"), "w") as f:
        json.dump(report, f, indent=2)
        f.write("\n")
    print("Wrote diag_report.json")

    # --- Build m163_diag_sheet.png ---
    W, H = 2040, 1476
    sheet = Image.new("RGB", (W, H), (14, 16, 20))
    draw = ImageDraw.Draw(sheet)
    f_h1 = load_font(22)
    f_sec = load_font(18)
    f_body = load_mono(13)

    draw.text((24, 14), "M163 DIAGNOSTIC PROOF SHEET — Points 3(c), 3(d), and 5 (Diagnostic Only, main bd7d2679+)", fill=(245, 247, 250), font=f_h1)

    ref_v1 = Image.open(REF_V1_PATH).convert("RGB")
    v1_si = Image.open(os.path.join(OUT_DIR, "v1_with_standins.png")).convert("RGB")
    v1_no = Image.open(os.path.join(OUT_DIR, "v1_no_standins.png")).convert("RGB")
    v1_no_nc = Image.open(os.path.join(OUT_DIR, "v1_no_standins_no_cal_ao.png")).convert("RGB")
    lw_no = Image.open(os.path.join(OUT_DIR, "left_wall_no_standins.png")).convert("RGB")
    v2_l0 = Image.open(os.path.join(OUT_DIR, "v2_lamp0_film.png")).convert("RGB")
    v2_l0_nn = Image.open(os.path.join(OUT_DIR, "v2_lamp0_no_neon_bake.png")).convert("RGB")
    v1_l0 = Image.open(os.path.join(OUT_DIR, "v1_lamp0_film.png")).convert("RGB")
    v1_l0_nc = Image.open(os.path.join(OUT_DIR, "v1_lamp0_no_cradle.png")).convert("RGB")

    # ROW 1: Point 3(c)
    y1 = 56
    draw.text((24, y1), "1. M163 Point 3(c) — Wall left of calendar, box (12,610,52,690): NOT Vince (+0.15 L*); Pass 8 calAO = -4.15 L*; bake.lamp.sides.left=0 = -16.82 L*", fill=(255, 215, 110), font=f_sec)
    y1t = y1 + 28
    cal_box = (0, 450, 380, 830)

    def add_cal_rect(img, scale=1.0):
        out = img.copy()
        d = ImageDraw.Draw(out)
        rx0 = int(round((12 - cal_box[0]) * scale))
        ry0 = int(round((610 - cal_box[1]) * scale))
        rx1 = int(round((52 - cal_box[0]) * scale))
        ry1 = int(round((690 - cal_box[1]) * scale))
        d.rectangle([rx0, ry0, rx1, ry1], outline=(255, 230, 0), width=2)
        return out

    t1a, s1a = uniform_cut(ref_v1, cal_box, 1.0)
    t1a = add_cal_rect(t1a, s1a)
    draw_tile(sheet, 24, y1t, t1a, f"REF: {REF_V1_FILE}", f"box (0,450,380,830) scale {s1a:.3f}x | med L* 50.67", (220, 180, 60), title_size=13)

    t1b, _ = uniform_cut(v1_si, cal_box, 1.0)
    t1b = add_cal_rect(t1b, 1.0)
    draw_tile(sheet, 422, y1t, t1b, "V1 WITH stand-ins (main)", "box (12,610,52,690) med L* 29.55 (mean 29.42)")

    t1c, _ = uniform_cut(v1_no, cal_box, 1.0)
    t1c = add_cal_rect(t1c, 1.0)
    draw_tile(sheet, 820, y1t, t1c, "V1 NO stand-ins (men hidden)", "med L* 29.70 (+0.15 vs stand-ins -> NOT Vince)")

    t1d, _ = uniform_cut(v1_no_nc, cal_box, 1.0)
    t1d = add_cal_rect(t1d, 1.0)
    draw_tile(sheet, 1218, y1t, t1d, "V1 NO stand-ins, NO Pass 8 calAO", "med L* 33.85 (+4.15 calAO; -16.82 bake light)")

    lw_crop, _ = uniform_cut(lw_no, (380, 280, 1140, 1040), 0.5)
    draw_tile(sheet, 1616, y1t, lw_crop, "Left-wall view NO stand-ins (fov 52)", "near cal med L* 32.76 | open wall 36.71")

    # ROW 2: Point 3(d)
    y2 = 524
    draw.text((24, y2), "2. M163 Point 3(d) — (i) Wall pink-red blotches = 48-sample neon lightmap G channel x3.0; (ii) Dark blobs behind beads = plaster peel (wTone)", fill=(255, 130, 180), font=f_sec)
    y2t = y2 + 28

    t2a, _ = uniform_cut(v2_l0, (1400, 120, 2680, 1080), 0.375)
    draw_tile(sheet, 24, y2t, t2a, "V2 ?lamp=0 Default (pink-red wall blotches)", "right wall a* 11.09 (std 2.03), R-G 26.90")

    t2b, _ = uniform_cut(v2_l0_nn, (1400, 120, 2680, 1080), 0.375)
    draw_tile(sheet, 520, y2t, t2b, "V2 ?lamp=0 Baked Neon uGain.y=0", "blotches GONE: a* 7.92 (std 1.42), R-G 20.89")

    # Lightmap neon green channel visualization (bottom-left wall UV islands)
    lm = np.asarray(Image.open("public/models/room/room.film.light.png").convert("RGB"), dtype=np.float32) / 255.0
    g_lin = (lm[..., 1] ** 2) * 5.460573 * 3.0
    g_vis = np.clip((g_lin / (g_lin + 0.15)) * 255.0, 0, 255).astype(np.uint8)
    g_img = Image.fromarray(np.stack([g_vis, (g_vis * 0.25).astype(np.uint8), (g_vis * 0.55).astype(np.uint8)], axis=-1))
    t2c, _ = uniform_cut(g_img, (0, 1088, 960, 2048), 0.375)
    draw_tile(sheet, 1016, y2t, t2c, "room.film.light.png G (neon) wall UVs", "48-sample Cycles/OIDN clouds x3.0 (alcove smooth)")

    beads_box = (1450, 200, 1950, 825)
    t2d, _ = uniform_cut(v1_si, beads_box, 0.576)
    draw_tile(sheet, 1392, y2t, t2d, "V1 Behind Beads (built)", "dark blobs = plaster peel wTone + ACES")

    t2e, s2e = uniform_cut(ref_v1, beads_box, 0.576)
    draw_tile(sheet, 1696, y2t, t2e, f"REF: {REF_V1_FILE}", f"box (1450,200,1950,825) scale {s2e:.3f}x", (220, 180, 60), title_size=11)

    # ROW 3: Point 5
    y3 = 972
    draw.text((24, y3), "3. M163 Point 5 — Pink pixels at phone handset rests (1971..1997, 394..471, ?lamp=0): unbaked room.phone.cradle lit by live world.light.neon", fill=(120, 235, 255), font=f_sec)
    y3t = y3 + 28
    phone_box = (1910, 340, 2110, 540)

    def add_p5_rect(img, scale=2.0):
        out = img.copy()
        d = ImageDraw.Draw(out)
        rx0 = int(round((1971 - phone_box[0]) * scale))
        ry0 = int(round((394 - phone_box[1]) * scale))
        rx1 = int(round((1997 - phone_box[0]) * scale))
        ry1 = int(round((471 - phone_box[1]) * scale))
        d.rectangle([rx0, ry0, rx1, ry1], outline=(0, 235, 255), width=2)
        return out

    t3a, s3a = uniform_cut(ref_v1, phone_box, 2.0, resample=Image.NEAREST)
    draw_tile(sheet, 24, y3t, t3a, f"REF: {REF_V1_FILE}", f"box (1910,340,2110,540) scale {s3a:.3f}x", (220, 180, 60))

    t3b, _ = uniform_cut(v1_l0, phone_box, 2.0, resample=Image.NEAREST)
    t3b = add_p5_rect(t3b, 2.0)
    draw_tile(sheet, 444, y3t, t3b, "V1 ?lamp=0 Default (cradle ON)", "box maxRGB [255,213,235] | 148 pink px + 8 grommet")

    t3c, _ = uniform_cut(v1_l0_nc, phone_box, 2.0, resample=Image.NEAREST)
    t3c = add_p5_rect(t3c, 2.0)
    draw_tile(sheet, 864, y3t, t3c, "V1 ?lamp=0 room.phone.cradle HIDDEN", "box maxRGB [14,5,2] | 0 pink px (100% eliminated)")

    # Summary panel on right of Row 3
    sx, sy, sw, sh = 1284, y3t, 732, 446
    draw.rectangle([sx, sy, sx + sw, sy + sh], fill=(22, 24, 30), outline=(95, 105, 120), width=1)
    lines = [
        ("ROOT-CAUSE & MEND SUMMARY (DIAGNOSTIC ONLY)", (255, 230, 130), load_font(16)),
        ("", (200, 200, 200), f_body),
        ("1) Point 3(c) — Wall left of calendar (12,610,52,690):", (255, 215, 110), load_font(14)),
        ("   - Stand-in (Vince): +0.15 med L* (29.55 -> 29.70). NOT the cause.", (225, 230, 238), f_body),
        ("   - Pass 8 calAO (surfaces.ts:173-177): -4.15 L* (33.85 -> 29.70).", (225, 230, 238), f_body),
        ("   - Room light bake (look.json bake.lamp.sides.left=0.0, bake_light.py:343-352):", (225, 230, 238), f_body),
        ("     cuts wideDirect to 0.9% at (-1.30,1.12,-0.17) -> remaining -16.82 L*.", (225, 230, 238), f_body),
        ("   - Verdict: 16.82 L* is the light/bake (leave wall); 4.15 L* is Pass 8 calAO.", (160, 240, 175), f_body),
        ("", (200, 200, 200), f_body),
        ("2) Point 3(d) — Wall blotches & dark blobs behind beads:", (255, 130, 180), load_font(14)),
        ("   - Pink-red wall blotches: room.film.light.png G channel (48-sample Cycles", (225, 230, 238), f_body),
        ("     + OIDN + SMOOTH_TEXELS=2.0, bake_light.py:44,172,392) x3.0 (look.json:82).", (225, 230, 238), f_body),
        ("     Zeroing uGain.y removes 100% of wall blotches (V2 a* 11.09 -> 7.92).", (225, 230, 238), f_body),
        ("   - Dark blobs behind beads: plaster peel layer (look.json:318-325, textures.ts:136,", (225, 230, 238), f_body),
        ("     materials.ts:169-178, surfaces.ts:30,38,150) tiled onto alcove walls + ACES.", (225, 230, 238), f_body),
        ("", (200, 200, 200), f_body),
        ("3) Point 5 — Pink pixels at handset rests (1971..1997, 394..471, ?lamp=0):", (120, 235, 255), load_font(14)),
        ("   - Cause: room.phone.cradle (shapes.ts:500-506, surfaces.ts:1014-1015) omits", (225, 230, 238), f_body),
        ("     `baked` -> W_BAKED undefined -> live world.light.neon (lights.ts:88-90,", (225, 230, 238), f_body),
        ("     11.94 cd, castShadow=false) shines through back wall onto chrome prongs.", (225, 230, 238), f_body),
        ("   - Fix: pass bakedUniforms to phoneCradleMaterial + assign phone lightmap UV", (160, 240, 175), f_body),
        ("     in buildPhoneCradleGeometry (surfaces.ts:974-1059, shapes.ts:501).", (160, 240, 175), f_body),
    ]
    cy = sy + 14
    for txt, col, fnt in lines:
        if txt:
            draw.text((sx + 14, cy), txt, fill=col, font=fnt)
        cy += 19 if txt else 8

    out_path = os.path.join(OUT_DIR, "m163_diag_sheet.png")
    sheet.save(out_path)
    print(f"Saved {out_path} ({W}x{H})")


if __name__ == "__main__":
    main()

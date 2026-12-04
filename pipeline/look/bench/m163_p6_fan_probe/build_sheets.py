#!/usr/bin/env python3
"""Build M163 Point 6 fan probe comparison sheets and probe_report.json."""
import json
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
HERE = Path(__file__).resolve().parent
V1_REF_REL = "references/approved/VR Poker - R4 V1 - 2720x1530.png"
V1_REF = ROOT / V1_REF_REL

cfg = json.loads((ROOT / "config/showcase.json").read_text())
EYE = np.array([0.0, cfg["seat"]["eyeHeightM"], cfg["seat"]["tableDiameterM"] / 2.0 + 0.3])
FOV_DEG = cfg["formats"]["seatFovDegrees"]
W, H = cfg["formats"]["seatStill"]["width"], cfg["formats"]["seatStill"]["height"]

YAW = math.radians(0.0)
PITCH = math.radians(-10.1)
FWD = np.array([math.sin(YAW) * math.cos(PITCH), math.sin(PITCH), -math.cos(YAW) * math.cos(PITCH)])
RIGHT = np.array([math.cos(YAW), 0.0, math.sin(YAW)])
UP = np.cross(RIGHT, FWD)
FOCAL = (H / 2.0) / math.tan(math.radians(FOV_DEG) / 2.0)

X_LEFT = -1.3
Z_BACK = -2.0
CEIL_Y = 2.6
LAMP_SHADE_R = 0.206
LAMP_TOP_Y = 1.50 + 0.136  # 1.636 m


def project(pt):
    d = np.array(pt, dtype=float) - EYE
    depth = float(np.dot(d, FWD))
    px = W / 2.0 + FOCAL * float(np.dot(d, RIGHT)) / depth
    py = H / 2.0 - FOCAL * float(np.dot(d, UP)) / depth
    return px, py, depth


def candidate_metrics(name, hub, radius, housing_r, bowl_r, rod_mode, neon_on, file_name):
    hx, hy, hz = hub
    px_hub, py_hub, depth = project(hub)
    # Worst-case horizontal left tip (blade pointing straight -x, with droop)
    lx_max, ly_max, _ = project([hx - radius, hy - 0.054 * (radius / 0.5), hz])
    rx_max, ry_max, _ = project([hx + radius, hy - 0.054 * (radius / 0.5), hz])
    left_reach_max = px_hub - lx_max
    right_reach_max = rx_max - px_hub

    # Frame 0 blade reach (rotY = 0, blades along +/-x and +/-z, plus diagonal 45 deg check)
    # Note: in build_room.py blades are at 0, 90, 180, 270 deg around y, so at rotY=0 one blade points straight -x!
    # At frame 0 of hand.before-draw, rotor.rotation.y is read from scene; let's also report 30-deg angled reach
    lx_30, _, _ = project([hx - radius * math.cos(math.radians(30)), hy - 0.05, hz - radius * math.sin(math.radians(30))])
    left_reach_30deg = px_hub - lx_30

    # Housing and bowl pixel widths
    hub_w = project([hx + housing_r, hy, hz])[0] - project([hx - housing_r, hy, hz])[0]
    bowl_w = (project([hx + bowl_r, hy - 0.075, hz])[0] - project([hx - bowl_r, hy - 0.075, hz])[0]) if bowl_r else 0.0

    # Clearances (metres)
    clr_left = (hx - X_LEFT) - radius
    clr_back = (hz - Z_BACK) - radius
    clr_ceil = CEIL_Y - (hy + 0.08)
    dist_lamp_xz = math.hypot(hx, hz)
    clr_lamp_xz = dist_lamp_xz - radius - LAMP_SHADE_R
    clr_lamp_y = (hy - 0.06) - LAMP_TOP_Y
    clr_lamp_3d = math.hypot(max(0.0, clr_lamp_xz), max(0.0, clr_lamp_y))

    scale_1600 = 1600.0 / W
    return {
        "name": name,
        "file": file_name,
        "hub_m": [round(v, 4) for v in hub],
        "radius_m": round(radius, 4),
        "diameter_m": round(2 * radius, 4),
        "housing_radius_m": round(housing_r, 4),
        "bowl_radius_m": round(bowl_r, 4) if bowl_r else None,
        "rod_mode": rod_mode,
        "neon_light_on": neon_on,
        "clearances_m": {
            "left_wall": round(clr_left, 4),
            "back_wall": round(clr_back, 4),
            "ceiling_to_housing_top": round(clr_ceil, 4),
            "lamp_shade_xz": round(clr_lamp_xz, 4),
            "lamp_shade_vertical": round(clr_lamp_y, 4),
            "lamp_shade_3d": round(clr_lamp_3d, 4),
            "clear_of_both_walls": bool(clr_left > 0 and clr_back > 0),
        },
        "v1_2720x1530_px": {
            "rod_x": round(px_hub, 1),
            "hub_y": round(py_hub, 1),
            "left_tip_x_max": round(lx_max, 1),
            "left_reach_max_px": round(left_reach_max, 1),
            "left_reach_30deg_px": round(left_reach_30deg, 1),
            "right_reach_max_px": round(right_reach_max, 1),
            "housing_width_px": round(hub_w, 1),
            "bowl_width_px": round(bowl_w, 1) if bowl_r else None,
        },
        "v1_1600x900_px": {
            "rod_x": round(px_hub * scale_1600, 1),
            "hub_y": round(py_hub * scale_1600, 1),
            "left_reach_max_px": round(left_reach_max * scale_1600, 1),
            "housing_width_px": round(hub_w * scale_1600, 1),
        },
    }


candidates = [
    candidate_metrics("C0_current_live", [-0.88, 2.04, -1.31], 0.40, 0.102 * 0.8, None, "light-mapped (shifted)", True, "cand_C0_current_lamp1.png"),
    candidate_metrics("C1_disagreements_base", [-0.80, 2.10, -1.45], 0.50, 0.102, None, "light-mapped (native)", False, "cand_C1_disagreements_lamp1.png"),
    candidate_metrics("C2_z090_d090_baked_rod", [-0.797, 1.916, -0.900], 0.45, 0.112, 0.045, "light-mapped (shifted+stretched)", False, "cand_C2_z090_d090_baked_rod.png"),
    candidate_metrics("C2_z090_d090_plain_rod", [-0.797, 1.916, -0.900], 0.45, 0.112, 0.045, "plain live-lit bronze", False, "cand_C2_z090_d090_plain_rod.png"),
    candidate_metrics("C3_z080_d100_plain_rod", [-0.753, 1.876, -0.800], 0.50, 0.106, 0.043, "plain live-lit bronze", False, "cand_C3_z080_d100_plain_rod.png"),
    candidate_metrics("C4_z080_d085_plain_rod", [-0.753, 1.876, -0.800], 0.425, 0.106, 0.043, "plain live-lit bronze", False, "cand_C4_z080_d085_plain_rod.png"),
]

# Pink-point measurements
def pink_stats(path, box=(895, 90, 950, 145)):
    arr = np.array(Image.open(HERE / path))
    patch = arr[box[1]:box[3], box[0]:box[2], :3].astype(int)
    r, g, b = patch[:, :, 0], patch[:, :, 1], patch[:, :, 2]
    strict = (r > g + 30) & (b > g + 20)
    bright_core = strict & (r > 150)
    peak_idx = int(np.argmax((r - g) + (b - g)))
    py, px = np.unravel_index(peak_idx, r.shape)
    return {
        "strict_pink_px": int(strict.sum()),
        "bright_core_px": int(bright_core.sum()),
        "peak_xy": [int(box[0] + px), int(box[1] + py)],
        "peak_rgb": [int(v) for v in patch[py, px]],
    }


# Ray from neon.at to current fan hub crossing back wall z = -2.0
neon_at = np.array([1.27, 1.83, -2.77])
cur_hub = np.array([-0.88, 2.04, -1.31])
t_wall = (-2.0 - neon_at[2]) / (cur_hub[2] - neon_at[2])
wall_hit = neon_at + t_wall * (cur_hub - neon_at)
door_left_x = 0.765 - 0.90 / 2.0  # 0.315

pink_diag = {
    "root_cause": {
        "light_name": "world.light.neon",
        "file_line": "src/world/lights.ts:88-90 (intensity from config/look.json:79-87, position from src/scenes/room/layout.ts:331-332)",
        "light_type": "THREE.PointLight",
        "color": "#ff3d8c",
        "intensity_cd": 11.94,
        "reach_m": 6.0,
        "cast_shadow": False,
        "neon_at_m": neon_at.tolist(),
        "fan_hub_at_m": cur_hub.tolist(),
        "distance_m": round(float(np.linalg.norm(cur_hub - neon_at)), 3),
        "ray_at_back_wall_z_minus_2": [round(float(v), 4) for v in wall_hit],
        "door_opening_x_range": [round(door_left_x, 4), round(0.765 + 0.45, 4)],
        "occluded_by_solid_wall_m": round(float(door_left_x - wall_hit[0]), 4),
        "why_present_at_lamp0": "world.light.neon stays at 11.94 cd when ?lamp=0; room.fan.rotor is live-lit (metalness=0.58, roughness=0.30 on hub r<0.185) and receives direct unshadowed specular reflection straight through the solid back wall.",
        "why_not_disable_globally": "Disabling world.light.neon globally also removes pink neon rim light from the bead curtain and men (~130k px diff). Fix should suppress point-light / neon contribution specifically on room.fan.rotor (and any plain-lit fan rod/tassel) or clip/shadow world.light.neon to the doorway.",
    },
    "measurements": {
        "lamp1_baseline": pink_stats("cand_C0_current_lamp1.png"),
        "lamp1_neon_off": pink_stats("diag_neon_off_lamp1.png"),
        "lamp0_baseline": pink_stats("diag_baseline_lamp0.png"),
        "lamp0_neon_off": pink_stats("diag_neon_off_lamp0.png"),
    },
}

# Font helper
def load_font(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


FONT_XS = load_font(11)
FONT_SM = load_font(12)
FONT_MD = load_font(13)
FONT_LG = load_font(16)

# ============================================================================
# SHEET 1: fan_probe_vs_v1_sheet.png
# ============================================================================
BOX = (480, 0, 1180, 340)  # 700x340 native 1.000x cut (sx == sy == 1.000)
TW, TH = BOX[2] - BOX[0], BOX[3] - BOX[1]
HDR = 56
PAD = 14
COLS = 2
ROWS = 4
TITLE_H = 54

sheet_w = PAD + COLS * (TW + PAD)
sheet_h = TITLE_H + PAD + ROWS * (TH + HDR + PAD)
sheet = Image.new("RGB", (sheet_w, sheet_h), (22, 22, 26))
draw = ImageDraw.Draw(sheet)

draw.text(
    (PAD, 10),
    "M163 Point 6 — Ceiling Fan Placement, Lightmap & Housing Probe vs V1 (2720x1530 native 1.000x cuts)",
    fill=(245, 240, 225),
    font=FONT_LG,
)
draw.text(
    (PAD, 33),
    "Guides: CYAN = V1 rod x=831 | YELLOW = V1 left tip x=537 (294 px reach) | GREEN ticks = V1 housing width 140 px (763..903)",
    fill=(170, 200, 210),
    font=FONT_SM,
)

v1_img = Image.open(V1_REF).convert("RGB")
tiles = [
    (
        "REF: VR Poker - R4 V1 - 2720x1530.png | box=(480,0,1180,340) | scale=1.000x",
        "V1 targets: rod x=831 | left reach=294 px (tip x=537) | housing=140px + 58px bowl",
        v1_img.crop(BOX),
        True,
    ),
    (
        "C0 CURRENT LIVE: hub=[-0.88,2.04,-1.31], d=0.80m (0.80x), baked rod, neon ON",
        "rod x=886 (+55) | reach=213px (-81) | hub=88px | clrL=+2.0cm, clrB=+29cm | PINK DOT",
        Image.open(HERE / "cand_C0_current_lamp1.png").convert("RGB").crop(BOX),
        True,
    ),
    (
        "C1 DISAGREEMENTS: hub=[-0.80,2.10,-1.45], d=1.00m (1.0x), baked rod, neon OFF",
        "rod x=955 (+124) | reach=251px (-43) | hub=103px | clrL=0.0cm, clrB=+5.0cm",
        Image.open(HERE / "cand_C1_disagreements_lamp1.png").convert("RGB").crop(BOX),
        True,
    ),
    (
        "C2 BAKED ROD: hub=[-0.797,1.916,-0.900], d=0.90m, V1 hub+bowl, room.fan BAKED",
        "rod x=831 | reach=294px | hub=139+56px | clrL=+5.3cm, clrB=+65cm | rod stays dark",
        Image.open(HERE / "cand_C2_z090_d090_baked_rod.png").convert("RGB").crop(BOX),
        True,
    ),
    (
        "C2 PLAIN ROD (REC): hub=[-0.797,1.916,-0.900], d=0.90m, V1 hub+bowl, PLAIN rod",
        "rod x=831 | reach=294px | hub=139+56px | clrL=+5.3cm, clrB=+65cm | lit bronze rod",
        Image.open(HERE / "cand_C2_z090_d090_plain_rod.png").convert("RGB").crop(BOX),
        True,
    ),
    (
        "C3 FULL 1.00m: hub=[-0.753,1.876,-0.800], d=1.00m, V1 hub+bowl, PLAIN rod",
        "rod x=831 | reach=346px (30deg=299) | hub=140+57px | clrL=+4.7cm, clrB=+70cm",
        Image.open(HERE / "cand_C3_z080_d100_plain_rod.png").convert("RGB").crop(BOX),
        True,
    ),
    (
        "C4 MAX CLEAR: hub=[-0.753,1.876,-0.800], d=0.85m, V1 hub+bowl, PLAIN rod",
        "rod x=831 | reach=294px | hub=140+57px | clrL=+12.2cm, clrB=+77.5cm, lampXZ=+47cm",
        Image.open(HERE / "cand_C4_z080_d085_plain_rod.png").convert("RGB").crop(BOX),
        True,
    ),
]

# Tile 8: V3 view check of C2_plain (uniform scale sx == sy to fit 700x340)
v3_im = Image.open(HERE / "cand_C2_z090_d090_v3.png").convert("RGB")
# Crop upper-center-right region of V3 (1400x680 -> scale 0.500x -> 700x340)
v3_box = (660, 0, 2060, 680)
v3_tile = v3_im.crop(v3_box).resize((TW, TH), Image.Resampling.LANCZOS)
tiles.append(
    (
        "C2 IN V3 CHECK (cand_C2_z090_d090_v3.png | box=(660,0,2060,680) | scale=0.500x)",
        "Forward fan at z=-0.90 stays well above V3 frame (Vince & left wall unobstructed)",
        v3_tile,
        False,
    )
)

for idx, (line1, line2, tile_im, draw_guides) in enumerate(tiles):
    row = idx // COLS
    col = idx % COLS
    x0 = PAD + col * (TW + PAD)
    y0 = TITLE_H + PAD + row * (TH + HDR + PAD)
    draw.rectangle([x0, y0, x0 + TW, y0 + HDR], fill=(34, 34, 40))
    draw.text((x0 + 8, y0 + 8), line1, fill=(240, 236, 220), font=FONT_MD)
    draw.text((x0 + 8, y0 + 30), line2, fill=(185, 205, 195), font=FONT_SM)
    sheet.paste(tile_im, (x0, y0 + HDR))
    if draw_guides:
        gy0, gy1 = y0 + HDR, y0 + HDR + TH
        # Cyan tick at x=831 (top & bottom 22px + faint dashes)
        cx = x0 + (831 - BOX[0])
        draw.line([(cx, gy0), (cx, gy0 + 22)], fill=(0, 255, 255), width=2)
        draw.line([(cx, gy1 - 22), (cx, gy1)], fill=(0, 255, 255), width=2)
        # Yellow tick at x=537 (V1 left tip)
        yx = x0 + (537 - BOX[0])
        draw.line([(yx, gy0), (yx, gy0 + 22)], fill=(255, 230, 40), width=2)
        draw.line([(yx, gy1 - 22), (yx, gy1)], fill=(255, 230, 40), width=2)
        # Green housing width ticks at x=763 and x=903
        for gx_abs in (763, 903):
            gx = x0 + (gx_abs - BOX[0])
            draw.line([(gx, gy0), (gx, gy0 + 14)], fill=(80, 255, 120), width=2)
    draw.rectangle([x0, y0, x0 + TW, y0 + HDR + TH], outline=(75, 75, 88), width=1)

sheet.save(HERE / "fan_probe_vs_v1_sheet.png")
print("Saved fan_probe_vs_v1_sheet.png", sheet.size)

# ============================================================================
# SHEET 2: fan_pink_point_diag.png
# ============================================================================
PBOX = (760, 20, 1020, 220)  # 260x200 -> 2.000x uniform scale = 520x400
PTW, PTH = (PBOX[2] - PBOX[0]) * 2, (PBOX[3] - PBOX[1]) * 2
PHDR = 48
FOOTER_H = 128
psheet_w = PAD + 2 * (PTW + PAD)
psheet_h = TITLE_H + PAD + 2 * (PTH + PHDR + PAD) + FOOTER_H
psheet = Image.new("RGB", (psheet_w, psheet_h), (22, 22, 26))
pdraw = ImageDraw.Draw(psheet)

pdraw.text(
    (PAD, 10),
    "M163 Point 6 — Pink Point at (922, 115) Root-Cause Proof (2.000x zoom, box=(760,20,1020,220))",
    fill=(245, 240, 225),
    font=FONT_LG,
)
pdraw.text(
    (PAD, 33),
    "Cause: unshadowed THREE.PointLight world.light.neon (#ff3d8c, 11.94 cd, reach 6m) shining through solid back wall onto bronze hub",
    fill=(255, 150, 195),
    font=FONT_SM,
)

ptiles = [
    (
        "BASELINE lamp=1 (world.light.neon ON)",
        f"strict={pink_diag['measurements']['lamp1_baseline']['strict_pink_px']}px | peak={pink_diag['measurements']['lamp1_baseline']['peak_xy']} RGB={pink_diag['measurements']['lamp1_baseline']['peak_rgb']}",
        "cand_C0_current_lamp1.png",
        True,
    ),
    (
        "PROBE FIX lamp=1 (world.light.neon suppressed)",
        f"strict={pink_diag['measurements']['lamp1_neon_off']['strict_pink_px']}px | peak RGB={pink_diag['measurements']['lamp1_neon_off']['peak_rgb']} (GONE)",
        "diag_neon_off_lamp1.png",
        False,
    ),
    (
        "BASELINE lamp=0 (world.light.neon ON)",
        f"strict={pink_diag['measurements']['lamp0_baseline']['strict_pink_px']}px (core={pink_diag['measurements']['lamp0_baseline']['bright_core_px']}px) | peak={pink_diag['measurements']['lamp0_baseline']['peak_xy']} RGB={pink_diag['measurements']['lamp0_baseline']['peak_rgb']}",
        "diag_baseline_lamp0.png",
        True,
    ),
    (
        "PROBE FIX lamp=0 (world.light.neon suppressed)",
        f"strict={pink_diag['measurements']['lamp0_neon_off']['strict_pink_px']}px | peak RGB={pink_diag['measurements']['lamp0_neon_off']['peak_rgb']} (GONE)",
        "diag_neon_off_lamp0.png",
        False,
    ),
]

for idx, (l1, l2, fname, circle_dot) in enumerate(ptiles):
    row = idx // 2
    col = idx % 2
    x0 = PAD + col * (PTW + PAD)
    y0 = TITLE_H + PAD + row * (PTH + PHDR + PAD)
    pdraw.rectangle([x0, y0, x0 + PTW, y0 + PHDR], fill=(34, 34, 40))
    pdraw.text((x0 + 8, y0 + 6), l1, fill=(240, 236, 220), font=FONT_MD)
    pdraw.text((x0 + 8, y0 + 26), l2, fill=(255, 160, 195) if circle_dot else (140, 235, 160), font=FONT_SM)
    crop = Image.open(HERE / fname).convert("RGB").crop(PBOX).resize((PTW, PTH), Image.Resampling.NEAREST)
    psheet.paste(crop, (x0, y0 + PHDR))
    # Crosshair ring around (922, 115)
    cx = x0 + (922 - PBOX[0]) * 2
    cy = y0 + PHDR + (115 - PBOX[1]) * 2
    ring_col = (255, 80, 150) if circle_dot else (100, 240, 130)
    pdraw.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], outline=ring_col, width=2)
    pdraw.rectangle([x0, y0, x0 + PTW, y0 + PHDR + PTH], outline=(75, 75, 88), width=1)

fy = TITLE_H + PAD + 2 * (PTH + PHDR + PAD)
pdraw.rectangle([PAD, fy, psheet_w - PAD, psheet_h - PAD], fill=(30, 30, 36), outline=(80, 80, 95))
notes = [
    "GEOMETRIC & CODE PROOF:",
    "1. src/world/lights.ts:88-90 creates world.light.neon = THREE.PointLight('#ff3d8c', 11.94 cd, reachM=6, decay=2), castShadow=false.",
    "2. neon.at = [1.27, 1.83, -2.77] (layout.ts:332, inside alcove behind back wall z=-2.0). Ray to fan hub [-0.88, 2.04, -1.31]",
    "   crosses z=-2.0 at x=+0.136, y=1.941 -> 0.179 m LEFT of door opening (x=0.315..1.215), solidly blocked by plaster wall.",
    "3. room.fan.rotor is live-lit (metalness=0.58, roughness=0.30 on hub) -> unshadowed neon creates pink spec dot in lamp=1 & lamp=0.",
    "4. Do NOT disable world.light.neon globally (needed for beads/men); suppress point-light contribution on fan material(s) or clip/shadow neon.",
]
for i, line in enumerate(notes):
    pdraw.text((PAD + 10, fy + 8 + i * 18), line, fill=(225, 225, 230) if i > 0 else (255, 225, 130), font=FONT_XS)

psheet.save(HERE / "fan_pink_point_diag.png")
print("Saved fan_pink_point_diag.png", psheet.size)

# ============================================================================
# probe_report.json
# ============================================================================
report = {
    "task": "M163 Point 6 — Ceiling Fan Placement, Lightmap, Housing & Pink-Point Probe",
    "reference": {
        "file": V1_REF_REL,
        "resolution": [W, H],
        "crop_box": list(BOX),
        "scale": 1.0,
        "v1_measured_2720x1530_px": {
            "rod_x": 831,
            "left_tip_x": 537,
            "left_reach_px": 294,
            "right_tip_x": 1112,
            "right_reach_px": 281,
            "total_span_px": 575,
            "housing_x_span": [763, 903],
            "housing_width_px": 140,
            "bowl_x_span": [804, 862],
            "bowl_width_px": 58,
        },
    },
    "can_v1_hub_and_reach_both_be_had_clear_of_walls": True,
    "summary_recommendation": (
        "YES. Bringing the fan forward toward the seat along V1's exact sightline (x=831, y=88) to z=-0.90 (C2: hub=[-0.797, 1.916, -0.900], across=0.90m / 35.4 in) "
        "or z=-0.80 (C3: across=1.00m / 39.4 in; C4: across=0.85m / 33.5 in) hits V1's rod x=831 AND V1's 294 px left reach while clearing BOTH walls, ceiling, lamp shade, and V3. "
        "C2 (z=-0.90, across=0.90m) gives +5.3 cm left-wall clearance, +65.0 cm back-wall clearance, +54.7 cm horizontal lamp-shade clearance, exact 294 px max left reach, and 139 px housing + 56 px lower switch bowl. "
        "C4 (z=-0.80, across=0.85m) gives +12.2 cm left-wall clearance with the same exact 294 px reach; C3 (z=-0.80, across=1.00m) keeps full 1.00m diameter with +4.7 cm left-wall clearance (346 px straight -x, 299 px at 30 deg)."
    ),
    "lightmap_finding_with_bake_shut": {
        "what_is_light_mapped": "Only room.fan (ceiling canopy cup + downrod) is in LIGHT_MAPPED (src/scenes/room/shapes.ts:80). room.fan.rotor (motor housing + blades) is already live-lit plain MeshPhysicalMaterial.",
        "uv_behavior_when_moved": "Vertex UVs travel with shifted/stretched rod vertices so no atlas bleeding/tearing occurs, BUT the baked lightmap texels on room.fan were baked deep in the dark back corner [-0.8, 2.1, -1.45] above the lamp shade cone, leaving the rod near-black (RGB ~30-40) instead of V1's bright metallic rod, and vertical stretching (0.50m -> 0.68m drop = 1.37x) stretches the baked gradient.",
        "baked_wall_shadow_note": "The room.walls lightmap retains a soft baked fan shadow in the upper back-left corner from [-0.8, 2.1, -1.45]; as seen in C2/C3/C4 renders, it reads naturally as soft upper-corner falloff/shadow behind the blades (similar to V1's soft shadow on the left wall) rather than an obvious detached artifact.",
        "ruling_needed_from_manager": "With the bake shut, moving room.fan out of LIGHT_MAPPED (or shading room.fan with plain live-lit bronze matching fanRotorMaterial) fixes the dark rod immediately (compare C2_baked_rod vs C2_plain_rod on fan_probe_vs_v1_sheet.png). Live fan hub/across/housing numbers should live in src/scenes/room/layout.ts instead of FAN_RENDER_SHIFT / FAN_ROTOR_SCALE in src/scenes/room/surfaces.ts:1194-1195.",
    },
    "candidates": candidates,
    "pink_point_diagnosis": pink_diag,
    "artifacts": {
        "comparison_sheet": "pipeline/look/bench/m163_p6_fan_probe/fan_probe_vs_v1_sheet.png",
        "pink_point_sheet": "pipeline/look/bench/m163_p6_fan_probe/fan_pink_point_diag.png",
        "report": "pipeline/look/bench/m163_p6_fan_probe/probe_report.json",
    },
}

(HERE / "probe_report.json").write_text(json.dumps(report, indent=2) + "\n")
print("Saved probe_report.json")

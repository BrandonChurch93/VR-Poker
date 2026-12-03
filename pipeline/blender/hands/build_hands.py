#!/usr/bin/env python3
"""
Deterministic Blender 5.3.0 builder for VR Poker Phase 4 `hands` unit (Pass 1):
sculpted clay player hands (left & right), fingernails, denim cuffs with brass
tack buttons, and 1980s wristwatch on the left wrist, rigged to the exact
25-joint WebXR skeleton in `src/hands/skeleton.ts`.

Usage:
  .tools/blender/blender --background --factory-startup --python pipeline/blender/hands/build_hands.py -- \
      --level=film --side=both --out=public/models/hands
"""
import bpy
import bmesh
import json
import math
import os
import struct
import sys
import time
import zlib
import numpy as np
from mathutils import Vector, Matrix, Euler


def save_png(arr, path):
    """Write an HxW (L) or HxWx3 (RGB) uint8 NumPy array to a PNG file (zero external deps)."""
    arr = np.ascontiguousarray(arr, dtype=np.uint8)
    if arr.ndim == 2:
        h, w = arr.shape
        color_type = 0
        raw = b"".join(b"\x00" + arr[y].tobytes() for y in range(h))
    else:
        h, w, c = arr.shape
        color_type = 2 if c == 3 else 6
        raw = b"".join(b"\x00" + arr[y].tobytes() for y in range(h))

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, color_type, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)

# ---------------------------------------------------------------------------
# CLI args
# ---------------------------------------------------------------------------
argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OPT = {}
for a in argv:
    if a.startswith("--"):
        k, _, v = a[2:].partition("=")
        OPT[k] = v if v else True

LEVEL = OPT.get("level", "film")  # "film" | "rough"
SIDE_OPT = OPT.get("side", "both")  # "left" | "right" | "both"
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
OUT_DIR = os.path.abspath(os.path.join(ROOT, OPT.get("out", "public/models/hands")))
TEX_DIR = os.path.abspath(os.path.join(ROOT, "out/work/hands_pass1/textures", LEVEL))
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TEX_DIR, exist_ok=True)

SHOWCASE = json.load(open(os.path.join(ROOT, "config/showcase.json")))
LOOK = json.load(open(os.path.join(ROOT, "config/look.json")))
SEED = int(SHOWCASE.get("seed", 1987))

# ---------------------------------------------------------------------------
# Explicit sRGB <-> Linear conversion (IEC 61966-2-1)
# ---------------------------------------------------------------------------
def srgb_to_linear(c):
    c = np.asarray(c, dtype=np.float64)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def linear_to_srgb(c):
    c = np.clip(np.asarray(c, dtype=np.float64), 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * (c ** (1.0 / 2.4)) - 0.055)


def hex_to_linear_rgb(h):
    h = h.lstrip("#")
    srgb = np.array([int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)], dtype=np.float64)
    return srgb_to_linear(srgb)


def hex_to_linear_rgba(h, a=1.0):
    rgb = hex_to_linear_rgb(h)
    return (float(rgb[0]), float(rgb[1]), float(rgb[2]), float(a))


# ---------------------------------------------------------------------------
# Coordinate conversion: Three.js WebXR wrist frame <-> Blender Z-up
# Three.js: +X right (left thumb +X, right thumb -X), +Y dorsal, -Z fingers, +Z forearm
# Blender (export_yup=True): (x_b, y_b, z_b) -> glTF (x_b, z_b, -y_b)
# Therefore: x_b = x_t, y_b = -z_t, z_b = y_t
# ---------------------------------------------------------------------------
def t2b(v):
    return np.array([float(v[0]), float(-v[2]), float(v[1])], dtype=np.float64)


def unit(v):
    v = np.asarray(v, dtype=np.float64)
    n = np.linalg.norm(v)
    return v / n if n > 1e-12 else v


# ---------------------------------------------------------------------------
# Exact HAND constants from src/hands/skeleton.ts
# ---------------------------------------------------------------------------
HAND = {
    "knuckleX": [0.025, 0.004, -0.016, -0.034],
    "knuckleZ": -0.09,
    "metacarpalZ": -0.03,
    "bones": [
        [0.042, 0.025, 0.022],  # index
        [0.046, 0.028, 0.023],  # middle
        [0.042, 0.026, 0.022],  # ring
        [0.033, 0.019, 0.020],  # pinky
    ],
    "thumbBase": [0.022, -0.012, -0.028],
    "thumbStraight": [0.62, -0.30, -0.72],
    "thumbClose": [-0.75, -0.45, -0.48],
    "thumbBones": [0.042, 0.033, 0.027],
    "tipRadius": 0.008,
    "knuckleRadius": 0.010,
    "wristRadius": 0.024,
}
WATCH_AT_T = np.array([0.0, 0.018, 0.035], dtype=np.float64)  # DRAWN.watchAtM
WATCH_BUTTON_T = np.array([0.0, 0.022, 0.035], dtype=np.float64)  # handsTuning.watchButton

FINGER_NAMES = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"]
# Stop-motion plump finger radii (base, pip, dip, tip) in metres
# Sized with clean ~2.5-3.0mm clearance between adjacent knuckleX positions so voxel remesh never fuses fingers
FINGER_RADII = [
    (0.0086, 0.0081, 0.0075, 0.0066),  # index
    (0.0088, 0.0083, 0.0077, 0.0068),  # middle
    (0.0082, 0.0077, 0.0071, 0.0063),  # ring
    (0.0072, 0.0067, 0.0062, 0.0055),  # pinky
]
THUMB_RADII = (0.0124, 0.0110, 0.0098, 0.0084)


def joint_positions_blender(side):
    """Return dict of all 25 joint head positions (and tip directions) in Blender coords at rest."""
    t = 1.0 if side == "left" else -1.0
    joints = {}
    joints["wrist"] = t2b([0.0, 0.0, 0.0])

    # Thumb rest chain (curl = 0)
    tb = np.array([t * HAND["thumbBase"][0], HAND["thumbBase"][1], HAND["thumbBase"][2]], dtype=np.float64)
    d0 = unit([t * HAND["thumbStraight"][0], HAND["thumbStraight"][1], HAND["thumbStraight"][2]])
    th0 = tb
    th1 = th0 + d0 * HAND["thumbBones"][0]
    th2 = th1 + d0 * HAND["thumbBones"][1]
    th3 = th2 + d0 * HAND["thumbBones"][2]
    joints["thumb-metacarpal"] = t2b(th0)
    joints["thumb-phalanx-proximal"] = t2b(th1)
    joints["thumb-phalanx-distal"] = t2b(th2)
    joints["thumb-tip"] = t2b(th3)

    # Four fingers rest chain (curl = 0)
    for i, fname in enumerate(FINGER_NAMES):
        b = HAND["bones"][i]
        kx = t * HAND["knuckleX"][i]
        meta = np.array([kx * 0.6, 0.0, HAND["metacarpalZ"]], dtype=np.float64)
        k = np.array([kx, 0.0, HAND["knuckleZ"]], dtype=np.float64)
        j1 = k + np.array([0.0, 0.0, -b[0]])
        j2 = j1 + np.array([0.0, 0.0, -b[1]])
        tip = j2 + np.array([0.0, 0.0, -b[2]])
        joints[f"{fname}-metacarpal"] = t2b(meta)
        joints[f"{fname}-phalanx-proximal"] = t2b(k)
        joints[f"{fname}-phalanx-intermediate"] = t2b(j1)
        joints[f"{fname}-phalanx-distal"] = t2b(j2)
        joints[f"{fname}-tip"] = t2b(tip)

    return joints


# ---------------------------------------------------------------------------
# Deterministic 2D/3D Value Noise (NumPy, no randomness)
# ---------------------------------------------------------------------------
def _hash3(ix, iy, iz, seed):
    n = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1597334677) & 0xFFFFFFFF
    n = (n ^ (n >> 13)) * 1274126177 & 0xFFFFFFFF
    n = n ^ (n >> 16)
    return (n & 0xFFFFFF) / float(0x1000000)


def value_noise_3d(pts, freq, seed):
    p = pts * freq
    i0 = np.floor(p).astype(np.int64)
    f = p - i0
    u = f * f * (3.0 - 2.0 * f)
    ix, iy, iz = i0[:, 0], i0[:, 1], i0[:, 2]
    c000 = _hash3(ix, iy, iz, seed)
    c100 = _hash3(ix + 1, iy, iz, seed)
    c010 = _hash3(ix, iy + 1, iz, seed)
    c110 = _hash3(ix + 1, iy + 1, iz, seed)
    c001 = _hash3(ix, iy, iz + 1, seed)
    c101 = _hash3(ix + 1, iy, iz + 1, seed)
    c011 = _hash3(ix, iy + 1, iz + 1, seed)
    c111 = _hash3(ix + 1, iy + 1, iz + 1, seed)
    x00 = c000 + (c100 - c000) * u[:, 0]
    x10 = c010 + (c110 - c010) * u[:, 0]
    x01 = c001 + (c101 - c001) * u[:, 0]
    x11 = c011 + (c111 - c011) * u[:, 0]
    y0 = x00 + (x10 - x00) * u[:, 1]
    y1 = x01 + (x11 - x01) * u[:, 1]
    return y0 + (y1 - y0) * u[:, 2]


def tileable_noise_2d(res, cells, seed):
    rng = np.random.default_rng(seed)
    grid = rng.random((cells, cells), dtype=np.float64)
    u = np.linspace(0.0, cells, res, endpoint=False)
    v = np.linspace(0.0, cells, res, endpoint=False)
    uu, vv = np.meshgrid(u, v)
    i0 = np.floor(uu).astype(np.int64) % cells
    j0 = np.floor(vv).astype(np.int64) % cells
    i1 = (i0 + 1) % cells
    j1 = (j0 + 1) % cells
    fu = uu - np.floor(uu)
    fv = vv - np.floor(vv)
    su = fu * fu * (3.0 - 2.0 * fu)
    sv = fv * fv * (3.0 - 2.0 * fv)
    c00 = grid[j0, i0]
    c10 = grid[j0, i1]
    c01 = grid[j1, i0]
    c11 = grid[j1, i1]
    return (c00 * (1.0 - su) + c10 * su) * (1.0 - sv) + (c01 * (1.0 - su) + c11 * su) * sv


def height_to_normal_png(height, strength, out_path):
    """Convert 2D height field [0..1] to tangent-space normal map PNG (Non-Color)."""
    h = np.asarray(height, dtype=np.float64)
    dx = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)) * 0.5 * strength
    nx = -dx
    ny = -dy
    nz = np.ones_like(h)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([(nx * inv) * 0.5 + 0.5, (ny * inv) * 0.5 + 0.5, (nz * inv) * 0.5 + 0.5], axis=-1)
    save_png(np.clip(rgb * 255.0, 0, 255).astype(np.uint8), out_path)


# ---------------------------------------------------------------------------
# Procedural PBR Textures (computed in linear light, explicit sRGB conversion)
# ---------------------------------------------------------------------------
def generate_textures(level):
    res = 1024 if level == "film" else 512
    dial_res = 512 if level == "film" else 256
    paths = {}

    # 1. Sculpted Clay PBR maps (matched to config/look.json clay + H3/H4 warm peach clay)
    # Warm stop-motion peach-terracotta clay calibrated so dorsal hand holds form under direct L3 lamp
    clay_a = hex_to_linear_rgb("#c4866e")  # warm clay highlight (non-clipping under L3)
    clay_b = hex_to_linear_rgb("#8f523e")  # clay crevice / warm undertone
    n1 = tileable_noise_2d(res, 6, SEED + 11)
    n2 = tileable_noise_2d(res, 18, SEED + 22)
    n3 = tileable_noise_2d(res, 64, SEED + 33)
    stipple = tileable_noise_2d(res, 160, SEED + 44)
    h_clay = 0.50 * n1 + 0.25 * n2 + 0.15 * n3 + 0.10 * stipple

    # Subtle small tool dents (puppet scale, never big toy thumbprints)
    rng = np.random.default_rng(SEED + 55)
    yy, xx = np.mgrid[0:res, 0:res] / float(res)
    dents = np.zeros((res, res), dtype=np.float64)
    for _ in range(38):
        cx, cy = rng.random(), rng.random()
        rad = rng.uniform(0.008, 0.022)
        dx = np.minimum(np.abs(xx - cx), 1.0 - np.abs(xx - cx))
        dy = np.minimum(np.abs(yy - cy), 1.0 - np.abs(yy - cy))
        d2 = (dx * dx + dy * dy) / (rad * rad)
        dents -= np.exp(-d2 * 2.5) * rng.uniform(0.06, 0.14)
    h_clay = np.clip(h_clay + dents, 0.0, 1.0)

    # Linear albedo mix
    t_albedo = np.clip(0.22 + 0.42 * (1.0 - h_clay) + 0.10 * (n1 - 0.5), 0.0, 1.0)[..., None]
    clay_lin = clay_a[None, None, :] * (1.0 - t_albedo) + clay_b[None, None, :] * t_albedo
    clay_srgb = np.clip(linear_to_srgb(clay_lin) * 255.0, 0, 255).astype(np.uint8)
    paths["clay_color"] = os.path.join(TEX_DIR, "clay_color.png")
    save_png(clay_srgb, paths["clay_color"])

    # Clay roughness [0.74, 0.88] (matte, slightly waxy, zero plastic shine)
    clay_rough = np.clip(0.75 + 0.13 * (1.0 - h_clay), 0.72, 0.90)
    paths["clay_rough"] = os.path.join(TEX_DIR, "clay_rough.png")
    save_png((clay_rough * 255.0).astype(np.uint8), paths["clay_rough"])

    paths["clay_normal"] = os.path.join(TEX_DIR, "clay_normal.png")
    height_to_normal_png(h_clay, strength=2.6, out_path=paths["clay_normal"])

    # 2. Denim Cuff & Sleeve PBR maps (deep vintage indigo twill + subtle wear + copper-orange topstitching)
    # UV layout for sleeve+cuff: U = around wrist [0..1], V = along forearm [0..1]
    # V in [0.00..0.18] = folded cuff band; V in [0.18..1.00] = main forearm sleeve
    denim_warp = hex_to_linear_rgb("#1c3558")  # deep vintage indigo warp (matches H3/H4/H5 under L3)
    denim_weft = hex_to_linear_rgb("#527098")  # muted cotton weft
    denim_fade = hex_to_linear_rgb("#395780")  # subtle worn crease fade
    stitch_col = hex_to_linear_rgb("#d87c24")  # crisp copper-orange topstitching

    u_grid = np.linspace(0.0, 1.0, res, endpoint=False)
    # PNG row 0 is UV v=1 (top); flip v_grid so v=0..0.18 lands at the wrist cuff end
    v_grid = np.linspace(1.0, 0.0, res, endpoint=False)
    uu, vv = np.meshgrid(u_grid, v_grid)

    # Diagonal 3x1 twill weave
    twill_freq = 128.0
    phase = (uu * twill_freq + vv * twill_freq * 1.15) % 1.0
    twill = np.where(phase < 0.72, 0.0, 1.0)
    thread_u = 0.5 + 0.5 * np.sin(uu * twill_freq * 2.0 * math.pi)
    thread_v = 0.5 + 0.5 * np.sin(vv * twill_freq * 2.0 * math.pi)
    weave_h = 0.55 * twill + 0.25 * thread_u + 0.20 * thread_v

    dn1 = tileable_noise_2d(res, 10, SEED + 101)
    dn2 = tileable_noise_2d(res, 36, SEED + 102)
    wear = np.clip(0.25 * dn1 + 0.16 * dn2, 0.0, 1.0)

    # Extra fading along cuff bottom edge (v ~ 0.014) and cuff seam (v ~ 0.176)
    cuff_edge_wear = np.exp(-((vv - 0.014) / 0.015) ** 2) * 0.42 + np.exp(-((vv - 0.176) / 0.013) ** 2) * 0.48
    weft_mix = np.clip(0.06 + 0.16 * twill + 0.08 * wear, 0.0, 0.36)[..., None]
    denim_lin = denim_warp[None, None, :] * (1.0 - weft_mix) + denim_weft[None, None, :] * weft_mix
    fade_mix = np.clip(0.14 * wear + cuff_edge_wear, 0.0, 0.48)[..., None]
    denim_lin = denim_lin * (1.0 - fade_mix) + denim_fade[None, None, :] * fade_mix

    # Darken seam groove at v = 0.18
    seam_groove = np.exp(-((vv - 0.180) / 0.0055) ** 2)
    denim_lin *= (1.0 - 0.55 * seam_groove[..., None])

    # Crisp double contrast copper-orange topstitching along cuff edges
    stitch_mask = np.zeros((res, res), dtype=np.float64)
    dash = ((uu * 72.0) % 1.0) < 0.65
    for sv in (0.026, 0.044, 0.148, 0.164):
        band = np.exp(-((vv - sv) / 0.0044) ** 2)
        stitch_mask = np.maximum(stitch_mask, band * dash)
    # Placket vertical stitch lines near u = 0.50 (outer wrist) inside cuff v <= 0.175
    dash_v = ((vv * 72.0) % 1.0) < 0.65
    in_cuff = (vv >= 0.015) & (vv <= 0.172)
    for su in (0.468, 0.532):
        band = np.exp(-((uu - su) / 0.0044) ** 2)
        stitch_mask = np.maximum(stitch_mask, band * dash_v * in_cuff)

    denim_lin = denim_lin * (1.0 - stitch_mask[..., None]) + stitch_col[None, None, :] * stitch_mask[..., None]
    denim_srgb = np.clip(linear_to_srgb(denim_lin) * 255.0, 0, 255).astype(np.uint8)
    paths["denim_color"] = os.path.join(TEX_DIR, "denim_color.png")
    save_png(denim_srgb, paths["denim_color"])

    denim_rough = np.clip(0.88 + 0.06 * (1.0 - weave_h) - 0.12 * stitch_mask, 0.72, 0.96)
    paths["denim_rough"] = os.path.join(TEX_DIR, "denim_rough.png")
    save_png((denim_rough * 255.0).astype(np.uint8), paths["denim_rough"])

    h_denim = np.clip(0.45 * weave_h + 0.20 * dn2 - 0.35 * seam_groove + 0.45 * stitch_mask, 0.0, 1.0)
    paths["denim_normal"] = os.path.join(TEX_DIR, "denim_normal.png")
    height_to_normal_png(h_denim, strength=3.4, out_path=paths["denim_normal"])

    # 3. Worn Brown Leather Strap texture
    l_res = 512 if level == "film" else 256
    la = hex_to_linear_rgb("#2a1b12")
    lb = hex_to_linear_rgb("#523624")
    ln1 = tileable_noise_2d(l_res, 12, SEED + 201)
    ln2 = tileable_noise_2d(l_res, 48, SEED + 202)
    lh = 0.55 * ln1 + 0.45 * ln2
    lt = np.clip(0.25 + 0.55 * lh, 0.0, 1.0)[..., None]
    leather_lin = la[None, None, :] * (1.0 - lt) + lb[None, None, :] * lt
    paths["leather_color"] = os.path.join(TEX_DIR, "leather_color.png")
    save_png(np.clip(linear_to_srgb(leather_lin) * 255.0, 0, 255).astype(np.uint8), paths["leather_color"])

    paths["leather_normal"] = os.path.join(TEX_DIR, "leather_normal.png")
    height_to_normal_png(lh, strength=2.2, out_path=paths["leather_normal"])

    # 4. 1980s Watch Dial texture (pure-NumPy anti-aliased SDF, linear light -> sRGB, no brand text)
    cx = cy = dial_res / 2.0
    r = dial_res * 0.46
    dyy, dxx = np.mgrid[0:dial_res, 0:dial_res].astype(np.float64)
    dx_n = (dxx - cx) / r
    dy_n = (dyy - cy) / r
    rr = np.sqrt(dx_n * dx_n + dy_n * dy_n)

    dial_base = hex_to_linear_rgb("#c8b38a")
    dial_edge = hex_to_linear_rgb("#9a835c")
    ink_lin = hex_to_linear_rgb("#14100c")
    brass_lin = hex_to_linear_rgb("#8b6526")
    date_bg_lin = hex_to_linear_rgb("#e0d6c2")

    vt = np.clip((rr - 0.55) / 0.55, 0.0, 1.0)[..., None]
    d_lin = dial_base[None, None, :] * (1.0 - vt) + dial_edge[None, None, :] * vt
    aa = 1.6 / r

    def paint_mask(img_lin, mask, col_lin):
        m = np.clip(mask, 0.0, 1.0)[..., None]
        return img_lin * (1.0 - m) + col_lin[None, None, :] * m

    def seg_mask(x0, y0, x1, y1, half_w):
        vx, vy = x1 - x0, y1 - y0
        l2 = vx * vx + vy * vy + 1e-12
        t_p = np.clip(((dx_n - x0) * vx + (dy_n - y0) * vy) / l2, 0.0, 1.0)
        dist = np.sqrt((dx_n - (x0 + t_p * vx)) ** 2 + (dy_n - (y0 + t_p * vy)) ** 2)
        return np.clip((half_w + aa - dist) / aa, 0.0, 1.0)

    # Outer minute track ring
    ring_m = np.clip((0.012 + aa - np.abs(rr - 0.93)) / aa, 0.0, 1.0)
    d_lin = paint_mask(d_lin, ring_m, ink_lin)

    # 60 minute / 12 hour / 4 cardinal ticks
    for m in range(60):
        ang = math.radians(m * 6.0 - 90.0)
        is_hr = (m % 5 == 0)
        is_card = (m % 15 == 0)
        r0 = 0.72 if is_card else (0.78 if is_hr else 0.86)
        r1 = 0.92
        hw = 0.022 if is_card else (0.013 if is_hr else 0.0055)
        tm = seg_mask(math.cos(ang) * r0, math.sin(ang) * r0, math.cos(ang) * r1, math.sin(ang) * r1, hw)
        d_lin = paint_mask(d_lin, tm, ink_lin)

    # Date window at 3 o'clock
    in_date = (np.abs(dx_n - 0.44) < 0.13) & (np.abs(dy_n) < 0.10)
    d_lin = paint_mask(d_lin, in_date.astype(np.float64), date_bg_lin)
    date_border = ((np.abs(dx_n - 0.44) < 0.145) & (np.abs(dy_n) < 0.115)) & (~in_date)
    d_lin = paint_mask(d_lin, date_border.astype(np.float64), ink_lin)

    # Hands (~10:10 iconic framing)
    for ang_deg, length, hw, col in [
        (-145.0, 0.54, 0.032, ink_lin),
        (-30.0, 0.76, 0.021, ink_lin),
        (135.0, 0.82, 0.009, brass_lin),
    ]:
        ang = math.radians(ang_deg)
        hm = seg_mask(-math.cos(ang) * 0.12, -math.sin(ang) * 0.12, math.cos(ang) * length, math.sin(ang) * length, hw)
        d_lin = paint_mask(d_lin, hm, col)

    # Center pinion
    pin_m = np.clip((0.058 + aa - rr) / aa, 0.0, 1.0)
    d_lin = paint_mask(d_lin, pin_m, brass_lin)

    paths["watch_dial"] = os.path.join(TEX_DIR, "watch_dial.png")
    save_png(np.clip(linear_to_srgb(d_lin) * 255.0, 0, 255).astype(np.uint8), paths["watch_dial"])

    return paths


# ---------------------------------------------------------------------------
# Blender Materials (Explicit sRGB-to-Linear & Non-Color)
# ---------------------------------------------------------------------------
def load_image(path, colorspace):
    img = bpy.data.images.load(path, check_existing=True)
    img.colorspace_settings.name = colorspace
    img.pack()
    return img


def make_materials(tex_paths):
    mats = {}

    def make_pbr(name, color_path=None, rough_path=None, normal_path=None,
                 base_hex=None, roughness=0.8, metallic=0.0, normal_strength=0.75,
                 sheen=0.0, sheen_hex="#ffffff", uv_scale=(1.0, 1.0), box_project=False):
        mat = bpy.data.materials.new(name=name)
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if sheen > 0.0 and "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = sheen
            if "Sheen Tint" in bsdf.inputs:
                bsdf.inputs["Sheen Tint"].default_value = hex_to_linear_rgba(sheen_hex, 1.0)

        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (uv_scale[0], uv_scale[1], 1.0)
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])

        if color_path:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = load_image(color_path, "sRGB")
            if box_project:
                tex.projection = "FLAT"
            nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        elif base_hex:
            bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba(base_hex, 1.0)

        if rough_path:
            rtex = nt.nodes.new("ShaderNodeTexImage")
            rtex.image = load_image(rough_path, "Non-Color")
            nt.links.new(mp.outputs["Vector"], rtex.inputs["Vector"])
            nt.links.new(rtex.outputs["Color"], bsdf.inputs["Roughness"])

        if normal_path:
            ntex = nt.nodes.new("ShaderNodeTexImage")
            ntex.image = load_image(normal_path, "Non-Color")
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nmap.inputs["Strength"].default_value = normal_strength
            nt.links.new(mp.outputs["Vector"], ntex.inputs["Vector"])
            nt.links.new(ntex.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

        return mat

    mats["clay"] = make_pbr(
        "hand_clay",
        color_path=tex_paths["clay_color"],
        rough_path=tex_paths["clay_rough"],
        normal_path=tex_paths["clay_normal"],
        metallic=0.0,
        normal_strength=0.60,
        sheen=0.12,
        sheen_hex="#e6b89e",
        uv_scale=(2.2, 2.2),
    )
    mats["nail"] = make_pbr(
        "hand_nail",
        base_hex="#cfa08c",
        roughness=0.58,
        metallic=0.0,
        sheen=0.08,
        sheen_hex="#f2d6c6",
    )
    mats["denim"] = make_pbr(
        "hand_denim",
        color_path=tex_paths["denim_color"],
        rough_path=tex_paths["denim_rough"],
        normal_path=tex_paths["denim_normal"],
        metallic=0.0,
        normal_strength=0.72,
        sheen=0.18,
        sheen_hex="#8aa0c8",
        uv_scale=(1.0, 1.0),
    )
    mats["brass"] = make_pbr(
        "hand_brass",
        base_hex="#a6803d",
        roughness=0.36,
        metallic=0.84,
    )
    mats["watch_steel"] = make_pbr(
        "watch_case_metal",
        base_hex="#b5a68a",
        roughness=0.28,
        metallic=0.88,
    )
    mats["watch_leather"] = make_pbr(
        "watch_leather",
        color_path=tex_paths["leather_color"],
        normal_path=tex_paths["leather_normal"],
        roughness=0.62,
        metallic=0.0,
        normal_strength=0.65,
        uv_scale=(2.0, 1.0),
    )
    mats["watch_dial"] = make_pbr(
        "watch_dial",
        color_path=tex_paths["watch_dial"],
        roughness=0.22,
        metallic=0.05,
        uv_scale=(1.0, 1.0),
    )
    return mats


# ---------------------------------------------------------------------------
# Geometry Helpers
# ---------------------------------------------------------------------------
def add_capsule_bm(bm, p0, p1, r0, r1, segs=16, rings=6):
    """Add a tapered capsule between p0 and p1 into a BMesh."""
    p0 = np.asarray(p0, dtype=np.float64)
    p1 = np.asarray(p1, dtype=np.float64)
    axis = p1 - p0
    length = np.linalg.norm(axis)
    if length < 1e-6:
        return
    z_dir = axis / length
    ref = np.array([0.0, 0.0, 1.0]) if abs(z_dir[2]) < 0.9 else np.array([1.0, 0.0, 0.0])
    x_dir = unit(np.cross(ref, z_dir))
    y_dir = np.cross(z_dir, x_dir)

    # Sample longitudinal profile: bottom hemisphere + cylinder + top hemisphere
    slices = []
    # Bottom cap
    for k in range(4):
        ang = -math.pi * 0.5 + (k / 4.0) * math.pi * 0.5
        c = p0 + z_dir * (math.sin(ang) * r0)
        rad = max(1e-5, math.cos(ang) * r0)
        slices.append((c, rad))
    # Middle
    for k in range(rings + 1):
        u = k / float(rings)
        c = p0 + axis * u
        rad = r0 * (1.0 - u) + r1 * u
        slices.append((c, rad))
    # Top cap
    for k in range(1, 5):
        ang = (k / 4.0) * math.pi * 0.5
        c = p1 + z_dir * (math.sin(ang) * r1)
        rad = max(1e-5, math.cos(ang) * r1)
        slices.append((c, rad))

    ring_verts = []
    for c, rad in slices:
        rv = []
        for s in range(segs):
            th = (s / float(segs)) * 2.0 * math.pi
            pt = c + (x_dir * math.cos(th) + y_dir * math.sin(th)) * rad
            rv.append(bm.verts.new(Vector(pt)))
        ring_verts.append(rv)

    for i in range(len(ring_verts) - 1):
        rA, rB = ring_verts[i], ring_verts[i + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((rA[s], rA[sn], rB[sn], rB[s]))


def add_ellipsoid_bm(bm, center, radii, rot_euler=(0.0, 0.0, 0.0), u_segs=20, v_segs=14):
    """Add a smooth ellipsoid into BMesh."""
    R = Euler(rot_euler, "XYZ").to_matrix()
    c = Vector(center)
    rx, ry, rz = radii
    rings = []
    for iv in range(1, v_segs):
        phi = math.pi * (iv / float(v_segs))
        sp, cp = math.sin(phi), math.cos(phi)
        rv = []
        for iu in range(u_segs):
            th = 2.0 * math.pi * (iu / float(u_segs))
            local = Vector((rx * sp * math.cos(th), ry * sp * math.sin(th), rz * cp))
            rv.append(bm.verts.new(c + R @ local))
        rings.append(rv)
    top = bm.verts.new(c + R @ Vector((0.0, 0.0, rz)))
    bot = bm.verts.new(c + R @ Vector((0.0, 0.0, -rz)))

    for iu in range(u_segs):
        iun = (iu + 1) % u_segs
        bm.faces.new((top, rings[0][iu], rings[0][iun]))
        bm.faces.new((bot, rings[-1][iun], rings[-1][iu]))
    for iv in range(len(rings) - 1):
        rA, rB = rings[iv], rings[iv + 1]
        for iu in range(u_segs):
            iun = (iu + 1) % u_segs
            bm.faces.new((rA[iu], rB[iu], rB[iun], rA[iun]))


# ---------------------------------------------------------------------------
# Build Sculpted Clay Hand Mesh
# ---------------------------------------------------------------------------
def build_clay_hand_mesh(side, joints, level):
    t = 1.0 if side == "left" else -1.0
    bm = bmesh.new()

    # 1. Wrist & proximal forearm clay stub (extends inside cuff; kept flatter along Z so watch sits cleanly on top)
    forearm_back = -0.075 if side == "left" else -0.040
    add_capsule_bm(bm, [0.0, forearm_back, -0.002], [0.0, 0.018, -0.002], 0.0175, 0.0175, segs=22, rings=6)
    # Slightly oval wrist cross-section (wider along X, anatomically flatter along Z)
    add_ellipsoid_bm(bm, [0.0, -0.012, -0.002], (0.0305, 0.042, 0.0195), u_segs=22, v_segs=14)
    if side == "left":
        # Smooth exposed clay wrist under the watch at y_b = -0.035 (dorsal top at z=+0.0155, cleanly under watch dial)
        add_ellipsoid_bm(bm, [0.0, -0.042, -0.002], (0.0280, 0.036, 0.0175), u_segs=22, v_segs=14)

    # 2. Main sculpted palm body (slightly cupped, plump puppet proportions)
    # Center of palm around x = -0.004*t, y = 0.048, z = -0.004
    add_ellipsoid_bm(bm, [t * -0.004, 0.046, -0.004], (0.042, 0.048, 0.0175), u_segs=26, v_segs=16)
    # Upper palm / metacarpal arch near knuckles (slightly broader)
    add_ellipsoid_bm(bm, [t * -0.004, 0.078, -0.003], (0.042, 0.021, 0.0145), u_segs=24, v_segs=14)
    # Thenar eminence (meaty thumb pad on palmar side)
    add_ellipsoid_bm(bm, [t * 0.020, 0.034, -0.013], (0.020, 0.029, 0.0145),
                     rot_euler=(0.12, 0.0, -t * 0.32), u_segs=20, v_segs=14)
    # Hypothenar eminence (outer palm heel pad)
    add_ellipsoid_bm(bm, [t * -0.029, 0.038, -0.010], (0.0155, 0.033, 0.0135),
                     rot_euler=(0.05, 0.0, t * 0.10), u_segs=20, v_segs=14)
    # Palmar knuckle cushion pad just below fingers
    add_ellipsoid_bm(bm, [t * -0.004, 0.083, -0.008], (0.039, 0.013, 0.0110), u_segs=22, v_segs=12)

    # 3. Four fingers (metacarpal bridges + 3 smooth phalanx capsules + knuckle mounds + interdigital webs)
    for i, fname in enumerate(FINGER_NAMES):
        p_meta = joints[f"{fname}-metacarpal"]
        p_prox = joints[f"{fname}-phalanx-proximal"]
        p_mid = joints[f"{fname}-phalanx-intermediate"]
        p_dist = joints[f"{fname}-phalanx-distal"]
        p_tip = joints[f"{fname}-tip"]
        r0, r1, r2, r3 = FINGER_RADII[i]

        # Metacarpal bridge inside palm
        add_capsule_bm(bm, p_meta + np.array([0, 0, -0.002]), p_prox, r0 * 1.15, r0 * 1.02, segs=16, rings=3)
        # Dorsal knuckle mound at MCP
        add_ellipsoid_bm(bm, p_prox + np.array([0, -0.002, 0.0030]), (r0 * 1.00, r0 * 1.12, r0 * 0.90), u_segs=16, v_segs=10)
        # Proximal, intermediate, distal phalanges (smooth continuous taper without joint steps)
        add_capsule_bm(bm, p_prox, p_mid, r0, r1, segs=18, rings=5)
        add_capsule_bm(bm, p_mid, p_dist, r1, r2, segs=18, rings=4)
        add_capsule_bm(bm, p_dist, p_tip, r2, r3, segs=18, rings=4)
        # Very subtle PIP joint swell
        add_ellipsoid_bm(bm, p_mid, (r1 * 1.02, r1 * 0.95, r1 * 1.01), u_segs=14, v_segs=10)

        # Interdigital web cushion between adjacent fingers (recessed slightly below MCP so fingers stay crisp)
        if i < 3:
            p_next = joints[f"{FINGER_NAMES[i + 1]}-phalanx-proximal"]
            web_c = 0.5 * (p_prox + p_next) + np.array([0.0, -0.001, -0.0035])
            add_ellipsoid_bm(bm, web_c, (0.0075, 0.009, 0.0075), u_segs=14, v_segs=10)

    # 4. Thumb (metacarpal + proximal + distal + thumb web)
    th0 = joints["thumb-metacarpal"]
    th1 = joints["thumb-phalanx-proximal"]
    th2 = joints["thumb-phalanx-distal"]
    th3 = joints["thumb-tip"]
    tr0, tr1, tr2, tr3 = THUMB_RADII
    add_capsule_bm(bm, th0, th1, tr0, tr1, segs=18, rings=5)
    add_capsule_bm(bm, th1, th2, tr1 * 1.02, tr2, segs=18, rings=5)
    add_capsule_bm(bm, th2, th3, tr2 * 1.03, tr3, segs=18, rings=4)
    # Thumb-to-index fleshy web (purlicue)
    web_th = 0.5 * (th1 + joints["index-finger-phalanx-proximal"]) + np.array([t * -0.002, -0.010, -0.004])
    add_ellipsoid_bm(bm, web_th, (0.016, 0.018, 0.010), rot_euler=(0.0, 0.0, -t * 0.4), u_segs=16, v_segs=10)

    mesh = bpy.data.meshes.new(f"{side}_hand_clay_mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(f"{side}_hand_clay", mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    # Voxel remesh into one watertight organic clay sculpture
    remesh = obj.modifiers.new("VoxelRemesh", "REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = 0.00175 if level == "film" else 0.0022
    remesh.adaptivity = 0.0002 if level == "film" else 0.0005
    remesh.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=remesh.name)

    # Organic clay smooth pass
    sm = obj.modifiers.new("ClaySmooth", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 10 if level == "film" else 7
    bpy.ops.object.modifier_apply(modifier=sm.name)

    # Deterministic anatomical clay sculpt pass directly on vertices
    verts = obj.data.vertices
    n_v = len(verts)
    co = np.empty(n_v * 3, dtype=np.float64)
    verts.foreach_get("co", co)
    co = co.reshape((n_v, 3))
    no = np.empty(n_v * 3, dtype=np.float64)
    verts.foreach_get("normal", no)
    no = no.reshape((n_v, 3))

    # Fine hand-sculpted clay micro-irregularity (small relative to hand)
    clay_wobble = (value_noise_3d(co, 55.0, SEED + 301) - 0.5) * 0.00045
    clay_micro = (value_noise_3d(co, 190.0, SEED + 302) - 0.5) * 0.00018
    disp = clay_wobble + clay_micro

    # Palmar creases (on -Z palmar face of palm, y_b in [0.02..0.082])
    is_palm = (co[:, 2] < -0.006) & (co[:, 1] > 0.015) & (co[:, 1] < 0.088)
    # Life line curving around thenar pad
    life_d = np.sqrt(((co[:, 0] - t * 0.025) / 0.028) ** 2 + ((co[:, 1] - 0.032) / 0.036) ** 2) - 1.0
    life_crease = np.exp(-((life_d) / 0.08) ** 2) * (co[:, 0] * t > -0.008) & is_palm if False else (
        np.exp(-((life_d) / 0.085) ** 2) * np.where(is_palm & (co[:, 0] * t > -0.010), 1.0, 0.0)
    )
    # Heart/head crease across upper palm
    heart_y = 0.068 - 0.14 * (co[:, 0] * t)
    heart_crease = np.exp(-((co[:, 1] - heart_y) / 0.0032) ** 2) * np.where(is_palm & (np.abs(co[:, 0]) < 0.036), 1.0, 0.0)
    disp -= (life_crease * 0.00050 + heart_crease * 0.00045)

    # Subtle palmar flexion creases at PIP and DIP joints
    for i, fname in enumerate(FINGER_NAMES):
        for jkey in (f"{fname}-phalanx-intermediate", f"{fname}-phalanx-distal"):
            jp = joints[jkey]
            in_f = (np.abs(co[:, 0] - jp[0]) < 0.008) & (co[:, 2] < jp[2] - 0.002)
            crease = np.exp(-((co[:, 1] - jp[1]) / 0.0022) ** 2) * np.where(in_f, 1.0, 0.0)
            disp -= crease * 0.00028

    # Subtle dorsal tendon ridges from knuckles toward wrist
    is_dorsal = (co[:, 2] > 0.006) & (co[:, 1] > 0.015) & (co[:, 1] < 0.088)
    for i, fname in enumerate(FINGER_NAMES):
        kx = joints[f"{fname}-phalanx-proximal"][0]
        tx = kx * (0.55 + 0.45 * np.clip((co[:, 1] - 0.015) / 0.075, 0.0, 1.0))
        ridge = np.exp(-((co[:, 0] - tx) / 0.0035) ** 2) * np.where(is_dorsal, 1.0, 0.0)
        disp += ridge * 0.00045

    co += no * disp[:, None]
    verts.foreach_set("co", co.ravel())
    obj.data.update()

    # Decimate for rough tier so total rough budget stays ultra-light
    if level == "rough":
        dec = obj.modifiers.new("RoughDecimate", "DECIMATE")
        dec.ratio = 0.28
        bpy.ops.object.modifier_apply(modifier=dec.name)

    # Clean box/triplanar-like UV projection (Smart UV Project) for uniform texel density
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.015)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Smooth shading
    for p in obj.data.polygons:
        p.use_smooth = True

    obj.select_set(False)
    return obj


# ---------------------------------------------------------------------------
# Build Sculpted Fingernails (5 separate nail plates merged into one mesh)
# ---------------------------------------------------------------------------
def build_fingernails(side, joints, level):
    bm = bmesh.new()
    seg_u = 10 if level == "film" else 6
    seg_v = 8 if level == "film" else 5
    nail_bone_tags = []  # (vert_indices, bone_name)

    def add_nail(p_dist, p_tip, radius, bone_name, up_dir=np.array([0.0, 0.0, 1.0])):
        axis = unit(p_tip - p_dist)
        right = unit(np.cross(axis, up_dir))
        up = unit(np.cross(right, axis))
        length = np.linalg.norm(p_tip - p_dist)
        nail_len = length * 0.56
        nail_w = radius * 1.38
        thick = 0.00085
        start_c = p_dist + axis * (length * 0.36)

        grid_top = []
        grid_bot = []
        v_indices = []
        for iv in range(seg_v + 1):
            v = iv / float(seg_v)
            # Rounded nail tip contour
            w_scale = math.sin(min(1.0, v * 1.15) * math.pi * 0.85) * 0.92 + 0.12
            if v > 0.72:
                w_scale *= math.sqrt(max(0.02, 1.0 - ((v - 0.72) / 0.28) ** 2))
            row_t = []
            row_b = []
            for iu in range(seg_u + 1):
                u = (iu / float(seg_u)) * 2.0 - 1.0  # [-1..1]
                ang = u * 0.72 * w_scale
                # Slight dome along finger surface
                r_surf = radius * (0.97 - 0.14 * max(0.0, v - 0.65))
                pt_base = start_c + axis * (v * nail_len) + right * (math.sin(ang) * nail_w * 0.72) + up * (math.cos(ang) * r_surf - 0.0004)
                vt = bm.verts.new(Vector(pt_base + up * thick))
                vb = bm.verts.new(Vector(pt_base - up * (thick * 0.3)))
                row_t.append(vt)
                row_b.append(vb)
            grid_top.append(row_t)
            grid_bot.append(row_b)

        for iv in range(seg_v):
            for iu in range(seg_u):
                bm.faces.new((grid_top[iv][iu], grid_top[iv][iu + 1], grid_top[iv + 1][iu + 1], grid_top[iv + 1][iu]))
                bm.faces.new((grid_bot[iv][iu], grid_bot[iv + 1][iu], grid_bot[iv + 1][iu + 1], grid_bot[iv][iu + 1]))
        # Stitch outer border
        for iu in range(seg_u):
            bm.faces.new((grid_top[0][iu], grid_bot[0][iu], grid_bot[0][iu + 1], grid_top[0][iu + 1]))
            bm.faces.new((grid_top[-1][iu + 1], grid_bot[-1][iu + 1], grid_bot[-1][iu], grid_top[-1][iu]))
        for iv in range(seg_v):
            bm.faces.new((grid_top[iv + 1][0], grid_bot[iv + 1][0], grid_bot[iv][0], grid_top[iv][0]))
            bm.faces.new((grid_top[iv][-1], grid_bot[iv][-1], grid_bot[iv + 1][-1], grid_top[iv + 1][-1]))

        bm.verts.index_update()
        bm.verts.ensure_lookup_table()
        for row in grid_top + grid_bot:
            for vtx in row:
                v_indices.append(vtx.index)
        nail_bone_tags.append((bone_name, v_indices))

    for i, fname in enumerate(FINGER_NAMES):
        add_nail(joints[f"{fname}-phalanx-distal"], joints[f"{fname}-tip"], FINGER_RADII[i][2], f"{fname}-phalanx-distal")
    # Thumb nail faces slightly dorsal-outward
    t = 1.0 if side == "left" else -1.0
    th_up = unit([t * 0.42, -0.18, 0.89])
    add_nail(joints["thumb-phalanx-distal"], joints["thumb-tip"], THUMB_RADII[2], "thumb-phalanx-distal", up_dir=th_up)

    mesh = bpy.data.meshes.new(f"{side}_hand_nails_mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(f"{side}_hand_nails", mesh)
    bpy.context.collection.objects.link(obj)
    for p in obj.data.polygons:
        p.use_smooth = True

    # Assign rigid 1.0 weights to each distal phalanx bone
    for bname, idxs in nail_bone_tags:
        vg = obj.vertex_groups.get(bname) or obj.vertex_groups.new(name=bname)
        vg.add(idxs, 1.0, "REPLACE")

    return obj


# ---------------------------------------------------------------------------
# Build Denim Cuff, Forearm Sleeve & Antique Brass Button
# ---------------------------------------------------------------------------
def build_denim_cuff(side, level):
    t = 1.0 if side == "left" else -1.0
    # Left cuff sits just behind wristwatch (y_b = -0.056); right cuff starts right at wrist crease (y_b = -0.014)
    y_start = -0.056 if side == "left" else -0.014
    cuff_len = 0.044
    sleeve_end = -0.285

    segs_u = 44 if level == "film" else 24
    rings_cuff = 10 if level == "film" else 5
    rings_sleeve = 26 if level == "film" else 12

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Profile points: (y_b, rx, rz, v_uv, is_cuff_outer)
    # 1. Inner lip tucked inside cuff opening (12mm deep) for real cloth thickness
    profile = [
        (y_start - 0.014, 0.0270, 0.0195, 0.002, False),
        (y_start - 0.002, 0.0295, 0.0220, 0.005, False),
        (y_start + 0.001, 0.0338, 0.0258, 0.009, True),
    ]
    # 2. Folded cuff band (thick denim wraparound)
    for k in range(rings_cuff + 1):
        u = k / float(rings_cuff)
        y = y_start - u * cuff_len
        # Slight barrel profile on cuff band
        bulge = math.sin(u * math.pi) * 0.0014
        rx = 0.0355 + u * 0.0018 + bulge
        rz = 0.0272 + u * 0.0016 + bulge
        v_uv = 0.010 + u * 0.165
        profile.append((y, rx, rz, v_uv, True))
    # 3. Step-down seam where cuff joins main sleeve
    y_seam = y_start - cuff_len
    profile.append((y_seam - 0.002, 0.0350, 0.0268, 0.180, False))
    # 4. Main forearm sleeve with natural denim folds
    for k in range(1, rings_sleeve + 1):
        u = k / float(rings_sleeve)
        y = y_seam - 0.002 - u * (abs(sleeve_end) - abs(y_seam))
        # Forearm widens gently toward elbow
        rx = 0.0355 + 0.0145 * (u ** 0.85)
        rz = 0.0275 + 0.0135 * (u ** 0.85)
        v_uv = 0.185 + u * 0.815
        profile.append((y, rx, rz, v_uv, False))

    ring_verts = []
    # U=0.50 corresponds to outer (ulnar) wrist side: x = -t * rx
    # So theta = pi -> (-1, 0) when t=+1 (left), or theta = 0 -> (+1, 0) when t=-1 (right)
    for idx_r, (y, rx, rz, v_uv, is_cuff) in enumerate(profile):
        rv = []
        for s in range(segs_u + 1):
            u_frac = s / float(segs_u)
            # Map u=0.5 to outer wrist (x = -t * rx, z = 0)
            th = (u_frac - 0.5) * 2.0 * math.pi + (math.pi if t > 0 else 0.0)
            cx = math.cos(th)
            cz = math.sin(th)

            # Subtle organic cloth folds along forearm sleeve
            fold = 0.0
            if v_uv > 0.18:
                sl_t = (v_uv - 0.18) / 0.82
                fold += math.sin(th * 3.0 + sl_t * 7.5 + 0.6) * 0.0022 * sl_t
                fold += math.sin(th * 5.0 - sl_t * 11.0 + 1.4) * 0.0013 * sl_t
                fold += math.cos(sl_t * 16.0 + th * 2.0) * 0.0014 * math.sin(sl_t * math.pi)
            elif is_cuff:
                # Raised placket overlap tab around u = 0.50 (outer wrist)
                du = abs(u_frac - 0.50)
                if du < 0.07:
                    fold += math.cos((du / 0.07) * math.pi * 0.5) * 0.0020

            x = cx * (rx + fold)
            z = cz * (rz + fold) - 0.002
            rv.append((bm.verts.new(Vector((x, y, z))), u_frac, v_uv))
        ring_verts.append(rv)

    for i in range(len(ring_verts) - 1):
        rA, rB = ring_verts[i], ring_verts[i + 1]
        for s in range(segs_u):
            v0, u0, va = rA[s]
            v1, u1, _ = rA[s + 1]
            v2, u2, vb = rB[s + 1]
            v3, u3, _ = rB[s]
            f = bm.faces.new((v0, v1, v2, v3))
            uvs = [(u0, va), (u1, va), (u2, vb), (u3, vb)]
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    # Cap back end of forearm sleeve cleanly (far off-camera)
    back_ring = [v for v, _, _ in ring_verts[-1][:-1]]
    bm.faces.new(list(reversed(back_ring)))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(f"{side}_denim_cuff_mesh")
    bm.to_mesh(mesh)
    bm.free()

    cuff_obj = bpy.data.objects.new(f"{side}_denim_cuff", mesh)
    bpy.context.collection.objects.link(cuff_obj)
    for p in cuff_obj.data.polygons:
        p.use_smooth = True

    # 100% weight to wrist bone
    vg = cuff_obj.vertex_groups.new(name="wrist")
    vg.add(list(range(len(cuff_obj.data.vertices))), 1.0, "REPLACE")

    # Antique Brass Tack Button on outer wrist cuff placket (matching H3 & H4)
    bm_btn = bmesh.new()
    btn_r = 0.0058  # 11.6mm diameter
    btn_h = 0.0028
    btn_segs = 20 if level == "film" else 12
    # Button centered at outer wrist (x = -t * 0.0382, y = y_start - 0.022, z = -0.002)
    bmesh.ops.create_cone(
        bm_btn,
        cap_ends=True,
        cap_tris=False,
        segments=btn_segs,
        radius1=btn_r,
        radius2=btn_r * 0.92,
        depth=btn_h,
    )
    # Slight domed cap on top of button
    add_ellipsoid_bm(bm_btn, (0.0, 0.0, btn_h * 0.45), (btn_r * 0.82, btn_r * 0.82, 0.0012), u_segs=btn_segs, v_segs=8)
    # Orient button normal along outer wrist (-t, 0, 0)
    rot_y = -math.pi * 0.5 if t > 0 else math.pi * 0.5
    M_btn = Matrix.Translation(Vector((-t * 0.0385, y_start - 0.022, -0.002))) @ Euler((0.0, rot_y, 0.0), "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(bm_btn, matrix=M_btn, verts=bm_btn.verts)
    bmesh.ops.recalc_face_normals(bm_btn, faces=bm_btn.faces)

    btn_mesh = bpy.data.meshes.new(f"{side}_cuff_button_mesh")
    bm_btn.to_mesh(btn_mesh)
    bm_btn.free()
    btn_obj = bpy.data.objects.new(f"{side}_cuff_button", btn_mesh)
    bpy.context.collection.objects.link(btn_obj)
    for p in btn_obj.data.polygons:
        p.use_smooth = True
    vg_b = btn_obj.vertex_groups.new(name="wrist")
    vg_b.add(list(range(len(btn_obj.data.vertices))), 1.0, "REPLACE")

    return cuff_obj, btn_obj


# ---------------------------------------------------------------------------
# Build 1980s Wristwatch on Left Wrist (centered at DRAWN.watchAtM)
# ---------------------------------------------------------------------------
def build_wristwatch(level):
    """
    Build the 1980s wristwatch on the left wrist:
    - Centered at Three.js (0, 0.018, 0.035) -> Blender (0, -0.035, 0.018)
    - Top of watch crystal/bezel at Blender z = +0.022 (matches handsTuning.watchButton)
    - Returns (strap_obj, case_obj, dial_obj) all 100% weighted to `wrist`.
    """
    wc = t2b(WATCH_AT_T)  # (0.0, -0.035, 0.018)
    segs = 32 if level == "film" else 18

    # 1. Leather Strap wrapping cleanly around clay wrist at y_b = -0.035
    bm_s = bmesh.new()
    uv_s = bm_s.loops.layers.uv.new("UVMap")
    strap_w = 0.0185
    strap_t = 0.0032
    rx_in, rz_in = 0.0278, 0.0196
    rx_out, rz_out = rx_in + strap_t, rz_in + strap_t
    z_off = -0.002
    s_segs = 36 if level == "film" else 20

    # Cross-section loop around the wrist (4 corners of strap thickness)
    rings = []
    for k in range(s_segs + 1):
        u = k / float(s_segs)
        th = u * 2.0 * math.pi
        ct, st = math.cos(th), math.sin(th)
        pts = [
            Vector((ct * rx_in, wc[1] - strap_w * 0.5, st * rz_in + z_off)),
            Vector((ct * rx_out, wc[1] - strap_w * 0.5, st * rz_out + z_off)),
            Vector((ct * rx_out, wc[1] + strap_w * 0.5, st * rz_out + z_off)),
            Vector((ct * rx_in, wc[1] + strap_w * 0.5, st * rz_in + z_off)),
        ]
        rings.append(([bm_s.verts.new(p) for p in pts], u))

    for k in range(s_segs):
        rA, uA = rings[k]
        rB, uB = rings[k + 1]
        for j in range(4):
            jn = (j + 1) % 4
            f = bm_s.faces.new((rA[j], rA[jn], rB[jn], rB[j]))
            v0, v1 = j * 0.25, (j + 1) * 0.25
            for loop, uv in zip(f.loops, [(uA, v0), (uA, v1), (uB, v1), (uB, v0)]):
                loop[uv_s].uv = uv
    bmesh.ops.recalc_face_normals(bm_s, faces=bm_s.faces)
    strap_mesh = bpy.data.meshes.new("left_watch_strap_mesh")
    bm_s.to_mesh(strap_mesh)
    bm_s.free()
    strap_obj = bpy.data.objects.new("left_watch_strap", strap_mesh)
    bpy.context.collection.objects.link(strap_obj)
    for p in strap_obj.data.polygons:
        p.use_smooth = True
    vg = strap_obj.vertex_groups.new(name="wrist")
    vg.add(list(range(len(strap_obj.data.vertices))), 1.0, "REPLACE")

    # 2. Watch Case, Bezel, Lugs, Crown, and Buckle
    bm_c = bmesh.new()
    case_r = 0.0175  # 35mm case diameter
    case_h = 0.0076  # 7.6mm thick -> bottom ~0.0144, top ~0.0220
    # Main cylindrical case body
    bmesh.ops.create_cone(
        bm_c,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=case_r * 0.96,
        radius2=case_r,
        depth=case_h,
        matrix=Matrix.Translation(Vector((wc[0], wc[1], wc[2]))),
    )
    # Raised bezel ring around dial
    bezel_z = wc[2] + case_h * 0.5
    bez_r_out = case_r * 0.99
    bez_r_in = case_r * 0.84
    bez_h = 0.0014
    bez_rings = []
    for k in range(segs):
        th = (k / float(segs)) * 2.0 * math.pi
        ct, st = math.cos(th), math.sin(th)
        bez_rings.append([
            bm_c.verts.new(Vector((wc[0] + ct * bez_r_out, wc[1] + st * bez_r_out, bezel_z - 0.0005))),
            bm_c.verts.new(Vector((wc[0] + ct * bez_r_out, wc[1] + st * bez_r_out, bezel_z + bez_h * 0.7))),
            bm_c.verts.new(Vector((wc[0] + ct * bez_r_in, wc[1] + st * bez_r_in, bezel_z + bez_h))),
            bm_c.verts.new(Vector((wc[0] + ct * bez_r_in, wc[1] + st * bez_r_in, bezel_z - 0.0005))),
        ])
    for k in range(segs):
        rA = bez_rings[k]
        rB = bez_rings[(k + 1) % segs]
        for j in range(4):
            jn = (j + 1) % 4
            bm_c.faces.new((rA[j], rB[j], rB[jn], rA[jn]))

    # 4 watch lugs connecting case to leather strap along +/-X
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            M_lug = Matrix.Translation(Vector((wc[0] + sx * (case_r + 0.0022), wc[1] + sy * 0.0095, wc[2] - 0.0012)))
            M_lug = M_lug @ Matrix.Diagonal((0.0065, 0.0032, 0.0046, 1.0))
            bmesh.ops.create_cube(bm_c, size=1.0, matrix=M_lug)

    # Crown on the +Y (finger-side) edge of the watch case
    M_crown = Matrix.Translation(Vector((wc[0], wc[1] + case_r + 0.0020, wc[2]))) @ Euler((math.pi * 0.5, 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    bmesh.ops.create_cone(bm_c, cap_ends=True, cap_tris=False, segments=14, radius1=0.0026, radius2=0.0026, depth=0.0034, matrix=M_crown)

    # Small brass/steel buckle on underside of wrist (-Z)
    M_buck = Matrix.Translation(Vector((wc[0], wc[1], z_off - rz_out - 0.0012))) @ Matrix.Diagonal((0.012, strap_w + 0.004, 0.0032, 1.0))
    bmesh.ops.create_cube(bm_c, size=1.0, matrix=M_buck)

    bmesh.ops.recalc_face_normals(bm_c, faces=bm_c.faces)
    case_mesh = bpy.data.meshes.new("left_watch_case_mesh")
    bm_c.to_mesh(case_mesh)
    bm_c.free()
    case_obj = bpy.data.objects.new("left_watch_case", case_mesh)
    bpy.context.collection.objects.link(case_obj)
    for p in case_obj.data.polygons:
        p.use_smooth = True
    vg_c = case_obj.vertex_groups.new(name="wrist")
    vg_c.add(list(range(len(case_obj.data.vertices))), 1.0, "REPLACE")

    # 3. Watch Dial Disc (circular UV mapped cleanly to watch_dial.png, facing +Z dorsal)
    bm_d = bmesh.new()
    uv_d = bm_d.loops.layers.uv.new("UVMap")
    dial_r = case_r * 0.86
    dial_z = bezel_z + 0.0003
    v_center = bm_d.verts.new(Vector((wc[0], wc[1], dial_z + 0.0004)))
    ring_d = []
    for k in range(segs):
        th = (k / float(segs)) * 2.0 * math.pi
        ct, st = math.cos(th), math.sin(th)
        ring_d.append((bm_d.verts.new(Vector((wc[0] + ct * dial_r, wc[1] + st * dial_r, dial_z))), ct, st))
    for k in range(segs):
        v1, c1, s1 = ring_d[k]
        v2, c2, s2 = ring_d[(k + 1) % segs]
        f = bm_d.faces.new((v_center, v1, v2))
        # Orient 12 o'clock toward -X (wrist up when held to read, matching src/ui/help.ts!)
        # In UV: u along +Y (toward fingers = watch right), v along -X (watch up)
        uv_pts = [
            (0.5, 0.5),
            (0.5 + s1 * 0.48, 0.5 - c1 * 0.48),
            (0.5 + s2 * 0.48, 0.5 - c2 * 0.48),
        ]
        for loop, uv in zip(f.loops, uv_pts):
            loop[uv_d].uv = uv
    bmesh.ops.recalc_face_normals(bm_d, faces=bm_d.faces)
    dial_mesh = bpy.data.meshes.new("left_watch_dial_mesh")
    bm_d.to_mesh(dial_mesh)
    bm_d.free()
    dial_obj = bpy.data.objects.new("left_watch_dial", dial_mesh)
    bpy.context.collection.objects.link(dial_obj)
    for p in dial_obj.data.polygons:
        p.use_smooth = True
    vg_d = dial_obj.vertex_groups.new(name="wrist")
    vg_d.add(list(range(len(dial_obj.data.vertices))), 1.0, "REPLACE")

    return strap_obj, case_obj, dial_obj


# ---------------------------------------------------------------------------
# Build 25-Joint Armature Matching src/hands/skeleton.ts
# ---------------------------------------------------------------------------
def build_armature(side, joints):
    arm_data = bpy.data.armatures.new(f"{side}_hand_armature")
    arm_obj = bpy.data.objects.new(f"{side}_hand_rig", arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    def add_bone(name, head, tail, parent_name=None, roll_ref=None):
        b = eb.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        if parent_name:
            b.parent = eb[parent_name]
            b.use_connect = False
        if roll_ref is not None:
            b.align_roll(Vector(roll_ref))
        return b

    # Root wrist bone (tail along +Y toward palm center; roll aligned to +Z dorsal)
    add_bone("wrist", joints["wrist"], [0.0, 0.030, 0.0], None, roll_ref=(0.0, 0.0, 1.0))

    # Thumb chain
    t = 1.0 if side == "left" else -1.0
    th_up = unit([t * 0.42, -0.18, 0.89])
    th0, th1, th2, th3 = (
        joints["thumb-metacarpal"],
        joints["thumb-phalanx-proximal"],
        joints["thumb-phalanx-distal"],
        joints["thumb-tip"],
    )
    th_dir = unit(th3 - th2)
    add_bone("thumb-metacarpal", th0, th1, "wrist", roll_ref=th_up)
    add_bone("thumb-phalanx-proximal", th1, th2, "thumb-metacarpal", roll_ref=th_up)
    add_bone("thumb-phalanx-distal", th2, th3, "thumb-phalanx-proximal", roll_ref=th_up)
    add_bone("thumb-tip", th3, th3 + th_dir * 0.012, "thumb-phalanx-distal", roll_ref=th_up)

    # Four finger chains (roll_ref = +Z dorsal so local +X is exact flexion hinge!)
    for fname in FINGER_NAMES:
        p0 = joints[f"{fname}-metacarpal"]
        p1 = joints[f"{fname}-phalanx-proximal"]
        p2 = joints[f"{fname}-phalanx-intermediate"]
        p3 = joints[f"{fname}-phalanx-distal"]
        p4 = joints[f"{fname}-tip"]
        add_bone(f"{fname}-metacarpal", p0, p1, "wrist", roll_ref=(0.0, 0.0, 1.0))
        add_bone(f"{fname}-phalanx-proximal", p1, p2, f"{fname}-metacarpal", roll_ref=(0.0, 0.0, 1.0))
        add_bone(f"{fname}-phalanx-intermediate", p2, p3, f"{fname}-phalanx-proximal", roll_ref=(0.0, 0.0, 1.0))
        add_bone(f"{fname}-phalanx-distal", p3, p4, f"{fname}-phalanx-intermediate", roll_ref=(0.0, 0.0, 1.0))
        add_bone(f"{fname}-tip", p4, p4 + np.array([0.0, 0.012, 0.0]), f"{fname}-phalanx-distal", roll_ref=(0.0, 0.0, 1.0))

    bpy.ops.object.mode_set(mode="OBJECT")
    arm_obj.select_set(False)
    return arm_obj


# ---------------------------------------------------------------------------
# Smooth Voronoi-Separated Skin Weights (Zero Cross-Finger Bleeding)
# ---------------------------------------------------------------------------
def seg_closest(pts, a, b):
    ab = b - a
    l2 = float(np.dot(ab, ab))
    if l2 < 1e-12:
        return np.zeros(len(pts)), np.linalg.norm(pts - a, axis=1)
    u = np.clip(np.sum((pts - a) * ab, axis=1) / l2, 0.0, 1.0)
    proj = a + u[:, None] * ab
    return u, np.linalg.norm(pts - proj, axis=1)


def assign_clay_weights(clay_obj, side, joints):
    t = 1.0 if side == "left" else -1.0
    verts = clay_obj.data.vertices
    n_v = len(verts)
    co = np.empty(n_v * 3, dtype=np.float64)
    verts.foreach_get("co", co)
    co = co.reshape((n_v, 3))

    # Build vertex groups for all 25 bones
    vgs = {}
    for bname in joints.keys():
        vgs[bname] = clay_obj.vertex_groups.new(name=bname)

    # Precompute finger chains
    f_chains = []
    for i, fname in enumerate(FINGER_NAMES):
        f_chains.append((
            fname,
            joints[f"{fname}-metacarpal"],
            joints[f"{fname}-phalanx-proximal"],
            joints[f"{fname}-phalanx-intermediate"],
            joints[f"{fname}-phalanx-distal"],
            joints[f"{fname}-tip"],
        ))
    th0 = joints["thumb-metacarpal"]
    th1 = joints["thumb-phalanx-proximal"]
    th2 = joints["thumb-phalanx-distal"]
    th3 = joints["thumb-tip"]

    # Compute distance of every vertex to each of the 4 finger chains (prox->tip) and thumb chain (th0->th3)
    digit_dists = np.full((n_v, 5), 1e9, dtype=np.float64)
    # Thumb distance (index 0)
    _, d_t0 = seg_closest(co, th0, th1)
    _, d_t1 = seg_closest(co, th1, th2)
    _, d_t2 = seg_closest(co, th2, th3)
    digit_dists[:, 0] = np.minimum(d_t0, np.minimum(d_t1, d_t2))

    # Four fingers distances (indices 1..4)
    for fi, (_, _, p1, p2, p3, p4) in enumerate(f_chains):
        _, d1 = seg_closest(co, p1, p2)
        _, d2 = seg_closest(co, p2, p3)
        _, d3 = seg_closest(co, p3, p4)
        digit_dists[:, fi + 1] = np.minimum(d1, np.minimum(d2, d3))

    nearest_digit = np.argmin(digit_dists, axis=1)

    def smoothstep(e0, e1, x):
        s = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
        return s * s * (3.0 - 2.0 * s)

    # Assign smooth weights per vertex
    for vi in range(n_v):
        p = co[vi]
        y = p[1]
        d_idx = int(nearest_digit[vi])

        # Wrist / proximal palm region
        if y < 0.012:
            vgs["wrist"].add([vi], 1.0, "REPLACE")
            continue

        # Thumb region: vertices closer to thumb chain and on thumb side
        if d_idx == 0 and (digit_dists[vi, 0] < 0.026) and (p[0] * t > 0.010):
            # Project along thumb axis th0 -> th3
            ax = unit(th3 - th0)
            s = float(np.dot(p - th0, ax))
            l0 = float(np.linalg.norm(th1 - th0))
            l1 = l0 + float(np.linalg.norm(th2 - th1))
            l2 = l1 + float(np.linalg.norm(th3 - th2))

            w_wrist = 1.0 - smoothstep(-0.008, 0.016, s)
            w_tmeta = (1.0 - w_wrist) * (1.0 - smoothstep(l0 - 0.008, l0 + 0.008, s))
            w_tprox = smoothstep(l0 - 0.008, l0 + 0.008, s) * (1.0 - smoothstep(l1 - 0.007, l1 + 0.007, s))
            w_tdist = smoothstep(l1 - 0.007, l1 + 0.007, s)
            weights = [("wrist", w_wrist), ("thumb-metacarpal", w_tmeta), ("thumb-phalanx-proximal", w_tprox), ("thumb-phalanx-distal", w_tdist)]
        elif y > 0.078 and d_idx >= 1:
            # Finger region (strictly partitioned to nearest finger -> zero cross-finger bleeding!)
            fname, p0, p1, p2, p3, p4 = f_chains[d_idx - 1]
            y_mcp = p1[1]
            y_pip = p2[1]
            y_dip = p3[1]
            w_wrist = 1.0 - smoothstep(y_mcp - 0.012, y_mcp + 0.008, y)
            w_prox = smoothstep(y_mcp - 0.012, y_mcp + 0.008, y) * (1.0 - smoothstep(y_pip - 0.007, y_pip + 0.007, y))
            w_mid = smoothstep(y_pip - 0.007, y_pip + 0.007, y) * (1.0 - smoothstep(y_dip - 0.006, y_dip + 0.006, y))
            w_dist = smoothstep(y_dip - 0.006, y_dip + 0.006, y)
            weights = [
                ("wrist", w_wrist),
                (f"{fname}-phalanx-proximal", w_prox),
                (f"{fname}-phalanx-intermediate", w_mid),
                (f"{fname}-phalanx-distal", w_dist),
            ]
        else:
            # Mid-palm: rigid wrist with gentle blend near thumb base if close
            if p[0] * t > 0.018 and digit_dists[vi, 0] < 0.022:
                wt = 0.35 * (1.0 - smoothstep(0.012, 0.022, digit_dists[vi, 0]))
                weights = [("wrist", 1.0 - wt), ("thumb-metacarpal", wt)]
            else:
                weights = [("wrist", 1.0)]

        total = sum(w for _, w in weights if w > 1e-4)
        if total <= 1e-6:
            vgs["wrist"].add([vi], 1.0, "REPLACE")
        else:
            for bname, w in weights:
                if w > 1e-4:
                    vgs[bname].add([vi], w / total, "REPLACE")


# ---------------------------------------------------------------------------
# Assemble & Export One Hand GLB
# ---------------------------------------------------------------------------
def build_and_export_hand(side, level, tex_paths):
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)

    mats = make_materials(tex_paths)
    joints = joint_positions_blender(side)
    arm_obj = build_armature(side, joints)

    clay_obj = build_clay_hand_mesh(side, joints, level)
    clay_obj.data.materials.append(mats["clay"])
    assign_clay_weights(clay_obj, side, joints)

    nails_obj = build_fingernails(side, joints, level)
    nails_obj.data.materials.append(mats["nail"])

    cuff_obj, btn_obj = build_denim_cuff(side, level)
    cuff_obj.data.materials.append(mats["denim"])
    btn_obj.data.materials.append(mats["brass"])

    mesh_objs = [clay_obj, nails_obj, cuff_obj, btn_obj]
    if side == "left":
        strap_obj, case_obj, dial_obj = build_wristwatch(level)
        strap_obj.data.materials.append(mats["watch_leather"])
        case_obj.data.materials.append(mats["watch_steel"])
        dial_obj.data.materials.append(mats["watch_dial"])
        mesh_objs.extend([strap_obj, case_obj, dial_obj])

    # Parent all meshes to the armature with Armature modifier
    for obj in mesh_objs:
        obj.parent = arm_obj
        mod = obj.modifiers.new("Armature", "ARMATURE")
        mod.object = arm_obj

    # Measure tris & mesh stats
    depsgraph = bpy.context.evaluated_depsgraph_get()
    total_tris = 0
    per_mesh = {}
    for obj in mesh_objs:
        ev = obj.evaluated_get(depsgraph)
        m = ev.to_mesh()
        m.calc_loop_triangles()
        tris = len(m.loop_triangles)
        total_tris += tris
        per_mesh[obj.name] = {"verts": len(m.vertices), "tris": tris}
        ev.to_mesh_clear()

    out_glb = os.path.join(OUT_DIR, f"{side}-hand.{level}.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format="GLB",
        export_yup=True,
        export_skins=True,
        export_all_influences=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_texcoords=True,
        export_normals=True,
        export_animations=False,
    )
    size_bytes = os.path.getsize(out_glb)
    elapsed = time.time() - t0
    rec = {
        "side": side,
        "level": level,
        "file": os.path.relpath(out_glb, ROOT),
        "bytes": size_bytes,
        "kb": round(size_bytes / 1024.0, 1),
        "totalTris": total_tris,
        "meshCount": len(mesh_objs),
        "boneCount": len(arm_obj.data.bones),
        "perMesh": per_mesh,
        "seconds": round(elapsed, 2),
        "blender": bpy.app.version_string,
    }
    print(f"[hands] {side}.{level}: {total_tris} tris, {len(mesh_objs)} meshes, {len(arm_obj.data.bones)} bones, {rec['kb']} KB ({elapsed:.1f}s)")
    return rec


def main():
    tex_paths = generate_textures(LEVEL)
    sides = ["left", "right"] if SIDE_OPT == "both" else [SIDE_OPT]
    records = []
    for side in sides:
        records.append(build_and_export_hand(side, LEVEL, tex_paths))
    rec_path = os.path.join(OUT_DIR, f"build.{LEVEL}.json")
    with open(rec_path, "w") as f:
        json.dump({"level": LEVEL, "seed": SEED, "hands": records}, f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()

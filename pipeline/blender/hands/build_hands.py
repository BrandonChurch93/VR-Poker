#!/usr/bin/env python3
"""
Deterministic Blender 5.3.0 builder for VR Poker Phase 4 `hands` unit (Pass 2):
sculpted stop-motion clay player hands (left & right), recessed fingernails,
sculpted indigo denim cuffs with overlapping placket, frayed edge, fine double
copper stitching, brass tack buttons, and 1980s wristwatch seated at the left
cuff edge — rigged to the exact 25-joint WebXR skeleton in `src/hands/skeleton.ts`.

Usage:
  .tools/blender/blender --background --factory-startup --python pipeline/blender/hands/build_hands.py -- \
      --level=film --side=both --out=public/models/hands
  --clayFrom=public/models/hands  finds where the clay lies over the thumb's nail plate against the hand files that
      stand in that folder (the intake's clay) and not against the clay just built; see add_nail.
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
# The share of the film clay's triangles the rough clay keeps (--roughRatio=...). 0.06 is 7,204 triangles a hand
# (it was 0.38, 45,634, until the rough tier's share was ruled: both hands with their cuffs, the main pass and the
# lamp's shadow pass counted, in 6 draws and 30,000 triangles; B373, B390).
# The trial in pipeline/look/bench/hands_pass27/counts/ reads the counts at the player's own eye distance.
ROUGH_CLAY_RATIO = float(OPT.get("roughRatio", 0.06))
# THE ROUGH TIER'S ONE-DRAW HAND (--roughOne=0 builds the parts apart, as the film tier has them).
# The clay, the cuff, the nails, the button and the watch's strap and case are one mesh with one material, its
# pictures laid side by side on one sheet (ROUGH_SHEET); the watch's face stays a mesh of its own. A second, coarser
# mesh (the clay at ROUGH_SHADOW_RATIO and the cuff) is what the lamp's shadow pass draws in place of the first
# (src/hands/clay-pose.ts puts the two in one geometry). Each vertex says which part it is in `_PART`.
ROUGH_ONE = LEVEL == "rough" and str(OPT.get("roughOne", "1")) != "0"
ROUGH_SHADOW_RATIO = float(OPT.get("shadowRatio", 0.025))
PART_NUMBER = {"clay": 0, "cuff": 1, "nails": 2, "button": 3, "strap": 4, "case": 5}
# The sheet: its size, the room kept round every picture (filled with the picture going on, so a blurred read near
# an edge never takes its neighbour), and where each picture lies: x, y, width, height in pixels, y up from the
# bottom, the room included. Every number is a multiple of 16 (the small sheet of shine is one pixel to 16).
ROUGH_SHEET = (1280, 768)
ROUGH_SHEET_PAD = 16
ROUGH_SHEET_AT = {
    "clay": (0, 0, 720, 720),
    "cuff": (720, 0, 544, 544),
    "strap": (720, 544, 384, 192),
    "nails": (1104, 544, 128, 128),
    "button": (1104, 672, 64, 64),
    "case": (1168, 672, 64, 64),
}
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
OUT_DIR = os.path.abspath(os.path.join(ROOT, OPT.get("out", "public/models/hands")))
TEX_DIR = os.path.abspath(os.path.join(ROOT, "out/work/hands_pass6/textures", LEVEL))
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TEX_DIR, exist_ok=True)

SHOWCASE = json.load(open(os.path.join(ROOT, "config/showcase.json")))
LOOK = json.load(open(os.path.join(ROOT, "config/look.json")))
SEED = int(SHOWCASE.get("seed", 1987))


# ---------------------------------------------------------------------------
# Explicit sRGB <-> Linear conversion (IEC 61966-2-1) — clean M129 path
# ---------------------------------------------------------------------------
def srgb_to_linear(c):
    c = np.asarray(c, dtype=np.float64)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def linear_to_srgb(c):
    c = np.clip(np.asarray(c, dtype=np.float64), 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * (c ** (1.0 / 2.4)) - 0.055)


# The skin's grade on the page as src/world/lights.ts states it (PLAYER_HAND_SKIN_GRADE), for the nail's picture alone,
# and the share of that graded light the plate keeps (NAIL_BARS.md: through the grade alone the plate stood 1.50 to
# 1.54 times the skin on the page where the approved pictures have 1.17 to 1.41).
NAIL_SKIN_GRADE = {"desat": 0.18, "scale": (0.62, 0.63, 0.68)}
NAIL_PLATE_LIGHT = 0.77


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
# Exact HAND constants from src/hands/skeleton.ts (0.00 mm tip error contract)
# ---------------------------------------------------------------------------
HAND = {
    "knuckleX": [0.034, 0.009, -0.016, -0.0385],
    "knuckleZ": -0.072,
    "metacarpalZ": -0.024,
    "bones": [
        [0.028, 0.018, 0.016],   # index
        [0.034, 0.021, 0.018],   # middle
        [0.028, 0.018, 0.0155],  # ring (H3 drop ~11.6 mm)
        [0.019, 0.012, 0.0095],  # pinky (H3 drop ~33.7 mm, visible ~39.5 mm)
    ],
    "thumbBase": [0.026, -0.012, -0.014],
    "thumbStraight": [0.60, -0.18, -0.78],
    "thumbClose": [-0.78, -0.62, -0.05],
    "thumbBones": [0.030, 0.024, 0.0255],
    "tipRadius": 0.0095,
    "knuckleRadius": 0.0115,
    "wristRadius": 0.026,
}

# Watch seated at the left cuff's edge (kit/02 line 133 & kit/03 line 117):
# In Blender coords: y_b = -0.0125 (12.5 mm up the arm from the wrist), z_b = +0.0185 dorsal.
# The strap is 17.5 mm wide, so it runs from y_b = -0.02125 to -0.00375: behind the cuff's rim (y_b = -0.0005 to
# +0.0014 round the palm and the two sides), where at y_b = -0.002 it stood 5.4 to 7.3 mm out past the rim as a dark
# band between the hand and the cuff (ruling B417, 2b). On the back of the wrist the cuff's lip arches back over the
# watch (WATCH_LIP_BACK_M) as far as it did, so the same share of the case shows there.
WATCH_CENTER_B = np.array([0.0, -0.0125, 0.0185], dtype=np.float64)
# The hem's edge over the sleeve in the cloth's colour sheet (ruling B2522, 4: "along the seam a rope of even beads
# with a dark gap line under it that the copy does not have"). tests/hands.cuff-hem-edge.test.ts holds what they give.
HEM_RIM_EVEN = 0.20      # the pale rim on the hem's edge: the same along the whole seam
HEM_SHADE_V = 0.1968     # the darkest line of the shade under the hem, the sheet's v: at the foot of the hem's step, on
                         # the sleeve's first strip under it (v 0.196 to 0.204), not on the step's face (v 0.192 to 0.196)
HEM_SHADE_W_UP = 0.0012  # how fast it dies toward the face (a half width, v)
HEM_SHADE_W = 0.0045     # and down the sleeve: a cast shade, darkest in the corner, gone 3 mm down
HEM_SHADE_MIX = 0.90     # how far the cloth goes over to the shade's one colour at the middle
HEM_SHADE_OF = 0.60      # that colour, as a share of the warp's
# How far the left cuff's lip arches back at the middle of the back of the wrist, metres (11 mm with the watch at
# y_b = -0.002; 10.5 mm more with the watch 10.5 mm further up the arm).
WATCH_LIP_BACK_M = 0.0215
# The left cuff's lining, least half width and half depth, metres: it stands clear of the strap (37.5 by 24.5 mm on
# the palm's side) and of its buckle (26.5 mm), which the narrower lining of the right cuff would cut through.
LEFT_LINING_CLEAR_M = (0.0392, 0.0272)

FINGER_NAMES = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"]

# Stop-motion round H3 clay finger radii (base/MCP, PIP, DIP, tip) in metres.
# Sized to match H3's 21.8 / 22.7 / 22.1 / 19.8 mm widths while preserving >= 2.2 mm gaps
# so 0.95/1.10 mm voxel remesh NEVER fuses adjacent fingers (0 cross-finger triangles).
FINGER_RX = [
    (0.0108, 0.0115, 0.0110, 0.0098),  # index  (~22 mm)
    (0.0110, 0.0118, 0.0113, 0.0101),  # middle (~23 mm)
    (0.0102, 0.0109, 0.0107, 0.0099),  # ring   (~21.8 mm, matches H3 ring_w_over_vislen!)
    (0.0084, 0.0096, 0.0095, 0.0086),  # pinky  (~19.1 mm mid, slim MCP base prevents ring-pinky bridge!)
]
FINGER_RZ = [
    (0.0110, 0.0116, 0.0111, 0.0099),  # index  (round stop-motion clay cylinder)
    (0.0112, 0.0119, 0.0114, 0.0102),  # middle
    (0.0105, 0.0111, 0.0107, 0.0100),  # ring
    (0.0088, 0.0098, 0.0096, 0.0088),  # pinky
]
# Gentle natural H3 rest-pose mesh fan (0 at MCP -> slight spread toward tip; bones stay 0.00 mm!)
FINGER_FAN_X = [0.0024, 0.0007, -0.0008, -0.0026]

# H3 clay wedge thumb radii (~31 mm halfway C->T, allowing clean deep thumb crotch ~30.5 mm below M-F web)
THUMB_RX = (0.0148, 0.0132, 0.0110, 0.0096)
THUMB_RZ = (0.0142, 0.0128, 0.0106, 0.0093)


def joint_positions_blender(side):
    """Return dict of all 25 joint head positions in Blender coords at rest."""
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


FLOATS_PER_RIB_STEP = 3   # floats along a rib in the length of one rib's spacing (a whole number times twill_v wraps)


def _hash32(a, b, salt):
    """One 32-bit hash of two whole-number fields (lowbias32): the same bits on any machine."""
    h = (a.astype(np.uint32) * np.uint32(73856093)) ^ (b.astype(np.uint32) * np.uint32(19349663)) ^ np.uint32(salt)
    h ^= h >> np.uint32(16)
    h *= np.uint32(0x7FEB352D)
    h ^= h >> np.uint32(15)
    h *= np.uint32(0x846CA68B)
    h ^= h >> np.uint32(16)
    return h


def float_paleness(uu, vv, twill_u, twill_v, spread):
    """The paleness of each of the weft's floats, drawn from `spread` so that neighbours do not share it.

    A noise field gave each stretch of a rib its paleness; neighbouring stretches agreed, and from the seat the
    floats stood in dark and pale clumps 5 to 15 px across that read as stains or a print (ruling B2366, 3 and 4;
    MEASURED on stills by parts, Dec 7, 2026: with the floats' paleness level the forearm's mottle fell from 0.094
    and 0.081 to 0.052 and 0.050 and its dark spots from 5 and 6 to 2 and 1). Here a rib is cut into floats a third
    of a rib's spacing long, and every three floats in a row along it take the lower, the middle and the upper third
    of `spread` once each, in an order drawn by lot; the cuts of one rib do not meet its neighbour's. So no stretch
    of three floats is paler or darker than another, and the values are the ones the noise had: the sheet's mean
    and its broad light and dark stand where they stood.

    A rib is a helix round the arm: the rib that leaves the sheet at u = 1 comes back at u = 0, `twill_u` ribs on
    and `twill_v` spacings back along itself, and the floats are numbered so that they meet there.
    """
    rib = np.floor(uu * twill_u + vv * twill_v).astype(np.int64)
    turn = np.floor_divide(rib, int(twill_u))
    helix = rib - turn * int(twill_u)
    start = (_hash32(helix, helix * 0, 0x51ED) % np.uint32(3000)).astype(np.float64) / 1000.0
    along = (vv * twill_u - uu * twill_v) * FLOATS_PER_RIB_STEP + int(twill_v) * FLOATS_PER_RIB_STEP * turn + start
    float_at = np.floor(along).astype(np.int64)
    three = np.floor_divide(float_at, 3)
    orders = np.array([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]])
    third = orders[(_hash32(helix, three, 0xA511) % np.uint32(6)).astype(np.int64), float_at - 3 * three]
    within = (_hash32(helix, float_at, 0xF10A) >> np.uint32(8)).astype(np.float64) / float(1 << 24)
    ranked = np.sort(spread.ravel())
    return ranked[np.minimum(((third + within) / 3.0 * ranked.size).astype(np.int64), ranked.size - 1)]


def tileable_noise_uv(res, cells_u, cells_v, seed):
    """tileable_noise_2d with its own count of cells each way: `cells_u` across the sheet, `cells_v` up it."""
    rng = np.random.default_rng(seed)
    grid = rng.random((cells_v, cells_u), dtype=np.float64)
    uu, vv = np.meshgrid(np.linspace(0.0, cells_u, res, endpoint=False), np.linspace(0.0, cells_v, res, endpoint=False))
    i0 = np.floor(uu).astype(np.int64) % cells_u
    j0 = np.floor(vv).astype(np.int64) % cells_v
    i1 = (i0 + 1) % cells_u
    j1 = (j0 + 1) % cells_v
    fu = uu - np.floor(uu)
    fv = vv - np.floor(vv)
    su = fu * fu * (3.0 - 2.0 * fu)
    sv = fv * fv * (3.0 - 2.0 * fv)
    return (grid[j0, i0] * (1.0 - su) + grid[j0, i1] * su) * (1.0 - sv) + (grid[j1, i0] * (1.0 - su) + grid[j1, i1] * su) * sv


def height_to_normal_png(height, strength, out_path):
    """Convert 2D height field [0..1] to tangent-space normal map PNG (Non-Color). The maths and the sign of its green
    are normal_picture.py's, beside this file (tests/hands.normal-sign.test.ts holds the sign)."""
    if HERE not in sys.path:
        sys.path.insert(0, HERE)
    from normal_picture import normal_rgb
    save_png(normal_rgb(height, strength), out_path)


# ---------------------------------------------------------------------------
# Procedural PBR Textures (computed in linear light, explicit sRGB conversion)
# ---------------------------------------------------------------------------
# The sleeve's broad light and dark: how far a patch moves the weft's floats' paleness and the pale thread's width.
BROAD_FLOATS = 0.16
BROAD_FLOATS_LESS = 0.03
BROAD_THREAD = 0.035
# The sleeve's strip of the cloth's picture, taken twice (ruling B4473, 2). The forearm takes the strip from the hem
# (v 0.206) to its far end (v 1) at the elbow's ring, 28.5 cm from the wrist. The piece past that ring ran the strip
# back down again, so the picture stood mirrored there and the twill's lines turned the other way: where the two ways
# met a border of chevrons crossed the sleeve (MEASURED Dec 8, 2026 on the built files: on film 16 of the 29 spans
# from the 19 cm ring up had v going against the forearm's sense, on rough 1 of 7). Now the far piece starts the strip
# again at FAR_STRIP_FROM, a whole number of the twill's ribs above the picture's foot so that the lines carry across
# the ring, and runs it the forearm's way to v 1 at the sleeve's end. The ring is one ring of points; its faces below
# and above carry different picture places, so the built file holds its points twice.
# Two rows of a picture that far apart do not match: on the built sheets the rows at v 1 stood +5.9 of 255 over the
# rows above FAR_STRIP_FROM on film (rms 8.8 round the arm) and +5.5 (rms 8.7) on rough, beside 2.9 and 2.7 between
# the strip's own rows (pipeline/look/bench/hands_tools/hand_pins.py --rows). So the picture's slow fields (the wear,
# the worn patches, the broad light and dark with its fade above the hem) come round: over the last STRIP_ROUND_V of v
# under the ring each goes over into its own rows one strip's length below, and at v 1 it is the row at FAR_STRIP_FROM.
# Below v 1 - STRIP_ROUND_V every field is as it was. tests/hands.sleeve-map.test.ts holds the rings' v.
TWILL_RIBS_V = 134.0
FAR_STRIP_FROM = 28.0 / TWILL_RIBS_V
STRIP_ROUND_V = 0.10
# The worn patches' field comes round over half of that. MEASURED on the film's picture by
# tests/hands.denim-weave.test.ts' measure: brought round over 0.10 that field by itself lifts the sheet's fine part
# from 0.3786 to 0.3801, past the row's bar of 0.38 (the rows under the ring lose a patch, and a patch fades the
# threads); over 0.05, with the other fields over 0.10, the sheet reads 0.3791 and the seam's step +1.1 (rms 2.6) on
# film, +1.2 (rms 2.7) on rough.
PATCH_ROUND_V = 0.05


def come_round(field, over=STRIP_ROUND_V):
    """A slow field of the cloth's picture (row 0 is v = 1), brought round so that v 1 carries the row at FAR_STRIP_FROM."""
    res = field.shape[0]
    rows = np.arange(res, dtype=np.float64)
    v = 1.0 - rows / float(res)
    w = np.clip((v - (1.0 - over)) / over, 0.0, 1.0)
    w = w * w * (3.0 - 2.0 * w)
    at = rows + (1.0 - FAR_STRIP_FROM) * res          # the row one strip's length below
    j0 = np.floor(at).astype(np.int64)
    f = (at - j0)[:, None]
    below = field[j0 % res] * (1.0 - f) + field[(j0 + 1) % res] * f
    out = field.copy()
    on = w > 0.0
    out[on] = field[on] * (1.0 - w[on, None]) + below[on] * w[on, None]
    return out
# The pale thread across one rib of the twill, by level: where in the rib's phase it starts, how much of the phase its
# edge takes to come up, and how far it goes toward the weft's colour. The film's page draws each pixel from 16
# samples, which average a thread about 4 px across: from the seat with the lens at 0 the film sheet read 0.311
# (left sleeve) and 0.252 (right) where the approved pictures read 0.330 to 0.378 and the rough sheet, one sample,
# 0.39 to 0.41. So the film's thread is narrower, harder at its edge and paler: the sheet's own fine weave goes from
# 0.346 to 0.377 (the bar is 0.33 to 0.38), its mean light stays within 0.6 of where it stood, and the harder edge
# makes the PNG 57 kB smaller. The rough sheet kept (0.56, 0.14, 0.66) until its weave was read at two places a texel
# (WEAVE_SUB, below): the mean of two places took its fine weave from 0.346 to 0.310 (bar 0.33 to 0.38), so its thread
# is narrower, harder at its edge and paler as well: 0.347, the mean light within 0.2 of where it stood.
PALE_THREAD = {"film": (0.64, 0.10, 0.80), "rough": (0.66, 0.10, 0.90)}
# The cuff's button: its colour, roughness and metal (the film tier's material hand_brass and the rough sheet's two
# patches hold the same three). Ruling B2505 (6): "ours a dome 33 px, yellower, with a bright spot, against the copy's
# flat disc". MEASURED Dec 7, 2026 with pipeline/look/bench/hands_tools/button_measure.py on a /tmp copy of H5: the
# button 149, 101, 70, red over green 1.48, green over blue 1.44, 0.08 of its px lighter than 1.25 of its median luma.
# It was #a6803d, roughness 0.36, metal 0.84, and read from the seat 165 to 168, 98 to 101, 29 to 31 (red over green
# 1.66 to 1.68, green over blue 3.26 to 3.38), 0.24 to 0.27 of its px lighter than 1.25 of the median: a polished
# yellow metal that takes its colour from the lamp. Two trials from the seat: #966442, 0.60, 0.30 read 204, 116, 61;
# #765c4e, 0.50, 0.45 read 158 to 164, 97 to 103, 64 to 70 (1.59 to 1.63, 1.46 to 1.52). The seat's light is warm:
# the sheet's own red over green is 1.20 where the seat reads 1.45. #6e5c4e, 0.50, 0.45 read 167 to 171, 115 to 119,
# 78 to 81 (1.44 to 1.46, 1.46 to 1.47), luma 124 to 127 against H5's 109: so the same two ratios, darker.
# #605044 reads 148 to 151, 100 to 102, 67 to 69 (1.48 and 1.48 to 1.50), luma 108 to 110, no px lighter than 1.25
# of the median.
# tests/hands.cuff-button.test.ts holds the three.
BUTTON_COLOUR = "#605044"
BUTTON_ROUGH = 0.50
BUTTON_METAL = 0.45
# The stitch thread's colour on the sheet (ruling B2366: "the thread's colour"). MEASURED on a /tmp copy of H5 with
# pipeline/look/bench/hands_tools/thread_colour.py: the twins' thread 134, 97, 94 (right cuff) and 133, 95, 94 (left):
# red over green 1.38 to 1.40, green over blue 1.01 to 1.03, its luma 1.41 to 1.62 of the cloth's beside it. A pale
# salmon. The sheet held #9e5218 on both tiers, which from the seat read 166, 83, 50 on rough (1.99, 1.66; 1.32 of the
# cloth's luma) and 158, 94, 77 on film (1.68, 1.22; 1.12 of the cloth's): a deep orange, on film hardly paler than
# the cloth. With the colours below the seat reads 140, 100 to 101, 94 to 96 on rough (1.39, 1.05 to 1.06; 1.42 to
# 1.43 of the cloth's) and 176 to 180, 127 to 131, 121 to 124 on film (1.37 to 1.39, 1.05 to 1.06; 1.41 to 1.43).
# The tiers differ because the same sheet colour does not come out the same from the seat on both: on film a row's px
# hold more of the light's sheen and less of the thread (the first trial, #85655c on rough and #ad7b71 on film, read
# 1.45 and 1.18 on rough, 1.38 and 1.08 on film). tests/hands.cuff-stitch.test.ts holds the thread's colour.
# TRIAL (ruling B5332 2, the rough alone): at frame 400 the thread stood 1.71 to 1.73 of the cloth's luma on rough
# (1.76 to 1.90 on film) against the copies' 1.37 to 1.61; #97716f to #836260 on the rough sheet, which read 1.43
# and 1.39 from the seat; then, once, #ad7b79 to #8d6462 on the film sheet, which read 1.45 and 1.34 (the right
# under 1.37, and its red over green 1.43, green over blue 0.98, hue 358 outside the copies' too); then ONE more
# (ruling B5378 2), #916a63: the lightness by a straight line through those two film reads, the hue by the ratios read.
THREAD_COLOUR = {"film": "#916a63", "rough": "#836260"}
# The room past the sleeve's far row on the rough sheet (far_room_pictures) holds the picture's first rows going on,
# and the wrist's stitch row is among them: there the thread stays as it stood, so that room is as it was.
ROOM_THREAD_COLOUR = {"rough": "#7f656b"}
# Where in a texel the weave is read (shares of a texel from its place). The rough tier's tile is 512 texels across:
# with 120 ribs round the arm and 134 along it a rib takes about 4 texels each way, the fourth overtone of the rib's
# shape falls at (0.94, 1.05) of a turn a texel and, read at one place a texel, comes back as bands 13 texels apart
# (MEASURED, Dec 7, 2026: the rough sheet's mottle in tests/hands.denim-weave.test.ts went from 0.024 to 0.042, bar
# 0.027). Two places a texel, half a texel apart round the arm, take that overtone to a tenth: the mottle reads
# 0.026 with the thread as it now is, 0.022 with the thread as it was. (Four places took the fine weave to 0.277,
# under its bar of 0.33, and no thread in reach brought it back.) The film's sheet, twice as fine, keeps one place.
WEAVE_SUB = {"film": ((0.0, 0.0),), "rough": ((-0.25, 0.0), (0.25, 0.0))}

# The cuff's weave is turned a quarter against the sleeve's (ruling B5038: the quarter is the kind). On H3, H4 and H5
# the cuff is cut across the cloth, so its ribs run the other way from the body's. On the cuff's rows of the picture
# (under CUFF_WEAVE_UNDER_V: the band, the hem and the hem's step, down to the foot of the step) the weave is read at
# a place that gives CUFF_RIBS_ROUND ribs round the arm, running the other way, and CUFF_RIBS_ALONG along it, in
# place of the body's 120 and TWILL_RIBS_V. Both are whole numbers: the ribs meet where the picture comes round.
# MEASURED on the four standing files (tests/hands.cuff-weave-turn.test.ts, by the cloth's own metres per u and per
# v on the cuff's rows and on the sleeve's): the cuff's ribs stand 85.1 to 89.7 degrees off the sleeve's. The row
# holds the counts on the pictures and the angle on the files.
CUFF_RIBS_ROUND = 125.0
CUFF_RIBS_ALONG = 128.0
CUFF_WEAVE_UNDER_V = 0.196


# The room past the sleeve's far row on the rough sheet is made from the pictures as they stand with this off
# (far_room_pictures): there the weave runs on as the sleeve's.
CUFF_WEAVE_TURNED = True


def cuff_weave_place(us, vs, vv):
    """Where the weave is read for the texels at (us, vs): where they lie on the sleeve, turned on the cuff's rows."""
    if not CUFF_WEAVE_TURNED:
        return us, vs
    cuff = vv < CUFF_WEAVE_UNDER_V
    return np.where(cuff, -us * (CUFF_RIBS_ROUND / 120.0), us), np.where(cuff, vs * (CUFF_RIBS_ALONG / TWILL_RIBS_V), vs)


def generate_textures(level):
    res = 1024 if level == "film" else 512
    dial_res = 512 if level == "film" else 256
    paths = {}

    # 1. Sculpted Matte Clay PBR maps (kit/03 line 73: subtle fine stipple + sparse
    #    hand-sculpted tool marks, NEVER uniform grainy noise laid evenly over everything).
    #    Tuned for Join 37 main light rig + G3 working grade [1.13, 0.93, 0.93]
    #    so lit clay matches H3/H5 warm peach-clay tone without dark terracotta shift.
    clay_a = hex_to_linear_rgb("#d8ac9b")
    clay_b = hex_to_linear_rgb("#ae7867")
    yy, xx = np.mgrid[0:res, 0:res] / float(res)

    # Broad, low-frequency organic clay warmth (no grainy speckle!)
    broad_n = tileable_noise_2d(res, 5, SEED + 11)
    fine_stipple = tileable_noise_2d(res, 220, SEED + 44)  # very fine pore-scale matte stipple

    # Sparse localized hand-sculpted tool marks & gentle shallow spatula strokes
    rng = np.random.default_rng(SEED + 55)
    tool_h = np.zeros((res, res), dtype=np.float64)
    # 22 sparse, tiny shallow thumb/clay dents (puppet scale)
    for _ in range(22):
        cx, cy = rng.random(), rng.random()
        rx = rng.uniform(0.012, 0.028)
        ry = rng.uniform(0.008, 0.018)
        ang = rng.uniform(0.0, math.pi)
        dx = xx - cx
        dx = dx - np.round(dx)
        dy = yy - cy
        dy = dy - np.round(dy)
        ca, sa = math.cos(ang), math.sin(ang)
        u_rot = (dx * ca + dy * sa) / rx
        v_rot = (-dx * sa + dy * ca) / ry
        d2 = u_rot * u_rot + v_rot * v_rot
        tool_h -= np.exp(-d2 * 2.8) * rng.uniform(0.06, 0.13)

    # 18 subtle directional sculpting-wire / wooden-tool drag strokes
    for _ in range(18):
        cx, cy = rng.random(), rng.random()
        slen = rng.uniform(0.025, 0.060)
        swid = rng.uniform(0.003, 0.006)
        ang = rng.uniform(0.0, math.pi)
        dx = xx - cx
        dx = dx - np.round(dx)
        dy = yy - cy
        dy = dy - np.round(dy)
        ca, sa = math.cos(ang), math.sin(ang)
        u_rot = (dx * ca + dy * sa) / slen
        v_rot = (-dx * sa + dy * ca) / swid
        stroke = np.exp(-u_rot * u_rot * 3.0) * np.exp(-v_rot * v_rot * 4.0)
        tool_h -= stroke * rng.uniform(0.04, 0.09)

    # Height field for subtle normal map: dominated by smooth clay with sparse tool marks + micro stipple
    h_clay = np.clip(0.50 + 0.14 * (broad_n - 0.5) + 0.12 * (fine_stipple - 0.5) + tool_h, 0.0, 1.0)

    # Clean, low-contrast matte clay albedo preserving exact Pass 1 mean (~0.43 mix)
    t_albedo = np.clip(0.43 + 0.10 * (broad_n - 0.5) - 0.22 * tool_h, 0.30, 0.56)[..., None]
    clay_lin = clay_a[None, None, :] * (1.0 - t_albedo) + clay_b[None, None, :] * t_albedo
    clay_srgb = np.clip(linear_to_srgb(clay_lin) * 255.0, 0, 255).astype(np.uint8)
    paths["clay_color"] = os.path.join(TEX_DIR, "clay_color.png")
    save_png(clay_srgb, paths["clay_color"])

    # Dead-matte stop-motion clay roughness [0.92, 0.965] (kit/03 l.73: zero plastic shine!)
    clay_rough = np.clip(0.945 + 0.020 * (0.5 - broad_n) - 0.06 * tool_h, 0.92, 0.965)
    paths["clay_rough"] = os.path.join(TEX_DIR, "clay_rough.png")
    save_png((clay_rough * 255.0).astype(np.uint8), paths["clay_rough"])

    paths["clay_normal"] = os.path.join(TEX_DIR, "clay_normal.png")
    height_to_normal_png(h_clay, strength=0.95, out_path=paths["clay_normal"])

    # 1b. Sculpted Clay Fingernail texture (warm clay-toned nail slightly lighter than skin with
    #     clear warm cuticle groove so thumbnails & finger nails read cleanly on O-hand, cards, rest, seat)
    n_res = 256 if level == "film" else 128
    nyy, nxx = np.mgrid[0:n_res, 0:n_res] / float(n_res)
    # UV: v=0 at cuticle base, v=1 at nail tip; u=0..1 across width
    v_n = 1.0 - nyy
    u_n = nxx
    # The page grades the skin's meshes and not the nails' (src/world/lights.ts, PLAYER_HAND_SKIN_GRADE: a mix of
    # 0.18 toward grey, then times 0.62, 0.63, 0.68), so a nail drawn from its own colours stood 2.00 to 2.04 times
    # the skin beside it on the page. The nail's three colours are passed through that grade here and then keep
    # NAIL_PLATE_LIGHT of it. If the light's grade changes, these numbers follow it.
    def nail_graded(h):
        c = np.asarray(hex_to_linear_rgb(h), dtype=np.float64)
        y = float(c @ np.array([0.2126, 0.7152, 0.0722]))
        return (c * (1.0 - NAIL_SKIN_GRADE["desat"]) + y * NAIL_SKIN_GRADE["desat"]) * np.asarray(NAIL_SKIN_GRADE["scale"]) * NAIL_PLATE_LIGHT
    nail_mid = nail_graded("#dfb8a8")   # warm sculpted clay nail (gently lighter than clay skin)
    nail_cut = nail_graded("#a67160")   # clear warm cuticle recess
    nail_tip = nail_graded("#ead0c3")   # subtle warm pale nail tip edge
    # Cuticle darkening at v < 0.22 and side edges (u near 0 or 1)
    edge_d = np.exp(-((u_n - 0.5) / 0.46) ** 6)
    cut_mask = np.clip((0.22 - v_n) / 0.22, 0.0, 1.0) ** 1.5
    side_ao = 1.0 - edge_d
    tip_mask = np.clip((v_n - 0.72) / 0.28, 0.0, 1.0) * 0.55
    nail_lin = nail_mid[None, None, :] * (1.0 - tip_mask[..., None]) + nail_tip[None, None, :] * tip_mask[..., None]
    ao_mix = np.clip(0.62 * cut_mask + 0.34 * side_ao, 0.0, 0.75)[..., None]
    nail_lin = nail_lin * (1.0 - ao_mix) + nail_cut[None, None, :] * ao_mix
    # The pressed line round the nail (the approved H4 and H5 have a dark line round the nail's root and its two
    # sides, a tenth to a seventh of the nail's width wide, and the tip open): the cuticle's hue at NAIL_LINE_LIGHT of
    # the light of the plate's own colour before any grade (#dfb8a8), NAIL_LINE_WIDTH of the plate's width along each
    # side and the root, the side lines fading out between NAIL_LINE_FADE's two shares of the length.
    NAIL_LINE_LIGHT, NAIL_LINE_WIDTH, NAIL_LINE_SOFT, NAIL_LINE_FADE = 0.26, 0.12, 0.03, (0.45, 0.65)
    lum = np.array([0.2126, 0.7152, 0.0722])
    line_hue = hex_to_linear_rgb("#a67160")
    line_col = line_hue * (NAIL_LINE_LIGHT * float(hex_to_linear_rgb("#dfb8a8") @ lum) / float(line_hue @ lum))
    def _step(a, b, x):
        t = np.clip((x - a) / (b - a), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)
    side_line = 1.0 - _step(NAIL_LINE_WIDTH - NAIL_LINE_SOFT, NAIL_LINE_WIDTH, np.minimum(u_n, 1.0 - u_n))
    root_line = 1.0 - _step(NAIL_LINE_WIDTH - NAIL_LINE_SOFT, NAIL_LINE_WIDTH, v_n)
    line_mask = np.maximum(side_line * (1.0 - _step(NAIL_LINE_FADE[0], NAIL_LINE_FADE[1], v_n)), root_line)[..., None]
    nail_lin = nail_lin * (1.0 - line_mask) + line_col[None, None, :] * line_mask
    paths["nail_color"] = os.path.join(TEX_DIR, "nail_color.png")
    save_png(np.clip(linear_to_srgb(nail_lin) * 255.0, 0, 255).astype(np.uint8), paths["nail_color"])

    # 2. Mid-Blue Denim Cuff & Sleeve PBR maps (H3/H4/H5: crisp diagonal 3x1 twill weave
    #    readable on BOTH film and rough, frayed pale cotton edge wear, TWO THIN rows of
    #    thin orange-brown thread — NEVER wide pink bands!)
    #    The weave's strength (ruling B2060, 7): on H3, H4 and H5 the sleeve's fine part reads 0.330 to 0.378 of its
    #    smooth part (pipeline/look/bench/hands_tools/weave_measure.py); these sheets read 0.149 with the even ribs of
    #    #203e68 and #88a5c8. The warp is darker and the weft paler, the weft lies in floats of its own paleness, and
    #    the smooth part's median stays where it stood (86.6), so the sleeve is no lighter for it.
    #    tests/hands.denim-weave.test.ts holds both numbers.
    denim_warp = hex_to_linear_rgb("#0d284d")   # dark indigo warp
    denim_weft = hex_to_linear_rgb("#a4ccff")   # pale cotton weft
    denim_fade = hex_to_linear_rgb("#31629b")   # worn indigo
    fray_col   = hex_to_linear_rgb("#9fb5cf")   # subtle pale frayed cotton edge

    u_grid = np.linspace(0.0, 1.0, res, endpoint=False)
    v_grid = np.linspace(1.0, 0.0, res, endpoint=False)  # row 0 = v=1, bottom = v=0 (wrist edge)
    uu, vv = np.meshgrid(u_grid, v_grid)

    # Crisp 45-degree diagonal 3x1 twill weave sized to stay sharp in BOTH 1024px film & 512px rough
    twill_u = 120.0
    twill_v = TWILL_RIBS_V
    # The weave is read at WEAVE_SUB places in each texel and the mean kept (one place on film, four on rough).
    subs = WEAVE_SUB["film" if level == "film" else "rough"]
    warp_slub = come_round(tileable_noise_2d(res, 64, SEED + 104))
    weave_h = np.zeros((res, res), dtype=np.float64)
    for du, dv in subs:
        us, vs = uu + du / res, vv + dv / res
        us, vs = cuff_weave_place(us, vs, vv)
        phase = (us * twill_u + vs * twill_v) % 1.0
        # Crisp anti-aliased twill rib profile (fine authentic vintage blue denim, crisp on film & rough)
        twill_rib = np.clip((phase - 0.50) / 0.14, 0.0, 1.0) * np.clip((0.96 - phase) / 0.10, 0.0, 1.0)
        thread_u = 0.5 + 0.5 * np.sin(us * twill_u * 2.0 * math.pi)
        thread_v = 0.5 + 0.5 * np.sin(vs * twill_v * 2.0 * math.pi)
        weave_h += (0.65 * twill_rib + 0.20 * thread_u + 0.15 * thread_v) / len(subs)

    dn1 = come_round(tileable_noise_2d(res, 8, SEED + 101))
    dn2 = come_round(tileable_noise_2d(res, 28, SEED + 102))
    fray_n = tileable_noise_2d(res, 96, SEED + 103)
    wear = np.clip(0.32 * dn1 + 0.20 * dn2 + 0.12 * warp_slub, 0.0, 1.0)

    # Base woven denim color: crisp indigo warp + pale cotton twill flecks
    # The weft shows in floats: each stretch of a rib has its own paleness, none of it quite dark (the floor of 0.20).
    # The colour's rib starts later in the phase than the height's (0.56 against 0.50): a narrower, paler thread.
    # The height, the normal and the roughness keep the rib they had.
    # Each float's paleness is its own (float_paleness, above); the noise only says how the values are spread.
    float_spread = tileable_noise_2d(res, 200, SEED + 105)
    # (three steps of paleness, not a ramp: the sheet's PNG is 1.10 MB with them and 1.29 MB without, and the left
    # film file must stay under 10 MB)
    # The sleeve's broad light and dark (ruling B2256, 5): on H3, H4 and H5 the sleeve's coarse part (weave_measure.py:
    # the luma between a blur of 0.03 of the sleeve's width and one four times as wide) reads 0.064 to 0.087 of its
    # smooth part; from the eyes at rest these sheets read 0.027 to 0.055. `broad` is a field of soft patches about a
    # tenth of the sheet across and twice as long up the arm, above the cuff's band only. Where it stands high more of
    # the weft's floats are pale and the pale thread is wider; where it stands low, fewer and narrower. No colour is
    # multiplied: a float keeps one of its three steps and the thread's width moves by whole steps of the weave's own
    # phase (1/256 of a rib), so the sheet's PNG stays the size it was (the left film file has 25 kB to spare under
    # 10 MB; the same patches multiplied into the colour cost 465 kB). tests/hands.denim-weave.test.ts holds the number.
    broad = 0.7 * tileable_noise_uv(res, 18, 10, SEED + 107) + 0.3 * tileable_noise_uv(res, 9, 5, SEED + 108)
    broad = (broad - broad.mean()) / broad.std()
    above_band = np.clip((vv - 0.20) / 0.06, 0.0, 1.0)
    # (the patches with their fade above the hem come round under the elbow's ring: come_round, above)
    broad = come_round(broad * (above_band * above_band * (3.0 - 2.0 * above_band)))
    # (BROAD_FLOATS_LESS keeps the sheet's mean where it stood: the three steps do not take the patches evenly)
    rib_wider = np.round(BROAD_THREAD * broad * 256.0) / 256.0
    thread_from, thread_edge, thread_pale = PALE_THREAD["film" if level == "film" else "rough"]
    pale_thread = np.zeros((res, res), dtype=np.float64)
    for du, dv in subs:
        us, vs = uu + du / res, vv + dv / res
        us, vs = cuff_weave_place(us, vs, vv)
        phase = (us * twill_u + vs * twill_v) % 1.0
        fleck_n = float_paleness(us, vs, twill_u, twill_v, float_spread)
        fleck = 0.20 + 0.80 * np.round(np.clip((fleck_n + BROAD_FLOATS * broad - BROAD_FLOATS_LESS - 0.20) / 0.50, 0.0, 1.0) * 2.0) / 2.0
        rib_colour = np.clip((phase - thread_from + rib_wider) / thread_edge, 0.0, 1.0) * np.clip((0.98 - phase) / 0.10, 0.0, 1.0)
        pale_thread += rib_colour * fleck / len(subs)
    weft_mix = np.clip(0.02 + thread_pale * pale_thread + 0.07 * wear, 0.0, 0.90)[..., None]
    denim_lin = denim_warp[None, None, :] * (1.0 - weft_mix) + denim_weft[None, None, :] * weft_mix

    # Natural indigo fading along sleeve creases & cuff fold ridges
    cuff_edge_fade = (
        np.exp(-((vv - 0.012) / 0.010) ** 2) * 0.28
        + np.exp(-((vv - 0.186) / 0.011) ** 2) * 0.36
    )
    # Worn patches a third of the sheet across, as the sleeves of H3 and H4 carry
    patch_n = come_round(tileable_noise_2d(res, 3, SEED + 106), over=PATCH_ROUND_V)
    worn = np.clip((patch_n - 0.42) / 0.40, 0.0, 1.0)
    fade_mix = np.clip(0.15 * wear + 0.30 * worn + cuff_edge_fade, 0.0, 0.60)[..., None]
    denim_lin = denim_lin * (1.0 - fade_mix) + denim_fade[None, None, :] * fade_mix

    # Patchy frayed cotton at the wrist's lip (v ~ 0.008); at the hem over the sleeve (v ~ 0.189) an EVEN pale rim.
    # The hem's rim was patchy too (0.22 + 0.78 * fray_patch): from the seat the pale patches, one to two ribs long,
    # read as a rope of beads along the seam (ruling B2522, 4; MEASURED by one-change trials on the rough tier, Dec 7,
    # 2026: with the patches out the rope is gone, with the height's ribs flattened there instead it stays).
    fray_patch = np.clip((fray_n - 0.35) / 0.65, 0.0, 1.0)
    fray_mask = (
        np.exp(-((vv - 0.008) / 0.0036) ** 2) * (0.20 + 0.80 * fray_patch)
        + np.exp(-((vv - 0.189) / 0.0036) ** 2) * HEM_RIM_EVEN
    )
    fray_mask = np.clip(fray_mask * 0.44, 0.0, 0.48)[..., None]
    denim_lin = denim_lin * (1.0 - fray_mask) + fray_col[None, None, :] * fray_mask

    # The shade under the hem (v = HEM_SHADE_V) and the placket's overlapping edge (u = 0.465). The hem's was the
    # colour times 0.42 over 0.0040 of v: the pale ribs ran on through it at 0.8 of their size on the cuff, and from
    # the seat the line read as a saw's teeth under the rope (the same trials: with the patches out and this left,
    # the teeth stay; with this out too, no line at all, the mesh's step of 1.6 mm alone draws none on the rough
    # tier). Now the cloth goes over to ONE dark colour there (HEM_SHADE_MIX of the way to HEM_SHADE_OF of the warp's
    # colour), so the ribs sink into the shade as they do under the hems of H3 and H5, and the line is narrower
    # (MEASURED on a /tmp copy of H5 by hem_edge.py: the line 0.034 of the cuff's length wide; ours 0.065 to 0.07).
    # The height keeps the groove it had (the normal's sheet is as it was).
    # The numbers, MEASURED on rough stills from the seat (hem_edge.py, the right cuff; the line's luma over the
    # sleeve's, and its width on an 83-px cuff): half width 0.0030, 0.85 of the way to 0.30 of the warp: 0.30, 5.5 px
    # (too dark; before this 0.53, 6 px, with the teeth); 0.0020, 0.75 to 0.30: 0.46 but the ribs on the rough tier at
    # 0.69 of the cuff's; 0.0020, 0.90 to 0.50: 0.35; 0.0020, 0.90 to 0.85 (these): 0.41, 4.5 px, ribs 0.29 (film)
    # and 0.50 (rough) of the cuff's. The copy of H5: 0.47, 5.5 px on a 163-px cuff, ribs 0.42 to 0.54.
    # Pass 49 (ruling B2522, 4: "the copy has a turned-back band with thick edges ... ours has a flat band ... a dark
    # gap line under it"): that shade lay ON the face of the hem's step (v 0.192 to 0.196), which is turned to the
    # player's eyes, so the band's own edge was the dark line. On the copy the band's edge is the lightest place and
    # the dark line lies past it, on the sleeve. Now the step is 2.2 mm (HEM_STEP_M, was 1.6), its face is cloth as
    # light as the cuff's, and the shade is a cast one: darkest at the step's foot (HEM_SHADE_V), dying fast toward
    # the face (HEM_SHADE_W_UP) and over 3 mm down the sleeve (HEM_SHADE_W). MEASURED from the seat on rough: as a
    # narrow line under the step (half width 0.0020 at v 0.1985, to 0.85 or to 0.45 of the warp's) it read 0.61 to
    # 0.77 of the sleeve's luma, barely there; as it is here, to 0.60 of the warp's, 0.62 (right cuff) and 0.48 (left).
    seam_groove = np.exp(-((vv - 0.194) / 0.0040) ** 2)
    in_cuff_v = (vv >= 0.008) & (vv <= 0.192)
    placket_groove = np.exp(-((uu - 0.465) / 0.0036) ** 2) * np.where(in_cuff_v, 1.0, 0.0)
    groove_all = np.maximum(seam_groove, placket_groove * 0.85)
    denim_lin *= (1.0 - 0.58 * (placket_groove * 0.85)[..., None])
    hem_shade = (HEM_SHADE_MIX * np.exp(-((vv - HEM_SHADE_V) / np.where(vv < HEM_SHADE_V, HEM_SHADE_W_UP, HEM_SHADE_W)) ** 2))[..., None]
    denim_lin = denim_lin * (1.0 - hem_shade) + (denim_warp * HEM_SHADE_OF)[None, None, :] * hem_shade

    # The cuff's stitch rows as the approved pictures have them (ruling B2479, 3). MEASURED on /tmp copies of H3 and
    # H4, cuffs seen square-on: ONE row near the wrist's edge, 0.06 to 0.07 of the cuff's length in; TWIN rows near
    # the seam at 0.745 to 0.76 and 0.89 to 0.905 of it (0.143 to 0.150 apart; H5's right cuff 0.155); each row 3 to
    # 4 px wide on a cuff 147 to 153 px long (0.020 to 0.027); a stitch every 10 to 13 px along a row (0.068 to 0.088)
    # with short gaps. The cuff's band is v 0.008 (the lip) to 0.192 (the seam). Before this the sheet held twin rows
    # at both ends, 0.076 of the cuff apart and 0.010 wide, 136 stitches round with gaps of 0.38 of a stitch: half as
    # far apart, half as wide and half as long. tests/hands.cuff-stitch.test.ts holds the rows.
    stitch_col = hex_to_linear_rgb(THREAD_COLOUR["film" if level == "film" else "rough"])
    stitch_mask = np.zeros((res, res), dtype=np.float64)
    stitch_trough = np.zeros((res, res), dtype=np.float64)
    STITCH_HALF = 0.00232        # a row's width at half its height is 1.824 of this: 0.0042 of v, 0.023 of the cuff
    STITCH_TROUGH = 0.0044       # the needle's trough beside a row
    STITCH_ROUND = 78.0          # stitches round the cuff (a whole number: the row meets itself at the sheet's edge);
                                 # the sheet's u is 1.08 times as long on the cuff as its v, so one is 0.075 of the cuff
    STITCH_ON = 0.80             # the share of a stitch's length that is thread
    CUFF_LIP_V, CUFF_SEAM_V = 0.008, 0.192
    cuff_at = lambda share: CUFF_LIP_V + share * (CUFF_SEAM_V - CUFF_LIP_V)
    STITCH_ROWS_V = (cuff_at(0.065), cuff_at(0.745), cuff_at(0.885))
    dash_u = np.clip(0.5 + 9.0 * (STITCH_ON - ((uu * STITCH_ROUND) % 1.0)), 0.0, 1.0)
    for sv in STITCH_ROWS_V:
        band = np.exp(-((vv - sv) / STITCH_HALF) ** 4)
        trough = np.exp(-((vv - sv) / STITCH_TROUGH) ** 2) * (1.0 - band)
        stitch_mask = np.maximum(stitch_mask, band * dash_u)
        stitch_trough = np.maximum(stitch_trough, trough * 0.55)

    # The placket's topstitching along its overlapping edge (u = 0.474 and 0.530), the same thread, from the wrist's
    # row to the far row of the seam's twins
    dash_v = np.clip(0.5 + 9.0 * (STITCH_ON - ((vv * STITCH_ROUND / 1.08) % 1.0)), 0.0, 1.0)
    in_cuff_st = (vv >= STITCH_ROWS_V[0]) & (vv <= STITCH_ROWS_V[2] + STITCH_HALF)
    for su in (0.474, 0.530):
        band = np.exp(-((uu - su) / (STITCH_HALF / 1.08)) ** 4)
        trough = np.exp(-((uu - su) / (STITCH_TROUGH / 1.08)) ** 2) * (1.0 - band)
        stitch_mask = np.maximum(stitch_mask, band * dash_v * in_cuff_st)
        stitch_trough = np.maximum(stitch_trough, trough * 0.55 * in_cuff_st)

    denim_lin *= (1.0 - 0.35 * stitch_trough[..., None])
    denim_lin = denim_lin * (1.0 - stitch_mask[..., None]) + stitch_col[None, None, :] * stitch_mask[..., None]
    denim_srgb = np.clip(linear_to_srgb(denim_lin) * 255.0, 0, 255).astype(np.uint8)
    paths["denim_color"] = os.path.join(TEX_DIR, "denim_color.png")
    save_png(denim_srgb, paths["denim_color"])

    denim_rough = np.clip(0.90 + 0.05 * (1.0 - weave_h) - 0.10 * stitch_mask, 0.78, 0.96)
    paths["denim_rough"] = os.path.join(TEX_DIR, "denim_rough.png")
    save_png((denim_rough * 255.0).astype(np.uint8), paths["denim_rough"])

    # The fine ripple that stood here (0.14 * dn2, a noise of 28 cells) is out: from the seat it moved no pixel of the
    # sleeves by more than 4 of 255 (MEASURED Dec 7, 2026, film, both sleeves; two blind readers took the two stills
    # for one picture), and it broke the weave's repeat, which is what the PNG packs: denim_normal was 1,839,477
    # bytes with it and is 1,004,581 without, 834,896 bytes of the left film file's 10,000,000.
    # On the rough tier the stills with and without it differ by up to 11 of 255 from the eyes (224 px over 4), and two
    # blind readers could not part them at 1x or at 2x (sheet k36, ruling B2417): rough_sheet_normal was 923,025 bytes
    # with it and is 602,835 without. tests/hands.denim-weave.test.ts holds both pictures' bytes.
    h_denim = np.clip(0.52 * weave_h - 0.36 * groove_all + 0.38 * stitch_mask - 0.12 * stitch_trough, 0.0, 1.0)
    paths["denim_normal"] = os.path.join(TEX_DIR, "denim_normal.png")
    height_to_normal_png(h_denim, strength=3.4, out_path=paths["denim_normal"])

    # 3. Worn Brown Leather Strap texture (keep existing watch design — no fault)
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

    # 4. 1980s Watch Dial texture (keep existing round cream dial — no fault, no brand text)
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

    ring_m = np.clip((0.012 + aa - np.abs(rr - 0.93)) / aa, 0.0, 1.0)
    d_lin = paint_mask(d_lin, ring_m, ink_lin)

    for m in range(60):
        ang = math.radians(m * 6.0 - 90.0)
        is_hr = (m % 5 == 0)
        is_card = (m % 15 == 0)
        r0 = 0.72 if is_card else (0.78 if is_hr else 0.86)
        r1 = 0.92
        hw = 0.022 if is_card else (0.013 if is_hr else 0.0055)
        tm = seg_mask(math.cos(ang) * r0, math.sin(ang) * r0, math.cos(ang) * r1, math.sin(ang) * r1, hw)
        d_lin = paint_mask(d_lin, tm, ink_lin)

    in_date = (np.abs(dx_n - 0.44) < 0.13) & (np.abs(dy_n) < 0.10)
    d_lin = paint_mask(d_lin, in_date.astype(np.float64), date_bg_lin)
    date_border = ((np.abs(dx_n - 0.44) < 0.145) & (np.abs(dy_n) < 0.115)) & (~in_date)
    d_lin = paint_mask(d_lin, date_border.astype(np.float64), ink_lin)

    for ang_deg, length, hw, col in [
        (-145.0, 0.54, 0.032, ink_lin),
        (-30.0, 0.76, 0.021, ink_lin),
        (135.0, 0.82, 0.009, brass_lin),
    ]:
        ang = math.radians(ang_deg)
        hm = seg_mask(-math.cos(ang) * 0.12, -math.sin(ang) * 0.12, math.cos(ang) * length, math.sin(ang) * length, hw)
        d_lin = paint_mask(d_lin, hm, col)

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
                 base_hex=None, roughness=0.8, metallic=0.0, normal_strength=0.5,
                 sheen=0.0, sheen_hex="#ffffff", uv_scale=(1.0, 1.0),
                 ior=1.5, specular_ior_level=0.5):
        mat = bpy.data.materials.new(name=name)
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if "IOR" in bsdf.inputs:
            bsdf.inputs["IOR"].default_value = ior
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = specular_ior_level
        if sheen > 0.0 and "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = sheen
            if "Sheen Roughness" in bsdf.inputs:
                bsdf.inputs["Sheen Roughness"].default_value = 0.90
            if "Sheen Tint" in bsdf.inputs:
                bsdf.inputs["Sheen Tint"].default_value = hex_to_linear_rgba(sheen_hex, 1.0)

        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (uv_scale[0], uv_scale[1], 1.0)
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])

        if color_path:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = load_image(color_path, "sRGB")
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
        normal_strength=0.20,
        sheen=0.0,
        uv_scale=(1.4, 1.4),
        ior=1.16,
        specular_ior_level=0.08,
    )
    mats["nail"] = make_pbr(
        "hand_nail",
        color_path=tex_paths["nail_color"],
        roughness=0.88,
        metallic=0.0,
        sheen=0.0,
        uv_scale=(1.0, 1.0),
        ior=1.22,
        specular_ior_level=0.14,
    )
    mats["denim"] = make_pbr(
        "hand_denim",
        color_path=tex_paths["denim_color"],
        rough_path=tex_paths["denim_rough"],
        normal_path=tex_paths["denim_normal"],
        metallic=0.0,
        normal_strength=0.95,
        sheen=0.06,
        sheen_hex="#7d95b8",
        uv_scale=(1.0, 1.0),
        ior=1.35,
        specular_ior_level=0.22,
    )
    mats["brass"] = make_pbr(
        "hand_brass",
        base_hex=BUTTON_COLOUR,
        roughness=BUTTON_ROUGH,
        metallic=BUTTON_METAL,
    )
    mats["watch_brass"] = make_pbr(
        "watch_case_metal",
        base_hex="#b5a07a",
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
# The rough tier's one sheet of pictures and its one material
# ---------------------------------------------------------------------------
def read_png(path):
    """An 8-bit PNG written by save_png (no filter, no interlace), as HxWxC floats 0..1, row 0 at the BOTTOM."""
    with open(path, "rb") as f:
        data = f.read()
    at = 8
    idat = b""
    w = h = c = 0
    while at < len(data):
        n, tag = struct.unpack(">I4s", data[at:at + 8])
        body = data[at + 8:at + 8 + n]
        if tag == b"IHDR":
            w, h, depth, ctype, _, _, lace = struct.unpack(">IIBBBBB", body)
            if depth != 8 or lace != 0 or ctype not in (0, 2, 6):
                raise RuntimeError(f"{path}: not an 8-bit plain PNG")
            c = {0: 1, 2: 3, 6: 4}[ctype]
        elif tag == b"IDAT":
            idat += body
        at += 12 + n
    raw = np.frombuffer(zlib.decompress(idat), dtype=np.uint8).reshape(h, w * c + 1)
    if raw[:, 0].any():
        raise RuntimeError(f"{path}: a filtered PNG row")
    px = raw[:, 1:].reshape(h, w, c).astype(np.float64) / 255.0
    return px[::-1]


def _sheet_fill(sheet, src, where, uv_scale, change=None, sub=3):
    """
    Lays one tiling picture into its place on the sheet. The part's own UV square (0..1) goes on the place less its
    room; the picture is read at uv * uv_scale, wrapping, as the part's own material read it, and goes on into the
    room. Each pixel of the sheet is the mean of sub x sub reads. `change` is done to every read before the mean.
    """
    x0, y0, w, h = where
    pad = ROUGH_SHEET_PAD
    iw, ih = w - 2 * pad, h - 2 * pad
    sh, sw = src.shape[0], src.shape[1]
    acc = np.zeros((h, w, sheet.shape[2]), dtype=np.float64)
    if sw * uv_scale[0] == iw and sh * uv_scale[1] == ih:
        sub = 1  # one pixel of the picture to one of the sheet: copied as it is
    for a in range(sub):
        for b in range(sub):
            u = (np.arange(w) + (a + 0.5) / sub - pad) / iw * uv_scale[0]
            v = (np.arange(h) + (b + 0.5) / sub - pad) / ih * uv_scale[1]
            fx = u * sw - 0.5
            fy = v * sh - 0.5
            ix = np.floor(fx).astype(np.int64)
            iy = np.floor(fy).astype(np.int64)
            tx = (fx - ix)[None, :, None]
            ty = (fy - iy)[:, None, None]
            ix0, ix1 = np.mod(ix, sw), np.mod(ix + 1, sw)
            iy0, iy1 = np.mod(iy, sh), np.mod(iy + 1, sh)
            got = (src[iy0][:, ix0] * (1 - tx) + src[iy0][:, ix1] * tx) * (1 - ty) + (src[iy1][:, ix0] * (1 - tx) + src[iy1][:, ix1] * tx) * ty
            acc += change(got) if change else got
    sheet[y0:y0 + h, x0:x0 + w, :] = acc / (sub * sub)


def _sheet_flat(sheet, where, value):
    x0, y0, w, h = where
    sheet[y0:y0 + h, x0:x0 + w, :] = np.asarray(value, dtype=np.float64)


def _hex_srgb(h):
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]


def _shine(ior, level):
    """
    A part's own IOR and Specular IOR Level, said for the one material (IOR 1.5): (colour, strength). The file's
    reader makes the shine straight on  0.04 * colour * strength  and at a grazing angle  strength ; a part's own
    material made them  ((ior - 1) / (ior + 1))^2 * 2 * level  and  2 * level . The colour is written sRGB.
    """
    strength = min(1.0, level * 2.0)
    colour = min(1.0, ((ior - 1.0) / (ior + 1.0)) ** 2 / 0.04)
    srgb = colour * 12.92 if colour <= 0.0031308 else 1.055 * colour ** (1.0 / 2.4) - 0.055
    return srgb, strength


def far_room_pictures(level):
    """
    The denim's three pictures as they stand with the cuff's rows woven as the sleeve is, for the room past the
    sleeve's far row on the rough sheet (_sheet_far_room). They are written beside the tier's own, in far_room/.
    """
    global TEX_DIR, CUFF_WEAVE_TURNED
    keep = TEX_DIR
    TEX_DIR = os.path.join(keep, "far_room")
    os.makedirs(TEX_DIR, exist_ok=True)
    CUFF_WEAVE_TURNED = False
    thread = dict(THREAD_COLOUR)
    THREAD_COLOUR.update(ROOM_THREAD_COLOUR)
    try:
        paths = generate_textures(level)
    finally:
        TEX_DIR = keep
        CUFF_WEAVE_TURNED = True
        THREAD_COLOUR.update(thread)
    return {k: paths[k] for k in ("denim_color", "denim_rough", "denim_normal")}


def _sheet_far_room(sheet, src, where, change=None, rows_in=0):
    """
    Lays `src` into the room past the far row (v 1) of a picture's place on the sheet, and into the picture's last
    `rows_in` rows before it, and nowhere else.

    The denim's picture comes round, so _sheet_fill puts its first rows into that room: the cuff's rows, whose weave
    is turned a quarter against the sleeve's. A read at the sleeve's far ring took them, and from the seat a 1 px
    line of the cuff's weave stood across the sleeve there (tests/hands.sleeve-far-room.test.ts). `src` is the same
    picture with the cuff's rows woven as the sleeve is, so the room carries the sleeve's weave on.

    The bend picture's far row is made from the heights on both sides of it, so it too held the cuff's turned ribs:
    `rows_in` = 1 takes that one row from `src` as well.
    """
    x0, y0, w, h = where
    pad = ROUGH_SHEET_PAD + rows_in
    whole = np.zeros_like(sheet)
    _sheet_fill(whole, src, where, (1.0, 1.0), change)
    sheet[y0 + h - pad:y0 + h, x0:x0 + w, :] = whole[y0 + h - pad:y0 + h, x0:x0 + w, :]


def generate_rough_sheet(tex_paths):
    """
    The four pictures of the rough tier's one material, from the parts' own pictures and numbers (make_materials):
    colour, roughness with metal (green and blue), the normal map (each part's strength already in it), and a small
    picture of how much each part shines (alpha), one pixel to 16.
    """
    W, H = ROUGH_SHEET
    A = ROUGH_SHEET_AT
    rgb = lambda k: read_png(tex_paths[k])[..., :3]
    one = lambda k: read_png(tex_paths[k])[..., :1]
    far_room = far_room_pictures("rough")

    colour = np.zeros((H, W, 3))
    colour[...] = _hex_srgb("#808080")
    _sheet_fill(colour, rgb("clay_color"), A["clay"], (1.4, 1.4))
    _sheet_fill(colour, rgb("denim_color"), A["cuff"], (1.0, 1.0))
    _sheet_far_room(colour, read_png(far_room["denim_color"])[..., :3], A["cuff"])
    _sheet_fill(colour, rgb("leather_color"), A["strap"], (2.0, 1.0))
    _sheet_fill(colour, rgb("nail_color"), A["nails"], (1.0, 1.0))
    _sheet_flat(colour, A["button"], _hex_srgb(BUTTON_COLOUR))
    _sheet_flat(colour, A["case"], _hex_srgb("#b5a07a"))

    # red: not used (1); green: roughness; blue: metal
    orm = np.zeros((H, W, 3))
    orm[...] = (1.0, 1.0, 0.0)
    rough_of = lambda got: np.concatenate([np.ones_like(got), got, np.zeros_like(got)], axis=2)
    _sheet_fill(orm, one("clay_rough"), A["clay"], (1.4, 1.4), rough_of)
    _sheet_fill(orm, one("denim_rough"), A["cuff"], (1.0, 1.0), rough_of)
    _sheet_far_room(orm, read_png(far_room["denim_rough"])[..., :1], A["cuff"], rough_of)
    _sheet_flat(orm, A["strap"], (1.0, 0.62, 0.0))
    _sheet_flat(orm, A["nails"], (1.0, 0.88, 0.0))
    _sheet_flat(orm, A["button"], (1.0, BUTTON_ROUGH, BUTTON_METAL))
    _sheet_flat(orm, A["case"], (1.0, 0.28, 0.88))

    def bend(strength):
        def f(got):
            n = got * 2.0 - 1.0
            n[..., 0] *= strength
            n[..., 1] *= strength
            return n / np.maximum(1e-9, np.linalg.norm(n, axis=2, keepdims=True))
        return f

    normal = np.zeros((H, W, 3))
    normal[...] = (0.0, 0.0, 1.0)
    _sheet_fill(normal, rgb("clay_normal"), A["clay"], (1.4, 1.4), bend(0.20))
    _sheet_fill(normal, rgb("denim_normal"), A["cuff"], (1.0, 1.0), bend(0.95))
    _sheet_far_room(normal, read_png(far_room["denim_normal"])[..., :3], A["cuff"], bend(0.95), rows_in=1)
    _sheet_fill(normal, rgb("leather_normal"), A["strap"], (2.0, 1.0), bend(0.65))
    normal = normal / np.maximum(1e-9, np.linalg.norm(normal, axis=2, keepdims=True))
    normal = normal * 0.5 + 0.5

    # two small pictures, so the file's reader keeps one as colour (sRGB) and the other as plain numbers
    shine = np.ones((H // 16, W // 16, 4))
    shine_colour = np.ones((H // 16, W // 16, 3))
    for part, (grey, strength) in (("clay", _shine(1.16, 0.08)), ("cuff", _shine(1.35, 0.22)), ("nails", _shine(1.22, 0.14))):
        x0, y0, w, h = (n // 16 for n in A[part])
        shine_colour[y0:y0 + h, x0:x0 + w, :] = grey
        shine[y0:y0 + h, x0:x0 + w, 3] = strength

    out = {}
    for name, arr in (("colour", colour), ("orm", orm), ("normal", normal), ("shine", shine), ("shine_colour", shine_colour)):
        out[name] = os.path.join(TEX_DIR, f"rough_sheet_{name}.png")
        save_png(np.clip(np.round(arr[::-1] * 255.0), 0, 255).astype(np.uint8), out[name])
    return out


def make_rough_sheet_material(sheet_paths):
    """One material for the whole rough hand: the sheet's colour, roughness and metal, and normal map. IOR 1.5."""
    mat = bpy.data.materials.new(name="hand_rough")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = 1.5
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.5
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ctex = nt.nodes.new("ShaderNodeTexImage")
    ctex.image = load_image(sheet_paths["colour"], "sRGB")
    nt.links.new(tc.outputs["UV"], ctex.inputs["Vector"])
    nt.links.new(ctex.outputs["Color"], bsdf.inputs["Base Color"])
    otex = nt.nodes.new("ShaderNodeTexImage")
    otex.image = load_image(sheet_paths["orm"], "Non-Color")
    nt.links.new(tc.outputs["UV"], otex.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(otex.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    ntex = nt.nodes.new("ShaderNodeTexImage")
    ntex.image = load_image(sheet_paths["normal"], "Non-Color")
    nt.links.new(tc.outputs["UV"], ntex.inputs["Vector"])
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = 1.0
    nt.links.new(ntex.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def _to_sheet(obj, part):
    """Moves a part's UVs onto its place of the sheet (a part with none: the middle of its flat place) and writes `_PART`."""
    x0, y0, w, h = ROUGH_SHEET_AT[part]
    pad = ROUGH_SHEET_PAD
    W, H = ROUGH_SHEET
    me = obj.data
    had = len(me.uv_layers) > 0
    layer = me.uv_layers[0] if had else me.uv_layers.new(name="UVMap")
    layer.name = "UVMap"
    n = len(me.loops)
    uv = np.empty(n * 2, dtype=np.float64)
    layer.data.foreach_get("uv", uv)
    uv = uv.reshape(n, 2)
    if had:
        if uv.min() < -1e-6 or uv.max() > 1.0 + 1e-6:
            raise RuntimeError(f"{obj.name}: a UV outside the square ({uv.min():.4f} .. {uv.max():.4f})")
        uv[:, 0] = (x0 + pad + uv[:, 0] * (w - 2 * pad)) / W
        uv[:, 1] = (y0 + pad + uv[:, 1] * (h - 2 * pad)) / H
    else:
        uv[:, 0] = (x0 + w / 2.0) / W
        uv[:, 1] = (y0 + h / 2.0) / H
    layer.data.foreach_set("uv", uv.ravel())
    _write_part(obj, part)


def _write_part(obj, part):
    me = obj.data
    attr = me.attributes.get("_PART") or me.attributes.new(name="_PART", type="FLOAT", domain="POINT")
    attr.data.foreach_set("value", np.full(len(me.vertices), float(PART_NUMBER[part])))


def _join(objs, name):
    """Joins the objects into the first, which is renamed (the object and its mesh)."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    whole = bpy.context.view_layer.objects.active
    whole.name = name
    whole.data.name = name + "_mesh"
    whole.select_set(False)
    return whole


def add_shine_to_glb(path, shine_png, shine_colour_png, material_name="hand_rough"):
    """
    Gives the one material its two small pictures of shine (KHR_materials_specular: how strong, in the alpha of one;
    what colour, in the other), in the file itself.
    """
    with open(path, "rb") as f:
        data = f.read()
    magic, version, _ = struct.unpack("<4sII", data[:12])
    n_json, _ = struct.unpack("<I4s", data[12:20])
    j = json.loads(data[20:20 + n_json])
    at = 20 + n_json
    n_bin, tag = struct.unpack("<I4s", data[at:at + 8])
    if tag != b"BIN\x00":
        raise RuntimeError(f"{path}: no binary chunk")
    binary = bytearray(data[at + 8:at + 8 + n_bin])
    # the small pictures are read between their pixels, never by smaller copies of themselves
    j.setdefault("samplers", []).append({"magFilter": 9729, "minFilter": 9729, "wrapS": 33071, "wrapT": 33071})
    made = []
    for name, png_path in (("rough_sheet_shine", shine_png), ("rough_sheet_shine_colour", shine_colour_png)):
        with open(png_path, "rb") as f:
            png = f.read()
        while len(binary) % 4:
            binary.append(0)
        j["bufferViews"].append({"buffer": 0, "byteOffset": len(binary), "byteLength": len(png)})
        binary += png
        while len(binary) % 4:
            binary.append(0)
        j["images"].append({"bufferView": len(j["bufferViews"]) - 1, "mimeType": "image/png", "name": name})
        j["textures"].append({"sampler": len(j["samplers"]) - 1, "source": len(j["images"]) - 1})
        made.append(len(j["textures"]) - 1)
    j["buffers"][0]["byteLength"] = len(binary)
    mats = [m for m in j["materials"] if m.get("name") == material_name]
    if len(mats) != 1:
        raise RuntimeError(f"{path}: {len(mats)} materials named {material_name}")
    ext = mats[0].setdefault("extensions", {})
    ext.pop("KHR_materials_ior", None)
    ext["KHR_materials_specular"] = {
        "specularFactor": 1.0,
        "specularTexture": {"index": made[0]},
        "specularColorFactor": [1.0, 1.0, 1.0],
        "specularColorTexture": {"index": made[1]},
    }
    used = j.setdefault("extensionsUsed", [])
    if "KHR_materials_specular" not in used:
        used.append("KHR_materials_specular")
    if not any("KHR_materials_ior" in m.get("extensions", {}) for m in j["materials"]) and "KHR_materials_ior" in used:
        used.remove("KHR_materials_ior")
    body = json.dumps(j, separators=(",", ":")).encode("utf-8")
    body += b" " * (-len(body) % 4)
    total = 12 + 8 + len(body) + 8 + len(binary)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", magic, version, total))
        f.write(struct.pack("<I4s", len(body), b"JSON"))
        f.write(body)
        f.write(struct.pack("<I4s", len(binary), b"BIN\x00"))
        f.write(bytes(binary))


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

    slices = []
    for k in range(4):
        ang = -math.pi * 0.5 + (k / 4.0) * math.pi * 0.5
        c = p0 + z_dir * (math.sin(ang) * r0)
        rad = max(1e-5, math.cos(ang) * r0)
        slices.append((c, rad))
    for k in range(rings + 1):
        u = k / float(rings)
        c = p0 + axis * u
        rad = r0 * (1.0 - u) + r1 * u
        slices.append((c, rad))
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


def add_lofted_digit_bm(bm, pts, rx_list, rz_list, up_hint, segs=24, sub_steps=6, pad_boost=0.035, is_thumb=False, side_t=1.0, tip_ext=0.95, fan_x=0.0):
    """
    Build ONE continuous, smooth, round stop-motion clay finger or thumb along a 4-point chain
    [p0, p1, p2, p3] with NO ringed joint steps, subtle organic pad fullness, and a full
    hemispherical rounded clay fingertip (NEVER squared off!).
    """
    pts = [np.asarray(p, dtype=np.float64) for p in pts]
    axis_all = unit(pts[-1] - pts[0])
    right_dir = unit(np.cross(axis_all, up_hint))
    up_dir = unit(np.cross(right_dir, axis_all))

    rtx, rtz = rx_list[3], rz_list[3]
    # Keep clay fingertip dome aligned with the skeleton's tipRadius (0.0095 m) so held cards/chips
    # sit flush on the pad and closed pinch pads meet cleanly with zero air gap!
    dome_pullback = rtx * 0.22 if not is_thumb else rtx * 0.28
    pts_loft = list(pts)
    if is_thumb:
        # Dorsal tuck at thumb metacarpal & proximal base so the thumb wedge flows seamlessly into
        # the smooth H3 heel (zero protruding ridge or dark shadow canyon!), while tip stays centered
        # on th3 so thumb pad meets index pad cleanly in an O during pinch!
        pts_loft[0] = pts[0] + np.array([0.0, 0.0, 0.0110])
        pts_loft[1] = pts[1] + np.array([0.0, 0.0, 0.0095])
        pts_loft[2] = pts[2] + np.array([0.0, 0.0, 0.0030])
        pts_loft[3] = pts[3] - axis_all * dome_pullback
    else:
        pts_loft[3] = pts[3] - axis_all * dome_pullback

    # Build smooth longitudinal stations (center, rx, rz, palm_bulge)
    stations = []
    # Start hemisphere cap tucked slightly behind p0
    r0x, r0z = rx_list[0], rz_list[0]
    for k in range(3):
        ang = -math.pi * 0.5 + (k / 3.0) * math.pi * 0.5
        c = pts_loft[0] + axis_all * (math.sin(ang) * r0x * 0.65)
        sc = max(0.08, math.cos(ang))
        stations.append((c, r0x * sc, r0z * sc, 0.0))

    # Continuous segments across the 3 phalanges
    for seg_i in range(3):
        a, b = pts_loft[seg_i], pts_loft[seg_i + 1]
        rxa, rxb = rx_list[seg_i], rx_list[seg_i + 1]
        rza, rzb = rz_list[seg_i], rz_list[seg_i + 1]
        for k in range(sub_steps + (1 if seg_i == 2 else 0)):
            u = k / float(sub_steps)
            c = a * (1.0 - u) + b * u
            t_all = (seg_i + u) / 3.0
            # Gentle natural rest-pose finger fan (zero at MCP, small spread toward tip)
            if abs(fan_x) > 1e-6:
                c = c + np.array([side_t * fan_x * (t_all ** 0.90), 0.0, 0.0])
            # Organic clay finger/thumb silhouette: gentle swell mid-phalanx, subtle waist at joints
            # (not straight tubes! H3 fingers narrow at PIP/DIP creases and swell gently between them;
            #  thumb is a steeper wedge with a clear waist at its IP joint th2).
            rx = rxa * (1.0 - u) + rxb * u
            rz = rza * (1.0 - u) + rzb * u
            if is_thumb:
                # Subtle organic waist at th2 (seg_i=1 u=1 / seg_i=2 u=0) + gentle fleshy swell on distal pad
                d_ip = abs((seg_i + u) - 2.0)
                waist = math.exp(-((d_ip / 0.28) ** 2)) * 0.014
                swell = math.sin(u * math.pi) * (0.018 if seg_i == 2 else 0.010)
                rx *= (1.0 + swell - waist)
                rz *= (1.0 + swell * 0.85 - waist * 0.90)
            else:
                # Very gentle organic waist at PIP/DIP (no segmented caterpillar bars; <= 1-2 px silhouette dip)
                s_idx = seg_i + u
                waist_pip = math.exp(-(((s_idx - 1.0) / 0.24) ** 2)) * 0.010
                waist_dip = math.exp(-(((s_idx - 2.0) / 0.24) ** 2)) * 0.008
                swell = math.sin(u * math.pi) * (0.014 if seg_i < 2 else 0.016)
                rx *= (1.0 + swell - waist_pip - waist_dip)
                rz *= (1.0 + swell * 0.90 - (waist_pip + waist_dip) * 0.85)
            # Subtle fleshy palmar pad fullness
            pad_amp = pad_boost * (1.15 if seg_i == 2 else 0.65)
            pad = math.sin(u * math.pi) * pad_amp * rz
            stations.append((c, rx, rz, pad))

    # Full smooth hemispherical clay fingertip dome (8 rings -> round H3 tips, NEVER squared!)
    tip_base = pts_loft[3] + (np.array([side_t * fan_x, 0.0, 0.0]) if abs(fan_x) > 1e-6 else np.zeros(3))
    for k in range(1, 9):
        ang = (k / 8.0) * math.pi * 0.5
        c = tip_base + axis_all * (math.sin(ang) * rtx * tip_ext)
        sc = max(0.04, math.cos(ang))
        stations.append((c, rtx * sc, rtz * sc, 0.0))

    ring_verts = []
    for c, rx, rz, pad in stations:
        rv = []
        for s in range(segs):
            th = (s / float(segs)) * 2.0 * math.pi
            ct, st = math.cos(th), math.sin(th)
            # Slightly fuller palmar cushion when st < 0 (toward -up_dir)
            z_off = st * rz
            if st < 0.0:
                z_off -= (-st) * pad
            pt = c + right_dir * (ct * rx) + up_dir * z_off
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
    # its rings from the top down, its top and its foot: for a caller that sets them on a line of its own. (Not by
    # their place in bm.verts: a shape made before may have freed places there, and new points fill those first.)
    return rings, top, bot


# ---------------------------------------------------------------------------
# Build Sculpted Clay Hand Mesh
# ---------------------------------------------------------------------------
def build_clay_hand_mesh(side, joints, level, rough_ratio=None):
    t = 1.0 if side == "left" else -1.0
    bm = bmesh.new()

    # 1. Smooth flush wrist stub extending cleanly inside the denim cuff
    #    Matched to H3 wrist widths at 5, 10, 15 mm above cuff (71.2, 75.6, 82.5 mm)
    add_ellipsoid_bm(bm, [t * -0.002, -0.024, -0.0010], (0.0338, 0.034, 0.0165), u_segs=22, v_segs=14)
    add_ellipsoid_bm(bm, [t * -0.002, 0.004, -0.0012], (0.0354, 0.036, 0.0166), u_segs=24, v_segs=14)

    # 2. Main sculpted H3 palm body (~90 mm under webs, ~88.6 mm at C's row, ~88 mm web-to-cuff)
    #    Tapers cleanly down into the narrower wrist while keeping upper palm full.
    add_ellipsoid_bm(bm, [t * -0.004, 0.045, -0.0014], (0.0422, 0.044, 0.0176), u_segs=28, v_segs=16)
    # Square upper palm / metacarpal row right under index-ring (radial edge trimmed cleanly so thumb crotch drops to ~30.5 mm!)
    add_ellipsoid_bm(bm, [t * -0.001, 0.062, -0.0014], (0.0392, 0.022, 0.0168), u_segs=26, v_segs=14)
    # Lower palm / heel tapering smoothly into the wrist above cuff lip (long ry eliminates horizontal ridge)
    add_ellipsoid_bm(bm, [t * -0.003, 0.021, -0.0013], (0.0394, 0.034, 0.0164), u_segs=26, v_segs=14)
    # Smooth, flush thenar eminence (soft pad 1) flowing cleanly from heel into thumb wedge
    add_ellipsoid_bm(bm, [t * 0.021, 0.024, -0.0012], (0.0232, 0.0320, 0.0156),
                     rot_euler=(0.01, 0.0, -t * 0.22), u_segs=24, v_segs=14)
    # Smooth thenar-to-thumb wedge transition engulfing thumb-metacarpal (th0->th1) flush into heel
    # (lowered so thumb crotch drops to H3's ~30.5 mm below middle|fore web, with zero pinch fold or base bulge!)
    add_ellipsoid_bm(bm, [t * 0.028, 0.028, -0.0008], (0.0200, 0.0245, 0.0148),
                     rot_euler=(0.01, 0.0, -t * 0.30), u_segs=24, v_segs=14)
    # Soft hypothenar pad (soft pad 2, tapering cleanly toward cuff)
    add_ellipsoid_bm(bm, [t * -0.032, 0.041, -0.0030], (0.0155, 0.032, 0.0168),
                     rot_euler=(0.01, 0.0, t * 0.03), u_segs=22, v_segs=14)

    # 3. Four thick, round H3 stop-motion clay fingers with rounded hemispherical tips
    for i, fname in enumerate(FINGER_NAMES):
        p_meta = joints[f"{fname}-metacarpal"]
        p_prox = joints[f"{fname}-phalanx-proximal"]
        p_mid = joints[f"{fname}-phalanx-intermediate"]
        p_dist = joints[f"{fname}-phalanx-distal"]
        p_tip = joints[f"{fname}-tip"]
        rxs = FINGER_RX[i]
        rzs = FINGER_RZ[i]

        # Metacarpal bridge inside palm (blends smoothly into back of hand — NO ridge!)
        add_capsule_bm(bm, p_meta + np.array([0, 0, -0.0012]), p_prox, rxs[0] * 1.10, rxs[0] * 1.00, segs=16, rings=3)
        # Soft, gentle dorsal knuckle mound at MCP (matching H3/H5 soft knuckles)
        add_ellipsoid_bm(bm, p_prox + np.array([0, 0.000, 0.0020]), (rxs[0] * 0.98, rxs[0] * 1.08, rzs[0] * 0.88), u_segs=16, v_segs=10)
        # Continuous smooth round finger loft from MCP to full hemispherical rounded tip
        add_lofted_digit_bm(
            bm,
            [p_prox, p_mid, p_dist, p_tip],
            rxs,
            rzs,
            up_hint=np.array([0.0, 0.0, 1.0]),
            segs=24,
            sub_steps=6,
            pad_boost=0.020,
            is_thumb=False,
            side_t=t,
            tip_ext=0.95,
            fan_x=FINGER_FAN_X[i],
        )

        # Raised interdigital web cushion (index-middle slightly higher, pinky-ring ~7 mm lower like H3)
        if i < 3:
            p_next = joints[f"{FINGER_NAMES[i + 1]}-phalanx-proximal"]
            web_y_off = 0.0048 if i == 0 else (0.0024 if i == 1 else -0.0090)
            web_c = 0.5 * (p_prox + p_next) + np.array([0.0, web_y_off, -0.0012])
            add_ellipsoid_bm(bm, web_c, (0.0072 if i < 2 else 0.0058, 0.0085 if i < 2 else 0.0062, 0.0084), u_segs=14, v_segs=10)

    # 4. Steeper wedge H3 thumb + smooth purlicue web flowing cleanly into heel (zero pinch fold!)
    th0 = joints["thumb-metacarpal"]
    th1 = joints["thumb-phalanx-proximal"]
    th2 = joints["thumb-phalanx-distal"]
    th3 = joints["thumb-tip"]
    th_up = unit([t * 0.42, -0.18, 0.89])
    add_lofted_digit_bm(
        bm,
        [th0, th1, th2, th3],
        THUMB_RX,
        THUMB_RZ,
        up_hint=th_up,
        segs=24,
        sub_steps=6,
        pad_boost=0.022,
        is_thumb=True,
        side_t=t,
        tip_ext=0.92,
        fan_x=0.0,
    )
    # Smooth thumb-to-index web (purlicue) lowered to H3's ~31.1 mm below middle|fore web
    # with a soft rounded U-curve into the radial palm edge so zero V-notch shadow forms at thumb root
    web_th = 0.5 * (th1 + joints["index-finger-phalanx-proximal"]) + np.array([t * 0.0020, -0.0165, -0.0010])
    add_ellipsoid_bm(bm, web_th, (0.0175, 0.0115, 0.0155), rot_euler=(0.0, 0.0, -t * 0.22), u_segs=22, v_segs=14)

    mesh = bpy.data.meshes.new(f"{side}_hand_clay_mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(f"{side}_hand_clay", mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    # Voxel remesh into one watertight organic clay sculpture.
    # Pre-remesh finger gaps are >= 2.2 mm so 0.95/1.10 mm voxels NEVER fuse adjacent fingers!
    remesh = obj.modifiers.new("VoxelRemesh", "REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = 0.00095 if level == "film" else 0.00100
    remesh.adaptivity = 0.00016 if level == "film" else 0.00020
    remesh.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=remesh.name)

    # Organic clay smooth pass (eliminates all ellipsoid joins & seams!)
    sm = obj.modifiers.new("ClaySmooth", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 24
    bpy.ops.object.modifier_apply(modifier=sm.name)

    # Deterministic anatomical clay sculpt pass directly on vertices:
    # - Gentle broad hand-sculpted irregularity (NO uniform high-freq grainy micro-noise!)
    # - Soft, shallow pressed H3 palmar creases (life line + single soft upper-palm crease)
    # - Soft, shallow pressed palmar finger flexion creases (tapered laterally so they NEVER cut across whole width!)
    # - Soft pressed clay nail impressions at the tips only (NO carved 6-sided rings!)
    # - Followed by a post-sculpt ClaySmooth pass so every line reads as softly pressed clay!
    verts = obj.data.vertices
    n_v = len(verts)
    co = np.empty(n_v * 3, dtype=np.float64)
    verts.foreach_get("co", co)
    co = co.reshape((n_v, 3))
    no = np.empty(n_v * 3, dtype=np.float64)
    verts.foreach_get("normal", no)
    no = no.reshape((n_v, 3))

    # Gentle broad hand-sculpted clay undulation (no grainy micro-noise)
    disp = (value_noise_3d(co, 34.0, SEED + 301) - 0.5) * 0.00024

    # Palmar sculpt on -Z palmar face of palm (y_b in [0.010..0.084]):
    # - Gentle central palm hollow between the two soft pads (thenar + hypothenar)
    # - Three crisp H3 cut lines: life line, head line, heart line
    is_palm = (co[:, 2] < -0.004) & (co[:, 1] > 0.010) & (co[:, 1] < 0.084) & (no[:, 2] < -0.35)
    hx = co[:, 0] * t

    def crease_profile(dist, half_w, depth):
        """Crisp hand-cut stop-motion clay indentation (clean V/Gaussian cut, no raised lip)."""
        x = dist / half_w
        return -np.exp(-(x * x)) * depth

    # Subtle central palm hollow between thenar and hypothenar pads so both pads read softly
    hollow_r2 = ((hx + 0.004) / 0.022) ** 2 + ((co[:, 1] - 0.044) / 0.020) ** 2
    disp += np.where(is_palm, -np.exp(-hollow_r2) * 0.0013, 0.0)

    # 1) H3 life line curving cleanly around the soft thenar pad
    life_d = np.sqrt(((hx - 0.032) / 0.032) ** 2 + ((co[:, 1] - 0.028) / 0.035) ** 2) - 1.0
    life_fade_y = np.clip((co[:, 1] - 0.012) / 0.008, 0.0, 1.0) * np.clip((0.064 - co[:, 1]) / 0.012, 0.0, 1.0)
    life_fade_x = np.clip((hx + 0.008) / 0.012, 0.0, 1.0)
    life_mask = np.where(is_palm, life_fade_y * life_fade_x, 0.0)
    disp += crease_profile(life_d, 0.095, 0.00009) * life_mask

    # 2) H3 head line sweeping diagonally from radial edge (near life line) across mid-palm
    head_y = 0.052 + 0.14 * hx - 0.0012 * np.cos(hx * 32.0)
    head_fade = np.clip((hx + 0.034) / 0.010, 0.0, 1.0) * np.clip((0.026 - hx) / 0.010, 0.0, 1.0)
    head_mask = np.where(is_palm, head_fade, 0.0)
    disp += crease_profile(co[:, 1] - head_y, 0.0019, 0.00019) * head_mask

    # 3) H3 heart line sweeping across upper palm below the knuckles
    heart_y = 0.063 - 0.11 * hx + 0.0014 * np.sin(hx * 28.0)
    heart_fade = np.clip((hx + 0.036) / 0.010, 0.0, 1.0) * np.clip((0.020 - hx) / 0.010, 0.0, 1.0)
    heart_mask = np.where(is_palm, heart_fade, 0.0)
    disp += crease_profile(co[:, 1] - heart_y, 0.0019, 0.00020) * heart_mask

    # 4) Gentle H3 palmar flexion creases at finger base, PIP, and DIP
    #    Narrow (~1 mm) and shallow so they read as delicate creases, NEVER thick caterpillar bars
    #    or bright ledges, and tapered laterally so they stay off the finger silhouette.
    for i, fname in enumerate(FINGER_NAMES):
        rx_f = FINGER_RX[i][0]
        p_mcp = joints[f"{fname}-phalanx-proximal"]
        p_tip = joints[f"{fname}-tip"]
        f_len = float(p_tip[1] - p_mcp[1])
        u_f = np.clip((co[:, 1] - p_mcp[1]) / max(f_len, 1e-4), 0.0, 1.0)
        cx_f = p_mcp[0] + t * FINGER_FAN_X[i] * (u_f ** 0.90)
        dx_f = np.abs(co[:, 0] - cx_f)
        lat_taper = np.clip(1.0 - (dx_f / (rx_f * 0.72)) ** 2, 0.0, 1.0) ** 1.5
        palmar_w = np.clip((-no[:, 2] - 0.35) / 0.45, 0.0, 1.0)

        # Palmar finger-base crease at the web line
        base_y = float(p_mcp[1]) + (0.013 if i < 3 else 0.008)
        in_base = (co[:, 2] < p_mcp[2] - 0.0015) & (lat_taper > 0.0)
        disp += crease_profile(co[:, 1] - base_y, 0.00110, 0.00020) * np.where(in_base, lat_taper * palmar_w, 0.0)

        for jkey, depth_j in ((f"{fname}-phalanx-intermediate", 0.00022), (f"{fname}-phalanx-distal", 0.00018)):
            jp = joints[jkey]
            in_f = (co[:, 2] < jp[2] - 0.0015) & (lat_taper > 0.0)
            disp += crease_profile(co[:, 1] - jp[1], 0.00110, depth_j) * np.where(in_f, lat_taper * palmar_w, 0.0)

    # 5) Gentle thumb IP palmar flexion crease at th2
    th_ax = unit(th3 - th2)
    th_right = unit(np.cross(th_ax, th_up))
    th_dorsal = unit(np.cross(th_right, th_ax))
    th2_loft = th2
    rel_th2 = co - th2_loft[None, :]
    th_s = np.sum(rel_th2 * th_ax[None, :], axis=1)
    th_r = np.abs(np.sum(rel_th2 * th_right[None, :], axis=1))
    th_u = np.sum(rel_th2 * th_dorsal[None, :], axis=1)
    th_lat = np.clip(1.0 - (th_r / (THUMB_RX[2] * 0.72)) ** 2, 0.0, 1.0) ** 1.5
    in_th_ip = (th_u < -0.0015) & (np.abs(th_s) < 0.006) & (th_lat > 0.0)
    disp += crease_profile(th_s, 0.00110, 0.00022) * np.where(in_th_ip, th_lat, 0.0)

    # 6) Shallow recessed dorsal nail beds so the sculpted clay nails sit snugly flush
    def press_nail_bed(p_dist, p_tip, rx_d, up_hint, fan_x=0.0, is_thumb=False):
        nonlocal disp
        if is_thumb:
            p_d = p_dist
            p_t = p_tip
        else:
            p_d = p_dist + np.array([t * fan_x * 0.75, 0.0, 0.0])
            p_t = p_tip + np.array([t * fan_x, 0.0, 0.0])
        ax = unit(p_t - p_d)
        rt = unit(np.cross(ax, up_hint))
        up = unit(np.cross(rt, ax))
        length = float(np.linalg.norm(p_t - p_d))
        nail_center = p_d + ax * (length * 0.58)
        half_l = length * 0.30
        half_w = rx_d * 0.62
        rel = co - nail_center[None, :]
        s_a = np.sum(rel * ax[None, :], axis=1)
        s_r = np.sum(rel * rt[None, :], axis=1)
        s_u = np.sum(rel * up[None, :], axis=1)
        up_dot = np.sum(no * up[None, :], axis=1)
        on_top = (s_u > rx_d * 0.30) & (up_dot > 0.30)
        q_a = s_a / half_l
        q_r = s_r / half_w
        rad2 = q_a * q_a + q_r * q_r
        bed_mask = np.clip(1.0 - rad2, 0.0, 1.0) ** 0.7
        disp += np.where(on_top & (rad2 < 1.15), -bed_mask * 0.00045, 0.0)

    for i, fname in enumerate(FINGER_NAMES):
        press_nail_bed(
            joints[f"{fname}-phalanx-distal"],
            joints[f"{fname}-tip"],
            FINGER_RX[i][2],
            np.array([0.0, 0.0, 1.0]),
            fan_x=FINGER_FAN_X[i],
            is_thumb=False,
        )
    press_nail_bed(th2, th3, THUMB_RX[2], th_up, fan_x=0.0, is_thumb=True)

    co += no * disp[:, None]
    verts.foreach_set("co", co.ravel())
    obj.data.update()

    # Light post-sculpt clay smooth pass (keeps palm lines crisp and finger creases gentle)
    sm2 = obj.modifiers.new("ClayPressSmooth", "SMOOTH")
    sm2.factor = 0.42
    sm2.iterations = 3
    bpy.ops.object.modifier_apply(modifier=sm2.name)

    # Clean up any degenerate/flipped micro-triangles on BOTH film and rough tiers
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.dissolve_degenerate(threshold=0.0002)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Decimate for rough tier + clean up any degenerate/flipped micro-triangles so rough has
    # zero dark pinhole/slanting specks on thumb root or palm.
    if level == "rough":
        dec = obj.modifiers.new("RoughDecimate", "DECIMATE")
        dec.ratio = ROUGH_CLAY_RATIO if rough_ratio is None else rough_ratio
        bpy.ops.object.modifier_apply(modifier=dec.name)
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.dissolve_degenerate(threshold=0.0003)
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode="OBJECT")
        sm_r = obj.modifiers.new("RoughCleanSmooth", "SMOOTH")
        sm_r.factor = 0.30
        sm_r.iterations = 1
        bpy.ops.object.modifier_apply(modifier=sm_r.name)

    # Clean Smart UV Project for uniform texel density
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.015)
    bpy.ops.object.mode_set(mode="OBJECT")

    for p in obj.data.polygons:
        p.use_smooth = True

    obj.select_set(False)
    return obj


# ---------------------------------------------------------------------------
# Build Sculpted Fingernails (seated snugly in recessed nail beds, with UVs)
# ---------------------------------------------------------------------------
def standing_clay(path):
    """The clay's points (in the builder's own axes) and triangles of a hand file that stands: the film tier's
    `<side>_hand_clay_mesh`, or in the rough tier's `<side>_hand_mesh` the triangles whose points' `_PART` says 0.
    The files in public/models/hands hold the intake's clay (pipeline/hands_intake), which a fresh build does not."""
    import json as _json
    import struct as _struct
    d = open(path, "rb").read()
    n = _struct.unpack("<I", d[12:16])[0]
    j = _json.loads(d[20:20 + n])
    o = 20 + n
    b = d[o + 8:o + 8 + _struct.unpack("<I", d[o:o + 4])[0]]
    kinds = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
    per = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def arr(i):
        a = j["accessors"][i]
        v = j["bufferViews"][a["bufferView"]]
        start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        return np.frombuffer(b, kinds[a["componentType"]], a["count"] * per[a["type"]], start).reshape(a["count"], per[a["type"]])

    for m in j["meshes"]:
        prim = m["primitives"][0]
        if m["name"].endswith("_hand_clay_mesh"):
            pos, tris = arr(prim["attributes"]["POSITION"]), arr(prim["indices"]).reshape(-1, 3)
            break
        if m["name"].endswith("_hand_mesh"):
            pos, tris = arr(prim["attributes"]["POSITION"]), arr(prim["indices"]).reshape(-1, 3)
            part = np.round(arr(prim["attributes"]["_PART"])[:, 0])
            tris = tris[(part[tris] == 0).all(axis=1)]
            break
    else:
        raise SystemExit(f"{path}: no clay found")
    pos = pos.astype(np.float64)
    return np.stack([pos[:, 0], -pos[:, 2], pos[:, 1]], axis=1), tris  # the file's y is up; the builder's z is


def build_fingernails(side, joints, level, clay_obj=None):
    bm = bmesh.new()
    # The clay, to find where it lies over the thumb's plate (see add_nail).
    clay_tree = None
    if OPT.get("clayFrom"):
        from mathutils.bvhtree import BVHTree
        pts, tris = standing_clay(os.path.join(OPT["clayFrom"], f"{side}-hand.{level}.glb"))
        clay_tree = BVHTree.FromPolygons([Vector(p) for p in pts], [tuple(int(i) for i in t) for t in tris])
        print(f"[nails] {side} {level}: the clay is the standing file's, {len(tris)} triangles")
    elif clay_obj is not None:
        from mathutils.bvhtree import BVHTree
        clay_bm = bmesh.new()
        clay_bm.from_mesh(clay_obj.data)
        clay_bm.transform(clay_obj.matrix_world)
        clay_tree = BVHTree.FromBMesh(clay_bm)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    seg_u = 10 if level == "film" else 6
    seg_v = 8 if level == "film" else 5
    nail_bone_tags = []  # (bone_name, vert_indices)

    def add_nail(p_dist, p_tip, rx_d, rz_d, bone_name, up_dir=np.array([0.0, 0.0, 1.0]), fan_x=0.0):
        t_s = 1.0 if side == "left" else -1.0
        p_d = p_dist + np.array([t_s * fan_x * 0.75, 0.0, 0.0])
        p_t = p_tip + np.array([t_s * fan_x, 0.0, 0.0])
        axis = unit(p_t - p_d)
        right = unit(np.cross(axis, up_dir))
        up = unit(np.cross(right, axis))
        length = float(np.linalg.norm(p_t - p_d))
        nail_len = length * (0.64 if bone_name == "thumb-phalanx-distal" else 0.60)
        nail_w = rx_d * (1.26 if bone_name == "thumb-phalanx-distal" else 1.22)
        thick = 0.00085
        start_c = p_d + axis * (length * 0.28)

        def plate_pt(u_norm, v):
            # Rounded natural cuticle at v=0 and rounded tip at v=1
            w_scale = math.sin(min(1.0, (0.14 + v * 0.86)) * math.pi * 0.88) * 0.90 + 0.14
            if v > 0.70:
                w_scale *= math.sqrt(max(0.04, 1.0 - ((v - 0.70) / 0.30) ** 2))
            u = u_norm * 2.0 - 1.0  # [-1..1]
            ang = u * 0.66 * w_scale
            # Follow the recessed dorsal nail bed cleanly with clearance so rough LOD never pokes through
            r_surf = rz_d * (0.945 - 0.09 * max(0.0, v - 0.62))
            dome = math.sin(min(1.0, v * 1.1) * math.pi * 0.9) * math.cos(u * math.pi * 0.45) * 0.00048
            return (
                start_c
                + axis * (v * nail_len)
                + right * (math.sin(ang) * nail_w * 0.68)
                + up * (math.cos(ang) * r_surf - 0.00025 + dome)
            )

        # The thumb's plate lay under the clay for 0.20 to 0.59 of its length from the root (MEASURED Dec 10, 2026),
        # so the nail's outline on show was the clay's cut and the picture's root and lower sides were never seen.
        # For each column across the plate the least v on show is found by rays along the plate's mean normal
        # against the clay (the standing file's with --clayFrom, else the clay just built), over the column and half
        # the way to each neighbour, and the column's rows run from just under there (NAIL_TUCK) to the tip. Every
        # new point lies on the old plate's own column (a straight run between two of its old points), so the plate
        # keeps its points, their order and its faces' ground, and ends where the clay begins. The four fingers'
        # plates are not under the clay and are left as they were, point for point.
        NAIL_TUCK = 0.008
        seated = clay_tree is not None and bone_name == "thumb-phalanx-distal"
        col_from = [0.0] * (seg_u + 1)
        if seated:
            base = [[plate_pt(iu / float(seg_u), iv / float(seg_v)) for iv in range(seg_v + 1)] for iu in range(seg_u + 1)]

            def on_col(iu, v):
                x = min(max(v, 0.0), 1.0) * seg_v
                i0 = min(int(x), seg_v - 1)
                t_ = x - i0
                return base[iu][i0] * (1.0 - t_) + base[iu][i0 + 1] * t_

            mean_n = np.zeros(3)
            for iu in range(seg_u):
                for iv in range(seg_v):
                    nn = np.cross(base[iu + 1][iv] - base[iu][iv], base[iu][iv + 1] - base[iu][iv])
                    mean_n += nn * (1.0 if float(nn @ up) > 0.0 else -1.0)
            mean_n = unit(mean_n)

            def first_shown(u_s):
                c0 = min(int(u_s), seg_u - 1)
                tu = u_s - c0
                for k in range(0, 181):
                    vv = k * 0.005
                    pt = on_col(c0, vv) * (1.0 - tu) + on_col(c0 + 1, vv) * tu + up * thick + mean_n * 2e-5
                    if clay_tree.ray_cast(Vector(pt), Vector(mean_n), 0.02)[0] is None:
                        return vv
                return 0.9

            own = [first_shown(float(iu)) for iu in range(seg_u + 1)]
            for iu in range(seg_u + 1):
                near = max(first_shown(min(max(iu + d, 0.0), float(seg_u))) for d in (-0.5, -0.25, 0.0, 0.25, 0.5))
                col_from[iu] = max(0.0, near - NAIL_TUCK)
            print(f"[nails] {side} thumb's plate: the clay's cut at each column {[round(c, 3) for c in own]}; rows start at v {[round(c, 3) for c in col_from]}")

        grid_top = []
        grid_bot = []
        v_indices = []
        for iv in range(seg_v + 1):
            v = iv / float(seg_v)
            row_t = []
            row_b = []
            for iu in range(seg_u + 1):
                u_norm = iu / float(seg_u)
                pt_base = on_col(iu, col_from[iu] + v * (1.0 - col_from[iu])) if seated else plate_pt(u_norm, v)
                vt = bm.verts.new(Vector(pt_base + up * thick))
                vb = bm.verts.new(Vector(pt_base - up * (thick * 0.45)))
                row_t.append((vt, u_norm, v))
                row_b.append((vb, u_norm, v))
            grid_top.append(row_t)
            grid_bot.append(row_b)

        for iv in range(seg_v):
            for iu in range(seg_u):
                a, ua, va = grid_top[iv][iu]
                b, ub, vb = grid_top[iv][iu + 1]
                c, uc, vc = grid_top[iv + 1][iu + 1]
                d, ud, vd = grid_top[iv + 1][iu]
                ft = bm.faces.new((a, b, c, d))
                for lp, uv in zip(ft.loops, [(ua, va), (ub, vb), (uc, vc), (ud, vd)]):
                    lp[uv_layer].uv = uv
                ab, _, _ = grid_bot[iv][iu]
                bb, _, _ = grid_bot[iv][iu + 1]
                cb, _, _ = grid_bot[iv + 1][iu + 1]
                db, _, _ = grid_bot[iv + 1][iu]
                fb = bm.faces.new((ab, db, cb, bb))
                for lp in fb.loops:
                    lp[uv_layer].uv = (0.5, 0.05)

        # Stitch outer border
        for iu in range(seg_u):
            f0 = bm.faces.new((grid_top[0][iu][0], grid_bot[0][iu][0], grid_bot[0][iu + 1][0], grid_top[0][iu + 1][0]))
            f1 = bm.faces.new((grid_top[-1][iu + 1][0], grid_bot[-1][iu + 1][0], grid_bot[-1][iu][0], grid_top[-1][iu][0]))
            for f in (f0, f1):
                for lp in f.loops:
                    lp[uv_layer].uv = (0.5, 0.1)
        for iv in range(seg_v):
            f2 = bm.faces.new((grid_top[iv + 1][0][0], grid_bot[iv + 1][0][0], grid_bot[iv][0][0], grid_top[iv][0][0]))
            f3 = bm.faces.new((grid_top[iv][-1][0], grid_bot[iv][-1][0], grid_bot[iv + 1][-1][0], grid_top[iv + 1][-1][0]))
            for f in (f2, f3):
                for lp in f.loops:
                    lp[uv_layer].uv = (0.1, 0.5)

        # The top's rim points are the wall's too, so their normals were the mean of the top's and the wall's faces:
        # 38 to 48 degrees off the surface's own at the outer rows (MEASURED Dec 10, 2026). While the thumb's root lay
        # under the clay that was never seen; now the plate ends where the clay begins, and on the page the root's
        # rim read 0.39 to 0.48 of the plate's light where the picture's line is 0.54 (that the lean is the cause
        # was not measured apart). The thumb's top is cut from its wall for the normals (an edge marked sharp; no
        # point moves, none is added to the file).
        if seated:
            rim = [(grid_top[0][iu][0], grid_top[0][iu + 1][0]) for iu in range(seg_u)]
            rim += [(grid_top[-1][iu][0], grid_top[-1][iu + 1][0]) for iu in range(seg_u)]
            rim += [(grid_top[iv][0][0], grid_top[iv + 1][0][0]) for iv in range(seg_v)]
            rim += [(grid_top[iv][-1][0], grid_top[iv + 1][-1][0]) for iv in range(seg_v)]
            for va_, vb_ in rim:
                bm.edges.get((va_, vb_)).smooth = False

        bm.verts.index_update()
        bm.verts.ensure_lookup_table()
        for row in grid_top + grid_bot:
            for vtx, _, _ in row:
                v_indices.append(vtx.index)
        nail_bone_tags.append((bone_name, v_indices))

    for i, fname in enumerate(FINGER_NAMES):
        add_nail(
            joints[f"{fname}-phalanx-distal"],
            joints[f"{fname}-tip"],
            FINGER_RX[i][2],
            FINGER_RZ[i][2],
            f"{fname}-phalanx-distal",
            fan_x=FINGER_FAN_X[i],
        )
    t = 1.0 if side == "left" else -1.0
    th_up = unit([t * 0.42, -0.18, 0.89])
    add_nail(
        joints["thumb-phalanx-distal"],
        joints["thumb-tip"],
        THUMB_RX[2],
        THUMB_RZ[2],
        "thumb-phalanx-distal",
        up_dir=th_up,
        fan_x=0.0,
    )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(f"{side}_hand_nails_mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(f"{side}_hand_nails", mesh)
    bpy.context.collection.objects.link(obj)
    for p in obj.data.polygons:
        p.use_smooth = True

    for bname, idxs in nail_bone_tags:
        vg = obj.vertex_groups.get(bname) or obj.vertex_groups.new(name=bname)
        vg.add(idxs, 1.0, "REPLACE")

    return obj


# ---------------------------------------------------------------------------
# Build Sculpted Denim Cuff, Overlapping Placket, Frayed Edge & Brass Button
# ---------------------------------------------------------------------------
# How far round from the sleeve's long seam (as a share of the whole turn) its one unclosed fold is faded out.
SEAM_CLOSE_U = 0.08
# How far up the arm from the wrist the sleeve goes, metres (src/hands/sleeve.ts keeps the same number and
# tests/hands.sleeve-end.test.ts reads it off the built files), and the size its folds keep past its first part.
SLEEVE_FAR_END_M = 0.52
SLEEVE_FAR_FOLD = 1.0
# How far the cuff's hem stands proud of the sleeve under it, metres, and over how much of the sleeve from the hem
# its gathers and wrinkles come in (tests/hands.cuff-hem.test.ts reads the step off the built files).
HEM_STEP_M = 0.0022
SLEEVE_GATHER_IN_M = 0.020
# Where the cuff's placket and its brass button lie round the wrist: turned this many of the rough tier's 28 strips
# from the thumb's side onto the back of the wrist (9 strips: the placket's line 6.3 degrees short of the back's
# middle by the cloth's own count round, the button's middle 9.2 degrees short of it as the eye measures round the
# arm; 12 strips, 43.2 degrees past it, stood the right button edge on at the sleeve's outline from the seat), and
# how far behind the cuff's edge at the hand the button's middle is, metres (tests/hands.cuff-button.test.ts reads
# the button's place off the built files).
PLACKET_TURN_STRIPS = 9
BUTTON_BEHIND_HEM_M = 0.024


def _smooth01(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3.0 - 2.0 * x)


def build_denim_cuff(side, level):
    """
    Both cuffs extend right up to the base of the palm (y_start = +0.004 m) to hide
    the wrist join as in H3-H5 (kit/03 line 117).
    On the left wrist, the dorsal cuff lip gently arches back (~-0.008 m) and lifts
    slightly over the proximal watch case/strap so the watch sits right at the cuff's
    edge (kit/02 line 133): covered/partially covered in H3-H5 poses, clearly readable
    when the wrist is turned toward the face, with zero mesh clipping!
    """
    t = 1.0 if side == "left" else -1.0
    y_start_base = -0.001  # right at base of palm -> web-to-cuff ~88 mm matching H3!
    cuff_len = 0.048       # 48 mm tall denim jacket cuff band (matching H3/H4)
    sleeve_end = -0.285

    segs_u = 56 if level == "film" else 28
    rings_cuff = 12 if level == "film" else 6
    rings_sleeve = 30 if level == "film" else 14

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Profile stations: (dy_from_start, rx, rz, v_uv, region)
    # region: "inner" | "lip" | "cuff" | "seam" | "sleeve"
    profile = [
        # 1. Inner cuff lining tucked 14 mm inside so opening has real thick cloth wall
        (-0.015, 0.0330, 0.0210, 0.001, "inner"),
        (-0.003, 0.0365, 0.0235, 0.004, "inner"),
        # 2. Softly rolled / turned outer top cuff edge (H3 soft cloth edge, NOT hard cylinder!)
        (0.0012, 0.0398, 0.0268, 0.007, "lip"),
        (0.0002, 0.0422, 0.0288, 0.011, "lip"),
        (-0.0022, 0.0434, 0.0298, 0.015, "lip"),
    ]
    # 3. Turned denim cuff band (soft pillowed band slightly flared toward the turned lower hem)
    for k in range(1, rings_cuff + 1):
        u = k / float(rings_cuff)
        dy = -0.003 - u * (cuff_len - 0.003)
        # Soft cloth fullness + gentle outward flare at the turned lower band edge (matching H3!)
        bulge = math.sin(u * math.pi) * 0.0014 + (u ** 2.2) * 0.0022
        rx = 0.0430 + bulge
        rz = 0.0294 + bulge
        v_uv = 0.016 + u * 0.170
        profile.append((dy, rx, rz, v_uv, "cuff"))

    # 4. The cuff's turned hem over the sleeve. The hem stands HEM_STEP_M proud of the sleeve under it: two layers of
    # denim, as on H3 and H5, where the dark line under the hem is 0.008 to 0.027 of the sleeve's width (seam_measure.py
    # on /tmp copies). It was a step of 6.2 mm (45.6 mm down to a tuck at 39.4 mm) whose face is turned to the player's
    # eyes: from his seat it read as a dark band 0.044 to 0.074 of the sleeve's width (tests/hands.cuff-hem.test.ts).
    hem_rx, hem_rz = 0.0456, 0.0320
    under_rx, under_rz = hem_rx - HEM_STEP_M, hem_rz - HEM_STEP_M
    profile.append((-cuff_len - 0.0018, hem_rx, hem_rz, 0.188, "seam"))
    profile.append((-cuff_len - 0.0038, hem_rx - 0.0006, hem_rz - 0.0006, 0.192, "seam"))
    profile.append((-cuff_len - 0.0045, under_rx, under_rz, 0.196, "seam"))
    profile.append((-cuff_len - 0.0075, under_rx, under_rz, 0.204, "sleeve"))

    # 5. Main forearm sleeve with rich sculpted gathers & diagonal denim wrinkles (matching H3!)
    y_seam_abs = abs(y_start_base - cuff_len - 0.0075)
    sleeve_span = abs(sleeve_end) - y_seam_abs
    for k in range(1, rings_sleeve + 1):
        u = k / float(rings_sleeve)
        dy = -cuff_len - 0.0075 - u * sleeve_span
        # from the ring under the hem out to the same far end as before (56.0 by 42.0 mm)
        rx = under_rx + (0.0560 - under_rx) * (u ** 0.85)
        rz = under_rz + (0.0420 - under_rz) * (u ** 0.85)
        v_uv = 0.206 + u * 0.794
        profile.append((dy, rx, rz, v_uv, "sleeve"))

    # 6. The sleeve goes on up the arm to SLEEVE_FAR_END_M from the wrist, so that its end stays outside the player's
    # view when he reaches across the table (ruling B417, 2a). The part up to `sleeve_end` is as it was, ring for ring.
    # The cloth's picture starts its strip again at the ring the first part ends on and runs the same way up the arm
    # (FAR_STRIP_FROM to 1; above, by the picture's slow fields), so neither tier needs a second picture and the
    # twill's lines keep their way. The far part is 23.5 cm for a strip of 22.8 cm: its ribs lie 3 % longer along the
    # arm than the forearm's. The folds go on at `SLEEVE_FAR_FOLD` of their size
    # in the film tier; the rough tier has one ring at the far end and no fold there (its triangles are ruled).
    far_span = SLEEVE_FAR_END_M - abs(sleeve_end)
    rings_far = 16 if level == "film" else 1
    far_fold_of = {}
    strip_again_at = len(profile) - 1   # the ring whose faces above take the strip from its start again
    for k in range(1, rings_far + 1):
        u = k / float(rings_far)
        dy = -cuff_len - 0.0075 - sleeve_span - u * far_span
        along = far_span * u / sleeve_span          # in lengths of the first part of the sleeve
        v_uv = FAR_STRIP_FROM + (1.0 - FAR_STRIP_FROM) * u
        far_fold_of[len(profile)] = (1.0 + along, SLEEVE_FAR_FOLD if level == "film" else 0.0)
        profile.append((dy, 0.0560, 0.0420, v_uv, "sleeve"))

    # The placket (the sheet's u = 0.50) and the brass button lie on the back of the cuff, at its middle: H5 shows
    # the right cuff's button on the top of the cuff from the seat.
    # Before, they lay on the thumb's side, 32 degrees toward the palm, and from the eyes at rest the button was a
    # sliver at the frame's lower edge (MEASURED Dec 6, 2026: 115 px of brass on the rough tier, 61 px on film,
    # against 700 px in H5). The thumb's side is +x on the left hand (t > 0) and -x on the right.
    #
    # The cloth is turned round the arm by a whole number of its strips (PLACKET_TURN_STRIPS of the rough tier's 28,
    # twice as many of the film tier's 56), so its points stand at the same angles round the arm as they stood: the
    # page reads the cuff's lip by the angle (src/hands/clay-pose.ts, cuffLip, 24 places round the arm), and a turn
    # by a part of a strip left a place at the back of the right arm with no point of the lip in it (MEASURED on a
    # trial at 35 degrees: a blade of cloth drawn forward over the back of the right hand).
    placket_turn = 2.0 * math.pi * PLACKET_TURN_STRIPS / 28.0
    th_placket = (-math.radians(32.0) + placket_turn) if t > 0 else (math.pi + math.radians(32.0) - placket_turn)

    ring_verts = []
    for idx_r, (dy, rx, rz, v_uv, region) in enumerate(profile):
        rv = []
        for s in range(segs_u + 1):
            u_frac = s / float(segs_u)
            th = (u_frac - 0.5) * 2.0 * math.pi + th_placket
            cx = math.cos(th)
            cz = math.sin(th)

            y_local = y_start_base + dy
            rad_x = rx
            rad_z = rz
            if side == "left" and region == "inner":
                rad_x = max(rad_x, LEFT_LINING_CLEAR_M[0])
                rad_z = max(rad_z, LEFT_LINING_CLEAR_M[1])

            # Left cuff: smoothly drape over the proximal watch strap/case on the dorsal side (cz > 0)
            # without clipping the watch dial or bezel!
            if side == "left" and cz > 0.0:
                dorsal_w = cz ** 1.6  # peaks at top dorsal center (cz = +1)
                # Arch dorsal lip back (WATCH_LIP_BACK_M at peak) so watch sits right at the cuff edge
                cuff_fade_y = max(0.0, 1.0 - max(0.0, -dy) / 0.085)
                y_local -= WATCH_LIP_BACK_M * dorsal_w * cuff_fade_y
                # Lift cuff radially over the watch strap/back bezel (+4.2 mm at cuff lip)
                if region in ("lip", "cuff", "seam"):
                    rad_z += 0.0044 * dorsal_w
                    rad_x += 0.0018 * dorsal_w
                elif region == "inner":
                    rad_z += 0.0038 * dorsal_w
                elif region == "sleeve":
                    # the sleeve under the hem is lifted with it and comes down over SLEEVE_GATHER_IN_M, so the hem's
                    # step is the same round the whole wrist (it stood 4.4 mm higher here, 10.5 mm in all)
                    keep = 1.0 - _smooth01((-dy - cuff_len - 0.0075) / SLEEVE_GATHER_IN_M)
                    rad_z += 0.0044 * dorsal_w * keep
                    rad_x += 0.0018 * dorsal_w * keep

            # Real sculpted 3D geometry for the turned cuff band, soft edges, placket overlap & sleeve wrinkles
            fold = 0.0
            if region == "lip":
                # Soft organic cloth undulation along the rolled top cuff edge
                y_local += math.sin(th * 5.0 + 0.7) * 0.0011 + math.cos(th * 11.0) * 0.00045
                fold += math.sin(th * 4.0 + 0.4) * 0.0009 + math.cos(th * 9.0) * 0.00045
            if region in ("lip", "cuff", "seam"):
                # Subtle organic cloth softness around the turned cuff band (breaks rigid cylinder look!)
                fold += math.sin(th * 3.0 + dy * 28.0 + 0.6) * 0.0009 + math.cos(th * 5.0 - dy * 18.0) * 0.0005
                if region == "seam":
                    y_local += math.sin(th * 4.0 + 1.1) * 0.0010 + math.cos(th * 7.0) * 0.0005
                # Asymmetric overlapping 3D cuff placket flap centered around u = 0.50 (outer wrist)
                if 0.462 <= u_frac <= 0.548:
                    if u_frac < 0.474:
                        step = (u_frac - 0.462) / 0.012
                        fold += (step * step * (3.0 - 2.0 * step)) * 0.0028
                    elif u_frac <= 0.532:
                        fold += 0.0028
                    else:
                        step = 1.0 - (u_frac - 0.532) / 0.016
                        fold += (step * step * (3.0 - 2.0 * step)) * 0.0028
            elif region == "sleeve":
                sl_t = max(0.0, (v_uv - 0.20) / 0.80)
                far = far_fold_of.get(idx_r)
                if far is not None:
                    sl_t = far[0]
                # Pronounced H3 cloth gathers tucked into the cuff seam + strong diagonal denim sleeve wrinkles!
                gather = math.exp(-sl_t / 0.22) * (math.sin(th * 5.0 + 0.5) * 0.0026 + math.cos(th * 8.0 - 0.3) * 0.0015)
                diag1 = math.sin(th * 2.0 + sl_t * 14.0 + 0.4) * 0.0046 * (0.35 + 0.65 * sl_t)
                diag2 = math.sin(th * 3.0 - sl_t * 19.0 + 1.6) * 0.0032 * (0.30 + 0.70 * sl_t)
                cross_f = math.cos(sl_t * 26.0 + th * 1.5) * 0.0026 * (0.35 + 0.65 * math.sin(sl_t * math.pi))
                # th * 1.5 does not come round to itself after a whole turn: at the sleeve's long seam (u = 0 and
                # u = 1, the same place) this fold stood at +c on one side and -c on the other, so the seam gaped
                # in a row of lens-shaped slits up to 5.9 mm wide and the sleeve's dark inside showed through them.
                # The fold is brought to nothing on both sides of the seam, over SEAM_CLOSE_U of the way round.
                cross_f *= _smooth01(u_frac / SEAM_CLOSE_U) * _smooth01((1.0 - u_frac) / SEAM_CLOSE_U)
                if far is not None:
                    # past the first part the folds keep their run and stand at one size (the sums above grow with sl_t)
                    diag1 = math.sin(th * 2.0 + sl_t * 14.0 + 0.4) * 0.0046
                    diag2 = math.sin(th * 3.0 - sl_t * 19.0 + 1.6) * 0.0032
                    cross_f = math.cos(sl_t * 26.0 + th * 1.5) * 0.0026 * 0.35
                    cross_f *= _smooth01(u_frac / SEAM_CLOSE_U) * _smooth01((1.0 - u_frac) / SEAM_CLOSE_U)
                    fold += (diag1 + diag2 + cross_f) * far[1]
                else:
                    # Under the hem the sleeve keeps the cuff's own soft shape (and the placket's lift), and its gathers
                    # and wrinkles come in over SLEEVE_GATHER_IN_M up the arm. At their full size on the first ring
                    # (up to 6 mm in and out) they opened the step under the hem to 10 mm in places and stood the
                    # sleeve proud of the hem in others.
                    g = _smooth01((-dy - cuff_len - 0.0075) / SLEEVE_GATHER_IN_M)
                    dy_h = -cuff_len - 0.0045
                    hem_fold = math.sin(th * 3.0 + dy_h * 28.0 + 0.6) * 0.0009 + math.cos(th * 5.0 - dy_h * 18.0) * 0.0005
                    if 0.462 <= u_frac <= 0.548:
                        if u_frac < 0.474:
                            step = (u_frac - 0.462) / 0.012
                            hem_fold += (step * step * (3.0 - 2.0 * step)) * 0.0028
                        elif u_frac <= 0.532:
                            hem_fold += 0.0028
                        else:
                            step = 1.0 - (u_frac - 0.532) / 0.016
                            hem_fold += (step * step * (3.0 - 2.0 * step)) * 0.0028
                    fold += (gather + diag1 + diag2 + cross_f) * g + hem_fold * (1.0 - g)

            x = cx * (rad_x + fold)
            z = cz * (rad_z + fold) - 0.002
            if s == segs_u:
                # The last point of a ring is its first point again (the texture's seam): one vertex, not two that
                # happen to lie together, so the cloth is one closed skin there and its normals run smoothly across.
                first = rv[0][0]
                gap = (Vector((x, y_local, z)) - first.co).length
                if gap > 1e-6:
                    raise RuntimeError(f"cuff seam open by {gap * 1000:.3f} mm at ring {idx_r} ({region})")
                rv.append((first, u_frac, v_uv))
            else:
                rv.append((bm.verts.new(Vector((x, y_local, z))), u_frac, v_uv))
        ring_verts.append(rv)

    for i in range(len(ring_verts) - 1):
        rA, rB = ring_verts[i], ring_verts[i + 1]
        for s in range(segs_u):
            v0, u0, va = rA[s]
            v1, u1, _ = rA[s + 1]
            v2, u2, vb = rB[s + 1]
            v3, u3, _ = rB[s]
            if i == strip_again_at:
                va = FAR_STRIP_FROM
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

    vg = cuff_obj.vertex_groups.new(name="wrist")
    vg.add(list(range(len(cuff_obj.data.vertices))), 1.0, "REPLACE")

    # Antique Brass Tack Button seated on the raised outer-wrist cuff placket (H3 & H4)
    bm_btn = bmesh.new()
    # 15 mm across. The approved pictures hold the button at 0.16 of the cuff's width (H4) and 0.215 and 0.225 of the
    # wrist's (H4, H5): 14.2, 15.0 and 15.7 mm on this cuff (88.8 mm) and wrist (69.8 mm). It stood at 12 mm
    # (tests/hands.cuff-button.test.ts, row 5).
    btn_r = 0.0075
    btn_segs = 22 if level == "film" else 12
    # A flat disc with a rounded shoulder (ruling B2505, 6: "ours a dome ... against the copy's flat disc"). It was a
    # cone 2.8 mm deep under a dome that rose 0.74 mm over its outer quarter, with a boss at its middle: 3.78 mm from
    # underside to top, and from the seat a wall as high as a fifth of its width, in shade. Now: a top that is flat
    # out to 0.8 of the radius, a shoulder that falls 0.75 mm from there to the edge, and under the edge a wall
    # that leans in to a foot 0.8 of the radius wide (from the seat the wall is seen at a slant and less of it):
    # 2.7 mm in all. The same three shapes with the same counts of points and triangles (swap_cloth.py carries a part
    # only when its counts stand): the cone is the wall, the first ellipsoid's rings are set on the top's and the
    # shoulder's line (BTN_LINE: share of the radius, height), the second lies inside the disc, unseen.
    # tests/hands.cuff-button.test.ts holds the height and the top's rise; its row 3 (the top 2 mm or more over the
    # cloth as the page seats it) is why the disc is not thinner: at 2.6 mm the film's left hand read 2.00.
    #
    # THE RIM (rulings B2840, 1 and 2; B2971, 4: "the cuff's button a flat dark oval ... that reads as a hole", "a
    # plain brown disc where the copy has a rim"). The disc's line had no rim: flat to 0.8 of the radius and a
    # shoulder from there. Now a rim stands round a sunk face: the face is flat out to BTN_FACE_SHARE of the radius
    # and lies BTN_LIP (0.5 mm) under the rim's crest; at its edge a groove falls BTN_GROOVE (0.25 mm) more over
    # 0.45 mm, and from the groove's foot a slope 0.75 mm wide rises to the crest (MEASURED without the groove: the
    # slope's open share reads 0.94 against the face's 0.98, too little to tell a ring from the seat);
    # the crest runs from 0.80 to 0.93 of the radius (1 mm) at the height the top had (so the button's height, its
    # top over the cloth and its width are as they were); a rounded shoulder falls from there to the edge at
    # 0.75 mm and a wall straight down to 0.5 mm, over the cone's upper edge. Why these widths: with the watch up
    # the button is about 28 px across from the seat at 1360 px (MEASURED), 0.5 mm to a pixel; a lip 0.25 mm high
    # and 0.6 mm wide, tried first, read as one pixel a few levels lighter. The same seven rings: the one that lay
    # inside the disc, unseen, at 0.6 of the radius is now on the seen side.
    BTN_UNDER, BTN_EDGE, BTN_TOP = -0.0014, 0.00055, 0.0013
    BTN_FOOT_SHARE = 0.80
    BTN_LIP = 0.0005
    BTN_FACE_SHARE = 0.64
    BTN_FACE = BTN_TOP - BTN_LIP
    BTN_GROOVE = 0.00025
    BTN_LINE = ((BTN_FACE_SHARE, BTN_FACE), (0.70, BTN_FACE - BTN_GROOVE), (0.80, BTN_TOP), (0.93, BTN_TOP - 0.00003),
                (1.0, 0.00075), (1.0, 0.0005), (0.30, 0.0))
    bmesh.ops.create_cone(
        bm_btn,
        cap_ends=True,
        cap_tris=False,
        segments=btn_segs,
        radius1=btn_r * BTN_FOOT_SHARE,
        radius2=btn_r * 0.995,
        depth=BTN_EDGE - BTN_UNDER,
        matrix=Matrix.Translation((0.0, 0.0, 0.5 * (BTN_EDGE + BTN_UNDER))),
    )
    btn_rings, btn_top, btn_foot = add_ellipsoid_bm(bm_btn, (0.0, 0.0, 0.0), (btn_r, btn_r, 0.001), u_segs=btn_segs, v_segs=8)
    assert len(btn_rings) == len(BTN_LINE)
    for ring, (share, height) in zip(btn_rings, BTN_LINE):
        for iu, vert in enumerate(ring):
            th_b = 2.0 * math.pi * (iu / float(btn_segs))
            vert.co = Vector((btn_r * share * math.cos(th_b), btn_r * share * math.sin(th_b), height))
    btn_top.co = Vector((0.0, 0.0, BTN_FACE))
    btn_foot.co = Vector((0.0, 0.0, 0.0))
    add_ellipsoid_bm(bm_btn, (0.0, 0.0, -0.0005), (btn_r * 0.30, btn_r * 0.30, 0.0004), u_segs=btn_segs, v_segs=6)
    cx_b, cz_b = math.cos(th_placket), math.sin(th_placket)
    rx_b, rz_b = 0.0468, 0.0332
    btn_pos = Vector((cx_b * rx_b, y_start_base - BUTTON_BEHIND_HEM_M, cz_b * rz_b - 0.002))
    btn_nrm = Vector((cx_b / rx_b, 0.0, cz_b / rz_b)).normalized()
    M_btn = Matrix.Translation(btn_pos) @ btn_nrm.to_track_quat("Z", "Y").to_matrix().to_4x4()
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
# Build 1980s Wristwatch Seated Right at the Left Cuff Edge
# ---------------------------------------------------------------------------
def build_wristwatch(level):
    """
    Keep the approved watch design (round cream dial, brass case, dark leather strap),
    now seated at the left cuff's edge (WATCH_CENTER_B, above):
    - Proximal lug/strap tucks cleanly under the lifted dorsal cuff lip (zero clipping);
    - Covered/partially covered in H3-H5 poses, clearly readable when wrist is turned to face!
    """
    wc = WATCH_CENTER_B
    segs = 32 if level == "film" else 18

    # 1. Dark Leather Strap wrapping cleanly around the clay wrist at y_b = wc[1]
    bm_s = bmesh.new()
    uv_s = bm_s.loops.layers.uv.new("UVMap")
    strap_w = 0.0175
    strap_t = 0.0030
    rx_in, rz_in = 0.0345, 0.0195
    rx_out, rz_out = rx_in + strap_t, rz_in + strap_t
    z_off = -0.002
    s_segs = 36 if level == "film" else 20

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

    # 2. Round Brass Watch Case, Bezel, Lugs, Crown, and Buckle
    bm_c = bmesh.new()
    case_r = 0.0158  # 31.6 mm classic 1980s wristwatch diameter
    case_h = 0.0072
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
            M_lug = Matrix.Translation(Vector((wc[0] + sx * (case_r + 0.0020), wc[1] + sy * 0.0086, wc[2] - 0.0012)))
            M_lug = M_lug @ Matrix.Diagonal((0.0060, 0.0030, 0.0044, 1.0))
            bmesh.ops.create_cube(bm_c, size=1.0, matrix=M_lug)

    # Crown on the +Y (finger-side) edge of the watch case
    M_crown = Matrix.Translation(Vector((wc[0], wc[1] + case_r + 0.0018, wc[2]))) @ Euler((math.pi * 0.5, 0.0, 0.0), "XYZ").to_matrix().to_4x4()
    bmesh.ops.create_cone(bm_c, cap_ends=True, cap_tris=False, segments=14, radius1=0.0024, radius2=0.0024, depth=0.0032, matrix=M_crown)

    # Small brass buckle on underside of wrist (-Z, tucked inside cuff)
    # (1 mm wider than the strap and 2 mm deep, so that it lies wholly behind the cuff's rim and inside its lining)
    M_buck = Matrix.Translation(Vector((wc[0], wc[1], z_off - rz_out - 0.0010))) @ Matrix.Diagonal((0.011, strap_w + 0.001, 0.0020, 1.0))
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

    # 3. Round Cream Watch Dial Disc (12 o'clock oriented toward -X so upright when turned to face)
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

    add_bone("wrist", joints["wrist"], [0.0, 0.030, 0.0], None, roll_ref=(0.0, 0.0, 1.0))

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

    vgs = {}
    for bname in joints.keys():
        vgs[bname] = clay_obj.vertex_groups.new(name=bname)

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

    digit_dists = np.full((n_v, 5), 1e9, dtype=np.float64)
    _, d_t0 = seg_closest(co, th0, th1)
    _, d_t1 = seg_closest(co, th1, th2)
    _, d_t2 = seg_closest(co, th2, th3)
    digit_dists[:, 0] = np.minimum(d_t0, np.minimum(d_t1, d_t2))

    for fi, (_, _, p1, p2, p3, p4) in enumerate(f_chains):
        # Match fanned finger mesh centerlines so Voronoi boundary stays cleanly in the air gap
        # between adjacent fingers (guarantees ZERO cross-finger triangles!)
        fx = t * FINGER_FAN_X[fi]
        q1 = p1
        q2 = p2 + np.array([fx * (0.33 ** 0.90), 0.0, 0.0])
        q3 = p3 + np.array([fx * (0.67 ** 0.90), 0.0, 0.0])
        q4 = p4 + np.array([fx, 0.0, 0.0])
        _, d1 = seg_closest(co, q1, q2)
        _, d2 = seg_closest(co, q2, q3)
        _, d3 = seg_closest(co, q3, q4)
        digit_dists[:, fi + 1] = np.minimum(d1, np.minimum(d2, d3))

    nearest_digit = np.argmin(digit_dists, axis=1)

    def smoothstep(e0, e1, x):
        s = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
        return s * s * (3.0 - 2.0 * s)

    for vi in range(n_v):
        p = co[vi]
        y = p[1]
        d_idx = int(nearest_digit[vi])

        if y < 0.012:
            vgs["wrist"].add([vi], 1.0, "REPLACE")
            continue

        if d_idx == 0 and (digit_dists[vi, 0] < 0.032) and (p[0] * t > 0.014):
            ax = unit(th3 - th0)
            s = float(np.dot(p - th0, ax))
            l0 = float(np.linalg.norm(th1 - th0))
            l1 = l0 + float(np.linalg.norm(th2 - th1))

            w_wrist = 1.0 - smoothstep(-0.006, 0.022, s)
            w_tmeta = (1.0 - w_wrist) * (1.0 - smoothstep(l0 - 0.009, l0 + 0.009, s))
            w_tprox = smoothstep(l0 - 0.009, l0 + 0.009, s) * (1.0 - smoothstep(l1 - 0.008, l1 + 0.008, s))
            w_tdist = smoothstep(l1 - 0.008, l1 + 0.008, s)
            weights = [
                ("wrist", w_wrist),
                ("thumb-metacarpal", w_tmeta),
                ("thumb-phalanx-proximal", w_tprox),
                ("thumb-phalanx-distal", w_tdist),
            ]
        elif y > abs(HAND["knuckleZ"]) + 0.002 and d_idx >= 1:
            fname, p0, p1, p2, p3, p4 = f_chains[d_idx - 1]
            y_mcp = p1[1]
            y_pip = p2[1]
            y_dip = p3[1]
            b0 = max(0.012, y_pip - y_mcp)
            b1 = max(0.008, y_dip - y_pip)
            mcp_s = y_mcp + min(0.011, b0 * 0.42)
            mcp_e = y_mcp + min(0.025, b0 * 0.85)
            r_pip = min(0.007, b0 * 0.32)
            r_dip = min(0.006, b1 * 0.35)
            w_wrist = 1.0 - smoothstep(mcp_s, mcp_e, y)
            w_prox = smoothstep(mcp_s, mcp_e, y) * (1.0 - smoothstep(y_pip - r_pip, y_pip + r_pip, y))
            w_mid = smoothstep(y_pip - r_pip, y_pip + r_pip, y) * (1.0 - smoothstep(y_dip - r_dip, y_dip + r_dip, y))
            w_dist = smoothstep(y_dip - r_dip, y_dip + r_dip, y)
            weights = [
                ("wrist", w_wrist),
                (f"{fname}-phalanx-proximal", w_prox),
                (f"{fname}-phalanx-intermediate", w_mid),
                (f"{fname}-phalanx-distal", w_dist),
            ]
        else:
            if p[0] * t > 0.018 and digit_dists[vi, 0] < 0.024:
                wt = 0.35 * (1.0 - smoothstep(0.012, 0.024, digit_dists[vi, 0]))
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
# Skinning Verification (0 warnings guarantee)
# ---------------------------------------------------------------------------
def verify_skinning(mesh_objs, arm_obj):
    bone_names = set(b.name for b in arm_obj.data.bones)
    warnings = []
    for obj in mesh_objs:
        vg_names = {vg.index: vg.name for vg in obj.vertex_groups}
        for v in obj.data.vertices:
            if len(v.groups) == 0:
                warnings.append(f"{obj.name}: vert {v.index} unweighted")
                break
            if len(v.groups) > 4:
                warnings.append(f"{obj.name}: vert {v.index} has {len(v.groups)} > 4 weights")
                break
            wsum = 0.0
            for g in v.groups:
                if vg_names.get(g.group) not in bone_names:
                    warnings.append(f"{obj.name}: unknown bone {vg_names.get(g.group)}")
                    break
                wsum += g.weight
            if abs(wsum - 1.0) > 1e-3:
                warnings.append(f"{obj.name}: vert {v.index} weight sum {wsum:.4f} != 1.0")
                break
    return warnings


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

    nails_obj = build_fingernails(side, joints, level, clay_obj)
    nails_obj.data.materials.append(mats["nail"])

    cuff_obj, btn_obj = build_denim_cuff(side, level)
    cuff_obj.data.materials.append(mats["denim"])
    btn_obj.data.materials.append(mats["brass"])

    mesh_objs = [clay_obj, nails_obj, cuff_obj, btn_obj]
    if side == "left":
        strap_obj, case_obj, dial_obj = build_wristwatch(level)
        strap_obj.data.materials.append(mats["watch_leather"])
        case_obj.data.materials.append(mats["watch_brass"])
        dial_obj.data.materials.append(mats["watch_dial"])
        mesh_objs.extend([strap_obj, case_obj, dial_obj])

    parts_tris = None
    if ROUGH_ONE:
        # One mesh, one material: every part's UVs go to its place on the sheet, then the parts are joined.
        sheet_mat = make_rough_sheet_material(generate_rough_sheet(tex_paths))
        parts = [(clay_obj, "clay"), (nails_obj, "nails"), (cuff_obj, "cuff"), (btn_obj, "button")]
        if side == "left":
            parts += [(strap_obj, "strap"), (case_obj, "case")]
        parts_tris = {}
        for obj, part in parts:
            parts_tris[part] = sum(len(p.vertices) - 2 for p in obj.data.polygons)
            _to_sheet(obj, part)
            obj.data.materials.clear()
            obj.data.materials.append(sheet_mat)
        whole = _join([o for o, _ in parts], f"{side}_hand")

        # What the lamp's shadow pass draws: a coarser clay hand and the cuff, the same bones.
        shadow_clay = build_clay_hand_mesh(side, joints, level, ROUGH_SHADOW_RATIO)
        assign_clay_weights(shadow_clay, side, joints)
        shadow_cuff, shadow_btn = build_denim_cuff(side, level)
        bpy.data.objects.remove(shadow_btn, do_unlink=True)
        for obj, part in ((shadow_clay, "clay"), (shadow_cuff, "cuff")):
            parts_tris["shadow " + part] = sum(len(p.vertices) - 2 for p in obj.data.polygons)
            _to_sheet(obj, part)
            obj.data.materials.clear()
            obj.data.materials.append(sheet_mat)
        shadow = _join([shadow_clay, shadow_cuff], f"{side}_hand_shadow")

        mesh_objs = [whole, shadow] + ([dial_obj] if side == "left" else [])
        for name in ("hand_clay", "hand_nail", "hand_denim", "hand_brass", "watch_case_metal", "watch_leather"):
            old = bpy.data.materials.get(name)
            if old is not None and old.users == 0:
                bpy.data.materials.remove(old)

    skin_warnings = verify_skinning(mesh_objs, arm_obj)
    if skin_warnings:
        raise RuntimeError(f"Skinning warnings on {side}.{level}: {skin_warnings}")

    for obj in mesh_objs:
        obj.parent = arm_obj
        mod = obj.modifiers.new("Armature", "ARMATURE")
        mod.object = arm_obj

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
        export_attributes=ROUGH_ONE,
    )
    if ROUGH_ONE:
        add_shine_to_glb(out_glb, os.path.join(TEX_DIR, "rough_sheet_shine.png"), os.path.join(TEX_DIR, "rough_sheet_shine_colour.png"))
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
        "skinningWarnings": len(skin_warnings),
        "perMesh": per_mesh,
        "parts": parts_tris,
        "seconds": round(elapsed, 2),
        "blender": bpy.app.version_string,
    }
    print(f"[hands] {side}.{level}: {total_tris} tris, {len(mesh_objs)} meshes, {len(arm_obj.data.bones)} bones, 0 skinning warnings, {rec['kb']} KB ({elapsed:.1f}s)")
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

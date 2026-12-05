"""Deterministic procedural PBR texture generator for the VR Poker table (Pass 1).

Generates albedo (sRGB), normal (tangent-space RGB), and roughness (grayscale)
arrays using pure numpy with fixed seeds. No external files or randomness.
"""

from __future__ import annotations

import math
import numpy as np


def _value_noise_2d(h: int, w: int, grid_y: int, grid_x: int, seed: int, tile_x: bool = True, tile_y: bool = True) -> np.ndarray:
    """Smooth bilinear/quintic value noise on an (h, w) array."""
    rng = np.random.default_rng(seed)
    g = rng.random((grid_y, grid_x), dtype=np.float32)

    ys = np.linspace(0.0, grid_y, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0.0, grid_x, w, endpoint=False, dtype=np.float32)

    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    fy = ys - y0
    fx = xs - x0

    # Quintic smoothstep
    fy = fy * fy * fy * (fy * (fy * 6.0 - 15.0) + 10.0)
    fx = fx * fx * fx * (fx * (fx * 6.0 - 15.0) + 10.0)

    if tile_y:
        y1 = (y0 + 1) % grid_y
        y0 = y0 % grid_y
    else:
        y1 = np.minimum(y0 + 1, grid_y - 1)
    if tile_x:
        x1 = (x0 + 1) % grid_x
        x0 = x0 % grid_x
    else:
        x1 = np.minimum(x0 + 1, grid_x - 1)

    v00 = g[y0[:, None], x0[None, :]]
    v10 = g[y0[:, None], x1[None, :]]
    v01 = g[y1[:, None], x0[None, :]]
    v11 = g[y1[:, None], x1[None, :]]

    top = v00 + (v10 - v00) * fx[None, :]
    bot = v01 + (v11 - v01) * fx[None, :]
    return top + (bot - top) * fy[:, None]


def _fbm(h: int, w: int, octaves: list[tuple[int, int, float]], seed: int, tile_x: bool = True, tile_y: bool = True) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    total = 0.0
    for idx, (gy, gx, amp) in enumerate(octaves):
        acc += amp * _value_noise_2d(h, w, max(2, gy), max(2, gx), seed + idx * 7919, tile_x=tile_x, tile_y=tile_y)
        total += amp
    return acc / max(total, 1e-6)


def _height_to_normal(height: np.ndarray, strength: float, tile_x: bool = True, tile_y: bool = True) -> np.ndarray:
    """Convert a 2D height map [0..1] to an OpenGL tangent-space normal map [0..1] RGB."""
    if tile_x:
        dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5
    else:
        dx = np.gradient(height, axis=1)
    if tile_y:
        dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5
    else:
        dy = np.gradient(height, axis=0)

    nx = -dx * strength
    ny = dy * strength  # Flip Y for OpenGL/glTF tangent space (+Y = up in UV)
    nz = np.ones_like(height, dtype=np.float32)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgb = np.stack([(nx * inv) * 0.5 + 0.5, (ny * inv) * 0.5 + 0.5, (nz * inv) * 0.5 + 0.5], axis=-1)
    return np.clip(rgb, 0.0, 1.0)


def generate_felt_textures(size: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate felt albedo (sRGB 0..1), normal (0..1), and roughness (0..1).

    Planar UV maps (u, v) in [0, 1] -> room (x, z) in [-extent, +extent]
    where extent = feltRadius + 0.008 m (so felt is centered at UV (0.5, 0.5)).
    """
    seed = int(layout["seed"]) + 101
    felt_r = float(layout["table"]["feltRadiusM"])
    extent = felt_r + 0.008

    # Pixel coordinates in room space: u -> +x, v=0 -> +z (bottom), v=1 -> -z (top)
    u = np.linspace(0.0, 1.0, size, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)
    rx = (uu - 0.5) * (2.0 * extent)
    rz = (0.5 - vv) * (2.0 * extent)
    rr = np.sqrt(rx * rx + rz * rz)

    # Multi-scale baize felt fiber & patina
    broad = _fbm(size, size, [(6, 6, 0.50), (14, 14, 0.30), (32, 32, 0.20)], seed, tile_x=False, tile_y=False)
    med = _fbm(size, size, [(48, 48, 0.55), (112, 112, 0.45)], seed + 17, tile_x=False, tile_y=False)
    rng = np.random.default_rng(seed + 31)
    fine = rng.normal(0.0, 1.0, (size, size)).astype(np.float32)
    fine = np.clip(fine * 0.22 + 0.5, 0.0, 1.0)

    # Visible woven baize dotted grid (~5.8 mm pitch -> ~180 dots across felt so weave survives mipmapping at x4)
    weave_freq = 180.0
    wx = np.sin(uu * weave_freq * math.pi) ** 2
    wy = np.sin(vv * weave_freq * math.pi) ** 2
    # Crisp staggered wool baize dots + fine wool cross-fibers (matching V1 felt weave crop)
    wx2 = np.sin((uu * weave_freq + 0.5) * math.pi) ** 2
    wy2 = np.sin((vv * weave_freq + 0.5) * math.pi) ** 2
    weave = 0.52 * (wx * wy) + 0.48 * (wx2 * wy2)
    weave_fine = 0.5 * (np.sin(uu * 360.0 * math.pi) ** 2 * np.sin(vv * 360.0 * math.pi) ** 2)
    nap = 0.28 * fine + 0.18 * med + 0.44 * weave + 0.10 * weave_fine

    # Base cooler billiard-baize green (sRGB, calibrated to V1 felt_mid L 53 a -18 b 24 under main Join 37 light + G3 [1.13, 0.93, 0.93])
    c_mid = np.array([0.230, 0.372, 0.292], dtype=np.float32)
    c_worn = np.array([0.273, 0.426, 0.333], dtype=np.float32)
    c_dark = np.array([0.140, 0.245, 0.192], dtype=np.float32)

    wear_mask = np.clip((broad - 0.35) * 1.4, 0.0, 1.0)
    # Slightly lighter worn playing center & subtle pot disc
    center_wear = np.exp(-((rr / 0.34) ** 2)) * 0.32
    pot_r = float(layout["line"]["potDiscRadiusM"])
    pot_disc = np.clip(1.0 - (rr - (pot_r - 0.010)) / 0.018, 0.0, 1.0) * 0.10

    albedo = c_mid[None, None, :] * (1.0 - wear_mask[:, :, None] * 0.40) + c_worn[None, None, :] * (wear_mask[:, :, None] * 0.40)
    albedo += (c_worn - c_mid)[None, None, :] * (center_wear + pot_disc)[:, :, None]

    # Subtle mottled dark patina patches
    patina = np.clip((0.46 - broad) * 1.6, 0.0, 1.0) * 0.30
    albedo = albedo * (1.0 - patina[:, :, None]) + c_dark[None, None, :] * patina[:, :, None]

    # Tucked edge ambient occlusion where felt meets leather rail
    edge_ao = np.clip((rr - (felt_r - 0.036)) / 0.040, 0.0, 1.0) ** 1.6
    albedo *= (1.0 - 0.44 * edge_ao[:, :, None])

    # Fine nap + strong visible dotted weave color modulation (readable at x4, M153 4g)
    albedo *= (0.80 + 0.40 * nap[:, :, None])

    # Roughness & height base
    roughness = np.full((size, size), 0.93, dtype=np.float32) + (nap - 0.5) * 0.08
    height = 0.5 + (weave - 0.5) * 0.46 + (fine - 0.5) * 0.18 + (broad - 0.5) * 0.08

    # Dark stitch-bed groove + crisp needle-puncture holes at the ends of each stitch (24 per seat)
    line_r = float(layout["line"]["radiusM"])
    line_ring = np.exp(-(((rr - line_r) / 0.0045) ** 2))
    ang_room = np.arctan2(rx, rz)  # 0 toward player (+z)
    seat_mask = np.zeros_like(rr)
    needle_holes = np.zeros_like(rr)
    half_ang = math.radians(float(layout["line"]["halfAngleDeg"]))
    stitches = 24
    step = (2.0 * half_ang) / stitches
    dash_len = step * 0.52
    for center_deg in (0.0, 90.0, 180.0, -90.0):
        c_rad = math.radians(center_deg)
        d = np.arctan2(np.sin(ang_room - c_rad), np.cos(ang_room - c_rad))
        seat_mask = np.maximum(seat_mask, np.clip(1.0 - (np.abs(d) - half_ang) / 0.03, 0.0, 1.0))
        for k in range(stitches):
            a_mid = c_rad - half_ang + step * (k + 0.5)
            for a_end in (a_mid - dash_len * 0.5, a_mid + dash_len * 0.5):
                hx = math.sin(a_end) * line_r
                hz = math.cos(a_end) * line_r
                hd2 = (rx - hx) ** 2 + (rz - hz) ** 2
                needle_holes = np.maximum(needle_holes, np.exp(-hd2 / (0.0022 ** 2)))
    groove = line_ring * seat_mask
    albedo *= (1.0 - 0.18 * groove[:, :, None] - 0.45 * needle_holes[:, :, None])
    height -= 0.06 * groove + 0.24 * needle_holes

    # Whiskey drink rings & damp stains (matching V3/V1 wear)
    c_stain = np.array([0.055, 0.155, 0.088], dtype=np.float32)
    for idx, ring in enumerate(layout["drinkRings"]):
        dx = rx - float(ring["x"])
        dz = rz - float(ring["z"])
        dist = np.sqrt(dx * dx + dz * dz)
        rad = float(ring["r"])
        s = float(ring["strength"])
        # Irregular ring thickness + interior damp patch
        wobble = (broad - 0.5) * 0.006
        ring_band = np.exp(-(((dist - rad + wobble) / 0.0045) ** 2))
        interior = np.clip(1.0 - (dist - rad) / 0.012, 0.0, 1.0) * (0.25 + 0.35 * med)
        stain = np.clip((ring_band * 0.95 + interior * 0.45) * s, 0.0, 0.72)
        albedo = albedo * (1.0 - stain[:, :, None]) + c_stain[None, None, :] * stain[:, :, None]
        roughness -= stain * 0.16

    # Cigarette burns / char marks (M153 4g: jagged irregular charred holes, ash-grey inner rim, brown scorch halo)
    c_char = np.array([0.012, 0.010, 0.009], dtype=np.float32)
    c_ash_rim = np.array([0.185, 0.175, 0.155], dtype=np.float32)
    c_scorch = np.array([0.155, 0.100, 0.044], dtype=np.float32)
    for burn in layout["burns"]:
        bx = rx - float(burn["x"])
        bz = rz - float(burn["z"])
        th = math.radians(float(burn["angleDeg"]))
        ct, st = math.cos(th), math.sin(th)
        lx = bx * ct + bz * st
        lz = -bx * st + bz * ct
        ang_b = np.arctan2(lz, lx)
        # Irregular jagged perimeter from multi-harmonic angular + fbm perturbation
        jagged = (
            0.16 * np.sin(ang_b * 3.0 + float(burn["x"]) * 37.0)
            + 0.11 * np.cos(ang_b * 5.0 - float(burn["z"]) * 51.0)
            + 0.08 * np.sin(ang_b * 9.0 + 1.3)
            + (med - 0.5) * 0.42
            + (fine - 0.5) * 0.18
        )
        q = np.sqrt((lx / float(burn["rx"])) ** 2 + (lz / float(burn["rz"])) ** 2) + jagged
        strength = float(burn["strength"])
        halo = np.clip(1.0 - (q - 0.78) / 0.85, 0.0, 1.0) * 0.82 * strength
        ash_rim = np.exp(-(((q - 0.62) / 0.12) ** 2)) * 0.55 * strength
        core = np.clip(1.0 - (q - 0.46) / 0.22, 0.0, 1.0) * min(1.0, strength * 1.18)
        albedo = albedo * (1.0 - halo[:, :, None]) + c_scorch[None, None, :] * halo[:, :, None]
        albedo = albedo * (1.0 - ash_rim[:, :, None]) + c_ash_rim[None, None, :] * ash_rim[:, :, None]
        albedo = albedo * (1.0 - core[:, :, None]) + c_char[None, None, :] * core[:, :, None]
        height -= core * 0.55 - ash_rim * 0.08
        roughness = np.where(core > 0.25, np.minimum(roughness, 0.84), roughness)

    normal = _height_to_normal(height, strength=5.0, tile_x=False, tile_y=False)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.65, 0.98),
    }


def generate_rail_textures(width: int, height_px: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate dark red-brown padded leather rail textures (albedo, normal, roughness).

    U wraps around circumference [0, 1] (0 = +Z player center, increasing counter-clockwise toward +X).
    V runs across rail profile [0, 1] (0 = inner felt tuck, 0.48 = top crest, 1 = outer bottom tuck).
    """
    seed = int(layout["seed"]) + 202
    u = np.linspace(0.0, 1.0, width, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, height_px, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    # Isotropic fine leather grain with gentle worn patina (no streaky directional noise, M153 4d)
    broad = _fbm(height_px, width, [(6, 24, 0.55), (14, 56, 0.30), (28, 112, 0.15)], seed, tile_x=True, tile_y=False)
    pebble = _fbm(height_px, width, [(64, 256, 0.50), (128, 512, 0.50)], seed + 29, tile_x=True, tile_y=False)
    rng = np.random.default_rng(seed + 53)
    micro = np.clip(rng.normal(0.5, 0.12, (height_px, width)).astype(np.float32), 0.0, 1.0)

    # Red-brown leather palette (sRGB). Set from picture V1 as the page draws the rail today
    # (pass 20): on four patches of the rail the build was short of red, a* 13.7 to 17.7 against
    # V1's 20.5 to 25.6, so green and blue come down against red. The numbers before were
    # (0.276, 0.226, 0.190), (0.344, 0.287, 0.243), (0.126, 0.098, 0.079).
    # A first try at (0.300, 0.185, 0.180) drew green at 0.39 of red where V1 has 0.47 (three patches),
    # so green and blue sit between that try and the numbers before.
    c_base = np.array([0.315, 0.221, 0.213], dtype=np.float32)
    c_worn = np.array([0.400, 0.280, 0.262], dtype=np.float32)
    c_dark = np.array([0.120, 0.078, 0.070], dtype=np.float32)

    # Subtle crest patina; inner & outer tucks darken naturally
    crest = np.exp(-(((vv - 0.44) / 0.26) ** 2))
    tuck_dark = np.clip((0.15 - vv) / 0.15, 0.0, 1.0) ** 1.4 + np.clip((vv - 0.80) / 0.20, 0.0, 1.0) ** 1.4

    worn_mix = np.clip(crest * (0.24 + 0.28 * broad), 0.0, 1.0)
    albedo = c_base[None, None, :] * (1.0 - worn_mix[:, :, None]) + c_worn[None, None, :] * worn_mix[:, :, None]
    albedo *= (0.92 + 0.16 * pebble[:, :, None])
    albedo = albedo * (1.0 - 0.55 * tuck_dark[:, :, None]) + c_dark[None, None, :] * (0.55 * tuck_dark[:, :, None])

    # 8 radial leather panel seams (every 45 deg) with crisp recessed crease & clear double-row saddle stitching (M153 4d)
    panels = 8
    phase = (uu * panels) % 1.0
    dist_seam = np.minimum(phase, 1.0 - phase)
    seam_crease = np.exp(-((dist_seam / 0.0080) ** 2))
    # Subtle puckering ripples near seams
    pucker = np.exp(-((dist_seam / 0.036) ** 2)) * np.sin(vv * math.pi * 16.0) * 0.12
    # Clearly legible double-row saddle stitching beside each seam
    stitch_offset = np.abs(dist_seam - 0.017)
    stitch_band = np.exp(-((stitch_offset / 0.0044) ** 2))
    stitch_dash = (np.sin(vv * math.pi * 48.0) > 0.02).astype(np.float32)
    stitches = stitch_band * stitch_dash * (1.0 - tuck_dark)

    albedo = albedo * (1.0 - 0.76 * seam_crease[:, :, None]) + c_dark[None, None, :] * (0.76 * seam_crease[:, :, None])
    c_thread = np.array([0.56, 0.42, 0.27], dtype=np.float32)
    albedo = albedo * (1.0 - 0.78 * stitches[:, :, None]) + c_thread[None, None, :] * (0.78 * stitches[:, :, None])

    # Subtle dark scuffs
    scuffs = np.clip((0.30 - broad) * 1.8, 0.0, 1.0) * 0.22
    albedo = albedo * (1.0 - scuffs[:, :, None]) + c_dark[None, None, :] * scuffs[:, :, None]

    # The seam that runs round the rail a third of the way over from the felt (V1, near left).
    piping = np.exp(-(((vv - 0.33) / 0.012) ** 2))
    albedo = albedo * (1.0 - 0.55 * piping[:, :, None]) + c_dark[None, None, :] * (0.55 * piping[:, :, None])

    # Soft creases that run across the padded roll (V1: the leather is wrinkled where arms have lain).
    # Long across the profile, short round the rail; deepest on the crest, none in the tucks.
    wr = _fbm(height_px, width, [(2, 56, 0.55), (3, 120, 0.30), (5, 250, 0.15)], seed + 71, tile_x=True, tile_y=False)
    crease = np.clip(1.0 - np.abs(wr - 0.5) * 6.0, 0.0, 1.0) ** 2
    crease *= np.clip(crest * 1.3, 0.0, 1.0) * (0.35 + 0.65 * broad)
    albedo = albedo * (1.0 - 0.30 * crease[:, :, None]) + c_dark[None, None, :] * (0.30 * crease[:, :, None])

    # Height and roughness. The leather is a worn satin (pass 20): 0.74 to 0.88 before gave a
    # spread of lightness of 2.5 to 3.7 on the near rail where V1 has 6.4 to 10.5.
    h_map = 0.5 + (pebble - 0.5) * 0.24 + (micro - 0.5) * 0.08 + pucker - 0.44 * seam_crease + 0.22 * stitches
    h_map = h_map - 0.34 * crease - 0.40 * piping
    roughness = 0.62 - 0.08 * crest + 0.10 * scuffs + (pebble - 0.5) * 0.10 + 0.10 * seam_crease + 0.12 * crease + 0.10 * piping

    normal = _height_to_normal(h_map, strength=4.2, tile_x=True, tile_y=False)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.44, 0.80),
    }


def generate_tape_textures(size: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate crinkled duct tape texture atlas: top half silver-grey (V1), bottom half aged tan (V3)."""
    seed = int(layout["seed"]) + 303
    u = np.linspace(0.0, 1.0, size, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    crinkle = _fbm(size, size, [(8, 8, 0.45), (20, 10, 0.35), (42, 24, 0.20)], seed, tile_x=False, tile_y=False)
    # Cloth scrim weave inside duct tape
    scrim = 0.5 + 0.25 * np.sin(uu * size * 0.6 * math.pi) + 0.25 * np.sin(vv * size * 0.6 * math.pi)
    # Long folds along the strip, where the tape was pulled tight and pressed down by hand (V1).
    folds = _fbm(size, size, [(2, 7, 0.65), (3, 15, 0.35)], seed + 17, tile_x=False, tile_y=False)
    fold = np.clip(1.0 - np.abs(folds - 0.5) * 5.0, 0.0, 1.0) ** 2

    is_silver = (vv >= 0.5).astype(np.float32)
    # Grey duct tape (pass 20): the build's tape drew at L 45.6, b 17.0 where V1's is L 55.7, b 11.7,
    # so it is lighter and cooler than the (0.48, 0.48, 0.47) before.
    c_silver = np.array([0.60, 0.62, 0.65], dtype=np.float32)
    c_tan = np.array([0.52, 0.43, 0.31], dtype=np.float32)
    base = c_silver[None, None, :] * is_silver[:, :, None] + c_tan[None, None, :] * (1.0 - is_silver[:, :, None])

    # Slightly darker dirty adhesive edges along U=0 and U=1
    edge_grime = np.clip((0.08 - uu) / 0.08, 0.0, 1.0) + np.clip((uu - 0.92) / 0.08, 0.0, 1.0)
    # The weave shows faintly through the plastic face; it is not a woven cloth (it drew as one before).
    albedo = base * (0.86 + 0.22 * crinkle[:, :, None]) * (0.98 + 0.03 * scrim[:, :, None])
    albedo *= (1.0 - 0.24 * edge_grime[:, :, None]) * (1.0 - 0.10 * fold[:, :, None])

    h_map = 0.5 + (crinkle - 0.5) * 0.45 + (scrim - 0.5) * 0.03 - 0.22 * fold
    roughness = (0.33 * is_silver + 0.64 * (1.0 - is_silver)) + (crinkle - 0.5) * 0.14 + 0.15 * edge_grime

    normal = _height_to_normal(h_map, strength=3.6, tile_x=False, tile_y=False)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.24, 0.85),
    }


def generate_wood_textures(size: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate dark aged bar hardwood textures for table rim, apron, and pedestal base."""
    seed = int(layout["seed"]) + 404
    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    # Anisotropic wood grain along U
    warp = _fbm(size, size, [(6, 4, 0.60), (14, 8, 0.40)], seed, tile_x=True, tile_y=True)
    rings = 0.5 + 0.5 * np.sin((vv * 22.0 + warp * 3.8) * math.pi * 2.0)
    fibers = _fbm(size, size, [(96, 12, 0.60), (192, 24, 0.40)], seed + 19, tile_x=True, tile_y=True)
    wear = _fbm(size, size, [(8, 8, 0.55), (20, 20, 0.45)], seed + 41, tile_x=True, tile_y=True)

    c_dark = np.array([0.115, 0.062, 0.036], dtype=np.float32)
    c_mid = np.array([0.235, 0.132, 0.075], dtype=np.float32)
    c_warm = np.array([0.320, 0.188, 0.108], dtype=np.float32)

    grain = 0.55 * rings + 0.45 * fibers
    albedo = c_dark[None, None, :] * (1.0 - grain[:, :, None]) + c_mid[None, None, :] * grain[:, :, None]
    albedo = albedo * (1.0 - 0.30 * wear[:, :, None]) + c_warm[None, None, :] * (0.30 * wear[:, :, None])

    h_map = 0.5 + (fibers - 0.5) * 0.30 + (rings - 0.5) * 0.16
    roughness = 0.64 + (0.5 - grain) * 0.14 + (wear - 0.5) * 0.14

    normal = _height_to_normal(h_map, strength=3.0, tile_x=True, tile_y=True)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.45, 0.85),
    }


def generate_line_textures(size: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate warm aged braided cream-gold stitched thread texture for table.the-line."""
    seed = int(layout["seed"]) + 505
    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    # Diagonal braided thread ply along stitch U, darkening slightly at stitch ends (u=0,1)
    twist = 0.5 + 0.5 * np.sin((uu * 24.0 + vv * 4.0) * math.pi * 2.0)
    wear = _fbm(size, size, [(8, 8, 0.6), (20, 20, 0.4)], seed, tile_x=True, tile_y=True)
    end_ao = np.clip(np.minimum(uu, 1.0 - uu) / 0.14, 0.0, 1.0)

    c_cream = np.array([0.74, 0.66, 0.46], dtype=np.float32)
    c_aged = np.array([0.46, 0.39, 0.25], dtype=np.float32)
    albedo = c_aged[None, None, :] * (1.0 - wear[:, :, None]) + c_cream[None, None, :] * wear[:, :, None]
    albedo *= (0.78 + 0.32 * twist[:, :, None]) * (0.62 + 0.38 * end_ao[:, :, None])

    h_map = 0.5 + (twist - 0.5) * 0.55
    roughness = np.full((size, size), 0.90, dtype=np.float32) + (0.5 - twist) * 0.08
    normal = _height_to_normal(h_map, strength=3.6, tile_x=True, tile_y=True)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.80, 0.97),
    }


def generate_sidetable_wood_textures(size: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate worn dark bar wood with plank grain and pale water/drink rings (matching V2 side table)."""
    seed = int(layout["seed"]) + 606
    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    warp = _fbm(size, size, [(6, 4, 0.60), (14, 8, 0.40)], seed, tile_x=True, tile_y=True)
    rings = 0.5 + 0.5 * np.sin((vv * 24.0 + warp * 4.2) * math.pi * 2.0)
    fibers = _fbm(size, size, [(96, 12, 0.60), (192, 24, 0.40)], seed + 19, tile_x=True, tile_y=True)
    wear = _fbm(size, size, [(8, 8, 0.55), (20, 20, 0.45)], seed + 41, tile_x=True, tile_y=True)

    # Lifted warm aged oak/walnut albedo (M153 4j: lifted from stored L* 16.4 so side table reads clearly under room light)
    c_dark = np.array([0.240, 0.150, 0.090], dtype=np.float32)
    c_mid = np.array([0.420, 0.280, 0.180], dtype=np.float32)
    c_warm = np.array([0.540, 0.375, 0.245], dtype=np.float32)

    grain = 0.55 * rings + 0.45 * fibers
    albedo = c_dark[None, None, :] * (1.0 - grain[:, :, None]) + c_mid[None, None, :] * grain[:, :, None]
    albedo = albedo * (1.0 - 0.34 * wear[:, :, None]) + c_warm[None, None, :] * (0.34 * wear[:, :, None])

    # Plank seams across V (4 planks)
    seam_v = np.minimum((vv * 4.0) % 1.0, 1.0 - ((vv * 4.0) % 1.0))
    seam = np.exp(-((seam_v / 0.012) ** 2))
    albedo *= (1.0 - 0.55 * seam[:, :, None])

    # Subtle matte pale-chalky glass water-ring stains on tabletop (V2 worn bar table)
    ring_break = _fbm(size, size, [(12, 12, 0.55), (28, 28, 0.45)], seed + 77, tile_x=True, tile_y=True)
    c_ring = np.array([0.74, 0.70, 0.64], dtype=np.float32)
    ring_specs = [
        (0.24, 0.28, 0.084, 0.46),
        (0.32, 0.22, 0.078, 0.36),
        (0.72, 0.76, 0.090, 0.44),
        (0.60, 0.28, 0.072, 0.34),
        (0.20, 0.72, 0.070, 0.38),
        (0.46, 0.66, 0.064, 0.30),
    ]
    ring_mask = np.zeros((size, size), dtype=np.float32)
    for cx, cy, rad, st in ring_specs:
        d = np.sqrt((uu - cx) ** 2 + (vv - cy) ** 2) + (wear - 0.5) * 0.009
        # Organic broken-arc mineral ring + faint cloudy condensation smudge inside
        arc_mod = np.clip(0.35 + 1.15 * ring_break, 0.15, 1.0)
        band = np.exp(-(((d - rad) / 0.011) ** 2)) * st * arc_mod
        inner = np.clip(1.0 - d / max(rad, 1e-4), 0.0, 1.0) * st * 0.26 * (0.5 + 0.5 * wear)
        ring_mask = np.maximum(ring_mask, np.clip(band + inner, 0.0, 0.58))
    albedo = albedo * (1.0 - ring_mask[:, :, None]) + c_ring[None, None, :] * ring_mask[:, :, None]

    # Light pale edge scuffs & worn-finish rub along tabletop perimeter & plank edges (V2)
    scuff_n = _fbm(size, size, [(16, 16, 0.55), (40, 40, 0.45)], seed + 93, tile_x=True, tile_y=True)
    edge_u = np.minimum(uu, 1.0 - uu)
    edge_v = np.minimum(vv, 1.0 - vv)
    edge_d = np.minimum(edge_u, edge_v)
    edge_band = np.clip(1.0 - edge_d / 0.075, 0.0, 1.0) ** 1.5
    plank_lip = np.exp(-((seam_v / 0.030) ** 2)) * np.clip(scuff_n - 0.38, 0.0, 1.0) * 0.55
    scuff_mask = np.clip(edge_band * np.clip((scuff_n - 0.26) * 1.6, 0.0, 1.0) * 0.46 + plank_lip * 0.32, 0.0, 0.48)
    c_scuff = np.array([0.66, 0.57, 0.46], dtype=np.float32)
    albedo = albedo * (1.0 - scuff_mask[:, :, None]) + c_scuff[None, None, :] * scuff_mask[:, :, None]

    h_map = 0.5 + (fibers - 0.5) * 0.32 + (rings - 0.5) * 0.16 - 0.30 * seam - 0.04 * scuff_mask
    roughness = 0.65 + (0.5 - grain) * 0.14 + (wear - 0.5) * 0.14 + 0.24 * ring_mask + 0.18 * scuff_mask
    normal = _height_to_normal(h_map, strength=3.4, tile_x=True, tile_y=True)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.46, 0.95),
    }


def generate_crate_wood_textures(size: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate rustic weathered slatted crate wood with pale drink rings (matching V3 crate)."""
    seed = int(layout["seed"]) + 707
    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    warp = _fbm(size, size, [(6, 4, 0.60), (14, 8, 0.40)], seed, tile_x=True, tile_y=True)
    rings = 0.5 + 0.5 * np.sin((vv * 20.0 + warp * 4.5) * math.pi * 2.0)
    fibers = _fbm(size, size, [(96, 10, 0.60), (192, 20, 0.40)], seed + 23, tile_x=True, tile_y=True)
    wear = _fbm(size, size, [(10, 10, 0.55), (24, 24, 0.45)], seed + 51, tile_x=True, tile_y=True)

    # Weathered driftwood-pine crate albedo (matching V3 crate's pale warm-grey weathered wood & chalky drink rings)
    c_dark = np.array([0.275, 0.215, 0.155], dtype=np.float32)
    c_mid = np.array([0.485, 0.395, 0.295], dtype=np.float32)
    c_pale = np.array([0.635, 0.545, 0.425], dtype=np.float32)

    grain = 0.50 * rings + 0.50 * fibers
    albedo = c_dark[None, None, :] * (1.0 - grain[:, :, None]) + c_mid[None, None, :] * grain[:, :, None]
    albedo = albedo * (1.0 - 0.30 * wear[:, :, None]) + c_pale[None, None, :] * (0.30 * wear[:, :, None])

    # White chalky beer-bottle drink rings on crate top (V3 crate)
    c_ring = np.array([0.62, 0.56, 0.48], dtype=np.float32)
    ring_mask = np.zeros((size, size), dtype=np.float32)
    for cx, cy, rad, st in [(0.68, 0.32, 0.068, 0.52), (0.78, 0.44, 0.062, 0.44), (0.52, 0.72, 0.072, 0.38)]:
        d = np.sqrt((uu - cx) ** 2 + (vv - cy) ** 2) + (wear - 0.5) * 0.006
        band = np.exp(-(((d - rad) / 0.009) ** 2)) * st
        ring_mask = np.maximum(ring_mask, np.clip(band, 0.0, 0.60))
    albedo = albedo * (1.0 - ring_mask[:, :, None]) + c_ring[None, None, :] * ring_mask[:, :, None]

    h_map = 0.5 + (fibers - 0.5) * 0.38 + (rings - 0.5) * 0.18
    roughness = 0.78 + (0.5 - grain) * 0.12 + (wear - 0.5) * 0.10
    normal = _height_to_normal(h_map, strength=3.8, tile_x=True, tile_y=True)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.60, 0.94),
    }

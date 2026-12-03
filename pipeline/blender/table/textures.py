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


def _srgb_to_linear(rgb: np.ndarray) -> np.ndarray:
    c = np.clip(rgb, 0.0, 1.0)
    return np.where(c <= 0.04045, c / 12.92, np.power((c + 0.055) / 1.055, 2.4))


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

    # Subtle woven baize directional grain
    weave = 0.5 + 0.25 * np.sin(uu * size * 0.55 * math.pi) * np.sin(vv * size * 0.55 * math.pi)
    nap = 0.55 * fine + 0.25 * med + 0.20 * weave

    # Base deep baize green (sRGB, matching V1/V2/V3 under L3)
    c_mid = np.array([0.155, 0.345, 0.215], dtype=np.float32)
    c_worn = np.array([0.215, 0.420, 0.265], dtype=np.float32)
    c_dark = np.array([0.085, 0.215, 0.130], dtype=np.float32)

    wear_mask = np.clip((broad - 0.35) * 1.4, 0.0, 1.0)
    # Slightly lighter worn playing center & subtle pot disc
    center_wear = np.exp(-((rr / 0.34) ** 2)) * 0.38
    pot_r = float(layout["line"]["potDiscRadiusM"])
    pot_disc = np.clip(1.0 - (rr - (pot_r - 0.010)) / 0.018, 0.0, 1.0) * 0.14

    albedo = c_mid[None, None, :] * (1.0 - wear_mask[:, :, None] * 0.45) + c_worn[None, None, :] * (wear_mask[:, :, None] * 0.45)
    albedo += (c_worn - c_mid)[None, None, :] * (center_wear + pot_disc)[:, :, None]

    # Subtle mottled dark patina patches
    patina = np.clip((0.46 - broad) * 1.6, 0.0, 1.0) * 0.35
    albedo = albedo * (1.0 - patina[:, :, None]) + c_dark[None, None, :] * patina[:, :, None]

    # Tucked edge ambient occlusion where felt meets leather rail
    edge_ao = np.clip((rr - (felt_r - 0.038)) / 0.042, 0.0, 1.0) ** 1.6
    albedo *= (1.0 - 0.48 * edge_ao[:, :, None])

    # Fine nap color modulation
    albedo *= (0.90 + 0.20 * nap[:, :, None])

    # Roughness & height base
    roughness = np.full((size, size), 0.92, dtype=np.float32) + (nap - 0.5) * 0.08
    height = 0.5 + (nap - 0.5) * 0.24 + (broad - 0.5) * 0.12

    # Subtle dark stitch-bed groove under the betting line arcs (r = 0.16 m)
    line_r = float(layout["line"]["radiusM"])
    line_ring = np.exp(-(((rr - line_r) / 0.0055) ** 2))
    ang_room = np.arctan2(rx, rz)  # 0 toward player (+z)
    seat_mask = np.zeros_like(rr)
    half_ang = math.radians(float(layout["line"]["halfAngleDeg"]))
    for center_deg in (0.0, 90.0, 180.0, -90.0):
        d = np.arctan2(np.sin(ang_room - math.radians(center_deg)), np.cos(ang_room - math.radians(center_deg)))
        seat_mask = np.maximum(seat_mask, np.clip(1.0 - (np.abs(d) - half_ang) / 0.04, 0.0, 1.0))
    groove = line_ring * seat_mask
    albedo *= (1.0 - 0.22 * groove[:, :, None])
    height -= 0.08 * groove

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

    # Cigarette burns / char marks (matching V1/V2/V3)
    c_char = np.array([0.028, 0.022, 0.018], dtype=np.float32)
    c_scorch = np.array([0.110, 0.085, 0.048], dtype=np.float32)
    for burn in layout["burns"]:
        bx = rx - float(burn["x"])
        bz = rz - float(burn["z"])
        th = math.radians(float(burn["angleDeg"]))
        ct, st = math.cos(th), math.sin(th)
        lx = bx * ct + bz * st
        lz = -bx * st + bz * ct
        q = np.sqrt((lx / float(burn["rx"])) ** 2 + (lz / float(burn["rz"])) ** 2)
        q += (med - 0.5) * 0.28
        strength = float(burn["strength"])
        halo = np.clip(1.0 - (q - 0.75) / 0.95, 0.0, 1.0) * 0.65 * strength
        core = np.clip(1.0 - (q - 0.35) / 0.45, 0.0, 1.0) * strength
        albedo = albedo * (1.0 - halo[:, :, None]) + c_scorch[None, None, :] * halo[:, :, None]
        albedo = albedo * (1.0 - core[:, :, None]) + c_char[None, None, :] * core[:, :, None]
        height -= core * 0.26
        roughness = np.where(core > 0.25, np.minimum(roughness, 0.84), roughness)

    normal = _height_to_normal(height, strength=3.4, tile_x=False, tile_y=False)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.65, 0.98),
    }


def generate_rail_textures(width: int, height_px: int, layout: dict) -> dict[str, np.ndarray]:
    """Generate worn reddish-brown padded leather rail textures (albedo, normal, roughness).

    U wraps around circumference [0, 1] (0 = +Z player center, increasing counter-clockwise toward +X).
    V runs across rail profile [0, 1] (0 = inner felt tuck, 0.48 = top crest, 1 = outer bottom tuck).
    """
    seed = int(layout["seed"]) + 202
    u = np.linspace(0.0, 1.0, width, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, height_px, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    # Multi-scale leather pebble grain and organic wear
    broad = _fbm(height_px, width, [(4, 16, 0.55), (10, 40, 0.30), (24, 96, 0.15)], seed, tile_x=True, tile_y=False)
    pebble = _fbm(height_px, width, [(48, 192, 0.50), (96, 384, 0.50)], seed + 29, tile_x=True, tile_y=False)
    rng = np.random.default_rng(seed + 53)
    micro = np.clip(rng.normal(0.5, 0.14, (height_px, width)).astype(np.float32), 0.0, 1.0)

    # Rich worn reddish-brown leather palette (sRGB, matching V1/V2/V3 under L3)
    c_base = np.array([0.320, 0.155, 0.095], dtype=np.float32)
    c_worn = np.array([0.440, 0.230, 0.140], dtype=np.float32)
    c_dark = np.array([0.135, 0.060, 0.038], dtype=np.float32)

    # Top crest gets lighter rubbed patina; inner & outer tucks darken
    crest = np.exp(-(((vv - 0.44) / 0.24) ** 2))
    tuck_dark = np.clip((0.16 - vv) / 0.16, 0.0, 1.0) ** 1.4 + np.clip((vv - 0.80) / 0.20, 0.0, 1.0) ** 1.4

    worn_mix = np.clip(crest * (0.35 + 0.55 * broad), 0.0, 1.0)
    albedo = c_base[None, None, :] * (1.0 - worn_mix[:, :, None]) + c_worn[None, None, :] * worn_mix[:, :, None]
    albedo *= (0.86 + 0.28 * pebble[:, :, None])
    albedo = albedo * (1.0 - 0.55 * tuck_dark[:, :, None]) + c_dark[None, None, :] * (0.55 * tuck_dark[:, :, None])

    # 12 radial leather panel seams (every 30 deg) with recessed crease & double stitching (matching V2)
    panels = 12
    phase = (uu * panels) % 1.0
    dist_seam = np.minimum(phase, 1.0 - phase)
    seam_crease = np.exp(-((dist_seam / 0.0085) ** 2))
    # Subtle puckering ripples near seams
    pucker = np.exp(-((dist_seam / 0.040) ** 2)) * np.sin(vv * math.pi * 14.0) * 0.12
    # Double stitch dots beside each seam
    stitch_offset = np.abs(dist_seam - 0.016)
    stitch_band = np.exp(-((stitch_offset / 0.0024) ** 2))
    stitch_dash = (np.sin(vv * math.pi * 56.0) > 0.15).astype(np.float32)
    stitches = stitch_band * stitch_dash * (1.0 - tuck_dark)

    albedo = albedo * (1.0 - 0.65 * seam_crease[:, :, None]) + c_dark[None, None, :] * (0.65 * seam_crease[:, :, None])
    c_thread = np.array([0.19, 0.09, 0.05], dtype=np.float32)
    albedo = albedo * (1.0 - 0.55 * stitches[:, :, None]) + c_thread[None, None, :] * (0.55 * stitches[:, :, None])

    # Subtle dark scuffs & elbow wear
    scuffs = np.clip((0.36 - broad) * 2.2, 0.0, 1.0) * 0.42
    albedo = albedo * (1.0 - scuffs[:, :, None]) + c_dark[None, None, :] * scuffs[:, :, None]

    # Height & roughness
    h_map = 0.5 + (pebble - 0.5) * 0.24 + (micro - 0.5) * 0.08 + pucker - 0.34 * seam_crease + 0.08 * stitches
    roughness = 0.62 - 0.14 * crest + 0.14 * scuffs + (pebble - 0.5) * 0.12 + 0.15 * seam_crease

    normal = _height_to_normal(h_map, strength=4.2, tile_x=True, tile_y=False)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.42, 0.85),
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

    is_silver = (vv >= 0.5).astype(np.float32)
    c_silver = np.array([0.48, 0.48, 0.47], dtype=np.float32)
    c_tan = np.array([0.52, 0.43, 0.31], dtype=np.float32)
    base = c_silver[None, None, :] * is_silver[:, :, None] + c_tan[None, None, :] * (1.0 - is_silver[:, :, None])

    # Slightly darker dirty adhesive edges along U=0 and U=1
    edge_grime = np.clip((0.08 - uu) / 0.08, 0.0, 1.0) + np.clip((uu - 0.92) / 0.08, 0.0, 1.0)
    albedo = base * (0.86 + 0.22 * crinkle[:, :, None]) * (0.94 + 0.10 * scrim[:, :, None])
    albedo *= (1.0 - 0.24 * edge_grime[:, :, None])

    h_map = 0.5 + (crinkle - 0.5) * 0.45 + (scrim - 0.5) * 0.10
    roughness = (0.42 * is_silver + 0.64 * (1.0 - is_silver)) + (crinkle - 0.5) * 0.14 + 0.15 * edge_grime

    normal = _height_to_normal(h_map, strength=3.6, tile_x=False, tile_y=False)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.32, 0.85),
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
    """Generate warm aged cream-gold stitched thread texture for table.the-line."""
    seed = int(layout["seed"]) + 505
    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    twist = 0.5 + 0.5 * np.sin((uu * 18.0 + vv * 6.0) * math.pi * 2.0)
    wear = _fbm(size, size, [(8, 8, 0.6), (20, 20, 0.4)], seed, tile_x=True, tile_y=True)

    c_cream = np.array([0.84, 0.76, 0.54], dtype=np.float32)
    c_aged = np.array([0.62, 0.54, 0.36], dtype=np.float32)
    albedo = c_aged[None, None, :] * (1.0 - wear[:, :, None]) + c_cream[None, None, :] * wear[:, :, None]
    albedo *= (0.88 + 0.20 * twist[:, :, None])

    h_map = 0.5 + (twist - 0.5) * 0.42
    roughness = np.full((size, size), 0.88, dtype=np.float32) + (0.5 - twist) * 0.08
    normal = _height_to_normal(h_map, strength=2.8, tile_x=True, tile_y=True)
    return {
        "albedo": np.clip(albedo, 0.0, 1.0),
        "normal": normal,
        "roughness": np.clip(roughness, 0.78, 0.96),
    }

"""Deterministic procedural PBR texture generator for Phase 4 table unit (Pass 2: loose props).

Pure numpy (no external image dependencies). Produces sRGB albedo (RGB or RGBA for
translucent glass props), tangent-space normal, and roughness maps matching VR Poker's
1980s stop-motion miniature/clay aesthetic under live L3 lighting.
"""

from __future__ import annotations

import numpy as np


def _value_noise(h: int, w: int, gy: int, gx: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    grid = rng.random((gy + 1, gx + 1), dtype=np.float32)
    grid[-1, :] = grid[0, :]
    grid[:, -1] = grid[:, 0]

    ys = np.linspace(0.0, gy, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0.0, gx, w, endpoint=False, dtype=np.float32)
    yi = np.floor(ys).astype(np.int32)
    xi = np.floor(xs).astype(np.int32)
    yf = ys - yi
    xf = xs - xi
    uy = yf * yf * (3.0 - 2.0 * yf)
    ux = xf * xf * (3.0 - 2.0 * xf)

    v00 = grid[yi[:, None], xi[None, :]]
    v10 = grid[yi[:, None], xi[None, :] + 1]
    v01 = grid[yi[:, None] + 1, xi[None, :]]
    v11 = grid[yi[:, None] + 1, xi[None, :] + 1]

    top = v00 * (1.0 - ux[None, :]) + v10 * ux[None, :]
    bot = v01 * (1.0 - ux[None, :]) + v11 * ux[None, :]
    return (top * (1.0 - uy[:, None]) + bot * uy[:, None]).astype(np.float32)


def fbm(h: int, w: int, base_grid: int, octaves: int, seed: int) -> np.ndarray:
    out = np.zeros((h, w), dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for i in range(octaves):
        g = max(2, base_grid * (1 << i))
        out += amp * _value_noise(h, w, min(g, h), min(g, w), seed + i * 101)
        norm += amp
        amp *= 0.5
    return out / max(norm, 1e-6)


def height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    nx = -gx
    ny = -gy
    nz = np.ones_like(height)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    n = np.stack([nx * inv, ny * inv, nz * inv], axis=-1)
    return np.clip(n * 0.5 + 0.5, 0.0, 1.0).astype(np.float32)


def _grid(size: int) -> tuple[np.ndarray, np.ndarray]:
    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    return np.meshgrid(u, v)


def _clay_stipple(size: int, seed: int) -> np.ndarray:
    """Subtle fine hand-made miniature clay/surface micro-variation."""
    return fbm(size, size, 12, 4, seed) - 0.5


def generate_cards_textures(size: int) -> dict[str, np.ndarray]:
    """2-column UV atlas: left half = ornate plum-burgundy card back (V1), right half = vintage ivory face."""
    uu, vv = _grid(size)
    n_paper = fbm(size, size, 10, 4, 2001) - 0.5

    # Aged cream card stock base
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.89 + n_paper * 0.05
    col[:, :, 1] = 0.85 + n_paper * 0.05
    col[:, :, 2] = 0.77 + n_paper * 0.04

    rough = np.clip(0.68 + n_paper * 0.12, 0.45, 0.90).astype(np.float32)
    h = n_paper * 0.15

    # Left half: CARD BACK (u in [0, 0.5]) -> local lu in [0, 1], lv in [0, 1]
    left = uu < 0.5
    lu = np.clip(uu * 2.0, 0.0, 1.0)
    lv = vv

    # Outer cream border, inner plum-purple/burgundy lattice matching V1
    in_outer = left & (lu > 0.09) & (lu < 0.91) & (lv > 0.07) & (lv < 0.93)
    in_frame = left & (lu > 0.115) & (lu < 0.885) & (lv > 0.09) & (lv < 0.91)
    in_inner = left & (lu > 0.14) & (lu < 0.86) & (lv > 0.115) & (lv < 0.885)

    plum_dark = np.array([0.27, 0.16, 0.28], dtype=np.float32)
    plum_mid = np.array([0.42, 0.28, 0.43], dtype=np.float32)
    cream_line = np.array([0.85, 0.80, 0.73], dtype=np.float32)

    col[in_outer] = plum_dark
    col[in_frame] = cream_line
    col[in_inner] = plum_mid

    # Fine diagonal crosshatch diamond lattice inside card back (matching V1)
    diag1 = np.abs(np.sin((lu * 14.0 + lv * 20.0) * np.pi))
    diag2 = np.abs(np.sin((lu * 14.0 - lv * 20.0) * np.pi))
    lattice = (diag1 < 0.24) | (diag2 < 0.24)
    pat_mask = in_inner & lattice
    col[pat_mask] = col[pat_mask] * 0.45 + cream_line * 0.55

    # Subtle small diamond filigree centerpiece (delicate like V1, not a heavy bullseye)
    med_d = np.abs(lu - 0.5) / 0.11 + np.abs(lv - 0.5) / 0.14
    col[in_inner & (med_d < 1.0) & (med_d > 0.72)] = cream_line * 0.92
    col[in_inner & (med_d < 0.35)] = plum_dark
    h[pat_mask] += 0.08

    # Right half: CARD FACE (u in [0.5, 1.0]) -> local ru in [0, 1]
    right = uu >= 0.5
    ru = np.clip((uu - 0.5) * 2.0, 0.0, 1.0)
    # Subtle vintage inner hairline border
    face_border = right & (
        ((np.abs(ru - 0.10) < 0.012) | (np.abs(ru - 0.90) < 0.012)) & (lv > 0.08) & (lv < 0.92)
        | ((np.abs(lv - 0.08) < 0.010) | (np.abs(lv - 0.92) < 0.010)) & (ru > 0.10) & (ru < 0.90)
    )
    col[face_border] *= 0.86

    # Classic crimson diamond pips (center + 2 corners)
    crimson = np.array([0.62, 0.13, 0.12], dtype=np.float32)
    pip_c = right & ((np.abs(ru - 0.50) / 0.14 + np.abs(lv - 0.50) / 0.16) < 1.0)
    pip_tl = right & ((np.abs(ru - 0.19) / 0.055 + np.abs(lv - 0.82) / 0.065) < 1.0)
    pip_br = right & ((np.abs(ru - 0.81) / 0.055 + np.abs(lv - 0.18) / 0.065) < 1.0)
    col[pip_c | pip_tl | pip_br] = crimson

    # Subtle thumb wear darkening around edges
    edge_v = np.minimum(np.minimum(lu, 1.0 - lu), np.minimum(lv, 1.0 - lv))
    edge_r = np.minimum(np.minimum(ru, 1.0 - ru), np.minimum(lv, 1.0 - lv))
    wear = np.where(left, np.clip((0.12 - edge_v) / 0.12, 0.0, 1.0), np.clip((0.12 - edge_r) / 0.12, 0.0, 1.0))
    col *= (1.0 - wear[:, :, None] * 0.09)

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=1.2),
    }


def generate_banded_stack_textures(size: int) -> dict[str, np.ndarray]:
    """Play-money banded stack (no real bill/face): top face (v < 0.65) + ruffled paper edges (v >= 0.65)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2102) - 0.5
    grain = fbm(size, size, 32, 3, 2103) - 0.5

    # Aged warm cream-sage vintage play-money paper (matches V1's muted aged bills)
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.74 + n * 0.06
    col[:, :, 1] = 0.73 + n * 0.06
    col[:, :, 2] = 0.62 + n * 0.05
    rough = np.clip(0.86 + grain * 0.09, 0.72, 0.96).astype(np.float32)
    h = n * 0.20

    # Top/bottom bill face: v in [0, 0.65]
    top = vv < 0.65
    lv = np.clip(vv / 0.65, 0.0, 1.0)
    ink = np.array([0.26, 0.31, 0.23], dtype=np.float32)

    # Decorative guilloche border (fictional play money)
    b1 = top & (
        (((np.abs(uu - 0.06) < 0.018) | (np.abs(uu - 0.94) < 0.018)) & (lv > 0.08) & (lv < 0.92))
        | (((np.abs(lv - 0.09) < 0.024) | (np.abs(lv - 0.91) < 0.024)) & (uu > 0.06) & (uu < 0.94))
    )
    b2 = top & (
        (((np.abs(uu - 0.10) < 0.008) | (np.abs(uu - 0.90) < 0.008)) & (lv > 0.14) & (lv < 0.86))
        | (((np.abs(lv - 0.15) < 0.012) | (np.abs(lv - 0.85) < 0.012)) & (uu > 0.10) & (uu < 0.90))
    )
    col[b1 | b2] = col[b1 | b2] * 0.35 + ink * 0.65

    # Corner ornamental circles (no real denominations)
    for cx, cy in ((0.13, 0.22), (0.87, 0.22), (0.13, 0.78), (0.87, 0.78)):
        d = np.sqrt(((uu - cx) / 0.055) ** 2 + ((lv - cy) / 0.11) ** 2)
        ring = top & (np.abs(d - 0.85) < 0.18)
        col[ring] = col[ring] * 0.35 + ink * 0.65

    # Subtle center sunburst emblem under band
    cd = np.sqrt(((uu - 0.5) / 0.16) ** 2 + ((lv - 0.5) / 0.28) ** 2)
    col[top & (np.abs(cd - 0.95) < 0.08)] = ink

    # Stacked bill edges: v >= 0.65 -> horizontal layered paper striations
    edge = ~top
    stripes = np.sin(vv * 160.0 + n * 4.0) * 0.5 + 0.5
    col[edge, 0] = 0.66 + stripes[edge] * 0.14 + n[edge] * 0.05
    col[edge, 1] = 0.68 + stripes[edge] * 0.14 + n[edge] * 0.05
    col[edge, 2] = 0.56 + stripes[edge] * 0.12 + n[edge] * 0.04
    h[edge] += stripes[edge] * 0.45

    # Kraft-tan paper currency band wrapped around middle (u in [0.41, 0.59]) on BOTH top & edge!
    band = (uu >= 0.41) & (uu <= 0.59)
    band_col = np.array([0.78, 0.66, 0.45], dtype=np.float32)
    col[band] = band_col + n[band, None] * 0.05
    # Darker band edge trim lines
    band_trim = band & ((np.abs(uu - 0.425) < 0.008) | (np.abs(uu - 0.575) < 0.008))
    col[band_trim] = np.array([0.46, 0.32, 0.18], dtype=np.float32)
    h[band] += 0.30
    rough[band] = 0.88

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.4),
    }


def generate_roll_textures(size: int) -> dict[str, np.ndarray]:
    """Money roll: cylinder wrap (v < 0.62) with rubber band + spiral bill end caps (v >= 0.62)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2201) - 0.5

    # Aged warm cream-sage bills for roll
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.73 + n * 0.06
    col[:, :, 1] = 0.72 + n * 0.06
    col[:, :, 2] = 0.61 + n * 0.05
    rough = np.clip(0.86 + n * 0.09, 0.70, 0.96).astype(np.float32)
    h = n * 0.18

    # Outer wrap (v < 0.62): decorative ink lines + rubber band around middle
    wrap = vv < 0.62
    lv = np.clip(vv / 0.62, 0.0, 1.0)
    ink = np.array([0.26, 0.31, 0.23], dtype=np.float32)
    ink_line = wrap & ((np.abs(lv - 0.12) < 0.025) | (np.abs(lv - 0.88) < 0.025))
    col[ink_line] = col[ink_line] * 0.35 + ink * 0.65
    # Subtle vertical crease where outer bill overlaps
    seam = wrap & (np.abs(uu - 0.5) < 0.015)
    col[seam] *= 0.78
    h[seam] -= 0.30

    # Muted tan kraft/rubber band around middle of roll
    rband = wrap & (lv > 0.42) & (lv < 0.58)
    col[rband] = np.array([0.74, 0.63, 0.44], dtype=np.float32) + n[rband, None] * 0.04
    rough[rband] = 0.74
    h[rband] += 0.38

    # End caps (v >= 0.62): spiral rolled paper layers mapped polar-style
    cap = ~wrap
    cu = (uu - 0.5) * 2.0
    cv = ((vv - 0.62) / 0.38 - 0.5) * 2.0
    rad = np.sqrt(cu * cu + cv * cv)
    ang = np.arctan2(cv, cu)
    spiral = np.sin((rad * 11.0 + ang / (2.0 * np.pi)) * 2.0 * np.pi) * 0.5 + 0.5
    col[cap, 0] = 0.55 + spiral[cap] * 0.24
    col[cap, 1] = 0.58 + spiral[cap] * 0.23
    col[cap, 2] = 0.46 + spiral[cap] * 0.19
    # Dark center hollow of roll
    hollow = cap & (rad < 0.16)
    col[hollow] *= 0.35
    h[cap] += spiral[cap] * 0.50

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.6),
    }


def generate_whiskey_glass_textures(size: int) -> dict[str, np.ndarray]:
    """Heavy-bottomed clear rocks tumbler (RGBA alpha for glTF BLEND): dark diffuse so glass never looks milky."""
    uu, vv = _grid(size)
    ripple = fbm(size, size, 8, 3, 2301) - 0.5

    # Low diffuse albedo so clear glass relies on specular highlights & rim catchlights without washing out liquid
    col = np.zeros((size, size, 4), dtype=np.float32)
    col[:, :, 0] = 0.20 + ripple * 0.03
    col[:, :, 1] = 0.18 + ripple * 0.03
    col[:, :, 2] = 0.15 + ripple * 0.03

    # Subtle warm highlight along thick base & top drinking rim
    rim_hi = np.where((vv > 0.93) | (vv < 0.16), 0.18, 0.0)
    col[:, :, 0] += rim_hi
    col[:, :, 1] += rim_hi * 0.92
    col[:, :, 2] += rim_hi * 0.78

    # Alpha: thick base (v < 0.18) and rim (v > 0.93) catch light, walls stay crystal-clear (0.17)
    base_a = np.where(vv < 0.18, 0.34, 0.17)
    rim_a = np.where(vv > 0.93, 0.36, base_a)
    flutes = np.where(vv < 0.40, (np.sin(uu * 16.0 * np.pi * 2.0) * 0.5 + 0.5) * 0.05, 0.0)
    col[:, :, 3] = np.clip(rim_a + flutes, 0.14, 0.44)

    rough = np.clip(0.06 + np.abs(ripple) * 0.04, 0.04, 0.14).astype(np.float32)
    h = ripple * 0.10 + flutes * 0.5

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=1.1),
    }


def generate_liquid_textures(size: int) -> dict[str, np.ndarray]:
    """Rich golden-amber bourbon whiskey (sRGB ratios tuned so post-linearize R:G ~ 2.4:1 = amber, not cherry red)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 8, 3, 2401) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    grad = np.clip(vv, 0.0, 1.0)
    # Warm golden-amber bourbon: sRGB (0.52, 0.35, 0.08) at base -> (0.74, 0.52, 0.15) at meniscus
    col[:, :, 0] = 0.52 + grad * 0.22 + n * 0.04
    col[:, :, 1] = 0.35 + grad * 0.17 + n * 0.03
    col[:, :, 2] = 0.08 + grad * 0.07 + n * 0.02

    # Subtle translucent ice-cube glint near top (v > 0.78)
    ice = (vv > 0.78) & (n > 0.10)
    col[ice, 0] = np.clip(col[ice, 0] + 0.12, 0.0, 1.0)
    col[ice, 1] = np.clip(col[ice, 1] + 0.12, 0.0, 1.0)
    col[ice, 2] = np.clip(col[ice, 2] + 0.09, 0.0, 1.0)

    rough = np.clip(0.08 + np.abs(n) * 0.05, 0.05, 0.16).astype(np.float32)
    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(n * 0.16, strength=0.9),
    }


def generate_whiskey_bottle_textures(size: int) -> dict[str, np.ndarray]:
    """Rich dark-amber clear glass bottle (RGBA) with opaque vintage cream front label & dark cork cap."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 4, 2501) - 0.5

    col = np.zeros((size, size, 4), dtype=np.float32)
    # Warm amber-brown glass tint (balanced sRGB so it stays brown-amber, not red)
    col[:, :, 0] = 0.25 + n * 0.03
    col[:, :, 1] = 0.16 + n * 0.02
    col[:, :, 2] = 0.05 + n * 0.01
    col[:, :, 3] = 0.26  # translucent glass showing golden-amber whiskey inside

    rough = np.full((size, size), 0.08, dtype=np.float32)
    h = n * 0.10

    # Opaque vintage front label: u in [0.28, 0.72], v in [0.16, 0.52]
    lbl = (uu >= 0.28) & (uu <= 0.72) & (vv >= 0.16) & (vv <= 0.52)
    lu = np.clip((uu - 0.28) / 0.44, 0.0, 1.0)
    lv = np.clip((vv - 0.16) / 0.36, 0.0, 1.0)

    paper = np.array([0.87, 0.79, 0.61], dtype=np.float32)
    ink = np.array([0.20, 0.12, 0.08], dtype=np.float32)
    col[lbl, :3] = paper + n[lbl, None] * 0.05
    col[lbl, 3] = 1.0
    rough[lbl] = 0.86
    h[lbl] += 0.22

    # Dark border on label
    border = lbl & (
        (lu < 0.07) | (lu > 0.93) | (lv < 0.08) | (lv > 0.92)
    )
    col[border, :3] = ink

    # Stylized vintage broom/barrel emblem on label (inspired by V1, no real brand)
    handle = lbl & (np.abs((lu - 0.50) - (lv - 0.55) * 0.35) < 0.03) & (lv > 0.35) & (lv < 0.84)
    bristle = lbl & (lv > 0.18) & (lv <= 0.38) & (np.abs(lu - 0.44) < (0.06 + (0.38 - lv) * 0.75))
    col[handle | bristle, :3] = ink

    # Opaque dark cork / foil collar at top: v >= 0.86
    cork = vv >= 0.86
    col[cork, 0] = 0.34 + n[cork] * 0.07
    col[cork, 1] = 0.22 + n[cork] * 0.05
    col[cork, 2] = 0.14 + n[cork] * 0.04
    col[cork, 3] = 1.0
    rough[cork] = 0.82
    h[cork] += 0.30

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=1.8),
    }


def generate_ashtray_textures(size: int) -> dict[str, np.ndarray]:
    """Heavy smoky-clear glass ashtray rim (v < 0.55), matte ash bed (0.55..0.82), cigarette butts (v >= 0.82)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2601) - 0.5
    ash_n = fbm(size, size, 28, 4, 2602)

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.22, dtype=np.float32)
    h = np.zeros((size, size), dtype=np.float32)

    # Smoky heavy pressed glass rim & outer fluted wall (v < 0.55)
    rim = vv < 0.55
    flute = np.sin(uu * 24.0 * np.pi * 2.0) * 0.5 + 0.5
    col[rim, 0] = 0.54 + flute[rim] * 0.12 + n[rim] * 0.04
    col[rim, 1] = 0.55 + flute[rim] * 0.12 + n[rim] * 0.04
    col[rim, 2] = 0.57 + flute[rim] * 0.13 + n[rim] * 0.04
    rough[rim] = 0.18 + n[rim] * 0.04
    h[rim] = flute[rim] * 0.35

    # Matte grey-charcoal ash bed (0.55 <= v < 0.82)
    ash = (vv >= 0.55) & (vv < 0.82)
    col[ash, 0] = 0.26 + ash_n[ash] * 0.24
    col[ash, 1] = 0.26 + ash_n[ash] * 0.23
    col[ash, 2] = 0.27 + ash_n[ash] * 0.23
    rough[ash] = 0.94
    h[ash] = ash_n[ash] * 0.65

    # Cigarette butts (v >= 0.82): u < 0.35 filter tan, 0.35..0.82 paper white, >= 0.82 charred tip
    butt = vv >= 0.82
    flt = butt & (uu < 0.35)
    pap = butt & (uu >= 0.35) & (uu < 0.82)
    chr_ = butt & (uu >= 0.82)
    col[flt] = np.array([0.74, 0.49, 0.26], dtype=np.float32) + n[flt, None] * 0.05
    col[pap] = np.array([0.86, 0.83, 0.77], dtype=np.float32) + n[pap, None] * 0.05
    col[chr_] = np.array([0.16, 0.14, 0.14], dtype=np.float32) + n[chr_, None] * 0.04
    rough[butt] = 0.90
    h[butt] = n[butt] * 0.25

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": np.clip(rough, 0.05, 0.98),
        "normal": height_to_normal(h, strength=2.2),
    }


def generate_lighter_textures(size: int) -> dict[str, np.ndarray]:
    """Brushed vintage brass Zippo flip-top lighter with worn edges & steel chimney."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2701) - 0.5
    brush = fbm(size, size, 4, 3, 2702) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    # Warm aged brass (u < 0.78)
    brass = uu < 0.78
    col[brass, 0] = 0.78 + brush[brass] * 0.08 + n[brass] * 0.05
    col[brass, 1] = 0.61 + brush[brass] * 0.07 + n[brass] * 0.04
    col[brass, 2] = 0.23 + brush[brass] * 0.04 + n[brass] * 0.03

    # Dark flip-top seam line
    seam = brass & (np.abs(vv - 0.64) < 0.015)
    col[seam] *= 0.35

    # Brushed steel chimney / striker wheel (u >= 0.78)
    steel = ~brass
    col[steel, 0] = 0.60 + n[steel] * 0.08
    col[steel, 1] = 0.60 + n[steel] * 0.08
    col[steel, 2] = 0.62 + n[steel] * 0.08

    rough = np.clip(0.32 + n * 0.14, 0.18, 0.55).astype(np.float32)
    h = brush * 0.25 + n * 0.15
    h[seam] -= 0.50

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.0),
    }


def generate_dice_textures(size: int) -> dict[str, np.ndarray]:
    """3x2 UV grid of all 6 faces (1..6 pips) on aged ivory/cream sculpted cubes."""
    uu, vv = _grid(size)
    n = _clay_stipple(size, 2801)

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.90 + n * 0.05
    col[:, :, 1] = 0.86 + n * 0.05
    col[:, :, 2] = 0.76 + n * 0.05
    rough = np.clip(0.46 + n * 0.12, 0.28, 0.68).astype(np.float32)
    h = n * 0.15

    # 3 columns x 2 rows -> faces 1..6
    pip_layouts = {
        (0, 0): [(0.5, 0.5)],  # 1
        (1, 0): [(0.28, 0.28), (0.72, 0.72)],  # 2
        (2, 0): [(0.26, 0.26), (0.5, 0.5), (0.74, 0.74)],  # 3
        (0, 1): [(0.28, 0.28), (0.72, 0.28), (0.28, 0.72), (0.72, 0.72)],  # 4
        (1, 1): [(0.26, 0.26), (0.74, 0.26), (0.5, 0.5), (0.26, 0.74), (0.74, 0.74)],  # 5
        (2, 1): [(0.28, 0.24), (0.72, 0.24), (0.28, 0.5), (0.72, 0.5), (0.28, 0.76), (0.72, 0.76)],  # 6
    }

    for (cx, cy), pips in pip_layouts.items():
        u0, u1 = cx / 3.0, (cx + 1) / 3.0
        v0, v1 = cy / 2.0, (cy + 1) / 2.0
        cell = (uu >= u0) & (uu < u1) & (vv >= v0) & (vv < v1)
        lu = (uu - u0) / (u1 - u0)
        lv = (vv - v0) / (v1 - v0)
        for px, py in pips:
            d = np.sqrt((lu - px) ** 2 + (lv - py) ** 2)
            pip = cell & (d < 0.095)
            col[pip] = np.array([0.11, 0.10, 0.10], dtype=np.float32)
            rough[pip] = 0.72
            h[pip] -= np.clip((0.095 - d[pip]) / 0.095, 0.0, 1.0) * 0.90

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=3.0),
    }


def generate_car_keys_textures(size: int) -> dict[str, np.ndarray]:
    """Nickel-steel keyring/keys (u < 0.45), tarnished brass key (0.45..0.72), worn black/brown leather fob (>= 0.72)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 14, 4, 2901) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.36, dtype=np.float32)
    h = n * 0.22

    steel = uu < 0.45
    brass = (uu >= 0.45) & (uu < 0.72)
    fob = uu >= 0.72

    col[steel] = np.array([0.66, 0.67, 0.70], dtype=np.float32) + n[steel, None] * 0.08
    col[brass] = np.array([0.74, 0.59, 0.28], dtype=np.float32) + n[brass, None] * 0.07
    col[fob] = np.array([0.15, 0.13, 0.12], dtype=np.float32) + n[fob, None] * 0.05
    rough[steel] = 0.30
    rough[brass] = 0.36
    rough[fob] = 0.78

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.0),
    }


def generate_peanut_bowl_textures(size: int) -> dict[str, np.ndarray]:
    """Glazed stoneware bar bowl (v < 0.55) + roasted peanut mound inside (v >= 0.55)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 3001) - 0.5
    speck = fbm(size, size, 36, 3, 3002)

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.42, dtype=np.float32)
    h = n * 0.18

    bowl = vv < 0.55
    col[bowl, 0] = 0.80 + n[bowl] * 0.05
    col[bowl, 1] = 0.73 + n[bowl] * 0.05
    col[bowl, 2] = 0.58 + n[bowl] * 0.04
    # Brown rim glaze stripe near v = 0.48
    rim = bowl & (vv > 0.45)
    col[rim] *= np.array([0.76, 0.65, 0.54], dtype=np.float32)
    # Stoneware speckles
    sp = bowl & (speck > 0.76)
    col[sp] *= 0.65
    rough[bowl] = 0.36

    # Peanut mound (v >= 0.55)
    nuts = ~bowl
    criss = (np.sin(uu * 42.0 * np.pi) * np.sin(vv * 42.0 * np.pi)) * 0.5 + 0.5
    col[nuts, 0] = 0.64 + criss[nuts] * 0.16 + n[nuts] * 0.08
    col[nuts, 1] = 0.48 + criss[nuts] * 0.12 + n[nuts] * 0.07
    col[nuts, 2] = 0.27 + criss[nuts] * 0.08 + n[nuts] * 0.05
    rough[nuts] = 0.88
    h[nuts] = criss[nuts] * 0.60 + n[nuts] * 0.25

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.6),
    }


def generate_peanut_textures(size: int) -> dict[str, np.ndarray]:
    """Roasted peanut shell with woven crisscross bump."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 3, 3101) - 0.5
    mesh = (np.sin(uu * 24.0 * np.pi) * np.sin(vv * 18.0 * np.pi)) * 0.5 + 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.70 + mesh * 0.12 + n * 0.06
    col[:, :, 1] = 0.53 + mesh * 0.10 + n * 0.05
    col[:, :, 2] = 0.31 + mesh * 0.06 + n * 0.04
    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": np.clip(0.88 + n * 0.08, 0.75, 0.96).astype(np.float32),
        "normal": height_to_normal(mesh * 0.65 + n * 0.2, strength=2.8),
    }


def generate_cigar_box_textures(size: int) -> dict[str, np.ndarray]:
    """Cedar wood cigar box (v < 0.55) + rolled maduro cigars with red/gold bands (v >= 0.55)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 4, 3201) - 0.5
    grain = np.sin(uu * 40.0 + fbm(size, size, 6, 3, 3202) * 8.0) * 0.5 + 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.74, dtype=np.float32)
    h = n * 0.20

    wood = vv < 0.55
    col[wood, 0] = 0.48 + grain[wood] * 0.12 + n[wood] * 0.05
    col[wood, 1] = 0.29 + grain[wood] * 0.08 + n[wood] * 0.04
    col[wood, 2] = 0.15 + grain[wood] * 0.05 + n[wood] * 0.03
    # Vintage cream/gold paper trim strip along box edge
    trim = wood & (vv > 0.46) & (vv < 0.52)
    col[trim] = np.array([0.82, 0.71, 0.44], dtype=np.float32)
    h[wood] += grain[wood] * 0.25

    cig = ~wood
    vein = np.sin((uu * 14.0 + vv * 28.0) * np.pi) * 0.5 + 0.5
    col[cig, 0] = 0.30 + vein[cig] * 0.09 + n[cig] * 0.04
    col[cig, 1] = 0.17 + vein[cig] * 0.06 + n[cig] * 0.03
    col[cig, 2] = 0.08 + vein[cig] * 0.03 + n[cig] * 0.02
    # Crimson + gold cigar band
    band = cig & (vv > 0.74) & (vv < 0.81)
    col[band] = np.array([0.62, 0.14, 0.12], dtype=np.float32)
    gline = cig & ((np.abs(vv - 0.745) < 0.008) | (np.abs(vv - 0.805) < 0.008))
    col[gline] = np.array([0.85, 0.70, 0.28], dtype=np.float32)
    rough[cig] = 0.84
    rough[band | gline] = 0.45
    h[cig] += vein[cig] * 0.30

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.2),
    }


def generate_cigar_textures(size: int) -> dict[str, np.ndarray]:
    """Single rolled maduro cigar with leaf veins and crimson/gold band."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 3301) - 0.5
    vein = np.sin((uu * 10.0 + vv * 22.0) * np.pi) * 0.5 + 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.31 + vein * 0.08 + n * 0.04
    col[:, :, 1] = 0.17 + vein * 0.05 + n * 0.03
    col[:, :, 2] = 0.08 + vein * 0.03 + n * 0.02
    rough = np.full((size, size), 0.84, dtype=np.float32)

    band = (vv > 0.68) & (vv < 0.77)
    col[band] = np.array([0.62, 0.14, 0.12], dtype=np.float32)
    gline = (np.abs(vv - 0.685) < 0.01) | (np.abs(vv - 0.765) < 0.01)
    col[gline] = np.array([0.85, 0.70, 0.28], dtype=np.float32)
    rough[band | gline] = 0.42

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(vein * 0.35 + n * 0.2, strength=2.0),
    }


def generate_steel_tool_textures(size: int, seed: int) -> dict[str, np.ndarray]:
    """Brushed gunmetal/steel for cigar cutter and bottle opener."""
    uu, vv = _grid(size)
    n = fbm(size, size, 14, 4, seed) - 0.5
    brush = fbm(size, size, 4, 3, seed + 1) - 0.5
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.58 + brush * 0.08 + n * 0.06
    col[:, :, 1] = 0.60 + brush * 0.08 + n * 0.06
    col[:, :, 2] = 0.63 + brush * 0.08 + n * 0.06
    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": np.clip(0.32 + n * 0.12, 0.18, 0.52).astype(np.float32),
        "normal": height_to_normal(brush * 0.22 + n * 0.15, strength=1.8),
    }


def generate_matchbook_textures(size: int) -> dict[str, np.ndarray]:
    """Folded vintage cream & burgundy paper matchbook with dark striker strip."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 4, 3501) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.87 + n * 0.05
    col[:, :, 1] = 0.81 + n * 0.05
    col[:, :, 2] = 0.68 + n * 0.04
    rough = np.full((size, size), 0.82, dtype=np.float32)
    h = n * 0.18

    # Burgundy cover panel
    panel = (uu > 0.10) & (uu < 0.90) & (vv > 0.25) & (vv < 0.88)
    col[panel] = np.array([0.48, 0.13, 0.14], dtype=np.float32) + n[panel, None] * 0.04
    # Cream diamond emblem
    em = (np.abs(uu - 0.5) / 0.18 + np.abs(vv - 0.56) / 0.18) < 1.0
    col[em] = np.array([0.88, 0.82, 0.67], dtype=np.float32)
    # Gritty dark-brown striker strip along bottom edge
    striker = vv < 0.18
    grit = fbm(size, size, 32, 3, 3502)
    col[striker] = np.array([0.24, 0.14, 0.10], dtype=np.float32) + grit[striker, None] * 0.08
    rough[striker] = 0.96
    h[striker] = grit[striker] * 0.70

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.2),
    }


def generate_beer_case_textures(size: int) -> dict[str, np.ndarray]:
    """Kraft-cardboard 6-pack carrier (v < 0.55) + brown beer glass (0.55..0.85) + gold caps (>= 0.85)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 3601) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.86, dtype=np.float32)
    h = n * 0.22

    box = vv < 0.55
    col[box, 0] = 0.62 + n[box] * 0.07
    col[box, 1] = 0.47 + n[box] * 0.06
    col[box, 2] = 0.30 + n[box] * 0.05
    # Vintage dark red stripe across cardboard carrier
    stripe = box & (vv > 0.20) & (vv < 0.36)
    col[stripe] = np.array([0.46, 0.14, 0.12], dtype=np.float32) + n[stripe, None] * 0.04
    # Cream inner badge on stripe
    badge = stripe & (uu > 0.32) & (uu < 0.68)
    col[badge] = np.array([0.85, 0.78, 0.62], dtype=np.float32)

    glass = (vv >= 0.55) & (vv < 0.85)
    col[glass] = np.array([0.24, 0.13, 0.06], dtype=np.float32) + n[glass, None] * 0.03
    rough[glass] = 0.14

    cap = vv >= 0.85
    col[cap] = np.array([0.78, 0.58, 0.20], dtype=np.float32) + n[cap, None] * 0.04
    rough[cap] = 0.34

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=1.8),
    }


def generate_beer_bottle_textures(size: int) -> dict[str, np.ndarray]:
    """Brown longneck beer bottle with vintage cream/red label & gold crown cap."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 3, 3701) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.24 + n * 0.03
    col[:, :, 1] = 0.12 + n * 0.02
    col[:, :, 2] = 0.05 + n * 0.01
    rough = np.full((size, size), 0.14, dtype=np.float32)
    h = n * 0.10

    lbl = (uu > 0.25) & (uu < 0.75) & (vv > 0.18) & (vv < 0.46)
    col[lbl] = np.array([0.86, 0.78, 0.60], dtype=np.float32)
    band = lbl & (vv > 0.28) & (vv < 0.36)
    col[band] = np.array([0.52, 0.14, 0.12], dtype=np.float32)
    rough[lbl] = 0.84
    h[lbl] += 0.18

    cap = vv >= 0.90
    col[cap] = np.array([0.80, 0.60, 0.22], dtype=np.float32)
    rough[cap] = 0.32

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=1.6),
    }


def generate_bottle_caps_textures(size: int) -> dict[str, np.ndarray]:
    """Crimped vintage brass-gold & burgundy crown bottle cap."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 3, 3801) - 0.5
    rad = np.sqrt((uu - 0.5) ** 2 + (vv - 0.5) ** 2) * 2.0

    col = np.zeros((size, size, 3), dtype=np.float32)
    # Gold crimped rim, deep burgundy center stamp
    col[:, :, 0] = 0.78 + n * 0.06
    col[:, :, 1] = 0.57 + n * 0.05
    col[:, :, 2] = 0.20 + n * 0.03
    center = rad < 0.68
    col[center] = np.array([0.54, 0.15, 0.13], dtype=np.float32) + n[center, None] * 0.05
    ring = (rad >= 0.62) & (rad < 0.72)
    col[ring] = np.array([0.86, 0.75, 0.44], dtype=np.float32)

    rough = np.clip(0.32 + n * 0.10, 0.20, 0.50).astype(np.float32)
    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(n * 0.25, strength=1.8),
    }

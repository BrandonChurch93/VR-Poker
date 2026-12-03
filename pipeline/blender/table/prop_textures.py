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
    """2-column UV atlas: left half = ornate plum-violet lattice card back with oval medallion (V1), right half = vintage ivory face."""
    uu, vv = _grid(size)
    n_paper = fbm(size, size, 10, 4, 2001) - 0.5

    # Aged cream card stock base
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.89 + n_paper * 0.04
    col[:, :, 1] = 0.86 + n_paper * 0.04
    col[:, :, 2] = 0.80 + n_paper * 0.04

    rough = np.clip(0.68 + n_paper * 0.10, 0.48, 0.88).astype(np.float32)
    h = n_paper * 0.10

    # Left half: CARD BACK (u in [0, 0.49]) -> local lu in [0, 1], lv in [0, 1]
    # Reserve u in [0.49, 0.51] as clean cream paper strip for side-edge UVs
    left = uu < 0.49
    lu = np.clip(uu / 0.49, 0.0, 1.0)
    lv = vv

    # Thinner outer cream border (~5.5% width, ~4.5% height) matching V1
    in_outer = left & (lu > 0.055) & (lu < 0.945) & (lv > 0.045) & (lv < 0.955)
    in_frame = left & (lu > 0.072) & (lu < 0.928) & (lv > 0.058) & (lv < 0.942)
    in_inner = left & (lu > 0.090) & (lu < 0.910) & (lv > 0.072) & (lv < 0.928)

    plum_dark = np.array([0.27, 0.20, 0.34], dtype=np.float32)
    plum_mid = np.array([0.41, 0.32, 0.48], dtype=np.float32)
    cream_line = np.array([0.87, 0.84, 0.78], dtype=np.float32)

    col[in_outer] = plum_dark
    col[in_frame] = cream_line
    col[in_inner] = plum_mid

    # Fine ornate diagonal crosshatch lattice + delicate secondary lace weave (matching V1)
    diag1 = np.abs(np.sin((lu * 20.0 + lv * 28.0) * np.pi))
    diag2 = np.abs(np.sin((lu * 20.0 - lv * 28.0) * np.pi))
    fine_lattice = (diag1 < 0.22) | (diag2 < 0.22)
    lace_dot = (np.sin(lu * 40.0 * np.pi) * np.sin(lv * 56.0 * np.pi)) > 0.55
    pat_mask = in_inner & fine_lattice
    col[pat_mask] = col[pat_mask] * 0.42 + cream_line * 0.58
    col[in_inner & lace_dot & ~fine_lattice] = plum_dark * 0.85 + cream_line * 0.15

    # Corner scrollwork accents inside inner frame
    for cx, cy in ((0.145, 0.125), (0.855, 0.125), (0.145, 0.875), (0.855, 0.875)):
        cd = np.sqrt(((lu - cx) / 0.042) ** 2 + ((lv - cy) / 0.036) ** 2)
        col[in_inner & (cd < 1.0) & (cd > 0.55)] = cream_line * 0.92
        col[in_inner & (cd <= 0.55)] = plum_dark

    # Delicate central oval medallion (matching V1, NOT a chunky diamond)
    oval_r = np.sqrt(((lu - 0.5) / 0.135) ** 2 + ((lv - 0.5) / 0.165) ** 2)
    col[in_inner & (oval_r < 1.0) & (oval_r >= 0.82)] = plum_dark
    col[in_inner & (oval_r < 0.82) & (oval_r >= 0.64)] = cream_line * 0.94
    col[in_inner & (oval_r < 0.64) & (oval_r >= 0.46)] = plum_mid
    col[in_inner & (oval_r < 0.46) & (oval_r >= 0.28)] = cream_line * 0.90
    col[in_inner & (oval_r < 0.28)] = plum_dark
    h[pat_mask] += 0.06

    # Right half: CARD FACE (u in [0.51, 1.0]) -> local ru in [0, 1]
    right = uu >= 0.51
    ru = np.clip((uu - 0.51) / 0.49, 0.0, 1.0)
    # Subtle vintage inner hairline border
    face_border = right & (
        ((np.abs(ru - 0.08) < 0.010) | (np.abs(ru - 0.92) < 0.010)) & (lv > 0.06) & (lv < 0.94)
        | ((np.abs(lv - 0.06) < 0.008) | (np.abs(lv - 0.94) < 0.008)) & (ru > 0.08) & (ru < 0.92)
    )
    col[face_border] *= 0.86

    # Classic crimson diamond pips (center + 2 corners)
    crimson = np.array([0.62, 0.13, 0.12], dtype=np.float32)
    pip_c = right & ((np.abs(ru - 0.50) / 0.14 + np.abs(lv - 0.50) / 0.16) < 1.0)
    pip_tl = right & ((np.abs(ru - 0.19) / 0.055 + np.abs(lv - 0.82) / 0.065) < 1.0)
    pip_br = right & ((np.abs(ru - 0.81) / 0.055 + np.abs(lv - 0.18) / 0.065) < 1.0)
    col[pip_c | pip_tl | pip_br] = crimson

    # Subtle thumb wear darkening around edges (keep side-edge strip u in [0.49, 0.51] clean cream)
    edge_v = np.minimum(np.minimum(lu, 1.0 - lu), np.minimum(lv, 1.0 - lv))
    edge_r = np.minimum(np.minimum(ru, 1.0 - ru), np.minimum(lv, 1.0 - lv))
    wear = np.where(left, np.clip((0.08 - edge_v) / 0.08, 0.0, 1.0), np.where(right, np.clip((0.08 - edge_r) / 0.08, 0.0, 1.0), 0.0))
    col *= (1.0 - wear[:, :, None] * 0.06)

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=1.0),
    }


def generate_banded_stack_textures(size: int) -> dict[str, np.ndarray]:
    """Engraved grey-cream play-money bills under a tan paper band (V1): top face (v < 0.65) + ruffled paper edges (v >= 0.65)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2102) - 0.5
    grain = fbm(size, size, 32, 3, 2103) - 0.5

    # Aged grey-cream engraved bill paper (matching V1/V2/V3)
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.76 + n * 0.05
    col[:, :, 1] = 0.75 + n * 0.05
    col[:, :, 2] = 0.69 + n * 0.04
    rough = np.clip(0.86 + grain * 0.08, 0.74, 0.96).astype(np.float32)
    h = n * 0.16

    # Top/bottom bill face: v in [0, 0.65]
    top = vv < 0.65
    lv = np.clip(vv / 0.65, 0.0, 1.0)
    ink = np.array([0.24, 0.27, 0.23], dtype=np.float32)

    # Outer & inner engraved guilloche rectangular frames (no real bill/face/denomination)
    in_bill = top & (uu > 0.045) & (uu < 0.955) & (lv > 0.075) & (lv < 0.925)
    in_field = top & (uu > 0.095) & (uu < 0.905) & (lv > 0.155) & (lv < 0.845)
    border_band = in_bill & ~in_field

    # Fine guilloche wave weave inside border band
    guilloche = (np.sin(uu * 90.0 * np.pi) * np.sin(lv * 45.0 * np.pi)) > 0.05
    col[border_band] = col[border_band] * 0.52 + ink * 0.48
    col[border_band & guilloche] = col[border_band & guilloche] * 0.45 + ink * 0.55

    # Crisp thin outer & inner engraving rule lines
    rule = top & (
        (((np.abs(uu - 0.045) < 0.008) | (np.abs(uu - 0.955) < 0.008)) & (lv > 0.075) & (lv < 0.925))
        | (((np.abs(lv - 0.075) < 0.012) | (np.abs(lv - 0.925) < 0.012)) & (uu > 0.045) & (uu < 0.955))
        | (((np.abs(uu - 0.095) < 0.006) | (np.abs(uu - 0.905) < 0.006)) & (lv > 0.155) & (lv < 0.845))
        | (((np.abs(lv - 0.155) < 0.010) | (np.abs(lv - 0.845) < 0.010)) & (uu > 0.095) & (uu < 0.905))
    )
    col[rule] = ink

    # Fine intaglio horizontal engraving lines across inner bill field
    etch = in_field & (np.sin(lv * 54.0 * np.pi) > 0.25)
    col[etch] = col[etch] * 0.86 + ink * 0.14

    # Engraved corner medallions (small ornate corner scrolls, no real numbers)
    for cx, cy in ((0.135, 0.24), (0.865, 0.24), (0.135, 0.76), (0.865, 0.76)):
        d = np.sqrt(((uu - cx) / 0.045) ** 2 + ((lv - cy) / 0.095) ** 2)
        col[top & (d < 1.0) & (d > 0.65)] = ink * 0.75 + col[top & (d < 1.0) & (d > 0.65)] * 0.25
        col[top & (d <= 0.42)] = ink * 0.60 + col[top & (d <= 0.42)] * 0.40

    # Left & right subtle engraved geometric rosettes (visible on either side of the paper band)
    for cx in (0.27, 0.73):
        rd = np.sqrt(((uu - cx) / 0.085) ** 2 + ((lv - 0.50) / 0.18) ** 2)
        ang = np.arctan2((lv - 0.50) / 0.18, (uu - cx) / 0.085)
        star = 0.82 + 0.14 * np.cos(ang * 12.0)
        rosette = in_field & (rd < star) & (rd > star - 0.22)
        col[rosette] = col[rosette] * 0.42 + ink * 0.58
        col[in_field & (rd < 0.35)] = col[in_field & (rd < 0.35)] * 0.65 + ink * 0.35

    # Stacked bill edges: v >= 0.65 -> horizontal layered grey-cream paper striations
    edge = ~top
    stripes = np.sin(vv * 170.0 + n * 4.0) * 0.5 + 0.5
    col[edge, 0] = 0.67 + stripes[edge] * 0.13 + n[edge] * 0.04
    col[edge, 1] = 0.66 + stripes[edge] * 0.13 + n[edge] * 0.04
    col[edge, 2] = 0.60 + stripes[edge] * 0.11 + n[edge] * 0.04
    h[edge] += stripes[edge] * 0.45

    # Tan kraft paper currency band wrapped around middle (u in [0.415, 0.585]) on BOTH top & edge
    band = (uu >= 0.415) & (uu <= 0.585)
    band_col = np.array([0.80, 0.67, 0.45], dtype=np.float32)
    col[band] = band_col + n[band, None] * 0.04
    band_trim = band & ((np.abs(uu - 0.430) < 0.007) | (np.abs(uu - 0.570) < 0.007))
    col[band_trim] = np.array([0.52, 0.39, 0.22], dtype=np.float32)
    h[band] += 0.30
    rough[band] = 0.88

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.2),
    }


def generate_roll_textures(size: int) -> dict[str, np.ndarray]:
    """Money roll: engraved bill print outside (v < 0.62) with tan rubber band + spiral bill ends (v >= 0.62)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2201) - 0.5

    # Aged grey-cream bill paper matching banded stacks
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.76 + n * 0.05
    col[:, :, 1] = 0.75 + n * 0.05
    col[:, :, 2] = 0.69 + n * 0.04
    rough = np.clip(0.86 + n * 0.08, 0.72, 0.96).astype(np.float32)
    h = n * 0.16

    # Outer wrap (v < 0.62): engraved bill border, fine intaglio hatching, rosettes, overlap seam
    wrap = vv < 0.62
    lv = np.clip(vv / 0.62, 0.0, 1.0)
    ink = np.array([0.24, 0.27, 0.23], dtype=np.float32)

    # Top and bottom guilloche bill border bands along cylinder ends
    b_band = wrap & (((lv > 0.05) & (lv < 0.16)) | ((lv > 0.84) & (lv < 0.95)))
    guil = (np.sin(uu * 84.0 * np.pi) * np.sin(lv * 40.0 * np.pi)) > 0.0
    col[b_band] = col[b_band] * 0.55 + ink * 0.45
    col[b_band & guil] = col[b_band & guil] * 0.45 + ink * 0.55
    b_rule = wrap & (
        (np.abs(lv - 0.05) < 0.012) | (np.abs(lv - 0.16) < 0.010)
        | (np.abs(lv - 0.84) < 0.010) | (np.abs(lv - 0.95) < 0.012)
    )
    col[b_rule] = ink

    # Fine engraved horizontal lines & medallions around the circumference
    field = wrap & (lv >= 0.16) & (lv <= 0.84)
    etch = field & (np.sin(lv * 48.0 * np.pi) > 0.25)
    col[etch] = col[etch] * 0.86 + ink * 0.14
    for cu in (0.18, 0.50, 0.82):
        for clv in (0.28, 0.72):
            rd = np.sqrt(((uu - cu) / 0.07) ** 2 + ((lv - clv) / 0.09) ** 2)
            col[field & (rd < 1.0) & (rd > 0.60)] = col[field & (rd < 1.0) & (rd > 0.60)] * 0.45 + ink * 0.55

    # Overlap edge crease where outer bill terminates
    seam = wrap & (np.abs(uu - 0.5) < 0.012)
    col[seam] *= 0.72
    h[seam] -= 0.32

    # Tan rubber band cinched around middle of roll (narrower, crisp rubber band like V2/V3)
    rband = wrap & (lv > 0.44) & (lv < 0.56)
    col[rband] = np.array([0.76, 0.63, 0.42], dtype=np.float32) + n[rband, None] * 0.04
    rband_edge = wrap & ((np.abs(lv - 0.44) < 0.012) | (np.abs(lv - 0.56) < 0.012))
    col[rband_edge] *= 0.68
    rough[rband] = 0.78
    h[rband] += 0.42

    # End caps (v >= 0.62): crisp multi-layer spiral of rolled bills
    cap = ~wrap
    cu = (uu - 0.5) * 2.0
    cv = ((vv - 0.62) / 0.38 - 0.5) * 2.0
    rad = np.sqrt(cu * cu + cv * cv)
    ang = np.arctan2(cv, cu)
    spiral = np.sin((rad * 14.0 + ang / (2.0 * np.pi)) * 2.0 * np.pi) * 0.5 + 0.5
    col[cap, 0] = 0.46 + spiral[cap] * 0.34
    col[cap, 1] = 0.46 + spiral[cap] * 0.33
    col[cap, 2] = 0.41 + spiral[cap] * 0.29
    # Dark center hollow of rolled bills
    hollow = cap & (rad < 0.18)
    col[hollow] *= 0.28
    h[cap] += spiral[cap] * 0.55

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.6),
    }


def generate_whiskey_glass_textures(size: int) -> dict[str, np.ndarray]:
    """Clear heavy-bottomed rocks tumbler using KHR_materials_transmission (V1/V2/V3, kit/04 item 9)."""
    uu, vv = _grid(size)
    ripple = fbm(size, size, 8, 3, 2301) - 0.5

    # Crystal-clear slightly warm glass tint (transmissive, catches sharp lamp glints)
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.94 + ripple * 0.02
    col[:, :, 1] = 0.96 + ripple * 0.02
    col[:, :, 2] = 0.95 + ripple * 0.02

    # High transmission on walls (0.93), slightly lower on thick heavy base & lip rim for crisp refraction
    trans = np.full((size, size), 0.93, dtype=np.float32)
    trans = np.where(vv < 0.18, 0.84, trans)
    trans = np.where(vv > 0.94, 0.86, trans)

    rough = np.clip(0.045 + np.abs(ripple) * 0.03, 0.03, 0.10).astype(np.float32)
    h = ripple * 0.08

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "transmission": trans,
        "normal": height_to_normal(h, strength=0.6),
    }


def generate_liquid_textures(size: int) -> dict[str, np.ndarray]:
    """Rich translucent-looking golden-amber bourbon whiskey authored in true sRGB (V1/V2/V3)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 8, 3, 2401) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    grad = np.clip(vv, 0.0, 1.0)
    # True sRGB amber bourbon: deep warm amber at base -> glowing golden-amber at meniscus
    col[:, :, 0] = 0.62 + grad * 0.24 + n * 0.03
    col[:, :, 1] = 0.28 + grad * 0.20 + n * 0.02
    col[:, :, 2] = 0.04 + grad * 0.06 + n * 0.01

    rough = np.clip(0.05 + np.abs(n) * 0.04, 0.03, 0.12).astype(np.float32)
    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(n * 0.10, strength=0.6),
    }


def generate_whiskey_bottle_textures(size: int) -> dict[str, np.ndarray]:
    """Clear glass whiskey bottle (KHR_materials_transmission) with opaque tan mop label, dark neck band, and threaded glass neck (V1/V2)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 4, 2501) - 0.5

    # Crystal-clear glass body, shoulders & neck (amber whiskey comes from the inner liquid mesh!)
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.94 + n * 0.02
    col[:, :, 1] = 0.95 + n * 0.02
    col[:, :, 2] = 0.93 + n * 0.02
    trans = np.full((size, size), 0.93, dtype=np.float32)
    rough = np.full((size, size), 0.05, dtype=np.float32)
    h = n * 0.08

    # Slightly thicker base glass refraction (v < 0.06)
    base = vv < 0.06
    trans[base] = 0.85

    # Opaque tan paper front label (V1/V2): u in [0.27, 0.73], v in [0.16, 0.52], NO thick black frame
    lbl = (uu >= 0.27) & (uu <= 0.73) & (vv >= 0.16) & (vv <= 0.52)
    lu = np.clip((uu - 0.27) / 0.46, 0.0, 1.0)
    lv = np.clip((vv - 0.16) / 0.36, 0.0, 1.0)

    paper = np.array([0.78, 0.68, 0.50], dtype=np.float32)
    ink = np.array([0.16, 0.12, 0.09], dtype=np.float32)
    col[lbl] = paper + n[lbl, None] * 0.04
    trans[lbl] = 0.0
    rough[lbl] = 0.88
    h[lbl] += 0.20

    # Very subtle aged paper edge darkening (NOT a heavy black border)
    lbl_edge = lbl & ((lu < 0.03) | (lu > 0.97) | (lv < 0.03) | (lv > 0.97))
    col[lbl_edge] *= 0.86

    # Drawn dark-ink mop (angled handle + string mop head + small bucket silhouette matching V1 & V2)
    # Mop handle leaning from top-right (0.62, 0.86) down to mop head (0.48, 0.34)
    handle = lbl & (np.abs((lu - 0.48) - (lv - 0.34) * 0.27) < 0.022) & (lv > 0.32) & (lv < 0.88)
    # Mop clamp collar
    collar = lbl & (np.abs(lu - 0.48) < 0.065) & (lv > 0.30) & (lv < 0.36)
    # Flared string mop head (lv in [0.12, 0.32]) with drawn strand lines
    spread = 0.06 + (0.32 - lv) * 0.85
    in_mop = lbl & (lv >= 0.12) & (lv <= 0.32) & (np.abs(lu - 0.48) < spread)
    mop_outline = lbl & (lv >= 0.12) & (lv <= 0.32) & (
        (np.abs(np.abs(lu - 0.48) - spread) < 0.022) | (np.abs(lv - 0.13) < 0.020)
    )
    mop_strands = in_mop & (np.abs(np.sin((lu - 0.48) * 42.0 + (0.32 - lv) * 8.0)) < 0.28)
    # Small mop bucket outline on left (V2)
    b_w = 0.08 + (lv - 0.14) * 0.18
    bucket = lbl & (lv >= 0.14) & (lv <= 0.36) & (
        (np.abs(np.abs(lu - 0.26) - b_w) < 0.018)
        | ((np.abs(lv - 0.15) < 0.018) & (np.abs(lu - 0.26) < 0.085))
        | ((np.abs(lv - 0.35) < 0.018) & (np.abs(lu - 0.26) < 0.125))
    )
    col[handle | collar | mop_outline | mop_strands | bucket] = ink

    # Dark neck band just below the threaded neck (v in [0.80, 0.865])
    band = (vv >= 0.80) & (vv <= 0.865)
    col[band] = np.array([0.14, 0.12, 0.11], dtype=np.float32) + n[band, None] * 0.03
    trans[band] = 0.0
    rough[band] = 0.42
    h[band] += 0.25

    # Threaded glass neck ridges (v > 0.865)
    threads = vv > 0.865
    thread_wave = np.sin(vv * 160.0 * np.pi) * 0.5 + 0.5
    col[threads] = np.array([0.88, 0.89, 0.88], dtype=np.float32) + thread_wave[threads, None] * 0.08
    trans[threads] = 0.84
    rough[threads] = 0.08
    h[threads] += thread_wave[threads] * 0.45

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "transmission": trans,
        "normal": height_to_normal(h, strength=1.8),
    }


def generate_ashtray_textures(size: int) -> dict[str, np.ndarray]:
    """Clear heavy glass ashtray (v < 0.56, KHR_materials_transmission), matte ash bed (0.56..0.82), cigarette butts (v >= 0.82) (V1/V3)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2601) - 0.5
    ash_n = fbm(size, size, 28, 4, 2602)

    col = np.zeros((size, size, 3), dtype=np.float32)
    trans = np.zeros((size, size), dtype=np.float32)
    rough = np.full((size, size), 0.06, dtype=np.float32)
    h = np.zeros((size, size), dtype=np.float32)

    # Clear heavy pressed glass rim, walls, and bottom (v < 0.56)
    glass = vv < 0.56
    col[glass, 0] = 0.91 + n[glass] * 0.02
    col[glass, 1] = 0.93 + n[glass] * 0.02
    col[glass, 2] = 0.94 + n[glass] * 0.02
    trans[glass] = 0.88
    rough[glass] = 0.06 + np.abs(n[glass]) * 0.03
    h[glass] = n[glass] * 0.08

    # Matte grey-charcoal ash bed (0.56 <= v < 0.82, opaque)
    ash = (vv >= 0.56) & (vv < 0.82)
    col[ash, 0] = 0.28 + ash_n[ash] * 0.26
    col[ash, 1] = 0.28 + ash_n[ash] * 0.25
    col[ash, 2] = 0.29 + ash_n[ash] * 0.25
    trans[ash] = 0.0
    rough[ash] = 0.94
    h[ash] = ash_n[ash] * 0.65

    # Cigarette butts (v >= 0.82, opaque): u < 0.35 filter tan, 0.35..0.82 paper white, >= 0.82 charred tip
    butt = vv >= 0.82
    flt = butt & (uu < 0.35)
    pap = butt & (uu >= 0.35) & (uu < 0.82)
    chr_ = butt & (uu >= 0.82)
    col[flt] = np.array([0.74, 0.49, 0.26], dtype=np.float32) + n[flt, None] * 0.05
    col[pap] = np.array([0.87, 0.84, 0.78], dtype=np.float32) + n[pap, None] * 0.04
    col[chr_] = np.array([0.16, 0.14, 0.14], dtype=np.float32) + n[chr_, None] * 0.04
    trans[butt] = 0.0
    rough[butt] = 0.90
    h[butt] = n[butt] * 0.25

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": np.clip(rough, 0.04, 0.98),
        "transmission": trans,
        "normal": height_to_normal(h, strength=1.8),
    }


def generate_lighter_textures(size: int) -> dict[str, np.ndarray]:
    """Brushed vintage brass Zippo flip-top lighter (u < 0.74) with worn edges & perforated steel chimney/wheel (u >= 0.74) (V1/V2)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2701) - 0.5
    brush = fbm(size, size, 4, 3, 2702) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    metal = np.full((size, size), 0.82, dtype=np.float32)

    # Warm aged brushed brass (u < 0.74)
    brass = uu < 0.74
    col[brass, 0] = 0.76 + brush[brass] * 0.07 + n[brass] * 0.04
    col[brass, 1] = 0.59 + brush[brass] * 0.06 + n[brass] * 0.04
    col[brass, 2] = 0.22 + brush[brass] * 0.03 + n[brass] * 0.02

    # Brushed steel chimney / striker wheel (u >= 0.74) with dark windguard perforations
    steel = ~brass
    col[steel, 0] = 0.62 + n[steel] * 0.07
    col[steel, 1] = 0.63 + n[steel] * 0.07
    col[steel, 2] = 0.65 + n[steel] * 0.07
    # Windguard ventilation holes on chimney
    su = (uu - 0.74) / 0.26
    for hx in (0.28, 0.52, 0.76):
        for hy in (0.30, 0.55, 0.78):
            hd = np.sqrt((su - hx) ** 2 + (vv - hy) ** 2)
            hole = steel & (hd < 0.065)
            col[hole] = np.array([0.08, 0.07, 0.06], dtype=np.float32)
            metal[hole] = 0.0

    rough = np.clip(0.30 + n * 0.12, 0.18, 0.52).astype(np.float32)
    h = brush * 0.22 + n * 0.14

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
        "normal": height_to_normal(h, strength=1.8),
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
    """Silver steel keyring & key blades (u < 0.50) + black plastic key heads & black plastic car fob (u >= 0.50) (V1/V3)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 14, 4, 2901) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.36, dtype=np.float32)
    metal = np.zeros((size, size), dtype=np.float32)
    h = n * 0.16

    silver = uu < 0.50
    plastic = ~silver

    col[silver] = np.array([0.75, 0.77, 0.79], dtype=np.float32) + n[silver, None] * 0.06
    rough[silver] = 0.24
    metal[silver] = 0.88

    # Matte-satin molded black plastic for key heads and car fob
    col[plastic] = np.array([0.10, 0.10, 0.11], dtype=np.float32) + n[plastic, None] * 0.02
    rough[plastic] = 0.46
    metal[plastic] = 0.0

    # Subtle recessed dark-grey buttons on the fob (u in [0.76, 0.96])
    fob = uu >= 0.74
    fu = np.clip((uu - 0.74) / 0.26, 0.0, 1.0)
    for bv in (0.34, 0.56, 0.74):
        bd = np.sqrt(((fu - 0.50) / 0.22) ** 2 + ((vv - bv) / 0.065) ** 2)
        btn = fob & (bd < 1.0)
        col[btn] = np.array([0.16, 0.16, 0.18], dtype=np.float32)
        h[btn] += 0.25

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
        "normal": height_to_normal(h, strength=1.8),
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

"""Deterministic procedural PBR texture generator for Phase 4 table unit (Pass 2: loose props).

Pure numpy (no external image dependencies). Produces sRGB albedo (RGB or RGBA for
translucent glass props), tangent-space normal, and roughness maps matching VR Poker's
1980s stop-motion miniature/clay aesthetic under live L3 lighting.
"""

from __future__ import annotations

import math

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


_CARD_GLYPHS: dict[str, tuple[str, ...]] = {
    "2": ("01110", "10001", "00001", "00110", "01000", "10000", "11111"),
    "3": ("11110", "00001", "00001", "01110", "00001", "00001", "11110"),
    "4": ("00010", "00110", "01010", "10010", "11111", "00010", "00010"),
    "5": ("11111", "10000", "11110", "00001", "00001", "10001", "01110"),
    "6": ("01110", "10000", "11110", "10001", "10001", "10001", "01110"),
    "7": ("11111", "00001", "00010", "00100", "01000", "01000", "01000"),
    "8": ("01110", "10001", "10001", "01110", "10001", "10001", "01110"),
    "9": ("01110", "10001", "10001", "01111", "00001", "00001", "01110"),
    "1": ("00100", "01100", "00100", "00100", "00100", "00100", "01110"),
    "0": ("01110", "10001", "10011", "10101", "11001", "10001", "01110"),
    "J": ("00111", "00010", "00010", "00010", "10010", "10010", "01100"),
    "Q": ("01110", "10001", "10001", "10001", "10101", "10010", "01101"),
    "K": ("10001", "10010", "10100", "11000", "10100", "10010", "10001"),
    "A": ("01110", "10001", "10001", "11111", "10001", "10001", "10001"),
}

_CARD_PIPS: dict[int, tuple[tuple[float, float, bool], ...]] = {
    2: ((0.5, 0.25, False), (0.5, 0.75, True)),
    3: ((0.5, 0.23, False), (0.5, 0.50, False), (0.5, 0.77, True)),
    4: ((0.35, 0.25, False), (0.65, 0.25, False), (0.35, 0.75, True), (0.65, 0.75, True)),
    5: ((0.35, 0.25, False), (0.65, 0.25, False), (0.50, 0.50, False), (0.35, 0.75, True), (0.65, 0.75, True)),
    6: ((0.35, 0.24, False), (0.65, 0.24, False), (0.35, 0.50, False), (0.65, 0.50, False), (0.35, 0.76, True), (0.65, 0.76, True)),
    7: ((0.35, 0.23, False), (0.65, 0.23, False), (0.50, 0.37, False), (0.35, 0.50, False), (0.65, 0.50, False), (0.35, 0.77, True), (0.65, 0.77, True)),
    8: ((0.35, 0.23, False), (0.65, 0.23, False), (0.50, 0.37, False), (0.35, 0.50, False), (0.65, 0.50, False), (0.50, 0.63, True), (0.35, 0.77, True), (0.65, 0.77, True)),
    9: ((0.34, 0.21, False), (0.66, 0.21, False), (0.34, 0.40, False), (0.66, 0.40, False), (0.50, 0.50, False), (0.34, 0.60, True), (0.66, 0.60, True), (0.34, 0.79, True), (0.66, 0.79, True)),
    10: ((0.34, 0.21, False), (0.66, 0.21, False), (0.50, 0.30, False), (0.34, 0.40, False), (0.66, 0.40, False), (0.34, 0.60, True), (0.66, 0.60, True), (0.50, 0.70, True), (0.34, 0.79, True), (0.66, 0.79, True)),
}


def _suit_mask(suit: str, nx: np.ndarray, ny: np.ndarray) -> np.ndarray:
    """Vectorized suit silhouette on normalized [-1, 1]^2 (ny = -1 top, +1 bottom)."""
    if suit == "d":
        return (np.abs(nx) * 1.25 + np.abs(ny) * 0.95) <= 0.92
    y = -ny
    if suit == "h":
        lobes = (y >= 0.05) & (((np.abs(nx) - 0.42) ** 2 + (y - 0.36) ** 2) <= 0.44 ** 2)
        tip = (y < 0.05) & (y >= -0.92) & (np.abs(nx) <= (y + 0.92) * 0.96)
        return lobes | tip
    if suit == "s":
        stem = (y <= -0.58) & (y >= -0.95) & (np.abs(nx) <= 0.19 + (-0.58 - y) * 0.70)
        tip = (y >= 0.08) & (y <= 0.95) & (np.abs(nx) <= (0.95 - y) * 0.95)
        lobes = (y < 0.08) & (y >= -0.62) & (((np.abs(nx) - 0.38) ** 2 + (y + 0.14) ** 2) <= 0.42 ** 2)
        return stem | tip | lobes
    # Clubs
    stem = (y <= -0.45) & (y >= -0.94) & (np.abs(nx) <= 0.17 + (-0.45 - y) * 0.65)
    top = (nx ** 2 + (y - 0.42) ** 2) <= 0.36 ** 2
    side = ((np.abs(nx) - 0.40) ** 2 + (y + 0.08) ** 2) <= 0.36 ** 2
    core = (nx ** 2 + y ** 2) <= 0.24 ** 2
    return stem | top | side | core


def _stamp_glyph(
    cell: np.ndarray, x0: int, y0: int, scale: int, text: str, rgb: np.ndarray, rot180: bool = False
) -> None:
    ch_h, ch_w = cell.shape[0], cell.shape[1]
    cw = 5 * scale
    gap = max(1, scale)
    tot_w = len(text) * cw + (len(text) - 1) * gap
    tot_h = 7 * scale
    for ci, ch in enumerate(text):
        g = _CARD_GLYPHS.get(ch)
        if g is None:
            continue
        bx = ci * (cw + gap)
        for gy, row_s in enumerate(g):
            for gx, bit in enumerate(row_s):
                if bit != "1":
                    continue
                lx0 = bx + gx * scale
                ly0 = gy * scale
                if rot180:
                    px0 = x0 + tot_w - (lx0 + scale)
                    py0 = y0 + tot_h - (ly0 + scale)
                else:
                    px0 = x0 + lx0
                    py0 = y0 + ly0
                px1 = min(ch_w, px0 + scale)
                py1 = min(ch_h, py0 + scale)
                px0_c = max(0, px0)
                py0_c = max(0, py0)
                if px0_c < px1 and py0_c < py1:
                    # Flip Y so row 0 in Blender image (v=0) is bottom of card
                    cell[ch_h - py1 : ch_h - py0_c, px0_c:px1] = rgb


def generate_cards_textures(size: int) -> dict[str, np.ndarray]:
    """Single-draw card atlas (W = 2*size, H = 1.25*size):
    - v in [0.00, 0.66]: 13x4 grid of all 52 distinct readable card faces (col=rank 2..A, row=suit c,d,h,s)
    - v in [0.68, 0.99], u in [0.02, 0.16]: V1 clearly drawn plum lattice card back with oval medallion & thin border
    - v in [0.68, 0.99], u in [0.22, 0.98]: clean aged-cream paper stock for side edges
    """
    w = size * 2
    h_px = int(size * 1.25)
    u = np.linspace(0.0, 1.0, w, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, h_px, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)
    n_paper = fbm(h_px, w, 12, 4, 2001) - 0.5

    # Aged cream card stock base
    col = np.zeros((h_px, w, 3), dtype=np.float32)
    col[:, :, 0] = 0.91 + n_paper * 0.035
    col[:, :, 1] = 0.87 + n_paper * 0.035
    col[:, :, 2] = 0.80 + n_paper * 0.030

    rough = np.clip(0.64 + n_paper * 0.08, 0.48, 0.84).astype(np.float32)
    hmap = n_paper * 0.08

    # ---- 1. 13x4 READABLE CARD FACES (v in [0.0, 0.66]) ----
    face_h_total = int(round(h_px * 0.66))
    cell_h = face_h_total // 4
    cell_w = w // 13
    ranks = ("2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A")
    suits = ("c", "d", "h", "s")
    black_ink = np.array([0.11, 0.10, 0.12], dtype=np.float32)
    red_ink = np.array([0.64, 0.12, 0.11], dtype=np.float32)
    gold_ink = np.array([0.70, 0.54, 0.26], dtype=np.float32)
    frame_ink = np.array([0.76, 0.70, 0.60], dtype=np.float32)

    cx_grid = np.arange(cell_w, dtype=np.float32)[None, :]
    cy_grid = np.arange(cell_h, dtype=np.float32)[:, None]  # top-down py
    scale = max(1, cell_w // 48)

    for r_idx, suit in enumerate(suits):
        ink = red_ink if suit in ("d", "h") else black_ink
        y_base = r_idx * cell_h
        for c_idx, rank in enumerate(ranks):
            x_base = c_idx * cell_w
            cell = col[y_base : y_base + cell_h, x_base : x_base + cell_w]
            # Subtle hairline inner border
            bm = max(2, cell_w // 26)
            cell[bm, bm : cell_w - bm] = frame_ink
            cell[cell_h - 1 - bm, bm : cell_w - bm] = frame_ink
            cell[bm : cell_h - bm, bm] = frame_ink
            cell[bm : cell_h - bm, cell_w - 1 - bm] = frame_ink

            # Corner rank + suit indices (top-left & rotated bottom-right)
            c_x = max(4, int(cell_w * 0.08))
            c_y = max(4, int(cell_h * 0.055))
            r_scale = scale if rank != "10" else max(1, scale)
            r_w = len(rank) * 5 * r_scale + (len(rank) - 1) * max(1, r_scale)
            r_h = 7 * r_scale
            _stamp_glyph(cell, c_x, c_y, r_scale, rank, ink, rot180=False)
            _stamp_glyph(cell, cell_w - c_x - r_w, cell_h - c_y - r_h, r_scale, rank, ink, rot180=True)

            def _draw_pip(px_n: float, py_n: float, rx_n: float, ry_n: float, inv: bool = False) -> None:
                pcx = px_n * cell_w
                pcy = py_n * cell_h
                prx = max(2.0, rx_n * cell_w)
                pry = max(2.0, ry_n * cell_h)
                nx = (cx_grid - pcx) / prx
                ny = ((cy_grid - pcy) / pry) * (-1.0 if inv else 1.0)
                mask_td = _suit_mask(suit, nx, ny)
                cell[mask_td[::-1]] = ink

            # Corner mini-pips under/over rank
            _draw_pip((c_x + r_w * 0.5) / cell_w, (c_y + r_h) / cell_h + 0.055, 0.070, 0.048, False)
            _draw_pip((cell_w - c_x - r_w * 0.5) / cell_w, (cell_h - c_y - r_h) / cell_h - 0.055, 0.070, 0.048, True)

            if rank == "A":
                _draw_pip(0.50, 0.50, 0.22, 0.16, False)
            elif rank in ("J", "Q", "K"):
                fx0, fx1 = int(cell_w * 0.23), int(cell_w * 0.77)
                fy0, fy1 = int(cell_h * 0.19), int(cell_h * 0.81)
                cell[fy0 : fy0 + 2, fx0:fx1] = gold_ink
                cell[fy1 - 2 : fy1, fx0:fx1] = gold_ink
                cell[fy0:fy1, fx0 : fx0 + 2] = gold_ink
                cell[fy0:fy1, fx1 - 2 : fx1] = gold_ink
                big_s = scale * 2 + 1
                bw = 5 * big_s
                bh = 7 * big_s
                _stamp_glyph(cell, (cell_w - bw) // 2, (cell_h - bh) // 2, big_s, rank, ink, rot180=False)
                _draw_pip(0.35, 0.29, 0.09, 0.065, False)
                _draw_pip(0.65, 0.71, 0.09, 0.065, True)
            else:
                for pnx, pny, pinv in _CARD_PIPS[int(rank)]:
                    _draw_pip(pnx, pny, 0.11, 0.078, pinv)

    # ---- 2. V1 CARD BACK (u in [0.02, 0.16], v in [0.68, 0.99]) ----
    # Matches V1: clearly drawn plum lattice, vertically elongated oval medallion, thinner border (#dbaca8 / deep plum)
    back = (uu >= 0.02) & (uu <= 0.16) & (vv >= 0.68) & (vv <= 0.99)
    bu = np.clip((uu - 0.02) / 0.14, 0.0, 1.0)
    bv = np.clip((vv - 0.68) / 0.31, 0.0, 1.0)

    # Thinner aged-cream/dusty-rose outer border (~4.5% width, ~3.5% height) matching V1 (#dbaca8)
    in_outer = back & (bu > 0.045) & (bu < 0.955) & (bv > 0.035) & (bv < 0.965)
    in_trim = back & (bu > 0.062) & (bu < 0.938) & (bv > 0.048) & (bv < 0.952)
    in_inner = back & (bu > 0.078) & (bu < 0.922) & (bv > 0.060) & (bv < 0.940)

    plum_deep = np.array([0.22, 0.12, 0.25], dtype=np.float32)     # #381f40 deep plum
    plum_body = np.array([0.33, 0.19, 0.36], dtype=np.float32)     # #54305c rich plum
    rose_border = np.array([0.859, 0.675, 0.659], dtype=np.float32)  # #dbaca8 V1 border/lattice highlight
    cream_edge = np.array([0.89, 0.80, 0.76], dtype=np.float32)

    col[back] = cream_edge
    col[in_outer] = plum_deep
    col[in_trim] = rose_border
    col[in_inner] = plum_body

    # Clearly drawn diagonal plum diamond lattice with crisp rose-cream trellis lines
    diag1 = np.abs(np.sin((bu * 14.0 + bv * 20.0) * np.pi))
    diag2 = np.abs(np.sin((bu * 14.0 - bv * 20.0) * np.pi))
    trellis = (diag1 < 0.16) | (diag2 < 0.16)
    node = (diag1 < 0.22) & (diag2 < 0.22)
    col[in_inner & trellis] = plum_deep * 0.30 + rose_border * 0.70
    col[in_inner & node] = rose_border * 0.95
    # Subtle dark diamond center inside each lattice cell for crisp contrast
    cell_center = (diag1 > 0.72) & (diag2 > 0.72)
    col[in_inner & cell_center] = plum_deep

    # Corner flourish accents
    for cx, cy in ((0.145, 0.115), (0.855, 0.115), (0.145, 0.885), (0.855, 0.885)):
        cd = np.sqrt(((bu - cx) / 0.048) ** 2 + ((bv - cy) / 0.038) ** 2)
        col[in_inner & (cd < 1.0) & (cd >= 0.60)] = rose_border
        col[in_inner & (cd < 0.60)] = plum_deep

    # Vertically elongated OVAL medallion (clearly oval rx=0.19, ry=0.27, NOT a round bullseye)
    oval_r = np.sqrt(((bu - 0.50) / 0.19) ** 2 + ((bv - 0.50) / 0.27) ** 2)
    col[in_inner & (oval_r < 1.06) & (oval_r >= 0.92)] = plum_deep
    col[in_inner & (oval_r < 0.92) & (oval_r >= 0.80)] = rose_border
    col[in_inner & (oval_r < 0.80)] = plum_deep * 0.85 + plum_body * 0.15
    # Delicate filigree inner oval + central diamond star inside oval
    col[in_inner & (oval_r < 0.68) & (oval_r >= 0.61)] = rose_border * 0.85
    star_d = np.abs(bu - 0.50) / 0.085 + np.abs(bv - 0.50) / 0.135
    col[in_inner & (star_d < 1.0)] = rose_border * 0.92
    col[in_inner & (star_d < 0.45)] = plum_deep

    hmap[in_inner & trellis] += 0.06
    rough[in_inner] = 0.58

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(hmap, strength=0.9),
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


# The tumbler's foot and lip as painted (sRGB 0 to 1). The drawing lights thick glass as a level top
# (src/scenes/table/draw.ts, GLASS_LOOK.glass.through), so a paint reads brighter on the page than its number.
FOOT_PAINT = {
    "edge": (0.44, 0.28, 0.13),
    "gap": (0.52, 0.45, 0.42),
    "gold": (0.80, 0.58, 0.34),
    "white": (1.0, 0.97, 0.82),
    "dark": (0.22, 0.14, 0.13),
    "violet": (0.50, 0.42, 0.46),
    "line": (0.52, 0.31, 0.11),
    "violetPoint": (0.80, 0.74, 0.92),
    "linePoint": (1.0, 0.80, 0.32),
    "gapUnder": 0.52,
    "whiteOver": 0.62,
    "darkUnder": 0.30,
    "topV": 0.258,
}
LIP_PAINT = {"tone": (0.95, 0.76, 0.68), "crest": (1.0, 0.88, 0.80), "cover": 0.18, "crestCover": 0.36}


def generate_whiskey_glass_textures(size: int) -> dict[str, np.ndarray]:
    """Crystal-clear heavy-bottomed rocks tumbler using single-pass alpha blending (M145 pt 4, V1).

    Wall alpha ~0.09 keeps wall over darker background <= 20 L lighter and keeps background edge
    clearly traceable at 2x; thick base (v < 0.20) & lip rim (v > 0.93) carry higher alpha (0.26..0.34)
    to catch crisp overhead lamp highlights without any extra transmission pass.
    """
    uu, vv = _grid(size)
    ripple = fbm(size, size, 8, 3, 2301) - 0.5

    rgba = np.zeros((size, size, 4), dtype=np.float32)
    rgba[:, :, 0] = 0.88 + ripple * 0.015
    rgba[:, :, 1] = 0.91 + ripple * 0.015
    rgba[:, :, 2] = 0.90 + ripple * 0.015

    # Thin clear wall (0.06). The thick base (v < 0.20) and the lip (v > 0.93) cover more, as V1's and V2's
    # tumblers do: the base in soft upright streaks, the light the thick glass gathers; the lip one even ring.
    # The glancing edge and the lamp's glint are added by the drawing (src/scenes/table/draw.ts, asClearGlass).
    streak = 0.5 + 0.5 * np.sin(uu * np.pi * 2.0 * 9.0 + ripple * 6.0)
    alpha = np.full((size, size), 0.06, dtype=np.float32)
    alpha = np.where(vv < 0.20, 0.12 + 0.34 * streak ** 2, alpha)
    alpha = np.where((vv >= 0.20) & (vv < 0.24), 0.16, alpha)
    alpha = np.where(vv > 0.93, 0.20, alpha)
    alpha = np.clip(alpha + ripple * 0.006, 0.05, 0.56)

    # THE FOOT IS A THICK SOLID BASE FULL OF POINTS OF LIGHT (the lead's B714 2, B726, B736 2a). Read on V1's
    # tumbler from the table up: an amber edge by the felt (132,87,43); a band of broken white and yellow patches
    # with dark gaps between them (mean 150,108,80, the brightest tenth 254,243,200, 11 to 19 in 100 over 200);
    # a dim violet-brown band (122,78,57) with a few pale points; under the inner floor a line of orange
    # (155,96,36) with yellow points (253,200,79). The whole of the outer wall of the base, v 0.05 to 0.18 (2.5
    # to 15.5 mm up), is paint: the whiskey behind it is not seen through it. Solid paint is cover 0.96 and over
    # (draw.ts reads 0.95 and over as paint, not glass); a bright point is cover 1.
    # The paint goes on 6.5 mm over the inner floor (to 22 mm up, v 0.258): from the seat V1's base reads 0.17 to
    # 0.20 of the glass's height as drawn, and 15.5 mm read 0.12. The profile's v is 0.01 a mm to the inner floor
    # (v 0.18) and 0.01194 a mm over it.
    base = (vv >= 0.045) & (vv < FOOT_PAINT["topV"])
    up_mm = np.where(vv < 0.18, 2.5 + (vv - 0.05) / 0.01, 15.5 + (vv - 0.18) / 0.01194)
    up = np.clip((up_mm - 2.5) / 19.5, 0.0, 1.0)
    broad = np.clip(fbm(size, size, 3, 2, 2303), 0.0, 1.0)
    broken = np.clip(fbm(size, size, 44, 2, 2304), 0.0, 1.0)
    wave = (broad - 0.5) * 0.12
    edge = base & (up < 0.10)
    patches = base & (up >= 0.10) & (up < 0.58 + wave)
    violet = base & (up >= 0.58 + wave) & (up < 0.72)
    line = base & (up >= 0.72)
    lit = np.clip((broken - FOOT_PAINT["gapUnder"]) / 0.10, 0.0, 1.0)
    white = np.clip((broken - FOOT_PAINT["whiteOver"]) / 0.10, 0.0, 1.0)
    dark = patches & (broad < FOOT_PAINT["darkUnder"])
    for c in range(3):
        patch = FOOT_PAINT["gap"][c] + (FOOT_PAINT["gold"][c] - FOOT_PAINT["gap"][c]) * lit
        patch = patch + (FOOT_PAINT["white"][c] - patch) * white
        rgba[:, :, c] = np.where(edge, FOOT_PAINT["edge"][c] * (0.8 + 0.6 * lit), rgba[:, :, c])
        rgba[:, :, c] = np.where(patches, patch, rgba[:, :, c])
        rgba[:, :, c] = np.where(dark, FOOT_PAINT["dark"][c], rgba[:, :, c])
        rgba[:, :, c] = np.where(violet, FOOT_PAINT["violet"][c] * (0.85 + 0.3 * broken), rgba[:, :, c])
        rgba[:, :, c] = np.where(line, FOOT_PAINT["line"][c] * (0.8 + 0.5 * broken), rgba[:, :, c])
    # The orange line thins out upward into the whiskey over it.
    alpha = np.where(base, 0.97, alpha)
    alpha = np.where(line, 0.97 - 0.55 * np.clip((up - 0.80) / 0.20, 0.0, 1.0), alpha)
    rng = np.random.default_rng(2302)
    # Two rows of points. A point's solid heart is 0.375 of `wide` (of the way round) and of `tall` (of the
    # profile): pale violet-white ones in the dim band, yellow ones along the inner floor.
    for row_v, count, wide, tall, tone in (
        (0.05 + 0.01 * 19.5 * 0.65, 7, 0.012, 0.014, FOOT_PAINT["violetPoint"]),
        (0.18 + 0.01194 * (2.5 + 19.5 * 0.80 - 15.5), 13, 0.014, 0.016, FOOT_PAINT["linePoint"]),
    ):
        points = np.zeros((size, size), dtype=np.float32)
        for i in range(count):
            pu = (i + rng.uniform(0.15, 0.85)) / count
            pv = row_v + rng.uniform(-0.006, 0.006)
            grow = rng.uniform(0.6, 1.7)
            du = np.minimum(np.abs(uu - pu), 1.0 - np.abs(uu - pu)) / (wide * grow)
            dv = (vv - pv) / (tall * grow)
            points = np.maximum(points, np.clip(1.6 - 1.6 * np.sqrt(du * du + dv * dv), 0.0, 1.0))
        points = np.where(base, points, 0.0)
        for c, bright in enumerate(tone):
            rgba[:, :, c] = rgba[:, :, c] * (1.0 - points) + bright * points
        alpha = np.maximum(alpha, points)

    # THE LIP IS A THICK ROUND LIP WITH A WARM EDGE (the lead's B736, 2c). V1's rim is a band about 10 px of the
    # rim's 220 across (the model's lip is 4.6 mm of 78), warm cream over the felt: (135,120,81) toward the seat
    # over a felt of (97,117,80), (169,152,120) on the far side, one point of (220,174,158). The lip is v 0.95 on
    # the outer wall, 0.98 on its crest, 0.95 again on the inner wall; the paint begins 2 mm under it on both.
    lip = vv > 0.93
    crest = np.clip((vv - 0.93) / 0.05, 0.0, 1.0)
    for c in range(3):
        rgba[:, :, c] = np.where(lip, LIP_PAINT["tone"][c] + (LIP_PAINT["crest"][c] - LIP_PAINT["tone"][c]) * crest, rgba[:, :, c])
    alpha = np.where(lip, LIP_PAINT["cover"] + (LIP_PAINT["crestCover"] - LIP_PAINT["cover"]) * crest, alpha)
    rgba[:, :, 3] = alpha

    rough = np.clip(0.05 + np.abs(ripple) * 0.02, 0.04, 0.09).astype(np.float32)
    h = ripple * 0.04

    return {
        "albedo": np.clip(rgba, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=0.35),
    }


def generate_liquid_textures(size: int) -> dict[str, np.ndarray]:
    """Rich translucent golden-amber bourbon whiskey (zero emissive, alpha-blended, calibrated to V1 Lab 23.5..31.6).

    Side wall (v < 0.89) uses a bright warm amber albedo, true translucent alpha (~0.60..0.72 instead of
    near-opaque 0.86), and an upward-refracted tangent-space normal so overhead table light illuminates
    the liquid body warmly from the seat while staying <= 1 L* at lamp-out (zero emissive).
    Top meniscus (v >= 0.89) uses a richer deeper amber and glossy low roughness so it matches V1's
    warm amber without blowing out under direct overhead light.
    """
    uu, vv = _grid(size)
    n = fbm(size, size, 8, 3, 2401) - 0.5

    rgba = np.zeros((size, size, 4), dtype=np.float32)
    is_top = vv >= 0.89
    grad = np.clip(vv / 0.89, 0.0, 1.0)

    # Side wall: rich warm golden-amber bourbon calibrated to V1 (L* 28.1, a* 23.5, b* 31.6) under main Join 37 light + G3 [1.13, 0.93, 0.93],
    # while staying <= 1.0 L* at lamp-out (zero emissive).
    side_r = 0.50 - grad * 0.06 + n * 0.016
    side_g = 0.29 - grad * 0.06 + n * 0.010
    side_b = 0.014 - grad * 0.005 + n * 0.004
    side_a = np.clip(0.66 - grad * 0.08 + n * 0.02, 0.54, 0.72)

    # Top meniscus cap: deep golden bourbon amber matching V1 under direct overhead N.L ~ 0.95 + G3
    top_r = 0.27 + n * 0.014
    top_g = 0.155 + n * 0.009
    top_b = 0.010 + n * 0.003
    top_a = np.clip(0.74 + n * 0.02, 0.68, 0.78)

    rgba[:, :, 0] = np.where(is_top, top_r, side_r)
    rgba[:, :, 1] = np.where(is_top, top_g, side_g)
    rgba[:, :, 2] = np.where(is_top, top_b, side_b)
    rgba[:, :, 3] = np.where(is_top, top_a, side_a)

    rough = np.where(
        is_top,
        np.clip(0.68 + np.abs(n) * 0.04, 0.64, 0.74),
        np.clip(0.58 + np.abs(n) * 0.04, 0.54, 0.64),
    ).astype(np.float32)

    # Tangent-space normal: smooth subtle ripple on top cap; upward-tilted normal on side wall
    # to capture internal overhead light refraction through the amber liquid volume (zero emissive).
    base_norm = height_to_normal(n * 0.06, strength=0.30)
    # Tilt side-wall normal upward along +v (OpenGL tangent +Y -> G channel)
    ny_tilt = 0.65
    nz_tilt = math.sqrt(max(0.01, 1.0 - ny_tilt * ny_tilt))
    nx = (base_norm[:, :, 0] - 0.5) * 2.0
    ny = (base_norm[:, :, 1] - 0.5) * 2.0
    nz = (base_norm[:, :, 2] - 0.5) * 2.0
    side_nx = nx * 0.4
    side_ny = ny * 0.4 + ny_tilt
    side_nz = nz * 0.4 + nz_tilt
    inv_len = 1.0 / np.sqrt(side_nx ** 2 + side_ny ** 2 + side_nz ** 2)
    side_norm = np.stack(
        [
            (side_nx * inv_len) * 0.5 + 0.5,
            (side_ny * inv_len) * 0.5 + 0.5,
            (side_nz * inv_len) * 0.5 + 0.5,
        ],
        axis=-1,
    ).astype(np.float32)
    norm = np.where(is_top[:, :, None], base_norm, side_norm)

    return {
        "albedo": np.clip(rgba, 0.0, 1.0),
        "roughness": rough,
        "normal": np.clip(norm, 0.0, 1.0),
    }


def generate_whiskey_bottle_textures(size: int) -> dict[str, np.ndarray]:
    """Crystal-clear glass whiskey bottle (KHR_materials_transmission) with opaque tan label, dark neck band, and threaded glass neck (V1/V2)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 4, 2501) - 0.5

    # Crystal-clear glass body, shoulders & neck (deep amber whiskey comes from the inner liquid mesh!)
    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.97 + n * 0.012
    col[:, :, 1] = 0.98 + n * 0.012
    col[:, :, 2] = 0.97 + n * 0.012
    trans = np.full((size, size), 0.97, dtype=np.float32)
    rough = np.full((size, size), 0.018, dtype=np.float32)
    h = n * 0.04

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
    """Low-veil clear heavy pressed glass ashtray body (single-pass alpha-blended, M153 4c: ~+10 L* over felt)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2601) - 0.5

    rgba = np.zeros((size, size, 4), dtype=np.float32)
    rgba[:, :, 0] = 0.82 + n * 0.015
    rgba[:, :, 1] = 0.85 + n * 0.015
    rgba[:, :, 2] = 0.84 + n * 0.015

    # V1's ashtray is heavy pressed glass, grey over the felt with a bright top rim. The outer wall
    # (v 0.08 to 0.34) carries upright pressed ribs; the base (v < 0.12) and the top rim (v 0.34 to 0.50)
    # cover more. The glancing edge and the lamp's glint are added by the drawing (draw.ts, asClearGlass).
    rib = 0.5 + 0.5 * np.sin(uu * np.pi * 2.0 * 28.0)
    g_alpha = np.full((size, size), 0.10, dtype=np.float32)
    g_alpha = np.where((vv >= 0.08) & (vv < 0.34), 0.12 + 0.14 * rib, g_alpha)
    g_alpha = np.where(vv < 0.12, 0.24, g_alpha)
    g_alpha = np.where((vv >= 0.34) & (vv <= 0.50), 0.34, g_alpha)
    rgba[:, :, 3] = np.clip(g_alpha + n * 0.006, 0.08, 0.42)

    rough = np.clip(0.06 + np.abs(n) * 0.02, 0.04, 0.10).astype(np.float32)
    h = n * 0.04

    return {
        "albedo": np.clip(rgba, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=0.45),
    }


def generate_ashtray_ash_textures(size: int) -> dict[str, np.ndarray]:
    """Opaque matte speckled grey ash mound (v < 0.58) and 3D cigarette butts (v >= 0.58) inside ashtray (M153 4c)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 14, 4, 2611) - 0.5
    ash_n = fbm(size, size, 32, 4, 2612)
    fleck = fbm(size, size, 64, 3, 2613)

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.96, dtype=np.float32)
    h = np.zeros((size, size), dtype=np.float32)

    # Opaque matte medium-dark grey ash with fine dark charcoal flecks (v < 0.58)
    ash = vv < 0.58
    base_g = 0.28 + ash_n[ash] * 0.22
    col[ash, 0] = base_g + 0.01
    col[ash, 1] = base_g + 0.005
    col[ash, 2] = base_g
    char_flecks = ash & (fleck < 0.32)
    col[char_flecks] *= 0.48
    rough[ash] = 0.96
    h[ash] = ash_n[ash] * 0.78 + fleck[ash] * 0.20

    # Cigarette butts (v >= 0.58): 0.58..0.72 tan cork filter, 0.72..0.92 white paper, 0.92..1.00 dark charred tip
    butt = ~ash
    bv = np.clip((vv - 0.58) / 0.42, 0.0, 1.0)
    flt = butt & (bv < 0.34)
    pap = butt & (bv >= 0.34) & (bv < 0.80)
    chr_ = butt & (bv >= 0.80)
    col[flt] = np.array([0.74, 0.48, 0.22], dtype=np.float32) + n[flt, None] * 0.06
    col[pap] = np.array([0.84, 0.82, 0.76], dtype=np.float32) + n[pap, None] * 0.04
    col[chr_] = np.array([0.20, 0.19, 0.18], dtype=np.float32) + ash_n[chr_, None] * 0.14
    rough[butt] = 0.92
    h[butt] = n[butt] * 0.25 + np.where(chr_, ash_n * 0.45, 0.0)[butt]

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": np.clip(rough, 0.82, 0.98),
        "normal": height_to_normal(h, strength=2.4),
    }


def generate_lighter_textures(size: int) -> dict[str, np.ndarray]:
    """Zippo-style brass lighter: u < 0.55 brushed brass body/lid with subtly worn bright edges,
    0.55 <= u < 0.80 perforated steel chimney insert, u >= 0.80 dark knurled steel flint wheel & hinge."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 2701) - 0.5
    brush = fbm(size, size, 4, 3, 2702) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    # Satin-aged metalness 0.35 (was 0.90): reads as warm tarnished brass near V1 L* 27.4 without an envMap (M153 4b)
    metal = np.full((size, size), 0.35, dtype=np.float32)
    rough = np.full((size, size), 0.36, dtype=np.float32)

    # Warm antique-gold brushed brass case & open lid (u < 0.55) with subtle metallic edge sheen
    # Calibrated for main Join 37 light + G3 [1.13, 0.93, 0.93] (V1 lighter L* 27.4, a* 1.0..5.0, b* 31.7)
    brass = uu < 0.55
    bu = np.clip(uu / 0.55, 0.0, 1.0)
    # Fine vertical brushed-brass grain (anisotropic along V) + subtle antique patina
    brush_v = fbm(size, size, 32, 3, 2703) - 0.5
    grain_v = np.sin(uu * 240.0 * np.pi + brush * 4.0) * 0.015
    edge_dist = np.minimum(np.minimum(bu, 1.0 - bu), np.minimum(vv, 1.0 - vv))
    edge_wear = np.clip((0.08 - edge_dist) / 0.08, 0.0, 1.0)
    # Subtle darker antique tarnish near the bottom and corners
    patina = np.clip((0.16 - vv) / 0.16, 0.0, 1.0) * 0.05
    col[brass, 0] = 0.81 + brush[brass] * 0.05 + brush_v[brass] * 0.03 + grain_v[brass] + edge_wear[brass] * 0.03 - patina[brass]
    col[brass, 1] = 0.72 + brush[brass] * 0.04 + brush_v[brass] * 0.025 + grain_v[brass] + edge_wear[brass] * 0.025 - patina[brass] * 0.9
    col[brass, 2] = 0.23 + brush[brass] * 0.025 + brush_v[brass] * 0.015 + edge_wear[brass] * 0.015 - patina[brass] * 0.5
    metal[brass] = np.clip(0.25 + edge_wear[brass] * 0.12, 0.22, 0.40)
    rough[brass] = np.clip(0.22 - edge_wear[brass] * 0.10 + n[brass] * 0.06 + brush_v[brass] * 0.04, 0.12, 0.34)

    # Brushed stainless steel chimney windguard (0.55 <= u < 0.80)
    steel = (uu >= 0.55) & (uu < 0.80)
    col[steel, 0] = 0.68 + brush[steel] * 0.06 + n[steel] * 0.04
    col[steel, 1] = 0.69 + brush[steel] * 0.06 + n[steel] * 0.04
    col[steel, 2] = 0.72 + brush[steel] * 0.06 + n[steel] * 0.04
    rough[steel] = np.clip(0.24 + n[steel] * 0.08, 0.15, 0.38)
    # Dark circular windguard chimney holes (painted + 3D recessed holes in geometry)
    su = np.clip((uu - 0.55) / 0.25, 0.0, 1.0)
    for hx in (0.24, 0.50, 0.76):
        for hy in (0.26, 0.52, 0.76):
            hd = np.sqrt((su - hx) ** 2 + (vv - hy) ** 2)
            hole = steel & (hd < 0.075)
            col[hole] = np.array([0.06, 0.05, 0.05], dtype=np.float32)
            metal[hole] = 0.0
            rough[hole] = 0.88

    # Dark knurled steel flint wheel / wick / cam (u >= 0.80)
    wheel = uu >= 0.80
    knurl = np.sin(uu * 120.0 * np.pi) * np.sin(vv * 80.0 * np.pi) * 0.5 + 0.5
    col[wheel, 0] = 0.26 + knurl[wheel] * 0.14 + n[wheel] * 0.03
    col[wheel, 1] = 0.26 + knurl[wheel] * 0.14 + n[wheel] * 0.03
    col[wheel, 2] = 0.28 + knurl[wheel] * 0.14 + n[wheel] * 0.03
    rough[wheel] = np.clip(0.38 - knurl[wheel] * 0.10, 0.22, 0.52)

    h = brush * 0.20 + n * 0.12 + np.where(wheel, knurl * 0.45, 0.0)

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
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
    """1980s plain stamped metal keys on metal ring (M145 pt 2a, S5: NO plastic heads, NO fob).

    u < 0.50: brushed nickel/steel (ring + steel keys); u >= 0.50: aged dull brass (brass key).
    """
    uu, vv = _grid(size)
    n = fbm(size, size, 14, 4, 2901) - 0.5
    brush = fbm(size, size, 4, 3, 2902) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.34, dtype=np.float32)
    # Lowered metalness (~0.32) so stamped metal keys read brightly without an envMap (M153 4b)
    metal = np.full((size, size), 0.32, dtype=np.float32)
    h = brush * 0.14 + n * 0.12

    nickel = uu < 0.50
    brass = ~nickel

    col[nickel] = np.array([0.68, 0.70, 0.72], dtype=np.float32) + brush[nickel, None] * 0.05 + n[nickel, None] * 0.04
    rough[nickel] = np.clip(0.32 + n[nickel] * 0.08, 0.22, 0.44)
    metal[nickel] = 0.32

    col[brass] = np.array([0.66, 0.54, 0.30], dtype=np.float32) + brush[brass, None] * 0.05 + n[brass, None] * 0.04
    rough[brass] = np.clip(0.36 + n[brass] * 0.08, 0.24, 0.48)
    metal[brass] = 0.34

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
        "normal": height_to_normal(h, strength=1.6),
    }


def generate_peanut_bowl_textures(size: int) -> dict[str, np.ndarray]:
    """Smooth curved dark stoneware bowl (v < 0.55) + cross-hatched netted peanut shells (v >= 0.55) (V2/H4)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 3001) - 0.5
    speck = fbm(size, size, 36, 3, 3002)

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.34, dtype=np.float32)
    h = n * 0.08

    # Lifted warm buff-tan glazed stoneware bowl (M153 4j: lifted toward V2's 58.0 lit wall)
    bowl = vv < 0.55
    col[bowl, 0] = 0.62 + n[bowl] * 0.035
    col[bowl, 1] = 0.54 + n[bowl] * 0.030
    col[bowl, 2] = 0.45 + n[bowl] * 0.025
    rim = bowl & (vv > 0.44)
    col[rim] *= np.array([1.06, 1.03, 0.98], dtype=np.float32)
    sp = bowl & (speck > 0.78)
    col[sp] *= 0.86
    rough[bowl] = 0.38

    # Netted cross-hatched peanut shells (v >= 0.55, matching H4 peanut dimple texture!)
    nuts = ~bowl
    long_ribs = 0.5 + 0.5 * np.cos(uu * 14.0 * 2.0 * np.pi)
    cross_ribs = 0.5 + 0.5 * np.cos((vv * 24.0 + 0.35 * np.sin(uu * 7.0 * 2.0 * np.pi)) * 2.0 * np.pi)
    net = np.maximum(long_ribs ** 1.4, cross_ribs ** 1.6)
    col[nuts, 0] = 0.48 + net[nuts] * 0.34 + n[nuts] * 0.06
    col[nuts, 1] = 0.35 + net[nuts] * 0.32 + n[nuts] * 0.05
    col[nuts, 2] = 0.20 + net[nuts] * 0.26 + n[nuts] * 0.04
    rough[nuts] = 0.90
    h[nuts] = net[nuts] * 0.72 + n[nuts] * 0.16

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=3.0),
    }


def generate_peanut_textures(size: int) -> dict[str, np.ndarray]:
    """Roasted peanut shell with deep cross-hatched netted dimples (H4)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 3, 3101) - 0.5
    long_ribs = 0.5 + 0.5 * np.cos(uu * 14.0 * 2.0 * np.pi)
    cross_ribs = 0.5 + 0.5 * np.cos((vv * 16.0 + 0.35 * np.sin(uu * 7.0 * 2.0 * np.pi)) * 2.0 * np.pi)
    net = np.maximum(long_ribs ** 1.4, cross_ribs ** 1.6)

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.48 + net * 0.34 + n * 0.05
    col[:, :, 1] = 0.35 + net * 0.32 + n * 0.04
    col[:, :, 2] = 0.20 + net * 0.26 + n * 0.03
    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": np.clip(0.90 + n * 0.06, 0.78, 0.96).astype(np.float32),
        "normal": height_to_normal(net * 0.75 + n * 0.15, strength=3.2),
    }


def generate_cigar_box_textures(size: int) -> dict[str, np.ndarray]:
    """Cedar wood cigar box (v < 0.48), brass clasp/hinges (0.48..0.55), and brown cigars with dark bands (v >= 0.55) (V2)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 4, 3201) - 0.5
    grain = np.sin(uu * 40.0 + fbm(size, size, 6, 3, 3202) * 8.0) * 0.5 + 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.74, dtype=np.float32)
    metal = np.zeros((size, size), dtype=np.float32)
    h = n * 0.20

    wood = vv < 0.48
    col[wood, 0] = 0.46 + grain[wood] * 0.11 + n[wood] * 0.05
    col[wood, 1] = 0.27 + grain[wood] * 0.07 + n[wood] * 0.04
    col[wood, 2] = 0.14 + grain[wood] * 0.04 + n[wood] * 0.03
    h[wood] += grain[wood] * 0.25

    # Antique brass clasp & hinges strip (0.48 <= v < 0.55)
    brass = (vv >= 0.48) & (vv < 0.55)
    col[brass, 0] = 0.76 + n[brass] * 0.05
    col[brass, 1] = 0.59 + n[brass] * 0.04
    col[brass, 2] = 0.22 + n[brass] * 0.03
    rough[brass] = 0.34
    metal[brass] = 0.35

    # Rolled dark-brown maduro/habano cigars with dark charcoal/espresso bands (NO bright red/yellow!)
    cig = vv >= 0.55
    vein = np.sin((uu * 14.0 + vv * 28.0) * np.pi) * 0.5 + 0.5
    col[cig, 0] = 0.30 + vein[cig] * 0.08 + n[cig] * 0.035
    col[cig, 1] = 0.17 + vein[cig] * 0.05 + n[cig] * 0.025
    col[cig, 2] = 0.08 + vein[cig] * 0.03 + n[cig] * 0.015
    band = cig & (vv > 0.74) & (vv < 0.81)
    col[band] = np.array([0.13, 0.09, 0.07], dtype=np.float32)
    gline = cig & ((np.abs(vv - 0.744) < 0.006) | (np.abs(vv - 0.806) < 0.006))
    col[gline] = np.array([0.46, 0.36, 0.18], dtype=np.float32)
    rough[cig] = 0.84
    rough[band | gline] = 0.46
    h[cig] += vein[cig] * 0.30

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
        "normal": height_to_normal(h, strength=2.2),
    }


def generate_cigar_textures(size: int) -> dict[str, np.ndarray]:
    """Single rolled maduro brown cigar with leaf veins and dark espresso band (V2)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 3301) - 0.5
    vein = np.sin((uu * 10.0 + vv * 22.0) * np.pi) * 0.5 + 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.31 + vein * 0.08 + n * 0.04
    col[:, :, 1] = 0.17 + vein * 0.05 + n * 0.03
    col[:, :, 2] = 0.08 + vein * 0.03 + n * 0.02
    rough = np.full((size, size), 0.84, dtype=np.float32)

    band = (vv > 0.68) & (vv < 0.77)
    col[band] = np.array([0.13, 0.09, 0.07], dtype=np.float32)
    gline = (np.abs(vv - 0.685) < 0.007) | (np.abs(vv - 0.765) < 0.007)
    col[gline] = np.array([0.46, 0.36, 0.18], dtype=np.float32)
    rough[band | gline] = 0.44

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(vein * 0.35 + n * 0.2, strength=2.0),
    }


def generate_steel_tool_textures(size: int, seed: int, dark: bool = False) -> dict[str, np.ndarray]:
    """Matte cast/brushed steel for cigar cutter (brushed steel) or bottle opener (dark cast steel, NOT mirror bright)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 14, 4, seed) - 0.5
    brush = fbm(size, size, 4, 3, seed + 1) - 0.5
    col = np.zeros((size, size, 3), dtype=np.float32)
    if dark:
        # Dark matte cast steel for V3 bottle opener (M146 pt 9: dark cast steel, not mirror bright)
        col[:, :, 0] = 0.22 + brush * 0.04 + n * 0.035
        col[:, :, 1] = 0.23 + brush * 0.04 + n * 0.035
        col[:, :, 2] = 0.25 + brush * 0.04 + n * 0.035
        rough = np.clip(0.48 + n * 0.12, 0.36, 0.64).astype(np.float32)
    else:
        # Brushed gunmetal/stainless steel for V2 guillotine cigar cutter
        # Anisotropic linear brush grain + subtle warm-neutral metallic tone
        fine_brush = np.sin(vv * 190.0 * np.pi + brush * 5.0) * 0.028 + (fbm(size, size, 28, 3, seed + 2) - 0.5) * 0.05
        col[:, :, 0] = 0.57 + brush * 0.06 + fine_brush + n * 0.035
        col[:, :, 1] = 0.56 + brush * 0.06 + fine_brush + n * 0.035
        col[:, :, 2] = 0.57 + brush * 0.06 + fine_brush + n * 0.035
        rough = np.clip(0.24 + n * 0.08 - fine_brush * 0.8, 0.15, 0.36).astype(np.float32)
        return {
            "albedo": np.clip(col, 0.0, 1.0),
            "roughness": rough,
            "normal": height_to_normal(brush * 0.20 + fine_brush * 0.45 + n * 0.12, strength=1.8),
        }
    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(brush * 0.24 + n * 0.18, strength=2.0),
    }


def generate_matchbook_textures(size: int) -> dict[str, np.ndarray]:
    """V2 folded paper matchbook atlas:
    - vv in [0.00, 0.16): inner paperboard match-stem comb with dark tips
    - vv in [0.16, 0.38): lower front lip with dark-brown grit striker strip & staple crease
    - vv in [0.38, 1.00]: warm aged cream cardstock cover with subtle edge wear & spine crease
    """
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 4, 3501) - 0.5
    fiber = fbm(size, size, 28, 3, 3503) - 0.5
    grit = fbm(size, size, 36, 4, 3502)

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.87, dtype=np.float32)
    h = n * 0.14 + fiber * 0.09

    # Region A (vv >= 0.38): Warm aged cream/manila cardstock cover
    col[:, :, 0] = 0.80 + n * 0.048 + fiber * 0.024
    col[:, :, 1] = 0.71 + n * 0.042 + fiber * 0.020
    col[:, :, 2] = 0.55 + n * 0.036 + fiber * 0.016

    # Subtle edge wear & darkened handling patina around cover perimeter
    cover = vv >= 0.38
    v_cov = np.clip((vv - 0.38) / 0.62, 0.0, 1.0)
    edge_u = np.minimum(uu, 1.0 - uu)
    edge_v = np.minimum(v_cov, 1.0 - v_cov)
    edge_d = np.minimum(edge_u, edge_v)
    edge_wear = np.clip(1.0 - edge_d / 0.09, 0.0, 1.0) ** 1.6
    wear_mod = 0.65 + 0.70 * np.clip(n + 0.5, 0.0, 1.0)
    ew = cover * edge_wear * wear_mod
    col[:, :, 0] = col[:, :, 0] * (1.0 - 0.14 * ew) + 0.62 * (0.14 * ew)
    col[:, :, 1] = col[:, :, 1] * (1.0 - 0.15 * ew) + 0.53 * (0.15 * ew)
    col[:, :, 2] = col[:, :, 2] * (1.0 - 0.16 * ew) + 0.39 * (0.16 * ew)
    rough = np.where(cover, np.clip(rough + 0.07 * ew, 0.82, 0.96), rough)

    # Subtle fold crease along back spine (vv ~ 0.93) and front flap lip (vv ~ 0.41)
    spine_crease = np.exp(-(((vv - 0.93) / 0.012) ** 2))
    col *= 1.0 - 0.14 * spine_crease[:, :, None]
    h -= 0.16 * spine_crease

    # Region B (0.16 <= vv < 0.38): Lower front lip with dark-brown grit striker strip & staple crease
    lip = (vv >= 0.16) & (vv < 0.38)
    # Thin aged cream paper border above & below striker strip
    col[lip, 0] = 0.73 + n[lip] * 0.04
    col[lip, 1] = 0.64 + n[lip] * 0.035
    col[lip, 2] = 0.49 + n[lip] * 0.03
    # Horizontal staple crease at top of lower lip (vv ~ 0.345)
    staple_crease = lip & (np.abs(vv - 0.345) < 0.012)
    col[staple_crease] *= 0.72
    h[staple_crease] -= 0.22
    # Dark-brown gritty striker strip (vv in [0.185, 0.325])
    striker = (vv >= 0.185) & (vv < 0.325) & (uu >= 0.02) & (uu <= 0.98)
    # Subtle horizontal match-strike scuff streaks in middle of striker
    strike_wear = np.exp(-(((vv - 0.255) / 0.035) ** 2)) * np.clip(fbm(size, size, 16, 3, 3509) - 0.35, 0.0, 1.0)
    col[striker, 0] = 0.21 + grit[striker] * 0.085 + strike_wear[striker] * 0.07
    col[striker, 1] = 0.12 + grit[striker] * 0.055 + strike_wear[striker] * 0.05
    col[striker, 2] = 0.08 + grit[striker] * 0.038 + strike_wear[striker] * 0.04
    rough[striker] = 0.96
    h[striker] = grit[striker] * 0.85
    # Dull galvanized steel staple centered on lower lip (uu in [0.43, 0.57], vv in [0.24, 0.275])
    staple = (uu >= 0.43) & (uu <= 0.57) & (vv >= 0.24) & (vv <= 0.275)
    col[staple] = np.array([0.46, 0.44, 0.41], dtype=np.float32) + fiber[staple, None] * 0.05
    rough[staple] = 0.52
    h[staple] = 0.55

    # Region C (vv < 0.16): Inner paperboard match-stem comb with dark tips
    inner = vv < 0.16
    # 12 individual paper match stems across width with crisp dark gaps between stems
    stem_phase = np.mod(uu * 12.0, 1.0)
    gap = (stem_phase < 0.11) | (stem_phase > 0.89)
    col[inner, 0] = 0.72 + n[inner] * 0.04 + fiber[inner] * 0.02
    col[inner, 1] = 0.62 + n[inner] * 0.035 + fiber[inner] * 0.02
    col[inner, 2] = 0.46 + n[inner] * 0.03 + fiber[inner] * 0.015
    # Dark muted crimson/brownish match-head tips along upper band (vv in [0.105, 0.16))
    tips = inner & (vv >= 0.105) & (~gap)
    col[tips, 0] = 0.36 + n[tips] * 0.04
    col[tips, 1] = 0.15 + n[tips] * 0.03
    col[tips, 2] = 0.12 + n[tips] * 0.025
    # Deep shadow slits between individual match stems
    slits = inner & gap
    col[slits] = np.array([0.20, 0.14, 0.09], dtype=np.float32)
    rough[inner] = 0.91
    h[inner] = np.where(gap[inner], -0.45, 0.18 + fiber[inner] * 0.12)

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "normal": height_to_normal(h, strength=2.2),
    }


def generate_beer_case_textures(size: int) -> dict[str, np.ndarray]:
    """Kraft-cardboard 6-pack carrier with black 5-pointed star in a ring (v < 0.55) +
    dark amber-brown beer glass (0.55..0.85) + plain gold crown caps (v >= 0.85) (V3)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 4, 3601) - 0.5
    kraft_v = np.sin(uu * 90.0 + fbm(size, size, 8, 3, 3602) * 3.0) * 0.5 + 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    rough = np.full((size, size), 0.88, dtype=np.float32)
    metal = np.zeros((size, size), dtype=np.float32)
    h = n * 0.22

    # Warm corrugated kraft cardboard (v < 0.55)
    box = vv < 0.55
    col[box, 0] = 0.62 + n[box] * 0.06 + kraft_v[box] * 0.03
    col[box, 1] = 0.49 + n[box] * 0.05 + kraft_v[box] * 0.025
    col[box, 2] = 0.32 + n[box] * 0.04 + kraft_v[box] * 0.015
    h[box] += kraft_v[box] * 0.12

    # Crisp black ring + 5-pointed black star centered on carrier panel (u=0.5, v=0.275)
    dx = (uu - 0.50) / 0.16
    dy = (vv - 0.275) / 0.16
    r = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx) - np.pi / 2.0
    # 5-pointed star polar radius: outer = 0.72, inner = 0.28
    sector = np.mod(ang, 2.0 * np.pi / 5.0)
    tri = np.abs(sector - np.pi / 5.0) / (np.pi / 5.0)  # 0 at valley, 1 at tip
    star_r = 0.28 + (0.74 - 0.28) * (tri ** 1.35)
    in_ring = box & (r >= 0.80) & (r <= 0.96)
    in_star = box & (r <= star_r)
    ink_black = np.array([0.08, 0.07, 0.07], dtype=np.float32)
    col[in_ring | in_star] = ink_black
    rough[in_ring | in_star] = 0.82

    # Dark amber-brown long-neck beer glass (0.55 <= v < 0.85)
    glass = (vv >= 0.55) & (vv < 0.85)
    col[glass] = np.array([0.20, 0.10, 0.04], dtype=np.float32) + n[glass, None] * 0.02
    rough[glass] = 0.09

    # Plain gold crown caps (v >= 0.85)
    cap = vv >= 0.85
    col[cap] = np.array([0.78, 0.60, 0.22], dtype=np.float32) + n[cap, None] * 0.04
    rough[cap] = 0.26
    metal[cap] = 0.86

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
        "normal": height_to_normal(h, strength=1.8),
    }


def generate_beer_bottle_textures(size: int) -> dict[str, np.ndarray]:
    """Brown long-neck beer bottle with vintage kraft/dark-ink label & plain gold crown cap (V3)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 10, 3, 3701) - 0.5

    col = np.zeros((size, size, 3), dtype=np.float32)
    col[:, :, 0] = 0.21 + n * 0.025
    col[:, :, 1] = 0.10 + n * 0.015
    col[:, :, 2] = 0.04 + n * 0.008
    rough = np.full((size, size), 0.09, dtype=np.float32)
    metal = np.zeros((size, size), dtype=np.float32)
    h = n * 0.08

    # Subtle kraft-cream body label with dark border
    lbl = (uu > 0.24) & (uu < 0.76) & (vv > 0.16) & (vv < 0.44)
    col[lbl] = np.array([0.82, 0.75, 0.59], dtype=np.float32) + n[lbl, None] * 0.03
    lframe = lbl & (
        (np.abs(uu - 0.26) < 0.010) | (np.abs(uu - 0.74) < 0.010)
        | (np.abs(vv - 0.18) < 0.010) | (np.abs(vv - 0.42) < 0.010)
    )
    col[lframe] = np.array([0.14, 0.11, 0.09], dtype=np.float32)
    rough[lbl] = 0.84
    h[lbl] += 0.16

    # Plain gold crimped crown cap (v >= 0.90)
    cap = vv >= 0.90
    col[cap] = np.array([0.79, 0.61, 0.22], dtype=np.float32) + n[cap, None] * 0.03
    rough[cap] = 0.26
    metal[cap] = 0.86

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
        "normal": height_to_normal(h, strength=1.5),
    }


def generate_bottle_caps_textures(size: int) -> dict[str, np.ndarray]:
    """Crimped 21-flute gold crown bottle cap (left UV half) + concave silver-champagne metallic underside (right UV half)."""
    uu, vv = _grid(size)
    n = fbm(size, size, 12, 3, 3801) - 0.5
    fine = fbm(size, size, 28, 3, 3802) - 0.5

    # Left half (u < 0.5): exterior gold crown top + 21-flute crimped skirt, centered at (0.25, 0.5)
    # Right half (u >= 0.5): concave silver/champagne-gold metallic underside, centered at (0.75, 0.5)
    is_under = uu >= 0.5
    cx = np.where(is_under, 0.75, 0.25)
    dx = (uu - cx) / 0.24
    dy = (vv - 0.5) / 0.24
    rad = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)
    flute = np.cos(ang * 21.0) * 0.5 + 0.5  # 21 crisp flutes matching geometry

    col = np.zeros((size, size, 3), dtype=np.float32)
    # Exterior rich metallic gold crown
    col[:, :, 0] = 0.80 + n * 0.05 + fine * 0.025
    col[:, :, 1] = 0.59 + n * 0.04 + fine * 0.020
    col[:, :, 2] = 0.20 + n * 0.02 + fine * 0.012
    rough = np.clip(0.24 + n * 0.07 + fine * 0.04, 0.14, 0.38).astype(np.float32)
    metal = np.full((size, size), 0.72, dtype=np.float32)
    h = n * 0.14 + fine * 0.08

    # Exterior skirt crimps (rad >= 0.68) and embossed crown shoulder ridge (0.58..0.68)
    ext = ~is_under
    ext_skirt = ext & (rad >= 0.68)
    col[ext_skirt] *= (0.76 + flute[ext_skirt, None] * 0.34)
    rough[ext_skirt] = np.clip(0.28 - flute[ext_skirt] * 0.10, 0.14, 0.36)
    h[ext_skirt] += flute[ext_skirt] * 0.65

    ext_ridge = ext & (rad >= 0.58) & (rad < 0.68)
    col[ext_ridge] *= 1.07
    h[ext_ridge] += 0.22

    # Concave underside (right half): brushed silver-champagne metallic inner seal + gold crimped rim
    # Pale metallic silver-champagne center (matches V3 upturned cap)
    under_center = is_under & (rad < 0.74)
    ring_groove = np.exp(-(((rad - 0.56) / 0.035) ** 2))
    col[under_center, 0] = 0.78 + n[under_center] * 0.05 - ring_groove[under_center] * 0.10
    col[under_center, 1] = 0.74 + n[under_center] * 0.05 - ring_groove[under_center] * 0.10
    col[under_center, 2] = 0.62 + n[under_center] * 0.04 - ring_groove[under_center] * 0.09
    rough[under_center] = np.clip(0.22 + fine[under_center] * 0.06, 0.14, 0.32)
    metal[under_center] = 0.78
    h[under_center] -= ring_groove[under_center] * 0.28

    # Inner crimped brass/gold rim around underside cavity
    under_rim = is_under & (rad >= 0.74)
    col[under_rim, 0] = (0.74 + n[under_rim] * 0.04) * (0.78 + flute[under_rim] * 0.28)
    col[under_rim, 1] = (0.60 + n[under_rim] * 0.03) * (0.78 + flute[under_rim] * 0.28)
    col[under_rim, 2] = (0.34 + n[under_rim] * 0.02) * (0.78 + flute[under_rim] * 0.28)
    rough[under_rim] = np.clip(0.26 - flute[under_rim] * 0.08, 0.15, 0.35)
    metal[under_rim] = 0.74
    h[under_rim] += flute[under_rim] * 0.55

    return {
        "albedo": np.clip(col, 0.0, 1.0),
        "roughness": rough,
        "metallic": metal,
        "normal": height_to_normal(h, strength=2.4),
    }

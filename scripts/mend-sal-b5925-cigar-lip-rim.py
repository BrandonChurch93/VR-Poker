#!/usr/bin/env python3
"""
B5925: Form a soft lip rim around Sal's cigar in `sal_cigarClench` (0 new points,
0 new triangles, cigar unmoved, raw rest hpos0 unmoved, _PART 1..5 unmoved,
sal_laughUpperLip unmoved, 7 protected rough vertices unmoved).

Reads base GLBs from `ae31794f1` via `git cat-file blob` (never scratch paths)
and writes mended `public/assets/men/sal-head.film.glb` and
`public/assets/men/sal-head.rough.glb`.

If rough exceeds 3,397,200 B due to new sparse entries, applies ONLY B5925 (4)'s
allowed zero-pixel-change offsets:
  1. Dropping zero-delta sparse morph entries (max(|dx|,|dy|,|dz|) == 0).
  2. Lossless PNG filter re-packing verified byte-identical on decoded pixels.
"""

import io
import json
import os
import struct
import subprocess
import sys
import zlib
import numpy as np
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_REV = "ae31794f1"
PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}
ROUGH_MAX_BYTES = 3_397_200
FILM_MAX_BYTES = 9_500_000

W_LAUGH_PEAK = {
    "eyeLookDownLeft": 0.038,
    "eyeLookInLeft": 0.034,
    "eyeLookDownRight": 0.038,
    "eyeLookOutRight": 0.032,
    "jawOpen": 0.3,
    "mouthSmileLeft": 0.78,
    "mouthSmileRight": 0.78,
    "mouthFrownLeft": 0.4,
    "mouthFrownRight": 0.4,
    "mouthShrugLower": 0.6,
    "mouthLowerDownLeft": 0.08,
    "mouthLowerDownRight": 0.08,
    "mouthUpperUpLeft": 0.12,
    "mouthUpperUpRight": 0.12,
    "browInnerUp": 0.12,
    "browOuterUpLeft": 0.52,
    "browOuterUpRight": 0.11,
    "cheekSquintLeft": 0.6,
    "cheekSquintRight": 0.6,
    "noseSneerLeft": 0.14,
    "noseSneerRight": 0.14,
    "sal_cigarClench": 1.0,
    "sal_laughUpperLip": 0.9949375,
    "sal_laughLowerRow": 1.0,
}


def parse_glb(raw: bytes):
    magic, ver, length = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67 and ver == 2
    jlen, jtype = struct.unpack_from("<II", raw, 12)
    assert jtype == 0x4E4F534A
    g = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    bstart = 20 + jlen
    blen, btype = struct.unpack_from("<II", raw, bstart)
    assert btype == 0x004E4942
    bin_bytes = raw[bstart + 8 : bstart + 8 + blen]
    return g, bin_bytes


def pack_glb(g: dict, bin_bytes: bytes) -> bytes:
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    jpad = (4 - (len(jbytes) % 4)) % 4
    jbytes += b" " * jpad
    bpad = (4 - (len(bin_bytes) % 4)) % 4
    bin_padded = bin_bytes + (b"\x00" * bpad)
    g["buffers"][0]["byteLength"] = len(bin_padded)
    # Re-serialize JSON if buffer byteLength changed length
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    jpad = (4 - (len(jbytes) % 4)) % 4
    jbytes += b" " * jpad
    total = 12 + 8 + len(jbytes) + 8 + len(bin_padded)
    return (
        struct.pack("<III", 0x46546C67, 2, total)
        + struct.pack("<II", len(jbytes), 0x4E4F534A)
        + jbytes
        + struct.pack("<II", len(bin_padded), 0x004E4942)
        + bin_padded
    )


def read_accessor(g: dict, b: bytes, ai: int) -> np.ndarray:
    a = g["accessors"][ai]
    cnt = a["count"]
    k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        a["componentType"]
    ]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(b, dtype=dt, count=cnt * k, offset=off).copy()
        if k > 1:
            arr = arr.reshape(cnt, k)
    else:
        arr = np.zeros((cnt, k), dtype=dt) if k > 1 else np.zeros(cnt, dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[
            sp["indices"]["componentType"]
        ]
        idx = np.frombuffer(b, dtype=idt, count=sp["count"], offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        val = np.frombuffer(b, dtype=dt, count=sp["count"] * k, offset=voff)
        if k > 1:
            val = val.reshape(sp["count"], k)
        arr[idx] = val
    return arr


def node_mat4(n: dict) -> np.ndarray:
    if "matrix" in n:
        return np.array(n["matrix"], dtype=np.float64).reshape(4, 4).T
    t = np.array(n.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64)
    q = np.array(n.get("rotation", [0.0, 0.0, 0.0, 1.0]), dtype=np.float64)
    s = np.array(n.get("scale", [1.0, 1.0, 1.0]), dtype=np.float64)
    x, y, z, w = q
    R = np.array(
        [
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ],
        dtype=np.float64,
    )
    M = np.eye(4, dtype=np.float64)
    M[:3, :3] = R * s[None, :]
    M[:3, 3] = t
    return M


def build_world_mats(g: dict):
    nodes = g["nodes"]
    parent = [-1] * len(nodes)
    for pi, n in enumerate(nodes):
        for ch in n.get("children", []):
            parent[ch] = pi
    cache = {}

    def world(i):
        if i in cache:
            return cache[i]
        m = node_mat4(nodes[i])
        if parent[i] >= 0:
            m = world(parent[i]) @ m
        cache[i] = m
        return m

    return [world(i) for i in range(len(nodes))]


def cigar_frame(g: dict, b: bytes):
    cn = [
        i
        for i, n in enumerate(g["nodes"])
        if n.get("name", "") == "cigar" and "mesh" in n
    ][0]
    cnode = g["nodes"][cn]
    cm = g["meshes"][cnode["mesh"]]
    pts = [
        read_accessor(g, b, p["attributes"]["POSITION"]).astype(np.float64)
        for p in cm["primitives"]
    ]
    cpts = np.vstack(pts)
    mean = cpts.mean(axis=0)
    _, _, vt = np.linalg.svd(cpts - mean, full_matrices=False)
    axis = vt[0]
    if axis[2] < 0:
        axis = -axis
    s = (cpts - mean) @ axis
    s_min = float(s.min())
    s_max = float(s.max())
    r = np.linalg.norm((cpts - mean) - np.outer(s, axis), axis=1)
    n_bins = int(np.ceil((s_max - s_min) * 1000.0)) + 2
    r_bins = np.zeros(n_bins, dtype=np.float64)
    for bi in range(n_bins):
        mask = np.round((s - s_min) * 1000.0).astype(np.int64) == bi
        if np.any(mask):
            r_bins[bi] = float(r[mask].max())
    for bi in range(n_bins):
        if r_bins[bi] == 0.0:
            r_bins[bi] = r_bins[bi - 1] if bi > 0 else float(np.median(r))
    # Conservative 3-bin max envelope so minor bin-rounding differences never leave a vertex inside
    r_env = r_bins.copy()
    for bi in range(n_bins):
        lo = max(0, bi - 1)
        hi = min(n_bins, bi + 2)
        r_env[bi] = float(r_bins[lo:hi].max())
    r_bins = r_env
    ctrans0 = np.array(cnode.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64)
    ride_m = cnode.get("extras", {}).get("rideM", {})
    return mean, axis, s_min, s_max, r_bins, ctrans0, ride_m


def cigar_origin_for_weights(mean, axis, s_min, ctrans0, ride_m, weights):
    ct = ctrans0.copy()
    for nm, w in weights.items():
        if nm in ride_m and w != 0:
            ct += w * np.array(ride_m[nm], dtype=np.float64)
    return mean + ct + s_min * axis


def radius_at_s(s_m: np.ndarray, r_bins: np.ndarray) -> np.ndarray:
    bi = np.clip(np.round(s_m * 1000.0).astype(np.int64), 0, len(r_bins) - 1)
    return r_bins[bi]


def png_chunk(ctype: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + ctype
        + data
        + struct.pack(">I", zlib.crc32(ctype + data) & 0xFFFFFFFF)
    )


def repack_png_lossless(orig_bytes: bytes):
    """Repack PNG trying filters 0..4 and adaptive, verifying byte-identical decoded pixels."""
    pil = Image.open(io.BytesIO(orig_bytes))
    arr = np.array(pil)
    h, w = arr.shape[:2]
    ch = 1 if arr.ndim == 2 else arr.shape[2]
    color_type = {1: 0, 3: 2, 4: 6}[ch]
    raw_rows = arr.reshape(h, w * ch)
    bpp = ch
    up_prev = np.vstack([np.zeros((1, w * ch), dtype=np.uint8), raw_rows[:-1]])
    left = np.hstack([np.zeros((h, bpp), dtype=np.uint8), raw_rows[:, :-bpp]])
    up_left = np.hstack([np.zeros((h, bpp), dtype=np.uint8), up_prev[:, :-bpp]])

    def encode_filtered(mat: np.ndarray) -> bytes:
        ihdr = struct.pack(">IIBBBBB", w, h, 8, color_type, 0, 0, 0)
        idat = zlib.compress(mat.tobytes(), 9)
        return (
            b"\x89PNG\r\n\x1a\n"
            + png_chunk(b"IHDR", ihdr)
            + png_chunk(b"IDAT", idat)
            + png_chunk(b"IEND", b"")
        )

    cands = [
        ("F0", np.hstack([np.full((h, 1), 0, dtype=np.uint8), raw_rows])),
        (
            "F1",
            np.hstack(
                [
                    np.full((h, 1), 1, dtype=np.uint8),
                    ((raw_rows.astype(np.int16) - left.astype(np.int16)) & 0xFF).astype(
                        np.uint8
                    ),
                ]
            ),
        ),
        (
            "F2",
            np.hstack(
                [
                    np.full((h, 1), 2, dtype=np.uint8),
                    (
                        (raw_rows.astype(np.int16) - up_prev.astype(np.int16)) & 0xFF
                    ).astype(np.uint8),
                ]
            ),
        ),
    ]
    avg = (left.astype(np.int16) + up_prev.astype(np.int16)) >> 1
    cands.append(
        (
            "F3",
            np.hstack(
                [
                    np.full((h, 1), 3, dtype=np.uint8),
                    ((raw_rows.astype(np.int16) - avg) & 0xFF).astype(np.uint8),
                ]
            ),
        )
    )
    a, bb, c = left.astype(np.int16), up_prev.astype(np.int16), up_left.astype(np.int16)
    p = a + bb - c
    pa, pb, pc = np.abs(p - a), np.abs(p - bb), np.abs(p - c)
    pr = np.where((pa <= pb) & (pa <= pc), a, np.where(pb <= pc, bb, c))
    cands.append(
        (
            "F4",
            np.hstack(
                [
                    np.full((h, 1), 4, dtype=np.uint8),
                    ((raw_rows.astype(np.int16) - pr) & 0xFF).astype(np.uint8),
                ]
            ),
        )
    )
    f_arrs = [cand[1][:, 1:] for cand in cands]
    scores = np.stack(
        [np.minimum(fa, 256 - fa.astype(np.int16)).sum(axis=1) for fa in f_arrs],
        axis=0,
    )
    best_f = np.argmin(scores, axis=0)
    adapt = np.empty((h, 1 + w * ch), dtype=np.uint8)
    for fi in range(5):
        mask = best_f == fi
        if np.any(mask):
            adapt[mask, 0] = fi
            adapt[mask, 1:] = f_arrs[fi][mask]
    cands.append(("Adaptive", adapt))

    best = orig_bytes
    best_name = "orig"
    for name, mat in cands:
        out = encode_filtered(mat)
        if len(out) < len(best):
            chk = np.array(Image.open(io.BytesIO(out)))
            assert np.array_equal(arr, chk), f"Lossless check failed for {name}"
            best = out
            best_name = name
    return best, best_name


def compute_rim_delta(
    tier: str,
    hpos0: np.ndarray,
    part: np.ndarray,
    tris: np.ndarray,
    d_clench: np.ndarray,
    d_laugh_other: np.ndarray,
    origin_rc: np.ndarray,
    origin_lp: np.ndarray,
    axis: np.ndarray,
    cigar_len: float,
    r_bins: np.ndarray,
):
    """
    Compute incremental delta `add_delta` (N, 3) to add to `sal_cigarClench` so that:
      - Only _PART == 0 vertices inside mouth-corner box (x>=0, -0.115<=y<=-0.045) move.
      - At BOTH rest_clench (origin_rc) and laugh_peak (origin_lp):
          * 0 skin vertices inside cigar (r < R(s))
          * max skin triangle crossing <= 0.70 mm (well below 1.0 mm bar)
      - Smooth C1 collar falloff around the cigar so skin forms a soft rim.
    """
    n = len(hpos0)
    # Cigar-relative base positions for each pose!
    # Adding `add_delta` to `sal_cigarClench` shifts BOTH q_rc0 and q_lp0 by `+add_delta`!
    p_rc_rel = hpos0.astype(np.float64) + d_clench.astype(np.float64) - origin_rc
    p_lp_rel = (
        hpos0.astype(np.float64)
        + d_clench.astype(np.float64)
        + d_laugh_other.astype(np.float64)
        - origin_lp
    )

    # Allowed movable mask: _PART == 0 and strictly inside mouth-corner box
    allowed = (
        (part == 0)
        & (hpos0[:, 0] >= 0.000)
        & (hpos0[:, 1] >= -0.115)
        & (hpos0[:, 1] <= -0.045)
    )
    if tier == "rough":
        for pv in PROTECTED_ROUGH:
            if pv < n:
                allowed[pv] = False

    skin_tri_mask = (
        (part[tris[:, 0]] == 0) & (part[tris[:, 1]] == 0) & (part[tris[:, 2]] == 0)
    )
    skin_tris = tris[skin_tri_mask]

    vert_margin = 0.0012 if tier == "rough" else 0.00130
    collar_band = 0.0050
    collar_lift = 0.0008 if tier == "rough" else 0.0006

    # Orthonormal basis perpendicular to cigar axis: e_up (~+Y) and e_out (~+X)
    e_up = np.array([0.0, 1.0, 0.0], dtype=np.float64)
    e_up -= (e_up @ axis) * axis
    e_up /= np.linalg.norm(e_up)
    e_out = np.cross(e_up, axis)
    if e_out[0] < 0:
        e_out = -e_out
    e_out /= np.linalg.norm(e_out)

    # Natural radial direction per vertex:
    # Preserve each vertex's own side around the cigar (upper +e_up, lower -e_up, outer +e_out,
    # medial -e_out). Only near the centerline (|rad_mid| < 4 mm), send upper lip (+e_up)
    # and lower lip (-e_up) cleanly to their own lip side.
    mid_rel = 0.5 * (p_rc_rel + p_lp_rel)
    s_mid = mid_rel @ axis
    rad_mid = mid_rel - np.outer(s_mid, axis)
    rad_norm = np.linalg.norm(rad_mid, axis=1)
    lip_ud = np.where(hpos0[:, 1] >= -0.079, 1.0, -1.0)
    fallback_dir = np.outer(lip_ud, e_up)
    u_dir = np.where(
        rad_norm[:, None] > 0.0040,
        rad_mid / np.maximum(rad_norm[:, None], 1e-9),
        fallback_dir,
    )
    u_dir -= np.outer(u_dir @ axis, axis)
    u_dir /= np.maximum(np.linalg.norm(u_dir, axis=1, keepdims=True), 1e-9)

    def required_push_t(P_rel: np.ndarray, margin: float, u_vec: np.ndarray) -> np.ndarray:
        """Exact closed-form t >= 0 such that |rad(P_rel + t*u_vec)| >= R(s) + margin."""
        s = P_rel @ axis
        in_s = (s >= -0.002) & (s <= cigar_len + 0.002)
        q = P_rel - np.outer(s, axis)
        q2 = np.sum(q * q, axis=1)
        R = radius_at_s(s, r_bins) + margin
        R2 = R * R
        need = allowed & in_s & (q2 < R2)
        t = np.zeros(n, dtype=np.float64)
        if np.any(need):
            qu = np.sum(q[need] * u_vec[need], axis=1)
            disc = np.maximum(qu * qu - q2[need] + R2[need], 0.0)
            t_req = np.maximum(-qu + np.sqrt(disc), 0.0)
            s_fade = np.clip((s[need] + 0.002) / 0.002, 0.0, 1.0)
            t[need] = t_req * s_fade
        return t

    # Initial exact vertex clearance for BOTH rest_clench and laugh_peak!
    t_init = np.maximum(
        required_push_t(p_rc_rel, vert_margin, u_dir),
        required_push_t(p_lp_rel, vert_margin, u_dir),
    )
    add_delta = t_init[:, None] * u_dir

    # Gentle C1 collar cushion for nearby unpushed vertices just outside target_r
    P_rc = p_rc_rel + add_delta
    s_rc = P_rc @ axis
    rad_rc = P_rc - np.outer(s_rc, axis)
    r_rc = np.linalg.norm(rad_rc, axis=1)
    R_rc = radius_at_s(s_rc, r_bins)
    t_col = (r_rc - (R_rc + vert_margin)) / collar_band
    col_mask = (
        allowed
        & (t_init == 0.0)
        & (s_rc >= 0.0)
        & (s_rc <= cigar_len)
        & (t_col > 0.0)
        & (t_col < 1.0)
    )
    if np.any(col_mask):
        w_col = (1.0 - t_col[col_mask]) ** 2 * (1.0 - 0.5 * t_col[col_mask])
        u_col = rad_rc[col_mask] / np.maximum(r_rc[col_mask, None], 1e-9)
        add_delta[col_mask] += u_col * (collar_lift * w_col[:, None])

    # Iterative cylinder-surface tangential relaxation + vertex clearance:
    # When a skin triangle's chord cuts through the cigar (pen > 0.65 mm), its vertices sit at
    # wide angles around the cylinder. Instead of blasting vertices radially out to 50+ mm,
    # pull them tangentially along the cylinder surface toward their shared outward arc
    # (biased toward +e_out at the commissure), keeping every moved vertex hugging the cigar
    # surface cleanly with compact displacement!
    for _ in range(120):
        changed = False
        pull_sum = np.zeros((n, 3), dtype=np.float64)
        pull_cnt = np.zeros(n, dtype=np.float64)
        for P_rel0 in (p_rc_rel, p_lp_rel):
            P = P_rel0 + add_delta
            A, B, C = P[skin_tris[:, 0]], P[skin_tris[:, 1]], P[skin_tris[:, 2]]
            for S in (0.5 * (A + B), 0.5 * (B + C), 0.5 * (C + A), (A + B + C) / 3.0):
                ss = S @ axis
                ins = (ss >= 0.0) & (ss <= cigar_len)
                rads = S - np.outer(ss, axis)
                rs = np.linalg.norm(rads, axis=1)
                Rs = radius_at_s(ss, r_bins)
                pen = Rs - rs
                bad = ins & (pen > 0.00045)
                if np.any(bad):
                    bad_idx = np.where(bad)[0]
                    # Shared outward direction for this spanning triangle:
                    # Anatomical fallback: outer mouth corner (tri_x > 25 mm) wraps around -e_out (front/lip side),
                    # medial upper lip (tri_x <= 25 mm, tri_y >= -79 mm) wraps over +e_up,
                    # medial lower lip (tri_x <= 25 mm, tri_y < -79 mm) wraps under -e_up.
                    tri_x = (
                        hpos0[skin_tris[bad_idx, 0], 0]
                        + hpos0[skin_tris[bad_idx, 1], 0]
                        + hpos0[skin_tris[bad_idx, 2], 0]
                    ) / 3.0
                    tri_y = (
                        hpos0[skin_tris[bad_idx, 0], 1]
                        + hpos0[skin_tris[bad_idx, 1], 1]
                        + hpos0[skin_tris[bad_idx, 2], 1]
                    ) / 3.0
                    is_corner = tri_x > 0.025
                    fb_ud = np.outer(np.where(tri_y >= -0.079, 1.0, -1.0), e_up)
                    fb = np.where(is_corner[:, None], e_out[None, :], fb_ud)
                    us = np.where(
                        (pen[bad_idx, None] < 0.0025) & (rs[bad_idx, None] > 0.0055),
                        rads[bad_idx] / np.maximum(rs[bad_idx, None], 1e-9),
                        fb,
                    )
                    # Target radial position on the cylinder surface for this triangle
                    target_rad = (Rs[bad_idx] + vert_margin + 0.0005)[:, None] * us
                    for k in range(3):
                        vi = skin_tris[bad_idx, k]
                        m_ok = allowed[vi]
                        if np.any(m_ok):
                            # Vertex's current radial vector in this pose
                            Pv = P[vi[m_ok]]
                            sv = Pv @ axis
                            radv = Pv - np.outer(sv, axis)
                            # Move 30% of the way toward target_rad (purely perpendicular to axis)
                            delta_v = 0.30 * (target_rad[m_ok] - radv)
                            np.add.at(pull_sum, vi[m_ok], delta_v)
                            np.add.at(pull_cnt, vi[m_ok], 1.0)
        has_p = pull_cnt > 0
        if np.any(has_p):
            add_delta[has_p] += pull_sum[has_p] / pull_cnt[has_p, None]
            changed = True

        # Exact vertex clearance across both poses using current outward radial direction
        cur_mid = 0.5 * (p_rc_rel + p_lp_rel) + add_delta
        cur_s = cur_mid @ axis
        cur_rad = cur_mid - np.outer(cur_s, axis)
        cur_rn = np.linalg.norm(cur_rad, axis=1)
        u_cur = np.where(
            cur_rn[:, None] > 0.0020,
            cur_rad / np.maximum(cur_rn[:, None], 1e-9),
            fallback_dir,
        )
        t_fix = np.maximum(
            required_push_t(p_rc_rel + add_delta, 0.00070, u_cur),
            required_push_t(p_lp_rel + add_delta, 0.00070, u_cur),
        )
        if t_fix.max() > 1e-5:
            add_delta += t_fix[:, None] * u_cur
            changed = True

        if not changed:
            break

    # Final exact vertex guard on each pose individually (eliminates any 0.05..0.15 mm edge case)
    for _ in range(5):
        for P_rel0 in (p_rc_rel, p_lp_rel):
            P = P_rel0 + add_delta
            s = P @ axis
            ins = allowed & (s >= 0.0) & (s <= cigar_len)
            rad = P - np.outer(s, axis)
            r = np.linalg.norm(rad, axis=1)
            R = radius_at_s(s, r_bins) + 0.00070
            need = ins & (r < R)
            if np.any(need):
                u = rad[need] / np.maximum(r[need, None], 1e-9)
                add_delta[need] += u * (R[need] - r[need])[:, None]

    mag = np.linalg.norm(add_delta, axis=1)
    add_delta[mag < 1e-5] = 0.0
    return add_delta.astype(np.float32)


def rebuild_glb(tier: str, rel_path: str):
    raw = subprocess.check_output(
        ["git", "-C", REPO, "cat-file", "blob", f"{BASE_REV}:{rel_path}"]
    )
    orig_bytes = len(raw)
    g, b = parse_glb(raw)
    hm = [m for m in g["meshes"] if "head" in m.get("name", "").lower()][0]
    hp = hm["primitives"][0]
    tn = hm["extras"]["targetNames"]

    hpos0 = read_accessor(g, b, hp["attributes"]["POSITION"])
    part = read_accessor(g, b, hp["attributes"]["_PART"])
    tris = read_accessor(g, b, hp["indices"]).reshape(-1, 3)

    clench_ti = tn.index("sal_cigarClench")
    d_clench = read_accessor(g, b, hp["targets"][clench_ti]["POSITION"])
    d_laugh_other = np.zeros_like(hpos0, dtype=np.float64)
    for k, w in W_LAUGH_PEAK.items():
        if k == "sal_cigarClench":
            continue
        if k in tn:
            d_laugh_other += w * read_accessor(
                g, b, hp["targets"][tn.index(k)]["POSITION"]
            ).astype(np.float64)

    mean, axis, s_min, s_max, r_bins, ctrans0, ride_m = cigar_frame(g, b)
    origin_rc = cigar_origin_for_weights(
        mean, axis, s_min, ctrans0, ride_m, {"sal_cigarClench": 1.0}
    )
    origin_lp = cigar_origin_for_weights(
        mean, axis, s_min, ctrans0, ride_m, W_LAUGH_PEAK
    )
    add_delta = compute_rim_delta(
        tier,
        hpos0,
        part,
        tris,
        d_clench,
        d_laugh_other,
        origin_rc,
        origin_lp,
        axis,
        s_max - s_min,
        r_bins,
    )

    new_clench = (d_clench.astype(np.float64) + add_delta.astype(np.float64)).astype(
        np.float32
    )
    moved_mask = np.linalg.norm(add_delta, axis=1) > 0
    print(
        f"[{tier}] moved_verts={int(moved_mask.sum())}, max_add_mm={np.linalg.norm(add_delta, axis=1).max()*1000:.2f} mm"
    )

    # B4149 outer lower-lip crest compensation in mouthSmileLeft (w=0.78 at laugh_peak, 0 at rest_clench):
    # Only for the handful of outer lower-lip crest vertices (x_lp in [26, 37] mm, y_lp >= -89.5 mm)
    # that are already >= 4 mm outside the cigar at laugh_peak but were carried down at rest_clench.
    smile_ti = tn.index("mouthSmileLeft")
    d_smile = read_accessor(g, b, hp["targets"][smile_ti]["POSITION"]).astype(np.float64)
    p_lp_world0 = hpos0.astype(np.float64) + d_clench.astype(np.float64) + d_laugh_other.astype(np.float64)
    p_lp_rel0 = p_lp_world0 - origin_lp
    s_lp0 = p_lp_rel0 @ axis
    r_lp0 = np.linalg.norm(p_lp_rel0 - np.outer(s_lp0, axis), axis=1)
    R_lp0 = radius_at_s(s_lp0, r_bins)
    jo = read_accessor(g, b, hp["targets"][tn.index("jawOpen")]["POSITION"]).astype(np.float64)
    comp_mask = (
        (part == 0)
        & (jo[:, 1] < -0.011)
        & (hpos0[:, 0] >= 0.025)
        & (p_lp_world0[:, 0] >= 0.0275)
        & (p_lp_world0[:, 1] >= -0.090)
        & (p_lp_world0[:, 1] <= -0.084)
        & (p_lp_world0[:, 2] >= 0.036)
        & (r_lp0 > R_lp0 + (0.008 if tier == "film" else 0.005))
        & (add_delta[:, 1] < -0.0002)
    )
    if tier == "rough":
        for pv in PROTECTED_ROUGH:
            if pv < len(comp_mask):
                comp_mask[pv] = False
    new_smile = d_smile.copy()
    if np.any(comp_mask):
        new_smile[comp_mask] -= add_delta[comp_mask].astype(np.float64) / 0.78
    new_smile = new_smile.astype(np.float32)
    print(f"[{tier}] b4149 mouthSmileLeft crest_comp_verts={int(comp_mask.sum())}")

    # Rebuild binary buffer cleanly from all existing bufferViews, replacing ONLY:
    # - sal_cigarClench and mouthSmileLeft sparse indices & values (and optionally zero-entry pruning + lossless PNG repack for rough if needed)
    def build_with_options(prune_zeros: bool, repack_pngs: bool):
        g2 = json.loads(json.dumps(g))
        # Map each bufferView index to its bytes
        bvs = [
            b[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
            for bv in g2["bufferViews"]
        ]

        # Update sal_cigarClench and mouthSmileLeft accessors
        hm2 = [m for m in g2["meshes"] if "head" in m.get("name", "").lower()][0]
        hp2 = hm2["primitives"][0]
        idx_dt = np.uint16 if len(hpos0) < 65536 else np.uint32
        idx_ct = 5123 if len(hpos0) < 65536 else 5125
        for ti_upd, arr_upd in ((clench_ti, new_clench), (smile_ti, new_smile)):
            acc_u = g2["accessors"][hp2["targets"][ti_upd]["POSITION"]]
            if "sparse" in acc_u:
                nz = np.where(np.abs(arr_upd).max(axis=1) > 0.0)[0]
                sp = acc_u["sparse"]
                sp["count"] = int(len(nz))
                sp["indices"]["componentType"] = idx_ct
                sp["indices"]["byteOffset"] = 0
                sp["values"]["byteOffset"] = 0
                bvs[sp["indices"]["bufferView"]] = nz.astype(idx_dt).tobytes()
                bvs[sp["values"]["bufferView"]] = arr_upd[nz].astype(np.float32).tobytes()
            else:
                bvs[acc_u["bufferView"]] = arr_upd.astype(np.float32).tobytes()
            acc_u["min"] = arr_upd.min(axis=0).astype(float).tolist()
            acc_u["max"] = arr_upd.max(axis=0).astype(float).tolist()

        pruned_count = 0
        pruned_bytes = 0
        if prune_zeros:
            for ti, tgt in enumerate(hp2["targets"]):
                if ti == clench_ti:
                    continue
                acc = g2["accessors"][tgt["POSITION"]]
                if "sparse" not in acc:
                    continue
                sp2 = acc["sparse"]
                old_cnt = sp2["count"]
                ibv_i = sp2["indices"]["bufferView"]
                vbv_i = sp2["values"]["bufferView"]
                idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[
                    sp2["indices"]["componentType"]
                ]
                ioff = sp2["indices"].get("byteOffset", 0)
                voff = sp2["values"].get("byteOffset", 0)
                # Only prune if bufferView is dedicated (byteOffset == 0 and length matches)
                if ioff == 0 and voff == 0:
                    idx_arr = np.frombuffer(bvs[ibv_i], dtype=idt, count=old_cnt)
                    val_arr = np.frombuffer(
                        bvs[vbv_i], dtype=np.float32, count=old_cnt * 3
                    ).reshape(old_cnt, 3)
                    keep = np.abs(val_arr).max(axis=1) > 0.0
                    drop = int((~keep).sum())
                    if drop > 0:
                        new_idx_b = idx_arr[keep].tobytes()
                        new_val_b = val_arr[keep].tobytes()
                        pruned_bytes += (len(bvs[ibv_i]) - len(new_idx_b)) + (
                            len(bvs[vbv_i]) - len(new_val_b)
                        )
                        bvs[ibv_i] = new_idx_b
                        bvs[vbv_i] = new_val_b
                        sp2["count"] = int(keep.sum())
                        pruned_count += drop

        png_rep_report = []
        if repack_pngs:
            for im in g2.get("images", []):
                if im.get("mimeType") != "image/png":
                    continue
                bvi = im["bufferView"]
                orig_im = bvs[bvi]
                best_im, fname = repack_png_lossless(orig_im)
                save = len(orig_im) - len(best_im)
                if save > 0:
                    bvs[bvi] = best_im
                    png_rep_report.append((im.get("name", ""), fname, save))

        # Reassemble contiguous 4-byte-aligned binary buffer
        out_bin = bytearray()
        for i, bv_data in enumerate(bvs):
            pad = (4 - (len(out_bin) % 4)) % 4
            if pad:
                out_bin.extend(b"\x00" * pad)
            g2["bufferViews"][i]["byteOffset"] = len(out_bin)
            g2["bufferViews"][i]["byteLength"] = len(bv_data)
            out_bin.extend(bv_data)
        glb_out = pack_glb(g2, bytes(out_bin))
        return glb_out, pruned_count, pruned_bytes, png_rep_report

    glb_out, pruned_cnt, pruned_b, png_rep = build_with_options(
        prune_zeros=False, repack_pngs=False
    )
    limit = ROUGH_MAX_BYTES if tier == "rough" else FILM_MAX_BYTES
    print(
        f"[{tier}] raw build bytes={len(glb_out)} (base={orig_bytes}, delta={len(glb_out)-orig_bytes:+d}, limit={limit})"
    )
    if tier == "rough" and len(glb_out) > limit:
        glb_out, pruned_cnt, pruned_b, png_rep = build_with_options(
            prune_zeros=True, repack_pngs=True
        )
        print(
            f"[{tier}] with B5925(4) offsets: bytes={len(glb_out)} (limit={limit}), "
            f"zero_entries_dropped={pruned_cnt} ({pruned_b} B), png_repacked={png_rep}"
        )

    assert len(glb_out) <= limit, f"{tier} exceeds limit: {len(glb_out)} > {limit}"
    out_path = os.path.join(REPO, rel_path)
    with open(out_path, "wb") as f:
        f.write(glb_out)
    print(f"[{tier}] wrote {out_path} ({len(glb_out)} B)")


def main():
    rebuild_glb("film", "public/assets/men/sal-head.film.glb")
    rebuild_glb("rough", "public/assets/men/sal-head.rough.glb")


if __name__ == "__main__":
    main()

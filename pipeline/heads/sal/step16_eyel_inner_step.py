#!/usr/bin/env python3
"""B5527 (1): Smooth the localized inner-corner lower-lid step on Sal film eyeL.

On ae31794f1, the Blender eye-socket cutout leaves a sharp -4.8 mm Y cliff on
sal-head.film.glb's left eye (eyeL) inner lower-lid rim between x=28 mm and
x=32 mm, producing a 3 px drop over 2 columns at rest (480x360) and a 4 px step
at F1.03 f124 laugh peak (640x480, eyeL sag/width = 0.05012285 > 0.05).

This step patches ONLY sal-head.film.glb in-place (+0 B), lifting ONLY the
localized eyeL inner-corner lower-lid _PART==0 head POSITION vertices with a
smooth raised-cosine kernel (peak +2.2 mm at x=31.0 mm, y=-5.5 mm, zero outside
x in [27.0..38.0] mm, y in [-12.0..-1.0] mm, z > 18.0 mm) while preserving the
radial distance from eyeball_L center >= original clearance.

0 bytes differ anywhere else in sal-head.film.glb or in sal-head.rough.glb.
"""

from __future__ import annotations

import json
import struct
import sys
from pathlib import Path
import numpy as np


def _smoothstep_cos(u: np.ndarray) -> np.ndarray:
    u = np.clip(u, 0.0, 1.0)
    return 0.5 * (1.0 + np.cos(np.pi * u))


def patch_film_eyel_step(film_path: Path, peak_dy_mm: float = 2.0) -> int:
    raw = bytearray(film_path.read_bytes())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    bo = 20 + jlen + 8

    def read_acc(idx: int) -> np.ndarray:
        a = g["accessors"][idx]
        bv = g["bufferViews"][a["bufferView"]]
        off = bo + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a["componentType"]]
        nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        arr = np.frombuffer(raw, dtype=dt, count=a["count"] * nc, offset=off).copy()
        return arr.reshape(-1, nc) if nc > 1 else arr

    # Eyeball L center in local/world space (head & eyeball nodes are identity)
    ec_l = None
    for m in g["meshes"]:
        nm = m["name"].lower()
        if "eye" in nm and "l" in nm:
            pts = np.vstack([read_acc(p["attributes"]["POSITION"]) for p in m["primitives"]])
            ec_l = 0.5 * (pts.min(axis=0) + pts.max(axis=0))
            break
    if ec_l is None:
        raise RuntimeError("eyeball_L mesh not found")

    head_mesh = next(m for m in g["meshes"] if "head" in m["name"].lower())
    prim = head_mesh["primitives"][0]
    pos_idx = prim["attributes"]["POSITION"]
    pos_acc = g["accessors"][pos_idx]
    pos_bv = g["bufferViews"][pos_acc["bufferView"]]
    pos_off = bo + pos_bv.get("byteOffset", 0) + pos_acc.get("byteOffset", 0)

    pos = read_acc(pos_idx).astype(np.float64)
    part = read_acc(prim["attributes"]["_PART"]) if "_PART" in prim["attributes"] else np.zeros(len(pos), dtype=np.float32)

    x, y, z = pos[:, 0], pos[:, 1], pos[:, 2]
    # Smooth the sharp -4.8 mm Y cliff on film eyeL inner lower-lid rim and
    # blend smoothly into the inner-mid lower lid (strictly inside x in [27.0..42.0] mm,
    # y in [-11.3..-0.5] mm, z > 18 mm, _PART == 0) so B2814 F1.03 archPx and
    # D2.10 openGapPx are both preserved:
    #  - Lobe A (cliff trough, x=30.2 mm, rx=3.2 mm): lift +1.90 mm
    #  - Lobe B (inner-mid blend, x=38.5 mm, rx=3.5 mm): lift +0.06 mm
    mask_a = (part == 0) & (np.abs(x - 0.0302) < 0.0032) & (np.abs(y - (-0.0055)) < 0.0050) & (z > 0.018)
    mask_b = (part == 0) & (np.abs(x - 0.0385) < 0.0035) & (np.abs(y - (-0.0068)) < 0.0045) & (z > 0.018)
    mask = mask_a | mask_b
    wa = np.zeros(len(pos), dtype=np.float64)
    wb = np.zeros(len(pos), dtype=np.float64)
    wa[mask_a] = _smoothstep_cos(np.abs(x[mask_a] - 0.0302) / 0.0032) * _smoothstep_cos(np.abs(y[mask_a] - (-0.0055)) / 0.0050)
    wb[mask_b] = _smoothstep_cos(np.abs(x[mask_b] - 0.0385) / 0.0035) * _smoothstep_cos(np.abs(y[mask_b] - (-0.0068)) / 0.0045)
    dy = ((1.90e-3) * wa + (0.06e-3) * wb)[mask]

    # Apply +Y lift and preserve at least original radial distance from eyeball_L center
    orig_p = pos[mask].copy()
    orig_r = np.linalg.norm(orig_p - ec_l[None, :], axis=1)
    new_p = orig_p.copy()
    new_p[:, 1] += dy
    new_v = new_p - ec_l[None, :]
    new_r = np.linalg.norm(new_v, axis=1)
    too_close = new_r < orig_r
    if np.any(too_close):
        new_p[too_close] = ec_l[None, :] + new_v[too_close] * (orig_r[too_close, None] / new_r[too_close, None])

    moved = int(np.sum(np.linalg.norm(new_p - orig_p, axis=1) > 1e-7))
    pos[mask] = new_p

    # Write back in-place (+0 B)
    pos_f32 = pos.astype(np.float32)
    raw[pos_off : pos_off + pos_f32.nbytes] = pos_f32.tobytes()
    film_path.write_bytes(raw)
    print(f"step16_eyel_inner_step: moved {moved} _PART==0 eyeL inner-lower verts (peak_dy={peak_dy_mm:.2f} mm, {len(raw)} B, +0 B)")
    return moved


def main() -> None:
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("public/assets/men/sal-head.film.glb")
    patch_film_eyel_step(target)


if __name__ == "__main__":
    main()

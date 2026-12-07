#!/usr/bin/env python3
"""A stand-in for a sleeve's file that has not come: a CLOSED SOLID of a cuff (both ends capped, as a file made from
four side views is expected to be), with a band that stands proud, a button's bump, folds, its own colour picture and
its own UVs, in another scale, with other axes, in another place. Nothing of the built sleeve is in it.
  python3 pipeline/hands_intake/stand_in_sleeve.py --out /tmp/x.glb [--length-mm 130] [--rings 90 --round 160]
"""
import argparse, io, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import write_glb
from rig import rot

SCALE = 41.0
TURN = rot([2, -1, 3], np.radians(11.0)) @ np.array([[0.0, 0, 1.0], [1.0, 0, 0], [0, 1.0, 0]])  # the arm along x, then 11 degrees about a skew line
PLACE = np.array([-3.0, 0.7, 1.1])
BUTTON_DEG = 116.6   # round the arm from +y toward +x, where the built button is
BAND_MM = 46.0


def radius(th, z, length):
    """The cuff's surface: metres from its middle line at the angle th (from +y toward +x) and the height z, both arrays."""
    k = np.clip(z / length, 0, 1)
    rx, ry = 0.0385 + 0.008 * k, 0.0335 + 0.006 * k          # wider than deep, opening up the arm
    r = rx * ry / np.sqrt((ry * np.sin(th)) ** 2 + (rx * np.cos(th)) ** 2)
    band = 1.0 - 1.0 / (1.0 + np.exp(-(z - BAND_MM / 1000) / 0.0008))   # 1 on the band, 0 behind it
    r = r + 0.0022 * band
    past = np.clip((z - BAND_MM / 1000 - 0.004) / 0.03, 0, 1)
    r = r + 0.0016 * past * np.sin(5 * th + z / 0.021) + 0.0009 * past * np.sin(9 * th - z / 0.013)
    dth = np.angle(np.exp(1j * (th - np.radians(BUTTON_DEG))))
    d2 = (dth * 0.04) ** 2 + (z - 0.025) ** 2
    return r + 0.0035 * np.exp(-d2 / (2 * 0.0042 ** 2))


def picture(size=768):
    from PIL import Image
    rng = np.random.default_rng(7)
    y, x = np.mgrid[0:size, 0:size]
    twill = 0.5 + 0.5 * np.sin((x + y) * 2 * np.pi / 6.0)
    base = np.array([52.0, 78.0, 124.0])[None, None, :] * (0.86 + 0.2 * twill[..., None]) + rng.normal(0, 3.0, (size, size, 1))
    v = y / size
    band = v < BAND_MM / 130.0 * 0.82                                    # the band's share of the picture's height
    base[band] *= 1.08
    for row in (0.03, BAND_MM / 130.0 * 0.82 - 0.02):                    # two rows of stitches
        on = (np.abs(v - row) < 0.004) & ((x // 9) % 2 == 0)
        base[on] = [196, 170, 120]
    base[v > 0.84] = [70, 70, 74]                                        # the caps' corner of the picture
    buf = io.BytesIO()
    Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).save(buf, format="PNG", optimize=True)
    return buf.getvalue()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--length-mm", type=float, default=130.0)
    ap.add_argument("--rings", type=int, default=90)
    ap.add_argument("--round", type=int, default=160)
    a = ap.parse_args()
    L, nz, nt = a.length_mm / 1000, a.rings, a.round
    zs = np.linspace(0, L, nz + 1)
    ths = np.linspace(0, 2 * np.pi, nt + 1)                              # the last column is the first again, with u = 1
    TH, Z = np.meshgrid(ths, zs)
    R = radius(TH, Z, L)
    mid = np.array([0.0012, -0.0021])
    P = np.stack([mid[0] + R * np.sin(TH), mid[1] + R * np.cos(TH), Z], axis=-1).reshape(-1, 3)
    UV = np.stack([0.02 + 0.96 * TH / (2 * np.pi), 0.01 + 0.81 * Z / L], axis=-1).reshape(-1, 2)   # u runs the other way round than the built sleeve's
    idx = lambda i, k: i * (nt + 1) + k
    F = []
    for i in range(nz):
        for k in range(nt):
            F += [(idx(i, k), idx(i, k + 1), idx(i + 1, k + 1)), (idx(i, k), idx(i + 1, k + 1), idx(i + 1, k))]
    # the two caps: a fan each, bulged 2 mm, on the picture's last strip
    for end, zc, bulge in ((0, 0.0, -0.002), (nz, L, 0.002)):
        ring = P[[idx(end, k) for k in range(nt)]]
        c = len(P)
        P = np.vstack([P, [[mid[0], mid[1], zc + bulge]], ring])
        UV = np.vstack([UV, [[0.5, 0.92]], np.c_[0.5 + 0.4 * np.sin(ths[:-1]), 0.92 + 0.06 * np.cos(ths[:-1])]])
        for k in range(nt):
            a_, b_ = c + 1 + k, c + 1 + (k + 1) % nt
            F.append((c, b_, a_) if end else (c, a_, b_))
    F = np.array(F, dtype=np.int64)
    # the solid's way out: turn the winding if the first side triangle faces the middle line
    f0 = F[0]
    n0 = np.cross(P[f0[1]] - P[f0[0]], P[f0[2]] - P[f0[0]])
    if n0[:2] @ (P[f0[0], :2] - mid) < 0:
        F[: 2 * nz * nt] = F[: 2 * nz * nt, ::-1]
        F[2 * nz * nt:] = F[2 * nz * nt:, ::-1]
    N = np.zeros_like(P)
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for k in range(3):
        np.add.at(N, F[:, k], fn)
    # the seam's two columns share a normal
    for i in range(nz + 1):
        s = N[idx(i, 0)] + N[idx(i, nt)]
        N[idx(i, 0)] = N[idx(i, nt)] = s
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    p = SCALE * P @ TURN.T + PLACE
    n = N @ TURN.T
    arrays = {"p": (p.astype(np.float32), 34962), "n": (n.astype(np.float32), 34962), "uv": (UV.astype(np.float32), 34962), "i": (F.astype(np.uint32).reshape(-1), 34963)}
    gltf = {"asset": {"version": "2.0", "generator": "hands_intake stand_in_sleeve"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"name": "stand_in_sleeve", "mesh": 0}],
            "meshes": [{"name": "stand_in_sleeve", "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
            "accessors": [{"type": "VEC3", "_data": "p", "_minmax": True}, {"type": "VEC3", "_data": "n"}, {"type": "VEC2", "_data": "uv"}, {"type": "SCALAR", "_data": "i"}],
            "materials": [{"name": "stand_in_cloth", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0, "roughnessFactor": 0.82}}],
            "textures": [{"source": 0, "sampler": 0}], "images": [{"name": "stand_in_cloth", "mimeType": "image/png", "_blob": 0}], "samplers": [{}]}
    size = write_glb(a.out, gltf, arrays, {0: picture()})
    print(f"stand-in sleeve: a closed solid {a.length_mm} mm long, {len(p)} points, {len(F)} triangles, band {BAND_MM} mm, button at {BUTTON_DEG} degrees, scale {SCALE}, turned, placed at {PLACE.tolist()}; {size} bytes -> {a.out}")

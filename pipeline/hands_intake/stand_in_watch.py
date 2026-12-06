#!/usr/bin/env python3
"""A stand-in for a watch's file that has not come: CLOSED SOLIDS of a case with a bezel, a domed face with relief
on it (hands, marks), a crown, four lugs and a strap closed round the arm, with its own UVs and its own colour
picture, in another scale, with other axes, in another place. Nothing of the built watch is in it.
  python3 pipeline/hands_intake/stand_in_watch.py --out /tmp/w.glb [--round 96] [--dome-mm 0.95]
The face is domed on purpose: its middle stands higher than 0.3 mm under the bezel's rim, so the intake has to cut it.
"""
import argparse, io, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import write_glb
from rig import rot

SCALE = 23.0
TURN = rot([1, 3, -2], np.radians(17.0)) @ np.array([[0.0, 1.0, 0], [0, 0, 1.0], [1.0, 0, 0]])
PLACE = np.array([1.4, -2.2, 0.6])
MM = 0.001
R_CASE, R_RIM_OUT, R_RIM_IN, R_FACE = 16.4, 15.6, 14.5, 14.1      # mm; the built case is 31.6 across, its face 27.2
H_BACK, H_SIDE, H_RIM, H_FACE = -2.6, 2.0, 3.4, 2.3                # mm over the strap's outer face


def lathe(profile, n):
    """A surface of revolution about +z through the profile's (r, h) points, mm. The last column is the first again."""
    th = np.linspace(0, 2 * np.pi, n + 1)
    prof = np.array(profile, dtype=float)
    P = np.stack([np.outer(prof[:, 0], np.cos(th)), np.outer(prof[:, 0], np.sin(th)), np.repeat(prof[:, 1:2], n + 1, axis=1)], axis=-1)
    arc = np.r_[0, np.cumsum(np.hypot(*np.diff(prof, axis=0).T))]
    UV = np.stack([np.tile(th / (2 * np.pi), (len(prof), 1)), np.repeat((arc / arc[-1])[:, None], n + 1, axis=1)], axis=-1)
    F = []
    for i in range(len(prof) - 1):
        for k in range(n):
            a, b, c, d = i * (n + 1) + k, i * (n + 1) + k + 1, (i + 1) * (n + 1) + k + 1, (i + 1) * (n + 1) + k
            F += [(a, b, c), (a, c, d)]
    return P.reshape(-1, 3), UV.reshape(-1, 2), np.array(F)


def box(c, size):
    c, s = np.array(c, dtype=float), np.array(size, dtype=float) / 2
    P, UV, F = [], [], []
    for ax in range(3):
        for sg in (-1, 1):
            u, v = (ax + 1) % 3, (ax + 2) % 3
            base = len(P)
            for du, dv in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                p = c.copy(); p[ax] += sg * s[ax]; p[u] += du * s[u]; p[v] += dv * s[v]
                P.append(p); UV.append(((du + 1) / 2, (dv + 1) / 2))
            F += [(base, base + 1, base + 2), (base, base + 2, base + 3)] if sg > 0 else [(base, base + 2, base + 1), (base, base + 3, base + 2)]
    return np.array(P), np.array(UV), np.array(F)


def strap(n=140, width=17.5, thick=3.0, across=37.5, deep=22.5):
    """A band closed round the arm: its outer face on an ellipse in the y-z plane whose top passes under the case."""
    t = np.linspace(0, 2 * np.pi, n + 1)
    cy, cz = across * np.sin(t), -deep + deep * np.cos(t)
    ny, nz = np.sin(t) / across, np.cos(t) / deep
    ln = np.hypot(ny, nz); ny, nz = ny / ln, nz / ln
    rings, uvs = [], []
    for k, (dx, dn) in enumerate(((-width / 2, 0), (width / 2, 0), (width / 2, -thick), (-width / 2, -thick), (-width / 2, 0))):
        rings.append(np.stack([np.full_like(t, dx), cy + dn * ny, cz + dn * nz], axis=-1))
        uvs.append(np.stack([t / (2 * np.pi), np.full_like(t, k / 4)], axis=-1))
    P, UV = np.vstack(rings), np.vstack(uvs)
    F = []
    for k in range(4):
        for i in range(n):
            a, b, c, d = k * (n + 1) + i, k * (n + 1) + i + 1, (k + 1) * (n + 1) + i + 1, (k + 1) * (n + 1) + i
            F += [(a, b, c), (a, c, d)]
    return P, UV, np.array(F)


def face(n, rings, dome):
    """The face: a disc under the bezel's inner wall, domed toward its middle, with hands and twelve marks standing
    0.12 mm proud. Its own corner of the picture, 12 at the picture's top."""
    th = np.linspace(0, 2 * np.pi, n + 1)
    rs = np.linspace(R_FACE, 0.0, rings + 1)
    RR, TH = np.meshgrid(rs, th, indexing="ij")
    x, y = RR * np.cos(TH), RR * np.sin(TH)
    h = H_FACE + dome * (1 - (RR / R_FACE) ** 2)
    ang = np.arctan2(x, y)                                         # 0 at 12, toward 3
    marks = (RR > 10.5) & (RR < 12.8) & (np.abs(np.angle(np.exp(1j * 12 * ang))) < 0.5)
    hands = ((np.abs(x + 0.2 * y) < 0.5) & (y > -1) & (y < 9.5)) | ((np.abs(y - 0.3 * x) < 0.45) & (x > -1) & (x < 7))
    h = h + 0.12 * (marks | hands)
    P = np.stack([x, y, h], axis=-1).reshape(-1, 3)
    UV = np.stack([0.75 + 0.2 * x / R_FACE, 0.25 - 0.2 * y / R_FACE], axis=-1).reshape(-1, 2)
    F = []
    for i in range(rings):
        for k in range(n):
            a, b, c, d = i * (n + 1) + k, i * (n + 1) + k + 1, (i + 1) * (n + 1) + k + 1, (i + 1) * (n + 1) + k
            F += [(a, b, c), (a, c, d)]
    return P, UV, np.array(F)


def outward(P, F):
    """Turns the part's winding so that its closed surface faces out (its volume counted positive)."""
    vol = np.einsum("ij,ij->i", P[F[:, 0]], np.cross(P[F[:, 1]], P[F[:, 2]])).sum()
    return F if vol > 0 else F[:, ::-1]


def picture(size=512):
    from PIL import Image
    rng = np.random.default_rng(11)
    y, x = np.mgrid[0:size, 0:size]
    u, v = x / size, y / size
    img = np.zeros((size, size, 3)) + np.array([150.0, 152.0, 158.0])              # metal
    leather = v > 0.5
    img[leather] = np.array([92.0, 58.0, 36.0]) * (0.9 + 0.1 * np.sin(x[leather] * 0.7))[:, None]
    img[leather & (np.abs((v - 0.5) % 0.125 - 0.02) < 0.004) & ((x // 7) % 2 == 0)] = [214, 196, 160]
    fx, fy = (u - 0.75) / 0.2, (0.25 - v) / 0.2                                    # the face's corner: 12 up
    r = np.hypot(fx, fy)
    on = (u > 0.5) & (v < 0.5) & (r <= 1.02)
    img[on] = [232, 224, 200]
    ang = np.arctan2(fx, fy)
    img[on & (r > 0.74) & (r < 0.91) & (np.abs(np.angle(np.exp(1j * 12 * ang))) < 0.5)] = [40, 38, 36]
    img[on & (np.abs(fx) < 0.05) & (fy > 0.72) & (fy < 0.95)] = [150, 30, 30]      # 12 is the red one
    img += rng.normal(0, 2.0, (size, size, 1))
    buf = io.BytesIO()
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(buf, format="PNG", optimize=True)
    return buf.getvalue()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--round", type=int, default=96)
    ap.add_argument("--dome-mm", type=float, default=0.95)
    a = ap.parse_args()
    n = a.round
    parts = []
    # the case with its bezel, and the face that closes it
    cP, cUV, cF = lathe([(0, H_BACK), (R_CASE - 1.2, H_BACK), (R_CASE, H_BACK + 1.0), (R_CASE, H_SIDE), (R_RIM_OUT, H_RIM - 0.2), (R_RIM_OUT - 0.4, H_RIM),
                         (R_RIM_IN, H_RIM), (R_FACE, H_FACE + 0.3), (R_FACE, H_FACE)], n)
    cUV = np.c_[cUV[:, 0] * 0.48, cUV[:, 1] * 0.48]
    fP, fUV, fF = face(n, 40, a.dome_mm)
    P, UV, F = np.vstack([cP, fP]), np.vstack([cUV, fUV]), np.vstack([cF, fF + len(cP)])
    parts.append((P, UV, outward(P, F)))
    # the crown toward +x (3 o'clock, the fingers)
    kP, kUV, kF = lathe([(0, 0), (1.5, 0), (1.7, 0.4), (1.7, 2.4), (1.2, 2.9), (0, 2.9)], 24)
    kP = np.c_[R_CASE - 0.3 + kP[:, 2], kP[:, 0], 0.2 + kP[:, 1]]
    parts.append((kP, np.c_[0.02 + 0.1 * kUV[:, 0], 0.49 - 0.02 * kUV[:, 1] / 1.0 * 0], outward(kP - kP.mean(axis=0), kF)))
    # four lugs along the strap (12 and 6)
    for sx in (-1, 1):
        for sy in (-1, 1):
            bP, bUV, bF = box((sx * 9.6, sy * 17.6, -0.4), (2.6, 6.4, 3.0))
            parts.append((bP, np.c_[0.3 + 0.1 * bUV[:, 0], 0.3 + 0.1 * bUV[:, 1]], bF))
    sP, sUV, sF = strap()
    sP = sP[:, [0, 1, 2]]
    parts.append((sP, np.c_[sUV[:, 0], 0.52 + 0.46 * sUV[:, 1]], outward(sP - sP.mean(axis=0), sF)))
    off, Ps, UVs, Fs = 0, [], [], []
    for p_, uv_, f_ in parts:
        Ps.append(p_); UVs.append(uv_); Fs.append(f_ + off); off += len(p_)
    P, UV, F = np.vstack(Ps) * MM, np.vstack(UVs), np.vstack(Fs)
    N = np.zeros_like(P)
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for k in range(3):
        np.add.at(N, F[:, k], fn)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    p = SCALE * P @ TURN.T + PLACE
    nn = N @ TURN.T
    arrays = {"p": (p.astype(np.float32), 34962), "n": (nn.astype(np.float32), 34962), "uv": (UV.astype(np.float32), 34962), "i": (F.astype(np.uint32).reshape(-1), 34963)}
    gltf = {"asset": {"version": "2.0", "generator": "hands_intake stand_in_watch"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"name": "stand_in_watch", "mesh": 0}],
            "meshes": [{"name": "stand_in_watch", "primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
            "accessors": [{"type": "VEC3", "_data": "p", "_minmax": True}, {"type": "VEC3", "_data": "n"}, {"type": "VEC2", "_data": "uv"}, {"type": "SCALAR", "_data": "i"}],
            "materials": [{"name": "stand_in_watch", "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "metallicFactor": 0.2, "roughnessFactor": 0.5}}],
            "textures": [{"source": 0, "sampler": 0}], "images": [{"name": "stand_in_watch", "mimeType": "image/png", "_blob": 0}], "samplers": [{}]}
    size = write_glb(a.out, gltf, arrays, {0: picture()})
    print(f"stand-in watch: closed solids (case and face, crown, four lugs, strap), {len(p)} points, {len(F)} triangles; the bezel's rim {H_RIM} mm and the face's middle "
          f"{H_FACE + a.dome_mm + 0.12:.2f} mm over the strap's face (so {H_RIM - H_FACE - a.dome_mm - 0.12:.2f} mm under the rim at the middle); scale {SCALE}, turned, placed at {PLACE.tolist()}; {size} bytes -> {a.out}")

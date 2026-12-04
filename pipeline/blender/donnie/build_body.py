"""Procedural Blender builder for Donnie's body, clothing, skeleton, actions, and clean clay stand-in head.

Usage:
  blender --background --factory-startup --python pipeline/blender/donnie/build_body.py -- \\
    config/showcase.json pipeline/blender/donnie/body.json out/work/donnie \\
    --pose=seated --level=film --export --actions=pipeline/blender/donnie/actions.json [--stills] [--action-sheet]

Hard boundaries:
  - Procedural in Blender Python only (no picture-to-3D).
  - Clean clay stand-in head ONLY on `donnie_head_mount` (finished head/face wait for Stop 1).
  - Outward-wound watertight meshes, deterministic output, film + rough tiers.
"""
import json
import math
import os
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

T0 = time.time()
ARGV = sys.argv[sys.argv.index("--") + 1:]
CFG_PATH, BODY_PATH, OUT = ARGV[:3]
OPT = {}
for a in ARGV[3:]:
    if a.startswith("--"):
        k, _, v = a[2:].partition("=")
        OPT[k] = v if v else True

POSE = OPT.get("pose", "seated")
LEVEL = OPT.get("level", "film")
HERE = os.path.dirname(os.path.abspath(__file__))

C = json.load(open(CFG_PATH))
B = json.load(open(BODY_PATH))
DENS = float(B["density"][LEVEL])

# Standing height & seated vertical shift
H = float(C["seat"]["vinceStandingM"]) * float(C["seat"]["heightsRelativeToVince"]["Donnie"])
SEAT_Z = float(C["seat"]["seatHeightM"])
TABLE_Z = float(C["seat"]["tableHeightM"])
TABLE_R = float(C["seat"]["tableDiameterM"]) / 2.0

HIP_Z_STAND = float(B["legs"]["hipZ"])
DZ = (SEAT_Z + float(B["hipAboveSeatM"]) - HIP_Z_STAND) if POSE == "seated" else 0.0
EYE = np.array([0.0, -float(B["eyeForwardOfHipsM"]), float(B["standing"]["eyeZ"]) + DZ])

# Clear default Blender scene
bpy.ops.wm.read_factory_settings(use_empty=True)
REC = {"man": "Donnie", "pose": POSE, "level": LEVEL, "density": DENS}


# ---------------------------------------------------------------- Math helpers
def nrm(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-10 else np.array([0.0, 0.0, 1.0])


def smooth(t):
    t = max(0.0, min(1.0, float(t)))
    return t * t * (3.0 - 2.0 * t)


def curve(keys):
    xs = np.array([k[0] for k in keys], float)
    ys = np.array([k[1:] for k in keys], float)

    def f(x):
        if x <= xs[0]:
            return ys[0].copy()
        if x >= xs[-1]:
            return ys[-1].copy()
        i = int(np.searchsorted(xs, x) - 1)
        t = (x - xs[i]) / (xs[i + 1] - xs[i])
        return ys[i] * (1.0 - t) + ys[i + 1] * t

    return f


def sup(a, e):
    """Superellipse (cos, sin) with exponent e."""
    c, s = math.cos(a), math.sin(a)
    p = 2.0 / e
    return math.copysign(abs(c) ** p, c), math.copysign(abs(s) ** p, s)


def nseg(n, lo=8):
    return max(lo, int(round(n * DENS)))


def swap_side(w):
    out = {}
    for k, v in w.items():
        if k.endswith("_L"):
            out[k[:-2] + "_R"] = v
        elif k.endswith("_R"):
            out[k[:-2] + "_L"] = v
        else:
            out[k] = v
    return out


class Part:
    def __init__(self, name, material):
        self.name = name
        self.material = material
        self.v = []
        self.f = []
        self.uv = []
        self.w = []

    def add(self, verts, faces, uvs, weights, mirror=False):
        off = len(self.v)
        self.v.extend(verts)
        self.w.extend(weights)
        self.f.extend([[k + off for k in fc] for fc in faces])
        self.uv.extend(uvs)
        if mirror:
            off2 = len(self.v)
            self.v.extend([(-x, y, z) for (x, y, z) in verts])
            self.w.extend([swap_side(wt) for wt in weights])
            self.f.extend([[k + off2 for k in reversed(fc)] for fc in faces])
            self.uv.extend([list(reversed(u)) for u in uvs])


PARTS = {}


def part(name, material):
    if name not in PARTS:
        PARTS[name] = Part(name, material)
    return PARTS[name]


def _signed_volume(verts, faces):
    vol = 0.0
    for fc in faces:
        a = verts[fc[0]]
        for k in range(1, len(fc) - 1):
            b, c = verts[fc[k]], verts[fc[k + 1]]
            vol += (
                a[0] * (b[1] * c[2] - b[2] * c[1])
                + a[1] * (b[2] * c[0] - b[0] * c[2])
                + a[2] * (b[0] * c[1] - b[1] * c[0])
            ) / 6.0
    return vol


def grid(p, P, W, closed=False, thick=0.0, centre=None, out=None, caps=(False, False), mirror=False, uvscale=1.0):
    """Build a watertight, outward-wound quad mesh from grid P[nj][ni][3]."""
    P = np.asarray(P, float)
    nj, ni = P.shape[:2]
    cols = ni if closed else ni - 1
    idx = lambda j, i: j * ni + (i % ni)
    faces, fij = [], []
    for j in range(nj - 1):
        for i in range(cols):
            faces.append([idx(j, i), idx(j, i + 1), idx(j + 1, i + 1), idx(j + 1, i)])
            fij.append((j, i))

    # Determine outward orientation
    nsum = 0.0
    step = max(1, len(faces) // 60)
    flatP = P.reshape(-1, 3)
    for fc, (j, i) in zip(faces[::step], fij[::step]):
        a, b, c, d = flatP[fc[0]], flatP[fc[1]], flatP[fc[2]], flatP[fc[3]]
        n = np.cross(c - a, d - b)
        mid = (a + b + c + d) * 0.25
        ref = (mid - np.asarray(centre[j])) if centre is not None else np.asarray(out, float)
        nsum += float(np.dot(n, ref))
    flip = nsum < 0

    du = np.zeros((nj, ni + 1))
    for i in range(1, ni + 1):
        if closed or i < ni:
            du[:, i] = du[:, i - 1] + np.linalg.norm(P[:, i % ni] - P[:, i - 1], axis=1)
        else:
            du[:, i] = du[:, i - 1]
    um = du.mean(axis=0)
    dv = np.zeros(nj)
    for j in range(1, nj):
        dv[j] = dv[j - 1] + np.linalg.norm(P[j] - P[j - 1], axis=1).mean()
    uvs = [
        [
            (um[i] * uvscale, dv[j] * uvscale),
            (um[i + 1] * uvscale, dv[j] * uvscale),
            (um[i + 1] * uvscale, dv[j + 1] * uvscale),
            (um[i] * uvscale, dv[j + 1] * uvscale),
        ]
        for (j, i) in fij
    ]
    if flip:
        faces = [list(reversed(fc)) for fc in faces]
        uvs = [list(reversed(u)) for u in uvs]

    verts = [tuple(x) for x in flatP]
    weights = [W[j][i] for j in range(nj) for i in range(ni)]
    n0 = len(verts)

    if thick > 0.0:
        N = np.zeros_like(P)
        for j in range(nj):
            for i in range(ni):
                i1 = (i + 1) % ni if closed else min(i + 1, ni - 1)
                i0 = (i - 1) % ni if closed else max(i - 1, 0)
                j1 = min(j + 1, nj - 1)
                j0 = max(j - 1, 0)
                a = P[j, i1] - P[j, i0]
                b = P[j1, i] - P[j0, i]
                N[j, i] = nrm(np.cross(a, b))
        f0 = faces[0]
        fn = np.cross(np.array(verts[f0[2]]) - np.array(verts[f0[0]]), np.array(verts[f0[3]]) - np.array(verts[f0[1]]))
        j0, i0 = fij[0]
        if np.dot(fn, N[j0, i0]) < 0:
            N = -N
        inner = P - N * thick
        verts += [tuple(x) for x in inner.reshape(-1, 3)]
        weights += list(weights)
        faces += [[n0 + k for k in reversed(fc)] for fc in faces]
        uvs += [list(reversed(u)) for u in uvs[:len(fij)]]

        def rim(seq):
            for (a, b) in zip(seq[:-1], seq[1:]):
                ia, ib = idx(*a), idx(*b)
                q = [ia, ib, n0 + ib, n0 + ia]
                pa, pb, pc = np.array(verts[q[0]]), np.array(verts[q[1]]), np.array(verts[q[2]])
                fn_r = np.cross(pb - pa, pc - pa)
                jn = min(max(a[0] + (1 if a[0] == 0 else -1 if a[0] == nj - 1 else 0), 0), nj - 1)
                inn = min(max(a[1] + (1 if (a[1] == 0 and not closed) else -1 if (a[1] == ni - 1 and not closed) else 0), 0), ni - 1)
                toward_in = P[jn, inn % ni] - P[a[0], a[1] % ni]
                if np.dot(fn_r, toward_in) > 0:
                    q = list(reversed(q))
                faces.append(q)
                uvs.append([(0, 0), (0.01, 0), (0.01, 0.01), (0, 0.01)])

        last = ni if closed else ni - 1
        rim([(0, i) for i in range(last + 1)])
        rim([(nj - 1, i) for i in range(last + 1)])
        if not closed:
            rim([(j, 0) for j in range(nj)])
            rim([(j, ni - 1) for j in range(nj)])

    for end, j in ((0, 0), (1, nj - 1)):
        if caps[end] and closed:
            mid = P[j].mean(axis=0)
            verts.append(tuple(mid))
            weights.append(W[j][0])
            k = len(verts) - 1
            want = nrm(P[0].mean(axis=0) - P[1].mean(axis=0)) if j == 0 else nrm(P[-1].mean(axis=0) - P[-2].mean(axis=0))
            for i in range(ni):
                tri = [idx(j, i), idx(j, i + 1), k]
                a, b, c = np.array(verts[tri[0]]), np.array(verts[tri[1]]), np.array(verts[tri[2]])
                if np.dot(np.cross(b - a, c - a), want) < 0:
                    tri = list(reversed(tri))
                faces.append(tri)
                uvs.append([(0, 0), (0.01, 0), (0.005, 0.01)])

    # Final safety check: if closed shell has negative signed volume, flip all faces
    if (thick > 0.0) or (closed and caps[0] and caps[1]):
        if _signed_volume(verts, faces) < 0.0:
            faces = [list(reversed(fc)) for fc in faces]
            uvs = [list(reversed(u)) for u in uvs]

    p.add(verts, faces, uvs, weights, mirror=mirror)


# ---------------------------------------------------------------- Trunk profile & weights
TOR = curve(B["trunk"]["profile"])
TB = B["trunk"]["bones"]
NECK_Y = float(TOR(float(B["standing"]["neckBaseZ"]))[3])


def trunk_pt(a, z, off=0.0):
    """Point on trunk superellipse at angle a (0=front -Y, pi/2=+X left, pi=back +Y), standing height z."""
    hw, df, db, cy, sq = TOR(z)
    cs, sn = sup(a, sq)
    dy = df if cs >= 0 else db
    x = (hw + off) * sn
    y = cy - (dy + off) * cs
    return np.array([x, y, z + DZ])


def trunk_w(pt):
    z = float(pt[2]) - DZ
    b = TB["blendM"]
    z1, z2, z3 = TB["hipsBelow"], TB["spine_1Below"], TB["spine_2Below"]
    if z < z1 - b:
        return {"hips": 1.0}
    if z < z1 + b:
        t = smooth((z - (z1 - b)) / (2 * b))
        return {"hips": 1.0 - t, "spine_1": t}
    if z < z2 - b:
        return {"spine_1": 1.0}
    if z < z2 + b:
        t = smooth((z - (z2 - b)) / (2 * b))
        return {"spine_1": 1.0 - t, "spine_2": t}
    if z < z3 - b:
        return {"spine_2": 1.0}
    if z < z3 + b:
        t = smooth((z - (z3 - b)) / (2 * b))
        return {"spine_2": 1.0 - t, "chest": t}
    return {"chest": 1.0}


def wgrid(P):
    return [[trunk_w(pt) for pt in row] for row in P]


def x_open_jacket(z):
    J = B["jacket"]
    t = smooth((z - J["ribHemBottomZ"]) / (J["bodyTopZ"] - J["ribHemBottomZ"]))
    return J["openHalfBottomM"] + (J["openHalfTopM"] - J["openHalfBottomM"]) * t


def angle_for_x(x_target, z, off=0.0):
    hw, _df, _db, _cy, sq = TOR(z)
    r = max(1e-4, hw + off)
    s = max(-0.98, min(0.98, x_target / r))
    # invert superellipse sin
    sin_a = math.copysign(abs(s) ** (sq / 2.0), s)
    return math.asin(max(-0.99, min(0.99, sin_a)))


# ---------------------------------------------------------------- Tube builder
def chain_path(joints, fillet=0.03):
    pts = [np.asarray(j, float) for j in joints]
    segs = [np.linalg.norm(pts[i + 1] - pts[i]) for i in range(len(pts) - 1)]
    cum = [0.0]
    for s in segs:
        cum.append(cum[-1] + s)

    def eval_s(s):
        s = max(0.0, min(cum[-1], float(s)))
        for i in range(len(segs)):
            if s <= cum[i + 1] + 1e-9:
                t = (s - cum[i]) / max(1e-9, segs[i])
                p = pts[i] * (1.0 - t) + pts[i + 1] * t
                # gentle corner fillet
                if i > 0 and (s - cum[i]) < fillet and segs[i - 1] > 1e-6:
                    u = 0.5 * (1.0 - (s - cum[i]) / fillet)
                    d0 = nrm(pts[i] - pts[i - 1])
                    d1 = nrm(pts[i + 1] - pts[i])
                    p = p - (d1 - d0) * (u * u * fillet * 0.45)
                elif i < len(segs) - 1 and (cum[i + 1] - s) < fillet and segs[i + 1] > 1e-6:
                    u = 0.5 * (1.0 - (cum[i + 1] - s) / fillet)
                    d0 = nrm(pts[i + 1] - pts[i])
                    d1 = nrm(pts[i + 2] - pts[i + 1])
                    p = p + (d1 - d0) * (u * u * fillet * 0.45)
                return p
        return pts[-1].copy()

    return eval_s, cum


def chain_w(s, cum, bones, blend=0.035):
    for i in range(len(bones)):
        s0, s1 = cum[i], cum[i + 1]
        if s <= s1 + 1e-9 or i == len(bones) - 1:
            if i > 0 and s - s0 < blend:
                t = 0.5 + 0.5 * (s - s0) / blend
                return {bones[i - 1]: 1.0 - t, bones[i]: t}
            if i < len(bones) - 1 and s1 - s < blend:
                t = 0.5 + 0.5 * (s1 - s) / blend
                return {bones[i]: t, bones[i + 1]: 1.0 - t}
            return {bones[i]: 1.0}
    return {bones[-1]: 1.0}


def build_tube(p, joints, stations, n_ring, bones, ref_vec, fillet=0.025, blend=0.035, caps=(True, True),
               mirror=False, e=2.0, rib_amp=0.0, rib_freq=0, angle_range=None, lift_off=0.0, thick=0.0):
    """Build a closed or strip tube along `joints`. stations = [(s, rx, ry), ...]."""
    ev, cum = chain_path(joints, fillet)
    ss = [st[0] for st in stations]
    centres = [ev(s) for s in ss]
    tangents = []
    for k, s in enumerate(ss):
        p0 = ev(max(0.0, s - 0.005))
        p1 = ev(min(cum[-1], s + 0.005))
        tangents.append(nrm(p1 - p0))

    # Parallel transport frame to prevent twisting
    u_vec = nrm(np.asarray(ref_vec, float) - tangents[0] * np.dot(ref_vec, tangents[0]))
    frames = []
    for k, T in enumerate(tangents):
        if k > 0:
            u_vec = nrm(u_vec - T * np.dot(u_vec, T))
        v_vec = nrm(np.cross(T, u_vec))
        frames.append((u_vec.copy(), v_vec.copy()))

    if angle_range is None:
        angs = [2.0 * math.pi * i / n_ring for i in range(n_ring)]
        closed = True
    else:
        a0, a1 = angle_range
        angs = [a0 + (a1 - a0) * i / (n_ring - 1) for i in range(n_ring)]
        closed = False

    P, W = [], []
    for k, (s, rx, ry) in enumerate(stations):
        c = centres[k]
        u, v = frames[k]
        wt = chain_w(s, cum, bones, blend)
        row_p, row_w = [], []
        for a in angs:
            cs, sn = sup(a, e)
            dr = rib_amp * math.cos(rib_freq * a) if rib_freq > 0 else 0.0
            pt = c + u * ((rx + lift_off + dr) * cs) + v * ((ry + lift_off + dr) * sn)
            row_p.append(pt)
            row_w.append(wt)
        P.append(row_p)
        W.append(row_w)

    grid(p, P, W, closed=closed, thick=thick, centre=centres, caps=caps if closed else (False, False), mirror=mirror)
    return centres, frames, cum


# ---------------------------------------------------------------- 1. Trunk clothes
def build_trunk_clothes():
    J = B["jacket"]
    T = B["tee"]
    CH = B["chain"]

    # A. White crew-neck T-shirt (closed watertight shell inside open bomber)
    p_tee = part("donnie_tee", "donnie_cloth_tee")
    nz_t = nseg(16, 10)
    na_t = nseg(34, 18)
    zs_t = np.linspace(T["fromZ"], T["toZ"], nz_t)
    P_t, C_t = [], []
    for z in zs_t:
        row = []
        for i in range(na_t):
            a = 2.0 * math.pi * i / na_t
            # Crew-neck dip at the front (a near 0)
            front_fac = max(0.0, math.cos(a)) ** 2
            z_eff = z - (T["neckDropFrontM"] * front_fac if z > T["toZ"] - 0.06 else 0.0) * smooth((z - (T["toZ"] - 0.06)) / 0.06)
            row.append(trunk_pt(a, z_eff, off=-T["insetM"]))
        P_t.append(row)
        C_t.append([0.0, float(TOR(z)[3]), z + DZ])
    grid(p_tee, P_t, wgrid(P_t), closed=True, caps=(True, True), centre=C_t)

    # B. Black satin bomber jacket body (open front, rounded blouson, watertight thick shell)
    p_jac = part("donnie_jacket_body", "donnie_cloth_satin_black")
    nz_j = nseg(18, 10)
    na_j = nseg(30, 16)
    zs_j = np.linspace(J["ribHemTopZ"] - 0.004, J["bodyTopZ"], nz_j)
    P_j, C_j = [], []
    for j, z in enumerate(zs_j):
        a_open = angle_for_x(x_open_jacket(z), z, off=0.0)
        # Go from front-left (+a_open) around the back (pi) to front-right (2*pi - a_open)
        angs = np.linspace(a_open, 2.0 * math.pi - a_open, na_j)
        # Subtle bomber blouson puff just above the ribbed waist hem
        blouson = 0.014 * math.sin(math.pi * smooth((z - J["ribHemTopZ"]) / 0.16)) if z < J["ribHemTopZ"] + 0.16 else 0.0
        row = [trunk_pt(a, z, off=blouson) for a in angs]
        P_j.append(row)
        C_j.append([0.0, float(TOR(z)[3]), z + DZ])
    grid(p_jac, P_j, wgrid(P_j), closed=False, thick=J["thickM"], centre=C_j)

    # C. Black ribbed knit waist hem (open front aligned with jacket opening)
    p_rib = part("donnie_jacket_rib", "donnie_cloth_rib_black")
    nz_r = nseg(7, 5)
    na_r = nseg(44, 22)
    zs_r = np.linspace(J["ribHemBottomZ"], J["ribHemTopZ"] + 0.004, nz_r)
    P_r, C_r = [], []
    for z in zs_r:
        a_open = angle_for_x(x_open_jacket(z), z, off=0.0)
        angs = np.linspace(a_open, 2.0 * math.pi - a_open, na_r)
        row = []
        for a in angs:
            rib = 0.0018 * math.cos(36.0 * a)
            row.append(trunk_pt(a, z, off=J["ribExpandM"] + rib))
        P_r.append(row)
        C_r.append([0.0, float(TOR(z)[3]), z + DZ])
    grid(p_rib, P_r, wgrid(P_r), closed=False, thick=J["thickM"] + 0.002, centre=C_r)

    # D. Black ribbed knit bomber stand collar
    COL = J["collar"]
    nz_c = nseg(7, 5)
    na_c = nseg(32, 16)
    zs_c = np.linspace(COL["fromZ"], COL["toZ"], nz_c)
    a0_c = math.radians(COL["openHalfDeg"])
    angs_c = np.linspace(a0_c, 2.0 * math.pi - a0_c, na_c)
    P_c, C_c = [], []
    for k, z in enumerate(zs_c):
        t = k / max(1, nz_c - 1)
        r = COL["radiusOutM"] + 0.008 * (1.0 - t)
        row = []
        for a in angs_c:
            rib = 0.0014 * math.cos(28.0 * a)
            x = (r + rib) * math.sin(a)
            y = NECK_Y - (r + rib) * math.cos(a)
            row.append(np.array([x, y, z + DZ]))
        P_c.append(row)
        C_c.append([0.0, NECK_Y, z + DZ])
    grid(p_rib, P_c, [[{"chest": 1.0} for _ in row] for row in P_c], closed=False, thick=COL["thickM"], centre=C_c)

    # E. Cream satin slanted welt pockets (left + mirrored right)
    PK = J["pockets"]
    p_pk = part("donnie_pockets", "donnie_cloth_satin_cream")
    n_len = nseg(9, 6)
    n_wid = 4
    P_pk = []
    for j in range(n_len):
        t = j / (n_len - 1)
        z = PK["z0"] + (PK["z1"] - PK["z0"]) * t
        x_mid = PK["x0"] + (PK["x1"] - PK["x0"]) * t
        row = []
        for i in range(n_wid):
            u = (i / (n_wid - 1) - 0.5) * PK["widthM"]
            # Perpendicular to slant
            a = angle_for_x(x_mid + u, z, off=PK["liftM"])
            blouson = 0.014 * math.sin(math.pi * smooth((z - J["ribHemTopZ"]) / 0.16)) if z < J["ribHemTopZ"] + 0.16 else 0.0
            row.append(trunk_pt(a, z, off=blouson + PK["liftM"]))
        P_pk.append(row)
    grid(p_pk, P_pk, wgrid(P_pk), closed=False, thick=PK["thickM"], out=(0.3, -1.0, 0.0), mirror=True)

    # F. Silver metal front zipper tracks (both sides) + zipper pull tab on left (+X)
    ZP = J["zipper"]
    p_zip = part("donnie_zipper", "donnie_metal_zipper")
    nz_z = nseg(16, 10)
    zs_z = np.linspace(J["ribHemBottomZ"] + 0.005, J["bodyTopZ"] - 0.008, nz_z)
    P_z = []
    for z in zs_z:
        x_edge = x_open_jacket(z)
        blouson = 0.014 * math.sin(math.pi * smooth((z - J["ribHemTopZ"]) / 0.16)) if z < J["ribHemTopZ"] + 0.16 else 0.0
        row = []
        for dx in (-ZP["widthM"] * 0.5, 0.0, ZP["widthM"] * 0.5):
            a = angle_for_x(x_edge + dx, z, off=blouson + 0.003)
            row.append(trunk_pt(a, z, off=blouson + 0.003))
        P_z.append(row)
    grid(p_zip, P_z, wgrid(P_z), closed=False, thick=ZP["thickM"], out=(0.0, -1.0, 0.0), mirror=True)

    # Zipper pull tab at bottom-left (+X) hem
    z_pull = J["ribHemBottomZ"] + 0.010
    a_pull = angle_for_x(x_open_jacket(z_pull), z_pull, off=0.009)
    p_pull = trunk_pt(a_pull, z_pull, off=0.009)
    pull_j = [p_pull + np.array([0, 0, 0.005]), p_pull + np.array([0.002, -0.004, -ZP["pullLengthM"]])]
    build_tube(
        p_zip, pull_j,
        [(0.0, ZP["pullWidthM"] * 0.55, 0.0025), (ZP["pullLengthM"] + 0.005, ZP["pullWidthM"] * 0.5, 0.0022)],
        nseg(8, 6), ["hips"], (1, 0, 0), fillet=0.002, caps=(True, True),
    )

    # G. Gold chain necklace draping across upper chest of white tee
    p_ch = part("donnie_chain", "donnie_metal_chain")
    n_links = nseg(CH["links"], 14)
    a_max = math.radians(CH["halfAngleDeg"])
    ch_pts = []
    for k in range(n_links + 1):
        u = -1.0 + 2.0 * k / n_links  # -1..1
        a = u * a_max
        # Catenary droop in Z: lowest at u=0
        z = CH["dipZ"] + (CH["topZ"] - CH["dipZ"]) * (u * u)
        pt = trunk_pt(a, z, off=-T["insetM"] + CH["radiusM"] * 1.1)
        ch_pts.append(pt)
    # Build smooth continuous gold rope chain tube with subtle bead-link modulation
    ev_c, cum_c = chain_path(ch_pts, fillet=0.004)
    n_st = nseg(44, 24)
    st_c = []
    for k in range(n_st):
        s = cum_c[-1] * k / (n_st - 1)
        r = CH["radiusM"] * (1.0 + 0.16 * math.sin(k * math.pi))
        st_c.append((s, r, r * 0.85))
    build_tube(p_ch, ch_pts, st_c, nseg(8, 6), ["chest"] * (len(ch_pts) - 1), (0, -1, 0), fillet=0.003, caps=(True, True))


# ---------------------------------------------------------------- 2. Legs, jeans, white high-top sneakers
def leg_joints():
    L = B["legs"]
    hip = np.array([L["hipHalfM"], 0.0, L["hipZ"] + DZ])
    if POSE == "standing":
        knee = np.array([L["standingKneeX"], -0.015, L["kneeZ"]])
        ankle = np.array([L["standingAnkleX"], 0.0, L["ankleZ"]])
    else:
        knee = np.array([L["seatedKneeX"], -L["seatedThighForwardM"], L["hipZ"] + DZ - 0.02])
        ankle = np.array([L["seatedKneeX"] + 0.01, -L["seatedThighForwardM"] - L["seatedShinForwardM"], L["ankleZ"]])
    ang = math.radians(L["toeOutDeg"])
    fwd = np.array([math.sin(ang), -math.cos(ang), 0.0])
    return {"hip": hip, "knee": knee, "ankle": ankle, "fwd": fwd}


LEGJ = leg_joints()


def build_legs_and_shoes():
    JN = B["jeans"]
    SH = B["shoes"]
    p_jeans = part("donnie_jeans", "donnie_cloth_denim")

    # Jeans pelvis / waistband block (smoothly widens from waist to full hip+thigh width so there is no step)
    nz_p = nseg(12, 7)
    na_p = nseg(32, 16)
    zs_p = np.linspace(JN["crotchZ"] - 0.015, JN["waistTopZ"], nz_p)
    P_p, C_p = [], []
    hip_full_rx = B["legs"]["hipHalfM"] + JN["thighR"] * 0.96
    for z in zs_p:
        t = smooth((z - (JN["crotchZ"] - 0.015)) / (JN["waistTopZ"] - (JN["crotchZ"] - 0.015)))
        rx_b, ry_f, ry_b, cy, ex = TOR(z)
        # Blend X half-width smoothly from hip_full_rx at crotch up to trunk waist width
        rx = hip_full_rx * (1.0 - t * 0.68) + (rx_b - 0.006) * (t * 0.68)
        ry_f_p = max(ry_f - 0.006, JN["thighR"] * 1.04) * (1.0 - t * 0.45) + (ry_f - 0.006) * (t * 0.45)
        ry_b_p = max(ry_b - 0.006, JN["thighR"] * 1.08) * (1.0 - t * 0.45) + (ry_b - 0.006) * (t * 0.45)
        row = []
        for i in range(na_p):
            a = 2.0 * math.pi * i / na_p
            cx, cy_a = math.sin(a), -math.cos(a)
            ry = ry_f_p if cy_a <= 0 else ry_b_p
            r_se = (abs(cx) ** ex + abs(cy_a) ** ex) ** (-1.0 / ex)
            row.append(np.array([cx * r_se * rx, cy + cy_a * r_se * ry, z + DZ]))
        P_p.append(row)
        C_p.append([0.0, cy, z + DZ])
    grid(p_jeans, P_p, [[{"hips": 1.0} for _ in row] for row in P_p], closed=True, caps=(True, True), centre=C_p)

    # Jeans back patch pockets (visible in P3 back view!)
    P_bp = []
    for z in np.linspace(JN["crotchZ"] + 0.025, JN["waistTopZ"] - 0.055, 5):
        row = []
        for a in np.linspace(math.pi - 0.62, math.pi - 0.14, 5):
            row.append(trunk_pt(a, z, off=0.008))
        P_bp.append(row)
    grid(p_jeans, P_bp, [[{"hips": 1.0} for _ in row] for row in P_bp], closed=False, thick=0.004, out=(0, 1, 0), mirror=True)

    # Silver jeans waist button at front center
    p_zip = part("donnie_zipper", "donnie_metal_zipper")
    btn_pt = trunk_pt(0.0, JN["waistTopZ"] - 0.020, off=-0.005)
    build_tube(
        p_zip,
        [btn_pt + np.array([0, 0.003, 0]), btn_pt + np.array([0, -0.005, 0])],
        [(0.0, 0.010, 0.010), (0.008, 0.010, 0.010)],
        nseg(12, 8), ["hips"], (1, 0, 0), fillet=0.001, caps=(True, True),
    )

    # Denim leg tubes (left + mirrored right, tapered smoothly into pelvis at top)
    hip, knee, ankle = LEGJ["hip"], LEGJ["knee"], LEGJ["ankle"]
    # Jeans hem stops just above sneaker ankle collar
    hem_pt = ankle + nrm(knee - ankle) * max(0.05, JN["hemZ"] - B["legs"]["ankleZ"])
    jts = [hip + np.array([-0.012, 0.0, 0.055]), hip, knee, hem_pt]
    _ev, cum = chain_path(jts, 0.035)
    L_tot = cum[-1]
    n_st = nseg(18, 10)
    st = []
    for k in range(n_st):
        s = L_tot * k / (n_st - 1)
        if s < cum[1]:
            u = smooth(s / max(1e-6, cum[1]))
            r = JN["thighR"] * (0.78 + 0.22 * u)
        elif s < cum[2]:
            u = smooth((s - cum[1]) / max(1e-6, cum[2] - cum[1]))
            r = JN["thighR"] + (JN["kneeR"] - JN["thighR"]) * u
        else:
            u = smooth((s - cum[2]) / max(1e-6, cum[3] - cum[2]))
            r = JN["kneeR"] + (JN["hemR"] - JN["kneeR"]) * u
        st.append((s, r, r * 1.03))
    build_tube(
        p_jeans, jts, st, nseg(24, 14), ["hips", "thigh_L", "shin_L"], (1, 0, 0),
        fillet=0.035, blend=0.04, caps=(True, True), mirror=True,
    )

    # White high-top sneakers (left + mirrored right)
    p_shoe = part("donnie_shoes", "donnie_leather_sneaker")
    fwd = LEGJ["fwd"]
    side = np.array([-fwd[1], fwd[0], 0.0])
    a0 = np.array([ankle[0], ankle[1], 0.0])

    # High-top ankle cuff + upper shaft
    shaft_j = [a0 + np.array([0, 0, SH["soleH"] + 0.03]), a0 + np.array([0, 0, SH["upperTopZ"]])]
    build_tube(
        p_shoe, shaft_j,
        [(0.0, SH["ankleR"] * 1.06, SH["ankleR"] * 1.15), (SH["upperTopZ"] - SH["soleH"] - 0.03, SH["ankleR"] * 0.96, SH["ankleR"] * 1.02)],
        nseg(18, 12), ["foot_L"], side, fillet=0.005, caps=(True, True), mirror=True,
    )

    # Foot body + toe box + thick flat cupsole (along heel -> toe)
    foot_j = [
        a0 - fwd * SH["heelBackM"] + np.array([0, 0, SH["soleH"] + 0.035]),
        a0 + fwd * (SH["toeFrontM"] * 0.45) + np.array([0, 0, SH["soleH"] + 0.030]),
        a0 + fwd * SH["toeFrontM"] + np.array([0, 0, SH["soleH"] + 0.018]),
    ]
    _evf, cumf = chain_path(foot_j, 0.015)
    Lf = cumf[-1]
    st_f = [
        (0.0, SH["halfWidthM"] * 0.72, 0.036),
        (Lf * 0.25, SH["halfWidthM"] * 0.96, 0.044),
        (Lf * 0.55, SH["halfWidthM"] * 1.00, 0.038),
        (Lf * 0.82, SH["halfWidthM"] * 0.94, 0.030),
        (Lf, SH["halfWidthM"] * 0.56, 0.018),
    ]
    build_tube(
        p_shoe, foot_j, st_f, nseg(18, 12), ["foot_L", "foot_L"], side,
        fillet=0.01, caps=(True, True), mirror=True, e=2.3,
    )

    # Flat white rubber cupsole
    sole_j = [
        a0 - fwd * (SH["heelBackM"] + 0.006) + np.array([0, 0, SH["soleH"] * 0.5]),
        a0 + fwd * (SH["toeFrontM"] + 0.008) + np.array([0, 0, SH["soleH"] * 0.5]),
    ]
    Ls = float(np.linalg.norm(sole_j[1] - sole_j[0]))
    st_s = [
        (0.0, SH["halfWidthM"] * 0.78, SH["soleH"] * 0.5),
        (Ls * 0.25, SH["halfWidthM"] * 1.03, SH["soleH"] * 0.5),
        (Ls * 0.75, SH["halfWidthM"] * 1.04, SH["soleH"] * 0.5),
        (Ls, SH["halfWidthM"] * 0.62, SH["soleH"] * 0.48),
    ]
    build_tube(
        p_shoe, sole_j, st_s, nseg(18, 12), ["foot_L"], side,
        fillet=0.005, caps=(True, True), mirror=True, e=2.8,
    )


# ---------------------------------------------------------------- 3. Arms, cream raglan sleeves, black outer stripes, ribbed cuffs, clay hands
ARM = B["arm"]
S_L = np.array(ARM["shoulder"], float) + np.array([0.0, 0.0, DZ])
if POSE == "standing":
    E_L = np.array(ARM["standingElbow"], float)
    W_L = np.array(ARM["standingWrist"], float)
else:
    E_L = np.array(ARM["seatedRestElbow"], float)
    W_L = np.array(ARM["seatedRestWrist"], float)

# Enforce exact segment lengths so IK matches rest geometry
E_L = S_L + nrm(E_L - S_L) * float(ARM["upperM"])
W_L = E_L + nrm(W_L - E_L) * float(ARM["forearmM"])
FD = nrm(W_L - E_L)
# Hand frame at wrist W_L: d = forward along hand, ts = toward thumb/side, pn = palm normal (pointing inward/down)
HAND_D = FD
HAND_UP = nrm(np.array([0.0, 0.0, 1.0]) - HAND_D * np.dot([0, 0, 1], HAND_D))
HAND_OUT = nrm(np.cross(HAND_D, HAND_UP))
if HAND_OUT[0] < 0:
    HAND_OUT = -HAND_OUT
HAND_PN = nrm(-HAND_OUT * 0.55 - HAND_UP * 0.83)
HAND_TS = nrm(np.cross(HAND_PN, HAND_D))


def _hand_pt(local_xyz):
    lx, ly, lz = local_xyz
    # local_xyz in hand frame: -Y is forward along HAND_D, +X is outward along HAND_OUT, +Z is back-of-hand (-HAND_PN)
    return W_L + HAND_D * (-ly) + HAND_OUT * lx + (-HAND_PN) * lz


HANDJ = {"d": HAND_D, "pn": HAND_PN, "ts": HAND_TS, "out": HAND_OUT, "fingers": {}}
for fname, fspec in B["hand"]["fingers"].items():
    p0 = _hand_pt(fspec["base"])
    fdir = nrm(HAND_D * (-fspec["dir"][1]) + HAND_OUT * fspec["dir"][0] + (-HAND_PN) * fspec["dir"][2])
    jts = [p0]
    for ln in fspec["lens"]:
        jts.append(jts[-1] + fdir * float(ln))
    HANDJ["fingers"][fname] = jts


def build_arms_and_hands():
    p_slv = part("donnie_sleeves", "donnie_cloth_satin_cream")
    p_str = part("donnie_sleeve_stripes", "donnie_cloth_satin_black")
    p_rib = part("donnie_jacket_rib", "donnie_cloth_rib_black")
    p_skin = part("donnie_skin", "donnie_clay_skin")

    # Smooth rounded raglan sleeve starting tucked cleanly inside upper chest/shoulder (zero shoulder spike)
    sh_in = np.array([0.115, S_L[1], S_L[2] + 0.012])
    sh_cap = S_L + np.array([0.008, 0.0, 0.006])
    cuff_start = W_L - FD * float(ARM["cuffLengthM"])
    arm_j = [sh_in, sh_cap, E_L, cuff_start]
    _ev, cum = chain_path(arm_j, 0.048)
    L_slv = cum[-1]
    radii = ARM["sleeveRadii"]
    n_st = nseg(22, 13)
    st_slv = []
    for k in range(n_st):
        u = k / (n_st - 1)
        idx_f = u * (len(radii) - 1)
        i0 = int(idx_f)
        i1 = min(len(radii) - 1, i0 + 1)
        t = idx_f - i0
        r = radii[i0] * (1.0 - t) + radii[i1] * t
        # Slight puffy bomber gather just before ribbed cuff
        if u > 0.78:
            r += 0.009 * math.sin(math.pi * (u - 0.78) / 0.22)
        st_slv.append((L_slv * u, r, r * 0.96))

    # Outer reference vector (+X outward from arm) so angle=0 is the exact outer midline of the sleeve!
    ref_out = np.array([1.0, 0.0, 0.12])
    build_tube(
        p_slv, arm_j, st_slv, nseg(24, 14), ["chest", "upper_arm_L", "forearm_L"], ref_out,
        fillet=0.048, blend=0.045, caps=(True, True), mirror=True,
    )

    # Bold black satin outer vertical stripe along angle [-halfDeg .. +halfDeg] starting smoothly past collar tuck
    ha = math.radians(float(ARM["stripeHalfAngleDeg"]))
    st_str = [st for st in st_slv if st[0] >= L_slv * 0.10]
    build_tube(
        p_str, arm_j, st_str, nseg(8, 5), ["chest", "upper_arm_L", "forearm_L"], ref_out,
        fillet=0.048, blend=0.045, caps=(False, False), mirror=True,
        angle_range=(-ha, ha), lift_off=float(ARM["stripeLiftM"]), thick=0.003,
    )

    # Black ribbed knit wrist cuff (cuff_start -> W_L)
    cuff_j = [cuff_start - FD * 0.005, W_L]
    L_c = float(np.linalg.norm(cuff_j[1] - cuff_j[0]))
    rc = float(ARM["cuffRadiusM"])
    st_c = [(0.0, rc * 1.06, rc * 1.02), (L_c * 0.5, rc, rc * 0.96), (L_c, rc * 0.94, rc * 0.90)]
    build_tube(
        p_rib, cuff_j, st_c, nseg(24, 14), ["forearm_L"], ref_out,
        fillet=0.005, caps=(True, True), mirror=True, rib_amp=0.0018, rib_freq=22,
    )

    # Clay wrist + palm
    HD = B["hand"]
    palm_j = [W_L - FD * 0.025, W_L, W_L + HAND_D * (HD["palmLengthM"] * 0.55), W_L + HAND_D * HD["palmLengthM"]]
    _evp, cump = chain_path(palm_j, 0.008)
    st_p = [
        (cump[0], 0.036, 0.030),
        (cump[1], 0.038, 0.028),
        (cump[2], HD["palmWidthM"] * 0.52, HD["palmThickM"] * 0.55),
        (cump[3], HD["palmWidthM"] * 0.48, HD["palmThickM"] * 0.44),
    ]
    build_tube(
        p_skin, palm_j, st_p, nseg(16, 10), ["forearm_L", "hand_L", "hand_L"], HAND_OUT,
        fillet=0.008, blend=0.015, caps=(True, True), mirror=True, e=2.3,
    )

    # 5 Articulated clay fingers (3 phalanges each, left + mirrored right)
    for fname, jts in HANDJ["fingers"].items():
        rs = HD["fingers"][fname]["r"]
        _evf, cumf = chain_path(jts, 0.004)
        st_f = [
            (cumf[0], rs[0] * 1.05, rs[0] * 0.95),
            (cumf[1], rs[0], rs[0] * 0.92),
            (cumf[2], rs[1], rs[1] * 0.92),
            (cumf[3] * 0.96, rs[2], rs[2] * 0.90),
            (cumf[3], rs[2] * 0.45, rs[2] * 0.42),
        ]
        fbones = [f"{fname}_1_L", f"{fname}_2_L", f"{fname}_3_L"]
        build_tube(
            p_skin, jts, st_f, nseg(10, 8), fbones, HAND_OUT,
            fillet=0.003, blend=0.008, caps=(True, True), mirror=True,
        )


# ---------------------------------------------------------------- 4. Clay neck & clean clay stand-in head
def build_neck():
    ST = B["standing"]
    p_skin = part("donnie_skin", "donnie_clay_skin")
    z0 = ST["neckBaseZ"] - 0.025 + DZ
    z1 = ST["neckTopZ"] + 0.02 + DZ
    r = float(ST["neckRadiusM"])
    neck_j = [np.array([0.0, NECK_Y, z0]), np.array([0.0, NECK_Y * 0.6, (z0 + z1) * 0.5]), np.array([0.0, -0.01, z1])]
    _ev, cum = chain_path(neck_j, 0.01)
    st = [(cum[0], r * 1.08, r * 1.05), (cum[1], r * 0.98, r * 0.98), (cum[2], r * 0.94, r * 0.96)]
    build_tube(p_skin, neck_j, st, nseg(20, 12), ["chest", "neck"], (1, 0, 0), fillet=0.01, blend=0.025, caps=(True, True))


def build_standin_head_object(mount_obj):
    """Build a clean, smooth clay ovoid stand-in head parented directly to `donnie_head_mount`.

    No face features, no hair, no mullet, no mustache (Phase 4 hard boundary: finished head waits for Stop 1).
    Built with deterministic Python rings so GLB exports are bit-for-bit reproducible.
    """
    SH = B["standinHead"]
    segs = nseg(28, 16)
    rings = nseg(16, 10)
    rx, ry, rz, cz = float(SH["rx"]), float(SH["ry"]), float(SH["rz"]), float(SH["centerOffsetZ"])

    verts = []
    # Bottom pole (index 0)
    verts.append((0.0, 0.0, -rz + cz))
    # Intermediate latitude rings (1 .. rings-1)
    for r_i in range(1, rings):
        phi = -0.5 * math.pi + math.pi * r_i / rings
        sz = math.sin(phi)
        cr = math.cos(phi)
        taper = 0.86 if sz < 0 else 1.0
        w = 1.0 - (1.0 - taper) * min(1.0, abs(min(0.0, sz)))
        z = sz * rz + cz
        for s_i in range(segs):
            th = 2.0 * math.pi * s_i / segs
            x = cr * math.cos(th) * rx * w
            y = cr * math.sin(th) * ry * w
            verts.append((x, y, z))
    # Top pole
    top_idx = len(verts)
    verts.append((0.0, 0.0, rz + cz))

    faces = []
    # Bottom cap (outward normal points -Z)
    for s_i in range(segs):
        s_next = (s_i + 1) % segs
        faces.append((0, 1 + s_next, 1 + s_i))
    # Body quads (split deterministically into 2 outward triangles)
    for r_i in range(rings - 2):
        row0 = 1 + r_i * segs
        row1 = 1 + (r_i + 1) * segs
        for s_i in range(segs):
            s_next = (s_i + 1) % segs
            a, b, c, d = row0 + s_i, row0 + s_next, row1 + s_next, row1 + s_i
            faces.append((a, b, c))
            faces.append((a, c, d))
    # Top cap (outward normal points +Z)
    last_row = 1 + (rings - 2) * segs
    for s_i in range(segs):
        s_next = (s_i + 1) % segs
        faces.append((last_row + s_i, last_row + s_next, top_idx))

    me = bpy.data.meshes.new("donnie_standin_head")
    me.from_pydata(verts, [], faces)
    for poly in me.polygons:
        poly.use_smooth = True
    me.materials.append(make_material("donnie_clay_standin_head"))
    me.update()
    ob = bpy.data.objects.new("donnie_standin_head", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = mount_obj
    ob.matrix_parent_inverse = Matrix()
    ob.location = (0.0, 0.0, 0.0)
    return ob


# ---------------------------------------------------------------- Blender objects & materials
def make_material(slot):
    m = bpy.data.materials.get(slot)
    if m:
        return m
    spec = B["materials"][slot]
    m = bpy.data.materials.new(slot)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*spec["colour"], 1.0)
    bsdf.inputs["Roughness"].default_value = float(spec["roughness"])
    bsdf.inputs["Metallic"].default_value = float(spec["metallic"])
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = float(spec.get("sheen", 0.0))
    return m


def make_objects():
    objs = {}
    for name, p in PARTS.items():
        me = bpy.data.meshes.new(name)
        me.from_pydata([Vector(v) for v in p.v], [], p.f)
        uvl = me.uv_layers.new(name="UVMap")
        for poly, uvs in zip(me.polygons, p.uv):
            for c, li in enumerate(poly.loop_indices):
                uvl.data[li].uv = uvs[c]
        for poly in me.polygons:
            poly.use_smooth = True
        me.materials.append(make_material(p.material))
        me.update()
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        if POSE == "seated":
            groups = {}
            for i, w in enumerate(p.w):
                for b, x in w.items():
                    g = groups.get(b) or groups.setdefault(b, ob.vertex_groups.new(name=b))
                    g.add([i], float(x), "REPLACE")
        objs[name] = ob
    return objs


def make_armature(objs):
    arm = bpy.data.armatures.new("donnie_skeleton")
    ao = bpy.data.objects.new("donnie_skeleton", arm)
    bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm.edit_bones
    made = {}

    def bone(name, head, tail, parent, zdir):
        b = eb.new(name)
        b.head, b.tail = Vector(head), Vector(tail)
        b.align_roll(Vector(zdir))
        if parent:
            b.parent = made[parent]
        made[name] = b
        return b

    hz = HIP_Z_STAND + DZ
    front = (0.0, -1.0, 0.0)
    cy = lambda z: float(TOR(z)[3])

    bone("root", (0, 0, 0), (0, 0, 0.12), None, front)
    bone("hips", (0, 0, hz), (0, 0, TB["hipsBelow"] + DZ), "root", front)
    bone("spine_1", (0, cy(TB["hipsBelow"]), TB["hipsBelow"] + DZ), (0, cy(TB["spine_1Below"]), TB["spine_1Below"] + DZ), "hips", front)
    bone("spine_2", (0, cy(TB["spine_1Below"]), TB["spine_1Below"] + DZ), (0, cy(TB["spine_2Below"]), TB["spine_2Below"] + DZ), "spine_1", front)
    nb = (0.0, NECK_Y, float(B["standing"]["neckBaseZ"]) + DZ)
    bone("chest", (0, cy(TB["spine_2Below"]), TB["spine_2Below"] + DZ), nb, "spine_2", front)
    skull = (0.0, -0.01, float(B["standing"]["neckTopZ"]) + DZ)
    bone("neck", nb, skull, "chest", front)
    bone("head", skull, (0.0, -0.01, EYE[2] + 0.08), "neck", front)

    for sx, sd in ((1.0, "_L"), (-1.0, "_R")):
        m = np.array([sx, 1.0, 1.0])
        bone("shoulder" + sd, np.array([ARM["collarBoneFromX"], S_L[1], S_L[2] + 0.015]) * m, S_L * m, "chest", (0, 0, 1))
        pn = HANDJ["pn"] * m
        bone("upper_arm" + sd, S_L * m, E_L * m, "shoulder" + sd, pn)
        bone("forearm" + sd, E_L * m, W_L * m, "upper_arm" + sd, pn)
        bone("hand" + sd, W_L * m, (W_L + FD * 0.09) * m, "forearm" + sd, pn)
        for f, jts in HANDJ["fingers"].items():
            zd = pn if f != "thumb" else nrm(HANDJ["pn"] * 0.55 - HANDJ["ts"] * 0.75 + HANDJ["d"] * 0.35) * m
            for i in range(3):
                bone(f"{f}_{i + 1}{sd}", jts[i] * m, jts[i + 1] * m, ("hand" + sd) if i == 0 else f"{f}_{i}{sd}", zd)
        bone("thigh" + sd, LEGJ["hip"] * m, LEGJ["knee"] * m, "hips", front)
        bone("shin" + sd, LEGJ["knee"] * m, LEGJ["ankle"] * m, "thigh" + sd, front)
        bone("foot" + sd, LEGJ["ankle"] * m, (LEGJ["ankle"] + LEGJ["fwd"] * 0.18 - [0, 0, 0.03]) * m, "shin" + sd, (0, 0, 1))

    names = list(made.keys())
    bpy.ops.object.mode_set(mode="OBJECT")
    for ob in objs.values():
        ob.parent = ao
        md = ob.modifiers.new("skeleton", "ARMATURE")
        md.object = ao

    # Required mount & hold nodes (src/faces/body.ts contract!)
    hm = bpy.data.objects.new(B["headMount"]["node"], None)
    bpy.context.scene.collection.objects.link(hm)
    hm.parent = ao
    hm.parent_type = "BONE"
    hm.parent_bone = B["headMount"]["bone"]
    bpy.context.view_layer.update()
    hm.matrix_world = Matrix.Translation(Vector(EYE))

    holds = {}
    for sd in ("_L", "_R"):
        e = bpy.data.objects.new("donnie_hold" + sd, None)
        bpy.context.scene.collection.objects.link(e)
        e.parent = ao
        e.parent_type = "BONE"
        e.parent_bone = "hand" + sd
        bpy.context.view_layer.update()
        m = np.array([1.0 if sd == "_L" else -1.0, 1.0, 1.0])
        e.matrix_world = Matrix.Translation(Vector((W_L + HANDJ["d"] * 0.065 + HANDJ["pn"] * 0.025) * m))
        holds[sd] = e

    return ao, names, hm, holds


# ---------------------------------------------------------------- Cycles bench stills
def setup_render(size_override=None):
    S = B["stills"]
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = int(OPT.get("samples", S["samples"]))
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = size_override or S["sizePx"]
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.80, 0.80, 0.81, 1.0)
    w.node_tree.nodes["Background"].inputs[1].default_value = S["world"]
    sc.world = w

    def add_light(name, spec, target):
        L = bpy.data.lights.new(name, "AREA")
        L.energy, L.size = spec["watts"], spec["sizeM"]
        lo = bpy.data.objects.new(name, L)
        sc.collection.objects.link(lo)
        lo.location = spec["at"]
        aim(lo, target)

    add_light("key", S["key"], (0, 0, 0.95))
    add_light("fill", S["fill"], (0, 0, 0.95))
    add_light("rim", S["rim"], (0, 0, 1.0))


def aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def shot(path, at, target, ortho=None, fov=None, size=None):
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("c")
    co = bpy.data.objects.new("c", cam)
    sc.collection.objects.link(co)
    co.location = at
    aim(co, target)
    if ortho:
        cam.type = "ORTHO"
        cam.ortho_scale = ortho
    else:
        cam.sensor_fit = "HORIZONTAL"
        cam.angle = math.radians(fov)
    cam.clip_start, cam.clip_end = 0.05, 50.0
    sc.camera = co
    if size:
        sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(co)


def add_table_standin():
    """Plain table + chair stand-in for seated Cycles stills (NEVER exported)."""
    # Donnie sits at [0.857, 0] facing -X; table center is 0.857m in front (-Y in Donnie local space)
    table_y = -float(B["sources"]["seatPlaceRoom"][0])
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=96, radius=TABLE_R, depth=0.075,
        location=(0.0, table_y, TABLE_Z + float(B["sources"]["railRiseM"]) - 0.0375),
    )
    t = bpy.context.object
    t.name = "standin_table"
    m_t = bpy.data.materials.new("standin_table_mat")
    m_t.use_nodes = True
    m_t.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.12, 0.30, 0.16, 1.0)
    m_t.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.85
    t.data.materials.append(m_t)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.04, SEAT_Z * 0.5))
    s = bpy.context.object
    s.name = "standin_seat"
    s.scale = (0.44, 0.42, SEAT_Z)
    m_s = bpy.data.materials.new("standin_seat_mat")
    m_s.use_nodes = True
    m_s.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.28, 0.18, 0.11, 1.0)
    m_s.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.82
    s.data.materials.append(m_s)
    return [t, s]


# ---------------------------------------------------------------- Run build
build_trunk_clothes()
build_legs_and_shoes()
build_arms_and_hands()
build_neck()
OBJS = make_objects()

ARMO = None
MOUNT = None
STANDIN_HEAD = None

if POSE == "seated":
    ARMO, BONES, MOUNT, HOLDS = make_armature(OBJS)
    STANDIN_HEAD = build_standin_head_object(MOUNT)
    REC["bones"] = {"count": len(BONES), "names": BONES}
    REC["headMount"] = {"node": MOUNT.name, "bone": B["headMount"]["bone"], "at": [round(float(x), 4) for x in EYE]}
    if OPT.get("actions"):
        sys.path.insert(0, HERE)
        import actions
        actions.run(globals(), OPT["actions"])
else:
    # Standing mode (stills only): mount stand-in head at standing eye height
    hm_tmp = bpy.data.objects.new(B["headMount"]["node"], None)
    bpy.context.scene.collection.objects.link(hm_tmp)
    hm_tmp.location = Vector(EYE)
    STANDIN_HEAD = build_standin_head_object(hm_tmp)

# Record geometry stats
ALL_EXPORT_MESHES = dict(OBJS)
if STANDIN_HEAD is not None:
    ALL_EXPORT_MESHES["donnie_standin_head"] = STANDIN_HEAD

REC["parts"] = {}
for name, ob in ALL_EXPORT_MESHES.items():
    me = ob.data
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    co = np.array([v.co for v in me.vertices])
    REC["parts"][name] = {
        "material": me.materials[0].name if me.materials else "",
        "points": len(me.vertices),
        "triangles": tris,
        "min": [round(float(x), 4) for x in co.min(0)],
        "max": [round(float(x), 4) for x in co.max(0)],
    }

REC["totals"] = {
    "points": int(sum(p["points"] for p in REC["parts"].values())),
    "triangles": int(sum(p["triangles"] for p in REC["parts"].values())),
    "meshes": len(ALL_EXPORT_MESHES),
    "materialSlots": len(set(p["material"] for p in REC["parts"].values())),
}
REC["sizes"] = {
    "standingM": round(H, 4),
    "eyeZ": round(float(EYE[2]), 4),
    "trunkMoveSeatedM": round(DZ, 4),
}

os.makedirs(OUT, exist_ok=True)
tag = f"{POSE}.{LEVEL}"

# Export GLB (seated rigged body + stand-in head socket + STEP actions)
if OPT.get("export") and POSE == "seated":
    for o in bpy.data.objects:
        keep = (
            o in OBJS.values()
            or o is ARMO
            or o.parent is ARMO
            or o is STANDIN_HEAD
        )
        o.select_set(keep)
    glb_path = os.path.join(OUT, f"donnie-body.{LEVEL}.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        use_selection=True,
        export_apply=False,
        export_yup=True,
        export_skins=True,
        export_morph=False,
        export_extras=True,
        export_animations=False,
    )
    REC["export"] = {"file": glb_path, "bytes": os.path.getsize(glb_path)}
    if OPT.get("actions"):
        import actions
        actions.after_export(globals(), glb_path)

# Render Cycles stills
if OPT.get("stills"):
    setup_render()
    st_dir = os.path.join(OUT, "stills")
    os.makedirs(st_dir, exist_ok=True)
    if POSE == "standing":
        mid_z = H * 0.50
        ortho = B["stills"]["orthoM"]
        shot(f"{st_dir}/{tag}.front.png", (0.0, -6.0, mid_z), (0.0, 0.0, mid_z), ortho=ortho, size=(800, 1120))
        shot(f"{st_dir}/{tag}.side.png", (-6.0, 0.0, mid_z), (0.0, 0.0, mid_z), ortho=ortho, size=(800, 1120))
        shot(f"{st_dir}/{tag}.back.png", (0.0, 6.0, mid_z), (0.0, 0.0, mid_z), ortho=ortho, size=(800, 1120))
    else:
        add_table_standin()
        if OPT.get("actions"):
            import actions
            actions.pose_named(globals(), "home")
        # Seated 3/4 view matching V1/V2 angle (player sits to Donnie's left +X, in front -Y)
        shot(f"{st_dir}/{tag}.seat_v2.png", (0.85, -1.35, 1.24), (0.0, -0.18, 0.96), fov=36, size=(960, 720))
        shot(f"{st_dir}/{tag}.seat_front.png", (0.0, -1.95, 1.22), (0.0, -0.10, 0.96), fov=36, size=(960, 720))

        if OPT.get("action-sheet") and OPT.get("actions"):
            key_poses = [
                ("home", "Rest (Home)"),
                ("cards_up", "Look at Cards"),
                ("bet_push", "Push Bet / Chips"),
                ("knock_hit", "Check (Knock)"),
                ("fold_toss", "Fold Cards"),
                ("glass_sip", "Drink (Sip)"),
                ("laugh_back", "Laugh / React"),
                ("chain_touch", "Fidget (Chain)"),
            ]
            for pname, _label in key_poses:
                actions.pose_named(globals(), pname)
                shot(f"{st_dir}/action.{pname}.png", (0.72, -1.48, 1.25), (0.0, -0.20, 0.95), fov=38, size=(540, 440))

REC["seconds"] = round(time.time() - T0, 1)
json.dump(REC, open(os.path.join(OUT, f"record.{tag}.json"), "w"), indent=2)
print("RECORD", json.dumps({k: REC[k] for k in ("totals", "sizes", "seconds")}))

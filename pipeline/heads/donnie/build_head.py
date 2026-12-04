"""Builds Donnie's head from text: film and rough, binary glTF.

  .tools/blender/blender --background --python pipeline/heads/donnie/build_head.py -- --out <folder>

Route (see README.md beside this file):
  1. The ICT-FaceKit head gives the layout of points and the face shapes only.
  2. It is carried onto Donnie by one smooth warp of space fitted to BOTH sheets
     at once: his outline in left profile (P3) on the middle line, his outline
     from the front (F3) at the cheeks and jaw, and the heights of his features.
     Every shape is carried by the same warp, so lids, lips and jaw keep meeting.
  3. Hair, fringe, brows and mustache are clay pieces made here from the sheets'
     measures; brows and mustache are bound to the skin under them and ride it.
  4. Eyeballs are spheres of our own on their own nodes (the page turns them).

Frame: Blender, +X is his own left, he faces -Y, +Z is up, metres, origin midway
between the eyeball centres. Lengths in the tables below are millimetres.
"""
import json
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
import templates  # noqa: E402

CFG = json.load(open(os.path.join(ROOT, "config/showcase.json")))
TPL = json.load(open(os.path.join(HERE, "template.json")))
SPEECH = json.load(open(os.path.join(HERE, "speech_from_units.json")))
D = json.load(open(os.path.join(HERE, "donnie.json")))

S = D["scale"]                       # template (eyes 64 mm apart) to Donnie
R_EYE = D["eyeballRadiusMm"]
DSHIFT = D["profileShiftMm"]


def srgb(c):
    return tuple(((v / 255.0) / 12.92 if v / 255.0 <= 0.04045 else ((v / 255.0 + 0.055) / 1.055) ** 2.4) for v in c)


COL = {k: srgb(v) for k, v in D["colours"].items()}


# ---------------------------------------------------------------- small maths
def pchip(xs, ys):
    """monotone cubic through (xs, ys), xs rising; slope 1 past both ends."""
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    h = np.diff(xs)
    d = np.diff(ys) / h
    m = np.zeros(len(xs))
    m[0], m[-1] = 1.0, 1.0
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])

    def f(x):
        x = np.asarray(x, float)
        i = np.clip(np.searchsorted(xs, x) - 1, 0, len(xs) - 2)
        t = (x - xs[i]) / h[i]
        t2, t3 = t * t, t * t * t
        y = (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1]
        y = np.where(x < xs[0], ys[0] + (x - xs[0]), y)
        y = np.where(x > xs[-1], ys[-1] + (x - xs[-1]), y)
        return y
    return f


def smooth01(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


class Rbf:
    """displacement field through control points; kernel r, with a straight part."""

    def __init__(self, src, dst, ridge=1e-3):
        self.c = np.asarray(src, float)
        n = len(self.c)
        K = np.linalg.norm(self.c[:, None] - self.c[None], axis=2) + ridge * np.eye(n)
        Pm = np.hstack([np.ones((n, 1)), self.c])
        A = np.zeros((n + 4, n + 4))
        A[:n, :n], A[:n, n:], A[n:, :n] = K, Pm, Pm.T
        b = np.zeros((n + 4, 3))
        b[:n] = np.asarray(dst, float) - self.c
        self.w = np.linalg.solve(A, b)

    def __call__(self, p):
        p = np.asarray(p, float)
        out = np.empty_like(p)
        for a in range(0, len(p), 4000):
            q = p[a:a + 4000]
            K = np.linalg.norm(q[:, None] - self.c[None], axis=2)
            out[a:a + 4000] = q + K @ self.w[:-4] + self.w[-4] + q @ self.w[-3:]
        return out


# ------------------------------------------------------------ template + warp
def load_template():
    names = list(CFG["faces"]["shapes"]["arkit"])
    T = templates.load("ict_facekit", os.path.join(ROOT, ".tools/templates"), names, TPL)
    return T


def make_warp(T):
    """returns warp(points in template metres) -> Donnie millimetres, and what was fitted."""
    V = T["verts"] * 1000.0 * S          # mm, scaled
    part = T["part"]
    skin = np.where(part == "skin")[0]
    zmap = pchip([a[0] for a in D["heights"]], [a[1] for a in D["heights"]])
    eh = D["ears"]
    emap = pchip([a[0] for a in eh["heights"]], [a[1] for a in eh["heights"]])
    prof = D["profile"]
    pz = np.array([p[0] for p in prof][::-1])
    pd = np.array([p[1] for p in prof][::-1])

    def p0(P):
        """P: mm scaled template. Depth squeeze behind the eyes, heights of the features in front."""
        P = np.array(P, float)
        y = P[:, 1]
        P[:, 1] = np.where(y > 0, y * (1 - D["backSqueeze"] * smooth01(y / 90.0)), y)
        fade = 1 - smooth01((y - 45.0) / 60.0)          # heights are the face's; the ears and the back keep theirs
        back = smooth01((y - eh["fromDepthMm"]) / (eh["fullDepthMm"] - eh["fromDepthMm"])) * smooth01((np.abs(P[:, 0]) - eh["outsideMm"]) / 12.0)
        P[:, 2] = P[:, 2] + fade * (zmap(P[:, 2]) - P[:, 2]) + back * (emap(P[:, 2]) - P[:, 2])
        return P

    # the outline from the front: how wide the template is at each height (ears left out), and how wide F3 is
    wd = D["widen"]
    cz_ = [c[0] for c in wd["outlineDepth"]][::-1]; cy_ = [c[1] for c in wd["outlineDepth"]][::-1]
    P0 = p0(V)
    lv = np.array(sorted(w[0] for w in D["widths"]))
    tgt = np.interp(lv, [w[0] for w in D["widths"]][::-1], [w[1] for w in D["widths"]][::-1])
    have = []
    for z in lv:
        cut = float(np.interp(z, cz_, cy_))
        band = skin[(np.abs(P0[skin, 2] - z) < 4.0) & (P0[skin, 1] < cut)]
        have.append(np.abs(P0[band, 0]).max())
    have = np.array(have)
    lv2 = np.r_[wd["neckLevelMm"], lv, wd["crownLevelMm"]]
    have2 = np.r_[have[0], have, have[-1]]
    gain2 = np.r_[0.0, tgt - have, 0.0]
    w_have = pchip(lv2, have2); w_gain = pchip(lv2, gain2)

    def p1(P):
        P = p0(P)
        z = np.clip(P[:, 2], lv2[0], lv2[-1])
        wt, gain = w_have(z), w_gain(z)
        x0 = np.minimum(wd["innerMm"], wd["innerShare"] * wt)
        s_ = np.clip(smooth01((np.abs(P[:, 0]) - x0) / np.maximum(wt - x0, 1.0)), 0, 1)
        fade = 1 - smooth01((P[:, 1] - wd["fullToMm"]) / (wd["noneFromMm"] - wd["fullToMm"]))
        P[:, 0] = P[:, 0] + np.sign(P[:, 0]) * gain * s_ * fade
        # the ears stand out less than the template's
        ax_ = np.abs(P[:, 0])
        out_ = np.maximum(ax_ - wd["earFromMm"], 0.0)
        P[:, 0] = np.sign(P[:, 0]) * (ax_ - out_ * (1 - wd["earKeep"]))
        return P

    P1 = p1(V)
    src, dst, kind = [], [], []
    # (a) the middle line takes the profile of P3
    mid = skin[(np.abs(V[skin, 0]) < 0.4) & (P1[skin, 1] < 30) & (P1[skin, 2] > pz[0]) & (P1[skin, 2] < pz[-1])]
    front = np.array([P1[i, 1] - P1[mid[np.abs(P1[mid, 2] - P1[i, 2]) < 2.5], 1].min() < 1.5 for i in mid])
    mid = mid[front]
    for i in mid:
        t = P1[i].copy()
        t[1] = np.interp(t[2], pz, pd) - R_EYE + DSHIFT
        src.append(P1[i]); dst.append(t); kind.append("profile")
    # (b) the outline from the front takes F3's at the cheeks and jaw
    wz = np.array([w[0] for w in D["widths"]][::-1])
    ww = np.array([w[1] for w in D["widths"]][::-1])
    face = skin[P1[skin, 1] < D["widthsFrontOfMm"]]
    for z in D["widthLevels"]:
        band = face[np.abs(P1[face, 2] - z) < 3.5]
        if len(band) == 0:
            continue
        for sgn in (1, -1):
            i = band[np.argmax(sgn * P1[band, 0])]
            t = P1[i].copy()
            t[0] = sgn * float(np.interp(z, wz, ww))
            src.append(P1[i]); dst.append(t); kind.append("width")
    # (c) named points
    lm = D["landmarkX"]
    for k, x in lm.items():
        i = TPL["landmarks68"][int(k)]
        t = P1[i].copy(); t[0] = x
        src.append(P1[i]); dst.append(t); kind.append("named")
    # (d) pins: the eyes' surroundings (the lids must keep fitting a sphere) and the back
    for k in range(36, 48):
        i = TPL["landmarks68"][k]
        src.append(P1[i]); dst.append(P1[i]); kind.append("eye")
    rng = np.random.default_rng(7)
    eye_near = skin[(np.linalg.norm(P1[skin] - np.array([32 * S, 0, 0]), axis=1) < 1.25 * R_EYE) |
                    (np.linalg.norm(P1[skin] - np.array([-32 * S, 0, 0]), axis=1) < 1.25 * R_EYE)]
    for i in rng.choice(eye_near, size=min(60, len(eye_near)), replace=False):
        src.append(P1[i]); dst.append(P1[i]); kind.append("eye")
    back = skin[P1[skin, 1] > 75]
    for i in rng.choice(back, size=220, replace=False):
        src.append(P1[i]); dst.append(P1[i]); kind.append("back")
    src, dst = np.array(src), np.array(dst)
    # drop doubles (the solve needs distinct points)
    _, keep = np.unique(np.round(src, 2), axis=0, return_index=True)
    keep = np.sort(keep)
    rbf = Rbf(src[keep], dst[keep], ridge=D["rbfRidge"])

    def warp(Pm):
        return rbf(p1(np.asarray(Pm) * 1000.0 * S))
    fitted = {k: int(sum(1 for i in keep if kind[i] == k)) for k in sorted(set(kind))}
    fitted["templateHalfWidths"] = {str(int(z)): round(float(h), 1) for z, h in zip(lv, have)}
    return warp, fitted


def build_core(T):
    """skin, mouth and teeth carried onto Donnie; the 67 shapes; lids kept off the eyeballs."""
    warp, fitted = make_warp(T)
    V = T["verts"]
    part = T["part"].copy()
    keep = np.where((part != "eye_L") & (part != "eye_R"))[0]
    remap = -np.ones(len(V), int); remap[keep] = np.arange(len(keep))
    P = warp(V[keep])
    part_k = part[keep]
    polys = [tuple(int(remap[i]) for i in p) for p in T["polys"] if all(remap[i] >= 0 for i in p)]
    # the tongue: the piece of "gums" in the template's tongue box
    b = SPEECH["tongue"]["box"]
    Vk = V[keep]
    tongue = (part_k == "gums") & (np.abs(Vk[:, 0]) < b["xHalf"]) & (Vk[:, 1] > b["yFront"]) & (Vk[:, 1] < b["yBack"]) & (Vk[:, 2] > b["zLow"]) & (Vk[:, 2] < b["zTop"])
    part_k[tongue] = "tongue"
    eyeC = np.array([[32 * S, 0, 0], [-32 * S, 0, 0]])

    def off_eyes(Q, idx, rest=None):
        """skin kept off the eyeballs. With `rest` given (a shape's end place), the end is set far enough out
        that the straight line from rest to it, which is how a shape travels, never dips into the ball."""
        need = R_EYE + D["lidClearMm"]
        for c in eyeC:
            v = Q[idx] - c
            r = np.linalg.norm(v, axis=1)
            want = np.full(len(idx), need)
            if rest is not None:
                v0 = rest[idx] - c
                r0 = np.linalg.norm(v0, axis=1)
                near = (r < 1.6 * R_EYE) & (r0 < 1.6 * R_EYE)
                cosh = np.sqrt(np.clip((1 + (v * v0).sum(1) / np.maximum(r * r0, 1e-9)) / 2, 0.25, 1.0))      # cos of half the angle swept
                want = np.where(near, np.maximum(need, 2 * (need + 0.05) / cosh - r0), need)
                inside = near & (r < want)
            else:
                inside = r < want
            if inside.any():
                Q[idx[inside]] = c + v[inside] / r[inside, None] * want[inside, None]
        return Q
    skin_i = np.where(part_k == "skin")[0]
    P = off_eyes(P, skin_i)
    # under the jaw the template's neck is drawn in to sit inside the body's own neck
    nk = D["neck"]
    t = smooth01((nk["fromMm"] - P[skin_i, 2]) / (nk["fromMm"] - nk["fullMm"]))
    ax = np.array(nk["axis"], float)
    v = P[skin_i, :2] - ax
    r = np.linalg.norm(v, axis=1)
    kk = np.where(r > nk["radiusMm"], nk["radiusMm"] / np.maximum(r, 1e-6), 1.0)
    P[skin_i, :2] = ax + v * (1 + t * (kk - 1))[:, None]
    # how well the two views were met (MEASURED on the built skin)
    fit = {}
    mid = skin_i[np.abs(P[skin_i, 0]) < 0.6]
    errs = []
    for z, d in D["profile"]:
        bb = mid[(np.abs(P[mid, 2] - z) < 3.0) & (P[mid, 1] < 40)]
        if len(bb):
            errs.append((z, float(P[bb, 1].min() - (d - R_EYE + DSHIFT))))
    fit["profileWorstMm"] = max(errs, key=lambda e: abs(e[1])) if errs else None
    fit["profileMeanAbsMm"] = round(float(np.mean([abs(e[1]) for e in errs])), 2)
    fit["profileErrByHeightMm"] = {str(int(z)): round(e, 1) for z, e in errs}
    wd = D["widen"]
    werr = {}
    for z, w in D["widths"]:
        cut = float(np.interp(z, [c[0] for c in wd["outlineDepth"]][::-1], [c[1] for c in wd["outlineDepth"]][::-1]))
        bb = skin_i[(np.abs(P[skin_i, 2] - z) < 4.0) & (P[skin_i, 1] < cut)]
        werr[str(int(z))] = round(float(np.abs(P[bb, 0]).max() - w), 1)
    fit["halfWidthErrByHeightMm"] = werr
    fitted["fit"] = fit
    shapes = {}
    for name, d in T["shapes"].items():
        dk = d[keep]
        mv = np.where(np.linalg.norm(dk, axis=1) > 0)[0]
        out = np.zeros_like(P)
        if len(mv):
            Q = P.copy()
            Q[mv] = warp(Vk[mv] + dk[mv])
            if name in D["lids"]["closeHarder"]:
                # the upper lid comes a little further down than the template's, so no slit is left
                down = (Q[mv, 2] - P[mv, 2]) < -D["lids"]["upperMovesOverMm"]
                Q[mv[down]] = P[mv[down]] + (Q[mv[down]] - P[mv[down]]) * D["lids"]["closeHarder"][name]
            sk = mv[part_k[mv] == "skin"]
            Q = off_eyes(Q, sk, rest=P)
            out[mv] = Q[mv] - P[mv]
        shapes[name] = out
    # tongue moves of our own (the template has none): out, tip up, back up
    ti = np.where(tongue)[0]
    tb = SPEECH["tongue"]
    front = smooth01((b["yFront"] + 0.03 - Vk[ti, 1]) / 0.03)       # 1 at the tip, 0 well back
    own = {}
    for nm, mv, wt in (("tongueOut", tb["outM"], 0.35 + 0.65 * front), ("tongueTip", tb["tipLiftM"], front), ("tongueBack", tb["backLiftM"], 1 - front)):
        o = np.zeros_like(P)
        o[ti] = np.array(mv)[None] * 1000.0 * S * wt[:, None]
        own[nm] = o
    shapes["tongueOut"] = own["tongueOut"]
    for name, mix in SPEECH["mixes"].items():
        o = np.zeros_like(P)
        for k, w in mix.items():
            o += w * (own[k] if k in own and k != "tongueOut" else shapes[k])
        shapes[name] = o
    names = templates.shape_names(CFG, "Donnie")
    shapes = {n: shapes[n] for n in names}
    return dict(P=P, polys=polys, part=part_k, shapes=shapes, eyeC=eyeC, fitted=fitted, names=names)


# -------------------------------------------------------------------- colours
def skin_colours(core):
    P, part = core["P"], core["part"]
    C = np.zeros((len(P), 3))
    for k, name in (("skin", "skin"), ("mouth_interior", "mouth"), ("gums", "gums"), ("tongue", "tongue"), ("teeth_upper", "teeth"), ("teeth_lower", "teeth")):
        C[part == k] = COL[name]
    sk = np.where(part == "skin")[0]
    for lobe in D["paint"]:
        c = np.array(lobe["at"]); r = np.array(lobe["radius"])
        for sgn in ((1, -1) if lobe.get("both") else (1,)):
            cc = c * np.array([sgn, 1, 1])
            w = np.exp(-0.5 * (((P[sk] - cc) / r) ** 2).sum(1)) * lobe["strength"]
            C[sk] = C[sk] * (1 - w[:, None]) + np.array(COL[lobe["colour"]])[None] * w[:, None]
    return C


# ------------------------------------------------------- clay pieces on the skin
def tris_of(polys):
    out = []
    for p in polys:
        for k in range(1, len(p) - 1):
            out.append((p[0], p[k], p[k + 1]))
    return out


class Skin:
    """the skin at rest, for laying pieces on it and binding them to it."""

    def __init__(self, core):
        self.P = core["P"]
        sk = core["part"] == "skin"
        self.tris = np.array([t for t in tris_of(core["polys"]) if sk[t[0]] and sk[t[1]] and sk[t[2]]])
        self.bvh = BVHTree.FromPolygons([Vector(p) for p in self.P], [tuple(int(i) for i in t) for t in self.tris])
        # the skin that stays with the upper lip when the jaw drops: what a mustache is stuck to
        mv = np.linalg.norm(core["shapes"]["jawOpen"], axis=1)
        self.still = np.where(mv[self.tris].max(1) < D["stillUnderMm"])[0]
        self.bvh_still = BVHTree.FromPolygons([Vector(p) for p in self.P], [tuple(int(i) for i in self.tris[k]) for k in self.still])

    def nearest_still(self, p):
        hit, n, fi, dist = self.bvh_still.find_nearest(Vector(p))
        return np.array(hit), np.array(n), int(self.still[fi]), dist

    def from_front(self, x, z):
        hit, n, fi, _ = self.bvh.ray_cast(Vector((x, -400.0, z)), Vector((0, 1, 0)))
        return (np.array(hit), np.array(n), fi) if hit is not None else (None, None, None)

    def nearest(self, p):
        hit, n, fi, dist = self.bvh.find_nearest(Vector(p))
        return np.array(hit), np.array(n), fi, dist

    def bind(self, hit, fi):
        a, b, c = (self.P[i] for i in self.tris[fi])
        v0, v1, v2 = b - a, c - a, hit - a
        d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
        den = d00 * d11 - d01 * d01
        v = (d11 * d20 - d01 * d21) / den
        w = (d00 * d21 - d01 * d20) / den
        return self.tris[fi], np.array([1 - v - w, v, w])


def lay_piece(skin, spec, nu, nv):
    """A clay strip laid on the skin along a centre line drawn on the front view.
    returns verts (mm), faces, binds [(tri, weights)] per vert, colour name."""
    line = np.array(spec["line"], float)            # (x, z)
    half = np.array(spec["half"], float)
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
    us = np.linspace(0, seg[-1], nu)
    cx, cz = np.interp(us, seg, line[:, 0]), np.interp(us, seg, line[:, 1])
    hh = np.interp(us, seg, half)
    tx, tz = np.gradient(cx), np.gradient(cz)
    tl = np.hypot(tx, tz); nx, nz = -tz / tl, tx / tl
    verts, binds = [], []
    vs = np.linspace(-1, 1, nv)
    end = spec.get("endRound", 0.12)
    for i in range(nu):
        e = min(1.0, min(us[i], seg[-1] - us[i]) / (end * seg[-1] + 1e-9))
        for j in range(nv):
            v = vs[j]
            x, z = cx[i] + v * hh[i] * nx[i], cz[i] + v * hh[i] * nz[i]
            hit, n, fi = skin.from_front(x, z)
            if hit is None:
                hit, n, fi, _ = skin.nearest((x, -60.0, z))
            edge = (1 - v ** 4) ** 0.5 * (1 - (1 - e) ** 3)
            groove = 1 + spec["groove"] * math.cos(math.pi * spec["strands"] * (v + 0.13 * math.sin(i * 0.9)))
            t = spec["thick"] * edge * groove
            if j in (0, nv - 1) or i in (0, nu - 1):
                t = -spec.get("tuck", 0.8)
            dirn = spec["lean"] * n + (1 - spec["lean"]) * np.array([0, -1.0, 0])
            dirn /= np.linalg.norm(dirn)
            verts.append(hit + dirn * t)
            if spec.get("stuckToStill"):
                hit, _, fi, _ = skin.nearest_still(hit)
            binds.append(skin.bind(hit, fi))
    faces = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv - 1)]
    verts = np.array(verts)
    return verts, outward(verts, faces, np.array([0, -1.0, 0])), binds


def ride_line(skin, spec, V):
    """A piece that must not stretch (the mustache) is not stuck point by point: it follows a short row of
    places on the upper lip under its own middle line, each of its points taking a smooth mix of the places
    beside it. Its ends, hanging past the corners of the mouth, go with the last places of the row."""
    rl = spec["rideLine"]
    line = np.array(spec["line"], float)
    xs = np.linspace(-rl["halfSpanMm"], rl["halfSpanMm"], rl["places"])
    zs = np.interp(xs, line[:, 0], line[:, 1]) + rl.get("liftMm", 0.0)
    anchors = []
    for x, z in zip(xs, zs):
        hit, n, fi = skin.from_front(x, z)
        anchors.append(skin.bind(hit, fi))
    W = np.exp(-0.5 * ((V[:, 0][:, None] - xs[None, :]) / rl["sigmaMm"]) ** 2)
    W /= W.sum(1, keepdims=True)
    return anchors, W


def piece_shapes(binds, core, floor=0.02, ride=None):
    out = {}
    tri = np.array([b[0] for b in binds]); w = np.array([b[1] for b in binds])
    if ride is not None:
        atri = np.array([b[0] for b in ride[0]]); aw = np.array([b[1] for b in ride[0]])
    for name, d in core["shapes"].items():
        if ride is not None:
            o = ride[1] @ (d[atri] * aw[:, :, None]).sum(1)
        else:
            o = (d[tri] * w[:, :, None]).sum(1)
        o[np.linalg.norm(o, axis=1) < floor] = 0
        if np.abs(o).max() > 0:
            out[name] = o
    return out


# ------------------------------------------------------------------------ hair
def build_hair(nth, nz, skin):
    H = np.array(D["hair"]["slices"], float)          # z, halfwidth, front depth, back depth
    H = H[np.argsort(H[:, 0])]
    zs = np.linspace(H[-1, 0], H[0, 0], nz)
    # put more rows where the front depth jumps (the under side of the roll)
    a = np.interp(zs, H[:, 0], H[:, 1]); f = np.interp(zs, H[:, 0], H[:, 2]); b = np.interp(zs, H[:, 0], H[:, 3])
    f = f - R_EYE + DSHIFT; b = b - R_EYE + DSHIFT     # depth from the cornea -> y
    th = np.linspace(0, 2 * math.pi, nth, endpoint=False)
    verts = []
    for k in range(nz):
        n = D["hair"]["squareTop"] if zs[k] > -60 else D["hair"]["squareMullet"]
        cy = (f[k] + b[k]) / 2
        c, s = np.cos(th), np.sin(th)
        x = a[k] * np.sign(c) * np.abs(c) ** (2 / n)
        ry = np.where(s > 0, b[k] - cy, cy - f[k])
        y = cy + ry * np.sign(s) * np.abs(s) ** (2 / n)
        for i in range(nth):
            verts.append((x[i], y[i], zs[k]))
    top = len(verts); verts.append((0.0, (f[0] + b[0]) / 2, zs[0] + 2.0))
    bot = len(verts); verts.append((0.0, (f[-1] + b[-1]) / 2, zs[-1] + 6.0))
    faces = []
    for k in range(nz - 1):
        for i in range(nth):
            j = (i + 1) % nth
            faces.append((k * nth + i, k * nth + j, (k + 1) * nth + j, (k + 1) * nth + i))
    for i in range(nth):
        j = (i + 1) % nth
        faces.append((top, j, i))
        faces.append((bot, (nz - 1) * nth + i, (nz - 1) * nth + j))
    V = np.array(verts)
    # locks: clay strands. Over the top and down the back they run front to back
    # (stripes in x); on the sides they sweep back around the ear then hang.
    me = bpy.data.meshes.new("tmp"); me.from_pydata([tuple(v) for v in V], [], faces); me.update()
    N = np.array([v.normal[:] for v in me.vertices])
    cen = V.mean(0)
    flip = ((V - cen) * N).sum(1).mean() < 0
    if flip:
        N = -N; faces = [f[::-1] for f in faces]
    bpy.data.meshes.remove(me)
    hp = D["hair"]
    lam, amp = hp["lockMm"], hp["lockDeepMm"]
    yy = V[:, 1] + R_EYE - DSHIFT
    ear = hp["sweepCentre"]
    rho = np.where(V[:, 2] > ear[1], np.hypot(yy - ear[0], V[:, 2] - ear[1]), np.abs(yy - ear[0]))
    wob = 0.35 * np.sin(V[:, 2] / 31.0) + 0.3 * np.sin(yy / 23.0)
    wside = np.clip(N[:, 0] ** 2 * 1.6, 0, 1)
    g = (1 - wside) * np.cos(2 * math.pi * V[:, 0] / lam + wob) + wside * np.cos(2 * math.pi * rho / lam + wob)
    lump = 1.2 * np.sin(V[:, 0] / 37.0 + 1.3) * np.sin(V[:, 2] / 29.0) * np.cos(yy / 41.0)
    V = V + N * (amp * g + lump)[:, None]
    # drop what lies well inside the head: it is never seen and costs points
    inside = np.zeros(len(V), bool)
    for i, p in enumerate(V):
        hit, n, fi, dist = skin.nearest(p)
        inside[i] = ((p - hit) @ n) < -hp["dropInsideMm"]
    keepf = [fc for fc in faces if not all(inside[list(fc)])]
    used = np.unique(np.array([i for fc in keepf for i in fc]))
    remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
    return V[used], [tuple(int(remap[i]) for i in fc) for fc in keepf]


def build_fringe(skin, nu, nv):
    fr = D["hair"]["fringe"]
    V, F = [], []
    for tip, root in zip(fr["tips"], fr["roots"]):
        base = len(V)
        t = np.array(tip, float); r = np.array(root, float)
        ax = t - r; L = np.linalg.norm(ax); ax /= L; nrm = np.array([-ax[1], ax[0]])
        for i in range(nu):
            u = i / (nu - 1)
            w = fr["rootHalf"] * (1 - u) ** 0.8 + 0.6
            for j in range(nv):
                v = -1 + 2 * j / (nv - 1)
                q = r + ax * L * u + nrm * v * w
                hit, n, fi = skin.from_front(q[0], q[1])
                if hit is None:
                    hit, n, fi, _ = skin.nearest((q[0], -60.0, q[1]))
                h = fr["thick"] * (1 - abs(v) ** 2.5) * (0.35 + 0.65 * (1 - u) ** 0.5) + fr["lift"] * (1 - u)
                if j in (0, nv - 1):
                    h = -0.6
                V.append(hit + np.array([0, -1.0, 0]) * h)
        for i in range(nu - 1):
            for j in range(nv - 1):
                F.append((base + i * nv + j, base + i * nv + j + 1, base + (i + 1) * nv + j + 1, base + (i + 1) * nv + j))
    V = np.array(V)
    return V, outward(V, F, np.array([0, -1.0, 0]))


def build_eye(nseg, rings):
    """sphere of radius R_EYE about its own origin, iris toward -Y; colours by angle from the front."""
    V, C, F = [], [], []
    e = D["eye"]
    V.append((0, -R_EYE, 0)); C.append(COL["pupil"])
    for deg in rings:
        a = math.radians(deg)
        for i in range(nseg):
            t = 2 * math.pi * i / nseg
            V.append((R_EYE * math.sin(a) * math.cos(t), -R_EYE * math.cos(a), R_EYE * math.sin(a) * math.sin(t)))
            C.append(COL["pupil"] if deg < e["pupilDeg"] else COL["iris"] if deg < e["irisDeg"] else COL["irisRim"] if deg < e["irisDeg"] + e["rimDeg"] else COL["eye"])
    V.append((0, R_EYE, 0)); C.append(COL["eye"])
    last = len(V) - 1
    nr = len(rings)
    for i in range(nseg):
        j = (i + 1) % nseg
        F.append((0, 1 + i, 1 + j))
        F.append((last, 1 + (nr - 1) * nseg + j, 1 + (nr - 1) * nseg + i))
    for k in range(nr - 1):
        for i in range(nseg):
            j = (i + 1) % nseg
            a, b = 1 + k * nseg, 1 + (k + 1) * nseg
            F.append((a + i, b + i, b + j, a + j))
    return np.array(V), outward(np.array(V), F, None), np.array(C)


def outward(V, F, direction):
    """faces turned so their normals point away from the middle of the piece (or along `direction`)."""
    cen = V.mean(0)
    tot = 0.0
    for f in F:
        a, b, c = V[f[0]], V[f[1]], V[f[2]]
        n = np.cross(b - a, c - a)
        tot += float(n @ (direction if direction is not None else (a + b + c) / 3 - cen))
    return [tuple(f[::-1]) for f in F] if tot < 0 else [tuple(f) for f in F]


# --------------------------------------------------------------------- Blender
def material(name, rough, sheen=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "Col"
    nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = rough
    if coat:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.08
    return m


def make_object(name, V, faces, colours, mat, shapes=None, parent=None, origin=None):
    me = bpy.data.meshes.new(name)
    Vm = np.asarray(V, float) / 1000.0
    if origin is not None:
        Vm = Vm - np.asarray(origin) / 1000.0
    me.from_pydata([tuple(v) for v in Vm], [], [tuple(f) for f in faces])
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    c4 = np.ones((len(Vm), 4)); c4[:, :3] = colours
    ca.data.foreach_set("color", c4.ravel())
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if origin is not None:
        ob.location = tuple(np.asarray(origin) / 1000.0)
    if parent is not None:
        ob.parent = parent
    if shapes:
        ob.shape_key_add(name="Basis")
        for n, d in shapes.items():
            kb = ob.shape_key_add(name=n)
            kb.data.foreach_set("co", (Vm + d / 1000.0).ravel())
            kb.value = 0.0
    return ob


def decimate(ob, ratio):
    if ratio >= 0.999:
        return
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.decimate(ratio=ratio)
    bpy.ops.object.mode_set(mode="OBJECT")


def stretch_of(P, tris, shapes, over, under):
    """worst and share of triangles stretched or squeezed, per shape at value 1."""
    a, b, c = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]

    def frames(a, b, c):
        e1, e2 = b - a, c - a
        l1 = np.linalg.norm(e1, axis=1)
        x2 = (e1 * e2).sum(1) / np.maximum(l1, 1e-9)
        y2 = np.sqrt(np.maximum((e2 * e2).sum(1) - x2 * x2, 1e-12))
        return l1, x2, y2
    l1, x2, y2 = frames(a, b, c)
    ok = (l1 * y2 > 0.02)          # slivers under a hundredth of a square millimetre say nothing
    out = {}
    for name, d in shapes.items():
        if np.abs(d).max() == 0:
            out[name] = dict(worstStretch=1.0, worstSqueeze=1.0, stretch99=1.0, squeeze01=1.0, stretchedShare=0.0, squeezedShare=0.0)
            continue
        m1, mx2, my2 = frames(a + d[tris[:, 0]], b + d[tris[:, 1]], c + d[tris[:, 2]])
        # deformation gradient of each triangle in its own plane
        f11 = m1 / np.maximum(l1, 1e-9)
        f12 = (mx2 - f11 * x2) / np.maximum(y2, 1e-9)
        f22 = my2 / np.maximum(y2, 1e-9)
        tr = f11 * f11 + f12 * f12 + f22 * f22
        det = f11 * f22
        disc = np.sqrt(np.maximum(tr * tr / 4 - det * det, 0))
        s1 = np.sqrt(tr / 2 + disc); s2 = np.sqrt(np.maximum(tr / 2 - disc, 0))
        s1, s2 = s1[ok], s2[ok]
        out[name] = dict(worstStretch=round(float(s1.max()), 3), worstSqueeze=round(float(s2.min()), 3),
                         stretch99=round(float(np.percentile(s1, 99)), 3), squeeze01=round(float(np.percentile(s2, 1)), 3),
                         stretchedShare=round(float((s1 > over).mean()), 4), squeezedShare=round(float((s2 < under).mean()), 4))
    return out


def build(tier, out_dir, core, record):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tp = D["tiers"][tier]
    P, part, polys = core["P"], core["part"], core["polys"]
    C = skin_colours(core)
    skin = Skin(core)
    mats = dict(face=material("donnie_clay_face", 0.78), hair=material("donnie_clay_hair", 0.72), mouth=material("donnie_clay_mouth", 0.6),
                teeth=material("donnie_clay_teeth", 0.45), eye=material("donnie_clay_eye", 0.12, coat=1.0))
    root = bpy.data.objects.new("donnie_head", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = tuple(np.array(D["mountOffsetMm"]) / 1000.0)

    def sub(parts):
        sel = np.isin(part, parts)
        idx = np.where(sel)[0]
        remap = -np.ones(len(P), int); remap[idx] = np.arange(len(idx))
        f = [tuple(int(remap[i]) for i in p) for p in polys if all(sel[i] for i in p)]
        sh = {n: d[idx] for n, d in core["shapes"].items()}
        return idx, f, sh
    made = {}
    # the head: skin and the mouth's dark inside in one mesh; it carries all 67 names
    idx, f, sh = sub(["skin", "mouth_interior"])
    head = make_object("head", P[idx], f, C[idx], mats["face"], sh, root)
    head["eyeTurnDegrees"] = TPL["eyeTurnDegrees"]
    head["blinkShutAt"] = {"left": 1.0, "right": 1.0}
    decimate(head, tp["skinRatio"])
    made["head"] = head
    for nm, parts, mat, ratio in (("teeth_upper", ["teeth_upper"], "teeth", tp["teethRatio"]), ("teeth_lower", ["teeth_lower"], "teeth", tp["teethRatio"]),
                                  ("gums", ["gums", "tongue"], "mouth", tp["gumsRatio"])):
        idx, f, sh = sub(parts)
        sh = {n: d for n, d in sh.items() if np.abs(d).max() > 0.02}
        ob = make_object(nm, P[idx], f, C[idx], mats[mat], sh, root)
        decimate(ob, ratio)
        made[nm] = ob
    # brows and mustache ride the skin
    pieces = {}
    for nm, spec in D["pieces"].items():
        nu, nv = tp["pieceGrid"][nm]
        V, F, binds = lay_piece(skin, spec, nu, nv)
        sh = piece_shapes(binds, core, ride=ride_line(skin, spec, V) if "rideLine" in spec else None)
        pieces[nm] = dict(V=V, F=F, shapes=sh, binds=binds)
        made[nm] = make_object(nm, V, F, np.tile(COL["hair"], (len(V), 1)), mats["hair"], sh, root)
    hv, hf = build_hair(tp["hairGrid"][0], tp["hairGrid"][1], skin)
    made["hair"] = make_object("hair", hv, hf, np.tile(COL["hair"], (len(hv), 1)), mats["hair"], None, root)
    fv, ff = build_fringe(skin, tp["fringeGrid"][0], tp["fringeGrid"][1])
    made["fringe"] = make_object("fringe", fv, ff, np.tile(COL["hair"], (len(fv), 1)), mats["hair"], None, root)
    ev, ef, ec = build_eye(tp["eyeSegments"], D["eye"]["ringsDeg"][tier])
    for nm, c in (("eyeball_L", core["eyeC"][0]), ("eyeball_R", core["eyeC"][1])):
        made[nm] = make_object(nm, ev + c, ef, ec, mats["eye"], None, root, origin=c)
    path = os.path.join(out_dir, f"donnie-head.{tier}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=False, export_morph=True,
                              export_morph_normal=False, export_morph_tangent=False, export_try_sparse_sk=True, export_try_omit_sparse_sk=False,
                              export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_extras=True, export_animations=False,
                              export_texcoords=False, export_normals=True)
    record[tier] = dict(file=path, bytes=os.path.getsize(path), blenderPoints={k: len(o.data.vertices) for k, o in made.items()})
    return skin, pieces


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out_dir = argv[argv.index("--out") + 1] if "--out" in argv else os.path.join(ROOT, "out/work/donnie_head")
    os.makedirs(out_dir, exist_ok=True)
    T = load_template()
    core = build_core(T)
    record = dict(fitted=core["fitted"], names=len(core["names"]))
    for tier in ("film", "rough"):
        skin, pieces = build(tier, out_dir, core, record)
        if tier == "film":
            st = D["stretch"]
            record["stretch"] = stretch_of(core["P"], skin.tris, core["shapes"], st["stretchedOver"], st["squeezedUnder"])
            m = pieces["mustache"]
            mt = np.array(tris_of(m["F"]))
            full = {n: m["shapes"].get(n, np.zeros_like(m["V"])) for n in core["names"]}
            record["mustacheStretch"] = stretch_of(m["V"], mt, full, st["stretchedOver"], st["squeezedUnder"])
            np.savez_compressed(os.path.join(out_dir, "core.npz"), P=core["P"], part=core["part"].astype(str), tris=skin.tris,
                                names=np.array(core["names"]), shapes=np.stack([core["shapes"][n] for n in core["names"]]).astype(np.float32),
                                eyeC=core["eyeC"], mustV=m["V"], mustTri=np.array([b[0] for b in m["binds"]]), mustW=np.array([b[1] for b in m["binds"]]),
                                polys=np.array([p + (-1,) * (4 - len(p)) for p in core["polys"]]))
    json.dump(record, open(os.path.join(out_dir, "build_record.json"), "w"), indent=1)
    print("BUILD_RECORD", json.dumps({k: record[k] for k in ("fitted", "names", "film", "rough")}))


if __name__ == "__main__":
    main()

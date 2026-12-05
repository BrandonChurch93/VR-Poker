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
from mathutils.kdtree import KDTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))
sys.path.insert(0, HERE)
import templates  # noqa: E402
import mouth as mouth_built  # noqa: E402

CFG = json.load(open(os.path.join(ROOT, "config/showcase.json")))
TPL = json.load(open(os.path.join(HERE, "template.json")))
SPEECH = json.load(open(os.path.join(HERE, "speech_from_units.json")))
D = json.load(open(os.path.join(HERE, "donnie.json")))

S = D["scale"]                       # template (eyes 64 mm apart) to Donnie
R_T = D["eyeballRadiusMm"]              # the template's ball once scaled: where the cornea stands; depths are measured from it
R_EYE = D["eye"].get("radiusMm", R_T)   # Donnie's ball (F3's opening is wider than the template's ball is)
EYE_BACK = R_EYE - R_T                  # its centre is set back by the difference, so the cornea keeps its place


def dome_mm(deg):
    """how far the clear dome over the iris stands off the ball, at `deg` degrees from straight ahead."""
    co = D["eye"].get("cornea") or {}
    H = co.get("domeMm", 0.0)
    if not H:
        return np.zeros_like(np.asarray(deg, float))
    t = np.clip(np.asarray(deg, float) / co["overDeg"], 0, 1)
    return H * np.cos(0.5 * np.pi * t) ** 2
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


STRAND_GAIN = {}    # hair.strandPicture.colour: the lightest strand over the middle one, set when the picture is made
PAD_FWD = {}        # eye.sidePads: how far forward the last call of eye_forms brought each point, mm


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
        # ... and are longer from front to back (P3: 116 to 175 behind the cornea)
        ed = eh["depth"]
        we = smooth01((np.abs(P[:, 0]) - ed["outsideFromMm"]) / (ed["outsideFullMm"] - ed["outsideFromMm"])) * smooth01((P[:, 1] - 60.0) / 30.0)
        P[:, 1] = P[:, 1] + we * (ed["shiftMm"] + (ed["gain"] - 1) * np.maximum(P[:, 1] - ed["fromMm"], 0.0))
        return P

    def sculpt(P):
        """clay put on and taken off by hand, written down: each lobe moves the space around a place by `push`,
        fading with distance. It moves space, not points, so every shape goes through it too."""
        out = np.array(P, float)
        for lobe in D.get("sculpt", []):
            c = np.array(lobe["at"], float); r = np.array(lobe["radius"], float); push = np.array(lobe["push"], float)
            for sgn in ((1, -1) if lobe.get("both") else (1,)):
                m = np.array([sgn, 1, 1])
                w = np.exp(-0.5 * (((P - c * m) / r) ** 2).sum(1))
                out += w[:, None] * (push * m)[None]
        return out

    CORNER = {}

    def eyes(P):
        """F3's opening is wider than the template's and no taller. The space round each eye is taken off the
        template's ball onto Donnie's bigger one, whose cornea stands where the template's did: a point keeps its
        bearing to the side and its distance off the ball's surface, so the lids still lie on a ball and the opening
        is wider by the two radii's share; its height above or below the eye line is then multiplied by
        openingHeightTimes and the whole opening is carried openingUpMm up the ball. Full within fullWithinMm of
        the ball's surface, none past fadeOverMm further out; frontFadeMm is how far behind the ball's middle the
        move has died away (the temple's skin runs back there and must not be torn)."""
        e = D["eye"]
        if R_EYE == R_T and not e.get("openingUpMm"):
            return P
        out = np.array(P, float)
        for sgn in (1.0, -1.0):
            c1 = np.array([sgn * 32 * S, 0.0, 0.0]); c2 = np.array([sgn * 32 * S, EYE_BACK, 0.0])
            u = P - c1
            r = np.maximum(np.linalg.norm(u, axis=1), 1e-9)
            n = u / r[:, None]
            cd = e.get("cornersDown")
            down = 0.0
            if cd:   # F3's corners lie under the pupil's row (the lower lid is nearly level, the upper a high arch)
                nxs = n[:, 0] * sgn
                down = cd["outerMm"] * smooth01((nxs - cd["fromShare"]) / (cd["fullShare"] - cd["fromShare"])) + \
                    cd["innerMm"] * smooth01((-nxs - cd["fromShare"]) / (cd["fullShare"] - cd["fromShare"]))
            nzt = n[:, 2]
            bl = e.get("cornersBlunt")
            if bl and sgn in CORNER:
                # the template's lids run into each corner as a long thin slit, dark inside; F3's part at once. Above
                # the corner's own level the upper lid is carried up (F3's lower lid runs level into the corner), most at peakShare of the way from the
                # eye's middle to the corner and not at all at the corner itself or past it.
                nxs = n[:, 0] * sgn
                for way, key in ((1.0, "outer"), (-1.0, "inner")):
                    cx, cz = CORNER[sgn][key]
                    us = way * nxs / abs(cx)
                    g = smooth01((us - bl["fromShare"]) / (bl["peakShare"] - bl["fromShare"])) * (1 - smooth01((us - bl["peakShare"]) / (1.0 - bl["peakShare"])))
                    nzt = nzt + (bl[key + "Mm"] / R_T) * g * np.tanh(np.maximum(nzt - cz, 0.0) * R_T / bl["softMm"])
            nz = np.clip(nzt * e["openingHeightTimes"] * R_T / R_EYE + (e.get("openingUpMm", 0.0) - down) / R_EYE, -1, 1)
            f = np.sqrt(1 - nz ** 2) / np.maximum(np.hypot(n[:, 0], n[:, 1]), 1e-6)
            n2 = np.stack([n[:, 0] * f, n[:, 1] * f, nz], axis=1)
            h = r - R_T
            cc = e.get("cornersClose")
            if cc and sgn in CORNER:
                # at its corners the template's lids stand off the ball and the gap between is a black wedge from the
                # front; F3's lids lie on the ball to their ends. Near each corner a point close over the ball is
                # brought down toward it by up to byMm (off_eyes then keeps lidClearMm).
                nxs = n[:, 0] * sgn
                gc = np.zeros(len(P))
                for way, key in ((1.0, "outer"), (-1.0, "inner")):
                    gc = np.maximum(gc, smooth01((way * nxs / abs(CORNER[sgn][key][0]) - cc["fromShare"]) / (1.0 - cc["fromShare"])))
                h = h - np.clip(h, 0.0, cc["byMm"]) * gc * (1 - smooth01(h / cc["overMm"]))
            co = e.get("cornersOut")
            if co and sgn in CORNER:
                # F3's opening is longer toward the nose than the two radii's share gives: what lies toward a corner is
                # turned about the ball's upright line by up to <key>Mm on the ball's surface (minus: toward the pupil),
                # full at the corner, none before fromShare of the way to it, dying away over pastShare beyond it.
                nxs = n[:, 0] * sgn
                th = np.zeros(len(P))
                for way, key in ((1.0, "outer"), (-1.0, "inner")):
                    us = way * nxs / abs(CORNER[sgn][key][0])
                    th += sgn * way * (co[key + "Mm"] / R_EYE) * smooth01((us - co["fromShare"]) / (1.0 - co["fromShare"])) * (1 - smooth01((us - 1.0) / co["pastShare"]))
                cs, sn = np.cos(th), np.sin(th)
                n2 = np.stack([n2[:, 0] * cs - n2[:, 1] * sn, n2[:, 0] * sn + n2[:, 1] * cs, n2[:, 2]], axis=1)
            ce = e.get("cornersEnd")
            if ce:
                # The opening's two ends ran on round the ball to where the white has taken its side's colour in full
                # (eye.whiteShade.toDeg): its last millimetre showed that colour, a patch like skin in the corner.
                # What lies between fromDeg and endDeg round the ball from straight ahead (about its upright line)
                # is drawn in evenly so that endDeg comes to toDeg; what lies past endDeg follows, by less and
                # less, and not at all pastDeg further on. The pupil's row, which ends before fromDeg, keeps its width.
                az = np.arctan2(sgn * n2[:, 0], -n2[:, 1])                 # + toward the ear
                th = np.zeros(len(P))
                for way, key in ((1.0, "outer"), (-1.0, "inner")):
                    k = ce[key]
                    a0, a1, a2, past = (math.radians(k[q]) for q in ("fromDeg", "endDeg", "toDeg", "pastDeg"))
                    a = way * az
                    back = np.clip((a - a0) / (a1 - a0), 0.0, 1.0) * (a1 - a2) * (1 - smooth01((a - a1) / past))
                    th += -sgn * way * back * (a > a0) * (a < math.radians(150))
                cs, sn = np.cos(th), np.sin(th)
                n2 = np.stack([n2[:, 0] * cs - n2[:, 1] * sn, n2[:, 0] * sn + n2[:, 1] * cs, n2[:, 2]], axis=1)
            tgt = c2 + n2 * (R_EYE + h)[:, None]
            w = (1 - smooth01((r - R_T - e["fullWithinMm"]) / e["fadeOverMm"])) * smooth01((-u[:, 1] + e["frontFadeMm"]) / e["frontFadeMm"])
            out += w[:, None] * (tgt - P)
        return out

    def eye_forms(P):
        """the forms round the eye that F3 has and the template has not, each a move of the rest face straight out from
        (or in toward) the ball's middle (the shapes' moves are not taken through them: see warp.flat):
        `lidThick` stands the lids' outer skin further off the ball, so the lid has an edge with thickness;
        each of `forms` is a line on the front view [x, z] from the middle of the eye (x toward his left on his left
        eye, mirrored on the other), a ridge (outMm > 0) or a groove (outMm < 0) of that width."""
        e = D["eye"]
        out = np.array(P, float)
        pad0 = None
        for sgn in (1.0, -1.0):
            c2 = np.array([sgn * 32 * S, EYE_BACK, 0.0])
            u = P - c2
            r = np.maximum(np.linalg.norm(u, axis=1), 1e-9)
            n = u / r[:, None]
            h = r - R_EYE
            sel = np.where((h < 40.0) & (u[:, 1] < 6.0))[0]
            if not len(sel):
                continue
            hs = h[sel]
            amt = np.zeros(len(sel))
            lt = e.get("lidThick")
            if lt:
                amt += lt["outMm"] * smooth01((hs - lt["fromMm"]) / lt["overMm"]) * (1 - smooth01((hs - lt["keepToMm"]) / lt["fadeMm"]))
            q = np.stack([(P[sel, 0] - c2[0]) * sgn, P[sel, 2]], axis=1)
            for fo in e.get("forms", []):
                L = np.array(fo["line"], float)
                best = np.full(len(sel), 1e9); along = np.zeros(len(sel)); run = 0.0
                for a_, b_ in zip(L[:-1], L[1:]):
                    ab = b_ - a_; ln = float(np.linalg.norm(ab))
                    t = np.clip(((q - a_) @ ab) / (ln * ln), 0, 1)
                    d = np.linalg.norm(q - (a_ + t[:, None] * ab), axis=1)
                    nearer = d < best
                    best = np.where(nearer, d, best); along = np.where(nearer, run + t * ln, along)
                    run += ln
                wv = np.exp(-0.5 * (best / fo["widthMm"]) ** 2)
                fe = fo.get("fadeEndsMm", 0.0)
                if fe:
                    wv = wv * smooth01(along / fe) * smooth01((run - along) / fe)
                amt += fo["outMm"] * wv * smooth01((hs - 0.6) / 1.0) * (1 - smooth01((hs - fo.get("withinMm", 22.0)) / 8.0))
            out[sel] += n[sel] * (amt * smooth01((-u[sel, 1] + 6.0) / 8.0))[:, None]
            if pad0 is None:
                pad0 = out[:, 1].copy()
            for sp in e.get("sidePads", []):
                # the skin beside the eye toward the temple stands forward: seen from the side (P3) the lids and the
                # skin behind the eye hide the white, which a ball this wide otherwise shows as a wedge behind the
                # iris, and the lids' outer halves hide the top and the bottom of the iris's dome
                lat = (P[sel, 0] - c2[0]) * sgn
                behind = out[sel, 1] - (c2[1] - R_EYE)
                w = smooth01((lat - sp["fromMm"]) / sp["overMm"]) * (1 - smooth01((lat - sp["holdToMm"]) / sp["fadeMm"])) * \
                    smooth01((P[sel, 2] - sp["lowMm"]) / sp["upDownFadeMm"] + 1) * (1 - smooth01((P[sel, 2] - sp["highMm"]) / sp["upDownFadeMm"])) * \
                    smooth01((hs - sp["offBallFromMm"]) / sp["offBallOverMm"]) * smooth01((-u[sel, 1] + 6.0) / 8.0)
                out[sel, 1] -= np.minimum(sp["share"] * np.maximum(behind - sp["keepBehindMm"], 0.0), sp["mostMm"]) * w
        PAD_FWD["mm"] = pad0 - out[:, 1] if len(e.get("sidePads", [])) else np.zeros(len(out))
        return out

    P1 = p1(V)
    src, dst, kind = [], [], []
    # (a) the middle line takes the profile of P3
    mid = skin[(np.abs(V[skin, 0]) < 0.4) & (P1[skin, 1] < 30) & (P1[skin, 2] > pz[0]) & (P1[skin, 2] < pz[-1])]
    front = np.array([P1[i, 1] - P1[mid[np.abs(P1[mid, 2] - P1[i, 2]) < 2.5], 1].min() < 1.5 for i in mid])
    mid = mid[front]
    for i in mid:
        t = P1[i].copy()
        t[1] = np.interp(t[2], pz, pd) - R_T + DSHIFT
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
    eye_near = skin[(np.linalg.norm(P1[skin] - np.array([32 * S, 0, 0]), axis=1) < 1.25 * R_T) |
                    (np.linalg.norm(P1[skin] - np.array([-32 * S, 0, 0]), axis=1) < 1.25 * R_T)]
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

    # where the template's own eye corners lie, as bearings from each ball's middle (for cornersBlunt)
    for sgn, (ko, ki) in ((1.0, (45, 42)), (-1.0, (36, 39))):
        pts = sculpt(rbf(P1[[TPL["landmarks68"][ko], TPL["landmarks68"][ki]]])) - np.array([sgn * 32 * S, 0.0, 0.0])
        pts = pts / np.linalg.norm(pts, axis=1)[:, None]
        CORNER[sgn] = {"outer": (float(pts[0, 0]), float(pts[0, 2])), "inner": (float(pts[1, 0]), float(pts[1, 2]))}

    def flat(Pm):
        return eyes(sculpt(rbf(p1(np.asarray(Pm) * 1000.0 * S))))

    def warp(Pm):
        return eye_forms(flat(Pm))
    # a shape's move is taken through `flat`, not through the forms round the eye: the fold, the bag and its crease are
    # laid on the face at rest and ride with the skin. (Taken through them, the skin slid across a groove that stood
    # still in space, and where it runs back toward the temple it folded over itself.)
    warp.flat = flat
    fitted = {k: int(sum(1 for i in keep if kind[i] == k)) for k in sorted(set(kind))}
    fitted["templateEyeCornerBearings"] = {("left" if k > 0 else "right"): {kk: [round(x, 3) for x in vv] for kk, vv in v.items()} for k, v in CORNER.items()}
    fitted["templateHalfWidths"] = {str(int(z)): round(float(h), 1) for z, h in zip(lv, have)}
    return warp, fitted



def edges_of(polys):
    E = {}
    for p in polys:
        for a, b in zip(p, p[1:] + p[:1]):
            k = (a, b) if a < b else (b, a)
            E[k] = E.get(k, 0) + 1
    return np.array(list(E.keys())), np.array(list(E.values()))


def point_normals(P, polys):
    """each point's normal: the sum of the normals of the triangles round it (each face as a fan), made one long"""
    N = np.zeros_like(P)
    for p in polys:
        for k in range(1, len(p) - 1):
            n = np.cross(P[p[k]] - P[p[0]], P[p[k + 1]] - P[p[0]])
            for i in (p[0], p[k], p[k + 1]):
                N[i] += n
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]


def clay_smooth(P, polys, part, eyeC):
    """The template's hard planes are worked over as clay is: the skin is smoothed (in a way that keeps its size)
    everywhere but round the eyes, at the lips' meeting line, on the ears and at its open edges."""
    cs = D["claySmooth"]
    n = len(P)
    skin = part == "skin"
    E, cnt = edges_of(polys)
    ok = skin[E[:, 0]] & skin[E[:, 1]]
    hold = np.zeros(n, bool)
    hold[E[~ok].ravel()] = True                     # joined to the mouth's lining
    hold[E[cnt == 1].ravel()] = True                # open edges
    E = E[ok]
    deg = np.maximum(np.bincount(E.ravel(), minlength=n).astype(float), 1.0)
    w = skin.astype(float)
    w[hold] = 0.0
    for c in eyeC:
        w *= smooth01((np.linalg.norm(P - c, axis=1) - cs["eyeKeepR"] * R_EYE) / (cs["eyeFadeR"] * R_EYE))
    for k in cs["keep"]:
        c = np.array(k["at"], float); r = np.array(k["radius"], float)
        for sgn in ((1, -1) if k.get("both") else (1,)):
            w *= 1 - k["share"] * np.exp(-0.5 * (((P - c * np.array([sgn, 1, 1])) / r) ** 2).sum(1))
    Q = P.copy()
    for _ in range(cs["rounds"]):
        for f in (cs["lambda"], cs["mu"]):
            L = np.zeros_like(Q)
            np.add.at(L, E[:, 0], Q[E[:, 1]]); np.add.at(L, E[:, 1], Q[E[:, 0]])
            Q += f * w[:, None] * (L / deg[:, None] - Q)
    return Q


def head_tris(polys, part):
    hp = np.isin(part, ["skin", "mouth_interior"])
    lin = part == "mouth_interior"
    tris, lining = [], []
    for p in polys:
        if all(hp[i] for i in p):
            for k in range(1, len(p) - 1):
                tris.append((p[0], p[k], p[k + 1])); lining.append(all(lin[i] for i in p))
    return tris, np.array(lining)


def out_of_lining(P, polys, part, clear):
    """at rest no tooth, gum or tongue point may sit inside the head's tissue (the template's roots do): each is
    brought to the open side of the surface nearest it."""
    tris, lining = head_tris(polys, part)
    bvh = BVHTree.FromPolygons([Vector(v) for v in P], tris)
    inner = np.where(np.isin(part, ["teeth_upper", "teeth_lower", "gums", "tongue"]))[0]
    moved = 0
    for _ in range(3):
        for i in inner:
            hit, n, fi, dist = bvh.find_nearest(Vector(P[i]))
            if -float((Vector(P[i]) - hit).dot(n)) > -clear * 0.5:
                P[i] = np.array(hit) + np.array(n) * clear
                moved += 1
    return moved


def lips_meet(P, jaw_open, skin_i):
    """At rest the template's lips stand a little apart and the teeth show between them. The lower edge of the upper
    lip and the upper edge of the lower lip are found column by column (the lower lip is the skin that goes down with
    the jaw), and each is brought to the other, plus a little more so that they press: the nearer the edge, the more
    a point moves, up or down only. Nothing is moved at the corners, where they meet already."""
    lm = D["lipsMeet"]
    line = D["mouthLineMm"]
    span, fade = lm["halfSpanMm"], lm["fadeAtCornersMm"]
    zone = skin_i[(np.abs(P[skin_i, 0]) < span + fade) & (np.abs(P[skin_i, 2] - line) < lm["bandMm"]) & (P[skin_i, 1] < lm["frontOfYMm"])]
    jaw = np.linalg.norm(jaw_open[zone], axis=1)
    lower = jaw > lm["lowerIsJawShare"] * jaw.max()
    ax = np.abs(P[zone, 0]); z = P[zone, 2]
    xs = np.arange(0.0, span + fade + 1e-6, lm["binMm"])
    up_edge = np.full(len(xs), np.nan); lo_edge = np.full(len(xs), np.nan)
    for k, x in enumerate(xs):
        near = np.abs(ax - x) < lm["binMm"]
        u = near & ~lower & (z > line - lm["edgeWithinMm"]); l = near & lower & (z < line + lm["edgeWithinMm"])
        if u.any() and l.any():
            up_edge[k] = z[u].min(); lo_edge[k] = z[l].max()
    ok = ~np.isnan(up_edge)
    up_at = np.interp(ax, xs[ok], up_edge[ok]); lo_at = np.interp(ax, xs[ok], lo_edge[ok])
    gap = up_at - lo_at
    move = np.maximum(gap + lm["overlapMm"], 0.0) * (1 - smooth01((ax - span) / fade))
    dz = np.where(lower, move * (1 - lm["upperShare"]) * np.exp(-0.5 * ((lo_at - z) / lm["reachMm"]) ** 2),
                  -move * lm["upperShare"] * np.exp(-0.5 * ((z - up_at) / lm["reachMm"]) ** 2))
    P[zone, 2] += dz
    return dict(gapWasMmByColumn={str(round(float(x), 1)): round(float(g), 2) for x, g in zip(xs[ok], (up_edge - lo_edge)[ok])},
                widestGapWasMm=round(float(np.nanmax(up_edge - lo_edge)), 2), pointsMoved=int((np.abs(dz) > 0.01).sum()),
                mostUpMm=round(float(dz.max()), 2), mostDownMm=round(float(-dz.min()), 2))


class LipsOffTeeth:
    """In no shape may a tooth, the gums or the tongue come through a lip or cheek. Where one would by a little,
    the skin there is carried out past it (a soft push that fades with distance), so the lip lies on the tooth.
    Where a shape drives a lip far through the teeth (the template's lip rolls do), the whole shape is held back
    to the largest share at which a soft push is enough."""

    def __init__(self, P, polys, part):
        self.lo = lo = D["lipsOffTeeth"]
        self.P = P
        self.tris, self.lining = head_tris(polys, part)
        self.inner = np.where(np.isin(part, ["teeth_upper", "teeth_lower", "gums", "tongue"]))[0]
        b = lo["box"]
        self.mov = np.where((part == "skin") & (np.abs(P[:, 0]) < b["xHalf"]) & (P[:, 2] > b["zLow"]) & (P[:, 2] < b["zTop"]) & (P[:, 1] < b["yBack"]))[0]
        self.report = {}

    def push(self, d):
        """returns the shape with the skin carried off the teeth, the largest push, and the points still inside."""
        lo, P, mov, inner = self.lo, self.P, self.mov, self.inner
        d = d.copy()
        pushed = 0.0; left = 0
        for it in range(lo["rounds"] + 1):
            Q = P + d
            bvh = BVHTree.FromPolygons([Vector(v) for v in Q], self.tris)
            H, Dr, A = [], [], []
            for i in inner:
                hit, n, fi, dist = bvh.find_nearest(Vector(Q[i]))
                dep = -float((Vector(Q[i]) - hit).dot(n))
                if dep > lo["tolMm"] and not self.lining[fi]:
                    v = Q[i] - np.array(hit)
                    H.append(np.array(hit)); Dr.append(v / max(np.linalg.norm(v), 1e-6)); A.append(dep + lo["clearMm"])
            left = len(H)
            if not H or it == lo["rounds"]:
                break
            H, Dr, A = np.array(H), np.array(Dr), np.array(A)
            pushed = max(pushed, float(A.max()))
            if pushed > lo["softMostMm"]:
                break
            Qm = Q[mov]
            best = np.zeros(len(mov)); disp = np.zeros((len(mov), 3))
            for a in range(0, len(H), 400):
                dist = np.linalg.norm(Qm[:, None] - H[None, a:a + 400], axis=2)
                wgt = np.exp(-0.5 * (dist / lo["sigmaMm"]) ** 2) * A[None, a:a + 400]
                j = wgt.argmax(1); wj = wgt[np.arange(len(mov)), j]
                better = wj > best
                best[better] = wj[better]; disp[better] = Dr[a + j[better]] * wj[better, None]
            d[mov] += disp
        return d, pushed, left

    def active(self, d):
        return max(np.abs(d[self.mov]).max(), np.abs(d[self.inner]).max()) >= 0.3

    def settle(self, name, make):
        """make(share) gives the shape at a share of its full move; the largest share that settles is kept."""
        for share in self.lo["shares"]:
            d = make(share)
            if not self.active(d):
                return d
            d2, pushed, left = self.push(d)
            if left == 0 and pushed <= self.lo["softMostMm"]:
                if pushed > 0 or share < 1:
                    self.report[name] = dict(pushedMm=round(pushed, 2), shareKept=share)
                return d2
        self.report[name] = dict(pushedMm=round(pushed, 2), shareKept=0.0, pointsStillInside=left)
        return make(0.0)


def under_jaw(P, polys, part, skin_i, uj):
    """clay put on under the jaw: the second chin and the jowls' under side, down into the neck (F3: the skin under
    the chin is lit and as wide as the jaw down to the collar; P3: it runs from the chin down and back to the collar).
    Seen from above at each height the skin is brought out to an outline round the neck's own axis: `levels` give
    its reach toward the front, its half width and how blunt its front is (2 an ellipse, more is blunter). Skin already
    outside the outline stays. The points brought out are then spread evenly over the new surface."""
    lv = np.array(sorted(uj["levels"]), float)
    ax = np.array(uj["axis"], float)
    c_none = math.cos(math.radians(uj["behindNoneDeg"]))

    def target(Q, on=None):
        z = Q[:, 2]
        a = np.interp(z, lv[:, 0], lv[:, 1]); b = np.interp(z, lv[:, 0], lv[:, 2]); n = np.interp(z, lv[:, 0], lv[:, 3])
        v = Q[:, :2] - ax
        r = np.maximum(np.linalg.norm(v, axis=1), 1e-6)
        c = -v[:, 1] / r; s_ = np.abs(v[:, 0]) / r                      # c: 1 toward his front, 0 to the side
        rt = np.where(c > 0, (np.abs(np.maximum(c, 0) / a) ** n + (s_ / b) ** n) ** (-1 / n), b)
        top = smooth01((uj["fromMm"] - z) / (uj["fromMm"] - uj["fullMm"]))
        if on is not None:
            top = np.where(on, 1.0, top)             # a point already brought out stays on the outline wherever the spreading takes it
        w = top * smooth01((z - uj["lowNoneMm"]) / (uj["lowFullMm"] - uj["lowNoneMm"])) * smooth01((c - c_none) / (0 - c_none))
        return v, r, w * rt

    def out(Q, on=None):
        v, r, t = target(Q[skin_i], on)
        m = r < t
        Q[skin_i[m], :2] = ax + v[m] / r[m, None] * t[m, None]
        return Q
    P0 = P.copy()
    P = out(P.copy())
    moved = np.linalg.norm(P - P0, axis=1)
    E, _c = edges_of(polys)
    E = E[(part[E[:, 0]] == "skin") & (part[E[:, 1]] == "skin")]
    took = moved > 0.5
    for _ in range(uj["spreadRings"]):               # the skin next to what was brought out is spread with it, or it stays bunched along the join
        grow = took.copy()
        grow[E[:, 0]] |= took[E[:, 1]]; grow[E[:, 1]] |= took[E[:, 0]]
        took = grow
    took &= (P[:, 2] < uj["fromMm"]) & (P[:, 2] > uj["lowNoneMm"])          # the neck's open edge and the rows by it are not spread
    fill = np.where(took)[0]
    on = took[skin_i]
    deg = np.maximum(np.bincount(E.ravel(), minlength=len(P)).astype(float), 1.0)
    for _ in range(uj["relaxRounds"]):
        L_ = np.zeros_like(P)
        np.add.at(L_, E[:, 0], P[E[:, 1]]); np.add.at(L_, E[:, 1], P[E[:, 0]])
        P[fill] += uj["relaxEase"] * (L_[fill] / deg[fill, None] - P[fill])
        P = out(P, on)
    d = np.linalg.norm(P - P0, axis=1)[fill]
    rec = dict(pointsBroughtOutOrSpread=int(len(fill)), meanMm=round(float(d.mean()), 1) if len(fill) else 0.0, mostMm=round(float(d.max()), 1) if len(fill) else 0.0)
    UNDER_JAW_SPREAD.update(fill=fill, E=E, deg=deg)
    return P, rec


def neck_ring(P, polys, part, skin_i, ring):
    """the neck's open edge, cut level. The template's lowest row is a saw (its points stand at heights 13 mm apart)
    and in front it is tucked in under the row above, so the row shows from the front as small dark points. Each
    point of the edge keeps its place round the neck's axis and goes to one height and one distance from the axis;
    the rows between the edge and `fromMm` are then spread evenly between the two."""
    E, cnt = edges_of(polys)
    sk = (part[E[:, 0]] == "skin") & (part[E[:, 1]] == "skin")
    edge = np.unique(E[sk & (cnt == 1)].ravel())
    edge = edge[P[edge, 2] < ring["edgeBelowMm"]]
    ax = np.array(ring["axis"], float)
    before = dict(points=int(len(edge)), lowestMm=round(float(P[edge, 2].min()), 1), highestMm=round(float(P[edge, 2].max()), 1),
                  nearestToAxisMm=round(float(np.linalg.norm(P[edge, :2] - ax, axis=1).min()), 1), furthestFromAxisMm=round(float(np.linalg.norm(P[edge, :2] - ax, axis=1).max()), 1))
    v = P[edge, :2] - ax
    P = P.copy()
    P[edge, :2] = ax + v / np.maximum(np.linalg.norm(v, axis=1), 1e-6)[:, None] * ring["radiusMm"]
    P[edge, 2] = ring["levelMm"]
    E = E[sk]
    free = np.zeros(len(P), bool); free[skin_i] = P[skin_i, 2] < ring["fromMm"]; free[edge] = False
    fill = np.where(free)[0]
    deg = np.maximum(np.bincount(E.ravel(), minlength=len(P)).astype(float), 1.0)
    for _ in range(ring["relaxRounds"]):
        L_ = np.zeros_like(P)
        np.add.at(L_, E[:, 0], P[E[:, 1]]); np.add.at(L_, E[:, 1], P[E[:, 0]])
        P[fill] += 0.5 * (L_[fill] / deg[fill, None] - P[fill])
        P[fill, 2] = np.maximum(P[fill, 2], ring["levelMm"] + 1.0)
    NECK_RING.update(edge=edge)
    return P, dict(before=before, levelMm=ring["levelMm"], radiusMm=ring["radiusMm"], axisMm=ring["axis"], rowsSpread=int(len(fill)))


NECK_RING = {}                 # the points of the neck's open edge, which no shape moves
UNDER_JAW_SPREAD = {}          # the points under_jaw() spread over its outline, for spreading their moves in the shapes the same way


def pieces_of(idx, polys):
    """the joined pieces (single teeth) among the points idx: a list of index arrays."""
    inside = set(int(i) for i in idx)
    par = {i: i for i in inside}

    def root(i):
        while par[i] != i:
            par[i] = par[par[i]]; i = par[i]
        return i
    for q in polys:
        q = [int(i) for i in q]
        if all(i in inside for i in q):
            for b_ in q[1:]:
                ra, rb = root(q[0]), root(b_)
                if ra != rb:
                    par[ra] = rb
    out = {}
    for i in inside:
        out.setdefault(root(i), []).append(i)
    return [np.array(sorted(v)) for v in out.values()]


def teeth_arch(P, part_k, aw, polys):
    """the rows of teeth laid on a wider, flatter arch with narrower teeth (see donnie.json teethArch). The template's
    row carried onto Donnie turns straight back behind the canines, so the front shows six broad teeth and the side
    teeth edge-on. Every tooth point is read against the upper row's outer face (the largest distance from `centre`
    of the upper crowns at each angle about it, seen from above, evened): its place along that face and how far it
    stands inside or outside it. It is set on the face (the same one, or `faceLine` if given) at `alongShare` times
    that place, standing as far inside or outside as before; heights are not changed. The gum goes with the teeth it holds, less the further it is from
    one. Returns what was measured."""
    yc = aw["centreYMm"]
    ut = np.where(part_k == "teeth_upper")[0]
    teeth = np.where(np.isin(part_k, ["teeth_upper", "teeth_lower"]))[0]
    gums = np.where(part_k == "gums")[0]
    phi = lambda Q: np.arctan2(np.abs(Q[:, 0]), -(Q[:, 1] - yc))
    rad = lambda Q: np.hypot(Q[:, 0], Q[:, 1] - yc)
    crown = ut[(P[ut, 2] > aw["crownZMm"][0]) & (P[ut, 2] < aw["crownZMm"][1])]
    edges = np.linspace(0.0, np.radians(aw["toDeg"]), aw["bins"] + 1)
    mid = 0.5 * (edges[:-1] + edges[1:])
    cp_, cr_ = phi(P[crown]), rad(P[crown])
    r_old = np.array([cr_[(cp_ >= a) & (cp_ < b)].max() if ((cp_ >= a) & (cp_ < b)).any() else np.nan for a, b in zip(edges[:-1], edges[1:])])
    ok = np.isfinite(r_old)
    r_old = np.interp(mid, mid[ok], r_old[ok])
    for _ in range(aw["evenRounds"]):
        r_old = np.convolve(np.pad(r_old, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
    ox, oy = r_old * np.sin(mid), yc - r_old * np.cos(mid)
    s_old = np.concatenate([[0.0], np.cumsum(np.hypot(np.diff(ox), np.diff(oy)))]) + ox[0]      # from the middle line
    mid_s, s_old_s = np.concatenate([[0.0], mid]), np.concatenate([[0.0], s_old])               # ... where it is nought
    if "faceLine" in aw:
        line = np.array(aw["faceLine"], float)                                                 # a new outer face, [x, y] from the middle back
        for _ in range(3):                                                                     # corners rounded (each segment cut in two, twice smoothed)
            m = 0.5 * (line[:-1] + line[1:])
            new = np.empty((len(line) + len(m), 2)); new[0::2] = line; new[1::2] = m
            new[1:-1] = 0.25 * new[:-2] + 0.5 * new[1:-1] + 0.25 * new[2:]
            line = new
    else:                                                                                      # the row keeps its own outer face
        line = np.concatenate([[[0.0, oy[0]]], np.stack([ox, oy], 1)])
    seg = np.hypot(np.diff(line[:, 0]), np.diff(line[:, 1]))
    s_new = np.concatenate([[0.0], np.cumsum(seg)])
    tan = np.gradient(line, s_new, axis=0); tan /= np.linalg.norm(tan, axis=1)[:, None]
    nor = np.stack([tan[:, 1] * -1.0, tan[:, 0]], 1) * -1.0                                    # outward: to the front at the middle, to the side at the back
    if nor[0, 1] > 0:
        nor = -nor

    def moved(idx, pieces=None):
        Q = P[idx]
        f = phi(Q)
        # the lower row has its own share along the row (F3's laugh shows about eight small lower teeth where the upper row shows six)
        lower_ = (part_k[idx] == "teeth_lower") | ((part_k[idx] == "gums") & (Q[:, 2] < aw["crownZMm"][0]))
        share = np.where(lower_, aw.get("alongShareLower", aw["alongShare"]), aw["alongShare"])
        n = rad(Q) - np.interp(f, mid, r_old)
        s = np.interp(f, mid_s, s_old_s)
        if pieces:                                  # each tooth stands upright along the row: its place along the row no longer changes with height
            where = {int(i): k for k, i in enumerate(idx)}
            for pc in pieces:
                k_ = np.array([where[int(i)] for i in pc])
                if (np.abs(Q[k_, 0]) < 0.5).any() and (Q[k_, 0].max() > 0.5) and (Q[k_, 0].min() < -0.5):
                    continue                        # a piece that lies across the middle line
                z_ = Q[k_, 2]
                up_ = part_k[pc[0]] == "teeth_upper"
                tip = z_.min() if up_ else z_.max()
                if np.abs(Q[k_, 0]).min() > aw["uprightNotWithinMmOfTheMiddle"]:               # the two middle teeth keep their lean: they meet on the middle line
                    b_ = float(np.polyfit(z_, s[k_], 1)[0])
                    s[k_] = s[k_] - b_ * (z_ - tip)
                    leans.append(round(float(np.degrees(np.arctan(b_))), 1))
                ew = aw.get("evenWidth")
                if ew:                              # a crown as wide at its neck as at its widest: no dark wedge between two necks
                    from_tip = np.abs(z_ - tip)
                    c_ = 0.5 * (s[k_].min() + s[k_].max())
                    cuts = np.arange(0.0, ew["crownMm"] + ew["bandMm"], ew["bandMm"])
                    half = np.array([np.abs(s[k_][(from_tip >= a_) & (from_tip < a_ + ew["bandMm"])] - c_).max() if ((from_tip >= a_) & (from_tip < a_ + ew["bandMm"])).any() else np.nan for a_ in cuts])
                    if np.isfinite(half).sum() >= 2:
                        okh = np.isfinite(half)
                        grow = np.minimum(np.nanmax(half) / np.maximum(half[okh], 1e-6), ew["most"])
                        g_ = np.interp(from_tip, cuts[okh] + 0.5 * ew["bandMm"], grow)
                        if np.abs(Q[k_, 0]).min() <= aw["uprightNotWithinMmOfTheMiddle"]:      # a middle tooth widens away from the middle line only
                            c_ = s[k_].min()
                        s[k_] = c_ + (s[k_] - c_) * g_
                        widened.append(round(float(g_.max()), 2))
                if np.abs(Q[k_, 0]).min() <= aw["uprightNotWithinMmOfTheMiddle"]:              # the two middle teeth meet on the middle line
                    s[k_] = s[k_] - (s[k_].min() - aw["middleTeethApartMm"] * 0.5 / float(share[k_[0]]))
        s = share * np.maximum(s, 0.0)
        s_tooth = s.copy()                          # each tooth's own middle along the row (the gum's points keep their own place)
        if pieces:
            for pc in pieces:
                k_ = np.array([where[int(i)] for i in pc])
                if s[k_].max() - s[k_].min() > 20.0:
                    continue                        # not one tooth
                s_tooth[k_] = 0.5 * (s[k_].min() + s[k_].max())
                middles.append(round(float(s_tooth[k_[0]]), 1))
        for si in aw.get("standsIn", []):           # beside the front teeth the row stands that much further in (the smile's lip lies on it there);
            s_ = s_tooth if si.get("wholeTeeth") else s                                                        # behind the canines again, each tooth whole,
            row = ((part_k[idx] == "teeth_upper") | ((part_k[idx] == "gums") & (Q[:, 2] > aw["crownZMm"][0]))) if si.get("upperRowOnly") else 1.0    # (the lower back teeth stood in came through the tongue)
            n = n - row * si["mm"] * smooth01((s_ - si["fromAlongMm"]) / (si["fullAlongMm"] - si["fromAlongMm"]))    # out of the front view
        bx, by = np.interp(s, s_new, line[:, 0]), np.interp(s, s_new, line[:, 1])
        nx, ny = np.interp(s, s_new, nor[:, 0]), np.interp(s, s_new, nor[:, 1])
        out = Q.copy()
        for sd in aw.get("lowerRowSinks", []):      # the lower teeth behind the ones the laugh shows stand lower in the gum (each tooth whole): they stay under the lip's edge
            out[:, 2] -= lower_ * sd["mm"] * smooth01((np.where(part_k[idx] == "teeth_lower", s_tooth, s) - sd["fromAlongMm"]) / (sd["fullAlongMm"] - sd["fromAlongMm"]))
        out[:, 0] = np.sign(Q[:, 0]) * (bx + n * nx)
        out[:, 1] = by + n * ny
        return out

    T0 = P[teeth].copy()
    leans, widened, middles = [], [], []
    newT = moved(teeth, pieces_of(teeth, polys) if aw.get("upright") else None)
    nearest = np.full(len(gums), 1e9)
    for a_ in range(0, len(teeth), 400):
        nearest = np.minimum(nearest, np.linalg.norm(P[gums][:, None] - T0[a_:a_ + 400][None], axis=2).min(1))
    wg = 1.0 - smooth01((nearest - aw["gumWholeWithinMm"]) / (aw["gumNoneBeyondMm"] - aw["gumWholeWithinMm"]))
    newG = P[gums] + wg[:, None] * (moved(gums) - P[gums])
    P[teeth] = newT
    P[gums] = newG
    tk = aw.get("tongueKeepsOff")
    if tk:      # the tongue's piece is the template's box (the floor beside the tongue with it), as wide as the old row: with the lower row drawn in, its teeth stood inside it
        tg = np.where(part_k == "tongue")[0]
        lt = P[part_k == "teeth_lower"][:, :2]
        d_ = np.full(len(tg), 1e9)
        for a_ in range(0, len(lt), 400):
            d_ = np.minimum(d_, np.linalg.norm(P[tg][:, None, :2] - lt[a_:a_ + 400][None], axis=2).min(1))
        P[tg, 2] -= tk["downMm"] * (1.0 - smooth01((d_ - tk["wholeWithinMm"]) / (tk["noneBeyondMm"] - tk["wholeWithinMm"])))
    cr2 = P[crown]
    return dict(upperCrownsOuterFaceBeforeMm=[[round(float(a), 1), round(float(b), 1)] for a, b in zip(ox[::6], oy[::6])],
                rowLengthBeforeMm=round(float(s_old[-1]), 1), teethPointsMoved=int(len(teeth)), mostATeethPointMovedMm=round(float(np.linalg.norm(newT - T0, axis=1).max()), 1),
                gumPointsMoved=int((wg > 0.02).sum()), teethSetUpright=len(leans), mostACrownWasWidenedAtItsNeck=max(widened, default=1.0), mostAToothLeanedAlongTheRowDeg=max([abs(v) for v in leans], default=0.0), teethMiddlesAlongTheRowMm=sorted(middles),
                upperCrownsWithin38MmOfTheMiddleFrontOfYMm=round(float(cr2[np.abs(cr2[:, 0]) < 38, 1].max()), 1))


def build_core(T):
    """skin, mouth and teeth carried onto Donnie; the 67 shapes; lids kept off the eyeballs."""
    warp, fitted = make_warp(T)
    V = T["verts"]
    part = T["part"].copy()
    keep = np.where((part != "eye_L") & (part != "eye_R"))[0]
    remap = -np.ones(len(V), int); remap[keep] = np.arange(len(keep))
    P = warp(V[keep])
    pad_fwd = PAD_FWD["mm"].copy()          # how far forward eye.sidePads brought each point (the lids below read the rim by distance from the ball without it)
    PW = warp.flat(V[keep])             # the rest face without the forms round the eye: what a shape's move is taken from
    part_k = part[keep]
    polys = [tuple(int(remap[i]) for i in p) for p in T["polys"] if all(remap[i] >= 0 for i in p)]
    # the tongue: the piece of "gums" in the template's tongue box
    b = SPEECH["tongue"]["box"]
    Vk = V[keep]
    tongue = (part_k == "gums") & (np.abs(Vk[:, 0]) < b["xHalf"]) & (Vk[:, 1] > b["yFront"]) & (Vk[:, 1] < b["yBack"]) & (Vk[:, 2] > b["zLow"]) & (Vk[:, 2] < b["zTop"])
    part_k[tongue] = "tongue"
    eyeC = np.array([[32 * S, EYE_BACK, 0], [-32 * S, EYE_BACK, 0]])

    LID_DIP = D["eye"]["lidLayers"].get("midTravelMayDipMm", 0.0)

    def off_eyes(Q, idx, rest=None, dip=0.0):
        """skin kept off the eyeballs. With `rest` given (a shape's end place), the end is set far enough out
        that the straight line from rest to it, which is how a shape travels, never dips into the ball. `dip`: how far
        under the clearance the middle of that line may pass (it stays off the ball): the lids' own shapes, whose
        rims otherwise end further off the ball than they lie at rest and show a dark line along the lid's edge."""
        for c in eyeC:
            v = Q[idx] - c
            r = np.linalg.norm(v, axis=1)
            # the ball, and over the iris its dome (the eye taken as looking straight ahead)
            need = R_EYE + D["lidClearMm"] + dome_mm(np.degrees(np.arccos(np.clip(-v[:, 1] / np.maximum(r, 1e-9), -1, 1))))
            want = need.copy()
            if rest is not None:
                v0 = rest[idx] - c
                r0 = np.linalg.norm(v0, axis=1)
                # a lid has an inner rim and an outer skin. Pressed to one radius over the dome the two lay in one
                # another; each keeps the height off the ball (or off the dome) it has at rest (out to keepToMm, none past noneFromMm)
                lk = D["eye"]["lidLayers"]
                h0 = r0 - R_EYE
                d0 = dome_mm(np.degrees(np.arccos(np.clip(-v0[:, 1] / np.maximum(r0, 1e-9), -1, 1))))      # the dome under it at rest
                need = np.maximum(need, need - D["lidClearMm"] + (h0 - d0) * (1 - smooth01((h0 - lk["keepToMm"]) / (lk["noneFromMm"] - lk["keepToMm"]))))
                near = (r < 1.6 * R_EYE) & (r0 < 1.6 * R_EYE)
                cosh = np.sqrt(np.clip((1 + (v * v0).sum(1) / np.maximum(r * r0, 1e-9)) / 2, 0.25, 1.0))      # cos of half the angle swept
                want = np.where(near, np.maximum(need, 2 * (need + 0.05 - dip) / cosh - r0), need)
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
    if D.get("underJaw"):
        P, fitted["underJaw"] = under_jaw(P, polys, part_k, skin_i, D["underJaw"])
    if D.get("underJaw", {}).get("ring"):
        P, fitted["neckRing"] = neck_ring(P, polys, part_k, skin_i, D["underJaw"]["ring"])
    P = clay_smooth(P, polys, part_k, eyeC)
    P = off_eyes(P, skin_i)
    # how well the two views were met (MEASURED on the built skin)
    fit = {}
    mid = skin_i[np.abs(P[skin_i, 0]) < 0.6]
    errs = []
    for z, d in D["profile"]:
        bb = mid[(np.abs(P[mid, 2] - z) < 3.0) & (P[mid, 1] < 40)]
        if len(bb):
            errs.append((z, float(P[bb, 1].min() - (d - R_T + DSHIFT))))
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
        dk = d[keep] * D["shapeTimes"].get(name, 1.0)
        mv = np.where(np.linalg.norm(dk, axis=1) > 0)[0]
        out = np.zeros_like(P)
        if len(mv):
            Q = P.copy()
            Q[mv] = P[mv] + (warp.flat(Vk[mv] + dk[mv]) - PW[mv])
            if name in D["lids"]["closeHarder"]:
                # the upper lid comes a little further down than the template's, so no slit is left
                down = (Q[mv, 2] - P[mv, 2]) < -D["lids"]["upperMovesOverMm"]
                Q[mv[down]] = P[mv[down]] + (Q[mv[down]] - P[mv[down]]) * D["lids"]["closeHarder"][name]
            sk = mv[part_k[mv] == "skin"]
            Q = off_eyes(Q, sk, rest=P)
            out[mv] = Q[mv] - P[mv]
        shapes[name] = out
    # The template carries a mouth's corner a long way and the cheek just above it hardly at all, so in a wide smile
    # a band of cheek is crushed into a jagged pinch beside the corner. Each shape's travel is therefore spread over
    # the cheek: inside the region the move of a point is eased toward the mean of its neighbours' moves, round after
    # round (the region's rim keeps its own move). It is done shape by shape, so a mix of them is spread the same.
    sp = D["shapeForms"]["spread"]
    fn0 = np.zeros_like(P)
    for q in polys:
        if all(part_k[i] == "skin" for i in q):
            n_ = np.cross(P[q[1]] - P[q[0]], P[q[2]] - P[q[0]])
            for i in q:
                fn0[i] += n_
    fn0 /= np.maximum(np.linalg.norm(fn0, axis=1), 1e-9)[:, None]
    E_, _c = edges_of(polys)
    E_ = E_[(part_k[E_[:, 0]] == "skin") & (part_k[E_[:, 1]] == "skin")]
    deg_ = np.maximum(np.bincount(E_.ravel(), minlength=len(P)).astype(float), 1.0)
    ax = np.abs(P[:, 0])
    spread_rec = {}
    for sp_ in [sp] + sp.get("more", []):
        rg = sp_["region"]
        w_sp = (part_k == "skin") * smooth01((-fn0[:, 1] - 0.05) / 0.3)
        if rg["x"][0] > 0:                                            # a region that begins at the middle line has no inner rim
            w_sp = w_sp * smooth01((ax - rg["x"][0]) / rg["fadeMm"])
        w_sp = w_sp * smooth01((rg["x"][1] - ax) / rg["fadeMm"])
        w_sp = w_sp * smooth01((P[:, 2] - rg["z"][0]) / rg["fadeMm"]) * smooth01((rg["z"][1] - P[:, 2]) / rg["fadeMm"])
        for nm in list(shapes):
            if not any(nm == b or nm == b + "Left" or nm == b + "Right" for b in sp_["shapes"]):
                continue
            d0 = shapes[nm]
            d1 = d0.copy()
            for _ in range(sp_["rounds"]):
                L_ = np.zeros_like(d1)
                np.add.at(L_, E_[:, 0], d1[E_[:, 1]]); np.add.at(L_, E_[:, 1], d1[E_[:, 0]])
                d1 += sp_["ease"] * w_sp[:, None] * (L_ / deg_[:, None] - d1)
            sk_ = skin_i[w_sp[skin_i] > 0]
            Q = off_eyes(P + d1, sk_, rest=P)
            d1[sk_] = Q[sk_] - P[sk_]
            spread_rec[nm] = round(float(np.linalg.norm(d1 - d0, axis=1).max()), 2)
            shapes[nm] = d1
        if sp_ is sp:
            in_cheek = int((w_sp > 0.5).sum())
    # a shape kept to the middle of the mouth: its travel is whole within fullWithinMm of the middle line and none
    # beyond noneBeyondMm (the template's lower lip comes down from corner to corner and bares the side teeth)
    narrow_rec = {}
    for nw in D["shapeForms"].get("narrow", []):
        wn = 1.0 - smooth01((ax - nw["fullWithinMm"]) / (nw["noneBeyondMm"] - nw["fullWithinMm"]))
        for side in ("Left", "Right"):
            before = float(np.linalg.norm(shapes[nw["shape"] + side], axis=1).max())
            shapes[nw["shape"] + side] = shapes[nw["shape"] + side] * wn[:, None]
            narrow_rec[nw["shape"] + side] = dict(mostTravelBeforeMm=round(before, 2), afterMm=round(float(np.linalg.norm(shapes[nw["shape"] + side], axis=1).max()), 2))
    fitted["shapesKeptToTheMiddle"] = narrow_rec
    fitted["travelSpreadOverTheCheek"] = dict(skinPointsInTheRegion=in_cheek, mostAPointsMoveChangedMm=spread_rec)
    # forms of our own laid on a shape (the template's travel alone is a mild, young face): each is a soft lobe of
    # skin pushed by so much when the shape is at 1. A shape named without its side is done on both, mirrored.
    form_rec = {}
    for fm in D["shapeForms"]["lobes"]:
        for side, sgn in (("Left", 1.0), ("Right", -1.0)) if fm.get("sides") else (("", 1.0),):
            for mirror in ((1.0, -1.0) if (fm.get("both") and not fm.get("sides")) else (1.0,)):
                k = sgn * mirror
                c = np.array(fm["at"], float) * np.array([k, 1, 1])
                w = np.exp(-0.5 * (((P[skin_i] - c) / np.array(fm["radius"], float)) ** 2).sum(1))
                if "over" in fm:                                                    # only skin over this height (a cheek's lobe must not carry the mouth's corner onto the teeth)
                    w = w * smooth01((P[skin_i, 2] - fm["over"][0]) / fm["over"][1])
                if "under" in fm:                                                   # only skin under this height (a lobe that must not lift a lid's edge)
                    w = w * smooth01((fm["under"][0] - P[skin_i, 2]) / fm["under"][1])
                shapes[fm["shape"] + side][skin_i] += w[:, None] * (np.array(fm["push"], float) * np.array([k, 1, 1]))[None]
                form_rec.setdefault(fm["shape"] + side, []).append(fm["what"])
    # a fold of our own on a shape: a groove along a line drawn on the front view of the face as that shape leaves
    # it (x to his left, z from the eye line), with the skin on the far side of the line from the middle of the face
    # (the cheek) standing forward over it. Only skin that faces the front takes it (not the inside of a lip).
    fn = np.zeros_like(P)
    for q in polys:
        q = [int(i) for i in q]
        if all(part_k[i] == "skin" for i in q):
            n_ = np.cross(P[q[1]] - P[q[0]], P[q[2]] - P[q[0]])
            for i in q:
                fn[i] += n_
    fn /= np.maximum(np.linalg.norm(fn, axis=1), 1e-9)[:, None]
    faces_front = smooth01((-fn[skin_i, 1] - 0.05) / 0.3)
    fold_rec = {}
    under_lid = {}                                  # each side: how far under the lower lid's edge every skin point lies at rest (set with the lids)
    def lay_fold(fo):
        for side, sgn in (("Left", 1.0), ("Right", -1.0)):
            nm = fo["shape"] + side
            # the line is given where the shape at 1 puts the skin, or (`lineAtRest`) where the skin lies at rest
            Q = (P[skin_i] + (0.0 if fo.get("lineAtRest") else 1.0) * shapes[nm][skin_i])[:, [0, 2]]
            line = np.array(fo["line"], float) * np.array([sgn, 1.0])
            best = np.full(len(Q), 1e9); sd = np.zeros(len(Q)); along = np.zeros(len(Q)); run = 0.0
            for a_, b_ in zip(line[:-1], line[1:]):
                ab = b_ - a_; L_ = float(np.linalg.norm(ab))
                t_ = np.clip(((Q - a_) @ ab) / (L_ * L_), 0, 1)
                near = a_ + t_[:, None] * ab
                d_ = np.linalg.norm(Q - near, axis=1)
                take = d_ < best
                best[take] = d_[take]; along[take] = run + t_[take] * L_
                # the swell lies to one side of the line: outward from the middle of the face, or above the line
                # (`swellSide` "up": a crease that runs across, like the one under the lower lid's bag)
                # (`swellSide` "down": the swell lies under the line, like the cheek that rises to the fold beside the eye)
                sd[take] = d_[take] * (np.sign(Q[take, 1] - near[take, 1]) * (1.0 if fo.get("swellSide") == "up" else -1.0) if fo.get("swellSide") in ("up", "down") else np.sign((Q[take, 0] - near[take, 0]) * sgn))
                run += L_
            ends = smooth01(along / fo["fadeEndsMm"]) * smooth01((run - along) / fo["fadeEndsMm"])
            groove = fo["deepMm"] * np.exp(-0.5 * (best / fo["widthMm"]) ** 2)
            cheek = fo["cheekMm"] * np.exp(-0.5 * ((sd - fo["cheekAtMm"]) / fo["cheekWideMm"]) ** 2)
            if fo.get("clearOfTheLidMm") and side in under_lid:
                # THE FOLD LEAVES THE LID'S EDGE ALONE. The swell over the crease reaches up to the lower lid's edge
                # (0.4 of its height there), and it takes only skin that faces the front: of two points 0.3 mm apart
                # on the lid's edge the one that faces forward was let down 0.75 mm by the sag and the one that faces
                # the ball was not, so the lid's inside stood over its edge (film, open laugh: 298 / 254 lines of
                # sight met the inside first). No fold within clearOfTheLidMm[0] under the lid's edge at rest, all
                # of it from clearOfTheLidMm[1].
                a_, b_ = fo["clearOfTheLidMm"]
                ends = ends * smooth01((under_lid[side] - a_) / (b_ - a_))
            push = faces_front * ends * (groove - cheek)
            shapes[nm][skin_i, 1] += push
            if fo.get("sagMm"):
                # the swell hangs toward its crease: the skin that stands forward is let down toward the line, so the
                # bag's fullest part lies low, just over the crease, and its under side is short and turned down
                shapes[nm][skin_i, 2] -= faces_front * ends * fo["sagMm"] * cheek / max(fo["cheekMm"], 1e-9)
            form_rec.setdefault(nm, []).append(fo["what"])
            fold_rec.setdefault(nm, []).append(dict(what=fo["what"], skinPointsWithinOneWidthOfTheLine=int(((best < fo["widthMm"]) & (faces_front * ends > 0.5)).sum()),
                                deepestAtAPointMm=round(float(push.max()), 2), cheekFurthestForwardAtAPointMm=round(float(-push.min()), 2)))
    for fo in D["shapeForms"].get("folds", []):
        if not fo.get("afterLids"):
            lay_fold(fo)
    for nm in form_rec:
        mv = skin_i[np.linalg.norm(shapes[nm][skin_i], axis=1) > 0]
        Q = off_eyes(P + shapes[nm], mv, rest=P)
        shapes[nm][mv] = Q[mv] - P[mv]
    fitted["formsLaidOnShapes"] = form_rec
    fitted["foldsLaidOnShapes"] = fold_rec
    # The lids meet part of the way up the opening: the upper lid comes down less far than the template's and the
    # lower lid comes up to it. A shape travels in a straight line, so a lid that sweeps a long way round the ball
    # has to end standing far off it or cut through it half way; the shorter sweep keeps both small. The upper
    # lid's edge ends a little below the lower lid's (tucked behind it) and the lower lid is brought out to the
    # upper lid's surface, so the two close as one surface with no shelf, no pocket and no ball between them.
    ld = D["lids"]
    lid_rec = {}
    lid_jobs = []
    # SPEECH KEEPS THE SMILE'S MOUTH AND NOT ITS LIDS. Three visemes are mixes with a fifth to a third of the smile
    # (speech_from_units.json). Once the smile lifts the lower lid and closes the eye's ends (lidForms below) those
    # visemes did too: viseme_I drew the upper lid's outer end down 1.4 mm with every "ee" (0.5 before). A copy of
    # each side's smile as it stands here, before the lids' work, goes through every later step beside the shape
    # itself, is what the speech mixes take, and is then dropped: it is no shape of the file.
    SPEECH_ONLY = "~speech"
    for side in ("Left", "Right"):
        shapes["mouthSmile" + side + SPEECH_ONLY] = shapes["mouthSmile" + side].copy()
    for c, nm in ((eyeC[0], "eyeBlinkLeft"), (eyeC[1], "eyeBlinkRight")):
        d = shapes[nm]
        reg = skin_i[(np.linalg.norm(P[skin_i] - c, axis=1) < 1.6 * R_EYE) & (P[skin_i, 1] < c[1])]
        # the corners of the opening: the ends, along x, of the skin the template's blink moves by a millimetre or more
        off = lambda idx: np.linalg.norm(P[idx] + pad_fwd[idx, None] * np.array([0.0, 1.0, 0.0]) - c, axis=1)     # from the ball's middle, eye.sidePads left out
        rim = reg[(d[reg, 2] < -1.0) & (off(reg) < R_EYE + 5.0)]
        ci, co = rim[np.argmin(P[rim, 0])], rim[np.argmax(P[rim, 0])]
        x0, x1 = P[ci, 0], P[co, 0]
        mid = lambda x: P[ci, 2] + (P[co, 2] - P[ci, 2]) * (x - x0) / (x1 - x0)
        inx = (P[reg, 0] > x0 - 3.0) & (P[reg, 0] < x1 + 3.0)
        up = reg[inx & (P[reg, 2] > mid(P[reg, 0]))]
        lo = reg[inx & (P[reg, 2] <= mid(P[reg, 0]))]
        xs = np.arange(x0 - 3.0, x1 + 3.01, 1.0)

        def by_column(idx, Q, low, near=None):
            # A column is the points whose place AT REST lies within colHalfMm of it, wherever a shape has carried
            # them: the lid's rim has a point every 3.5 mm or so, and a narrower column, or one taken where the
            # points have moved to, can miss the rim and read a row further from the eye as the lid's edge. That
            # sent single rim points several millimetres too far (a wedge of lid in the iris in the scowl).
            out = np.full(len(xs), np.nan)
            for j, x in enumerate(xs):
                u = idx[np.abs(P[idx, 0] - x) < ld["colHalfMm"]]
                if near is not None and len(u):
                    u = u[off(u) < near]
                if len(u):
                    out[j] = Q[u, 2].min() if low else Q[u, 2].max()
            okc = ~np.isnan(out)
            out = np.interp(xs, xs[okc], out[okc])
            return np.convolve(np.pad(out, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
        col = lambda arr, x: np.interp(x, xs, arr)
        kc = ld.get("corners")
        sg_ = 1.0 if c[0] > 0 else -1.0
        if kc:
            # WHICH POINTS ARE THE UPPER LID'S. The straight line from one end point to the other parted them, and an
            # end point is the furthest along x of the points the template's blink brings down: where the corner has
            # been drawn in (eye.cornersEnd) several stand at nearly one x, and the furthest by a hair was one 8 mm
            # above the corner on his left eye. The line tilted and the upper lid's points were read as the lower
            # lid's edge. Now the line is the middle of the opening itself, column by column, level
            # beyond each corner one sees; it is found in rounds, the first from a level line firstLineMm from the
            # eye line (both lids' middles lie far to each side of it).
            line = np.full(len(xs), c[2] + kc["firstLineMm"])
            jc = int(np.argmin(np.abs(xs - c[0])))
            for _ in range(kc["lineRounds"]):
                zline = col(line, P[reg, 0])
                up = reg[inx & (P[reg, 2] > zline)]
                lo = reg[inx & (P[reg, 2] <= zline)]
                zu_ = by_column(up, P, True, R_EYE + 6.0); zl_ = by_column(lo, P, False, R_EYE + 6.0)
                seen = (zu_ - zl_) >= kc["openMm"]
                ja = jc
                while ja > 0 and seen[ja - 1]:
                    ja -= 1
                jb = jc
                while jb < len(xs) - 1 and seen[jb + 1]:
                    jb += 1
                line = (zu_ + zl_) / 2
                line[:ja] = line[ja]; line[jb + 1:] = line[jb]
            lid_rec[nm + " opening at rest"] = dict(fromXMm=round(float(xs[ja]), 1), toXMm=round(float(xs[jb]), 1), cornerHeightsMm=[round(float(line[ja]), 2), round(float(line[jb]), 2)],
                                                    upperLidPoints=int(len(up)), lowerLidPoints=int(len(lo)))
            # THE CORNERS AT REST. (a) The inner corner: the template leaves a hollow there (the tear duct's), skin
            # 4 to 5 mm deeper than the skin round it; in the lids' shade it reads as a darker, pinker patch beside
            # the eye, and when a lid moves the skin over it is torn open. It is filled: each point of the skin
            # toward the nose of the corner one sees is brought forward until none lies behind the mean of its
            # neighbours (a skin drawn over the hollow's rim; what stands forward is left). (The opening's two ends are
            # drawn in round the ball in eyes(): eye.cornersEnd.)
            sg = 1.0 if c[0] > 0 else -1.0
            xin = xs[ja] if sg > 0 else xs[jb]                              # the inner corner one sees
            hk = kc["hollow"]
            un = -sg * (P[skin_i, 0] - xin)                                 # mm toward the nose of it
            hz = line[ja] if sg > 0 else line[jb]
            hol = skin_i[(un > hk["fromMm"]) & (un < hk["toMm"]) & (np.abs(P[skin_i, 2] - hz) < hk["halfHeightMm"]) & (P[skin_i, 1] < c[1] - hk["frontOfMiddleMm"])]
            E_, _cnt = edges_of(polys)
            inh = np.zeros(len(P), bool); inh[hol] = True
            E_ = E_[inh[E_[:, 0]] | inh[E_[:, 1]]]
            deg_ = np.maximum(np.bincount(E_.ravel(), minlength=len(P)).astype(float), 1.0)
            y0 = P[:, 1].copy(); y = y0.copy()
            for _ in range(hk["rounds"]):
                m = np.zeros(len(P))
                np.add.at(m, E_[:, 0], y[E_[:, 1]]); np.add.at(m, E_[:, 1], y[E_[:, 0]])
                y[hol] = np.minimum(y[hol], (m / deg_)[hol])
            P[:, 1] = y
            got_c = dict(hollowPoints=int(len(hol)), broughtForward=int((y0 - y > 0.05).sum()), mostMm=round(float((y0 - y).max()), 2))
            lid_rec[nm + " corners at rest"] = got_c
        d[up] *= ld["upperTravelTimes"]
        zu_rest = by_column(up, P, True, R_EYE + 6.0)             # the upper lid's edge at rest
        zl_rest = by_column(lo, P, False, R_EYE + 6.0)            # the lower lid's edge at rest
        opening = np.maximum(zu_rest - zl_rest, 0.0)
        z_meet = zl_rest + ld["meetShareUp"] * opening
        ends = np.clip(np.minimum(xs - x0, x1 - xs) / 4.0, 0.0, 1.0)        # nothing is asked of the skin beyond the corners
        over = np.zeros(len(xs))
        if kc and kc.get("outerOverCloseMm"):
            # The outer end of the opening is steep: within one column (colHalfMm each way) the lids' edges run
            # together, so the column reads them as met while 1 to 2 mm stand open, and the blink left that open
            # (lines from the front reached the white there). From overFromMm inside the outer corner one sees, and
            # on past it, each lid is asked to go outerOverCloseMm further than the meeting line.
            xo = xs[jb] if sg_ > 0 else xs[ja]
            over = kc["outerOverCloseMm"] * np.clip(sg_ * (xs - xo) / kc["overFromMm"] + 1.0, 0.0, 1.0)

        def turn(idx, target, edge_rest, fade, sign, d=d, ends=ends, edge_of=None):
            """the lid's points turned about the eye's centre so its edge ends on `target`; less the further from its edge"""
            Q = P + d
            edge_now = edge_of(Q) if edge_of else by_column(idx, Q, sign > 0, R_EYE + 6.0)
            dz = col(np.nan_to_num(target - edge_now) * ends, P[idx, 0])
            w = 1 - smooth01(sign * (P[idx, 2] - col(edge_rest, P[idx, 0])) / fade)
            Qi = Q[idx]
            rho = np.hypot(Qi[:, 1] - c[1], Qi[:, 2] - c[2])
            zn = np.clip(Qi[:, 2] + dz * w - c[2], -rho, rho)
            Qi[:, 2] = c[2] + zn
            Qi[:, 1] = c[1] - np.sqrt(np.maximum(rho ** 2 - zn ** 2, 0.0))
            d[idx] = Qi - P[idx]
            return float(np.abs(dz * w).max()), w
        up_by, _ = turn(up, z_meet - ld["tuckMm"] - over, zu_rest, ld["upperFadeMm"], 1)
        Q = off_eyes(P + d, up, rest=P)
        d[up] = Q[up] - P[up]
        lo_by, w = turn(lo, z_meet + over, zl_rest, ld["lowerFadeMm"], -1)
        # and the lower lid out to the upper lid's surface at the seam
        Qs = P + d
        rs_ = np.full(len(xs), np.nan)
        sm = ld.get("seam") or {}
        # WHERE THE UPPER LID'S SURFACE IS TAKEN. It was the furthest from the ball of the upper lid's points in its
        # lowest tuckMm + 1.5 mm: the lid's surface swells over that height, so the lower lid's edge ended in front
        # of the skin it meets (0.5 mm in the median, 1.5 mm at most, on top of lowerProudMm): a lit ledge under the
        # seam. With seam.atTheEdgesHeight it is the upper lid's outer skin (points more than upperSkinFromMm off
        # the ball at rest; nearer ones are its rim and its inside) at the height the lower lid's edge comes to in
        # that column.
        zl_now = by_column(lo, Qs, False, R_EYE + 6.0) if sm.get("atTheEdgesHeight") else None
        for j, x in enumerate(xs):
            u = up[(np.abs(Qs[up, 0] - x) < 1.2) & (off(up) < R_EYE + 6.0)]
            if len(u) and zl_now is not None:
                us = u[off(u) - R_EYE >= sm["upperSkinFromMm"]]
                if len(us) >= 2:
                    o_ = us[np.argsort(Qs[us, 2])]
                    rs_[j] = np.interp(zl_now[j], Qs[o_, 2], np.linalg.norm(Qs[o_] - c, axis=1))
                    continue
            if len(u):
                e_ = u[Qs[u, 2] < Qs[u, 2].min() + ld["tuckMm"] + 1.5]
                rs_[j] = np.linalg.norm(Qs[e_] - c, axis=1).max()
        ok2 = ~np.isnan(rs_)
        if zl_now is not None:
            rs_ = np.interp(xs, xs[ok2], rs_[ok2]); ok2 = np.ones(len(xs), bool)
            for _ in range(sm.get("smoothPasses", 0)):
                rs_ = np.convolve(np.pad(rs_, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
        Ql = Qs[lo]
        rseam = np.interp(Ql[:, 0], xs[ok2], rs_[ok2]) + ld["lowerProudMm"]
        v = Ql - c
        r = np.linalg.norm(v, axis=1)
        rn = r + np.maximum(rseam - r, 0.0) * w
        lin = np.zeros(len(lo), bool)
        if sm.get("liningBehindMm"):
            # THE LOWER LID'S INSIDE STAYS BEHIND ITS SKIN. The edge, the inside just under it and the skin just
            # under it were all brought out to one distance from the ball's middle: the inside lay IN the skin's
            # surface under the edge and was drawn in front of it wherever a triangle fell that way (film: about
            # 1000 lines 0.1 mm apart on each eye met the inside first, a band 0.2 to 0.5 mm tall along the seam;
            # rough: one brown fleck of 143 lines on his right eye). The inside is what lies within liningWithinMm
            # of the ball at rest and faces it; it is brought out liningBehindMm less than the rule gives.
            nrm_ = point_normals(P, polys)
            v0_ = P[lo] + pad_fwd[lo, None] * np.array([0.0, 1.0, 0.0]) - c
            faces_ball = (nrm_[lo] * v0_).sum(1) / np.maximum(np.linalg.norm(v0_, axis=1), 1e-9)
            lin = (off(lo) - R_EYE < sm["liningWithinMm"]) & (faces_ball < sm["liningFacesBallUnder"])
            rn[lin] = r[lin] + np.maximum(rn[lin] - r[lin] - sm["liningBehindMm"], 0.0)
        if kc:
            # ... but not beyond the corners, where no lid comes down: there the "upper lid's surface" read was the
            # skin over the inner corner, 4 to 5 mm off the ball, and the lower lid's points next the corner were
            # thrown out to it (4 to 4.7 mm toward the nose) while their neighbours stayed: a hole in the blink.
            rn = r + (rn - r) * np.clip(col(opening, P[lo, 0]) / kc["broughtOutOverOpeningMm"], 0.0, 1.0)
        Ql = c + v / r[:, None] * rn[:, None]
        d[lo] = Ql - P[lo]
        Q = off_eyes(P + d, lo, rest=P)
        d[lo] = Q[lo] - P[lo]
        if kc and kc.get("innerStill"):
            # Toward the nose of the inner corner no lid closes anything: the two rims lie together there over the
            # filled hollow. The template's blink still drew the upper rim down past the lower one, and the skin
            # turned under it showed as a dark comma beside the shut eye. The blink's move dies away from fromMm
            # to stillMm toward the nose of the corner one sees.
            ks = kc["innerStill"]
            xin_ = xs[ja] if sg_ > 0 else xs[jb]
            keep = 1 - smooth01((-sg_ * (P[reg, 0] - xin_) - ks["fromMm"]) / (ks["stillMm"] - ks["fromMm"]))
            d[reg] *= keep[:, None]
        lid_rec[nm] = dict(lowerLidInsidePointsKeptBehind=int(lin.sum()), upperLidTurnedByUpToMm=round(up_by, 2), lowerLidRisesUpToMm=round(lo_by, 2), lowerLidBroughtOutByUpToMm=round(float((rn - r).max()), 2),
                           upperEdgeStandsOffTheBallMm=round(float(np.nanmax(rs_) - R_EYE), 2))
        # lids in the other shapes that narrow the eye: a laugh's raised cheek carries the lower lid up the ball until
        # the eye is a crescent (more in the middle than at the corners); a squint brings both lids in; a lowered
        # brow presses the upper lid down. Each is a share of the opening at rest.
        side = nm[len("eyeBlink"):]
        before_ = {}
        zc_ = D["lidForms"].get("endsClose") or {}
        # THE LOWER LID DOES NOT RISE PAST THE LINE BETWEEN THE EYE'S CORNERS. An even rise (the same in every column)
        # carried the lid past the upper lid's edge wherever the eye at rest is lower than the rise, 5 to 7 mm in
        # from each corner: the eye lost that length, and there the ends were shut by the blink's move, whose share
        # went from 0.1 to 1 within 6 mm, so the upper lid's edge fell 6 mm beside a neighbour that fell 0.5 and the
        # triangles between them turned over (the flaps and dark slits at the laughing eye's outer corner). With
        # notPastTheCornersLine the shapes a laugh plays together rise, added up, no further than that line.
        chord = line[ja] + (line[jb] - line[ja]) * (xs - xs[ja]) / max(xs[jb] - xs[ja], 1e-6) if kc else None
        played_ = sum(v_ * D["lidForms"]["shapes"].get(b_, {}).get("lowerUpShare", 0.0) for b_, v_ in zc_.get("playedAt", {}).items()
                      if D["lidForms"]["shapes"].get(b_, {}).get("notPastTheCornersLine"))

        played_up = sum(v_ * D["lidForms"]["shapes"].get(b_, {}).get("upperDownShare", 0.0) for b_, v_ in zc_.get("playedAt", {}).items()) or 1.0

        # THE LOWER LID'S EDGE BESIDE THE OUTER CORNER. A column's edge is its highest lower-lid point. In the last
        # 4 mm before the outer corner the edge turns up steeply (-8.2 mm at 61 mm to -4.3 at 65) under the corner's
        # own top (-3.1 at 64.4), so those columns read the corner's top as the edge: no rise was asked there, the
        # edge's own points were moved as skin lying 1 to 4 mm under an edge, and in the open laugh they rose 2.7,
        # 1.7, 0.9, 0.4 mm beside a neighbour that rose 4.3: a pocket of white with a step at the outer corner.
        # For the shapes of lidForms the edge there is read point by point: in each column from outerEdgeFromMm
        # inside the outer corner outward, the highest point that lies on the ball, within outerEdgeColumnHalfMm of
        # the column and at least outerEdgeUnderTheLineMm under the line between the corners.
        oe = D["lidForms"].get("outerEdge") if kc else None
        # THE EDGE IS A LINE THROUGH THE EDGE'S OWN POINTS. Read as the highest point in a column 1.5 mm wide, a column
        # that held no point of the edge (they lie 1 to 2 mm apart) took what it found: at 68.9 mm a point of the
        # socket's lining 6 mm behind the lid (edge read -6.25 beside -3.99 and -3.80: a rise of 3.2 mm asked beside
        # 0.9 and 0.6, the crumpled folds outside the laughing eye's outer corner), and at his right eye's inner end
        # the row under the edge (-7.63 where the left reads -5.88). Now: of the lower lid's points on the ball that
        # lie in front of the ball's middle by inFrontMm and underTheLineMm under the line between the corners, the
        # edge's are those no line between two others (each within spanMm to either side) passes over by more than
        # overMm; a column's edge is read off the line through them, at rest and in a shape alike.
        ex_ = np.zeros(0); ei_ = np.zeros(0, int); zone_ = np.zeros(len(xs), bool)
        if oe:
            xo_ = xs[jb] if sg_ > 0 else xs[ja]
            xi_ = xs[ja] if sg_ > 0 else xs[jb]                 # and the same at the inner corner (innerFromMmInside), where the edge at 29 mm rose 0.2 mm beside 3.2 at 31
            zone_ = (sg_ * (xs - xo_) > -oe["fromMmInside"]) | (-sg_ * (xs - xi_) > -oe.get("innerFromMmInside", -1e9))
            onb_ = lo[(np.linalg.norm(P[lo] - c, axis=1) - R_EYE < oe["onTheBallWithinMm"]) & (P[lo, 1] < c[1] - oe["inFrontMm"]) & (P[lo, 2] < col(chord, P[lo, 0]) - oe["underTheLineMm"])]
            onb_ = onb_[np.argsort(P[onb_, 0])]
            keep_ = []
            for i in onb_:
                near_ = onb_[(np.abs(P[onb_, 0] - P[i, 0]) <= oe["spanMm"]) & (onb_ != i)]
                A_, B_ = near_[P[near_, 0] <= P[i, 0]], near_[P[near_, 0] >= P[i, 0]]
                over_ = False
                for a_ in A_:
                    for b_ in B_:
                        w_ab = P[b_, 0] - P[a_, 0]
                        z_ab = max(P[a_, 2], P[b_, 2]) if w_ab < 1e-6 else P[a_, 2] + (P[b_, 2] - P[a_, 2]) * (P[i, 0] - P[a_, 0]) / w_ab
                        if z_ab > P[i, 2] + oe["overMm"]:
                            over_ = True
                keep_.append(not over_)
            ei_ = onb_[np.array(keep_, bool)] if len(onb_) else onb_
            # two of the edge's points at one place (a seam's doubles) are one point of the line
            _, first_ = np.unique(np.round(P[ei_, 0], 3), return_index=True)
            ei_ = ei_[first_]; ex_ = P[ei_, 0]
        zl_c = zl_rest.copy()
        if len(ei_) > 1:
            zl_c[zone_] = np.interp(xs[zone_], ex_, P[ei_, 2])
        lo_c = lo[P[lo, 2] <= col(zl_c, P[lo, 0]) + oe["topIsLeftOverMm"]] if oe else lo      # the corner's own top is not the lower lid's

        def edge_c(Q):
            e = by_column(lo, Q, False, R_EYE + 6.0)
            if len(ei_) > 1:
                e[zone_] = np.interp(xs[zone_], ex_, Q[ei_, 2])
            return e
        if oe:
            lid_rec[nm + " lower edge beside the corners"] = dict(columns=int(zone_.sum()), edgePoints=int(len(ei_)), edgeAtRestMm=[[round(float(xs[j]), 1), round(float(zl_c[j]), 2), round(float(zl_rest[j]), 2)] for j in np.where(zone_)[0]],
                                                                  note="[x, the edge read off the line through the edge's own points, the edge read as the column's highest point]")

        def lower_rise(lf):
            r_ = lf.get("lowerUpShare", 0.0) * (opening.max() if lf.get("even") else opening)
            if lf.get("notPastTheCornersLine") and kc and played_ > 0:
                r_ = np.minimum(r_, lf["lowerUpShare"] * np.maximum(chord - zl_c, 0.0) / played_)
            return r_
        # THE SKIN UNDER THE LID IS PRESSED EVENLY. The template's cheekSquint lifts the cheek 14 to 15 mm at 25 to 30 mm
        # under the eye and the lid's edge 7; the lid's edge is then set where lowerUpShare puts it (0.7 to 3 mm up)
        # by a turn that dies away over lowerFadeMm, but only on the points within 1.6 eye radii of the ball's
        # middle, which end about 12 mm under the lid: a step of 1 to 1.7 mm stood at that boundary, the rows just
        # inside it lay piled on one another (three rows within 1.2 mm, 5 mm of bare triangles over them) and where
        # the lid was held lower still the rows crossed and triangles turned over (rough: 55 / 59 lines of sight
        # met skin facing away at a 2.0 mm rise, 91 / 88 at 0.7 mm). With evenUnderTheLidToMm each point of the
        # skin under the lid, down to that depth under the lid's edge at rest, rises by a straight share between
        # the lid edge's own rise and the rise the template gives the skin at that depth in its column: rows keep
        # their order and their spacing shrinks evenly. Over the next evenFadeMm the rule gives way to the
        # template's move; within 3 mm of the edge the lid's own turn round the ball stands; nothing beyond the corners.
        dep_ = col(zl_c, P[skin_i, 0]) - P[skin_i, 2]
        under_lid[side] = np.where(P[skin_i, 0] * sg_ > 0, dep_, 1e3)

        def even_under(dd, rise_edge, lf):
            Da, Db = lf["evenUnderTheLidToMm"], lf.get("evenFadeMm", 10.0)
            # past the eye's OUTER corner the rule dies away over pastTheOuterCornerMm instead of ending 3 mm outside it:
            # ended there, the skin 10 mm under the corner was held on one side and rose 8 mm with the cheek 4 mm
            # further out, and the bag's outer end stood as a sharp fold with a point under it
            Do = lf.get("pastTheOuterCornerMm", 0.0)
            wide = skin_i[(P[skin_i, 0] > x0 - 3.0 - (Do + 2.0 if sg_ < 0 else 0.0)) & (P[skin_i, 0] < x1 + 3.0 + (Do + 2.0 if sg_ > 0 else 0.0)) & (dep_ > 0) & (dep_ < Da + Db) & (P[skin_i, 1] < c[1])]
            dw = col(zl_c, P[wide, 0]) - P[wide, 2]
            ra = np.full(len(xs), np.nan)
            for j, x in enumerate(xs):
                u = wide[(np.abs(P[wide, 0] - x) < 3.0) & (np.abs(dw - Da) < 4.0)]
                if len(u):
                    ra[j] = np.median(dd[u, 2])
            okc = ~np.isnan(ra)
            ra = np.interp(xs, xs[okc], ra[okc])
            for _ in range(3):
                ra = np.convolve(np.pad(ra, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
            re_, ra_ = col(rise_edge, P[wide, 0]), col(ra, P[wide, 0])
            z_lin = P[wide, 2] + re_ + (ra_ - re_) * np.clip(dw / Da, 0.0, 1.0)
            if lf.get("creaseAtMm"):
                # THE BAG UNDER THE EYE KEEPS ITS DEPTH. The rest face has a crease 11 to 12 mm under the lower lid's edge
                # (the bag's lower end; F3's rest tile has it 11.3 mm under the edge, its laugh tile 12.0). Pressed
                # evenly from the lid's edge down, that crease rode up to 7 mm under the edge in the open laugh and
                # the bag read small and flat. Now the crease rises by creaseRisesShare of the lid edge's own rise,
                # the bag between edge and crease is pressed (or let out) evenly, and the cheek's rise is taken up
                # between the crease and evenUnderTheLidToMm: the cheek comes up to the bag, the bag does not shrink.
                Dc = lf["creaseAtMm"]; rc_ = re_ * lf.get("creaseRisesShare", 1.0)
                # the skin between the crease and evenUnderTheLidToMm keeps at least keepsShareUnderTheCrease of its
                # length at the shape's full weight: the cheek's rise there is 16 mm, the strip 14.5 mm long, and
                # where the crease is held (beside the outer corner) the rows crossed and stood as a crumpled fold.
                # What the cap takes off the cheek's rise is given back over evenFadeMm below.
                if lf.get("keepsShareUnderTheCrease"):
                    ra_ = np.minimum(ra_, rc_ + (1.0 - lf["keepsShareUnderTheCrease"]) * (Da - Dc))
                z_lin = P[wide, 2] + np.where(dw <= Dc, re_ + (rc_ - re_) * np.clip(dw / Dc, 0.0, 1.0),
                                              rc_ + (ra_ - rc_) * np.clip((dw - Dc) / (Da - Dc), 0.0, 1.0))
            kx = col(ends, P[wide, 0])
            if Do:
                pw = (P[wide, 0] - (x1 if sg_ > 0 else x0)) * sg_
                kx = np.where(pw > -4.0, 1.0 - smooth01((pw - 2.0) / Do), kx)
            k = smooth01(dw / 3.0) * (1 - smooth01((dw - Da) / Db)) * kx
            mv = k * (z_lin - (P[wide, 2] + dd[wide, 2]))
            dd[wide, 2] += mv
            return dict(points=int((np.abs(mv) > 0.05).sum()), mostUpMm=round(float(mv.max()), 2), mostDownMm=round(float(-mv.min()), 2),
                        templateRiseAtThatDepthMm=[round(float(ra.min()), 1), round(float(ra.max()), 1)])
        # THE LOWER LID'S INSIDE GOES WITH ITS EDGE. The inside (the strip that faces the ball, 2 to 4 mm tall under the
        # edge) was moved as skin lying that far under the edge: by the template's cheek, less a turn that dies away
        # with depth. Where the edge is held low while the cheek rises, the inside rose 1.5 to 2.2 mm against the
        # edge's 0.7 and stood over its own edge, seen from the front as a strip that faces away (film, open laugh:
        # 249 / 237 lines of sight 0.1 mm apart, the same triangles at every share tried). Each point of the inside
        # is turned about the eye's middle by the angle its column's edge has turned, at its own distance.
        rim_ = lo_c[np.linalg.norm(P[lo_c] - c, axis=1) - R_EYE < ld.get("seam", {}).get("liningWithinMm", 1.0)]

        def inside_with_edge(dd):
            Q = P + dd
            rho_e = np.sqrt(np.maximum((R_EYE + ld["insideGoesWithItsEdge"]["edgeOffBallMm"]) ** 2 - (xs - c[0]) ** 2, 1.0))
            e1 = edge_c(Q)
            ang = np.arcsin(np.clip((e1 - c[2]) / rho_e, -1, 1)) - np.arcsin(np.clip((zl_c - c[2]) / rho_e, -1, 1))
            ang = np.where(np.isnan(ang), 0.0, ang)
            for _ in range(2):
                ang = np.convolve(np.pad(ang, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
            a_ = col(ang * ends, P[rim_, 0])
            y0, z0 = P[rim_, 1] - c[1], P[rim_, 2] - c[2]
            was = Q[rim_].copy()
            Q[rim_, 1] = c[1] + y0 * np.cos(a_) + z0 * np.sin(a_)
            Q[rim_, 2] = c[2] + z0 * np.cos(a_) - y0 * np.sin(a_)
            dd[rim_] = Q[rim_] - P[rim_]
            return dict(points=int(len(rim_)), mostMovedMm=round(float(np.linalg.norm(Q[rim_] - was, axis=1).max()), 2),
                        edgeTurnsUpToDegrees=round(float(np.degrees(np.abs(ang).max())), 1))
        for base, lf in D["lidForms"]["shapes"].items():
            dd = shapes[base + side]
            got = {}
            before_[base] = dd.copy()
            if lf.get("lowerUpShare"):
                # even: the same rise in every column (the share of the opening at its tallest), so the lid's line keeps its form
                rise = lower_rise(lf)
                # (never under where it lies at rest: beside the corners, where the lids lie together, the 0.5 mm kept under the upper lid had drawn it down and opened a slit)
                tgt_ = np.maximum(np.minimum(zl_c + rise, zu_rest - 0.5), zl_c) if kc else np.minimum(zl_rest + rise, zu_rest - 0.5)
                # The rise was scaled down over the last 4 mm before each corner. The opening's outer end is steep (the
                # edge at rest lies 7.5 mm under the eye line 2 mm inside the corner and 3.1 at it), so the edge there
                # rose 1.7 mm beside neighbours that rose 4.1 and 0.3 and stood as a dip with a step on either side
                # (open laugh, edge after the rise: -3.7, -4.3, -5.8, -2.8 mm at 57, 59, 61, 63 mm). Where the rise
                # is already held to the line between the corners that line takes it to nothing at each corner, and
                # the scaling is kept to the last cornerTaperMm.
                e_ = np.clip(np.minimum(xs - x0, x1 - xs) / lf["cornerTaperMm"], 0.0, 1.0) if lf.get("cornerTaperMm") and lf.get("notPastTheCornersLine") and kc else ends
                got["lowerLidRisesUpToMm"] = round(turn(lo_c, tgt_, zl_c, lf.get("lowerFadeMm", ld["lowerFadeMm"]), -1, dd, ends=e_, edge_of=edge_c if oe else None)[0], 2)
                if oe and len(lo_c) < len(lo):
                    # the corner's own top, left out of the turn, rises no further than the line between the corners
                    # allows it (it kept the template's rise, 1.3 mm in the open laugh, and stood over the upper lid's end)
                    top_ = np.setdiff1d(lo, lo_c)
                    cap_ = lf["lowerUpShare"] * np.maximum(col(chord, P[top_, 0]) - P[top_, 2], 0.0) / max(played_, 1e-6) if lf.get("notPastTheCornersLine") and played_ > 0 else np.full(len(top_), np.inf)
                    dd[top_, 2] = np.minimum(dd[top_, 2], cap_)
                    got["cornersTopHeldPoints"] = int(len(top_))
                if lf.get("evenUnderTheLidToMm"):
                    got["skinUnderTheLidPressedEvenly"] = even_under(dd, tgt_ - zl_c, lf)
                if ld.get("insideGoesWithItsEdge"):
                    got["insideTurnedWithTheEdge"] = inside_with_edge(dd)
            if "upperDownShare" in lf:                                    # 0 holds the upper lid's edge where it is at rest
                # upperOuterMore: the drop is that much more at the outer corner and that much less at the inner one
                # than the share gives (F3's laughing eye: the upper lid's line is highest over the inner third and
                # runs down to the outer corner); it never comes nearer than 0.3 mm to the line between the corners,
                # which is as far as the lower lid rises
                # upperEven: the drop is the share of the opening at its tallest in every column (so the lid's line
                # keeps its arch and the ends come down with the middle; a share of each column's own opening
                # flattened the arch); it stops 0.3 mm over where the laugh's lower lid lies, so toward the corners
                # the two lids lie together and the eye is shorter by what the drop closes
                drop_ = lf["upperDownShare"] * (opening.max() if lf.get("upperEven") else opening)
                if lf.get("upperOuterMore") and kc:
                    t_ = np.clip(sg_ * (xs - (xs[ja] + xs[jb]) / 2) / max((xs[jb] - xs[ja]) / 2, 1e-6), -1.0, 1.0)
                    drop_ = drop_ * (1 + lf["upperOuterMore"] * t_)
                oc_ = D["lidForms"].get("outerEndShuts")
                if oc_ and kc and played_ > 0 and base in oc_["shapes"]:
                    # THE LAUGHING EYE'S OUTER END SHUTS. On F3 the white beside the iris, at the iris's middle row, is
                    # 0.26 / 0.33 of the iris at rest and 0.17 in the laugh: the upper lid's outer third comes down
                    # onto the lower lid, whose line then reads level out to where the two meet, and the upper
                    # lid's line runs on past the corner as the fold beside the eye. Ours kept 0.28 / 0.26 (the lid
                    # crossed the iris's row at 60.3 mm, F3's at 57.5). The upper lid's edge comes down by downMm
                    # from fullAtMmInside inside the corner one sees outward, by nothing fromMmInside inside it; the
                    # rule below stops it 0.3 mm over the laugh's lower lid.
                    pw_ = (xo_ - xs) * sg_ if oe else ((xs[jb] if sg_ > 0 else xs[ja]) - xs) * sg_
                    # (a straight ramp: F3's upper lid runs straight down from over the iris's middle to the outer end; an
                    # S-shaped ramp over the last 7 mm bent the lid's line and turned a sliver of the rough head's lid over)
                    drop_ = drop_ + oc_["downMm"] * np.clip((oc_["fromMmInside"] - pw_) / (oc_["fromMmInside"] - oc_["fullAtMmInside"]), 0.0, 1.0) * lf["upperDownShare"] / played_up
                if lf.get("upperEven") and kc and played_ > 0:
                    if lf.get("upperArchExponent"):
                        # ... and the lid's line is an arch over the line between the corners, as tall in the middle
                        # as the even drop leaves it: 1 - |distance from the middle / half length| ^ upperArchExponent
                        # of that height. Where the lid at rest stands higher than the arch (its shoulders, beside a
                        # flat middle) it comes down to it.
                        jm_ = int(np.argmin(np.abs(xs - (xs[ja] + xs[jb]) / 2)))
                        tall_ = zu_rest[jm_] - played_up * opening.max() - chord[jm_]
                        arch_ = chord + tall_ * np.maximum(1 - np.abs(t_) ** lf["upperArchExponent"], 0.0)
                        drop_ = np.maximum(drop_, np.maximum(zu_rest - arch_, 0.0) * lf["upperDownShare"] / played_up)
                    low_ = zl_c + np.minimum(played_ * opening.max(), np.maximum(chord - zl_c, 0.0))     # the laugh's lower lid (its edge read point by point beside the corners)
                    drop_ = np.minimum(drop_, np.maximum(zu_rest - low_ - 0.3, 0.0) * lf["upperDownShare"] / played_up)
                got["upperLidComesDownUpToMm"] = round(turn(up, zu_rest - drop_, zu_rest, lf.get("upperFadeMm", ld["upperFadeMm"]), 1, dd)[0], 2)
            both = np.concatenate([up, lo])
            Q = off_eyes(P + dd, both, rest=P, dip=LID_DIP)
            dd[both] = Q[both] - P[both]
            lid_rec[base + side] = got
        # THE LAUGH'S EYE IS A CRESCENT. On F3 the laughing eye is an arch over a nearly level lower lid: the opening
        # is as tall as ours in the middle (about 10.5 mm), three quarters of that 10 mm to each side of the middle,
        # and runs out to a point at each end; the white beside the iris is 9 pixels long where it is 14 at rest.
        # Ours kept its whole length and its level upper line under a lower lid raised in the middle. Now, column
        # by column, the lids' own move in the shape (the turn just made) gives way to the blink's (which meets
        # without a gap and stays on the ball) by the share that leaves the arch's height open: the arch is
        # 1 - (distance from the middle / half length) ^ archExponent of the middle's opening; none of the blink
        # where the laugh's own opening is no taller than the arch, all of it beyond the arch's ends. (An ellipse
        # was tried: its ends are blunt, the lids shut within 2 mm and a fin of lid stood at the outer corner.) Each shape named takes its share of the blink, and the shares of the shapes a laugh plays (playedAt)
        # add up to 1: the two are mixed, not added, so no lid is sent past the other.
        zc = D["lidForms"].get("endsClose")
        if zc and kc:
            both = np.concatenate([up, lo])
            rise_ = np.zeros(len(xs))
            for base, v_ in zc["playedAt"].items():
                lf = D["lidForms"]["shapes"].get(base, {})
                rise_ += v_ * (lower_rise(lf) + lf.get("upperDownShare", 0.0) * opening)
            own = np.maximum(opening - rise_, 0.5)                       # the laugh's own opening, column by column
            xm_ = (xs[ja] + xs[jb]) / 2
            a_ = (xs[jb] - xs[ja]) / 2 - zc["shorterAtEachEndMm"]
            arch = own[int(np.argmin(np.abs(xs - xm_)))] * np.maximum(1 - np.abs((xs - xm_) / a_) ** zc["archExponent"], 0.0)
            wx = 1 - np.clip(arch / own, 0.0, 1.0)
            # beyond the corners one sees at rest the lids lie together as they do at rest: all of the blink there (as
            # it was) made a step of the blink's whole move between the corner's column and the next (a post of lid
            # standing at the outer corner)
            wx[:ja] = zc.get("beyondTheCorners", 1.0); wx[jb + 1:] = zc.get("beyondTheCorners", 1.0)
            w_ = np.zeros(len(P))
            w_[both] = col(wx, P[both, 0])
            for base, share in zc["shapes"].items():
                dd = shapes[base + side]
                b_ = before_.get(base, dd)
                dd[both] = b_[both] + (1 - w_[both, None]) * (dd[both] - b_[both])
            lid_rec["endsClose " + side] = dict(lidPointsMoved=int((w_ > 0.02).sum()), shares=zc["shapes"], halfLengthOfTheLaughingEyeMm=round(float(a_), 2),
                                                 ownOpeningInTheMiddleMm=round(float(own[int(np.argmin(np.abs(xs - xm_)))]), 2),
                                                 blinkShareByColumn=[[round(float(x), 1), round(float(w), 2)] for x, w in zip(xs[::2], wx[::2])])
            lid_jobs.append(dict(side=side, c=c, lo=lo, both=both, w=w_, blink=d, depth=col(zl_rest, P[lo, 0]) - P[lo, 2],
                                 rim=lo[np.linalg.norm(P[lo] - c, axis=1) - R_EYE < ld.get("seam", {}).get("liningWithinMm", 1.0)]))
    fitted["lidsSeam"] = lid_rec
    # a fold that lies where the lids leave the skin (the pouch under a laughing eye) is drawn after the lids have moved
    for fo in D["shapeForms"].get("folds", []):
        if fo.get("afterLids"):
            lay_fold(fo)
            for side in ("Left", "Right"):
                nm = fo["shape"] + side
                mv = skin_i[np.linalg.norm(shapes[nm][skin_i], axis=1) > 0]
                Q = off_eyes(P + shapes[nm], mv, rest=P, dip=LID_DIP)
                shapes[nm][mv] = Q[mv] - P[mv]
    # THE LOWER LID STAYS ON THE BALL IN A LAUGH. The cheek's rise comes forward as well as up and took the lower
    # lid's edge with it: in the open laugh the edge stood 6 to 7 mm in front of the ball (a shelf one looked down
    # on, lit from above, and at the ends a fin in front of the upper lid). Now each point of the lower lid keeps,
    # in the shapes named, the distance from the eye's axis it has at rest, wholly at the lid's edge and less the
    # further under the edge it lies at rest (none from lowerHugMm[1] down), so the pouch swells out UNDER an edge
    # that lies on the ball. Then the ends' share of the blink is laid on (see above).
    zc = D["lidForms"].get("endsClose")
    for job in lid_jobs:
        c, lo, both, w_, d = job["c"], job["lo"], job["both"], job["w"], job["blink"]
        h0, h1 = zc["lowerHugMm"]
        # ... and further under the edge where the ends close: there the lower lid has come up by the blink's own
        # move and lies in one surface with the upper lid, and skin standing forward under the seam was a step
        # (2 to 5 mm at the outer end) and a knob at the end of the pouch
        more = zc.get("lowerHugMoreAtTheEndsMm", 0.0) * w_[lo]
        g = smooth01((job["depth"] - h0 - more) / (h1 - h0))
        got = {}
        for base, share in zc["shapes"].items():
            dd = shapes[base + job["side"]]
            Ql = P[lo] + dd[lo]
            rho0 = np.hypot(P[lo, 1] - c[1], P[lo, 2] - c[2])
            rho = np.hypot(Ql[:, 1] - c[1], Ql[:, 2] - c[2])
            rn = np.minimum(rho, rho0 + (rho - rho0) * g)
            got[base] = round(float((rho - rn).max()), 2)
            k_ = (rn / np.maximum(rho, 1e-6))[:, None]
            Ql[:, 1:] = c[1:] + (Ql[:, 1:] - c[1:]) * k_
            dd[lo] = Ql - P[lo]
            dd[both] += share * w_[both, None] * d[both]
            Q = off_eyes(P + dd, both, rest=P, dip=LID_DIP)
            dd[both] = Q[both] - P[both]
            # THE LOWER LID'S RIM AND ITS INSIDE LIE AS NEAR THE BALL IN A LAUGH AS AT REST. They ended 1.0 mm off the
            # ball where they lie 0.4 mm off it at rest (the rule for a shape's straight travel, above), while the
            # skin in front of them kept its distance: a dark line between the lid's edge and the ball under the
            # iris, and beside the corners, where the lid is thin, the inside stood in front of its own skin. Each
            # such point keeps, at the shape's end, the distance from the ball's middle it has at rest (and the
            # clearance over the iris's dome).
            rim = job["rim"]
            if len(rim):
                v = P[rim] + dd[rim] - c
                r = np.linalg.norm(v, axis=1)
                Q = P + dd
                Q[rim] = c + v / r[:, None] * np.minimum(r, np.linalg.norm(P[rim] - c, axis=1))[:, None]
                Q = off_eyes(Q, rim)
                got[base + " rimBroughtInByUpToMm"] = round(float((r - np.linalg.norm(Q[rim] - c, axis=1)).max()), 2)
                dd[rim] = Q[rim] - P[rim]
        lid_rec["lowerLidKeptOnTheBall " + job["side"]] = dict(broughtBackByUpToMm=got)
    # at rest his upper lids lie on the iris (F3): a share of the blink is the rest; a blink at 1 still shuts
    a = ld["restBlink"]
    if a:
        P2 = P + a * (shapes["eyeBlinkLeft"] + shapes["eyeBlinkRight"])
        for nm, d in shapes.items():
            if nm in ("eyeBlinkLeft", "eyeBlinkRight"):
                d *= (1 - a)
            mv = skin_i[np.linalg.norm(d[skin_i], axis=1) > 0]
            if len(mv):
                Q = off_eyes(P2 + d, mv, rest=P2, dip=0.0 if nm in ("eyeBlinkLeft", "eyeBlinkRight") else LID_DIP)
                d[mv] = Q[mv] - P2[mv]
        P = P2
    if D.get("lipsMeet"):
        fitted["lipsMeetAtRest"] = lips_meet(P, shapes["jawOpen"], skin_i)
    MOUTH = D.get("mouth")           # the mouth's inside built from numbers (mouth.py): the template's teeth, gums and tongue are not kept
    if D.get("teethArch") and not MOUTH:
        fitted["teethArch"] = teeth_arch(P, part_k, D["teethArch"], polys)
    # the lower side teeth under the bite: the template carried onto Donnie leaves the tops of the lower side teeth
    # above the lower edge of the upper row (they stand in among the upper teeth), and an open mouth shows them as
    # blocks high beside the tongue. Each column of the lower row is set down until its top is clearMm under the
    # upper row's lower edge; the gum that holds it goes with it, less the further it is from a tooth.
    ub = D.get("lowerTeethUnderTheBite")
    if ub and not MOUTH:
        lt_ = np.where(part_k == "teeth_lower")[0]; ut_ = np.where(part_k == "teeth_upper")[0]
        xs_ = np.arange(0.0, ub["toXMm"] + 0.01, ub["binMm"])
        in_bin = lambda idx, x: idx[np.abs(np.abs(P[idx, 0]) - x) < ub["binMm"]]
        bite = float(np.median([P[in_bin(ut_, x), 2].min() for x in xs_ if x <= ub["biteReadToXMm"] and len(in_bin(ut_, x))]))
        tops = np.array([P[in_bin(lt_, x), 2].max() if len(in_bin(lt_, x)) else -1e9 for x in xs_])
        drop = np.maximum(tops - (bite - ub["clearMm"]), 0.0) * smooth01((xs_ - ub["fromXMm"][0]) / (ub["fromXMm"][1] - ub["fromXMm"][0]))   # the front teeth stay
        for _ in range(ub["evenRounds"]):
            drop = np.maximum(drop, np.convolve(np.pad(drop, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid"))
        fall = lambda idx: np.interp(np.abs(P[idx, 0]), xs_, drop)
        lg_ = np.where((part_k == "gums") & (shapes["jawOpen"][:, 2] < -0.3 * np.abs(shapes["jawOpen"][lt_, 2]).max()))[0]
        nearest = np.full(len(lg_), 1e9)
        for a_ in range(0, len(lt_), 500):
            nearest = np.minimum(nearest, np.linalg.norm(P[lg_][:, None] - P[lt_[a_:a_ + 500]][None], axis=2).min(1))
        wg = 1.0 - smooth01((nearest - ub["gumWholeWithinMm"]) / (ub["gumNoneBeyondMm"] - ub["gumWholeWithinMm"]))
        P[lg_, 2] -= fall(lg_) * wg
        if ub.get("toothByTooth"):                  # each tooth goes down whole, by what its own middle asks (a tooth set down column by column is sheared)
            for pc in pieces_of(lt_, polys):
                P[pc, 2] -= float(np.interp(abs(float(P[pc, 0].mean())), xs_, drop))
        else:
            P[lt_, 2] -= fall(lt_)
        fitted["lowerTeethSetUnderTheBite"] = dict(upperRowsLowerEdgeMm=round(bite, 2), setDownByMmAtX={str(int(x)): round(float(v), 2) for x, v in zip(xs_, drop)},
                                                   gumPointsMoved=int((wg * fall(lg_) > 0.05).sum()))
    only = np.array([""] * len(P), dtype=object)        # a point that is in one tier's file only names the tier
    if MOUTH:
        # how the lower jaw carries what stands on it, shape by shape: read from the template's lower teeth as they
        # stand on Donnie (move = [x, y, z, 1] . X, fitted over all their points), then used for the teeth, the gum
        # and the tongue built here
        lt_ = np.where(part_k == "teeth_lower")[0]
        A_ = np.c_[P[lt_], np.ones(len(lt_))]
        jaw_fit, misfit = {}, {}
        for nm, d in shapes.items():
            if np.abs(d[lt_]).max() < 0.02:
                continue
            X_ = np.linalg.lstsq(A_, d[lt_].astype(float), rcond=None)[0]
            jaw_fit[nm] = X_
            misfit[nm] = round(float(np.linalg.norm(A_ @ X_ - d[lt_], axis=1).max()), 3)
        head_n = int(np.isin(part_k, ["skin", "mouth_interior"]).sum())
        assert np.isin(part_k[:head_n], ["skin", "mouth_interior"]).all(), "the head's points are expected first"
        made_, said_ = mouth_built.build(MOUTH)
        newV = np.vstack([m_["V"] for m_ in made_])
        new_part = np.concatenate([[m_["part"]] * len(m_["V"]) for m_ in made_])
        new_only = np.concatenate([[m_["tier"]] * len(m_["V"]) for m_ in made_])
        new_jaw = np.concatenate([[m_["jaw"]] * len(m_["V"]) for m_ in made_])
        new_front = np.concatenate([m_.get("front", np.zeros(len(m_["V"]))) for m_ in made_])
        new_stays = np.concatenate([m_.get("stays", np.zeros(len(m_["V"]))) for m_ in made_])
        new_follows = np.concatenate([m_.get("follows", np.ones(len(m_["V"]))) for m_ in made_])     # the share of the jaw's move a point takes
        new_polys, at_ = [], head_n
        for m_ in made_:
            new_polys += [tuple(int(i) + at_ for i in f_) for f_ in m_["F"]]
            at_ += len(m_["V"])
        polys = [p_ for p in polys for p_ in [tuple(p)] if max(p_) < head_n] + new_polys
        P = np.vstack([P[:head_n], newV])
        part_k = np.concatenate([part_k[:head_n], new_part])
        only = np.concatenate([only[:head_n], new_only]).astype(object)
        Aj = np.c_[newV[new_jaw], np.ones(int(new_jaw.sum()))]
        for nm in list(shapes):
            add = np.zeros_like(newV)
            if nm in jaw_fit:
                add[new_jaw] = (Aj @ jaw_fit[nm]) * new_follows[new_jaw][:, None]
            shapes[nm] = np.vstack([shapes[nm][:head_n], add]).astype(shapes[nm].dtype)
        tongue = part_k == "tongue"
        # at rest: is any of it inside the head's tissue? (nothing is moved for it: the numbers are set so that none is)
        tris_, lining_ = head_tris(polys, part_k)
        bvh_ = BVHTree.FromPolygons([Vector(v) for v in P], tris_)
        deep_ = {}
        for i in range(head_n, len(P)):
            hit, n, fi, dist = bvh_.find_nearest(Vector(P[i]))
            dep = -float((Vector(P[i]) - hit).dot(n))
            k_ = str(part_k[i]) + (" in the lining" if lining_[fi] else " in skin")
            if dep > 0:
                deep_[k_] = dict(points=deep_.get(k_, dict(points=0))["points"] + 1, deepestMm=round(max(deep_.get(k_, dict(deepestMm=0.0))["deepestMm"], dep), 2))
        fitted["mouth"] = dict(built=said_, theLowerJawsMoveReadFromTheTemplatesLowerTeeth=dict(shapes=len(jaw_fit), worstMisfitMm=max(misfit.items(), key=lambda e: e[1]) if misfit else None),
                               templatePointsDropped=int(len(Vk) - head_n), pointsInsideTissueAtRest=deep_)
    else:
        fitted["teethBroughtOutOfTissueAtRest"] = out_of_lining(P, polys, part_k, D["lipsOffTeeth"]["restClearMm"])
    # the top of the upper gum and the roots of the upper teeth, which no face ever shows, lean back out of the way of
    # the fold of the upper lip: a grin with the lip raised lifts that fold up over them
    gt = D["gumTopLeansBack"]
    up = np.isin(part_k, ["gums", "teeth_upper"]) & (P[:, 2] > gt["fromZ"]) & (P[:, 1] < gt["frontOfY"]) & (not MOUTH)
    P[up, 1] += gt["backMm"] * smooth01((P[up, 2] - gt["fromZ"]) / (gt["fullZ"] - gt["fromZ"]))
    lips = LipsOffTeeth(P, polys, part_k)
    for nm in list(shapes):
        shapes[nm] = lips.settle(nm, lambda sh, d=shapes[nm]: d * sh)
    # tongue moves of our own (the template has none): out, tip up, back up
    ti = np.where(tongue)[0]
    tb = SPEECH["tongue"]
    front = new_front[ti - head_n] if MOUTH else smooth01((b["yFront"] + 0.03 - Vk[ti, 1]) / 0.03)       # 1 at the tip, 0 well back
    own = {}
    # the tongue is the part of the mouth's inside within a box; the floor of that box and its back end are the floor
    # of the mouth and the throat, which stay where they are when the tongue comes out (carried forward with it,
    # they came out through the skin under the chin)
    to = D["tongueOut"]
    stays = new_stays[ti - head_n] if MOUTH else smooth01((Vk[ti, 2] - b["zLow"]) / to["floorStaysOverM"]) * smooth01((b["yBack"] - Vk[ti, 1]) / to["backStaysOverM"])
    wt_out = (0.35 + 0.65 * front) * stays
    for nm, mv, wt in (("tongueOut", tb["outM"], wt_out), ("tongueTip", tb["tipLiftM"], front), ("tongueBack", tb["backLiftM"], 1 - front)):
        o = np.zeros_like(P)
        o[ti] = np.array(mv)[None] * 1000.0 * S * wt[:, None]
        own[nm] = o
    # a tongue comes out of an open mouth: the shape opens the jaw by the least share that lets it past the teeth
    jaw_share = {}
    lt = np.where(part_k == "teeth_lower")[0]
    lipz = skin_i[(P[skin_i, 2] < D["mouthLineMm"] + 1.0) & (P[skin_i, 2] > D["mouthLineMm"] - to["lipBandMm"]) & (np.abs(P[skin_i, 0]) < P[ti, 0].max() + 4.0)
                  & (P[skin_i, 1] < P[lt, 1].min() + 6.0)]
    jm = np.linalg.norm(shapes["jawOpen"][lipz], axis=1)
    lipz = lipz[jm > 0.6 * jm.max()]                                  # the lower lip: what goes down with the jaw
    def tongue_out(sh):
        """out past the lower teeth and over the lower lip: what of it is in front of the back of the lower teeth is
        lifted until its underside clears the tops of those teeth and the top of the lip, less and less further back."""
        jaw_share["kept"] = D["tongueOut"]["opensJaw"] + 0.5 * (1 - sh)
        o = own["tongueOut"] + jaw_share["kept"] * shapes["jawOpen"]
        Q = P + o
        cols = np.arange(-24.0, 24.01, 4.0)
        top = np.full(len(cols), -1e9); back = np.full(len(cols), -1e9); face = np.full(len(cols), -1e9)
        for j, x in enumerate(cols):
            a = lt[np.abs(Q[lt, 0] - x) < 3.0]; l = lipz[np.abs(Q[lipz, 0] - x) < 3.0]
            if len(a):
                top[j] = max(top[j], Q[a, 2].max()); back[j] = Q[a, 1].max(); face[j] = Q[a, 1].min()
            if len(l):
                top[j] = max(top[j], Q[l, 2].max())
        okc = top > -1e8
        top = np.interp(cols, cols[okc], top[okc]); okb = back > -1e8; back = np.interp(cols, cols[okb], back[okb])
        yb = np.interp(Q[ti, 0], cols, back) + to["behindTeethMm"]
        need = np.interp(Q[ti, 0], cols, top) + to["clearMm"] - Q[ti, 2]
        okf = face > -1e8; face = np.interp(cols, cols[okf], face[okf])
        infront = (Q[ti, 1] < np.interp(Q[ti, 0], cols, face) + to["overTeethFromMm"]) & (wt_out > to["comesOutShare"])       # what comes out and has come as far as the teeth's front
        colneed = np.zeros(len(cols))
        for j, x in enumerate(cols):
            u = infront & (np.abs(Q[ti, 0] - x) < 3.0)
            if u.any():
                colneed[j] = max(need[u].max(), 0.0)
        colneed = np.convolve(np.pad(colneed, 1, mode="edge"), [0.25, 0.5, 0.25], mode="valid")
        colneed = np.maximum(colneed, to["evenShare"] * colneed.max())
        lift = float(colneed.max())
        o[ti, 2] += (np.interp(Q[ti, 0], cols, colneed) * smooth01((wt_out - 0.5 * to["comesOutShare"]) / (0.5 * to["comesOutShare"]))
                     * smooth01((yb + to["liftFadeMm"] - Q[ti, 1]) / to["liftFadeMm"]))
        # and whatever of it has come forward and still lies lower than that is brought up onto it: the underside rests on the lip
        Q2 = P[ti] + o[ti]
        short = np.interp(Q2[:, 0], cols, top) + to["clearMm"] - Q2[:, 2]
        came = smooth01((-own["tongueOut"][ti, 1] - to["restsFromMm"][0]) / (to["restsFromMm"][1] - to["restsFromMm"][0]))
        o[ti, 2] += np.where(Q2[:, 1] < yb, np.maximum(short, 0.0) * came, 0.0)
        jaw_share["lift"] = lift
        return o
    mid_z = P[ti, 2].mean()
    own["tongueOut"][ti, 0] += -P[ti, 0] * to["narrow"] * wt_out
    own["tongueOut"][ti, 2] += -(P[ti, 2] - mid_z) * to["flatten"] * wt_out
    shapes["tongueOut"] = lips.settle("tongueOut", tongue_out)
    fitted["tongueOutOpensJawBy"] = round(jaw_share["kept"], 2)
    fitted["tongueOutLiftedOverTeethAndLipMm"] = round(jaw_share["lift"], 2)
    for name, mix in SPEECH["mixes"].items():
        o = np.zeros_like(P)
        for k, w in mix.items():
            o += w * (own[k] if k in own and k != "tongueOut" else shapes.get(k + SPEECH_ONLY, shapes[k]))
        shapes[name] = lips.settle(name, lambda sh, o=o: o * sh)
    for nm in [n for n in shapes if n.endswith(SPEECH_ONLY)]:
        del shapes[nm]
        lips.report.pop(nm, None)
    # The four faces are mixes of shapes, and a mix can lay a lid on the eye where no one shape does. Each face is
    # taken as a whole, its lids are put back off the eyeballs, and what that took goes into the shape named as its
    # carrier, on each side. (Lips against teeth in a mix are dealt with in the mix itself: see presets in donnie.json.)
    wl = smooth01((P[:, 0] + 6.0) / 12.0)                            # 1 on his left (+x), 0 on his right
    settled = {}
    for rnd in range(3):
        for pname, mix in D["presets"].items():
            base = D["presetLidCarriers"].get(pname)
            if not base or not mix:
                continue
            o = np.zeros_like(P)
            for k, w in mix.items():
                o += w * shapes[k]
            c = off_eyes(P + o, skin_i) - P - o
            moved = int((np.abs(c).max(1) > 1e-4).sum())
            settled[pname] = dict(lidPointsMoved=moved, byUpToMm=round(float(np.linalg.norm(c, axis=1).max()), 2), round=rnd)
            if moved:
                for side, ws in (("Left", wl), ("Right", 1.0 - wl)):
                    shapes[base + side] = shapes[base + side] + c * ws[:, None] / mix[base + side]
    fitted["presetLidsSettledInto"] = dict(carriers=D["presetLidCarriers"], lastRound=settled)
    names = templates.shape_names(CFG, "Donnie")
    shapes = {n: shapes[n] for n in names}
    # the skin under the jaw was spread evenly over its outline, so rows that lay folded under the template's chin now
    # lie side by side; each still carried the move of the place it came from, and with the jaw open the neighbours
    # went different ways (a line under the chin in the laugh). Their moves are spread over the same points.
    sr = D.get("underJaw", {}).get("shapesSpreadRounds", 0)
    if sr and "fill" in UNDER_JAW_SPREAD:
        fill, E_, deg_ = (UNDER_JAW_SPREAD[k] for k in ("fill", "E", "deg"))
        spread = {}
        for n in names:
            d0 = shapes[n]
            if np.abs(d0[fill]).max() < 0.05:
                continue
            d = d0.astype(float).copy()
            for _ in range(sr):
                L_ = np.zeros_like(d)
                np.add.at(L_, E_[:, 0], d[E_[:, 1]]); np.add.at(L_, E_[:, 1], d[E_[:, 0]])
                d[fill] += 0.5 * (L_[fill] / deg_[fill, None] - d[fill])
            spread[n] = round(float(np.linalg.norm(d - d0, axis=1).max()), 2)
            shapes[n] = d.astype(d0.dtype)
        fitted["underJawMovesSpread"] = dict(rounds=sr, points=int(len(fill)), shapes=len(spread), mostChangedMm=max(spread.items(), key=lambda e: e[1]) if spread else None)
    # the neck's open edge stands still: every shape's move dies away over the rows above it, so the edge is one level
    # ring in every face and the body's collar meets the same ring whatever the jaw does
    rg = D.get("underJaw", {}).get("ring")
    if rg:
        still = smooth01((P[:, 2] - rg["stillAtMm"]) / (rg["movesFullFromMm"] - rg["stillAtMm"]))
        still[part_k != "skin"] = 1.0
        still[NECK_RING["edge"]] = 0.0
        low = np.where(still < 1.0)[0]
        took = {}
        for n in names:
            d0 = shapes[n]
            m = float(np.linalg.norm(d0[low], axis=1).max()) if len(low) else 0.0
            if m < 0.02:
                continue
            d = d0.copy(); d[low] = d0[low] * still[low, None]
            took[n] = round(float(np.linalg.norm(d - d0, axis=1).max()), 2)
            shapes[n] = d
        fitted["neckRing"]["movesStilled"] = dict(points=int(len(low)), shapes=len(took), mostTakenMm=max(took.items(), key=lambda e: e[1]) if took else None,
                                                   edgeMostMoveMm=round(max(float(np.linalg.norm(shapes[n][NECK_RING["edge"]], axis=1).max()) for n in names), 3))
    # the lips were settled on each shape as it stood then; the shapes named here are looked at once more as they are
    # written, and a point of the tongue or gums that still lies a little inside a lip is brought out of it along the
    # lip's own face (the lip is not moved again: MEASURED, pushing it once more carried it 5.4 mm)
    again = {}
    lo_ = D["lipsOffTeeth"]
    for nm in lo_.get("againAtTheEnd", {}).get("shapes", []):
        d = shapes[nm].astype(float).copy(); took = 0; most = 0.0; left = 0
        for rnd in range(3):
            Q = P + d
            bv = BVHTree.FromPolygons([Vector(v) for v in Q], lips.tris); left = 0
            for i in lips.inner:
                hit, n, fi, dist = bv.find_nearest(Vector(Q[i]))
                dep = -float((Vector(Q[i]) - hit).dot(n))
                if dep > lo_["tolMm"] and not lips.lining[fi]:
                    if dep <= lo_["againAtTheEnd"]["mostMm"]:
                        d[i] += np.array(n) * (dep + lo_["againAtTheEnd"]["clearMm"]); took += 1; most = max(most, dep)
                    else:
                        left += 1
            if not took:
                break
        again[nm] = dict(pointsBroughtOut=took, deepestMm=round(most, 2), pointsLeftDeeperThanMostMm=left)
        if took:
            shapes[nm] = d.astype(shapes[nm].dtype)
    if again:
        fitted["tongueAndGumsBroughtOutOfTheLipAtTheEnd"] = again
    fitted["lipsCarriedOffTeeth"] = lips.report
    # the body's neck (not this file's) stands up inside the head as a column whose front is nb["neckFrontAtYMm"]
    # behind the eye line's origin at the height of the mouth; anything of the mouth behind that would show the
    # neck's skin through the open lips. Everything inside the mouth is therefore drawn in, in depth only, so its
    # back wall ends in front of the column: y' = from + reach * (1 - exp(-(y - from) / reach)) behind `from`.
    nb = D["mouthDepth"]
    inn = np.isin(part_k, ["teeth_upper", "teeth_lower", "gums", "tongue", "mouth_interior"])
    def drawn_in(Q):
        Q = Q.copy()
        y = Q[inn, 1]
        b = y > nb["fromYMm"]
        y[b] = nb["fromYMm"] + nb["reachMm"] * (1 - np.exp(-(y[b] - nb["fromYMm"]) / nb["reachMm"]))
        Q[inn, 1] = y
        return Q
    P0 = P
    P = drawn_in(P0)
    for nm in list(shapes):
        if np.abs(shapes[nm][inn]).max() > 0:
            shapes[nm] = (drawn_in(P0 + shapes[nm]) - P).astype(shapes[nm].dtype)
    fitted["mouthDrawnInFrontOfTheBodysNeck"] = dict(backWallWasAtYMm=round(float(P0[inn, 1].max()), 1), backWallNowAtYMm=round(float(P[inn, 1].max()), 1),
                                                     neckFrontAtYMm=nb["neckFrontAtYMm"])
    return dict(P=P, polys=polys, part=part_k, shapes=shapes, eyeC=eyeC, fitted=fitted, names=names, only=only)


# -------------------------------------------------------------------- colours
def inside_dark(Q, r_):
    """how far a point inside the mouth goes to the dark: by its place front to back (y), and, if `sideMm` is given, by its place off the middle."""
    w_ = smooth01((Q[:, 1] - r_["fromYMm"]) / (r_["toYMm"] - r_["fromYMm"]))
    if r_.get("sideMm"):
        w_ = np.maximum(w_, smooth01((np.abs(Q[:, 0]) - r_["sideMm"][0]) / (r_["sideMm"][1] - r_["sideMm"][0])))
    return r_["share"] * w_


def skin_colours(core):
    P, part = core["P"], core["part"]
    C = np.zeros((len(P), 3))
    for k, name in (("skin", "skin"), ("mouth_interior", "mouth"), ("gums", "gums"), ("tongue", "tongue"), ("teeth_upper", "teeth"), ("teeth_lower", "teeth")):
        C[part == k] = COL[name]
    dk = D.get("insideDarkens")
    if dk:      # THE INSIDE OF THE MOUTH CARRIES ITS OWN DARK: the tongue, the gums and the walls go to the deep colour toward the back
        for k, r_ in dk["parts"].items():
            i_ = np.where(part == k)[0]
            w_ = inside_dark(P[i_], r_)
            C[i_] = C[i_] * (1 - w_[:, None]) + np.array(COL[r_.get("colour", dk["colour"])])[None] * w_[:, None]
    sk = np.where(part == "skin")[0]
    for lobe in D["paint"]:
        c = np.array(lobe["at"]); r = np.array(lobe["radius"])
        for sgn in ((1, -1) if lobe.get("both") else (1,)):
            cc = c * np.array([sgn, 1, 1])
            w = np.exp(-0.5 * (((P[sk] - cc) / r) ** 2).sum(1)) * lobe["strength"]
            C[sk] = C[sk] * (1 - w[:, None]) + np.array(COL[lobe["colour"]])[None] * w[:, None]
    ll = D["eye"].get("lashLine")
    if ll:
        for c in core["eyeC"]:
            h = np.linalg.norm(P[sk] - c, axis=1) - R_EYE
            where = smooth01((P[sk, 2] - ll["aboveMm"]) / ll["overMm"]) * (P[sk, 1] < c[1]) * \
                (1 - smooth01((np.abs(P[sk, 0] - c[0]) - ll.get("fadeFromMm", 99.0)) / ll.get("fadeOverMm", 1.0)))
            for zone in ([ll["band"]] if ll.get("band") else []) + [ll]:       # the band over the edge first, the edge on it
                w = (1 - smooth01((h - zone["fullWithinMm"]) / (zone["withinMm"] - zone["fullWithinMm"]))) * where * zone["strength"]
                C[sk] = C[sk] * (1 - w[:, None]) + np.array(srgb(zone["colour"]))[None] * w[:, None]
    for pl in D["eye"].get("paintLines", []):       # a line on the front view from each eye's middle, as eye.forms
        L = np.array(pl["line"], float)
        for c, sgn in zip(core["eyeC"], (1.0, -1.0) if core["eyeC"][0][0] > 0 else (-1.0, 1.0)):
            q = np.stack([(P[sk, 0] - c[0]) * sgn, P[sk, 2] - c[2]], axis=1)
            best = np.full(len(sk), 1e9); along = np.zeros(len(sk)); run = 0.0
            for a_, b_ in zip(L[:-1], L[1:]):
                ab = b_ - a_; ln = float(np.linalg.norm(ab))
                t = np.clip(((q - a_) @ ab) / (ln * ln), 0, 1)
                d = np.linalg.norm(q - (a_ + t[:, None] * ab), axis=1)
                nearer = d < best
                best = np.where(nearer, d, best); along = np.where(nearer, run + t * ln, along)
                run += ln
            w = np.exp(-0.5 * (best / pl["widthMm"]) ** 2) * pl["strength"] * (P[sk, 1] < c[1]) * \
                smooth01(along / pl.get("fadeEndsMm", 1e-6)) * smooth01((run - along) / pl.get("fadeEndsMm", 1e-6))
            C[sk] = C[sk] * (1 - w[:, None]) + np.array(srgb(pl["colour"]))[None] * w[:, None]
    # the skin of the lips runs on round into the mouth; with the jaw open that inner skin is a wall of the mouth and
    # is as dark as the rest of it. A point of skin is inside if, looking straight out to the front from it, there is
    # skin in the way (the lip itself).
    ins = D["insideOfLips"]
    bx = ins["box"]
    tris = np.array([t for t in tris_of(core["polys"]) if part[t[0]] == "skin" and part[t[1]] == "skin" and part[t[2]] == "skin"])
    bvh = BVHTree.FromPolygons([Vector(p) for p in P], [tuple(int(i) for i in t) for t in tris])
    cand = sk[(np.abs(P[sk, 0]) < bx["xHalf"]) & (P[sk, 2] > bx["z"][0]) & (P[sk, 2] < bx["z"][1]) & (P[sk, 1] < bx["yBehind"])]
    dark = np.array(COL[ins["colour"]])
    n_in = 0
    for i in cand:
        hit, n, fi, dist = bvh.ray_cast(Vector((P[i, 0], P[i, 1] - ins["startMm"], P[i, 2])), Vector((0, -1, 0)), ins["withinMm"])
        if hit is not None:
            w = smooth01((dist - ins["fromMm"]) / ins["overMm"])
            C[i] = C[i] * (1 - w) + dark * w
            n_in += w > 0.5
    core["fitted"]["skinPointsInsideTheLipsPaintedDark"] = int(n_in)
    # the template's gums carry the whole socket of the mouth (roof, back wall, sides). Only the band that holds the
    # teeth is gum; the rest is the dark inside of the mouth.
    so = D["mouthSocket"]
    gm = np.where(part == "gums")[0]
    th = P[np.isin(part, ["teeth_upper", "teeth_lower"])]
    dist = np.sqrt(((P[gm][:, None, :] - th[None, ::so["everyNthToothPoint"], :]) ** 2).sum(2)).min(1)
    w = smooth01((dist - so["gumBandMm"]) / so["fadeMm"])
    C[gm] = C[gm] * (1 - w[:, None]) + np.array(COL[so["colour"]])[None] * w[:, None]
    core["fitted"]["gumPointsPaintedAsTheDarkSocket"] = int((w > 0.5).sum())
    tb = dk.get("tongueBody") if dk and not D.get("mouth") else None
    if tb:      # the tongue's piece ends at the template's box; the tongue's back and top run on in the gums' part. They take the tongue's colour at their place, so no edge is drawn round the tongue
        r_ = dk["parts"]["tongue"]
        w_ = inside_dark(P[gm], r_)
        tcol = np.array(COL["tongue"])[None] * (1 - w_[:, None]) + np.array(COL[r_.get("colour", dk["colour"])])[None] * w_[:, None]
        e_ = tb["edgeMm"]
        wt = smooth01((P[gm, 2] - tb["zMm"][0]) / e_) * smooth01((tb["zMm"][1] - P[gm, 2]) / e_) * smooth01((tb["xHalfMm"] - np.abs(P[gm, 0])) / e_) * smooth01((tb["yBackMm"] - P[gm, 1]) / e_)
        C[gm] = C[gm] * (1 - wt[:, None]) + tcol * wt[:, None]
        core["fitted"]["gumPointsPaintedAsTheTonguesBack"] = int((wt > 0.5).sum())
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
        """The nearest place on the skin. Where that place lies on an edge or a corner that several triangles share,
        all of them are equally near and which one the search names depends on the order the search tree was built in,
        which changes when any point of the skin moves, however far away. The triangle first in the skin's own list
        is taken, so a piece laid here does not move when the lips do."""
        hit, n, fi, dist = self.bvh.find_nearest(Vector(p))
        for h2, n2, f2, d2 in self.bvh.find_nearest_range(Vector(p), dist + 1e-4):
            if f2 < fi and d2 <= dist + 1e-5:
                hit, n, fi = h2, n2, f2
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
    if spec.get("roundCornersMm"):
        # the drawn line is made of straight runs; at each corner the points on the inside of the bend would pile on
        # each other. Round the corners: every place on the line becomes the mean of the places near it.
        step = seg[-1] / (nu - 1)
        k = max(1, int(round(3 * spec["roundCornersMm"] / step)))
        g = np.exp(-0.5 * (np.arange(-k, k + 1) * step / spec["roundCornersMm"]) ** 2); g /= g.sum()
        ext = lambda a: np.r_[2 * a[0] - a[k:0:-1], a, 2 * a[-1] - a[-2:-k - 2:-1]]
        cx, cz = np.convolve(ext(cx), g, mode="valid"), np.convolve(ext(cz), g, mode="valid")
    tx, tz = np.gradient(cx), np.gradient(cz)
    tl = np.hypot(tx, tz); nx, nz = -tz / tl, tx / tl
    # the outline's ends: over the last `tipRoundMm` (the hanging end) and the first `partRoundMm` (at the parting)
    # the strip narrows as a half round does, so the end is a rounded tip and not a square cut
    for key, d_end in (("tipRoundMm", seg[-1] - us), ("partRoundMm", us)):
        if spec.get(key):
            q = np.clip(d_end / spec[key], 0.0, 1.0)
            hh = hh * np.maximum(np.sqrt(1 - (1 - q) ** 2), spec.get("tipLeastShare", 0.1))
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
            if "across" in spec and spec["across"]["periodMm"] >= 3 * seg[-1] / nu:        # strands that run across the strip (a combed mustache, brow hairs)
                ac = spec["across"]
                groove *= 1 + ac["deep"] * math.cos(2 * math.pi * (us[i] + ac.get("slantMm", 0.0) * v) / ac["periodMm"])
            if spec.get("lowerThin"):
                # hairs are rooted at the upper edge and lie down toward the lower one: the piece is thinner there
                edge *= 1 - spec["lowerThin"] * 0.5 * (1 - v * (1.0 if nz[i] >= 0 else -1.0))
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
    # where each point sits in the strand picture: the hairs run across the strip, slanted
    hr = spec.get("hairs", {"tileMm": 30.0, "slantMm": 0.0})
    if "leanDeg" in hr:
        # the hairs' direction is given on the front view: degrees from straight down, the lower end leaning away from
        # the middle of the face, by millimetres along the line. A point of the strip belongs to the hair that crosses
        # the middle line where a straight line through the point in that direction does.
        la = np.array(hr["leanDeg"], float)
        ang = np.radians(np.interp(us, la[:, 0], la[:, 1]))
        side = 1.0 if cx.mean() > 0 else -1.0
        dx, dz = side * np.sin(ang), -np.cos(ang)
        along_t = (dx * tx + dz * tz) / tl; along_n = dx * nx + dz * nz
        ratio = np.clip(along_t / np.where(np.abs(along_n) < 1e-6, 1e-6, along_n), -hr.get("mostSlant", 3.0), hr.get("mostSlant", 3.0))
        uv = np.array([((us[i] - vs[j] * hh[i] * ratio[i]) / hr["tileMm"], vs[j] * hh[i] / 70.0) for i in range(nu) for j in range(nv)])
    else:
        uv = np.array([((us[i] + hr["slantMm"] * vs[j]) / hr["tileMm"], vs[j] * hh[i] / 70.0) for i in range(nu) for j in range(nv)])
    return verts, outward(verts, faces, np.array([0, -1.0, 0])), binds, uv


def lay_pieces(skin, spec, nu, nv):
    """one strip, or with `mirror` the strip and its twin across the middle line, as one piece."""
    V, F, binds, uv = lay_piece(skin, spec, nu, nv)
    if spec.get("mirror"):
        twin = dict(spec); twin["line"] = [[-x, z] for x, z in spec["line"]]
        V2, F2, b2, uv2 = lay_piece(skin, twin, nu, nv)
        F = F + [tuple(i + len(V) for i in f) for f in F2]
        V = np.vstack([V, V2]); binds = binds + b2; uv = np.vstack([uv, uv2 + np.array([0.37, 0.0])])
    return V, F, binds, [[tuple(uv[i]) for i in f] for f in F]


def ride_line(skin, spec, V):
    """A piece that must not stretch (the mustache) is not stuck point by point: it follows a short row of
    places on the upper lip under its own middle line, each of its points taking a smooth mix of the places
    beside it. Its ends, hanging past the corners of the mouth, go with the last places of the row."""
    rl = spec["rideLine"]
    line = np.array(spec["line"], float)
    if spec.get("mirror"):
        line = np.vstack([line[::-1] * np.array([-1, 1]), line])
        line = line[np.argsort(line[:, 0], kind="stable")]         # (a half that starts across the middle line, so the two meet in a groove)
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


def rot_vec(R):
    """a turn as an axis times its angle"""
    ang = math.acos(max(-1.0, min(1.0, (np.trace(R) - 1) / 2)))
    if ang < 1e-9:
        return np.zeros(3)
    ax = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]) / (2 * math.sin(ang))
    return ax * ang


def turn_of(rv):
    ang = float(np.linalg.norm(rv))
    if ang < 1e-9:
        return np.eye(3)
    x, y, z = rv / ang
    K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + math.sin(ang) * K + (1 - math.cos(ang)) * K @ K


def stiff_ride(skin, V, binds, core, spec, nu, nv, floor=0.02):
    """A piece of clay stuck on skin that stretches under it (the mustache on the upper lip). Stuck point by
    point it would stretch with the lip; held as one stiff lump it would slide where the lip stretches. It is
    cut, in thought, into `patches` overlapping lengths from one end to the other; in every shape each length is moved as
    a stiff body (a turn and a step, no change of size) to where the skin under it went, as nearly as a stiff
    body can, and each point takes a smooth mix of the lengths beside it. One length = no stretch at all and the
    most slide; many = less slide, more stretch. Only the points over the upper lip steer; the ends
    that hang past the corners of the mouth go with the last length."""
    f = spec["follow"]
    tri = np.array([b[0] for b in binds]); w = np.array([b[1] for b in binds])
    under = (skin.P[tri] * w[:, :, None]).sum(1)
    steer = ((np.abs(under[:, 0]) <= f["steerHalfSpanMm"]) & (under[:, 2] > D["mouthLineMm"] + f["steerAboveMouthMm"])).astype(float) + 1e-4
    per = nu * nv
    # where each point lies along the piece: 0 at the parting, +1 at the end of the first half, -1 at the end of its twin.
    # The lengths run across the parting, so the two halves never come apart there.
    u = (np.arange(len(V)) % per) // nv / (nu - 1.0) * np.where(np.arange(len(V)) // per == 0, 1.0, -1.0)
    K = f["patches"]
    cen = np.linspace(-f["steerToU"], f["steerToU"], K) if K > 1 else np.array([0.0])
    sig = f["blend"] * (cen[1] - cen[0]) if K > 1 else 1.0
    Wk = np.exp(-0.5 * ((u[:, None] - cen[None, :]) / sig) ** 2) if K > 1 else np.ones((len(V), 1))
    Wk /= Wk.sum(1, keepdims=True)
    Wfit = np.exp(-0.5 * ((u[:, None] - cen[None, :]) / (sig * f.get("fitWide", 1.0))) ** 2) if K > 1 else np.ones((len(V), 1))
    # the mix: hair is rooted in the skin. The row of points along the upper edge of the piece (under the nose) goes
    # with the skin beneath it point by point; the free edge that hangs over the lip goes with the stiff lengths;
    # between the two the share stuck to the skin falls off smoothly. Only over the upper lip: the ends that hang
    # past the corners of the mouth have no root in the skin behind them, which drops with the jaw.
    rooted = np.zeros(len(V))
    if "root" in f:
        ro = f["root"]
        up = np.linspace(-1, 1, nv)[np.arange(len(V)) % nv] * np.where(np.arange(len(V)) // per == 0, 1.0, -1.0)
        across = smooth01((up - ro["freeAt"]) / (ro["rootAt"] - ro["freeAt"])) ** ro.get("power", 1.0)
        on_lip = smooth01((f["steerHalfSpanMm"] + ro.get("pastCornersMm", 0.0) - np.abs(under[:, 0])) / ro["fadeAtCornersMm"]) * \
            smooth01((under[:, 2] - D["mouthLineMm"] - f["steerAboveMouthMm"]) / ro["fadeAtLipEdgeMm"])
        rooted = ro["share"] * (np.ones(len(V)) if ro.get("everywhere") else across * on_lip)
    # hairs: every point of the piece is the far end of a hair. Its root is the point of the same column on the root
    # row (the rows from `rootUp` to the upper edge are their own roots); the columns that hang past the corner of
    # the mouth are rooted in the last column on the lip. The root goes with the skin under it point by point, and
    # the hair from root to end is carried as the stiff lengths carry it (turned, never made longer or shorter).
    hair_root = None; hair_cols = []
    if "hairs" in f:
        hs = f["hairs"]
        hair_root = np.arange(len(V))
        upv = np.linspace(-1, 1, nv)
        for h in range(len(V) // per):
            ups = upv * (1.0 if h == 0 else -1.0)
            jr = min((j for j in range(nv) if ups[j] >= hs["rootUp"]), key=lambda j: ups[j])
            rrow = np.where(ups >= hs["rootUp"], np.arange(nv), jr)
            base = h * per
            on = [c for c in range(nu) if abs(under[base + c * nv + jr, 0]) <= f["steerHalfSpanMm"] - hs.get("cornerInsetMm", 0.0)
                  and under[base + c * nv + jr, 2] > D["mouthLineMm"] + f["steerAboveMouthMm"]]
            c_last = max(on)
            for c in range(nu):
                hair_root[base + c * nv + np.arange(nv)] = base + c * nv + rrow if c <= c_last else base + c_last * nv + np.arange(nv)
            hair_cols.append((base, c_last))
    stuck = None
    if "hairs" in f and "stuck" in f["hairs"]:
        st = f["hairs"]["stuck"]
        # stuck: clay pressed on the lip goes with the skin under it, point by point, by `share`; the rest of the way
        # it is the stiff hair. Over the lip (the columns that have their own roots) that holds for every row. In the
        # columns of the end, past the last root, it holds, by `endShare`, only at the piece's lower edge (the side of the end
        # next the mouth) and not at all from the root row up, so the end's outer side still hangs from the lip as one
        # stiff length while its inner side keeps to the skin by the mouth's corner. Under the mouth's line the
        # share dies away: there the end hangs free of the skin beneath it, which drops with the jaw.
        low = smooth01((under[:, 2] - D["mouthLineMm"] - st["noneUnderMouthLineMm"]) / (st["wholeOverMouthLineMm"] - st["noneUnderMouthLineMm"]))
        up_ = np.linspace(-1, 1, nv)[np.arange(len(V)) % nv] * np.where(np.arange(len(V)) // per == 0, 1.0, -1.0)
        stuck = st["share"] * low
        stuck_end = st.get("endShare", 1.0) * stuck * smooth01((f["hairs"]["rootUp"] - up_) / (f["hairs"]["rootUp"] + 1.0)) ** st.get("endRowPower", 1.0)
    out = {}
    for name, d in core["shapes"].items():
        g = (d[tri] * w[:, :, None]).sum(1)
        if np.abs(g).max() < floor:
            continue
        T = V + g
        X = np.zeros_like(V)
        for k in range(K):
            ww = steer * Wfit[:, k]
            ww = ww / ww.sum()
            a, b = (V * ww[:, None]).sum(0), (T * ww[:, None]).sum(0)
            H = ((V - a) * ww[:, None]).T @ (T - b)
            U, S, Vt = np.linalg.svd(H)
            sgn = np.sign(np.linalg.det(Vt.T @ U.T))
            R = Vt.T @ np.diag([1, 1, sgn]) @ U.T
            X += Wk[:, k][:, None] * ((V - a) @ R.T + b)
        o = (1 - rooted[:, None]) * (X - V) + rooted[:, None] * g
        if hair_root is not None:
            # over the lip a hair turns with the skin about its root: one turn for each column, fitted to the skin
            # under the columns beside it (`turnOverColumns` wide); the ends past the corner hang from the last
            # column on the lip and keep the turn of the stiff lengths
            so = X - V
            o = np.zeros_like(V)
            colno = (np.arange(len(V)) % per) // nv
            for base, c_last in hair_cols:
                sel = np.arange(base, base + per)
                for c in range(c_last + 1):
                    ww = steer[sel] * np.exp(-0.5 * ((colno[sel] - c) / f["hairs"]["turnOverColumns"]) ** 2)
                    ww = ww / ww.sum()
                    a, b = (V[sel] * ww[:, None]).sum(0), (T[sel] * ww[:, None]).sum(0)
                    U, S, Vt = np.linalg.svd(((V[sel] - a) * ww[:, None]).T @ (T[sel] - b))
                    R = Vt.T @ np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]) @ U.T
                    k = base + c * nv + np.arange(nv)
                    o[k] = g[hair_root[k]] + (V[k] - V[hair_root[k]]) @ R.T - (V[k] - V[hair_root[k]])
                    if stuck is not None:
                        o[k] = o[k] + stuck[k][:, None] * (g[k] - o[k])
                k = base + np.arange((c_last + 1) * nv, per)
                if "tipTurnShare" in f["hairs"]:
                    # the end that hangs past the corner: it goes with the root of the last column on the lip and takes
                    # only a share of that column's turn, the share falling from all of it at the corner to `tipTurnShare`
                    # over `tipTurnOverColumns`, so the end hangs down beside the mouth and does not swing out with it
                    r0 = int(hair_root[base + c_last * nv])
                    rv = rot_vec(R)
                    cs = (colno[k] - c_last) / float(f["hairs"].get("tipTurnOverColumns", 6))
                    share = 1 - (1 - f["hairs"]["tipTurnShare"]) * smooth01(cs)
                    rel = V[k] - V[r0]
                    for s_ in np.unique(np.round(share, 3)):
                        m_ = np.round(share, 3) == s_
                        o[k[m_]] = g[r0] + rel[m_] @ turn_of(rv * s_).T - rel[m_]
                else:
                    o[k] = o[hair_root[k]] + so[k] - so[hair_root[k]]
                if stuck is not None:
                    # the first columns past the last root still lie on the lip: there every row keeps to the skin, and
                    # that passes over into the end's own share between `lipToMm` and `endFromMm` from the middle
                    t_ = smooth01((np.abs(under[k, 0]) - st["lipToMm"]) / (st["endFromMm"] - st["lipToMm"])) if "lipToMm" in st else np.ones(len(k))
                    se = stuck[k] * (1 - t_) + stuck_end[k] * t_
                    o[k] = o[k] + se[:, None] * (g[k] - o[k])
        o[np.linalg.norm(o, axis=1) < floor] = 0
        if np.abs(o).max() > 0:
            out[name] = o
    return out


def out_of_skin(skin, V, faces, sh, core, ks):
    """A piece of clay on the skin may not have the skin come out through it in any shape. For every shape that
    moves the skin under the piece, each point of the piece that stood off the skin at rest is looked up against the
    skin as that shape leaves it; where it would lie under the skin, or nearer than `clearMm` (or than it stood at
    rest, if that is less), it is carried out along the skin's normal by what is missing. So that no single point
    is pushed out of its row, each point also takes `spread` of the mean push of the points beside it, `spreadRounds`
    times. Returns what was done, by shape."""
    clear, tol = ks["clearMm"], ks.get("stoodOffOverMm", 0.25)
    stood = np.array([float((p - skin.nearest(p)[0]) @ skin.nearest(p)[1]) for p in V])
    want = np.where(stood > tol, np.minimum(stood, clear), -1e9)
    nb = [[] for _ in range(len(V))]
    for a, b in edges_of(faces)[0]:
        nb[int(a)].append(int(b)); nb[int(b)].append(int(a))
    cnt = np.array([max(len(n_), 1) for n_ in nb]); ii = np.repeat(np.arange(len(V)), [len(n_) for n_ in nb]); jj = np.array([j for n_ in nb for j in n_])
    lo, hi = V.min(0) - 25.0, V.max(0) + 25.0
    near = ((skin.P >= lo) & (skin.P <= hi)).all(1)
    tris = [tuple(int(i) for i in t) for t in skin.tris]
    done = {}
    for name, d in core["shapes"].items():
        if np.abs(d[near]).max() < 0.05:
            continue
        bvh = BVHTree.FromPolygons([Vector(p) for p in skin.P + d], tris)
        o = sh.get(name, np.zeros_like(V)).copy()
        first = None; total = np.zeros(len(V))
        for _ in range(ks["rounds"]):
            need = np.zeros(len(V)); N = np.zeros_like(V)
            for i, p in enumerate(V + o):
                hit, n, fi, dist = bvh.find_nearest(Vector(p))
                N[i] = n
                off = float((Vector(p) - hit).dot(n))
                if off < want[i]:
                    need[i] = want[i] - off
            if first is None:
                first = (int((need > 0).sum()), float(need.max()))
            if need.max() < 1e-3:
                break
            for _ in range(ks.get("spreadRounds", 2)):
                avg = np.zeros(len(V)); np.add.at(avg, ii, need[jj]); avg /= cnt
                need = np.maximum(need, ks.get("spread", 0.7) * avg)
            for _ in range(ks.get("evenWayRounds", 0)):         # one way out for neighbours: a point on the piece's edge and
                avn = np.zeros_like(V); np.add.at(avn, ii, N[jj])  # one in its middle find different normals on the skin
                N = N + avn / cnt[:, None]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
            o = o + N * need[:, None]; total += need
        if first and first[0]:
            sh[name] = o
            done[name] = dict(pointsUnderOrTooNear=first[0], deepestMm=round(first[1] - clear, 2), mostCarriedOutMm=round(float(total.max()), 2))
    return done


def ride_report(skin, V, binds, sh, core, spec, nu, nv):
    """What the mustache is judged by, read off the piece as built. (a) slide: on the rows from the root row to the
    upper edge, over the lip, how far a point parts from the skin under it, the worst over all shapes, and the part
    of that which lies along the skin (the rest is the piece standing further off or nearer). (c) height: from the
    upper edge to the lower edge of each column over the lip, in the open laugh as a share of at rest."""
    f = spec["follow"]; hs = f["hairs"]
    tri = np.array([b[0] for b in binds]); w = np.array([b[1] for b in binds])
    under = (skin.P[tri] * w[:, :, None]).sum(1)
    per = nu * nv; upv = np.linspace(-1, 1, nv)
    rows = np.zeros(len(V), bool); cols_on = []
    for h in range(len(V) // per):
        ups = upv * (1.0 if h == 0 else -1.0)
        jr = min((j for j in range(nv) if ups[j] >= hs["rootUp"]), key=lambda j: ups[j])
        base = h * per
        on = [c for c in range(nu) if abs(under[base + c * nv + jr, 0]) <= f["steerHalfSpanMm"] - hs.get("cornerInsetMm", 0.0)
              and under[base + c * nv + jr, 2] > D["mouthLineMm"] + f["steerAboveMouthMm"]]
        for c in on:
            rows[base + c * nv + np.where(ups >= hs["rootUp"])[0]] = True
            top, low = (nv - 1, 0) if h == 0 else (0, nv - 1)
            cols_on.append((base + c * nv + top, base + c * nv + low))
    worst = (None, 0.0, 0.0); over = {}
    for name, d in core["shapes"].items():
        o = sh.get(name)
        if o is None:
            continue
        g = (d[tri] * w[:, :, None]).sum(1)
        Q = skin.P + d
        a_, b_, c_ = Q[tri[:, 0]], Q[tri[:, 1]], Q[tri[:, 2]]
        nrm = np.cross(b_ - a_, c_ - a_); nrm /= np.linalg.norm(nrm, axis=1)[:, None] + 1e-12     # the skin's normal under each point, in this shape
        dif = (o - g)[rows]
        full = np.linalg.norm(dif, axis=1)
        along = np.linalg.norm(dif - (dif * nrm[rows]).sum(1)[:, None] * nrm[rows], axis=1)
        if along.max() > 1.0:
            over[name] = round(float(along.max()), 2)
        if along.max() > worst[1]:
            worst = (name, float(along.max()), float(full.max()))
    out = dict(rootRowsToUpperEdge=dict(points=int(rows.sum()), worstSlideAlongTheSkinMm=round(worst[1], 2), shape=worst[0], thatShapesWorstPartingInAllMm=round(worst[2], 2), shapesOver1Mm=over))
    mix = D["presets"]["open laugh"]
    o = sum(wt * sh[n] for n, wt in mix.items() if wt and n in sh)
    a = np.array([c[0] for c in cols_on]); b = np.array([c[1] for c in cols_on])
    rest_h = np.linalg.norm(V[a] - V[b], axis=1); laugh_h = np.linalg.norm(V[a] + o[a] - V[b] - o[b], axis=1)
    ratio = laugh_h / rest_h
    out["heightInTheOpenLaughOverAtRest"] = dict(columnsOverTheLip=len(a), least=round(float(ratio.min()), 3), most=round(float(ratio.max()), 3), mean=round(float(ratio.mean()), 3))
    return out


# ------------------------------------------------------------------------ hair
class HairFlow:
    """where a point of the hair sits in the flow of the strands. A strand is where the hair meets a flat sheet
    hinged on a line. Two such lines are used: one through the head, from the root of the fringe back and down
    (sides, top and back: the strands sweep back and hang), and one in the air in front of the face (the roll:
    the strands rise out of its lower edge and fan a little). Between the two the count is mixed smoothly, so
    there is no seam and no whorl. The same numbers lay the strand picture on the hair."""

    def __init__(self):
        f = D["hair"]["flow"]
        self.f = f
        self.e1 = np.array([1.0, 0.0, 0.0])
        self.lines = []
        for key in ("through", "front"):
            a = np.array(f[key]["axis"], float); a /= np.linalg.norm(a)
            self.lines.append((np.array(f[key]["from"], float), a, np.cross(a, self.e1), f[key]["tilesRound"]))
        self.locks_per_tile = f["locksPerTile"]; self.tile_mm = f["tileAlongMm"]

    def _round(self, V, k):
        p0, a, e2, tiles = self.lines[k]
        w = V - p0
        t = w @ a
        perp = w - t[:, None] * a[None]
        return np.arctan2(perp @ self.e1, -(perp @ e2)) / (2 * math.pi) * tiles, t

    def at(self, V):
        """(which strand, counted in repeats of the picture; how far along, mm)"""
        u0, t = self._round(V, 0)
        u1, _ = self._round(V, 1)
        m = self.f["mix"]
        w = smooth01((V[:, 1] - m["frontAtY"]) / (m["throughAtY"] - m["frontAtY"]))
        w = np.maximum(w, smooth01((np.abs(V[:, 0]) - m["frontWithinX"][0]) / (m["frontWithinX"][1] - m["frontWithinX"][0])))
        return (1 - w) * u1 + w * u0, t

    def uv(self, V, faces):
        u, t = self.at(V)
        return [[(float(u[i]), float(t[i]) / self.tile_mm) for i in fc] for fc in faces]


def strand_picture(path, px=512):
    """the strands as a normal map that repeats: 16 strands across, bundled 4 and 2 to a lock, finer hairs on top;
    each wanders a little along its length. Written as a PNG and kept in the file."""
    sp = D["hair"]["strandPicture"]
    rng = np.random.default_rng(7)
    u = (np.arange(px) + 0.5) / px; v = (np.arange(px) + 0.5) / px
    U, Vv = np.meshgrid(u, v)
    h = np.zeros((px, px))
    # every strand wanders a little sideways along its length, the fine ones with the lock they lie in; the wander
    # is a few hundredths of the repeat so a strand never turns more than a few degrees off the flow
    wander = sum(a_ * np.sin(2 * math.pi * (j * Vv + m * U + rng.uniform())) for j, m, a_ in sp["wander"])
    # the strands are not all one width: the count across is squeezed here and spread there, the same for every
    # layer, so fine hairs stay inside their lock
    Uw = U + sum(b_ * np.sin(2 * math.pi * (n_ * U + rng.uniform())) for n_, b_ in sp["uneven"])
    which = []
    for k, deep, sharp in sp["layers"]:
        own = sp["ownSwing"] * sum(np.sin(2 * math.pi * (j * Vv + rng.integers(1, 4) * U + rng.uniform())) / j for j in (1, 2))
        vary = 1 + 0.3 * np.sin(2 * math.pi * (U * rng.integers(1, 4) + Vv * rng.integers(1, 3) + rng.uniform()))
        h += deep * vary * np.abs(np.cos(math.pi * k * (Uw + wander) + own)) ** sharp
        which.append((k, np.rint(k * (Uw + wander) + own / math.pi).astype(int) % k))   # which strand of this layer
    mm_px = sp["tileAcrossMm"] / px, sp["tileAlongMm"] / px
    du = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * mm_px[0])
    dv = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * mm_px[1])
    n = np.stack([-du, -dv, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    img = bpy.data.images.new("donnie_hair_strands", px, px, alpha=False, is_data=True)
    rgba = np.ones((px, px, 4), np.float32); rgba[..., :3] = n * 0.5 + 0.5
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = path; img.file_format = "PNG"; img.save()
    img.colorspace_settings.name = "Non-Color"
    sc = sp.get("colour")
    if not sc:
        return img, None
    # the strands' colour: a strand's crown is lighter than the groove beside it. A grey picture that the piece's
    # own colour (its points' colour, which is the crown's) is multiplied by: 1 on the crowns, darkTimes / lightTimes
    # in the grooves. It repeats with the normal map and lies on the same strands.
    hn = (h - h.min()) / (h.max() - h.min())
    m = sc["darkTimes"] + (sc["lightTimes"] - sc["darkTimes"]) * hn ** sc["gamma"]
    # and the strands are not all one colour: each lock, and each strand in it, is a little lighter or darker than
    # its neighbour; the step from one to the next falls in the groove between them. Its own dice, so the normal
    # map's are left as they were.
    dice = np.random.default_rng(sc.get("seed", 11))
    for (k, idx), span in zip(which, sc.get("strandTimes", [])):
        m = m * dice.uniform(span[0], span[1], k)[idx]
    m = m / np.median(m)                       # the middle strand keeps the piece's own colour
    STRAND_GAIN["times"] = float(m.max())      # what the points carry: the lightest strand's colour
    m = m / m.max()
    enc = np.where(m <= 0.0031308, m * 12.92, 1.055 * m ** (1 / 2.4) - 0.055)
    tint = bpy.data.images.new("donnie_hair_strand_colour", px, px, alpha=False)
    rgba = np.ones((px, px, 4), np.float32); rgba[..., :3] = enc[..., None]
    tint.pixels.foreach_set(rgba.ravel())
    tint.filepath_raw = path[:-4] + "-colour.jpg"; tint.file_format = "JPEG"; tint.save(quality=sc["jpegQuality"])
    return img, tint


def rod_picture(name, path, hr, px=256):
    """a piece's own strands: `rods` rolls of clay side by side across one repeat (`tileMm`), each a round crown with
    a sharp groove between it and the next, straight along their length. The repeat's width in mm is known, so the
    normal map holds the rolls' true slopes. With it a grey picture the points' colour is multiplied by (1 on the
    crown, `grooveTimes` in the groove). Both are a few rows tall and are kept in the file."""
    rd = hr["rods"]
    k = int(rd["across"]); rng = np.random.default_rng(rd.get("seed", 5))
    wd = 1 + rd.get("unevenShare", 0.0) * rng.uniform(-1, 1, k); wd = wd / wd.sum()            # each roll's share of the repeat
    edge = np.concatenate([[0.0], np.cumsum(wd)])
    u = (np.arange(px) + 0.5) / px
    i = np.clip(np.searchsorted(edge, u) - 1, 0, k - 1)
    t = (u - edge[i]) / wd[i] * 2 - 1                                                         # -1 .. 1 across its roll
    high = rd["deepMm"] * (1 + rd.get("unevenDeep", 0.0) * rng.uniform(-1, 1, k))[i]
    h = high * (1 - np.abs(t) ** rd["round"])
    mm_px = hr["tileMm"] / px
    du = (np.roll(h, -1) - np.roll(h, 1)) / (2 * mm_px)
    n = np.stack([-du, np.zeros(px), np.ones(px)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    rows = 8
    img = bpy.data.images.new(f"donnie_{name}_rods", px, rows, alpha=False, is_data=True)
    rgba = np.ones((rows, px, 4), np.float32); rgba[..., :3] = (n * 0.5 + 0.5)[None]
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = path; img.file_format = "PNG"; img.save()
    img.colorspace_settings.name = "Non-Color"
    m = rd["grooveTimes"] + (1 - rd["grooveTimes"]) * (h / h.max()) ** rd.get("gamma", 1.0)
    m = m * (1 + rd.get("unevenColour", 0.0) * rng.uniform(-1, 1, k))[i]
    m = m / np.median(m)
    STRAND_GAIN[name] = float(m.max())
    m = m / m.max()
    enc = np.where(m <= 0.0031308, m * 12.92, 1.055 * m ** (1 / 2.4) - 0.055)
    tint = bpy.data.images.new(f"donnie_{name}_rod_colour", px, rows, alpha=False)
    rgba = np.ones((rows, px, 4), np.float32); rgba[..., :3] = enc[None, :, None]
    tint.pixels.foreach_set(rgba.ravel())
    tint.filepath_raw = path[:-4] + "-colour.png"; tint.file_format = "PNG"; tint.save()
    return img, tint


class FaceRelief:
    """The marks in the clay of the face, kept in the file as a normal map that rides the skin: the grain, the dents
    of thumbs and the strokes of a tool, and the creases (lid fold, lower lid, nose to mouth, second chin). The skin
    is unrolled round an upright axis through the head; the front half-and-more of the turn (the face and ears) gets
    most of the picture's width, the back, which the hair covers, the rest."""

    def __init__(self, skin, eyeC, path, tier):
        fr = D["faceRelief"]
        self.fr = fr
        self.W, self.H = fr["px"][tier]
        self.yc = fr["axisYMm"]; self.z0, self.z1 = fr["zSpanMm"]
        self.front = math.radians(fr["frontDeg"]); self.share = fr["frontShare"]
        self.mm_u = self.front * 2 * fr["nominalRadiusMm"] / (self.share * self.W)      # one picture point, in mm, on the face
        self.mm_v = (self.z1 - self.z0) / self.H
        h = self.height(skin, eyeC)
        du = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * self.mm_u)
        dv = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * self.mm_v)
        n = np.stack([-du, -dv, np.ones_like(h)], -1)
        n /= np.linalg.norm(n, axis=-1, keepdims=True)
        img = bpy.data.images.new("donnie_face_marks", self.W, self.H, alpha=False, is_data=True)
        rgba = np.ones((self.H, self.W, 4), np.float32); rgba[..., :3] = n * 0.5 + 0.5
        img.pixels.foreach_set(rgba.ravel())
        img.filepath_raw = path; img.file_format = "JPEG"; img.save(quality=fr["jpegQuality"])
        img.colorspace_settings.name = "Non-Color"
        self.image = img
        self.steepest = float(np.degrees(np.arctan(np.hypot(du, dv).max())))

    def uv(self, Pm):
        th = np.arctan2(Pm[:, 0], -(Pm[:, 1] - self.yc))                 # 0 straight ahead, plus toward his left
        a = np.abs(th)
        f = np.where(a <= self.front, a / self.front * self.share / 2,
                     self.share / 2 + (a - self.front) / (math.pi - self.front) * (1 - self.share) / 2)
        return np.stack([0.5 + np.sign(th) * f, (Pm[:, 2] - self.z0) / (self.z1 - self.z0)], 1)

    def height(self, skin, eyeC):
        fr, W, H = self.fr, self.W, self.H
        rng = np.random.default_rng(fr["seed"])
        fu = np.fft.fftfreq(W, d=self.mm_u)[None, :]; fv = np.fft.fftfreq(H, d=self.mm_v)[:, None]
        k = np.hypot(fu, fv)
        h = np.zeros((H, W))
        for size, rms in fr["grain"]:                                  # lumps of one size: noise kept in a band round 1/size
            spec = np.fft.fft2(rng.standard_normal((H, W))) * np.exp(-0.5 * ((k - 1.0 / size) * size / 0.45) ** 2)
            g = np.real(np.fft.ifft2(spec))
            h += g / g.std() * rms
        ys, xs = np.mgrid[0:H, 0:W]

        def stamp(cu, cv, half_u, half_v, fn):
            """fn(du_mm, dv_mm) -> height, laid on a window round (cu, cv) in picture points; wraps round the turn."""
            a0, a1 = int(cu - half_u), int(cu + half_u) + 1; b0, b1 = max(int(cv - half_v), 0), min(int(cv + half_v) + 1, H)
            if b1 <= b0:
                return
            xx = np.arange(a0, a1); yy = np.arange(b0, b1)
            X, Y = np.meshgrid((xx - cu) * self.mm_u, (yy - cv) * self.mm_v)
            return yy[:, None], (xx % W)[None, :], fn(X, Y)
        th = fr["thumbs"]
        for _ in range(th["count"]):                                   # a thumb pressed in: a shallow oval dish with a soft rim
            cu = rng.uniform(0.5 - self.share / 2, 0.5 + self.share / 2) * W; cv = rng.uniform(0.05, 0.95) * H
            a = rng.uniform(*th["sizeMm"]) / 2; b = a * rng.uniform(0.6, 0.9); ang = rng.uniform(0, math.pi)
            def dish(X, Y, a=a, b=b, ang=ang):
                xr = X * math.cos(ang) + Y * math.sin(ang); yr = -X * math.sin(ang) + Y * math.cos(ang)
                r = np.sqrt((xr / a) ** 2 + (yr / b) ** 2)
                return -th["deepMm"] * np.exp(-0.5 * (r / 0.55) ** 2) + th["rimMm"] * np.exp(-0.5 * ((r - 1.0) / 0.22) ** 2)
            got = stamp(cu, cv, 1.6 * a / self.mm_u, 1.6 * a / self.mm_v, dish)
            if got:
                h[got[0], got[1]] += got[2]
        tl = fr["tools"]
        for _ in range(tl["count"]):                                   # the stroke of a tool: a short straight groove, deepest in its middle
            cu = rng.uniform(0.5 - self.share / 2, 0.5 + self.share / 2) * W; cv = rng.uniform(0.05, 0.95) * H
            L = rng.uniform(*tl["lengthMm"]) / 2; ang = rng.uniform(0, math.pi)
            def stroke(X, Y, L=L, ang=ang):
                xr = X * math.cos(ang) + Y * math.sin(ang); yr = -X * math.sin(ang) + Y * math.cos(ang)
                return -tl["deepMm"] * np.exp(-0.5 * (yr / tl["widthMm"]) ** 2) * np.clip(1 - (xr / L) ** 2, 0, 1)
            got = stamp(cu, cv, 1.1 * L / self.mm_u, 1.1 * L / self.mm_v, stroke)
            if got:
                h[got[0], got[1]] += got[2]
        # creases, drawn on the front view and carried onto the skin: each a groove along a line, never deeper where two cross
        groove = np.zeros((H, W))
        self.creases = []
        for cr in fr["creases"]:
            for sgn in ((1, -1) if cr.get("both") else (1,)):
                line = np.array(cr["line"], float)
                if cr.get("fromEye"):
                    line = line + np.array([eyeC[0][0], eyeC[0][2]])
                line = line * np.array([sgn, 1])
                seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
                tt = np.arange(0, seg[-1], 0.3)
                lx, lz = np.interp(tt, seg, line[:, 0]), np.interp(tt, seg, line[:, 1])
                ends = np.clip(np.minimum(tt, seg[-1] - tt) / cr.get("fadeEndsMm", 4.0), 0, 1)
                laid = 0
                for x, z, e in zip(lx, lz, ends):
                    hit, n_, fi = skin.from_front(x, z)
                    if hit is None:
                        continue
                    laid += 1
                    c = self.uv(hit[None])[0]
                    rr = max(math.hypot(hit[0], hit[1] - self.yc), 30.0)
                    mmu = self.mm_u * rr / fr["nominalRadiusMm"]         # one picture point across, in mm, at this place
                    wdt = cr["widthMm"]
                    got = stamp(c[0] * W, c[1] * H, 3 * wdt / mmu, 3 * wdt / self.mm_v,
                                lambda X, Y, k_=mmu / self.mm_u, wdt=wdt, e=e: cr["deepMm"] * e * np.exp(-0.5 * ((X * k_) ** 2 + Y ** 2) / wdt ** 2))
                    if got:
                        groove[got[0], got[1]] = np.maximum(groove[got[0], got[1]], got[2])
                self.creases.append(dict(what=cr["what"], side=int(sgn), lengthMm=round(float(seg[-1]), 1), placesLaid=laid, deepMm=cr["deepMm"], widthMm=cr["widthMm"]))
        return h - groove


def lips_picture(marks, core, path):
    """The lips' colour, kept in the file as the skin's colour picture: the points' colour (the skin's) is multiplied
    by it, as the hair's is by its strands. It lies on the same unrolling as the marks of the face, so it is as sharp
    as that picture's points (about 0.4 mm), not as the mesh (3 mm at the lips), and it rides the skin when the face
    moves. The lips are drawn on the front view: the upper lip between `upperTop` and the line where the lips meet,
    the lower lip between that line and `lowerBottom`; their colour ends at those edges over `edgeMm`; the meeting
    line is dark. The line is not drawn by hand: it is where, seen from the front, the skin that goes down with the
    jaw begins. Every triangle of the head near the mouth is filled point by point of the picture from its own
    place at rest, the ones that face the front last."""
    lp = D.get("lipsPaint")
    if not lp:
        return None, None
    P, part, polys = core["P"], core["part"], core["polys"]
    W, H = marks.W, marks.H
    corner = lp["cornerXMm"]
    head = np.isin(part, ["skin", "mouth_interior"])
    tris = np.array([t for t in tris_of(polys) if head[t[0]] and head[t[1]] and head[t[2]]])
    sk = part == "skin"
    skin_tris = tris[sk[tris].all(1)]
    bvh = BVHTree.FromPolygons([Vector(p) for p in P], [tuple(int(i) for i in t) for t in skin_tris])
    jaw = np.linalg.norm(core["shapes"]["jawOpen"], axis=1)
    near = sk & (np.abs(P[:, 0]) < corner) & (np.abs(P[:, 2] - D["mouthLineMm"]) < 8) & (P[:, 1] < -18)
    half = 0.5 * jaw[near].max()
    # the meeting line, column by column: going down the front view, the first place where the skin seen is the lower lip's
    xs = np.arange(0.0, corner + 1e-6, 1.0); zs = np.arange(D["mouthLineMm"] + 6, D["mouthLineMm"] - 8, -0.05)
    line = []
    for x in xs:
        found = []
        for sx in ((x, -x) if x else (x,)):
            for z in zs:
                hit, n, fi, _ = bvh.ray_cast(Vector((sx, -400.0, z)), Vector((0, 1, 0)))
                if hit is not None and jaw[skin_tris[fi]].mean() > half:
                    found.append(z)
                    break
        if found:
            line.append((x, float(np.mean(found))))
    line = np.array(line)
    k = np.ones(5) / 5                                              # a clay line, not a row of steps
    line[:, 1] = np.convolve(np.r_[line[4:0:-1, 1], line[:, 1], line[-1:-5:-1, 1]], k, mode="same")[4:-4]
    top = np.array(lp["upperTop"], float); bot = np.array(lp["lowerBottom"], float)
    z_corner = float(line[-1, 1])
    top = np.vstack([top[top[:, 0] < corner - 1], [corner, z_corner]]); bot = np.vstack([bot[bot[:, 0] < corner - 1], [corner, z_corner]])

    def both_sides(c):
        return np.vstack([c[::-1] * np.array([-1, 1]), c[1:] if c[0, 0] == 0 else c])

    def dist(q, c):
        """nearest distance from the places q [x, z] to the bent line c"""
        best = np.full(len(q), 1e9)
        for a_, b_ in zip(c[:-1], c[1:]):
            ab = b_ - a_; ln2 = float(ab @ ab)
            t = np.clip(((q - a_) @ ab) / ln2, 0, 1)
            best = np.minimum(best, np.linalg.norm(q - (a_ + t[:, None] * ab), axis=1))
        return best
    def fine(c):
        """a point every half millimetre across, the bends rounded (mirrored at the middle, held at the corner)"""
        x = np.arange(0.0, c[-1, 0] + 1e-6, 0.5)
        z = np.interp(x, c[:, 0], c[:, 1])
        for _ in range(2):
            pad = np.r_[z[4:0:-1], z, 2 * z[-1] - z[-2:-6:-1]]
            z = np.r_[np.convolve(pad, np.ones(5) / 5, mode="same")[4:-4][:-1], z[-1]]
        return np.stack([x, z], 1)
    top_f, bot_f, line_f = fine(top), fine(bot), line
    edge = np.vstack([both_sides(top_f), both_sides(bot_f)[::-1]])
    top_b, bot_b, line_b = both_sides(top_f), both_sides(bot_f), both_sides(line_f)
    skin_c = np.array(COL["skin"])
    r_up, r_lo, r_line = (np.minimum(np.array(srgb(lp[k_])) / skin_c, 1.0) for k_ in ("upperColour", "lowerColour", "lineColour"))
    r_lo_edge = np.minimum(np.array(srgb(lp.get("lowerColourAtItsLowerEdge", lp["lowerColour"]))) / skin_c, 1.0)
    across = np.array(lp.get("lineStrengthAcross", [[0, 1.0]]), float)   # where the lips press less the fold itself is dark: the drawn line is weaker there
    turn_from = lp.get("lowerColourTurnsFrom", 0.0)                 # share of the way down the lower lip where its colour begins to turn

    def paint(q):
        ax = np.abs(q[:, 0]); z = q[:, 1]
        zt = np.interp(ax, top_f[:, 0], top_f[:, 1]); zb = np.interp(ax, bot_f[:, 0], bot_f[:, 1]); zl = np.interp(ax, line_f[:, 0], line_f[:, 1])
        inside = (ax < corner) & (z < zt) & (z > zb)
        d = np.minimum(dist(q, top_b), dist(q, bot_b))
        w = smooth01(0.5 + np.where(inside, d, -d) / lp["edgeMm"])
        upper = z > zl
        down = smooth01((np.clip((zl - z) / np.maximum(zl - zb, 1e-6), 0, 1) - turn_from) / max(1 - turn_from, 1e-6))
        lower = r_lo[None] + down[:, None] * (r_lo_edge - r_lo)[None]
        f = 1 + w[:, None] * (np.where(upper[:, None], r_up[None], lower) - 1)
        dl = dist(q, line_b)
        ends = 1 - smooth01((ax - (corner - lp["lineFadeAtCornerMm"])) / lp["lineFadeAtCornerMm"])
        wl = (1 - smooth01((dl - lp["lineHalfMm"]) / lp["lineSoftMm"])) * lp["lineStrength"] * np.interp(ax, across[:, 0], across[:, 1])
        wl = np.maximum(wl, upper * lp["shadeOverLineStrength"] * np.exp(-np.maximum(z - zl, 0) / lp["shadeOverLineMm"]) * w) * ends
        return f * (1 - wl[:, None]) + r_line[None] * wl[:, None]

    pic = np.ones((H, W, 3))
    uv = marks.uv(P) * np.array([W, H])
    reach = corner + 8
    sel = (np.abs(P[tris][:, :, 0]).min(1) < reach) & (P[tris][:, :, 2].max(1) > bot[:, 1].min() - 6) & (P[tris][:, :, 2].min(1) < top[:, 1].max() + 6) & (P[tris][:, :, 1].min(1) < -15)
    cand = tris[sel]
    nrm = np.cross(P[cand[:, 1]] - P[cand[:, 0]], P[cand[:, 2]] - P[cand[:, 0]])
    filled = 0
    for t in cand[np.argsort(-nrm[:, 1] / np.maximum(np.linalg.norm(nrm, axis=1), 1e-9), kind="stable")]:     # facing the front last
        a_, b_, c_ = uv[t]
        j0, j1 = int(np.floor(min(a_[0], b_[0], c_[0]) - 1)), int(np.ceil(max(a_[0], b_[0], c_[0]) + 1))
        i0, i1 = max(int(np.floor(min(a_[1], b_[1], c_[1]) - 1)), 0), min(int(np.ceil(max(a_[1], b_[1], c_[1]) + 1)), H - 1)
        if j1 - j0 > W // 4:
            continue
        jj, ii = np.meshgrid(np.arange(j0, j1 + 1), np.arange(i0, i1 + 1))
        px = np.stack([jj.ravel() + 0.5, ii.ravel() + 0.5], 1)
        v0, v1 = b_ - a_, c_ - a_
        den = v0[0] * v1[1] - v0[1] * v1[0]
        if abs(den) < 1e-9:
            continue
        v2 = px - a_
        l1 = (v2[:, 0] * v1[1] - v2[:, 1] * v1[0]) / den; l2 = (v0[0] * v2[:, 1] - v0[1] * v2[:, 0]) / den
        l0 = 1 - l1 - l2
        m = (l0 > -0.35) & (l1 > -0.35) & (l2 > -0.35)                 # a little over the triangle's edge: no point of the picture is left between two
        if not m.any():
            continue
        q3 = l0[m, None] * P[t[0]] + l1[m, None] * P[t[1]] + l2[m, None] * P[t[2]]
        pic[ii.ravel()[m], jj.ravel()[m] % W] = paint(q3[:, [0, 2]])
        filled += int(m.sum())
    enc = np.where(pic <= 0.0031308, pic * 12.92, 1.055 * pic ** (1 / 2.4) - 0.055)
    img = bpy.data.images.new("donnie_face_colour", W, H, alpha=False)
    rgba = np.ones((H, W, 4), np.float32); rgba[..., :3] = enc
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = path; img.file_format = "JPEG"; img.save(quality=lp["jpegQuality"])
    rec = dict(meetingLine=[[round(float(x), 1), round(float(z), 2)] for x, z in line[::3]], cornerAt=[corner, round(z_corner, 2)],
               pictureOnePointIsMm=[round(marks.mm_u, 3), round(marks.mm_v, 3)], trianglesFilled=int(len(cand)), pointsOfThePictureNotWhite=int((pic.min(2) < 0.995).sum()))
    return img, rec


def lay_uv(ob, corners):
    me = ob.data
    layer = me.uv_layers.new(name="UVMap")
    flat = np.zeros(len(me.loops) * 2)
    for p in me.polygons:
        for k, li in enumerate(p.loop_indices):
            flat[2 * li], flat[2 * li + 1] = corners[p.index][k]
    layer.data.foreach_set("uv", flat)


def build_hair(nth, nz, skin, voxel, most):
    """The hair as one lump of clay, carved. First a closed lump: at each height the rounded outline measured on
    both sheets. Then the face is cut out of it along P3's hairline (temple, sideburn, behind the ear, the front
    of the mullet) and a hole is cut for each ear. The carved lump is re-skinned evenly, its cut edges are laid
    down onto the skin (thin at the hairline, thicker going back), strands are pressed in, and what lies inside
    the head is dropped."""
    hp = D["hair"]
    H = np.array(hp["slices"], float)          # z, halfwidth, front depth, back depth
    H = H[np.argsort(H[:, 0])]
    zs = np.linspace(H[-1, 0], H[0, 0], nz)
    a = np.interp(zs, H[:, 0], H[:, 1]); f = np.interp(zs, H[:, 0], H[:, 2]); b = np.interp(zs, H[:, 0], H[:, 3])
    f = np.where(zs < hp["rollFromMm"], np.minimum(f, hp["lumpFrontMm"]), f)       # under the roll the lump comes forward of the hairline; the cut sets the edge
    off = -R_T + DSHIFT                      # depth from the cornea -> y
    half = nth // 2
    verts = []
    for k in range(nz):
        z = zs[k]
        ym = f[k] + 0.5 * (b[k] - f[k])
        th = np.linspace(-math.pi / 2, math.pi / 2, 400)
        n_ = hp["squareMullet"] + (hp["squareTop"] - hp["squareMullet"]) * float(smooth01((z + 90.0) / 60.0))
        c, s_ = np.cos(th), np.sin(th)
        rx = a[k] * np.abs(c) ** (2 / n_)
        ry = ym + np.where(s_ > 0, b[k] - ym, ym - f[k]) * np.sign(s_) * np.abs(s_) ** (2 / n_)
        seg = np.r_[0, np.cumsum(np.hypot(np.diff(rx), np.diff(ry)))]
        u = np.linspace(0, seg[-1], half + 1)
        X, Y = np.interp(u, seg, rx), np.interp(u, seg, ry) + off
        for i in range(half + 1):
            verts.append((X[i], Y[i], z))
        for i in range(half - 1, 0, -1):
            verts.append((-X[i], Y[i], z))
    nring = 2 * half
    cy0 = float(np.mean([v[1] for v in verts[:nring]]))
    base = len(verts)
    dome = hp["dome"]
    for share, lift in dome:
        for i in range(nring):
            x, y, z = verts[i]
            verts.append((x * share, cy0 + (y - cy0) * share, z + lift))
    top = len(verts); verts.append((0.0, cy0, zs[0] + dome[-1][1] + 0.4))
    bot = len(verts); verts.append((0.0, float(np.mean([v[1] for v in verts[(nz - 1) * nring:nz * nring]])), zs[-1]))
    faces = []
    for k in range(nz - 1):
        for i in range(nring):
            j = (i + 1) % nring
            faces.append((k * nring + i, k * nring + j, (k + 1) * nring + j, (k + 1) * nring + i))
    ring_of = [0] + [base + q * nring for q in range(len(dome))]
    for q in range(len(dome)):
        for i in range(nring):
            j = (i + 1) % nring
            faces.append((ring_of[q + 1] + i, ring_of[q + 1] + j, ring_of[q] + j, ring_of[q] + i))
    for i in range(nring):
        j = (i + 1) % nring
        faces.append((top, ring_of[-1] + j, ring_of[-1] + i))
        faces.append((bot, (nz - 1) * nring + i, (nz - 1) * nring + j))
    V = np.array(verts)
    faces = outward(V, faces, None)

    def solid(name, V_, F_):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V_], [], F_); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        return ob

    def prism(name, outline, x0, x1):
        """a side-view outline [(depth, z)...] pushed through from x0 to x1"""
        n = len(outline)
        pv = [(x0, d_ + off, z_) for d_, z_ in outline] + [(x1, d_ + off, z_) for d_, z_ in outline]
        pf = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        pv = np.array(pv)
        ob = solid(name, pv, outward(pv, pf, None))
        return ob
    from mathutils.bvhtree import BVHTree
    smooth_lump = BVHTree.FromPolygons([tuple(map(float, v)) for v in V], [tuple(f) for f in faces])

    def on_lump(P_):
        """each point brought to the nearest place on the lump as first drawn (before carving and re-skinning):
        which strand a point belongs to is read there, so the small ripples of the re-skinned surface do not
        put kinks in the strands"""
        return np.array([smooth_lump.find_nearest(tuple(map(float, q_)))[0][:] for q_ in P_])
    lump = solid("hair_lump", V, faces)
    line = [tuple(p_) for p_ in hp["hairline"]]
    cutters = [prism("cut_face", [(-150.0, line[0][1])] + line + [(-150.0, line[-1][1])], -300.0, 300.0)]
    ear = hp["ear"]
    ring = [(ear["centre"][0] + ear["radius"][0] * math.cos(t_), ear["centre"][1] + ear["radius"][1] * math.sin(t_)) for t_ in np.linspace(0, 2 * math.pi, 32, endpoint=False)]
    cutters += [prism("cut_ear_L", ring, ear["fromHalfWidthMm"], 300.0), prism("cut_ear_R", ring, -300.0, -ear["fromHalfWidthMm"])]
    for cu in cutters:
        m = lump.modifiers.new(cu.name, "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = cu; m.solver = "EXACT"
    m = lump.modifiers.new("skin", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel; m.adaptivity = 0.0
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(lump.evaluated_get(dg))
    V = np.array([v.co[:] for v in me.vertices]); faces = [tuple(p_.vertices) for p_ in me.polygons]
    bpy.data.meshes.remove(me)
    for ob in [lump] + cutters:
        dm = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(dm)

    # crumbs the carving left loose are thrown away: only the one big lump stays
    lab = np.arange(len(V))
    ee = edges_of(faces)[0]
    for _ in range(200):
        m_ = np.minimum(lab[ee[:, 0]], lab[ee[:, 1]])
        new_lab = lab.copy(); np.minimum.at(new_lab, ee[:, 0], m_); np.minimum.at(new_lab, ee[:, 1], m_)
        if (new_lab == lab).all():
            break
        lab = new_lab
    big_lab = np.bincount(lab).argmax()
    keep_v = lab == big_lab
    if not keep_v.all():
        print("HAIR_CRUMBS dropped points", int((~keep_v).sum()))
        remap0 = -np.ones(len(V), int); remap0[keep_v] = np.arange(int(keep_v.sum()))
        faces = [tuple(int(remap0[i]) for i in fc) for fc in faces if keep_v[fc[0]]]
        V = V[keep_v]
    nb = [[] for _ in range(len(V))]
    for e0, e1 in edges_of(faces)[0]:
        nb[int(e0)].append(int(e1)); nb[int(e1)].append(int(e0))
    cnt = np.array([max(len(n_), 1) for n_ in nb])
    ii = np.repeat(np.arange(len(V)), [len(n_) for n_ in nb]); jj = np.array([j for n_ in nb for j in n_])

    def relax(V_, rounds, hold=None):
        for _ in range(rounds):
            for lam_ in (0.5, -0.52):
                avg = np.zeros_like(V_); np.add.at(avg, ii, V_[jj]); avg /= cnt[:, None]
                step = lam_ * (avg - V_)
                if hold is not None:
                    step *= hold[:, None]
                V_ = V_ + step
        return V_
    V = relax(V, hp["relaxRounds"])
    # the cut edges laid down: how far a point may stand off the skin grows with its distance behind the hairline
    L = np.array(line[hp["edge"]["fromPoint"]:], float)
    dep, zz = V[:, 1] - off, V[:, 2]

    def to_line(d_, z_):
        best = np.full(len(d_), 1e9)
        for (d0, z0), (d1, z1) in zip(L[:-1], L[1:]):
            t_ = np.clip(((d_ - d0) * (d1 - d0) + (z_ - z0) * (z1 - z0)) / ((d1 - d0) ** 2 + (z1 - z0) ** 2), 0, 1)
            best = np.minimum(best, np.hypot(d_ - d0 - t_ * (d1 - d0), z_ - z0 - t_ * (z1 - z0)))
        return best
    edge = hp["edge"]
    sb = hp["sideburn"]
    in_sb = smooth01((sb["topMm"] - zz) / 14.0) * smooth01((zz - sb["lowMm"]) / 14.0)
    grow = edge["growPerMm"] + (sb["growPerMm"] - edge["growPerMm"]) * in_sb
    allow = edge["thickMm"] + grow * to_line(dep, zz)
    rho_e = np.hypot((dep - ear["centre"][0]) / ear["radius"][0], (zz - ear["centre"][1]) / ear["radius"][1])
    allow = np.minimum(allow, ear["rimMm"] + ear["growPerMm"] * np.maximum(rho_e - 1.0, 0.0) * min(ear["radius"]))
    gap = np.zeros(len(V)); hitp = np.zeros_like(V); hitn = np.zeros_like(V)
    for i, p_ in enumerate(V):
        hit, n, fi, dist = skin.nearest(p_)
        hitp[i] = hit; hitn[i] = n; gap[i] = float((p_ - hit) @ n)
    over = (gap > allow) & (allow < hp["edge"]["mostMm"])
    V[over] = hitp[over] + hitn[over] * allow[over, None]
    V = relax(V, hp["relaxAfterLayingRounds"])
    for i, p_ in enumerate(V):
        hit, n, fi, dist = skin.nearest(p_)
        gap[i] = float((p_ - hit) @ n)
    me = bpy.data.meshes.new("tmp"); me.from_pydata([tuple(v) for v in V], [], faces); me.update()
    N = np.array([v.normal[:] for v in me.vertices])
    bpy.data.meshes.remove(me)
    # strands: they leave the middle of the front hairline like a fan, go over the top and round the sides, and
    # run down and back to the collar (F3, P3). A strand is a line of one angle round the axis of that fan.
    lam, amp = hp["lockMm"], hp["lockDeepMm"]
    dep, zz = V[:, 1] - off, V[:, 2]
    flow = HairFlow()
    strand, along = flow.at(on_lump(V))
    wob = 0.35 * np.sin(along / 37.0) + 0.25 * np.sin(along / 17.0 + 1.1)
    g = np.cos(2 * math.pi * strand * flow.locks_per_tile + wob)
    big = hp["lumpMm"] * np.sin(V[:, 0] / 37.0 + 1.3) * np.sin(zz / 29.0) * np.cos(dep / 41.0)
    fade = np.clip((gap - 1.0) / 6.0, 0.0, 1.0) * smooth01((zs[0] + 4.0 - zz) / hp["topCalmMm"])
    V = V + N * ((amp * g + big) * fade)[:, None]
    inside = gap < -hp["dropInsideMm"]
    keepf = [fc for fc in faces if not all(inside[list(fc)])]
    used = np.unique(np.array([i for fc in keepf for i in fc]))
    remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
    V, faces = V[used], [tuple(int(remap[i]) for i in fc) for fc in keepf]
    print("HAIR_POINTS", len(V), "most", most)
    if len(V) > most:
        ob = solid("hair_thin", V, faces)
        decimate(ob, most / len(V))
        V = np.array([v.co[:] for v in ob.data.vertices]); faces = [tuple(p_.vertices) for p_ in ob.data.polygons]
        dm = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(dm)
    uv = flow.uv(on_lump(V), faces)
    # the ends of the mullet: separate pointed locks that come out of the lump's lower edge all round the back,
    # hang to different lengths and kick outward at the collar (F3, P3)
    tp_ = hp["tips"]
    rng = np.random.default_rng(tp_["seed"])

    def outline(z):
        a_ = float(np.interp(z, H[:, 0], H[:, 1])); f_ = float(np.interp(z, H[:, 0], H[:, 2])); b_ = float(np.interp(z, H[:, 0], H[:, 3]))
        ym = f_ + 0.5 * (b_ - f_)
        n_ = hp["squareMullet"]

        def at(th):
            c, s_ = math.cos(th), math.sin(th)
            x = a_ * abs(c) ** (2 / n_) * (1 if c >= 0 else -1)
            y = ym + (b_ - ym if s_ > 0 else ym - f_) * (1 if s_ > 0 else -1) * abs(s_) ** (2 / n_)
            return np.array([x, y + off])
        return at
    at_root = outline(tp_["rootZ"])
    ths = np.linspace(tp_["fromDeg"], 180 - tp_["fromDeg"], tp_["count"][tier_of(most)])
    Vt, Ft, UVt = [], [], []
    nu, nv = tp_["grid"][tier_of(most)]
    for q, thd in enumerate(ths):
        th = math.radians(thd + rng.uniform(-2.5, 2.5))
        p0 = at_root(th); p1 = at_root(th + 0.02)
        tg = (p1 - p0) / np.linalg.norm(p1 - p0); out = np.array([tg[1], -tg[0]])
        if out @ (p0 - np.array([0.0, at_root(math.pi / 2)[1] - 60.0])) < 0:
            out = -out
        side = abs(math.cos(th))                                   # 1 at the side of the neck, 0 at the middle of the back
        L = tp_["lengthMm"] * rng.uniform(0.75, 1.15)
        flare = (tp_["flareBackMm"] + (tp_["flareSideMm"] - tp_["flareBackMm"]) * side) * rng.uniform(0.7, 1.2)
        sway = rng.uniform(-1, 1) * tp_["swayMm"]
        Wd = tp_["widthMm"] * rng.uniform(0.8, 1.2) / 2; Dk = tp_["thickMm"] / 2
        base = len(Vt)
        for i in range(nu):
            u = i / (nu - 1)
            cen2 = p0 + out * (-tp_["sunkMm"] * (1 - u) + flare * u * u) + tg * sway * u * u
            z = tp_["rootZ"] - L * u
            taper = (1 - u ** tp_["pointed"]) + 0.04
            for j in range(nv):
                an = 2 * math.pi * j / nv
                q2 = cen2 + tg * Wd * taper * math.cos(an) + out * Dk * taper * math.sin(an)
                Vt.append((q2[0], q2[1], z))
                UVt.append((q * 0.37 + j / nv * (2 * Wd * 2.2) / tp_["tileAcrossMm"], u * L / 70.0))
        for i in range(nu - 1):
            for j in range(nv):
                j1 = (j + 1) % nv
                Ft.append((base + i * nv + j, base + i * nv + j1, base + (i + 1) * nv + j1, base + (i + 1) * nv + j))
    Vt = np.array(Vt)
    # each lock turned outward by itself
    per = (nu - 1) * nv
    fixed = []
    for q in range(len(ths)):
        fq = Ft[q * per:(q + 1) * per]
        idx = np.unique(np.array(fq)); cen = Vt[idx].mean(0)
        tot = 0.0
        for fc in fq:
            a3, b3, c3 = Vt[fc[0]], Vt[fc[1]], Vt[fc[2]]
            tot += float(np.cross(b3 - a3, c3 - a3) @ ((a3 + b3 + c3) / 3 - cen))
        fixed += [tuple(fc[::-1]) for fc in fq] if tot < 0 else fq
    nb0 = len(V)
    # the picture must not wrap wrongly across a lock's own seam: corners of the last column count on past 1
    uvt = []
    for fc in fixed:
        us = [UVt[i_] for i_ in fc]
        j_of = [(i_ % nv) for i_ in fc]
        if max(j_of) == nv - 1 and min(j_of) == 0:
            qk = fc[0] // (nu * nv)
            us = [((u_ + (2 * tp_["widthMm"] * 1.1) / tp_["tileAcrossMm"]) if (i_ % nv) == 0 else u_, v_) for (u_, v_), i_ in zip(us, fc)]
        uvt.append(us)
    faces = list(faces) + [tuple(int(i_) + nb0 for i_ in fc) for fc in fixed]
    V = np.vstack([V, Vt])
    return V, faces, list(uv) + uvt


def tier_of(most):
    return "film" if most == D["tiers"]["film"]["hairPointsMost"] else "rough"


def build_fringe(skin, nu, nv, hair=None):
    """the fringe: locks of clay that start on the front of the roll, come down over its lower edge and fan out over
    the forehead, each one lying over the next, each ending in a point (F3). Where the roll is behind a lock the
    lock lies on the roll; below the roll's edge it comes back to the forehead no faster than fallPerMm."""
    fr = D["hair"]["fringe"]
    over = fr.get("overRoll")
    hb = BVHTree.FromPolygons([Vector(p) for p in hair[0]], [tuple(int(i) for i in f) for f in hair[1]]) if (hair is not None and over) else None
    V, F, UV = [], [], []
    for q, lock in enumerate(fr["locks"]):
        base = len(V)
        r = np.array(lock["root"], float); t = np.array(lock["tip"], float)
        ax = t - r; L = np.linalg.norm(ax); nrm = np.array([-ax[1], ax[0]]) / L
        ctrl = (r + t) / 2 + nrm * lock.get("bend", 0.0)
        W = lock["width"] / 2
        depth = [0.0] * nv
        for i in range(nu):
            u = i / (nu - 1)
            c = (1 - u) ** 2 * r + 2 * u * (1 - u) * ctrl + u * u * t
            tg = 2 * (1 - u) * (ctrl - r) + 2 * u * (t - ctrl); tg /= np.linalg.norm(tg)
            nn = np.array([-tg[1], tg[0]])
            w = W * (1 - u ** fr["pointed"]) + 0.3
            lift = fr["liftRootMm"] * (1 - u) ** 1.5 + fr["liftTipMm"] + fr["layerMm"] * lock.get("layer", 0) * (1 - 0.6 * u)
            if hb is not None:
                lift = fr["liftTipMm"] + fr["layerMm"] * lock.get("layer", 0) * (1 - 0.6 * u)
            for j in range(nv):
                v = -1 + 2 * j / (nv - 1)
                qq = c + nn * v * w
                hit, n, fi = skin.from_front(qq[0], qq[1])
                if hit is None:
                    hit, n, fi, _ = skin.nearest((qq[0], -60.0, qq[1]))
                if hb is not None:
                    hh, _, _, _ = hb.ray_cast(Vector((qq[0], -400.0, qq[1])), Vector((0, 1, 0)))
                    want = hit[1] - lift                                      # on the forehead
                    if hh is not None and hh[1] - over["standMm"] < want:
                        want = hh[1] - over["standMm"] - fr["layerMm"] * lock.get("layer", 0)       # on the roll
                    if i > 0:
                        want = min(want, depth[j] + over["fallPerMm"] * L / (nu - 1))
                    depth[j] = want
                    hit = np.array([hit[0], want + lift, hit[2]])
                h = fr["thick"] * (1 - abs(v) ** 2.2) * (0.5 + 0.5 * (1 - u) ** 0.5) * (1 + fr["groove"] * math.cos(math.pi * fr["strands"] * v))
                if j in (0, nv - 1):
                    h = -fr["thick"] * 0.35
                V.append(hit + np.array([0, -1.0, 0]) * (lift + h))
                UV.append((q * 0.37 + v * W / fr["tileAcrossMm"], u * L / 70.0))
        for i in range(nu - 1):
            for j in range(nv - 1):
                F.append((base + i * nv + j, base + i * nv + j + 1, base + (i + 1) * nv + j + 1, base + (i + 1) * nv + j))
    V = np.array(V)
    F = outward(V, F, np.array([0, -1.0, 0]))
    return V, F, [[UV[i] for i in f] for f in F]


def build_eye(nseg, rings):
    """a ball of radius R_EYE about its own origin, iris toward -Y, with the clear dome over the iris (dome_mm);
    colours by angle from the front; the white is shaded toward its sides (eye.whiteShade), as F3's is."""
    V, C, F, A = [], [], [], []
    e = D["eye"]
    ws = e.get("whiteShade")

    stops = e.get("colourStops")

    def colour(deg):
        if stops and deg <= stops[-1][0]:                 # pupil, iris and rim as colours at angles, run together between
            ds = [st[0] for st in stops]
            cs = np.array([srgb(st[1]) for st in stops])
            return tuple(float(np.interp(deg, ds, cs[:, k])) for k in range(3))
        if deg < e["pupilDeg"]:
            return COL["pupil"]
        if deg < e["irisDeg"]:
            return COL["iris"]
        if deg < e["irisDeg"] + e["rimDeg"]:
            return COL["irisRim"]
        if not ws:
            return COL["eye"]
        t = float(smooth01((deg - ws["fromDeg"]) / (ws["toDeg"] - ws["fromDeg"])))
        return tuple(np.array(COL["eye"]) * (1 - t) + np.array(srgb(ws["colour"])) * t)
    r0 = R_EYE + float(dome_mm(0.0))
    V.append((0, -r0, 0)); C.append(colour(0.0)); A.append(0.0)
    for deg in rings:
        a = math.radians(deg)
        rr = R_EYE + float(dome_mm(deg))
        for i in range(nseg):
            t = 2 * math.pi * i / nseg
            V.append((rr * math.sin(a) * math.cos(t), -rr * math.cos(a), rr * math.sin(a) * math.sin(t)))
            C.append(colour(deg)); A.append(deg)
    V.append((0, R_EYE, 0)); C.append(colour(180.0)); A.append(180.0)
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
    # the point of light: a dab of white clay lying on the dome, at the viewer's upper left of the pupil on both eyes,
    # as F3 has it in all four of its faces (there it travels with the iris, so it is on the eye and not a lamp's)
    cl = e.get("catchlight")
    if cl:
        a0, el = math.radians(cl["atDeg"]), math.radians(cl["upDeg"])
        d0 = np.array([-math.sin(a0) * math.cos(el), -math.cos(a0), math.sin(a0) * math.sin(el)])      # -x is the viewer's left
        tl = math.radians(cl["tiltDeg"])
        ax = []
        for v in (np.array([math.cos(tl), 0.0, math.sin(tl)]), np.array([-math.sin(tl), 0.0, math.cos(tl)])):
            v = v - d0 * (v @ d0)
            ax.append(v / np.linalg.norm(v))
        white = tuple(srgb(cl["colour"]))
        first = len(V)
        ring = [(0.0, 0.0)] + [(math.cos(2 * math.pi * i / cl["points"]), math.sin(2 * math.pi * i / cl["points"])) for i in range(cl["points"])]
        for ca, sa in ring:
            p = d0 * R_EYE + ax[0] * (ca * cl["longMm"] / 2) + ax[1] * (sa * cl["wideMm"] / 2)
            p = p / np.linalg.norm(p)
            deg = math.degrees(math.acos(max(-1.0, min(1.0, -p[1]))))
            V.append(tuple(p * (R_EYE + float(dome_mm(deg)) + cl["proudMm"]))); C.append(white); A.append(deg)
        for i in range(cl["points"]):
            F.append((first, first + 1 + i, first + 1 + (i + 1) % cl["points"]))
    # the shading normals, written into the file. A ball this size mirrors the proof's lamp (3.6 m across at 2.6 m,
    # about 70 degrees wide from the head) as a patch about 13 mm across: that was the grey block over the iris. Over
    # the iris the normals are those of a shallow dish instead (they lean highlight.leanDeg from straight ahead,
    # below zero is toward the eye's own axis, out to keptToDeg, and are the ball's own again by ownByDeg), as an
    # iris lies under its cornea: no part of the dish faces a lamp in front of him squarely enough to mirror it, and
    # its far side takes the lamp's light, which is the side of F3's iris that is lighter.
    V = np.array(V); A = np.array(A)
    N = V / np.linalg.norm(V, axis=1)[:, None]
    hl = (e.get("cornea") or {}).get("highlight")
    if hl:
        own = np.radians(A)
        t = smooth01((A - hl["keptToDeg"]) / (hl["ownByDeg"] - hl["keptToDeg"]))
        lean = np.radians(hl["leanDeg"]) * (1 - t) + own * t
        side = np.stack([N[:, 0], N[:, 2]], axis=1)
        side = side / np.maximum(np.linalg.norm(side, axis=1), 1e-9)[:, None]
        Nb = np.stack([np.sin(lean) * side[:, 0], -np.cos(lean), np.sin(lean) * side[:, 1]], axis=1)
        Nb[0] = (0, -1, 0); Nb[last:] = N[last:]          # the back pole and the dab keep their own
        N = Nb
    return V, outward(V, F, None), np.array(C), N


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
def material(name, rough, sheen=0.0, coat=0.0, relief=None, strength=1.0, coat_rough=0.08, ior=None, spec=None, tint=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "Col"
    if tint is None:
        nt.links.new(vc.outputs["Color"], bsdf.inputs["Base Color"])
    else:                                                            # the points' colour times a picture (glTF: COLOR_0 x baseColorTexture)
        tt = nt.nodes.new("ShaderNodeTexImage"); tt.image = tint
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"
        mx.inputs["Factor"].default_value = 1.0
        nt.links.new(vc.outputs["Color"], mx.inputs["A"]); nt.links.new(tt.outputs["Color"], mx.inputs["B"])
        nt.links.new(mx.outputs["Result"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = rough
    if relief is not None:                                           # a normal map that rides the surface
        tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = relief
        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = strength
        nt.links.new(tex.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    if coat:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = coat_rough
    if ior:
        bsdf.inputs["IOR"].default_value = ior
    if spec is not None:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    return m


def make_object(name, V, faces, colours, mat, shapes=None, parent=None, origin=None, normals=None):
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
    if normals is not None:                                          # the piece's own shading normals, written into the file
        me.normals_split_custom_set_from_vertices([tuple(v) for v in normals])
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


def decimate(ob, ratio, apart=None, apart_ratio=None):
    """fewer points. `apart` marks points thinned on their own, never merged with the rest: merged, a point of the
    tongue and a point of the gum beside it become one point that goes half the way with each."""
    if ratio >= 0.999:
        return
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    if apart is None or not apart.any():
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.decimate(ratio=ratio)
        bpy.ops.object.mode_set(mode="OBJECT")
        return
    g = ob.vertex_groups.new(name="apart")
    g.add([int(i) for i in np.where(apart)[0]], 1.0, "REPLACE")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_mode(type="VERT")
    for turn in (0, 1):
        bpy.ops.mesh.select_all(action="DESELECT")
        ob.vertex_groups.active_index = g.index
        bpy.ops.object.vertex_group_select()
        if turn:
            bpy.ops.mesh.select_all(action="INVERT")
        r = ratio if turn or apart_ratio is None else apart_ratio
        if r < 0.999:
            bpy.ops.mesh.decimate(ratio=r)
    bpy.ops.object.mode_set(mode="OBJECT")
    ob.vertex_groups.remove(g)


def mend_slivers(ob, under_mm2):
    """thinning leaves a few splinters: a triangle a fraction of a square mm in size whose third point lies just
    across its long edge, so it is folded back on the triangle beside it and shows as a dark nick. Its long edge is
    turned to run from that point to the far corner of the triangle beside it: two whole triangles, the same points,
    no point moved (so no shape is changed)."""
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(ob.data)
    turned = []
    for _ in range(3):
        bm.faces.ensure_lookup_table(); bm.normal_update()
        todo = []
        for f in bm.faces:
            if len(f.verts) != 3 or f.calc_area() * 1e6 > under_mm2:
                continue
            e = max(f.edges, key=lambda x: x.calc_length())
            if len(e.link_faces) != 2:
                continue
            g = next(x for x in e.link_faces if x is not f)
            if len(g.verts) == 3 and f.normal.dot(g.normal) < 0.0:
                todo.append((e, [round(c * 1000.0, 1) for c in f.calc_center_median()]))
        if not todo:
            break
        done = set()
        for e, at in todo:
            if e.is_valid and e.index not in done:
                done.add(e.index)
                if bmesh.ops.rotate_edges(bm, edges=[e], use_ccw=False)["edges"]:
                    turned.append(at)
    bmesh.update_edit_mesh(ob.data)
    bpy.ops.object.mode_set(mode="OBJECT")
    return turned


def mend_folds(ob, over_mm2, never_under=0.3):
    """thinning also leaves triangles that lie whole at rest and are turned over by a shape: a thin triangle whose
    third point a shape carries across its own long edge, so that in that shape it faces into the head (the smile
    did this to one at the fold's groove on the rough head). As for a splinter, the long edge is turned to run the other
    way across the two triangles it parts: the same points, no point moved, no shape changed. An edge is turned only
    if, counted over the rest and every shape, fewer of the two triangles then face against the skin round them, and
    none does at rest. Thinning leaves four-sided faces where it merged nothing, and the file's writer cuts each in
    two by its first and third corner whatever the shapes do to it (the smile carries the point under the mouth's
    corner across that cut on the rough head, and the half beyond it lay turned over at the fold's groove): they are
    cut here first, the same way, so that their cuts can be turned like any other edge.
    Returns the places (mm), and with each the shapes that turned the triangle over."""
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode="EDIT")
    bm = bmesh.from_edit_mesh(ob.data)
    quads = [f for f in bm.faces if len(f.verts) > 3]
    cut = len(quads)
    if quads:
        bmesh.ops.triangulate(bm, faces=quads, quad_method="FIXED", ngon_method="BEAUTY")
    uvl = bm.loops.layers.uv.active
    lays = [bm.verts.layers.shape[k] for k in bm.verts.layers.shape.keys()]
    names = list(bm.verts.layers.shape.keys())
    bm.verts.ensure_lookup_table()
    C = np.array([[v[l][:] for v in bm.verts] for l in lays]) * 1000.0          # (shapes, points, 3) mm; the first is the rest

    def nrm(i, j, k):
        n = np.cross(C[:, j] - C[:, i], C[:, k] - C[:, i])
        return n                                                                      # length = twice the area, per shape

    def round_about(f, g):
        """the skin round the pair: the sum of the normals (each as long as its area) of the faces beside them."""
        tot = np.zeros((len(lays), 3))
        for h in {x for q in (f, g) for e_ in q.edges for x in e_.link_faces} - {f, g}:
            vs = [v.index for v in h.verts]
            for t in range(1, len(vs) - 1):
                tot += nrm(vs[0], vs[t], vs[t + 1])
        return tot

    def same_uv(e, f, g):
        if uvl is None:
            return True
        for v in e.verts:
            a = next(l[uvl].uv for l in f.loops if l.vert is v); b = next(l[uvl].uv for l in g.loops if l.vert is v)
            if (a - b).length > 1e-5:
                return False
        return True
    turned = []
    for _ in range(3):
        bm.faces.ensure_lookup_table(); bm.normal_update()
        todo = []
        for f in bm.faces:
            if len(f.verts) != 3:
                continue
            i, j, k = (v.index for v in f.verts)
            n = nrm(i, j, k)
            beside = np.zeros((len(lays), 3))
            for h in {x for e_ in f.edges for x in e_.link_faces} - {f}:
                vs = [v.index for v in h.verts]
                for t in range(1, len(vs) - 1):
                    beside += nrm(vs[0], vs[t], vs[t + 1])
            dots = (n * beside).sum(1)
            flip = np.where((dots < 0) & (np.linalg.norm(n, axis=1) > 2 * over_mm2))[0]
            if not len(flip) or dots[0] <= 0:                      # whole at rest, against the skin beside it in a shape
                continue
            best = None
            for e in f.edges:
                if len(e.link_faces) != 2 or e.seam:
                    continue
                g = next(x for x in e.link_faces if x is not f)
                if len(g.verts) != 3 or not same_uv(e, f, g):
                    continue
                a = next(l for l in f.loops if l.edge is e)
                p, q, r = a.vert.index, a.link_loop_next.vert.index, a.link_loop_next.link_loop_next.vert.index      # f = p q r, e = p q
                t = next(v.index for v in g.verts if v.index not in (p, q))                                         # g = q p t
                about = round_about(f, g)
                ok = np.linalg.norm(about, axis=1) > 1e-9
                was = sum(int((((nrm(*tr) * about).sum(1) < 0) & ok).sum()) for tr in ((p, q, r), (q, p, t)))
                after = [((nrm(*tr) * about).sum(1) < 0) & ok for tr in ((p, t, r), (t, q, r))]
                now = sum(int(x.sum()) for x in after)
                small = min(float(np.linalg.norm(nrm(p, t, r)[0])), float(np.linalg.norm(nrm(t, q, r)[0]))) / 2
                if now < was and not after[0][0] and not after[1][0] and small > never_under and (best is None or was - now > best[0]):
                    best = (was - now, e, dict(atMm=[round(float(c), 1) for c in C[0, [p, q, r]].mean(0)], turnedOverBy=[names[x] for x in flip], facingAgainstBefore=was, after=now))
            if best:
                todo.append(best[1:])
        if not todo:
            break
        done = set()
        for e, at in todo:
            if e.is_valid and e.index not in done:
                done.add(e.index)
                if bmesh.ops.rotate_edges(bm, edges=[e], use_ccw=False)["edges"]:
                    turned.append(at)
    bmesh.update_edit_mesh(ob.data)
    bpy.ops.object.mode_set(mode="OBJECT")
    return dict(fourSidedFacesCutInTwoFirst=cut, edgesTurned=turned)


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


def hair_colour(name):
    """the colour laid on the points of the hair, a brow or the mustache: its own colour (the hair's if it has none)
    times what the lightest strand is of the middle one, since the strands' colour picture is 1 on the lightest strand
    and less on the others (so `colours.hair`, `.brow`, `.mustache` are the colour of the middle strand)"""
    c = np.array(COL.get(name, COL["hair"]))
    return tuple(np.minimum(c * STRAND_GAIN.get(name, STRAND_GAIN.get("times", 1.0)), 1.0))


PART_NUMBERS = {"skin": 0, "teeth_upper": 1, "teeth_lower": 2, "tongue": 3, "gums": 4, "mouth_interior": 5,
                "hair": 6, "fringe": 7, "brow_L": 8, "brow_R": 9, "mustache": 10}


def pixels_of(img):
    a = np.empty(img.size[0] * img.size[1] * 4, np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(img.size[1], img.size[0], 4)[..., :3].astype(float)


def one_picture(face_n, face_c, strand_n, strand_c, rod_n, rod_c, path, mg):
    """the rough tier draws skin, hair, brows and mustache as one mesh, so they share one material and one pair of
    pictures. The face's picture keeps its full size; under it lie two bands a few rows tall: the hair's strands and
    the mustache's rolls, each as one row of its own picture drawn out (a strand is then straight along its length:
    the hair's small wander along the strand is not kept in this tier). All three repeat across the picture's width
    as before, so no piece's count of strands changes. Rows, from the bottom: rolls, strands, a guard, the face."""
    fn, fc = pixels_of(face_n), pixels_of(face_c)
    H, W = fn.shape[:2]
    rows = mg["bandRowsPx"]; guard = mg["guardRowsPx"]

    def drawn_out(img, normal):
        a = pixels_of(img)
        row = a[a.shape[0] // 2]
        n = len(row)
        x = (np.arange(W) + 0.5) / W * n - 0.5
        i0 = np.floor(x).astype(int); t = (x - i0)[:, None]
        r = row[i0 % n] * (1 - t) + row[(i0 + 1) % n] * t
        if normal:                                  # no slope along the strand; unit length again
            v = r * 2 - 1; v[:, 1] = 0.0
            v /= np.linalg.norm(v, axis=1, keepdims=True)
            r = v * 0.5 + 0.5
        return np.tile(r[None], (rows, 1, 1))
    out = []
    for face, strand, rod, normal in ((fn, strand_n, rod_n, True), (fc, strand_c, rod_c, False)):
        out.append(np.vstack([drawn_out(rod, normal), drawn_out(strand, normal), np.tile(face[:1], (guard, 1, 1)), face]))
    Ht = out[0].shape[0]
    imgs = []
    for a, name, data, q in ((out[0], "donnie_head_marks", True, D["faceRelief"]["jpegQuality"]), (out[1], "donnie_head_colour", False, mg["colourJpegQuality"])):
        img = bpy.data.images.new(name, W, Ht, alpha=False, is_data=data)
        rgba = np.ones((Ht, W, 4), np.float32); rgba[..., :3] = a
        img.pixels.foreach_set(rgba.ravel())
        img.filepath_raw = path + ("-marks.jpg" if data else "-colour.jpg"); img.file_format = "JPEG"; img.save(quality=q)
        if data:
            img.colorspace_settings.name = "Non-Color"
        imgs.append(img)
    lay = dict(heightPx=Ht, widthPx=W, face=(2 * rows + guard, H), strandsMidPx=rows + rows / 2, rodsMidPx=rows / 2, pxAUnitAlong=mg["bandPxAUnitAlong"])
    return imgs[0], imgs[1], lay


def into_face_rows(corners, lay):
    y0, h = lay["face"]
    return [[(u, (y0 + h * v) / lay["heightPx"]) for u, v in c] for c in corners]


def into_band(corners, mid_px, lay):
    """a piece's place on its band: across the strands as before; along them a few picture points in all, enough to
    say which way the strand runs (the pictures' slopes are measured against that) and no more than the band is tall."""
    vs = [v for c in corners for _u, v in c]
    vm = (min(vs) + max(vs)) / 2
    return [[(u, (mid_px + lay["pxAUnitAlong"] * (v - vm)) / lay["heightPx"]) for u, v in c] for c in corners]


class ThinnedSkin:
    """The lips were carried off the teeth on the build's own skin (LipsOffTeeth). A tier whose skin is thinned
    afterwards has fewer, larger triangles at the lips, and a flat triangle cuts the corner the fine skin went round:
    a tooth's or the gum's point can then lie a fraction of a millimetre behind it in one shape. Here the THINNED
    skin is read as the file will carry it, shape by shape, and such a point is brought out to the open side of the
    triangle nearest it IN THAT SHAPE ONLY (the skin is not moved; the point's rest place is not moved). Only a
    point that lies no deeper than `mostMm` behind the triangle and no further than `mostMm` from the surface is
    moved: a point that reads deeper is not a cut corner, and is left for metrics.py to count."""

    def __init__(self, ob):
        me = ob.data
        n = len(me.vertices)
        part = np.empty(n, np.int32); me.attributes["_PART"].data.foreach_get("value", part)
        me.calc_loop_triangles()
        t = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", t)
        self.tris = [tuple(int(i) for i in r) for r in t.reshape(-1, 3)]
        self.lining = (part[t.reshape(-1, 3)] == PART_NUMBERS["mouth_interior"]).all(1)
        self.states = {}
        for kb in me.shape_keys.key_blocks:
            a = np.empty(n * 3); kb.data.foreach_get("co", a)
            self.states[kb.name] = a.reshape(-1, 3) * 1000.0
        self.rest = self.states.pop(me.shape_keys.key_blocks[0].name)

    def depth(self, Q, pts):
        bvh = BVHTree.FromPolygons([Vector(v) for v in Q], self.tris)
        out = []
        for q in pts:
            hit, nrm, fi, dist = bvh.find_nearest(Vector(q))
            out.append((-float((Vector(q) - hit).dot(nrm)), float(dist), bool(self.lining[fi]), np.array(nrm)))
        return out

    def bring_out(self, V, sh, spec):
        tol, most, clear = spec["tolMm"], spec["mostMm"], spec["clearMm"]
        at_rest = np.array([d[0] for d in self.depth(self.rest, V)])
        said = {}
        for name, Q in self.states.items():
            d = sh.get(name)
            d = np.zeros_like(V, dtype=float) if d is None else np.asarray(d, float).copy()
            took = 0; deepest = 0.0; left = 0
            for rnd in range(2):
                again = False
                for i, (dep, dist, lin, nrm) in enumerate(self.depth(Q, V + d)):
                    if lin or dep <= tol or dep <= at_rest[i] + tol:
                        continue
                    if dep <= most and dist <= most:
                        d[i] += nrm * (dep + clear); took += 1; deepest = max(deepest, dep); again = True
                    elif rnd == 0:
                        left += 1
                if not again:
                    break
            if took:
                sh[name] = d
            if took or left:
                said[name] = dict(pointsBroughtOut=took, deepestMm=round(deepest, 2), pointsLeftAsDeeperOrFurther=left)
        return said


def mark_part(ob, numbers):
    """each point's part, as a number the file keeps (`_PART`): after pieces are joined into one mesh the parts are
    still told apart."""
    at = ob.data.attributes.new("_PART", "INT8", "POINT")
    at.data.foreach_set("value", np.asarray(numbers, np.int8))


def join_into(first, others, name=None):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in [first] + others:
        o.select_set(True)
    bpy.context.view_layer.objects.active = first
    bpy.ops.object.join()
    if name:
        first.name = name; first.data.name = name
    return first


def build(tier, out_dir, core, record):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tp = D["tiers"][tier]
    P, part, polys = core["P"], core["part"], core["polys"]
    C = skin_colours(core)
    skin = Skin(core)
    strands, strand_tint = strand_picture(os.path.join(out_dir, f"donnie-hair-strands.{tier}.png"), D["hair"]["strandPicture"]["px"][tier])
    marks = FaceRelief(skin, core["eyeC"], os.path.join(out_dir, f"donnie-face-marks.{tier}.jpg"), tier)
    lips_tint, lips_rec = lips_picture(marks, core, os.path.join(out_dir, f"donnie-face-colour.{tier}.jpg"))
    if lips_rec:
        record.setdefault("lipsPicture", {})[tier] = lips_rec
    mats = dict(face=material("donnie_clay_face", 0.86, relief=marks.image, strength=D["faceRelief"]["strength"], tint=lips_tint), hair=material("donnie_clay_hair", 0.72, relief=strands, strength=D["hair"]["strandPicture"]["strength"], tint=strand_tint), mouth=material("donnie_clay_mouth", 0.6),
                teeth=material("donnie_clay_teeth", 0.45), eye=material("donnie_clay_eye", D["eye"]["roughness"], coat=D["eye"]["coat"], coat_rough=D["eye"]["coatRoughness"], ior=D["eye"].get("ior"), spec=D["eye"].get("specularLevel")))
    rod_pics = {}
    for nm, spec in D["pieces"].items():       # a piece with strands of its own (rolls of clay side by side): its own two small pictures
        if "rods" in spec.get("hairs", {}):
            rods, rod_tint = rod_picture(nm, os.path.join(out_dir, f"donnie-{nm}-rods.{tier}.png"), spec["hairs"], spec["hairs"]["rods"]["px"][tier])
            mats[nm] = material(f"donnie_clay_{nm}", 0.72, relief=rods, strength=1.0, tint=rod_tint)
            rod_pics[nm] = (rods, rod_tint)
    mg = tp.get("merge")
    lay = None
    if mg:      # few draws: one material and one pair of pictures for skin, hair, brows and mustache; one material for the mouth's parts
        one_n, one_c, lay = one_picture(marks.image, lips_tint, strands, strand_tint, rod_pics["mustache"][0], rod_pics["mustache"][1], os.path.join(out_dir, f"donnie-head.{tier}"), mg)
        for old_mat in {id(m): m for k, m in mats.items() if k != "eye"}.values():        # the separate materials are not in this file
            bpy.data.materials.remove(old_mat)
        # (named as the film file names its skin: the game keeps a head's materials by name, src/scenes/donnie/built/wear.ts,
        # and a name of this file's own, "donnie_clay_head", was in no list there; the two files now use the same names)
        one = material("donnie_clay_face", mg["roughness"]["head"], relief=one_n, strength=D["faceRelief"]["strength"], tint=one_c)
        inside = material("donnie_clay_mouth", mg["roughness"]["mouth"])
        mats = dict(face=one, hair=one, mustache=one, mouth=inside, teeth=inside, eye=mats["eye"])
        record.setdefault("onePicture", {})[tier] = lay
    root = bpy.data.objects.new("donnie_head", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = tuple(np.array(D["mountOffsetMm"]) / 1000.0)

    def sub(parts):
        sel = np.isin(part, parts) & np.isin(core["only"], ["", tier])
        idx = np.where(sel)[0]
        remap = -np.ones(len(P), int); remap[idx] = np.arange(len(idx))
        f = [tuple(int(remap[i]) for i in p) for p in polys if all(sel[i] for i in p)]
        sh = {n: d[idx] for n, d in core["shapes"].items()}
        return idx, f, sh
    made = {}
    # the head: skin and the mouth's dark inside in one mesh; it carries all 67 names
    idx, f, sh = sub(["skin", "mouth_interior"])
    head = make_object("head", P[idx], f, C[idx], mats["face"], sh, root)
    huv_pt = marks.uv(P[idx])
    corners = []
    for poly in f:                                              # a face that crosses the join at the back keeps to one side of it
        c = huv_pt[list(poly)].copy()
        if c[:, 0].max() - c[:, 0].min() > 0.5:
            c[c[:, 0] < 0.5, 0] += 1.0
        corners.append([tuple(q) for q in c])
    lay_uv(head, into_face_rows(corners, lay) if lay else corners)
    head["eyeTurnDegrees"] = TPL["eyeTurnDegrees"]
    head["blinkShutAt"] = {"left": 1.0, "right": 1.0}
    decimate(head, tp["skinRatio"])
    made["head"] = head

    def mark_nearest(ob, idx_):                 # after thinning: each point takes the part of the build's point nearest it
        me_ = ob.data
        co = np.empty(len(me_.vertices) * 3); me_.vertices.foreach_get("co", co)
        kd = KDTree(len(idx_))
        for k_, i_ in enumerate(idx_):
            kd.insert(Vector(P[i_] / 1000.0), k_)
        kd.balance()
        mark_part(ob, [PART_NUMBERS[str(part[idx_[kd.find(Vector(c))[1]]])] for c in co.reshape(-1, 3)])
    if mg:
        if mg.get("mendSliversUnderMm2"):
            record.setdefault("sliversMended", {})[tier] = dict(underSquareMm=mg["mendSliversUnderMm2"], atMmInBlendersAxes=mend_slivers(head, mg["mendSliversUnderMm2"]))
        if mg.get("mendFoldsOverMm2"):
            record.setdefault("foldsMended", {})[tier] = dict(overSquareMm=mg["mendFoldsOverMm2"], **mend_folds(head, mg["mendFoldsOverMm2"]))
        mark_nearest(head, idx)
    thinned = ThinnedSkin(head) if mg and tp.get("offTheThinnedLip") else None
    for nm, parts, mat, ratio in (("teeth_upper", ["teeth_upper"], "teeth", tp["teethRatio"]), ("teeth_lower", ["teeth_lower"], "teeth", tp["teethRatio"]),
                                  ("gums", ["gums", "tongue"], "mouth", tp["gumsRatio"])):
        idx, f, sh = sub(parts)
        if thinned:
            record.setdefault("broughtOffTheThinnedLip", {}).setdefault(tier, {})[nm] = thinned.bring_out(P[idx], sh, tp["offTheThinnedLip"])
        sh = {n: d for n, d in sh.items() if np.abs(d).max() > 0.02}
        ob = make_object(nm, P[idx], f, C[idx], mats[mat], sh, root)
        comes_out = None
        if D.get("mouth"):          # built for this tier as it is: nothing is thinned
            ratio = 1.0
        elif nm == "gums":            # the points that come out with the tongue: what tongueOut moves beyond its share of the jaw's opening
            own_move = core["shapes"]["tongueOut"][idx] - core["fitted"]["tongueOutOpensJawBy"] * core["shapes"]["jawOpen"][idx]
            comes_out = np.linalg.norm(own_move, axis=1) > D["tongueOut"]["thinnedApartOverMm"]
        decimate(ob, ratio, apart=comes_out, apart_ratio=tp.get("tongueRatio"))
        if mg:
            mark_nearest(ob, idx)
        made[nm] = ob
    # brows and mustache ride the skin
    pieces = {}
    for nm, spec in D["pieces"].items():
        nu, nv = tp["pieceGrid"][nm]
        V, F, binds, puv = lay_pieces(skin, spec, nu, nv)
        # a shape that is never played alone (mouthClose shuts the lips of an open jaw; alone it drives the lower lip
        # up through the upper one) is built for the piece as it is played: the piece is laid on the skin of the two
        # shapes together, kept out of that skin, and what the other shape already does is taken off again
        with_ = spec.get("follow", {}).get("builtWith", {})
        core_p = dict(core, shapes=dict(core["shapes"], **{a: core["shapes"][a] + core["shapes"][b] for a, b in with_.items()})) if with_ else core
        if "follow" in spec:
            sh = stiff_ride(skin, V, binds, core_p, spec, nu, nv)
        else:
            sh = piece_shapes(binds, core, ride=ride_line(skin, spec, V) if "rideLine" in spec else None)
        if "keepOutOfSkin" in spec:
            record.setdefault("piecesCarriedOutOfTheSkin", {}).setdefault(tier, {})[nm] = out_of_skin(skin, V, F, sh, core_p, spec["keepOutOfSkin"])
        if "follow" in spec:
            record.setdefault("mustacheRide", {})[tier] = dict(ride_report(skin, V, binds, sh, core_p, spec, nu, nv), measuredAsPlayedTogether=dict(with_))
        for a, b in with_.items():
            sh[a] = sh.get(a, np.zeros_like(V)) - sh.get(b, np.zeros_like(V))
        pieces[nm] = dict(V=V, F=F, shapes=sh, binds=binds)
        made[nm] = make_object(nm, V, F, np.tile(hair_colour("brow" if nm.startswith("brow") else nm), (len(V), 1)), mats.get(nm, mats["hair"]), sh, root)
        lay_uv(made[nm], into_band(puv, lay["rodsMidPx"] if nm in rod_pics else lay["strandsMidPx"], lay) if lay else puv)
    hv, hf, huv = build_hair(tp["hairGrid"][0], tp["hairGrid"][1], skin, tp["hairSkinMm"], tp["hairPointsMost"])
    made["hair"] = make_object("hair", hv, hf, np.tile(hair_colour("hair"), (len(hv), 1)), mats["hair"], None, root)
    lay_uv(made["hair"], into_band(huv, lay["strandsMidPx"], lay) if lay else huv)
    fv, ff, fuv = build_fringe(skin, tp["fringeGrid"][0], tp["fringeGrid"][1], hair=(hv, hf))
    made["fringe"] = make_object("fringe", fv, ff, np.tile(hair_colour("hair"), (len(fv), 1)), mats["hair"], None, root)
    lay_uv(made["fringe"], into_band(fuv, lay["strandsMidPx"], lay) if lay else fuv)
    ev, ef, ec, en = build_eye(tp["eyeSegments"], D["eye"]["ringsDeg"][tier])
    for nm, c in (("eyeball_L", core["eyeC"][0]), ("eyeball_R", core["eyeC"][1])):
        made[nm] = make_object(nm, ev + c, ef, ec, mats["eye"], None, root, origin=c, normals=en)
    points = {k: len(o.data.vertices) for k, o in made.items()}
    tris_made = {k: int(sum(len(p.vertices) - 2 for p in o.data.polygons)) for k, o in made.items()}
    if mg:
        for nm in mg["draws"]["head"][1:]:
            mark_part(made[nm], np.full(len(made[nm].data.vertices), PART_NUMBERS[nm]))
        head = join_into(made["head"], [made[nm] for nm in mg["draws"]["head"][1:]])
        mouth = join_into(made[mg["draws"]["mouth"][0]], [made[nm] for nm in mg["draws"]["mouth"][1:]], name="mouth")
        head["partNumbers"] = {k: PART_NUMBERS[k] for k in ["skin", "mouth_interior"] + mg["draws"]["head"][1:]}
        mouth["partNumbers"] = {k: PART_NUMBERS[k] for k in ("gums", "tongue", "teeth_upper", "teeth_lower")}
        head["castShadow"] = True                   # the one mesh of this file that casts the shadow
        for o in (mouth, made["eyeball_L"], made["eyeball_R"]):
            o["castShadow"] = False
        # ... and the same word on each glTF MESH, where the game's count reads it (tests/scene.men.heads.test.ts counts
        # `meshes[].extras.castShadow`, as Vince's file writes it; three's loader puts both into the mesh's userData).
        # The word stood on the node only, so the file read as 4 casting while the loader made 1 cast.
        for o in (head, mouth, made["eyeball_L"], made["eyeball_R"]):
            o.data["castShadow"] = bool(o["castShadow"])
    path = os.path.join(out_dir, f"donnie-head.{tier}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_yup=True, export_apply=False, export_morph=True,
                              export_morph_normal=False, export_morph_tangent=False, export_try_sparse_sk=True, export_try_omit_sparse_sk=False,
                              export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_extras=True, export_animations=False,
                              export_texcoords=True, export_normals=True, export_image_format="AUTO", **(dict(export_attributes=True) if mg else {}))
    record[tier] = dict(file=path, bytes=os.path.getsize(path), blenderPoints=points, trianglesByPart=tris_made, triangles=int(sum(tris_made.values())))
    if mg:
        record[tier]["draws"] = dict(head=mg["draws"]["head"], mouth=mg["draws"]["mouth"], eyeball_L=["eyeball_L"], eyeball_R=["eyeball_R"])
    return skin, pieces


def wire_hair():
    """THE HAIR, THE FRINGE AND THE BROWS ARE THE HAIR BUILDER'S (B774): hair_build.py and hair.json beside this file.
    This one call puts its four functions in the place of the ones above, which stay as they were (--own-hair builds
    with them). The brows come back as points on the rest skin and are bound here to the skin they lie nearest."""
    import hair_build as hb
    g = globals()
    own_lay = g["lay_pieces"]

    def strand_picture_(path, px=512):
        img, tint = hb.strand_picture(path, px)
        STRAND_GAIN.update(hb.STRAND_GAIN)          # what hair_colour() multiplies the points' colour by
        return img, tint

    def lay_pieces_(skin, spec, nu, nv):
        for nm in ("brow_L", "brow_R"):
            if spec is D["pieces"][nm]:
                V, F, puv = hb.build_brow(skin, nm, nu, nv)
                binds = []
                for p_ in V:
                    hit, n_, fi, dist = skin.nearest(p_)
                    binds.append(skin.bind(hit, fi))
                return V, F, binds, puv
        return own_lay(skin, spec, nu, nv)

    g.update(strand_picture=strand_picture_, build_hair=hb.build_hair, build_fringe=hb.build_fringe, lay_pieces=lay_pieces_)
    return hb


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    hb = None if "--own-hair" in argv else wire_hair()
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
                                only=core["only"].astype(str), eyeC=core["eyeC"], mustV=m["V"], mustTri=np.array([b[0] for b in m["binds"]]), mustW=np.array([b[1] for b in m["binds"]]), mustShapes=np.stack([full[n] for n in core["names"]]).astype(np.float32),
                                polys=np.array([p + (-1,) * (4 - len(p)) for p in core["polys"]]))
    nf = D["tiers"]["rough"].get("normalFromFilm")
    if nf and nf.get("on", True) and "--no-normal-from-film" not in argv:
        # the rough skin's normal picture is film's shading, read where each texel lies (lead's B918); the tool stands alone
        import bake_normal
        S = dict(bake_normal.DEFAULT)
        S.update({k: v for k, v in nf.items() if k in S})
        rough = os.path.join(out_dir, "donnie-head.rough.glb")
        record["rough"]["normalFromFilm"] = bake_normal.bake(os.path.join(out_dir, "donnie-head.film.glb"), rough, rough, S)
        record["rough"]["bytes"] = os.path.getsize(rough)
    record["hairBuiltBy"] = "hair_build.py and hair.json (the hair builder's)" if hb else "build_head.py (--own-hair)"
    if hb:
        record["hairRecord"] = hb.RECORD
    json.dump(record, open(os.path.join(out_dir, "build_record.json"), "w"), indent=1)
    print("BUILD_RECORD", json.dumps({k: record[k] for k in ("fitted", "names", "film", "rough")}))


if __name__ == "__main__":
    main()

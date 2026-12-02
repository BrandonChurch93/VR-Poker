"""Phase 0 test head (kit/14-FACES.md, section 8). Run by Blender with no window:

    .tools/blender/blender --background --factory-startup \
        --python pipeline/blender/test/make_test_head.py -- config/showcase.json

It builds, by script and with nothing random, a head-like closed mesh at each
budget in `faces.budgets` (film, rough), the separate parts in
`faces.shapes.parts`, and one shape key for every name in `faces.shapes`
(arkit, visemes, and the extras of every man). It then exports binary glTF in
eight variants to out/work/phase0/ and prints their sizes and export times.

Every count and every shape name is read from the config. The table of
recipes below says HOW a known name moves the face; WHICH names exist comes
from the config, and a name with no recipe still gets a shape (and a warning).

Options after `--`:
    <config>              path to config/showcase.json (required)
    --out DIR             default: <repo>/out/work/phase0
    --only film|rough     build one budget only (default: both)
    --variants a,b        of dense.normals, dense.nonormals, sparse.normals,
                          sparse.nonormals (default: all four)

Axes (Blender): +Z up, the face looks along -Y, +X is the man's own left.
The glTF exporter turns this into +Y up, face along +Z, the three.js habit.
Units are metres.
"""
import argparse
import json
import os
import resource
import sys
import time

import bpy
import numpy as np

VARIANTS = ["dense.normals", "dense.nonormals", "sparse.normals", "sparse.nonormals"]

# ---------------------------------------------------------------------------
# The head's measurements (metres). A test head, not a likeness.
# ---------------------------------------------------------------------------
A, B, C = 0.078, 0.095, 0.118          # half width, half depth, half height
ZM = -0.047                            # height of the mouth line
EYE_X, EYE_Z = 0.032, 0.030            # eye centres at (+-EYE_X, front, EYE_Z)
EYE_R = 0.0125                         # eyeball radius
JAW_HINGE = np.array([0.0, 0.005, 0.012])
FRONT_WARP = 0.6                       # more points on the face than on the back
ROW_WARP = 0.35


def S(x, lo, hi):
    """Smooth step: 0 at lo, 1 at hi."""
    t = np.clip((x - lo) / (hi - lo), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def bump(a, b):
    """Smooth falloff with an edge: 1 at the centre, exactly 0 outside the
    unit ellipse. The exact zero is what lets a shape be stored sparsely."""
    return np.maximum(0.0, 1.0 - a * a - b * b) ** 2


def exported_points(nu, nv):
    """Points the grid has in the glTF file. The exporter gives a point one
    entry per UV it carries: the seam column is written twice (+nv) and each
    pole once per column (+nu-1 each)."""
    return nu * nv + nv + 2 * nu


def pick_grid(points):
    """Columns (even) and rows of the grid whose point count IN THE FILE is
    nearest to `points`, with about two columns per row."""
    best = None
    for nv in range(6, 2000):
        if nv * nv * 1.7 > points * 1.2:
            break
        for nu in range(int(1.8 * nv) // 2 * 2, int(2.2 * nv) + 2, 2):
            key = (abs(exported_points(nu, nv) - points), abs(nu / nv - 2.0))
            if best is None or key < best[0]:
                best = (key, nu, nv)
    return best[1], best[2]


def base_y(x, z):
    """Front surface of the plain ellipsoid at (x, z)."""
    return -B * np.sqrt(np.maximum(0.0, 1.0 - (x / A) ** 2 - (z / C) ** 2))


def shape_head(P0):
    """Plain ellipsoid points -> head points: skull, jaw, nose, brow, eye
    sockets, lips, a mouth slit (a pocket pushed inward, so the mesh stays
    closed), ears. Also returns the outward direction used by `normal` moves."""
    x, y, z = P0[:, 0], P0[:, 1], P0[:, 2]
    n = P0 / np.array([A * A, B * B, C * C])
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    F = S(-y, 0.0, 0.025)                                   # 1 on the face, 0 behind the ears
    out = np.zeros_like(x)
    out += 0.022 * bump(x / 0.013, (z + 0.004) / 0.026) * F            # nose
    out += 0.005 * bump(x / 0.062, (z - 0.050) / 0.014) * F            # brow ridge
    for sx in (1.0, -1.0):
        out -= 0.012 * bump((x - sx * EYE_X) / 0.019, (z - EYE_Z) / 0.014) * F   # eye sockets
        out += 0.004 * bump((x - sx * 0.044) / 0.026, (z + 0.004) / 0.024) * F   # cheeks
        out += 0.012 * bump(y / 0.014, (z - 0.010) / 0.026) * S(sx * x, 0.04, 0.07)  # ears
    out += 0.0045 * bump(x / 0.032, (z - ZM) / 0.013) * F              # lips
    out -= 0.016 * bump(x / 0.027, (z - ZM) / 0.0045) * F              # mouth slit
    P = P0 + n * out[:, None]
    low = S(-z, 0.0, C)                                                 # 0 at eye level, 1 at the chin
    P[:, 0] *= 1.0 - 0.22 * low                                         # narrower jaw
    P[:, 1] -= 0.010 * S(-z, 0.03, 0.10) * F                            # chin forward
    P[:, 1] += 0.008 * S(y, 0.0, B) * S(z, -0.02, 0.06)                 # fuller back of the skull
    return P, n


def head_regions(P0):
    """Weights 0..1 saying how much each point belongs to each region of the
    face. Measured on the plain ellipsoid so the same numbers hold for both
    budgets. Every region ends in an exact zero."""
    x, y, z = P0[:, 0], P0[:, 1], P0[:, 2]
    F = S(-y, 0.0, 0.025)
    W = {}
    # The jaw: below the mouth line, in front of the ears. Between the corners
    # of the mouth it starts sharply (the lips part); out on the cheeks it
    # starts gently (the cheek stretches).
    ramp = 0.003 + 0.030 * S(np.abs(x), 0.022, 0.050)
    W["jaw"] = S(ZM - z, -0.001, ramp) * S(-y, -0.045, -0.005)
    for tag, sx in (("L", 1.0), ("R", -1.0)):
        ex = sx * EYE_X
        W["lidUp" + tag] = bump((x - ex) / 0.020, (z - EYE_Z - 0.006) / 0.012) * S(z - EYE_Z, -0.001, 0.003) * F
        W["lidLo" + tag] = bump((x - ex) / 0.020, (z - EYE_Z + 0.006) / 0.010) * S(EYE_Z - z, -0.001, 0.003) * F
        W["eye" + tag] = bump((x - ex) / 0.024, (z - EYE_Z) / 0.016) * F
        W["brow" + tag] = bump((x - ex) / 0.030, (z - 0.052) / 0.014) * F
        W["browOut" + tag] = bump((x - sx * 0.046) / 0.022, (z - 0.054) / 0.014) * F
        W["cheek" + tag] = bump((x - sx * 0.042) / 0.026, (z - 0.004) / 0.022) * F
        W["puff" + tag] = bump((x - sx * 0.048) / 0.034, (z + 0.035) / 0.034) * F
        W["nose" + tag] = bump((x - sx * 0.013) / 0.014, (z + 0.008) / 0.016) * F
        W["corner" + tag] = bump((x - sx * 0.027) / 0.022, (z - ZM) / 0.020) * F
    W["browIn"] = bump(x / 0.024, (z - 0.052) / 0.016) * F
    W["lipUp"] = bump(x / 0.034, (z - ZM - 0.007) / 0.016) * S(z - ZM, -0.0015, 0.0015) * F
    W["lipLo"] = bump(x / 0.034, (z - ZM + 0.007) / 0.016) * S(ZM - z, -0.0015, 0.0015) * F
    for tag, sx in (("L", 1.0), ("R", -1.0)):
        W["lipUpHalf" + tag] = W["lipUp"] * S(sx * x, -0.006, 0.006)
        W["lipLoHalf" + tag] = W["lipLo"] * S(sx * x, -0.006, 0.006)
    W["lips"] = bump(x / 0.034, (z - ZM) / 0.020) * F
    W["mouth"] = bump(x / 0.045, (z - ZM) / 0.030) * F
    W["chin"] = bump(x / 0.030, (z - ZM + 0.035) / 0.025) * F
    return W


# ---------------------------------------------------------------------------
# Recipes: how a known shape name moves the regions. Moves are in metres as
# (to the man's left, backward, up). `Left` recipes are mirrored for `Right`.
#   ("move", region, (dx, dy, dz))   slide a region
#   ("normal", region, amount)       push a region outward
#   ("pinch", region, amount)        pull a region toward the centre line
#   ("jawrot", degrees)              swing the jaw region open about its hinge
#   ("jawmove", (dx, dy, dz))        slide the jaw region
# ---------------------------------------------------------------------------
SIDED = {
    "eyeBlink": [("move", "lidUp", (0, 0, -0.0115)), ("move", "lidLo", (0, 0, 0.002))],
    "eyeLookDown": [("move", "lidUp", (0, 0, -0.004)), ("move", "lidLo", (0, 0, -0.003))],
    "eyeLookIn": [("move", "eye", (-0.002, 0, 0))],
    "eyeLookOut": [("move", "eye", (0.002, 0, 0))],
    "eyeLookUp": [("move", "lidUp", (0, 0, 0.004)), ("move", "lidLo", (0, 0, 0.002))],
    "eyeSquint": [("move", "lidLo", (0, 0, 0.004)), ("move", "lidUp", (0, 0, -0.002)), ("move", "cheek", (0, 0, 0.002))],
    "eyeWide": [("move", "lidUp", (0, 0, 0.004)), ("move", "lidLo", (0, 0, -0.0015))],
    "mouthSmile": [("move", "corner", (0.006, 0.003, 0.008)), ("move", "cheek", (0, -0.001, 0.003))],
    "mouthFrown": [("move", "corner", (0.001, 0, -0.007))],
    "mouthDimple": [("move", "corner", (0.003, 0.004, 0))],
    "mouthStretch": [("move", "corner", (0.008, 0.001, -0.003))],
    "mouthPress": [("move", "lipUpHalf", (0, 0, -0.002)), ("move", "lipLoHalf", (0, 0, 0.002))],
    "mouthLowerDown": [("move", "lipLoHalf", (0, 0, -0.006))],
    "mouthUpperUp": [("move", "lipUpHalf", (0, 0, 0.006))],
    "browDown": [("move", "brow", (-0.001, 0, -0.006))],
    "browOuterUp": [("move", "browOut", (0, 0, 0.007))],
    "cheekSquint": [("move", "cheek", (0, -0.002, 0.005))],
    "noseSneer": [("move", "nose", (0, 0, 0.005)), ("move", "lipUpHalf", (0, 0, 0.002))],
}
PUCKER = [("move", "lips", (0, -0.006, 0)), ("pinch", "mouth", 0.010)]
CENTRE = {
    "jawForward": [("jawmove", (0, -0.008, 0))],
    "jawLeft": [("jawmove", (0.008, 0, 0))],
    "jawRight": [("jawmove", (-0.008, 0, 0))],
    "jawOpen": [("jawrot", 22)],
    "mouthClose": [("move", "lipLo", (0, 0, 0.008)), ("move", "lipUp", (0, 0, -0.003))],
    "mouthFunnel": [("move", "lips", (0, -0.008, 0)), ("pinch", "mouth", 0.004),
                    ("move", "lipUp", (0, 0, 0.002)), ("move", "lipLo", (0, 0, -0.003))],
    "mouthPucker": PUCKER,
    "mouthLeft": [("move", "mouth", (0.008, 0, 0))],
    "mouthRight": [("move", "mouth", (-0.008, 0, 0))],
    "mouthRollLower": [("move", "lipLo", (0, 0.005, 0.003))],
    "mouthRollUpper": [("move", "lipUp", (0, 0.005, -0.003))],
    "mouthShrugLower": [("move", "lipLo", (0, -0.003, 0.006)), ("move", "chin", (0, -0.002, 0.004))],
    "mouthShrugUpper": [("move", "lipUp", (0, -0.002, 0.005))],
    "browInnerUp": [("move", "browIn", (0, 0, 0.007))],
    "cheekPuff": [("normal", "puffL", 0.010), ("normal", "puffR", 0.010)],
    "tongueOut": [("move", "tongue", (0, -0.020, -0.002)), ("jawrot", 4), ("move", "lipLo", (0, 0, -0.002))],
    # The 15 speech shapes (Meta's names): whole-mouth poses, each with its jaw.
    "viseme_sil": [("move", "lipUp", (0, 0, -0.0005)), ("move", "lipLo", (0, 0, 0.0005))],
    "viseme_PP": [("move", "lipUp", (0, 0.001, -0.0025)), ("move", "lipLo", (0, 0.001, 0.0025))],
    "viseme_FF": [("jawrot", 3), ("move", "lipLo", (0, 0.004, 0.004)), ("move", "lipUp", (0, 0, 0.002))],
    "viseme_TH": [("jawrot", 6), ("move", "tongue", (0, -0.010, 0.002)), ("move", "lipUp", (0, 0, 0.0015))],
    "viseme_DD": [("jawrot", 5), ("move", "lipUp", (0, 0, 0.002)), ("move", "tongue", (0, -0.003, 0.004))],
    "viseme_kk": [("jawrot", 7), ("move", "tongue", (0, 0.004, 0.004))],
    "viseme_CH": [("jawrot", 4), ("move", "lips", (0, -0.005, 0)), ("pinch", "mouth", 0.004)],
    "viseme_SS": [("jawrot", 2), ("move", "cornerL", (0.004, 0, 0)), ("move", "cornerR", (-0.004, 0, 0))],
    "viseme_nn": [("jawrot", 4), ("move", "tongue", (0, -0.002, 0.004))],
    "viseme_RR": [("jawrot", 5), ("move", "lips", (0, -0.003, 0)), ("pinch", "mouth", 0.005)],
    "viseme_aa": [("jawrot", 16), ("move", "lipUp", (0, 0, 0.002))],
    "viseme_E": [("jawrot", 9), ("move", "cornerL", (0.005, 0, 0.001)), ("move", "cornerR", (-0.005, 0, 0.001))],
    "viseme_I": [("jawrot", 5), ("move", "cornerL", (0.007, 0, 0.002)), ("move", "cornerR", (-0.007, 0, 0.002))],
    "viseme_O": [("jawrot", 11), ("move", "lips", (0, -0.005, 0)), ("pinch", "mouth", 0.007)],
    "viseme_U": [("jawrot", 6), ("move", "lips", (0, -0.008, 0)), ("pinch", "mouth", 0.010)],
    # A man's own shapes.
    "sal_cigarClench": [("move", "cornerL", (-0.002, 0.003, 0)), ("move", "lipUpHalfL", (0, 0, -0.002)),
                        ("move", "lipLoHalfL", (0, 0, 0.003)), ("jawmove", (0.002, 0, 0.001))],
    "vince_toothpickBite": [("jawrot", 2), ("move", "cornerR", (0.001, 0.002, 0.001)),
                            ("move", "lipUpHalfR", (0, 0, -0.0015)), ("move", "lipLoHalfR", (0, 0, 0.002))],
}
FALLBACK = [("move", "mouth", (0, -0.002, 0))]      # a name the table does not know
SIDED_REGIONS = {"lidUp", "lidLo", "eye", "brow", "browOut", "cheek", "puff", "nose", "corner", "lipUpHalf", "lipLoHalf"}


def recipe_for(name, unknown):
    if name in CENTRE:
        return CENTRE[name]
    for word, tag, flip in (("Left", "L", 1.0), ("Right", "R", -1.0)):
        if name.endswith(word) and name[: -len(word)] in SIDED:
            out = []
            for step in SIDED[name[: -len(word)]]:
                region = step[1] + tag if step[1] in SIDED_REGIONS else step[1]
                if step[0] == "move":
                    dx, dy, dz = step[2]
                    out.append(("move", region, (dx * flip, dy, dz)))
                else:
                    out.append((step[0], region) + tuple(step[2:]))
            return out
    unknown.append(name)
    return FALLBACK


def displacement(recipe, P, W, N):
    """Recipe -> how far each point moves (float64, exact zeros kept)."""
    D = np.zeros_like(P, dtype=np.float64)
    zero = np.zeros(len(P))
    for step in recipe:
        kind = step[0]
        if kind == "move":
            D += W.get(step[1], zero)[:, None] * np.array(step[2], dtype=np.float64)
        elif kind == "normal":
            D += W.get(step[1], zero)[:, None] * N * step[2]
        elif kind == "pinch":
            D[:, 0] -= W.get(step[1], zero) * np.clip(P[:, 0] / 0.026, -1.0, 1.0) * step[2]
        elif kind == "jawmove":
            D += W.get("jaw", zero)[:, None] * np.array(step[1], dtype=np.float64)
        elif kind == "jawrot":
            a = np.radians(step[1])
            y = P[:, 1] - JAW_HINGE[1]
            z = P[:, 2] - JAW_HINGE[2]
            w = W.get("jaw", zero)
            D[:, 1] += w * (y * np.cos(a) - z * np.sin(a) - y)
            D[:, 2] += w * (y * np.sin(a) + z * np.cos(a) - z)
        else:
            raise ValueError("unknown recipe step: %r" % (kind,))
    return D


# ---------------------------------------------------------------------------
# Meshes
# ---------------------------------------------------------------------------
def grid_sphere(nu, nv, u_warp=0.0, v_warp=0.0):
    """A closed grid on the unit sphere: nu columns, nv rows, two poles.
    Returns directions (front is -Y, pole axis Z), faces, and a UV per corner."""
    tu = -1.0 + 2.0 * np.arange(nu) / nu
    tv = -1.0 + 2.0 * (np.arange(nv) + 1.0) / (nv + 1.0)
    phi = np.pi * ((1.0 - u_warp) * tu + u_warp * tu ** 3)
    theta = np.pi / 2 + (np.pi / 2) * ((1.0 - v_warp) * tv + v_warp * tv ** 3)
    ph, th = np.meshgrid(phi, theta)                     # rows x columns
    d = np.stack([np.sin(th) * np.sin(ph), -np.sin(th) * np.cos(ph), np.cos(th)], axis=-1).reshape(-1, 3)
    d = np.vstack([d, [[0.0, 0.0, 1.0]], [[0.0, 0.0, -1.0]]])
    top, bottom = nu * nv, nu * nv + 1
    faces, uvs = [], []
    for j in range(nv - 1):
        for i in range(nu):
            i2 = (i + 1) % nu
            faces.append((j * nu + i, (j + 1) * nu + i, (j + 1) * nu + i2, j * nu + i2))
            u0, u1 = i / nu, (i + 1) / nu
            v0, v1 = 1.0 - (j + 1) / (nv + 1), 1.0 - (j + 2) / (nv + 1)
            uvs += [(u0, v0), (u0, v1), (u1, v1), (u1, v0)]
    for i in range(nu):
        i2 = (i + 1) % nu
        u0, u1 = i / nu, (i + 1) / nu
        faces.append((top, i, i2))
        uvs += [((u0 + u1) / 2, 1.0), (u0, 1.0 - 1.0 / (nv + 1)), (u1, 1.0 - 1.0 / (nv + 1))]
        faces.append((bottom, (nv - 1) * nu + i2, (nv - 1) * nu + i))
        uvs += [((u0 + u1) / 2, 0.0), (u1, 1.0 / (nv + 1)), (u0, 1.0 / (nv + 1))]
    return d, faces, np.array(uvs, dtype=np.float32)


def material(name, rgb, rough=0.8):
    """A plain coloured material the glTF exporter can read (Principled BSDF)."""
    m = bpy.data.materials.get(name)
    if m is not None:
        return m
    m = bpy.data.materials.new(name)
    m.diffuse_color = (rgb[0], rgb[1], rgb[2], 1.0)
    try:
        m.use_nodes = True                  # needed before Blender 5; a no-op after
    except Exception:
        pass
    tree = m.node_tree
    bsdf = next((n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        bsdf = tree.nodes.new("ShaderNodeBsdfPrincipled")
        out = next((n for n in tree.nodes if n.type == "OUTPUT_MATERIAL"), None) or tree.nodes.new("ShaderNodeOutputMaterial")
        tree.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (rgb[0], rgb[1], rgb[2], 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = 0.0
    return m


def make_object(name, P, faces, uvs, mat, origin=(0.0, 0.0, 0.0), parent=None):
    origin = np.array(origin, dtype=np.float64)
    me = bpy.data.meshes.new(name)
    me.from_pydata((P - origin).astype(np.float32).tolist(), [], faces)
    me.validate()
    if uvs is not None:
        me.uv_layers.new(name="UVMap").data.foreach_set("uv", uvs.ravel())
    if hasattr(me, "shade_smooth"):
        me.shade_smooth()
    else:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    ob.location = origin.tolist()
    bpy.context.scene.collection.objects.link(ob)
    if parent is not None:
        ob.parent = parent                      # parent sits at the origin, unrotated
    return ob


def add_shapes(ob, names, P, W, N, unknown, origin=(0.0, 0.0, 0.0), keep_empty=True, fix=None):
    """One shape key per name. A point the shape does not move keeps the very
    same numbers as the basis. Returns the share of points each shape moves."""
    origin = np.array(origin, dtype=np.float64)
    n = len(P)
    basis = np.empty(n * 3, dtype=np.float32)
    ob.data.vertices.foreach_get("co", basis)
    basis = basis.reshape(n, 3)
    fields = []
    for name in names:
        D = displacement(recipe_for(name, unknown), P, W, N)
        if fix is not None:
            D = fix(P, D)
        moved = np.linalg.norm(D, axis=1) > 1e-7
        if moved.any() or keep_empty:
            fields.append((name, D, moved))
    if not fields:
        return {}
    ob.shape_key_add(name="Basis", from_mix=False)
    shares = {}
    for name, D, moved in fields:
        co = basis.copy()
        co[moved] = ((P[moved] - origin) + D[moved]).astype(np.float32)
        ob.shape_key_add(name=name, from_mix=False).data.foreach_set("co", co.ravel())
        shares[name] = float(moved.sum()) / n
    return shares


def arch(z_lo, z_hi, y_front, segs=24):
    """A row of teeth as one closed arch (a bent bar)."""
    rx, ry, thick = 0.020, 0.024, 0.004
    cy = y_front + ry
    ang = np.radians(np.linspace(-80.0, 80.0, segs + 1))
    P, faces = [], []
    for a in ang:
        for r_off, z in ((0.0, z_lo), (0.0, z_hi), (-thick, z_hi), (-thick, z_lo)):
            P.append(((rx + r_off) * np.sin(a), cy - (ry + r_off) * np.cos(a), z))
    for s in range(segs):
        a0, b0 = 4 * s, 4 * (s + 1)
        for k in range(4):
            k2 = (k + 1) % 4
            faces.append((a0 + k, a0 + k2, b0 + k2, b0 + k))
    faces.append((0, 3, 2, 1))
    e = 4 * segs
    faces.append((e, e + 1, e + 2, e + 3))
    return np.array(P), faces


def lid_patch(centre, sx, upper, na=14, ne=5):
    """A strip of sphere over the eyeball: the upper or the lower lid.
    Returns points, faces and each point's weight (1 at the lid's edge)."""
    R = EYE_R * 1.08
    az = np.radians(np.linspace(-65.0, 65.0, na))
    el = np.radians(np.linspace(85.0, 25.0, ne) if upper else np.linspace(-85.0, -35.0, ne))
    P, w = [], []
    for j, e in enumerate(el):
        for a in az:
            P.append((centre[0] + R * np.sin(a) * sx, centre[1] - R * np.cos(a) * np.cos(e), centre[2] + R * np.cos(a) * np.sin(e)))
            w.append(j / (ne - 1.0))
    faces = []
    for j in range(ne - 1):
        for i in range(na - 1):
            q = (j * na + i, (j + 1) * na + i, (j + 1) * na + i + 1, j * na + i + 1)
            faces.append(q if (sx > 0) == upper else q[::-1])
    return np.array(P), faces, np.array(w)


def signed_volume(P, faces):
    v = 0.0
    for f in faces:
        for k in range(1, len(f) - 1):
            v += np.dot(P[f[0]], np.cross(P[f[k]], P[f[k + 1]]))
    return v / 6.0


def clear_scene():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for block in list(coll):
            coll.remove(block)


def build(points, names, parts):
    """Build the head and its parts in an empty scene. Returns facts about it."""
    clear_scene()
    unknown = []
    info = {"target_points": points, "objects": {}, "warnings": []}

    # --- the head -----------------------------------------------------------
    nu, nv = pick_grid(points)
    d, faces, uvs = grid_sphere(nu, nv, FRONT_WARP, ROW_WARP)
    P0 = d * np.array([A, B, C])
    P, N = shape_head(P0)
    W = head_regions(P0)
    head = make_object("head", P, faces, uvs, material("clay", (0.80, 0.56, 0.42)))
    shares = add_shapes(head, names, P, W, N, unknown)
    info["grid"] = {"columns": nu, "rows": nv}
    info["objects"]["head"] = {"points": len(P), "faces": len(faces), "shapes": len(shares)}
    info["head_points"] = len(P)
    info["head_points_in_file"] = exported_points(nu, nv)
    info["shares"] = shares

    # --- where the parts sit ------------------------------------------------
    def surface(x, z):
        p, _ = shape_head(np.array([[x, base_y(x, z), z]]))
        return p[0]
    lip_y = surface(0.0, ZM + 0.010)[1]                 # front of the upper lip
    teeth_y = lip_y + 0.006
    eye_c = {}
    for tag, sx in (("L", 1.0), ("R", -1.0)):
        floor = surface(sx * EYE_X, EYE_Z)              # bottom of the socket
        eye_c[tag] = np.array([floor[0], floor[1] + 0.6 * EYE_R, floor[2]])

    def rigid(n, **regions):                           # weights for a part that moves as one piece
        w = {k: np.full(n, v, dtype=np.float64) for k, v in regions.items()}
        return w

    def add_part(key, ob, n_points, n_faces, shares):
        info["objects"][key] = {"points": n_points, "faces": n_faces, "shapes": len(shares),
                                "shape_names": list(shares.keys())}

    built = set()
    for label in parts:
        low = label.lower()
        if "teeth" in low and "upper" in low:
            p, f = arch(ZM + 0.001, ZM + 0.008, teeth_y)
            ob = make_object("teeth_upper", p, f, None, material("tooth", (0.90, 0.86, 0.74), 0.5), parent=head)
            add_part("teeth_upper", ob, len(p), len(f), {})
        elif "teeth" in low and "lower" in low:
            p, f = arch(ZM - 0.008, ZM - 0.001, teeth_y + 0.002)
            ob = make_object("teeth_lower", p, f, None, material("tooth", (0.90, 0.86, 0.74), 0.5), parent=head)
            sh = add_shapes(ob, names, p, rigid(len(p), jaw=1.0), np.zeros_like(p), unknown, keep_empty=False)
            add_part("teeth_lower", ob, len(p), len(f), sh)
        elif "tongue" in low:
            dd, f, uv = grid_sphere(16, 9)
            c = np.array([0.0, teeth_y + 0.024, ZM - 0.004])
            p = dd * np.array([0.014, 0.022, 0.005]) + c
            w = rigid(len(p), jaw=1.0)
            w["tongue"] = S(c[1] - p[:, 1], -0.005, 0.022)          # the tip moves most
            ob = make_object("tongue", p, f, uv, material("tongue", (0.62, 0.22, 0.22), 0.6), parent=head)
            sh = add_shapes(ob, names, p, w, np.zeros_like(p), unknown, keep_empty=False)
            add_part("tongue", ob, len(p), len(f), sh)
        elif "eyeball" in low:
            for tag in ("L", "R"):
                dd, f, uv = grid_sphere(24, 11)
                p = dd * EYE_R + eye_c[tag]
                ob = make_object("eyeball_" + tag, p, f, uv, material("eyeball", (0.93, 0.91, 0.86), 0.3),
                                 origin=eye_c[tag], parent=head)   # its origin is its centre, so it turns in place
                add_part("eyeball_" + tag, ob, len(p), len(f), {})
        elif "lid" in low:
            pts, fcs, w = [], [], {}
            off = 0
            for tag, sx in (("L", 1.0), ("R", -1.0)):
                for upper in (True, False):
                    p, f, wt = lid_patch(eye_c[tag], sx, upper)
                    key = ("lidUp" if upper else "lidLo") + tag
                    for k in ("lidUpL", "lidLoL", "lidUpR", "lidLoR", "eyeL", "eyeR"):
                        w.setdefault(k, [])
                    for k in w:
                        w[k].append(wt if k == key else (wt * 0.5 if k == "eye" + tag else np.zeros(len(p))))
                    pts.append(p)
                    fcs += [tuple(i + off for i in face) for face in f]
                    off += len(p)
            p = np.vstack(pts)
            w = {k: np.concatenate(v) for k, v in w.items()}
            centres = np.where(p[:, 0:1] > 0, eye_c["L"], eye_c["R"])

            def on_ball(P_, D_, centres=centres):
                # keep a moved lid point on the ball it slides over
                q = P_ + D_ - centres
                q *= (EYE_R * 1.08) / np.linalg.norm(q, axis=1, keepdims=True)
                out = q + centres - P_
                out[np.linalg.norm(D_, axis=1) <= 1e-7] = 0.0
                return out
            ob = make_object("eyelids", p, fcs, None, material("clay", (0.80, 0.56, 0.42)), parent=head)
            sh = add_shapes(ob, names, p, w, np.zeros_like(p), unknown, keep_empty=False, fix=on_ball)
            add_part("eyelids", ob, len(p), len(fcs), sh)
        else:
            info["warnings"].append("part %r in faces.shapes.parts has no builder; not built" % label)
            continue
        built.add(label)

    vol = signed_volume(P, faces)
    if vol <= 0:
        raise RuntimeError("head faces point inward (signed volume %.6f)" % vol)
    info["head_volume_litres"] = vol * 1000.0
    for name in sorted(set(unknown)):
        info["warnings"].append("shape %r has no recipe; it was given the fallback move" % name)
    return info


def export(path, sparse, normals):
    t0 = time.perf_counter()
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_apply=False,                 # applying modifiers would drop the shape keys
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_morph=True,
        export_morph_normal=normals,
        export_morph_tangent=False,
        export_try_sparse_sk=sparse,        # "Try using Sparse Accessor if it saves space"
        export_try_omit_sparse_sk=False,
        export_animations=False,
        export_skins=False,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
    )
    return time.perf_counter() - t0


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(prog="make_test_head.py")
    ap.add_argument("config")
    ap.add_argument("--out", default=None)
    ap.add_argument("--only", choices=["film", "rough"], default=None)
    ap.add_argument("--variants", default=",".join(VARIANTS))
    a = ap.parse_args(argv)

    t_start = time.perf_counter()
    config_path = os.path.abspath(a.config)
    with open(config_path, "r", encoding="utf-8") as fh:
        cfg = json.load(fh)
    faces_cfg = cfg["faces"]
    shapes = faces_cfg["shapes"]
    names = list(shapes["arkit"]) + list(shapes["visemes"])
    for man in shapes["extras"]:
        names += list(shapes["extras"][man])
    if len(set(names)) != len(names):
        raise SystemExit("faces.shapes holds a name twice")
    parts = list(shapes["parts"])
    budgets = {k: v["headPoints"] for k, v in faces_cfg["budgets"].items()
               if isinstance(v, dict) and "headPoints" in v}
    if a.only:
        budgets = {a.only: budgets[a.only]}
    variants = [v for v in a.variants.split(",") if v]
    for v in variants:
        if v not in VARIANTS:
            raise SystemExit("unknown variant %r" % v)
    out_dir = a.out or os.path.join(os.path.dirname(os.path.dirname(config_path)), "out", "work", "phase0")
    os.makedirs(out_dir, exist_ok=True)

    print("[head] Blender %s, config %s" % (bpy.app.version_string, config_path))
    print("[head] shapes from config: %d arkit + %d visemes + %d extras = %d; parts: %s"
          % (len(shapes["arkit"]), len(shapes["visemes"]),
             len(names) - len(shapes["arkit"]) - len(shapes["visemes"]), len(names), parts))

    rows, report = [], {"blender": bpy.app.version_string, "shape_count": len(names), "heads": {}}
    for budget, points in budgets.items():
        t0 = time.perf_counter()
        info = build(points, names, parts)
        info["build_seconds"] = time.perf_counter() - t0
        sh = np.array([info["shares"][n] for n in names])
        info["share_moved"] = {"mean": float(sh.mean()), "median": float(np.median(sh)),
                               "min": float(sh.min()), "max": float(sh.max()),
                               "min_name": names[int(sh.argmin())], "max_name": names[int(sh.argmax())]}
        print("[head] %s: budget %d points -> head %d points in the file (%d in Blender: %d columns x %d rows + 2), built in %.2f s"
              % (budget, points, info["head_points_in_file"], info["head_points"], info["grid"]["columns"],
                 info["grid"]["rows"], info["build_seconds"]))
        print("[head] %s: share of head points one shape moves: mean %.1f%%, median %.1f%%, least %.1f%% (%s), most %.1f%% (%s)"
              % (budget, 100 * sh.mean(), 100 * np.median(sh), 100 * sh.min(), info["share_moved"]["min_name"],
                 100 * sh.max(), info["share_moved"]["max_name"]))
        for key, o in info["objects"].items():
            if key != "head":
                print("[head] %s: part %-12s %5d points, %2d shapes" % (budget, key, o["points"], o["shapes"]))
        for wline in info["warnings"]:
            print("[head] WARNING: " + wline)
        info["files"] = {}
        for variant in variants:
            storage, nrm = variant.split(".")
            fname = "test-head.%s.%s.glb" % (budget, variant)
            path = os.path.join(out_dir, fname)
            secs = export(path, sparse=(storage == "sparse"), normals=(nrm == "normals"))
            size = os.path.getsize(path)
            rows.append((fname, size, secs))
            info["files"][fname] = {"bytes": size, "export_seconds": secs}
        report["heads"][budget] = info

    total = time.perf_counter() - t_start
    peak_kb = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    report["total_seconds"] = total
    report["peak_rss_kb"] = peak_kb
    with open(os.path.join(out_dir, "test-head.report.json"), "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=1)

    print("")
    print("| file | bytes | MB | export s |")
    print("| --- | ---: | ---: | ---: |")
    for fname, size, secs in rows:
        print("| %s | %d | %.2f | %.2f |" % (fname, size, size / 1e6, secs))
    print("")
    for budget, info in report["heads"].items():
        print("[head] %s: build %.2f s, exports %.2f s" % (budget, info["build_seconds"],
              sum(f["export_seconds"] for f in info["files"].values())))
    print("[head] whole run inside Blender: %.2f s; peak memory (ru_maxrss) %d kB = %.0f MB"
          % (total, peak_kb, peak_kb / 1024.0))
    print("[head] wrote %d files to %s" % (len(rows), out_dir))


if __name__ == "__main__":
    main()

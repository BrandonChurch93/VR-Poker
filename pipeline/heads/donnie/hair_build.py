"""Donnie's hair, fringe and brows, built on the rest skin. Run inside Blender (bpy, mathutils, numpy only).

Every number is in hair.json beside this file. Nothing is read from build_head.py or donnie.json, so the head's
builder wires each piece in with one call:

    import hair_build as HB
    img, tint = HB.strand_picture(path, px)             # then STRAND_GAIN.update(HB.STRAND_GAIN) for hair_colour()
    hv, hf, huv = HB.build_hair(nth, nz, skin, voxel, most)
    fv, ff, fuv = HB.build_fringe(skin, nu, nv, hair=(hv, hf))
    V, F, puv = HB.build_brow(skin, "brow_L", nu, nv)   # laid on the rest skin; the caller binds it

`skin` is build_head.Skin: .P (points, mm), .tris, .bvh, .from_front(x, z), .nearest(p).
Frame: x to his left, minus y to the front, z up from the eye line, millimetres.
RECORD collects what was measured while building (counts, how even the strands' width is).
"""
import json
import math
import os

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform

HERE = os.path.dirname(os.path.abspath(__file__))
H = json.load(open(os.path.join(HERE, "hair.json")))
OFF = H["depthToY"]                 # depth behind the cornea -> y
STRAND_GAIN = {}                    # "times": the lightest strand over the middle one (what the points' colour is multiplied by)
RECORD = {}


def smooth01(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def unit(a):
    a = np.asarray(a, float)
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)


def edges_of(polys):
    E = {}
    for p in polys:
        p = tuple(p)
        for a, b in zip(p, p[1:] + p[:1]):
            k = (a, b) if a < b else (b, a)
            E[k] = E.get(k, 0) + 1
    return np.array(list(E.keys())), np.array(list(E.values()))


def outward(V, F, direction):
    """faces turned so their normals point away from the middle of the piece (or along `direction`)."""
    cen = V.mean(0)
    tot = 0.0
    for f in F:
        a, b, c = V[f[0]], V[f[1]], V[f[2]]
        n = np.cross(b - a, c - a)
        tot += float(n @ (direction if direction is not None else (a + b + c) / 3 - cen))
    return [tuple(f[::-1]) for f in F] if tot < 0 else [tuple(f) for f in F]


def tier_of(count, key):
    """film or rough, told from a count the caller gives (the larger is film)"""
    return "film" if count >= key else "rough"


# ------------------------------------------------------------------ the strands' picture
def strand_layout():
    """where the strands of one repeat lie: their edges (0..1), each strand's own height, each groove's depth share
    (1.0 = the groove between two locks), and the locks: the strands are gathered into locks of uneven size.
    The same numbers cut the picture and ridge the clay."""
    sp = H["strandPicture"]
    rng = np.random.default_rng(sp["seed"])
    n = sp["strands"]
    w = 1.0 + sp["widthSwing"] * rng.uniform(-1, 1, n)
    edges = np.r_[0.0, np.cumsum(w / w.sum())]
    top = 1.0 - 0.18 * rng.uniform(0, 1, n)
    groove = rng.uniform(sp["grooveShare"][0], sp["grooveShare"][1], n)       # groove k lies at edges[k] (the left edge of strand k)
    k = 0
    while k < n:                                                              # a lock starts at strand k
        groove[k] = 1.0
        k += int(rng.integers(sp["lockStrands"][0], sp["lockStrands"][1] + 1))
    phase = rng.uniform(0, 1, n)
    waves = rng.integers(1, 3, n)
    return edges, top, groove, phase, waves


def strand_height(U, Vv):
    """the clay's height (mm) over one repeat and how light it is (0..1): U across (0..1), Vv along (0..1).
    A lock is a rounded bundle lockDeepMm high; on it lie its strands, each a fine roll fineDeepMm high."""
    sp = H["strandPicture"]
    edges, top, groove, phase, waves = strand_layout()
    n = sp["strands"]
    rng = np.random.default_rng(sp["seed"] + 1)
    wander = sp["wanderShare"] * (np.sin(2 * math.pi * (Vv + rng.uniform())) + 0.5 * np.sin(2 * math.pi * (2 * Vv + rng.uniform())))
    Uw = (U + wander) % 1.0
    k = np.clip(np.searchsorted(edges, Uw, side="right") - 1, 0, n - 1)
    t = (Uw - edges[k]) / (edges[k + 1] - edges[k])
    rod = np.clip(1 - (2 * t - 1) ** 2, 0, 1) ** sp["rodPower"]               # a roll of clay seen across (1.0: its slope runs evenly from crest to groove, so the whole strand is shaded, not only its edges)
    kl, kr = k, (k + 1) % n

    def deep(q):                                                              # a groove swells and fades along the strand
        d = groove[q] * (1 - sp["fadeAlong"] * (0.5 + 0.5 * np.sin(2 * math.pi * (waves[q] * Vv + phase[q]))))
        return np.where(groove[q] >= 1.0, 1.0, d)
    g = deep(kl) * (1 - t) + deep(kr) * t
    # the lock this strand belongs to: from the lock's own left groove to the next lock's
    starts = np.nonzero(groove >= 1.0)[0]
    le = np.r_[edges[starts], edges[starts[0]] + 1.0]
    Ul = np.where(Uw < le[0], Uw + 1.0, Uw)
    q = np.clip(np.searchsorted(le, Ul, side="right") - 1, 0, len(le) - 2)
    tl = (Ul - le[q]) / (le[q + 1] - le[q])
    pw = sp["lockSquare"]
    lrod = np.clip(1 - np.abs(2 * tl - 1) ** pw, 0, 1) ** (1 / pw)            # a bundle seen across, flatter on top than a roll
    dice = np.random.default_rng(sp["seed"] + 2)
    ltop = (1.0 - sp["lockTopSwing"] * dice.uniform(0, 1, len(le)))[q]         # the locks differ in height
    lsoft = (1.0 + sp["lockGrooveSwing"] * dice.uniform(-1, 1, len(le)))[q]     # and in how dark and wide their groove reads
    fine = top[k] * (1 - (1 - rod) * g)
    h = sp["lockDeepMm"] * ltop * lrod + sp["fineDeepMm"] * fine * (0.35 + 0.65 * lrod)
    # the locks are gathered again into fat clumps of clumpLocks[0] to [1] locks: a broad rounded back with a cleft at each side
    cdice = np.random.default_rng(sp["seed"] + 3)
    cs = [0]
    while True:
        nx = cs[-1] + int(cdice.integers(sp["clumpLocks"][0], sp["clumpLocks"][1] + 1))
        if nx >= len(starts) - 1:
            break
        cs.append(nx)
    ce = np.r_[edges[starts[cs]], edges[starts[0]] + 1.0]
    Uc = np.where(Uw < ce[0], Uw + 1.0, Uw)
    qc = np.clip(np.searchsorted(ce, Uc, side="right") - 1, 0, len(ce) - 2)
    tcl = (Uc - ce[qc]) / (ce[qc + 1] - ce[qc])
    crod = np.clip(1 - (2 * tcl - 1) ** 2, 0, 1)
    ctop = (1.0 - 0.4 * cdice.uniform(0, 1, len(ce)))[qc]
    h = h + sp["clumpDeepMm"] * ctop * crod
    sc = sp["colour"]
    light = (sc["grooveTimes"] + (1 - sc["grooveTimes"]) * lrod ** (sc["gamma"] * lsoft)) * (sc["fineGrooveTimes"] + (1 - sc["fineGrooveTimes"]) * fine)
    light = light * (sc["clumpGrooveTimes"] + (1 - sc["clumpGrooveTimes"]) * crod ** 0.6)
    streak = 0.5 + 0.5 * np.sin(2 * math.pi * (waves[k] * Vv + phase[k] + 0.3))   # the crest of a strand catches the light in streaks along it
    light = light * (1 + sc["crestTimes"] * rod ** 3 * top[k] * (0.4 + 0.6 * streak))
    return h, k, light


def strand_picture(path, px=512):
    """the strands as a normal map that repeats, with a grey tint picture (returned as (image, tint image))."""
    sp = H["strandPicture"]
    u = (np.arange(px) + 0.5) / px
    U, Vv = np.meshgrid(u, u)
    if px <= 256:
        Vv = np.full_like(Vv, 0.25)             # the rough head's strands are one row drawn out along the strand
    h, k, light = strand_height(U, Vv)
    mm_px = sp["tileAcrossMm"] / px, sp["tileAlongMm"] / px
    du = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * mm_px[0])
    if px <= 256:
        # on the rough head each facet draws the strands with its own lean, so a steep normal lights every facet
        # by itself (seen from the seat in the game's light); there the strands are carried more by the tint
        du = du * sp.get("roughNormalTimes", 1.0)
    dv = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * mm_px[1])
    n = np.stack([-du, -dv, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    img = bpy.data.images.new("donnie_hair_strands", px, px, alpha=False, is_data=True)
    rgba = np.ones((px, px, 4), np.float32); rgba[..., :3] = n * 0.5 + 0.5
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = path; img.file_format = "PNG"; img.save()
    img.colorspace_settings.name = "Non-Color"
    sc = sp["colour"]
    m = light
    dice = np.random.default_rng(sc["seed"])
    m = m * (1 + sc["strandSwing"] * dice.uniform(-1, 1, sp["strands"]))[k]
    if px <= 256:
        m = m ** sc.get("roughPower", 1.0)     # the rough head's strands lean on the tint (its normal is flatter): grooves a little darker
    m = m / np.median(m)                       # the middle of the picture keeps the piece's own colour
    STRAND_GAIN["times"] = float(m.max())
    # the hair's and the fringe's own share of the tint, red, green, blue (B923 (1)): the picture stays grey, since the
    # brows are drawn with the same picture and keep theirs; hair_colour("hair") multiplies the points' colour by these
    # roughHairTimes: the rough head's normal is flatter, so its grooves are shaded less and the same tint reads lighter
    # there under the proof light (MEASURED); this one number brings the rough hair back to the film's lightness
    rough_t = sc.get("roughHairTimes", 1.0) if px <= 256 else 1.0
    STRAND_GAIN["hair"] = [float(STRAND_GAIN["times"] * t_ * rough_t) for t_ in sc.get("hairTimes", [1.0, 1.0, 1.0])]
    m = m / m.max()
    enc = np.where(m <= 0.0031308, m * 12.92, 1.055 * m ** (1 / 2.4) - 0.055)
    tint = bpy.data.images.new("donnie_hair_strand_colour", px, px, alpha=False)
    rgba = np.ones((px, px, 4), np.float32); rgba[..., :3] = enc[..., None]
    tint.pixels.foreach_set(rgba.ravel())
    tint.filepath_raw = path[:-4] + "-colour.jpg"; tint.file_format = "JPEG"; tint.save(quality=sc["jpegQuality"])
    RECORD.setdefault("strandPicture", {})[str(px)] = dict(strandsAcrossOneRepeat=sp["strands"], repeatAcrossMm=sp["tileAcrossMm"],
                                                           meanStrandMm=sp["tileAcrossMm"] / sp["strands"],
                                                           locksAcrossOneRepeat=int((strand_layout()[2] >= 1.0).sum()), lightestOverMiddle=STRAND_GAIN["times"])
    return img, tint


# ------------------------------------------------------------------ the flow of the strands
def flow_dir(P):
    """which way a strand runs at each place (unit vectors), and the outward direction used to tell left from right."""
    f = H["flow"]
    cy, cz = f["centre"]
    y, z = P[:, 1] - cy, P[:, 2] - cz
    rot = unit(np.stack([np.zeros(len(P)), z, -y], 1))                        # up the front, back over the top, down the back
    root = np.array(f["fanFrom"], float)
    rad = P - root
    dist = np.linalg.norm(rad, axis=1)
    fan = f["fan"] * np.exp(-dist / f["fanReachMm"])
    # the fan leans a strand sideways only, by its distance from the middle over its distance from the fan's root
    # along the strand (a lean pointing into the clay made the strands kink at every row of points)
    lean = P[:, 0] / np.maximum(np.hypot(rad[:, 1], rad[:, 2]), 20.0)
    d = rot + (fan * lean)[:, None] * np.array([[1.0, 0.0, 0.0]])
    # beside the forehead the strands are combed down the side of the head (F3 shows them running down there; P3
    # shows the temple's strands level. The two sheets differ; this strip follows F3, behind it P3's direction returns)
    tc = f["templeComb"]
    wt = smooth01((np.abs(P[:, 0]) - tc["fromHalfWidthMm"][0]) / (tc["fromHalfWidthMm"][1] - tc["fromHalfWidthMm"][0])) \
        * smooth01((tc["depth"][1] - (P[:, 1] - OFF)) / (tc["depth"][1] - tc["depth"][0])) \
        * smooth01((P[:, 2] - tc["z"][0]) / 30.0) * smooth01((tc["z"][1] - P[:, 2]) / 20.0)
    if "fanPoint" in tc:                                                      # the temple's strands fan out from a point by the roll's corner: down to the sideburn, back over the ear
        fy, fz = tc["fanPoint"][0] + OFF, tc["fanPoint"][1]
        comb = unit(np.stack([np.zeros(len(P)), np.maximum(P[:, 1] - fy, 5.0), np.minimum(P[:, 2] - fz, -5.0)], 1))
    else:
        comb = unit(np.array([[0.0, tc["back"], -1.0]]))
    d = d + (tc["strength"] * wt)[:, None] * comb
    hang = smooth01((f["hangFromZ"] - P[:, 2]) / (f["hangFromZ"] - f["hangToZ"]))
    d = unit(d) * (1 - hang[:, None]) + hang[:, None] * np.array([0.0, 0.0, -1.0])
    d = unit(d)
    up = smooth01(z / 60.0)
    out = unit(np.stack([P[:, 0], y, z * up], 1))
    return d, out


def solve_field(n, I, J, t, rounds=4000, tol=1e-7):
    """numbers x on the points with x[J] - x[I] as near t as can be, for every edge at once (least squares,
    conjugate gradients). The answer is free by one constant; the caller pins it."""
    deg = (np.bincount(I, minlength=n) + np.bincount(J, minlength=n)).astype(float)
    deg = np.maximum(deg, 1.0)

    def A(x):
        d = x[J] - x[I]
        return np.bincount(J, d, n) - np.bincount(I, d, n) + 1e-9 * x
    b = np.bincount(J, t, n) - np.bincount(I, t, n)
    x = np.zeros(n); r = b.copy(); zv = r / deg; p = zv.copy(); rz = r @ zv
    b2 = max(float(b @ b), 1e-30)
    for it in range(rounds):
        Ap = A(p)
        a = rz / max(float(p @ Ap), 1e-30)
        x += a * p; r -= a * Ap
        if float(r @ r) < tol * tol * b2:
            break
        zv = r / deg; rz2 = r @ zv
        p = zv + (rz2 / rz) * p; rz = rz2
    return x, it + 1


def flow_uv(V, faces, key):
    """each point's place across the strands (u, in repeats of the picture) and along them (v, in repeats)."""
    sp = H["strandPicture"]
    E = edges_of(faces)[0]
    I, J = E[:, 0], E[:, 1]
    mid = 0.5 * (V[I] + V[J])
    d, out = flow_dir(mid)
    # the surface's own outward direction at each edge (from the faces), so that "across the strands" lies in the surface
    N = np.zeros_like(V)
    for fc in faces:
        p_ = V[list(fc)]
        nrm = np.zeros(3)
        for q_ in range(1, len(fc) - 1):
            nrm += np.cross(p_[q_] - p_[0], p_[q_ + 1] - p_[0])
        for i_ in fc:
            N[i_] += nrm
    n = unit(N[I] + N[J])
    d = unit(d - (d * n).sum(1)[:, None] * n)
    g = np.cross(n, d)
    e = V[J] - V[I]
    # a fan cannot keep one strand width: its strands widen with the distance from the fan's root. Where the fan
    # leads, the width asked for is that of a true fan (fanEvenAtMm from the root it is the picture's own width)
    f_ = H["flow"]
    r_ = np.linalg.norm(mid - np.array(f_["fanFrom"], float), axis=1)
    fw = f_["fan"] * np.exp(-r_ / f_["fanReachMm"])
    fw = np.clip(fw, 0.0, 1.0)
    wide = (1 - fw) + fw * np.clip(r_ / f_["fanEvenAtMm"], 0.7, 2.0)
    tu = (e * g).sum(1) / (sp["tileAcrossMm"] * wide)
    tv = (e * d).sum(1) / sp["tileAlongMm"]
    u, it_u = solve_field(len(V), I, J, tu)
    v, it_v = solve_field(len(V), I, J, tv)
    a = int(np.argmin(np.linalg.norm(V - np.array(H["flow"]["anchor"], float), axis=1)))
    u = u - u[a]; v = v - v[a]
    # how even the strands' width is: over each edge, the step of u the solve gave against the step asked for
    got = u[J] - u[I]
    big = np.abs(tu) > 0.02
    ratio = got[big] / tu[big]
    RECORD.setdefault("flow", {})[key] = dict(points=int(len(V)), edges=int(len(E)), roundsU=int(it_u), roundsV=int(it_v),
                                              strandWidthAgainstAsked=dict(p05=float(1 / np.percentile(ratio, 95)), median=float(1 / np.median(ratio)), p95=float(1 / max(np.percentile(ratio, 5), 1e-6))),
                                              note="edges whose asked step across is over 0.02 of a repeat; 1.0 = the strand is as wide as hair.json asks")
    return u, v


def lock_ridge(u):
    """the clay's own ridges: one rounded ridge between each pair of deep grooves of the picture (-1 in the groove, +1 on top)."""
    sp = H["strandPicture"]
    edges, top, groove, phase, waves = strand_layout()
    cuts = edges[:-1][groove >= 1.0]
    cuts = np.r_[cuts, cuts[0] + 1.0]
    uu = u % 1.0
    uu = np.where(uu < cuts[0], uu + 1.0, uu)
    k = np.clip(np.searchsorted(cuts, uu, side="right") - 1, 0, len(cuts) - 2)
    t = (uu - cuts[k]) / (cuts[k + 1] - cuts[k])
    return 2 * np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) - 1


# ------------------------------------------------------------------ the hair
def _solid(name, V_, F_):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V_], [], [tuple(int(i) for i in f) for f in F_]); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob


def _drop(ob):
    dm = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(dm)


def _thin(V, faces, ratio):
    ob = _solid("hair_thin", V, faces)
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.decimate(ratio=ratio)
    bpy.ops.object.mode_set(mode="OBJECT")
    V2 = np.array([v.co[:] for v in ob.data.vertices]); F2 = [tuple(p_.vertices) for p_ in ob.data.polygons]
    _drop(ob)
    return V2, F2


def _slices():
    hp = H["lump"]
    S = np.array(hp["slices"], float)
    S = S[np.argsort(S[:, 0])]
    cr = hp.get("crown")
    if cr:
        z = S[:, 0]
        top = z.max()
        k = (cr["topMm"] - cr["fromMm"]) / (top - cr["fromMm"])
        S[:, 0] = np.where(z > cr["fromMm"], cr["fromMm"] + (z - cr["fromMm"]) * k, z)
    return S


def build_hair(nth, nz, skin, voxel, most):
    """The hair as one lump of clay, carved (the head builder's route, kept): a closed lump from the slices measured
    on both sheets, the face cut out along P3's hairline, a hole for each ear, re-skinned evenly, its cut edges laid
    onto the skin. New here: the crown's height, the strands' flow solved on the surface (flow_uv), the clay ridged
    only where the picture has its deep grooves, a sideburn lock in front of each ear, and the tips.
    returns (points N x 3 mm, faces, corner UVs)."""
    hp = H["lump"]
    tier = "film" if most >= 4000 else "rough"
    S = _slices()
    zs = np.linspace(S[-1, 0], S[0, 0], nz)
    a = np.interp(zs, S[:, 0], S[:, 1]); f = np.interp(zs, S[:, 0], S[:, 2]); b = np.interp(zs, S[:, 0], S[:, 3])
    f = np.where(zs < hp["rollFromMm"], np.minimum(f, hp["lumpFrontMm"]), f)
    off = OFF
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
    # at the temple and in front of the ear the hair is a thin coat on the skin (P3: the temple's hair and the
    # sideburn lock), thinner than the slices can say: there the lump is pushed out to stand coatMm off the skin
    ct = hp["coat"]
    for i in range(len(V)):
        d_, z_ = V[i, 1] - off, V[i, 2]
        if ct["depth"][0] < d_ < ct["depth"][1] and ct["z"][0] < z_ < ct["z"][1] and abs(V[i, 0]) > ct["fromHalfWidthMm"]:
            hit, n, fi, dist = skin.nearest(V[i])
            if float((V[i] - hit) @ n) < ct["coatMm"]:
                V[i] = np.array(hit) + np.array(n) * ct["coatMm"]
    faces = outward(V, faces, None)

    def prism(name, outline, x0, x1):
        """a side-view outline [(depth, z)...] pushed through from x0 to x1"""
        n = len(outline)
        pv = [(x0, d_ + off, z_) for d_, z_ in outline] + [(x1, d_ + off, z_) for d_, z_ in outline]
        pf = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        pv = np.array(pv)
        return _solid(name, pv, outward(pv, pf, None))
    lump = _solid("hair_lump", V, faces)
    line = [tuple(p_) for p_ in hp["hairline"]]
    # the face is cut out along P3's hairline; across the forehead the roll's lower edge is an arch on F3 (highest in
    # the middle, lower toward the temples), so the cutter is not one outline pushed straight through: it is the
    # outline at several distances from the middle, its forehead points lowered by the arch's drop there
    arch = np.array(hp["rollEdge"]["dropAtX"], float)
    n_fore = hp["rollEdge"]["hairlinePoints"]
    xs_ = [-300.0] + [-x_ for x_ in arch[::-1, 0] if x_ > 0] + [0.0] + [x_ for x_ in arch[:, 0] if x_ > 0] + [300.0]
    pv, pf = [], []
    for x_ in xs_:
        drop = float(np.interp(abs(x_), arch[:, 0], arch[:, 1]))
        low = line[n_fore - 1][1] - drop                                        # the temple's points never stand above the lowered forehead's
        ol = [(-150.0, line[0][1] - drop)] + [(d_, z_ - drop) if k_ < n_fore else (d_, min(z_, low - 1.0 - 0.01 * k_)) for k_, (d_, z_) in enumerate(line)] + [(-150.0, line[-1][1])]
        pv += [(x_, d_ + off, z_) for d_, z_ in ol]
    n_o = len(line) + 2
    for q_ in range(len(xs_) - 1):
        pf += [(q_ * n_o + i, q_ * n_o + (i + 1) % n_o, (q_ + 1) * n_o + (i + 1) % n_o, (q_ + 1) * n_o + i) for i in range(n_o)]
    pf += [tuple(range(n_o)), tuple(range(len(xs_) * n_o - 1, (len(xs_) - 1) * n_o - 1, -1))]
    pv = np.array(pv)
    cutters = [_solid("cut_face", pv, outward(pv, pf, None))]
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
        _drop(ob)

    # crumbs the carving left loose are thrown away: only the one big lump stays
    lab = np.arange(len(V))
    ee = edges_of(faces)[0]
    for _ in range(400):
        m_ = np.minimum(lab[ee[:, 0]], lab[ee[:, 1]])
        new_lab = lab.copy(); np.minimum.at(new_lab, ee[:, 0], m_); np.minimum.at(new_lab, ee[:, 1], m_)
        if (new_lab == lab).all():
            break
        lab = new_lab
    big_lab = np.bincount(lab).argmax()
    keep_v = lab == big_lab
    if not keep_v.all():
        remap0 = -np.ones(len(V), int); remap0[keep_v] = np.arange(int(keep_v.sum()))
        faces = [tuple(int(remap0[i]) for i in fc) for fc in faces if keep_v[fc[0]]]
        V = V[keep_v]
    nb = [[] for _ in range(len(V))]
    for e0, e1 in edges_of(faces)[0]:
        nb[int(e0)].append(int(e1)); nb[int(e1)].append(int(e0))
    cnt = np.array([max(len(n_), 1) for n_ in nb])
    ii = np.repeat(np.arange(len(V)), [len(n_) for n_ in nb]); jj = np.array([j for n_ in nb for j in n_])

    def relax(V_, rounds):
        for _ in range(rounds):
            for lam_ in (0.5, -0.52):
                avg = np.zeros_like(V_); np.add.at(avg, ii, V_[jj]); avg /= cnt[:, None]
                V_ = V_ + lam_ * (avg - V_)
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
    # what lies inside the head is dropped
    inside = gap < -hp["dropInsideMm"]
    keepf = [fc for fc in faces if not all(inside[list(fc)])]
    used = np.unique(np.array([i for fc in keepf for i in fc]))
    remap = -np.ones(len(V), int); remap[used] = np.arange(len(used))
    V, faces, gap = V[used], [tuple(int(remap[i]) for i in fc) for fc in keepf], gap[used]
    # the clay's ridges, along the flow
    me = bpy.data.meshes.new("tmp"); me.from_pydata([tuple(v) for v in V], [], faces); me.update()
    N = np.array([v.normal[:] for v in me.vertices])
    bpy.data.meshes.remove(me)
    u, v = flow_uv(V, faces, tier + "Dense")
    lk = H["locks"]
    fade = np.clip((gap - 1.0) / 6.0, 0.0, 1.0)
    big = hp["lumpMm"] * np.sin(V[:, 0] / 37.0 + 1.3) * np.sin(V[:, 2] / 29.0) * np.cos((V[:, 1] - off) / 41.0)
    V = V + N * ((lk["deepMm"] * lock_ridge(u) + big) * fade)[:, None]
    tp_ = hp["tips"]
    n_tips = tp_["count"][tier] * tp_["grid"][tier][0] * tp_["grid"][tier][1]
    room = most - tp_["lumpGivesUp"][tier]                                     # the tips' points come out of the same budget
    if len(V) > room:
        # the strands' places are solved once, on the dense surface, and carried to the thinned points (each takes
        # the place of the nearest spot on the dense surface): solved again on few points the strands came out as zigzags
        Vd, ud, vd = V, u, v
        tri = [(fc[0], fc[q_], fc[q_ + 1]) for fc in faces for q_ in range(1, len(fc) - 1)]
        dense = BVHTree.FromPolygons([Vector(p_) for p_ in Vd], tri)
        V, faces = _thin(V, faces, room / len(V))
        u = np.zeros(len(V)); v = np.zeros(len(V))
        for i, p_ in enumerate(V):
            loc, _n, ti, _d = dense.find_nearest(Vector(p_))
            a_, b_, c_ = tri[ti]
            w_ = barycentric_transform(loc, Vector(Vd[a_]), Vector(Vd[b_]), Vector(Vd[c_]), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)))
            w_ = np.clip(np.array(w_[:]), 0, 1); w_ /= w_.sum()
            u[i] = w_ @ ud[[a_, b_, c_]]; v[i] = w_ @ vd[[a_, b_, c_]]
    uv = [[(float(u[i]), float(v[i])) for i in fc] for fc in faces]
    RECORD.setdefault("hair", {})[tier] = dict(lumpPoints=int(len(V)), tipPoints=int(n_tips))
    Vt, Ft, UVt = _tips(S, tier)
    nb0 = len(V)
    faces = list(faces) + [tuple(int(i_) + nb0 for i_ in fc) for fc in Ft]
    V = np.vstack([V, Vt])
    return V, faces, uv + UVt


def _tips(S, tier):
    """the ends of the mullet: separate locks that come out of the lump's lower edge all round the back, hang to
    different lengths and kick outward at the collar (F3, P3)"""
    hp = H["lump"]; sp = H["strandPicture"]
    tp_ = hp["tips"]
    off = OFF
    rng = np.random.default_rng(tp_["seed"])

    def outline(z):
        a_ = float(np.interp(z, S[:, 0], S[:, 1])); f_ = float(np.interp(z, S[:, 0], S[:, 2])); b_ = float(np.interp(z, S[:, 0], S[:, 3]))
        ym = f_ + 0.5 * (b_ - f_)
        n_ = hp["squareMullet"]

        def at(th):
            c, s_ = math.cos(th), math.sin(th)
            x = a_ * abs(c) ** (2 / n_) * (1 if c >= 0 else -1)
            y = ym + (b_ - ym if s_ > 0 else ym - f_) * (1 if s_ > 0 else -1) * abs(s_) ** (2 / n_)
            return np.array([x, y + off])
        return at
    at_root = outline(tp_["rootZ"])
    ths = np.linspace(tp_["fromDeg"], 180 - tp_["fromDeg"], tp_["count"][tier])
    Vt, Ft, UVt = [], [], []
    nu, nv = tp_["grid"][tier]
    for q, thd in enumerate(ths):
        th = math.radians(thd + rng.uniform(-2.5, 2.5))
        p0 = at_root(th); p1 = at_root(th + 0.02)
        tg = (p1 - p0) / np.linalg.norm(p1 - p0); out = np.array([tg[1], -tg[0]])
        if out @ (p0 - np.array([0.0, at_root(math.pi / 2)[1] - 60.0])) < 0:
            out = -out
        side = abs(math.cos(th))
        L = tp_["lengthMm"] * rng.uniform(0.75, 1.15)
        flare = (tp_["flareBackMm"] + (tp_["flareSideMm"] - tp_["flareBackMm"]) * side) * rng.uniform(0.7, 1.2)
        sway = rng.uniform(-1, 1) * tp_["swayMm"]
        Wd = tp_["widthMm"] * rng.uniform(0.8, 1.2) / 2; Dk = tp_["thickMm"] / 2
        base = len(Vt)
        for i in range(nu):
            uu = 1 - (1 - i / (nu - 1)) ** tp_["rowsToTip"]                     # more rows near the end, to round it (even rows left a long wedge on the rough head)
            cen2 = p0 + out * (-tp_["sunkMm"] * (1 - uu) + flare * uu * uu) + tg * sway * uu * uu
            z = tp_["rootZ"] - L * uu
            taper = max(max(1 - uu ** tp_["pointed"], 0.0) ** tp_["roundPower"] + 0.04, tp_["endShare"][tier])   # the rough head's locks end blunt and closed: four-sided points read as wedges
            thin = tp_["rootThin"] + (1 - tp_["rootThin"]) * float(smooth01(uu / 0.4))   # thin at its root, so that it comes out of the lump gradually and not at one level line
            for j in range(nv):
                an = 2 * math.pi * j / nv
                q2 = cen2 + tg * Wd * taper * math.cos(an) + out * Dk * taper * thin * math.sin(an)
                Vt.append((q2[0], q2[1], z))
                UVt.append((q * 0.37 + j / nv * (2 * Wd * 2.2) / sp["tileAcrossMm"], uu * L / sp["tileAlongMm"]))
        for i in range(nu - 1):
            for j in range(nv):
                j1 = (j + 1) % nv
                Ft.append((base + i * nv + j, base + i * nv + j1, base + (i + 1) * nv + j1, base + (i + 1) * nv + j))
        if tp_["endShare"][tier] > 0.1:                                   # the blunt end closed
            Ft.append(tuple(base + (nu - 1) * nv + j for j in range(nv)))
    Vt = np.array(Vt)
    per = (nu - 1) * nv + (1 if tp_["endShare"][tier] > 0.1 else 0)
    fixed = []
    for q in range(len(ths)):
        fq = Ft[q * per:(q + 1) * per]
        idx = np.unique(np.array(fq)); cen = Vt[idx].mean(0)
        tot = 0.0
        for fc in fq:
            a3, b3, c3 = Vt[fc[0]], Vt[fc[1]], Vt[fc[2]]
            tot += float(np.cross(b3 - a3, c3 - a3) @ ((a3 + b3 + c3) / 3 - cen))
        fixed += [tuple(fc[::-1]) for fc in fq] if tot < 0 else fq
    uvt = []
    for fc in fixed:
        us = [UVt[i_] for i_ in fc]
        j_of = [(i_ % nv) for i_ in fc]
        if max(j_of) == nv - 1 and min(j_of) == 0 and len(set(i_ // nv for i_ in fc)) > 1:      # the picture must not wrap wrongly across a lock's own seam (the closed end keeps its ring's places)
            us = [((u_ + (2 * tp_["widthMm"] * 1.1) / sp["tileAcrossMm"]) if (i_ % nv) == 0 else u_, v_) for (u_, v_), i_ in zip(us, fc)]
        uvt.append(us)
    return Vt, fixed, uvt


# ------------------------------------------------------------------ the fringe
def build_fringe(skin, nu, nv, hair=None):
    """fat locks that come out from under the roll and hang over the forehead, each a rounded arch of clay with a
    round tip. `hair` = (points, faces) of the hair they come out of. returns (points, faces, corner UVs).
    The grid is this file's own (hair.json fringe.grid); nu tells the tier (the film's is the larger)."""
    fr = H["fringe"]; sp = H["strandPicture"]
    tier = "film" if nu >= 8 else "rough"
    gu, gv = fr["grid"][tier]
    hb = BVHTree.FromPolygons([Vector(p) for p in hair[0]], [tuple(int(i) for i in f) for f in hair[1]]) if hair is not None else None
    fwd = np.array([0.0, -1.0, 0.0])
    V, F, UV = [], [], []
    for q, lock in enumerate(fr["locks"]):
        base = len(V)
        rx, rz = lock["root"]; tx, tz = lock["tip"]
        # the root: sunk into the roll where the roll is, else just off the skin
        hit, n, fi = skin.from_front(rx, rz)
        if hit is None:
            hit = skin.nearest((rx, -60.0, rz))[0]
        ry = hit[1] - 2.0
        if hb is not None:
            hh = hb.ray_cast(Vector((rx, -400.0, rz)), Vector((0, 1, 0)))[0]
            if hh is not None:
                ry = min(ry, hh[1] + fr["rootSunkMm"])
        hit, n, fi = skin.from_front(tx, tz)
        if hit is None:
            hit = skin.nearest((tx, -60.0, tz))[0]
        side = min(1.0, abs(tx) / 90.0)
        ty = hit[1] - (fr["tipStandMm"] + (fr["tipStandSideMm"] - fr["tipStandMm"]) * side)
        ty -= fr["layerMm"] * lock.get("layer", 0)
        r3 = np.array([rx, ry, rz]); t3 = np.array([tx, ty, tz])
        L = float(np.linalg.norm(t3 - r3))
        sideways = unit(np.cross(t3 - r3, fwd))
        ctrl = (r3 + t3) / 2 + sideways * lock.get("bend", 0.0)
        W = lock["widthMm"] / 2

        def skin_y(x_, z_):
            h_ = skin.from_front(x_, z_)[0]
            if h_ is None:
                h_ = skin.nearest((x_, -60.0, z_))[0]
            return float(h_[1])
        root_stand = skin_y(rx, rz) - ry
        tip_stand = skin_y(tx, tz) - ty
        # the lock's middle line: its place on the front view is the bowed line from root to tip; its distance in
        # front of the skin goes from the root's to the tip's, so the lock follows the forehead and never cuts it
        us = [1 - (1 - i / (gu - 1)) ** 1.5 for i in range(gu)]                # more rows near the tip, to round it
        rows = fr.get("rows", {}).get(tier)                                    # few rows: each row's place and width is set by hand
        if rows:
            us = list(rows["along"])
        arch = fr.get("archDeg", {}).get(tier, 100.0)
        cs = []
        for uu in us:
            c = (1 - uu) ** 2 * r3 + 2 * uu * (1 - uu) * ctrl + uu * uu * t3
            stand = root_stand + (tip_stand - root_stand) * float(smooth01(uu)) + fr["bulgeMm"] * 4 * uu * (1 - uu)
            c[1] = skin_y(c[0], c[2]) - max(stand, fr["thickMm"] * 0.5 + 1.0)
            cs.append(c)
        for i in range(gu):
            uu = us[i]; c = cs[i]
            tg = unit(cs[min(i + 1, gu - 1)] - cs[max(i - 1, 0)])
            across = unit(np.cross(tg, fwd))
            nrm = unit(np.cross(across, tg))
            if nrm[1] > 0:
                nrm = -nrm
            tipq = max(0.0, (uu - fr["tipFromShare"]) / (1 - fr["tipFromShare"]))
            tip_shape = max(1 - tipq ** 2, 0.0) ** fr["tipPower"] if i < gu - 1 else 0.12
            if rows:
                tip_shape = rows["width"][i]
            root_shape = fr["rootShare"] + (1 - fr["rootShare"]) * float(smooth01(uu / 0.3))
            w = W * root_shape * max(tip_shape, 0.12)
            th = fr["thickMm"] * root_shape * max(tip_shape, 0.12) ** 0.7
            for j in range(gv):
                phi = math.radians(-arch + 2 * arch * j / (gv - 1))
                p = c + across * (w * math.sin(phi)) + nrm * (th * math.cos(phi))
                V.append(p)
                UV.append((q * 0.37 + (W * root_shape * math.sin(phi)) * fr["strandScale"] / sp["tileAcrossMm"], uu * L / sp["tileAlongMm"]))
        for i in range(gu - 1):
            for j in range(gv - 1):
                F.append((base + i * gv + j, base + i * gv + j + 1, base + (i + 1) * gv + j + 1, base + (i + 1) * gv + j))
            if tier == "film":                                            # the underside closed flat
                F.append((base + i * gv + gv - 1, base + i * gv, base + (i + 1) * gv, base + (i + 1) * gv + gv - 1))
    V = np.array(V)
    # each lock's faces turned outward by itself
    out, per = [], len(F) // len(fr["locks"])
    for q in range(len(fr["locks"])):
        fq = F[q * per:(q + 1) * per]
        idx = np.unique(np.array(fq)); cen = V[idx].mean(0)
        tot = 0.0
        for fc in fq:
            a3, b3, c3 = V[fc[0]], V[fc[1]], V[fc[2]]
            tot += float(np.cross(b3 - a3, c3 - a3) @ ((a3 + b3 + c3) / 3 - cen))
        out += [tuple(fc[::-1]) for fc in fq] if tot < 0 else [tuple(fc) for fc in fq]
    RECORD.setdefault("fringe", {})[tier] = dict(locks=len(fr["locks"]), points=int(len(V)), grid=[gu, gv])
    return V, out, [[UV[i] for i in f] for f in out]


# ------------------------------------------------------------------ the brows
def build_brow(skin, name, nu, nv):
    """one brow laid on the rest skin from the front view: a centre line [x, z] with a half width at each of its
    points, rounded at the inner end and running to a point at the tail. name: "brow_L" (his left, x > 0) or
    "brow_R". returns (points, faces, corner UVs); the caller binds the points to the skin."""
    bs = H["brows"]
    sgn = 1.0 if name.endswith("_L") else -1.0
    line = np.array(bs["line"], float) * np.array([sgn, 1.0])
    half = np.array(bs["half"], float)
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
    Lt = seg[-1]
    us = np.linspace(0, Lt, nu)
    # the line through its points, rounded (a mean of the places near each place)
    fine = np.linspace(0, Lt, 200)
    fx, fz, fh = np.interp(fine, seg, line[:, 0]), np.interp(fine, seg, line[:, 1]), np.interp(fine, seg, half)
    kk = max(1, int(round(bs["roundMm"] / (Lt / 199))))
    ker = np.ones(2 * kk + 1) / (2 * kk + 1)
    ext = lambda a_: np.r_[2 * a_[0] - a_[kk:0:-1], a_, 2 * a_[-1] - a_[-2:-kk - 2:-1]]
    fx, fz, fh = (np.convolve(ext(a_), ker, mode="valid") for a_ in (fx, fz, fh))
    cx, cz, hh = np.interp(us, fine, fx), np.interp(us, fine, fz), np.interp(us, fine, fh)
    tx, tz = np.gradient(cx), np.gradient(cz)
    tl = np.hypot(tx, tz); nx, nz_ = -tz / tl, tx / tl
    if nz_.mean() < 0:
        nx, nz_ = -nx, -nz_                                               # +v is up
    q_in = np.clip(us / bs["innerRoundMm"], 0, 1); q_out = np.clip((Lt - us) / bs["tailRoundMm"], 0, 1)
    hh = hh * np.maximum(np.sqrt(1 - (1 - q_in) ** 2), 0.08) * np.maximum(np.sqrt(1 - (1 - q_out) ** 2), 0.08)
    vs = np.linspace(-1, 1, nv)
    V, UV = [], []
    for i in range(nu):
        for j in range(nv):
            v = vs[j]
            x, z = cx[i] + v * hh[i] * nx[i], cz[i] + v * hh[i] * nz_[i]
            hit, n, fi = skin.from_front(x, z)
            if hit is None:
                hit, n, fi, _ = skin.nearest((x, -60.0, z))
            rim = j in (0, nv - 1) or i in (0, nu - 1)
            t = -bs["tuckMm"] if rim else bs["thickMm"] * (1 - v ** 4) ** 0.5 * min(1.0, hh[i] / max(half.max(), 1e-6) + 0.35)
            dirn = unit(bs["lean"] * n + (1 - bs["lean"]) * np.array([0, -1.0, 0]))
            V.append(hit + dirn * t)
            # the hairs run up and outward across the brow: the picture's strands lie slanted over the strip
            UV.append(((us[i] - bs["slantMm"] * v) / bs["tileMm"] + (0.0 if sgn > 0 else 0.37), v * hh[i] / 70.0))
    V = np.array(V)
    F = [(i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j) for i in range(nu - 1) for j in range(nv - 1)]
    F = outward(V, F, np.array([0, -1.0, 0]))
    RECORD.setdefault("brows", {})[name + "_" + str(nu) + "x" + str(nv)] = dict(points=int(len(V)), mostHalfWidthMm=float(hh.max()))
    return V, F, [[UV[i] for i in f] for f in F]

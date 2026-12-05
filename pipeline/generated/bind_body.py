#!/usr/bin/env python3
"""Step 3 of a generated body: bind the thinned mesh to OUR skeleton, bring it into OUR rest pose, colour it, write the file.

  python3 pipeline/generated/bind_body.py <fit.json> <prep.npz> <base-body.glb> <front.png> <back.png> <out.glb> <texture px> <record.json> <man> [pass1]

The skeleton, its bone names, its rest pose, the named points and every performance are the base file's, byte for
byte (two digests are compared at the end). Taken out of the base file: its cloth meshes. Kept: <man>_body (our
rigged hands, wrists and neck) and <man>_ring. Added: one skinned mesh <man>_gen_suit.
With GEN_JOIN=cloth (the rough tier; lead, B373 and B392): the hand-built shirt and tie that show, thinned, and the
ring go into the generated mesh, which is then named <man>_gen_cloth: 2 meshes, 2 materials (see joined_parts).

  weights  the base body's cloth is posed into the generated mesh's stance (linear blend); each generated point
           takes the weights of the nearest posed base points (place and facing), smoothed over the mesh, 4 bones.
  unpose   per bone: stretch along the bone to our bone's length, then the rigid turn into our rest pose; the
           stretches are blended linearly, the turns with dual quaternions (no pinch at the seated hip and knee).
  colour   PROJECTED, NOT GENERATED: the derived front picture is thrown on the faces that look forward, the derived
           back picture on the rest, straight along the depth. The pictures' painted light is kept as it is.
           A DELIVERED FILE WITH UV AND IMAGES: its images are baked onto a layout made for the thinned mesh
           (prep_mesh.py's `uv2`): each texel reads the nearest place of the delivered surface, so no colour hangs on
           how the delivered seams came through the thinning. GEN_COLOUR=carried keeps the file's own layout instead,
           GEN_COLOUR=projected throws the two pictures on as for a file with no images.
"""
import base64
import sys, os, json, io, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage, sparse
from scipy.sparse import csgraph
from scipy.spatial.transform import Rotation
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb

MEN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "men.json")))        # one row a man
DARK = (26, 22, 22)        # inside of a cuff and of the collar: the caps' colour
# Pass 2's settings (each can be set from the environment for a trial, GEN_<NAME>; the record names the values used)
SET = dict(EASE=60, LO=0.9, HI=99.0,       # ease(): rounds, and the least and most an edge may be of its stance length
           REST_W=24, MU=0.3, FINER=2,     # rest_weights(): smoothing rounds, weight of "which part", times the hand-built cloth is made finer
           FOREARM=0.97,                   # the forearm's sleeve is brought to this share of the hand-built sleeve's radius (the table's top is 4 mm under it in the worst reach)
           CUFF=0.003, WINDOW=1, DEPTH=0.004,
           BALL=1)                         # shoulders(): 1 = the shoulder caps are brought to the hand-built radii round the arm's top joint   # sleeve end kept this far outside our shirt cuff; WINDOW=0 leaves the generated chest as it is over our shirt and tie; else it is pressed DEPTH under them
SET = {k: type(v)(os.environ.get("GEN_" + k, v)) for k, v in SET.items()}
# images of a delivered file (the stand-in has none of its own): the JPEG quality of the base colour page and of the
# other maps' pages, and the largest side of another map's page (0: the page size asked for). For a file that runs
# over 10,000,000 bytes: GEN_Q_MAPS=80, or GEN_MAP_PX=1024, or fewer maps with GEN_MAPS.
IMG = dict(Q_COLOUR=int(os.environ.get("GEN_Q_COLOUR", 88)), Q_MAPS=int(os.environ.get("GEN_Q_MAPS", 90)), MAP_PX=int(os.environ.get("GEN_MAP_PX", 0)))

# GEN_JOIN=cloth (the rough tier, set by build_body.sh; lead, B373 and B392): the hand-built cloth that stays (men.json
# `roughJoin`: thinned to the triangles named there) and the ring go into the generated mesh, which becomes
# <man>_gen_cloth: one mesh, one material, one atlas. The skin mesh stays as it is. 0: every mesh stays its own.
JOIN = os.environ.get("GEN_JOIN", "0"); SLOT0 = 48; SLOT = 16        # the joined parts' patches in the page's strip: 16 px each, from column 48 (the caps' three end at 36)

def unit(v): return v / np.linalg.norm(v)

def arc(a, b):
    """shortest turn that takes direction a to direction b, as a 3x3 matrix"""
    a = unit(a); b = unit(b); c = np.cross(a, b); s = np.linalg.norm(c); d = float(a @ b)
    if s < 1e-9: return np.eye(3)
    return Rotation.from_rotvec(c / s * np.arctan2(s, d)).as_matrix()

def bones(fit, names):
    """per bone: rest anchor r, fit anchor a, anchor in the stretched stance a*, fit axis d, stretch k (rest/fit), turn Q (rest -> fit)"""
    R = {k: np.array(v) for k, v in fit["rest"].items()}; J = {k: np.array(v) for k, v in fit["joints"].items()}
    B = {}; I = np.eye(3); up = np.array([0.0, 1.0, 0.0])
    for n in ("root", "hips", "spine_1", "spine_2"): B[n] = dict(r=R["hips"], a=J["hips"], s=R["hips"], d=up, k=fit["lower_trunk_stretch"], Q=I)
    for n in ("chest", "neck", "head"): B[n] = dict(r=R["chest"], a=J["chest"], s=R["chest"], d=up, k=1.0, Q=I)
    for sfx in ("_L", "_R"):
        B["shoulder" + sfx] = dict(r=R["upper_arm" + sfx], a=J["upper_arm" + sfx], s=R["upper_arm" + sfx], d=up, k=1.0, Q=I)
        for chain in (("upper_arm", "forearm", "hand"), ("thigh", "shin", "foot")):
            s = R[chain[0] + sfx]; Q = I
            for b0, b1 in zip(chain[:-1], chain[1:]):
                rv = R[b1 + sfx] - R[b0 + sfx]; jv = J[b1 + sfx] - J[b0 + sfx]; Q = arc(rv, jv); d = unit(jv)
                B[b0 + sfx] = dict(r=R[b0 + sfx], a=J[b0 + sfx], s=s, d=d, k=float(np.linalg.norm(rv) / np.linalg.norm(jv)), Q=Q)
                s = s + np.linalg.norm(rv) * d
            B[chain[-1] + sfx] = dict(r=R[chain[-1] + sfx], a=J[chain[-1] + sfx], s=s, d=d, k=1.0, Q=Q)
    out = []
    for n in names:
        if n in B: out.append(B[n]); continue
        sfx = n[-2:]; assert n.split("_")[0] in ("thumb", "index", "middle", "ring", "little", "pinky"), n
        out.append(B["hand" + sfx])
    return out

def pose_forward(P, Jn, Wt, B):
    """base points (our rest pose) -> the generated mesh's stance, linear blend"""
    out = np.zeros_like(P)
    for c in range(4):
        for b in np.unique(Jn[:, c]):
            m = (Jn[:, c] == b) & (Wt[:, c] > 0)
            if not m.any(): continue
            o = B[b]; x = (P[m] - o["r"]) @ o["Q"].T; x = x + (1 / o["k"] - 1) * np.outer(x @ o["d"], o["d"])
            out[m] += Wt[m, c][:, None] * (o["a"] + x)
    return out

def unpose(P, Jn, Wt, B):
    """generated points (their stance) -> our rest pose. Returns points and the per-point turn (for nothing but checks)."""
    ps = np.zeros_like(P); qr = np.zeros((len(P), 4)); qd = np.zeros((len(P), 4))
    def qmul(a, b):
        w1, x1, y1, z1 = a.T; w2, x2, y2, z2 = b.T
        return np.stack([w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2, w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2], 1)
    pivot = None
    for c in range(4):
        for b in np.unique(Jn[:, c]):
            m = (Jn[:, c] == b) & (Wt[:, c] > 0)
            if not m.any(): continue
            o = B[b]; x = P[m] - o["a"]; w = Wt[m, c][:, None]
            ps[m] += w * (o["s"] + x + (o["k"] - 1) * np.outer(x @ o["d"], o["d"]))
            q = Rotation.from_matrix(o["Q"].T).as_quat(); q = np.array([q[3], q[0], q[1], q[2]])        # w, x, y, z
            if q[0] < 0: q = -q
            t = o["r"] - o["Q"].T @ o["s"]
            d = 0.5 * qmul(np.array([[0.0, *t]]), q[None])[0]
            qr[m] += w * q; qd[m] += w * d
    nrm = np.linalg.norm(qr, axis=1, keepdims=True); qr /= nrm; qd /= nrm
    conj = qr * np.array([1, -1, -1, -1.0])
    t = 2 * qmul(qd, conj)[:, 1:]
    pq = np.concatenate([np.zeros((len(P), 1)), ps], 1)
    return qmul(qmul(qr, pq), conj)[:, 1:] + t

def vertex_normals(v, f):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for c in range(3): np.add.at(n, f[:, c], fn)
    l = np.linalg.norm(n, axis=1, keepdims=True); l[l == 0] = 1
    return n / l

def picture(path, half_w, h):
    """the cut-out's box, its empty part filled with the nearest colour, sized to half_w x h"""
    im = np.array(Image.open(path).convert("RGBA")); a = im[..., 3] > 128
    cols = np.where(a.any(0))[0]; rows = np.where(a.any(1))[0]; c0, c1, r0, r1 = cols[0], cols[-1] + 1, rows[0], rows[-1] + 1
    a_in = ndimage.binary_erosion(a, iterations=2)                       # the cut-out's rim is mixed with the backdrop: not used
    idx = ndimage.distance_transform_edt(~a_in, return_distances=False, return_indices=True)
    rgb = im[..., :3][idx[0], idx[1]][r0:r1, c0:c1]
    return np.array(Image.fromarray(rgb).resize((half_w, h), Image.LANCZOS)), (int(c0), int(c1), int(r0), int(r1))

def own_images(raw_path):
    """The delivered file's own maps: (dict kind -> PIL image, record). A map is carried only where every material of
    the file names the same one image for it (one UV layout, one picture); otherwise the record says why not."""
    g = Glb(raw_path); j = g.j; mats = j.get("materials", []); rec = dict(materials=len(mats), images=len(j.get("images", []))); out = {}
    def image(ti):
        im = j["images"][j["textures"][ti]["source"]]
        if "bufferView" in im:
            bv = j["bufferViews"][im["bufferView"]]; data = bytes(g.bin[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])
        elif im.get("uri", "").startswith("data:"): data = base64.b64decode(im["uri"].split(",", 1)[1])
        else: data = open(os.path.join(os.path.dirname(raw_path), im["uri"]), "rb").read()
        return Image.open(io.BytesIO(data)), im.get("mimeType") or im.get("uri", "")[:20], len(data)
    for kind, get in (("baseColor", lambda m: m.get("pbrMetallicRoughness", {}).get("baseColorTexture")), ("normal", lambda m: m.get("normalTexture")),
                      ("metallicRoughness", lambda m: m.get("pbrMetallicRoughness", {}).get("metallicRoughnessTexture")), ("occlusion", lambda m: m.get("occlusionTexture")), ("emissive", lambda m: m.get("emissiveTexture"))):
        refs = [get(m) for m in mats]; have = [r for r in refs if r]
        if not have: continue
        srcs = {j["textures"][r["index"]]["source"] for r in have}; sets = {r.get("texCoord", 0) for r in have}
        if len(srcs) != 1 or len(have) != len(mats) or sets != {0}:
            rec[kind] = dict(carried=False, why=f"{len(srcs)} images over {len(have)} of {len(mats)} materials, UV sets {sorted(sets)}: this path carries one image on UV set 0 shared by every material"); continue
        im, mime, n = image(have[0]["index"]); out[kind] = im; rec[kind] = dict(px=list(im.size), mime=mime, bytes=n, mode=im.mode, imageIndex=int(next(iter(srcs))))
        if kind == "normal": rec[kind]["scale"] = have[0].get("scale", 1.0)
        if kind == "occlusion": rec[kind]["strength"] = have[0].get("strength", 1.0)
    pm = [m.get("pbrMetallicRoughness", {}) for m in mats]
    rec["factors"] = dict(metallic=sorted({float(x.get("metallicFactor", 1.0)) for x in pm}), roughness=sorted({float(x.get("roughnessFactor", 1.0)) for x in pm}), baseColor=[x.get("baseColorFactor") for x in pm if x.get("baseColorFactor")])
    return out, rec

# ---- baking a delivered file's images onto a layout made for the thinned mesh (prep_mesh.py's `uv2`) ----
# Each texel of the made layout lies at one place on the thinned mesh; the nearest place on the delivered surface is
# found there (facing the same way where there is a choice), and the delivered images are read at that place's own UV.
# So no colour depends on how the delivered seams came through the thinning: a made seam's two sides read the same
# delivered place. The normal map is turned from the delivered surface's frame into the thinned mesh's frame; both
# frames are the ones three.js builds when a file has no tangents (from the UV's slopes over the surface, the image's
# green pointing up the image).
BAKE = dict(nearest=8, opposedCostM=0.004, longEdgeM=0.008)

def delivered_mesh(raw_path, fit, v):
    """the delivered surface in the fit's frame: points, triangles, a UV a point, a normal a point, record"""
    g = Glb(raw_path); par = g.parents(); P = []; N = []; F = []; UV = []; base = 0; frames = []
    probe = v[:: max(1, len(v) // 4000)]
    for i, n in g.mesh_nodes():
        p, nr, fc, _, _, uv = g.mesh_arrays(i); M = g.world(i, par); P.append(p); N.append(nr); UV.append(uv); F.append(fc + base); base += len(p); frames.append(M)
    def placed(use_node):
        ps = []; ns = []
        for p, nr, M in zip(P, N, frames):
            A = M[:3, :3] if use_node else np.eye(3); t = M[:3, 3] if use_node else np.zeros(3); ps.append(p @ A.T + t); ns.append(nr @ np.linalg.inv(A))
        p = np.concatenate(ps); nr = np.concatenate(ns)
        T = np.array((fit.get("turn") or {}).get("matrix", np.eye(3)), float); A = np.diag([fit["widen"], 1.0, 1.0]) @ (fit["scale"] * T)
        q = p @ T.T * fit["scale"]; q[:, 1] -= q[:, 1].min(); q[:, 0] *= fit["widen"]; q[:, 0] += fit["shift_x"]; q[:, 2] += fit["shift_z"]
        return q, nr @ np.linalg.inv(A)
    tries = {}        # a mesh under a rig may stand in its node's frame or not, by the file: the frame is taken in which the thinned mesh lies on it
    for name, use in (("mesh data with its node's place", True), ("mesh data as it is", False)):
        q, nr = placed(use); tries[name] = (float(np.median(cKDTree(q).query(probe)[0])), q, nr)
        if all(np.allclose(M, np.eye(4)) for M in frames): break
    name = min(tries, key=lambda k: tries[k][0]); _, q, nr = tries[name]
    F = np.concatenate(F); UV = np.concatenate(UV); has_n = bool((np.abs(nr).sum(1) > 0).mean() > 0.99)
    if not has_n:        # no normals in the file: the faces' own, joined over points at one place
        _, first, inv = np.unique(np.round(q, 6), axis=0, return_index=True, return_inverse=True); nr = vertex_normals(q[first], inv.reshape(-1)[F])[inv.reshape(-1)]
    l = np.linalg.norm(nr, axis=1, keepdims=True); l[l == 0] = 1
    rec = dict(points=int(len(q)), triangles=int(len(F)), frame=name, framesTried={k: round(t[0] * 1000, 3) for k, t in tries.items()}, frameRule="median distance in mm from 4,000 points of the thinned mesh to the nearest delivered point",
               normals="the file's own" if has_n else "none in the file: made from its faces")
    return q, F, UV, nr / l, rec

def surface_samples(P, F, long_edge):
    """points on every triangle for the nearest search: its middle, three points towards its corners, and a lattice on a long one"""
    a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; pts = [(a + b + c) / 3]; tri = [np.arange(len(F))]
    for w in ((2 / 3, 1 / 6, 1 / 6), (1 / 6, 2 / 3, 1 / 6), (1 / 6, 1 / 6, 2 / 3)): pts.append(w[0] * a + w[1] * b + w[2] * c); tri.append(np.arange(len(F)))
    edge = np.maximum(np.maximum(np.linalg.norm(b - a, axis=1), np.linalg.norm(c - b, axis=1)), np.linalg.norm(a - c, axis=1))
    steps = np.where(edge > long_edge, np.minimum(40, np.ceil(edge / long_edge)).astype(np.int64) + 1, 0)
    for n in np.unique(steps[steps > 0]):
        i = np.nonzero(steps == n)[0]; st = np.array([(s, t, n - s - t) for s in range(n + 1) for t in range(n + 1 - s)], float) / n
        pts.append((a[i][:, None] * st[None, :, :1] + b[i][:, None] * st[None, :, 1:2] + c[i][:, None] * st[None, :, 2:]).reshape(-1, 3)); tri.append(np.repeat(i, len(st)))
    return np.concatenate(pts), np.concatenate(tri)

def closest_on_triangles(p, a, b, c):
    """nearest place to p on triangle abc (all (..., 3)): its three shares of the corners, and the distance"""
    ab = b - a; ac = c - a; ap = p - a
    d00 = (ab * ab).sum(-1); d01 = (ab * ac).sum(-1); d11 = (ac * ac).sum(-1); d20 = (ap * ab).sum(-1); d21 = (ap * ac).sum(-1)
    den = d00 * d11 - d01 * d01; den = np.where(np.abs(den) < 1e-30, 1e-30, den)
    w1 = (d11 * d20 - d01 * d21) / den; w2 = (d00 * d21 - d01 * d20) / den; w0 = 1 - w1 - w2
    best = np.stack([w0, w1, w2], -1); inside = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    q = best[..., :1] * a + best[..., 1:2] * b + best[..., 2:] * c; bd = np.where(inside, ((p - q) ** 2).sum(-1), np.inf)
    for (x, y, ix, iy) in ((a, b, 0, 1), (b, c, 1, 2), (c, a, 2, 0)):
        e = y - x; ll = (e * e).sum(-1); t = np.clip(((p - x) * e).sum(-1) / np.where(ll == 0, 1, ll), 0, 1); q = x + t[..., None] * e; dd = ((p - q) ** 2).sum(-1)
        w = np.zeros(best.shape); w[..., ix] = 1 - t; w[..., iy] = t; take = (~inside) & (dd < bd); best = np.where(take[..., None], w, best); bd = np.where(take, dd, bd)
    return best, np.sqrt(bd)

def bilinear(A, uv):
    """A (H, W, C) read at uv (n, 2), texel middles at (i + 0.5) / size, the page repeating"""
    H, W = A.shape[:2]; x = uv[:, 0] * W - 0.5; y = uv[:, 1] * H - 0.5; x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    xa = np.clip(x0, 0, W - 1); xb = np.clip(x0 + 1, 0, W - 1); ya = np.clip(y0, 0, H - 1); yb = np.clip(y0 + 1, 0, H - 1)
    return (A[ya, xa] * (1 - fx) + A[ya, xb] * fx) * (1 - fy) + (A[yb, xa] * (1 - fx) + A[yb, xb] * fx) * fy

def frame_no_tangents(e1, e2, d1, d2, N):
    """three.js's frame for a surface with no tangents: columns (along u, up the image, out), from a triangle's two edges, their UV steps, the normal"""
    q1p = np.cross(e2, N); q0p = np.cross(N, e1); T = q1p * d1[:, :1] + q0p * d2[:, :1]; B = q1p * d1[:, 1:] + q0p * d2[:, 1:]
    det = np.maximum((T * T).sum(1), (B * B).sum(1)); s = np.where(det > 0, 1 / np.sqrt(np.where(det > 0, det, 1)), 0.0)[:, None]
    return np.stack([T * s, -B * s, N], 2)        # the loader turns the green channel over when a file has no tangents (v runs down the image)

class Baker:
    def __init__(self, raw_path, fit, v, f, uvp):
        self.v = v; self.f = f; self.uvp = uvp; self.vn = vertex_normals(v, f)
        self.P, self.F, self.UV, self.N, self.rec = delivered_mesh(raw_path, fit, v)
        fold = (self.UV < 0) | (self.UV > 1); self.rec["pointsWithUvOutside0to1"] = int(fold.any(1).sum()); self.UV = np.where(fold, self.UV - np.floor(self.UV), self.UV)
        S, self.S_tri = surface_samples(self.P, self.F, BAKE["longEdgeM"]); self.tree = cKDTree(S); self.rec["searchPoints"] = int(len(S))
        fn = np.cross(self.P[self.F[:, 1]] - self.P[self.F[:, 0]], self.P[self.F[:, 2]] - self.P[self.F[:, 0]]); l = np.linalg.norm(fn, axis=1, keepdims=True); l[l == 0] = 1; self.FN = fn / l
        self.looks = {}

    def look(self, side, rows):
        """for a page side x rows: the texels the made layout covers, and for each the delivered triangle and place it reads"""
        if (side, rows) in self.looks: return self.looks[(side, rows)]
        from PIL import ImageDraw
        v, f = self.v, self.f; px = self.uvp * np.array([side, side]) - 0.5        # a texel's middle at whole numbers
        ids = Image.new("I", (side, rows), -1); dr = ImageDraw.Draw(ids)
        for t in range(len(f)): dr.polygon([tuple(px[t, 0]), tuple(px[t, 1]), tuple(px[t, 2])], outline=t)        # first every triangle's rim (a texel a rim only touches reads that rim),
        for t in range(len(f)): dr.polygon([tuple(px[t, 0]), tuple(px[t, 1]), tuple(px[t, 2])], fill=t)        # then every triangle's inside over them, so no rim of one island stands on another's inside
        ids = np.array(ids); ys, xs = np.nonzero(ids >= 0); tid = ids[ys, xs]
        a = px[tid, 0]; e1 = px[tid, 1] - a; e2 = px[tid, 2] - a; pp = np.stack([xs, ys], 1) - a
        den = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]; ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1)
        w1 = (pp[:, 0] * e2[:, 1] - pp[:, 1] * e2[:, 0]) / den; w2 = (e1[:, 0] * pp[:, 1] - e1[:, 1] * pp[:, 0]) / den
        wr = np.stack([1 - w1 - w2, w1, w2], 1); w = np.clip(wr, 0, None); w[~ok] = 1 / 3; w /= w.sum(1, keepdims=True)
        off = (wr < 0).any(1) | ~ok        # a texel whose middle is off its triangle reads the nearest place on it. (Shares clipped at 0 are that place only on a
        if off.any() and not os.environ.get("GEN_RIM_CLIPPED"):        # well-shaped triangle: on a sliver they lie up to its whole length away, MEASURED 29 mm in Pass 5.)
            z3 = lambda x: np.concatenate([np.asarray(x, float), np.zeros((len(x), 1))], 1)
            w[off] = closest_on_triangles(z3(np.stack([xs, ys], 1)[off]), z3(px[tid[off], 0]), z3(px[tid[off], 1]), z3(px[tid[off], 2]))[0]
            self.rec["texelsOffTheirTriangle"] = dict(count=int(off.sum()), reads="the nearest place on the triangle, in the page's plane")
        q = (v[f[tid]] * w[:, :, None]).sum(1); qn = (self.vn[f[tid]] * w[:, :, None]).sum(1); l = np.linalg.norm(qn, axis=1, keepdims=True); l[l == 0] = 1; qn /= l
        k = BAKE["nearest"]; dtri = np.empty(len(q), np.int64); dw = np.empty((len(q), 3)); dd = np.empty(len(q)); opposed = np.empty(len(q), bool)
        for s in range(0, len(q), 100000):
            e = min(len(q), s + 100000); cand = self.S_tri[self.tree.query(q[s:e], k=k)[1]]; A = self.P[self.F[cand]]
            bw, dist = closest_on_triangles(q[s:e, None, :], A[:, :, 0], A[:, :, 1], A[:, :, 2])
            opp = (self.FN[cand] * qn[s:e, None, :]).sum(-1) < 0; pick = np.argmin(dist + BAKE["opposedCostM"] * opp, 1); r = np.arange(e - s)
            dtri[s:e] = cand[r, pick]; dw[s:e] = bw[r, pick]; dd[s:e] = dist[r, pick]; opposed[s:e] = opp[r, pick]
        L = dict(ys=ys, xs=xs, tid=tid, w=w, qn=qn, dtri=dtri, dw=dw, dist=dd, opposed=opposed, side=side, rows=rows,
                 duv=(self.UV[self.F[dtri]] * dw[:, :, None]).sum(1))
        self.looks[(side, rows)] = L; return L

    def page(self, L, values, fill_rows):
        """texel values onto a page of L's side, the texels no triangle covers filled from the nearest covered one, the strip under the layout from its last row"""
        side, rows = L["side"], L["rows"]; pg = np.zeros((rows, side, values.shape[1])); have = np.zeros((rows, side), bool); pg[L["ys"], L["xs"]] = values; have[L["ys"], L["xs"]] = True
        iy, ix = ndimage.distance_transform_edt(~have, return_distances=False, return_indices=True); pg = pg[iy, ix]
        out = np.zeros((side, side, values.shape[1]), np.uint8); out[:rows] = np.clip(np.round(pg), 0, 255).astype(np.uint8); out[rows:] = fill_rows if fill_rows is not None else out[rows - 1][None]
        return out

    def source(self, im, side):
        """the delivered image as numbers, made smaller first where the page is smaller than it (so a texel reads an average, not one point)"""
        im = im.convert("RGB"); k = side / max(im.size)
        if k < 1: im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
        return np.asarray(im).astype(np.float64)

    def colour(self, im, side, rows): L = self.look(side, rows); return self.page(L, bilinear(self.source(im, side), L["duv"]), None)

    def normal(self, im, side, rows, scale):
        L = self.look(side, rows); t = bilinear(self.source(im, side), L["duv"]) / 127.5 - 1.0; t[:, :2] *= scale
        F = self.F[L["dtri"]]; P = self.P[F]; U = self.UV[F]; Nd = (self.N[F] * L["dw"][:, :, None]).sum(1); l = np.linalg.norm(Nd, axis=1, keepdims=True); l[l == 0] = 1; Nd /= l
        Md = frame_no_tangents(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0], U[:, 1] - U[:, 0], U[:, 2] - U[:, 0], Nd)
        n = np.einsum("nij,nj->ni", Md, t); l = np.linalg.norm(n, axis=1, keepdims=True); flat = l[:, 0] < 1e-9; n = np.where(flat[:, None], Nd, n / np.where(l == 0, 1, l))
        n = np.where(L["opposed"][:, None], L["qn"], n)        # read from a face turned the other way: the thinned mesh's own normal stands
        fr = self.f[L["tid"]]; pr = self.v[fr]; ur = self.uvp[L["tid"]]
        Mr = frame_no_tangents(pr[:, 1] - pr[:, 0], pr[:, 2] - pr[:, 0], ur[:, 1] - ur[:, 0], ur[:, 2] - ur[:, 0], L["qn"])
        good = np.abs(np.linalg.det(Mr)) > 1e-9; out = np.tile(np.array([0.0, 0.0, 1.0]), (len(n), 1)); out[good] = np.linalg.solve(Mr[good], n[good][:, :, None])[:, :, 0]
        out[:, 2] = np.maximum(out[:, 2], 0.05); out /= np.linalg.norm(out, axis=1, keepdims=True)
        val = np.clip(np.round(127.5 + 127.5 * out), 0, 255)
        back = np.einsum("nij,nj->ni", Mr, val / 127.5 - 1.0); back /= np.maximum(np.linalg.norm(back, axis=1, keepdims=True), 1e-12)
        ang = np.degrees(np.arccos(np.clip((back * n).sum(1), -1, 1))); tilt = np.degrees(np.arccos(np.clip((n * L["qn"]).sum(1), -1, 1)))
        rec = dict(readBackOffDeg=dict(median=round(float(np.median(ang)), 3), p99=round(float(np.percentile(ang, 99)), 3), worst=round(float(ang.max()), 2)),
                   tiltFromTheThinnedMeshDeg=dict(median=round(float(np.median(tilt)), 2), p99=round(float(np.percentile(tilt, 99)), 2)),
                   texelsWithNoFrame=int((~good).sum()), fileScaleBakedIn=float(scale),
                   frames="three.js's frame for a file with no tangents on both surfaces (UV slopes over the surface, green up the image); read back = the page's 8-bit value turned into space again, before JPEG")
        return self.page(L, val, (128, 128, 255)), rec

    def record(self, L):
        mm = L["dist"] * 1000
        return dict(self.rec, settings=BAKE, pagePx=[L["side"], L["side"]], layoutRows=L["rows"], texelsCovered=int(len(mm)), shareOfThePageCovered=round(len(mm) / (L["side"] * L["rows"]), 4),
                    fromTheThinnedMeshToTheDeliveredSurfaceMm=dict(median=round(float(np.median(mm)), 3), p99=round(float(np.percentile(mm, 99)), 3), worst=round(float(mm.max()), 2)),
                    texelsReadFromAFaceTurnedTheOtherWay=int(L["opposed"].sum()))

def loops(f):
    """boundary loops of a triangle mesh: lists of point indices in order"""
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); key = np.sort(e, 1)
    u, inv, cnt = np.unique(key, axis=0, return_inverse=True, return_counts=True)
    b = e[cnt[inv.ravel()] == 1]; nxt = {int(a): int(c) for a, c in b}; out = []
    while nxt:
        s = next(iter(nxt)); lp = [s]; c = nxt.pop(s)
        while c != s and c in nxt: lp.append(c); c = nxt.pop(c)
        out.append(lp)
    return out


# ---- Pass 2: the gross shape of trunk and sleeves is brought to the hand-built body's, part by part ----
ARM_HAND = ("hand", "thumb", "index", "middle", "ring", "little", "pinky")

def part_weights(Wd, names):
    """dense weights (n x bones) -> the share of each point that belongs to trunk, upper arm L/R, forearm L/R"""
    col = lambda f: np.array([f(n) for n in names])
    out = {"trunk": Wd[:, col(lambda n: n in ("root", "hips", "spine_1", "spine_2", "chest", "neck", "head", "shoulder_L", "shoulder_R"))].sum(1)}
    for s in "LR":
        out["upper_arm_" + s] = Wd[:, col(lambda n: n == "upper_arm_" + s)].sum(1)
        out["forearm_" + s] = Wd[:, col(lambda n: n == "forearm_" + s or (n.endswith("_" + s) and n.split("_")[0] in ARM_HAND))].sum(1)
    return out

class Tube:
    """A part seen as a tube round a straight line: radius by place along the line (t) and angle round it (th)."""
    def __init__(self, a, b, t0, t1, nt, nth):
        self.a = np.array(a, float); L = np.linalg.norm(np.array(b) - self.a); self.d = (np.array(b) - self.a) / L; self.L = L
        ref = np.array([0.0, 0.0, 1.0]) if abs(self.d[1]) > 0.9 else np.array([0.0, 1.0, 0.0])
        self.u = unit(ref - (ref @ self.d) * self.d); self.w = np.cross(self.d, self.u); self.t0, self.t1, self.nt, self.nth = t0, t1, nt, nth; self.fade = (1e-6, 1e-6)
    def coords(self, P):
        x = P - self.a; h = x @ self.d; rad = x - np.outer(h, self.d); return h / self.L, np.arctan2(rad @ self.w, rad @ self.u), np.linalg.norm(rad, axis=1), rad
    def profile(self, P, pct=90, least=6):
        t, th, r, _ = self.coords(P); R = np.full((self.nt, self.nth), np.nan)
        ti = np.floor((t - self.t0) / (self.t1 - self.t0) * self.nt).astype(int); hi = np.floor((th + np.pi) / (2 * np.pi) * self.nth).astype(int) % self.nth
        ok = (ti >= 0) & (ti < self.nt); key = ti[ok] * self.nth + hi[ok]; rr = r[ok]; o = np.argsort(key, kind="stable"); key = key[o]; rr = rr[o]
        st = np.concatenate([[0], np.where(np.diff(key))[0] + 1, [len(key)]])
        for i in range(len(st) - 1):
            if st[i + 1] - st[i] >= least: R[key[st[i]] // self.nth, key[st[i]] % self.nth] = np.percentile(rr[st[i]:st[i + 1]], pct)
        filled = int(np.isfinite(R).sum())
        for row in R:                                                   # gaps round the line: from the neighbours round the line
            m = np.isfinite(row)
            if m.any() and not m.all():
                k = np.where(m)[0]; row[~m] = np.interp(np.where(~m)[0], np.concatenate([k - self.nth, k, k + self.nth]), np.tile(row[m], 3))
        rows = np.isfinite(R).all(1)                                    # empty rows: from the nearest row with points
        if rows.any():
            k = np.where(rows)[0]
            for i in np.where(~rows)[0]: R[i] = R[k[np.argmin(np.abs(k - i))]]
        R = ndimage.gaussian_filter1d(R, 1.0, axis=1, mode="wrap"); R = ndimage.gaussian_filter1d(R, 1.0, axis=0, mode="nearest")
        return R, filled, rows
    def sample(self, R, t, th):
        x = np.clip((t - self.t0) / (self.t1 - self.t0) * self.nt - 0.5, 0, self.nt - 1); y = (th + np.pi) / (2 * np.pi) * self.nth - 0.5
        x0 = np.floor(x).astype(int); x1 = np.minimum(x0 + 1, self.nt - 1); fx = x - x0; y0 = np.floor(y).astype(int); fy = y - y0
        g = lambda i, j: R[i, j % self.nth]
        return (g(x0, y0) * (1 - fx) + g(x1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x1, y0 + 1) * fx) * fy

class Ball:
    """A shoulder seen as a ball round the arm's top joint: radius by direction, for the points within `reach`."""
    def __init__(self, c, reach=0.20, n=(10, 16)):
        self.c = np.array(c, float); self.reach = reach; self.n = n
    def coords(self, P):
        x = P - self.c; r = np.linalg.norm(x, axis=1); d = x / np.maximum(r, 1e-9)[:, None]
        lat = np.arccos(np.clip(d[:, 1], -1, 1)) / np.pi * self.n[0]; lon = (np.arctan2(d[:, 2], d[:, 0]) + np.pi) / (2 * np.pi) * self.n[1]
        return lat, lon, r, x
    def profile(self, P, pct=90, least=4):
        lat, lon, r, _ = self.coords(P); m = r < self.reach; R = np.full(self.n, np.nan)
        li = np.clip(np.floor(lat[m]).astype(int), 0, self.n[0] - 1); lo = np.floor(lon[m]).astype(int) % self.n[1]; key = li * self.n[1] + lo; rr = r[m]
        for k in np.unique(key):
            q = rr[key == k]
            if len(q) >= least: R[k // self.n[1], k % self.n[1]] = np.percentile(q, pct)
        return R
    def sample(self, R, lat, lon):
        x = np.clip(lat - 0.5, 0, self.n[0] - 1); y = lon - 0.5; x0 = np.floor(x).astype(int); x1 = np.minimum(x0 + 1, self.n[0] - 1); fx = x - x0; y0 = np.floor(y).astype(int); fy = y - y0
        g = lambda i, j: R[i, j % self.n[1]]
        return (g(x0, y0) * (1 - fx) + g(x1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x1, y0 + 1) * fx) * fy

def shoulders(P, base_P, R):
    """The shoulder caps, where neither the trunk's tube nor the upper arm's reaches: each point within 20 cm of an arm's
    top joint is moved straight to or from the joint by the ratio of the hand-built radius to the generated radius in
    its direction (90th percentile a cell of 18 x 22.5 degrees, cells with points on both bodies only, ratio 0.6 to
    1.4, smoothed), in full within 11 cm and fading to nothing at 20 cm. Down the arm and into the trunk both bodies
    fill the ball to its edge, so the ratio there is 1 and nothing moves."""
    out = P.copy(); rec = {}
    for s in "LR":
        b = Ball(R["upper_arm_" + s]); Rh = b.profile(base_P); Rg = b.profile(P); ratio = np.clip(Rh / Rg, 0.6, 1.4); both = np.isfinite(ratio); raw = ratio[both]; ratio[~both] = 1.0
        ratio = ndimage.gaussian_filter1d(ratio, 0.7, axis=1, mode="wrap"); ratio = ndimage.gaussian_filter1d(ratio, 0.7, axis=0, mode="nearest")
        lat, lon, r, x = b.coords(out); k = b.sample(ratio, lat, lon); w = np.clip((b.reach - r) / (b.reach - 0.11), 0, 1); w = w * w * (3 - 2 * w)
        moved = (w * (k - 1.0))[:, None] * x; out += moved
        rec["shoulder_" + s] = dict(cellsWithBoth=int(both.sum()), cells=int(ratio.size), points=int((w > 0).sum()), ratioMeanWithin11cm=round(float(k[w > 0.99].mean()), 3) if (w > 0.99).any() else None,
                                    ratioLeast=round(float(raw.min()), 3), ratioMost=round(float(raw.max()), 3), movedMostM=round(float(np.linalg.norm(moved, axis=1).max()), 4))
    return out, rec

def envelope(base_P, base_W, names, R, ours=None):
    """Returns move(points, dense weights) -> points, and a record. Each part's points are moved straight out from or in
    to the part's line by the ratio of the hand-built radius to the generated radius there (both the 90th percentile in
    a cell, smoothed), so creases and edges stay and the gross size becomes the hand-built body's."""
    # the trunk's tube ends 2 cm under the shoulder joints and fades in over the 10 cm below that: a shoulder's top is
    # nearly level, and moving it straight out from an upright line would draw it into a plate
    y0 = R["hips"][1] - 0.12; y1 = R["upper_arm_L"][1] - 0.02
    tubes = {"trunk": Tube([0.0, y0, R["chest"][2]], [0.0, y1, R["chest"][2]], 0.0, 1.0, 24, 32)}; tubes["trunk"].fade = (0.02, 0.10 / (y1 - y0))
    for s in "LR":
        tubes["upper_arm_" + s] = Tube(R["upper_arm_" + s], R["forearm_" + s], 0.0, 1.1, 11, 16); tubes["upper_arm_" + s].fade = (0.3, 0.02)
        tubes["forearm_" + s] = Tube(R["forearm_" + s], R["hand_" + s], -0.1, 1.1, 12, 16); tubes["forearm_" + s].fade = (0.02, 0.02)
    bw = part_weights(base_W, names); prof = {}; rec = {}; floor = {}
    for k, tb in tubes.items():
        prof[k], n, rows = tb.profile(base_P[bw[k] > 0.5]); rec[k] = dict(handBuiltCellsWithPoints=n, cells=tb.nt * tb.nth)
        if k.startswith("forearm"):
            prof[k] = prof[k] * SET["FOREARM"]
            if ours is not None and (ours & (bw[k] > 0.5)).sum() > 20:        # our shirt cuff stays: the sleeve's end is kept outside it
                Rc, nc, rows_c = tb.profile(base_P[ours & (bw[k] > 0.5)], pct=100, least=1); Rc[~rows_c] = 0.0; floor[k] = Rc; rec[k]["cuffRows"] = int(rows_c.sum())
        if not np.isfinite(prof[k]).all(): prof[k] = None; rec[k]["left"] = "the hand-built part has no points to read a shape from: this part is not moved"
    def move(P, Wd, tell=None):
        pw = part_weights(Wd, names); out = P.copy()
        for k, tb in tubes.items():
            sel = pw[k] > 0.5
            if prof[k] is None or (tell is None and sel.sum() < 50) or (tell is not None and k not in tell): continue
            Rg, n, rows_g = tb.profile(P[sel]) if tell is None else tell[k]
            if not np.isfinite(Rg).all(): continue
            t, th, r, rad = tb.coords(P); ratio = np.clip(tb.sample(prof[k], t, th) / np.maximum(tb.sample(Rg, t, th), 1e-4), 0.55, 1.6)
            inside = (t > tb.t0) & (t < tb.t1)
            fade = np.clip((t - tb.t0) / tb.fade[0], 0, 1) * np.clip((tb.t1 - t) / tb.fade[1], 0, 1); fade = fade * fade * (3 - 2 * fade)        # no step where a part's tube ends
            out += (pw[k] * inside * fade * (ratio - 1.0))[:, None] * rad
            if k in floor:
                t2, th2, r2, rad2 = tb.coords(out); need = tb.sample(floor[k], t2, th2); need = np.where(need > 0.01, need + SET["CUFF"], 0.0)
                m = sel & inside & (r2 < need) & (r2 > 1e-4); out[m] += (need[m] / r2[m] - 1.0)[:, None] * rad2[m]
                if tell is None: rec[k]["pointsHeldOutsideOurCuff"] = int(m.sum())
            if tell is None:
                m = sel & inside; rec[k].update(generatedCellsWithPoints=n, ratioMean=round(float(ratio[m].mean()), 3), ratioLeast=round(float(ratio[m].min()), 3), ratioMost=round(float(ratio[m].max()), 3),
                                                generatedRadiusMeanM=round(float(r[m].mean()), 4), handBuiltRadiusThereM=round(float((r[m] * ratio[m]).mean()), 4))
                move.told[k] = (Rg, n, rows_g)
        return out
    move.told = {}
    return move, rec

def ease(rest, stance, f, lo, hi, rounds):
    """The unposed cloth is crumpled in places (armpit, shoulder top): an edge there is far shorter or longer at rest than
    it was in the generated stance, and then stretches in a performance. Each edge is asked to be between lo and hi
    times its stance length (edges already in between keep the length they have); the points are moved, a little each
    round, toward the mean of what their edges ask."""
    e = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0)
    ls = np.linalg.norm(stance[e[:, 0]] - stance[e[:, 1]], axis=1); ok = ls > 1e-6; e = e[ok]; ls = ls[ok]
    d = rest[e[:, 0]] - rest[e[:, 1]]; l0 = np.linalg.norm(d, axis=1); goal = np.clip(l0, lo * ls, hi * ls)
    deg = np.bincount(e.ravel(), minlength=len(rest)).astype(float); deg[deg == 0] = 1; x = rest.copy()
    out0 = int(((l0 < lo * ls) | (l0 > hi * ls)).sum())
    for _ in range(rounds):
        d = x[e[:, 0]] - x[e[:, 1]]; l = np.linalg.norm(d, axis=1); l[l < 1e-9] = 1e-9
        c = (0.5 * (l - goal) / l)[:, None] * d; mv = np.zeros_like(x); np.add.at(mv, e[:, 0], -c); np.add.at(mv, e[:, 1], c)
        x += 0.9 * mv / deg[:, None]
    l = np.linalg.norm(x[e[:, 0]] - x[e[:, 1]], axis=1); mvd = np.linalg.norm(x - rest, axis=1)
    return x, dict(lo=lo, hi=hi, rounds=rounds, edges=int(len(e)), edgesOutsideBefore=out0, edgesOutsideAfterBy5pct=int(((l < 0.95 * lo * ls) | (l > 1.05 * hi * ls)).sum()),
                   movedM=dict(mean=round(float(mvd.mean()), 4), most=round(float(mvd.max()), 4), pointsOver5mm=int((mvd > 0.005).sum())))

def under_ours(rest, Wd, base_P, base_F, base_W, ours, names, R, cut=None, fine=False):
    """OUR shirt (collar, cuffs) and tie stay in the file where the hand-built body shows them. `seen` = the cells
    (6 mm x 2 degrees round the trunk's line) on the front where they are the outermost hand-built cloth. Then:
      1. a whole piece of ours on the trunk's front that the hand-built jacket and waistcoat hid over more than half of
         it is taken out (the shirt's front panel: its outline was never made to be seen);
      2. of a piece that stays and belongs to a mesh named in the man's `oursCutHidden` (Sal: the tie), a triangle with
         no corner within 2 cells of `seen` is taken out (the tie's end under the waistcoat); the other pieces stay whole;
      3. where a piece that stays is seen (grown by one cell), the generated cloth is pressed in under it, DEPTH under
         the deepest of ours there. No generated triangle is taken out.
    Every edge that shows is then an edge the hand-built piece already had, or a cut across the tie where the
    hand-built waistcoat crossed it (ragged by the tie's own triangles there). Returns the generated points, a keep mask over the hand-built triangles, the record.
    `fine` (the rough tier's joined body): the hand-built surfaces are read at points no more than 3 mm apart, and a
    piece's hidden share is the share of those points, not of its triangles. The rough file's triangles are large
    (its shirt front: 332 over 2,872 cm2): read at a triangle's corners and edge middles only, cells the jacket covers
    get no point of the jacket, the shirt front under it counts as seen and stays (MEASURED, Pass 5: hidden share
    0.238 by the old reading, and the panel shows over the generated suit from the seat)."""
    tb = Tube([0.0, R["hips"][1] - 0.12, R["chest"][2]], [0.0, R["upper_arm_L"][1] + 0.16, R["chest"][2]], 0.0, 1.0, 137, 180)        # cells 6 mm x 2 degrees
    cell = lambda P: (lambda t, th, r, rad: (np.floor(t * tb.nt).astype(int), np.floor((th + np.pi) / (2 * np.pi) * tb.nth).astype(int) % tb.nth, r, rad))(*tb.coords(P))
    if fine: Pf, Tf = surface_samples(base_P, base_F, 0.003); mine = ours[base_F[Tf]].all(1)
    else: Pf, _, Of = finer(base_P, base_P, ours[:, None].astype(np.float32), base_F, 2); mine = Of[:, 0] > 0.5
    ti, hi, r, _ = cell(Pf); ok = (ti >= 0) & (ti < tb.nt)
    Ro = np.zeros((tb.nt, tb.nth)); Rn = np.zeros((tb.nt, tb.nth))
    np.maximum.at(Ro, (ti[ok & mine], hi[ok & mine]), r[ok & mine]); np.maximum.at(Rn, (ti[ok & ~mine], hi[ok & ~mine]), r[ok & ~mine])
    ang = np.abs(np.arange(tb.nth) + 0.5 - tb.nth / 2) * (360.0 / tb.nth); front = ang < 80
    seen = (Ro > Rn) & (Ro > 0) & front[None, :]; seen = ndimage.binary_closing(seen, np.ones((3, 3))); near = ndimage.binary_dilation(seen, np.ones((5, 5)))
    # 1. whole pieces, 2. hidden triangles of the pieces that stay
    trunk0 = part_weights(base_W, names)["trunk"] > 0.5; keep_f = np.ones(len(base_F), bool); of = np.where(ours[base_F].all(1))[0]
    _, place = np.unique(np.round(base_P / 2e-5).astype(np.int64), axis=0, return_inverse=True); place = place.ravel()        # the files repeat a point at every seam: pieces are found on one point a place
    e = place[np.concatenate([base_F[of][:, [0, 1]], base_F[of][:, [1, 2]]])]; npc, lab = csgraph.connected_components(sparse.coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(int(place.max()) + 1,) * 2), directed=False); lab = lab[place]
    tri = base_P[base_F[of]]; hid = np.ones(len(of), bool); onfront = trunk0[base_F[of]].all(1)
    for q in (tri[:, 0], tri[:, 1], tri[:, 2], tri.mean(1)):
        ti, hi, r, _ = cell(q); ok = (ti >= 0) & (ti < tb.nt); inn = np.zeros(len(q), bool); inn[ok] = near[ti[ok], hi[ok]]; hid &= ok & front[hi] & ~inn; onfront &= ok & front[hi]
    if fine:        # every point of a triangle, 3 mm apart: the triangle is hidden when all of them are; hid_n and front_n count them for the piece's share
        S, T = surface_samples(base_P, base_F[of], 0.003); ti, hi, r, _ = cell(S); ok = (ti >= 0) & (ti < tb.nt); inn = np.zeros(len(S), bool); inn[ok] = near[ti[ok], hi[ok]]
        h_s = ok & front[hi] & ~inn; f_s = ok & front[hi]; n_s = np.bincount(T, minlength=len(of)); hid_n = np.bincount(T, weights=h_s, minlength=len(of)); front_n = np.bincount(T, weights=f_s, minlength=len(of))
        hid = hid_n == n_s; onfront = front_n == n_s
    pieces = []
    for pc in np.unique(lab[base_F[of][:, 0]]):
        m = lab[base_F[of][:, 0]] == pc; share = float(hid[m].mean()); whole = bool(onfront[m].mean() > 0.5 and share > 0.5)
        if fine: share = float(hid_n[m].sum() / n_s[m].sum()); whole = bool(front_n[m].sum() / n_s[m].sum() > 0.5 and share > 0.5)
        part = (hid[m] & onfront[m]) if (cut is not None and cut[base_F[of[m]][:, 0]].all()) else np.zeros(int(m.sum()), bool)
        keep_f[of[m]] = ~(np.ones(int(m.sum()), bool) if whole else part)
        pieces.append(dict(triangles=int(m.sum()), hiddenShare=round(share, 3), onTrunkFrontShare=round(float(onfront[m].mean()), 3), takenOut=("whole" if whole else int(part.sum()))))
    # the deepest of ours that is left, a cell
    kept_pts = np.zeros(len(base_P), bool); kept_pts[base_F[keep_f & ours[base_F].all(1)].ravel()] = True
    if fine: Pk, Tk = surface_samples(base_P, base_F[keep_f], 0.003); kk = kept_pts[base_F[keep_f][Tk]].all(1)
    else: Pk, _, Kf = finer(base_P, base_P, kept_pts[:, None].astype(np.float32), base_F[keep_f], 2); kk = Kf[:, 0] > 0.5
    ti, hi, r, _ = cell(Pk); ok = (ti >= 0) & (ti < tb.nt) & kk
    Rlow = np.full((tb.nt, tb.nth), 9.0); np.minimum.at(Rlow, (ti[ok], hi[ok]), r[ok])
    win = ndimage.binary_dilation(seen & (Rlow < 9.0), np.ones((3, 3)))
    if os.environ.get("GEN_WIN"): np.savez(os.environ["GEN_WIN"], win=win, Ro=Ro, Rn=Rn, seen=seen)
    low = np.where(Rlow < 9.0, Rlow, np.inf); low = ndimage.minimum_filter(low, 3); low[~np.isfinite(low)] = 0.0
    ti, hi, r, rad = cell(rest); ok = (ti >= 0) & (ti < tb.nt); trunk = part_weights(Wd, names)["trunk"] > 0.5
    need = np.zeros(len(rest)); inw = np.zeros(len(rest), bool); inw[ok] = win[ti[ok], hi[ok]]; need[ok] = low[ti[ok], hi[ok]] - SET["DEPTH"]
    m = inw & (need > 0.02) & (r > need) & (r < need + 0.06) & trunk; out = rest.copy(); out[m] += (need[m] / r[m] - 1.0)[:, None] * rad[m]
    return out, keep_f, dict(readAt="points no more than 3 mm apart; a piece's hidden share by points" if fine else "corners and edge middles, twice; a piece's hidden share by triangles", cells=[tb.nt, tb.nth], cellsUnderOurs=int(win.sum()), pointsPressedUnder=int(m.sum()), deepestM=round(float((r[m] - need[m]).max()) if m.any() else 0.0, 4), depthUnderOursM=SET["DEPTH"],
                             piecesOfOurs=sorted(pieces, key=lambda d: -d["triangles"])[:24], piecesOfOursCount=len(pieces), trianglesOfOursTakenOut=int((~keep_f).sum()), trianglesOfOursKept=int((keep_f & ours[base_F].all(1)).sum()))

def nearest_on(P, F, Q, long_edge=0.004):
    """for points Q: the nearest triangle of (P, F), the three shares of its corners there, the distance"""
    S, T = surface_samples(P, F, long_edge); _, idx = cKDTree(S).query(Q, k=min(8, len(S))); idx = idx.reshape(len(Q), -1); cand = T[idx]
    w, dd = closest_on_triangles(Q[:, None, :], P[F[cand][:, :, 0]], P[F[cand][:, :, 1]], P[F[cand][:, :, 2]])
    k = np.argmin(dd, 1); r = np.arange(len(Q)); return cand[r, k], w[r, k], dd[r, k]

def joined_parts(g, man, keep_of, nb, work):
    """The hand-built meshes that go into the generated mesh on the rough tier (men.json `roughJoin`, and `joinWhole`
    as they are). A mesh named in `roughJoin` is thinned piece by piece (thin_ours.py, Blender): one density of
    triangles a square metre for all its pieces, a piece never asked for more than it has. Bone weights and vertex
    colours are read off the hand-built surface at the nearest place of the same piece; a part's flat colour is
    multiplied into its vertex colours, so the page needs only a white patch for it. Returns the parts and the record."""
    import subprocess
    row = MEN[man]; want = row["roughJoin"]; whole = row.get("joinWhole", []); parts = []; jobs = {}; n_job = 0
    for i, n in g.mesh_nodes():
        short = n["name"][len(man) + 1:]
        if short not in want and short not in whole: continue
        prims = g.j["meshes"][n["mesh"]]["primitives"]; assert len(prims) == 1, n["name"]
        P, N, F, J, W, _ = g.mesh_arrays(i); W = W / W.sum(1, keepdims=True); a = prims[0]["attributes"]
        C = g.acc(a["COLOR_0"]).astype(float)[:, :3] if "COLOR_0" in a else np.ones((len(P), 3))
        mt = g.j["materials"][prims[0]["material"]]; pbr = mt.get("pbrMetallicRoughness", {}); fac = np.array(pbr.get("baseColorFactor", [1, 1, 1, 1]), float)[:3]
        if keep_of.get(i) is not None: F = F[keep_of[i]]
        part = dict(name=n["name"], P=P, N=N, F=F, J=J, W=W, C=C * fac, rough=float(pbr.get("roughnessFactor", 1.0)), metal=float(pbr.get("metallicFactor", 1.0)),
                    rec=dict(mesh=n["name"], material=mt.get("name"), flatColourLinear=[round(float(x), 6) for x in fac], roughness=round(float(pbr.get("roughnessFactor", 1.0)), 4), metal=round(float(pbr.get("metallicFactor", 1.0)), 4),
                             hadVertexColours="COLOR_0" in a, trianglesBefore=int(len(F)), pointsBefore=int(len(np.unique(F)))))
        if short in want and want[short] < len(F):
            _, place = np.unique(np.round(P / 2e-5).astype(np.int64), axis=0, return_inverse=True); place = place.ravel()        # the file repeats a point at every seam: pieces and the thinning go by place
            e = place[np.concatenate([F[:, [0, 1]], F[:, [1, 2]]])]; _, lab = csgraph.connected_components(sparse.coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(int(place.max()) + 1,) * 2), directed=False)
            fl = lab[place[F[:, 0]]]; ids = np.unique(fl); tri = P[F]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1) / 2
            ar = np.array([area[fl == k].sum() for k in ids]); nt = np.array([int((fl == k).sum()) for k in ids]); lo, hi = 0.0, float((nt / ar).max())
            for _ in range(60):        # the one density at which the pieces' triangles add up to what is asked
                mid = (lo + hi) / 2; lo, hi = (mid, hi) if np.minimum(nt, mid * ar).sum() < want[short] else (lo, mid)
            ask = np.minimum(nt, np.floor(lo * ar)).astype(int); part["pieces"] = []
            for k, t in zip(ids, ask):
                Fk = F[fl == k]; pl, inv = np.unique(place[Fk], return_inverse=True); first = np.zeros(len(pl), np.int64); first[inv.ravel()] = Fk.ravel()
                jobs[f"P{n_job}"] = P[first]; jobs[f"F{n_job}"] = inv.reshape(-1, 3); jobs[f"T{n_job}"] = int(t); part["pieces"].append([n_job, Fk, int(t), 0]); n_job += 1
            part["rec"]["trianglesPerSquareMetreAsked"] = round(lo)
        parts.append(part)
    thin = None
    if n_job:
        os.makedirs(work, exist_ok=True); a_in = os.path.join(work, "thin_in.npz"); a_out = os.path.join(work, "thin_out.npz"); np.savez(a_in, count=n_job, **jobs)
        here = os.path.dirname(os.path.abspath(__file__)); blender = os.environ.get("BLENDER", os.path.join(here, "..", "..", ".tools", "blender", "blender"))
        r = subprocess.run([blender, "--background", "--python", os.path.join(here, "thin_ours.py"), "--", a_in, a_out], capture_output=True, text=True)
        assert r.returncode == 0 and os.path.exists(a_out), "thin_ours.py failed: " + r.stdout[-800:] + r.stderr[-800:]
        thin = dict(np.load(a_out)); tol = float(row.get("roughJoinWorstMm", 5.0)) / 1000; rounds = 0
        while rounds < 5:        # a piece that left the hand-built surface by more than the row's roughJoinWorstMm is asked again for twice the triangles, never more than it has
            again = []
            for part in parts:
                for pc in part.get("pieces", []):
                    job, Fk, asked = pc[:3]; p2 = thin[f"P{job}"]; f2 = thin[f"F{job}"].astype(np.int64); full = len(Fk)
                    far = np.inf if not len(f2) else nearest_on(p2, f2, part["P"][np.unique(Fk)])[2].max()
                    if far > tol and asked < full: pc[2] = min(full, max(asked * 2, 8)); pc[3] += 1; jobs[f"T{job}"] = pc[2]; again.append(job)
            if not again: break
            rounds += 1; np.savez(a_in, count=n_job, **jobs)
            r = subprocess.run([blender, "--background", "--python", os.path.join(here, "thin_ours.py"), "--", a_in, a_out], capture_output=True, text=True)
            assert r.returncode == 0, "thin_ours.py failed: " + r.stdout[-800:] + r.stderr[-800:]
            thin = dict(np.load(a_out))
    out = []
    for part in parts:
        P, F, W, C = part["P"], part["F"], part["W"], part["C"]; rec = part["rec"]
        dense = np.zeros((len(P), nb)); np.add.at(dense, (np.repeat(np.arange(len(P)), 4), part["J"].ravel()), W.ravel())
        if "pieces" not in part:
            used = np.unique(F); remap = -np.ones(len(P), np.int64); remap[used] = np.arange(len(used)); top, tw = top4(dense[used])
            out.append(dict(name=part["name"], P=P[used], N=part["N"][used], C=C[used], J=top, W=tw, F=remap[F], rough=part["rough"], metal=part["metal"], rec=dict(rec, thinned=False, triangles=int(len(F)), points=int(len(used))))); continue
        Ps = []; Ns = []; Cs = []; Ws = []; Fs = []; off = 0; d_new = []; d_old = []; pcs = []
        for job, Fk, asked, doubled in part["pieces"]:
            p2 = thin[f"P{job}"]; f2 = thin[f"F{job}"].astype(np.int64); n2 = thin[f"N{job}"]
            key = np.concatenate([f2.reshape(-1, 1), np.round(n2.reshape(-1, 3) * 2000).astype(np.int64)], 1); uq, inv = np.unique(key, axis=0, return_inverse=True); vi = uq[:, 0]        # a point is split where its corners carry different normals
            nn = np.zeros((len(uq), 3)); np.add.at(nn, inv.ravel(), n2.reshape(-1, 3)); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-12)
            t, w, dd = nearest_on(P, Fk, p2[vi]); d_new.append(dd)
            Ws.append(np.einsum("nk,nkb->nb", w, dense[Fk[t]])); Cs.append(np.einsum("nk,nkc->nc", w, C[Fk[t]])); Ps.append(p2[vi]); Ns.append(nn); Fs.append(inv.reshape(-1, 3) + off); off += len(vi)
            far = nearest_on(p2, f2, P[np.unique(Fk)])[2]; d_old.append(far)
            pcs.append(dict(trianglesBefore=int(len(Fk)), asked=asked, askDoubledTimes=doubled, triangles=int(len(f2)), handBuiltPointsToItWorstMm=round(float(far.max()) * 1000, 3), itsPointsToTheHandBuiltWorstMm=round(float(dd.max()) * 1000, 3)))
        d_new = np.concatenate(d_new); d_old = np.concatenate(d_old); top, tw = top4(np.concatenate(Ws))
        mm = lambda x: dict(median=round(float(np.median(x)) * 1000, 3), p99=round(float(np.percentile(x, 99)) * 1000, 3), worst=round(float(x.max()) * 1000, 3))
        out.append(dict(name=part["name"], P=np.concatenate(Ps), N=np.concatenate(Ns), C=np.concatenate(Cs), J=top, W=tw, F=np.concatenate(Fs), rough=part["rough"], metal=part["metal"],
                        rec=dict(rec, thinned=True, triangles=int(sum(len(x) for x in Fs)), points=int(off), pieces=sorted(pcs, key=lambda q: -q["trianglesBefore"]), sharpEdgeDeg=60.0, askedAgainOverMm=float(row.get("roughJoinWorstMm", 5.0)),
                                 thinnedPointsToTheHandBuiltSurfaceMm=mm(d_new), handBuiltPointsToTheThinnedSurfaceMm=mm(d_old),
                                 weightsAndColours="read off the hand-built surface at the nearest place of the same piece, 4 bones a point")))
    return out

def finer(P, N, W, F, times):
    """each triangle into 4, `times` times; a new point takes the mean place, facing and weights of its edge's two ends"""
    for _ in range(times):
        e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); u, inv = np.unique(e, axis=0, return_inverse=True); inv = inv.ravel() + len(P)
        n = len(F); m01, m12, m20 = inv[:n], inv[n:2 * n], inv[2 * n:]
        P = np.concatenate([P, (P[u[:, 0]] + P[u[:, 1]]) / 2]); N = np.concatenate([N, (N[u[:, 0]] + N[u[:, 1]]) / 2]); W = np.concatenate([W, (W[u[:, 0]] + W[u[:, 1]]) / 2])
        F = np.concatenate([np.stack([F[:, 0], m01, m20], 1), np.stack([F[:, 1], m12, m01], 1), np.stack([F[:, 2], m20, m12], 1), np.stack([m01, m12, m20], 1)])
    return P, N, W

def rest_weights(rest, f, base_P, base_N, base_W, W1, names, rounds=4, mu=0.30, base_F=None, times=0):
    """Second weights, taken where both bodies are in OUR rest pose: each generated point takes the weights of the 6
    nearest hand-built cloth points (place + 0.05 x facing + 0.3 x which part it is), then rounds of smoothing. With
    `times`, the hand-built cloth is first made finer (each triangle into 4, weights running evenly along its edges),
    so a weight changes between two hand-built points as evenly on the generated cloth as it does on the hand-built."""
    if times and base_F is not None: base_P, base_N, base_W = finer(base_P, base_N, base_W.astype(np.float32), base_F, times)
    cls = lambda Wd: np.stack(list(part_weights(Wd, names).values()), 1)
    lam = 0.05; rn = vertex_normals(rest, f)
    tree = cKDTree(np.concatenate([base_P, lam * base_N, mu * cls(base_W)], 1)); dist, idx = tree.query(np.concatenate([rest, lam * rn, mu * cls(W1)], 1), k=6)
    w = 1.0 / (dist ** 2 + 1e-6); w /= w.sum(1, keepdims=True); Wg = np.einsum("nk,nkb->nb", w, base_W[idx])
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(rest), len(rest))).tocsr(); A.data[:] = 1.0
    deg = np.asarray(A.sum(1)).ravel(); deg[deg == 0] = 1
    for _ in range(rounds): Wg = 0.5 * Wg + 0.5 * (A @ Wg) / deg[:, None]
    return Wg / Wg.sum(1, keepdims=True)

def top4(Wg):
    top = np.argsort(-Wg, 1)[:, :4]; tw = np.take_along_axis(Wg, top, 1); tw[tw < 0.01] = 0; tw /= tw.sum(1, keepdims=True); top[tw == 0] = 0
    return top, tw

def build(fit_path, prep_path, base_path, front_png, back_png, out_path, tex, rec_path, man, mode="pass2"):
    fit = json.load(open(fit_path)); d = np.load(prep_path); v = d["v"].astype(float); f = d["f"].astype(np.int64)
    g = Glb(base_path); names, par, W, _ = g.skeleton(); B = bones(fit, names)
    dig0 = (g.skeleton_digest(), g.animation_digest(), len(g.j.get("animations", [])))
    # --- weights from the base body's cloth, posed into the generated stance
    P = []; N = []; JN = []; WT = []; P0 = []; N0 = []; F0 = []; O0 = []; F0_span = []; ours_keep = None; C0 = []; ours_names = [f"{man}_{c}" for c in MEN[man].get("ours", [])] if mode != "pass1" else []
    for i, n in g.mesh_nodes():
        if not any(n["name"] == f"{man}_{c}" for c in MEN[man]["weightsFrom"]): continue
        p, _, fc, jn, wt, _ = g.mesh_arrays(i); wt = wt / wt.sum(1, keepdims=True)
        q = pose_forward(p, jn, wt, B); P.append(q); N.append(vertex_normals(q, fc)); JN.append(jn); WT.append(wt); F0_span.append((i, sum(len(x) for x in F0), len(fc))); F0.append(fc + sum(len(x) for x in P0)); P0.append(p.astype(float)); O0.append(np.full(len(p), n["name"] in ours_names)); C0.append(np.full(len(p), n["name"] in [f"{man}_{c}" for c in MEN[man].get("oursCutHidden", [])])); N0.append(vertex_normals(p.astype(float), fc))
    P = np.concatenate(P); N = np.concatenate(N); JN = np.concatenate(JN); WT = np.concatenate(WT); P0 = np.concatenate(P0); N0 = np.concatenate(N0); F0 = np.concatenate(F0); O0 = np.concatenate(O0); C0 = np.concatenate(C0)
    nb = len(names); dense = np.zeros((len(P), nb)); np.add.at(dense, (np.repeat(np.arange(len(P)), 4), JN.ravel()), WT.ravel())
    lam = 0.05; vn = vertex_normals(v, f)
    tree = cKDTree(np.concatenate([P, lam * N], 1)); dist, idx = tree.query(np.concatenate([v, lam * vn], 1), k=6)
    w = 1.0 / (dist ** 2 + 1e-6); w /= w.sum(1, keepdims=True)
    Wg = np.einsum("nk,nkb->nb", w, dense[idx])
    # smoothing over the mesh: 12 rounds of averaging with the neighbours
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v), len(v))).tocsr(); A.data[:] = 1.0
    deg = np.asarray(A.sum(1)).ravel(); deg[deg == 0] = 1
    for _ in range(12): Wg = 0.5 * Wg + 0.5 * (A @ Wg) / deg[:, None]
    Wg /= Wg.sum(1, keepdims=True)        # a point no triangle uses has no neighbours and would lose its weights round by round
    top = np.argsort(-Wg, 1)[:, :4]; tw = np.take_along_axis(Wg, top, 1); tw[tw < 0.01] = 0; tw /= tw.sum(1, keepdims=True)
    top[tw == 0] = 0
    # --- colour. The file's own base colour image on the file's own UV where both came through (prep_mesh carried
    # the UV a triangle corner); otherwise the front picture on forward faces and the back picture on the rest.
    # GEN_COLOUR: baked (the file's images baked onto a layout made for the thinned mesh; the way a file with UV and a
    # base colour image goes unless told otherwise), carried (the file's own UV as it came through the thinning, the
    # images only resized), projected (the two pictures thrown on, as for a file with no images).
    own = None; own_rec = None; baker = None; bake_rec = None; half = tex // 2; STRIP = 16        # the lowest 16 rows of the page hold the caps' 12 px patches
    how = os.environ.get("GEN_COLOUR", "baked"); how = "carried" if how == "own" else how
    if "uv" in d.files and how != "projected":
        maps, own_rec = own_images(fit["raw"])
        if "baseColor" in maps: own = maps["baseColor"]
        else: own_rec["left"] = "no base colour image to carry: colour projected"
    if own is not None:
        baked = how == "baked" and "uv2" in d.files
        uvc = d["uv2" if baked else "uv"].astype(float); outside = int(((uvc < 0) | (uvc > 1)).any(2).any(1).sum())
        if outside: uvc = np.where((uvc < 0) | (uvc > 1), uvc - np.floor(uvc), uvc)        # a repeating layout is folded into the one page
        uvp = uvc * np.array([1.0, (tex - STRIP) / tex])        # the layout fills the page's rows above the strip
        if baked:
            baker = Baker(fit["raw"], fit, v, f, uvp); atlas = baker.colour(own, tex, tex - STRIP); bake_rec = baker.record(baker.look(tex, tex - STRIP)); bake_rec["layout"] = json.loads(str(d["made"])) if "made" in d.files else None
        else:
            atlas = np.zeros((tex, tex, 3), np.uint8); atlas[:tex - STRIP] = np.array(own.convert("RGB").resize((tex, tex - STRIP), Image.LANCZOS))
        atlas[tex - STRIP:] = atlas[tex - STRIP - 1][None]; atlas[-12:, :12] = DARK
        uv_f = np.zeros((len(v), 2)); uv_f[f.ravel()] = uvp.reshape(-1, 2); xmax = tex        # one of its corners' UV a point: only to read a rim's colour
        own_rec.update(trianglesWithUvOutside0to1=outside, pagePx=[tex, tex], imageRowsOnPage=tex - STRIP)
        # the file's other maps on the same UV, each on a page of its own: the strip under them is flat (a normal map's
        # straight-out blue, the other maps' own lowest row)
        extra = {}; want = os.environ.get("GEN_MAPS", "normal,metallicRoughness,occlusion").split(",")
        for kind in ("normal", "metallicRoughness", "occlusion"):
            if kind not in maps or kind not in want: continue
            side = tex        # a map smaller than the page is not blown up: the page is halved while it still holds the map whole
            while (side // 2 >= max(maps[kind].size) or (IMG["MAP_PX"] and side > IMG["MAP_PX"])) and side // 2 >= 128 and (STRIP * (side // 2)) % tex == 0: side //= 2
            st = STRIP * side // tex        # the same share of the page as the base colour's strip, so the one UV fits every page
            if baked and kind == "normal": extra[kind], bake_rec["normal"] = baker.normal(maps[kind], side, side - st, own_rec["normal"]["scale"]); continue
            if baked: extra[kind] = baker.colour(maps[kind], side, side - st); continue
            pg = np.zeros((side, side, 3), np.uint8); pg[:side - st] = np.array(maps[kind].convert("RGB").resize((side, side - st), Image.LANCZOS))
            pg[side - st:] = (128, 128, 255) if kind == "normal" else pg[side - st - 1][None]; extra[kind] = pg
        fbox = bbox = None; front = np.ones(len(f), bool)
    else:
        fimg, fbox = picture(front_png, half, tex); bimg, bbox = picture(back_png, half, tex)
        atlas = np.concatenate([fimg, bimg], 1); atlas[-12:, :12] = DARK
        bmin, bmax = np.array(fit["bounds"][0]), np.array(fit["bounds"][1])
        fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); front = fn[:, 2] >= 0
        ux = (v[:, 0] - bmin[0]) / (bmax[0] - bmin[0]); uy = 1.0 - (v[:, 1] - bmin[1]) / (bmax[1] - bmin[1])      # 0..1 in the cut-out's box, y down
        inset = lambda t: 0.5 / half + t * (1 - 1.0 / half)
        uv_f = np.stack([inset(ux) * 0.5, uy], 1); uv_b = np.stack([0.5 + inset(1 - ux) * 0.5, uy], 1); xmax = half
    # --- caps on the three cut rims, sunk 3 cm: the collar's dark, a cuff's in the cuff rim's own colour at 0.6
    cap_v = []; cap_w = []; cap_j = []; cap_f = []; cap_loops = []; cap_n = 0; base_n = len(v); cap_rec = []; cap_slot = [0]; cap_slots_used = []        # slot 0 = the dark patch
    rims = [("collar", np.array(fit["nape"]), None)] + [(a, np.array(fit[a]["cuff_end"]), np.array(fit[a]["axis"])) for a in ("arm_L", "arm_R")]
    nape = np.array(fit["nape"]); tline = np.array(fit["chin_notch"]) - nape; cn = unit(np.array([0.0, -tline[2], tline[1]])); cn = cn if cn[1] > 0 else -cn
    for lp in loops(f):
        c = v[lp].mean(0); kind = None
        for nm, pt, ax in rims:
            nvec = cn if ax is None else ax
            if abs((c - pt) @ nvec) < 0.01 and np.abs((v[lp] - pt) @ nvec).max() < 0.02: kind = (nm, nvec)
        if kind is None: cap_rec.append(dict(rim="other (left open)", points=len(lp))); continue
        nm, nvec = kind; k0 = base_n + cap_n; slot = 1 + len(cap_slots_used)
        if nm != "collar":        # inside of a cuff: the colour of the cut rim itself (the picture's cuff), 0.6 as bright; its own 12 px patch
            px = np.array([atlas[min(tex - 1, int(uv_f[i, 1] * tex)), min(xmax - 1, int(uv_f[i, 0] * tex))] for i in lp], float)
            atlas[-12:, 12 * slot:12 * slot + 12] = np.clip(np.median(px, 0) * 0.6, 0, 255).astype(np.uint8)
        else: slot = 0
        cap_slot += [slot if nm != "collar" else 0] * (len(lp) + 1)
        if nm != "collar": cap_slots_used.append(slot)
        cap_loops.append(lp); ring = [v[i] for i in lp]; cap_v += ring + [c - 0.03 * nvec]
        for i in lp: cap_j.append(top[i]); cap_w.append(tw[i])
        m = Wg[lp].mean(0); t4 = np.argsort(-m)[:4]; cap_j.append(t4); cap_w.append(m[t4] / m[t4].sum())
        for a in range(len(lp)):
            tri = [k0 + a, k0 + (a + 1) % len(lp), k0 + len(lp)]
            pa, pb, pc = ring[a], ring[(a + 1) % len(lp)], c - 0.03 * nvec
            if np.cross(pb - pa, pc - pa) @ nvec < 0: tri = [tri[1], tri[0], tri[2]]
            cap_f.append(tri)
        cap_n += len(lp) + 1; cap_rec.append(dict(rim=nm, points=len(lp)))
    # --- unpose, normals on the welded mesh, then split the points along the picture seam
    rest = unpose(v, top, tw, B); env_rec = None; Rj = {k: np.array(x) for k, x in fit["rest"].items()}
    if cap_n: cv = np.array(cap_v); cj = np.array(cap_j); cw = np.array(cap_w); cr = unpose(cv, cj, cw, B)
    if mode != "pass1":
        if SET["EASE"]:
            eased, eased_rec = ease(rest, v * 1.0, f, SET["LO"], SET["HI"], SET["EASE"])
            if cap_n:
                o = 0
                for lp in cap_loops: cr[o:o + len(lp)] = eased[lp]; cr[o + len(lp)] += (eased[lp] - rest[lp]).mean(0); o += len(lp) + 1
            rest = eased
        else: eased_rec = None
        move, env_rec = envelope(P0, dense, names, Rj, O0 if O0.any() else None); before = rest.copy(); sh_rec = None
        if SET["BALL"]: rest, sh_rec = shoulders(rest, P0[~O0], Rj)
        rest = move(rest, Wg); env_rec["shoulderCaps"] = sh_rec; env_rec["eased"] = eased_rec; env_rec["settings"] = SET
        env_rec["movedM"] = dict(mean=round(float(np.linalg.norm(rest - before, axis=1).mean()), 4), most=round(float(np.linalg.norm(rest - before, axis=1).max()), 4))
        if cap_n:
            cd = np.zeros((len(cv), nb)); np.add.at(cd, (np.repeat(np.arange(len(cv)), 4), cj.ravel()), cw.ravel()); cr = move(cr, cd, tell=move.told)
        if SET["REST_W"]: Wg = rest_weights(rest, f, P0, N0, dense, Wg, names, rounds=SET["REST_W"], mu=SET["MU"], base_F=F0, times=SET["FINER"]); top, tw = top4(Wg)
        if O0.any() and SET["WINDOW"]:
            pressed, ours_keep, env_rec["underOurs"] = under_ours(rest, Wg, P0, F0, dense, O0, names, Rj, C0, fine=JOIN == "cloth")
            if cap_n:
                o = 0
                for lp in cap_loops: cr[o:o + len(lp)] = pressed[lp]; cr[o + len(lp)] += (pressed[lp] - rest[lp]).mean(0); o += len(lp) + 1
            rest = pressed
        if cap_n:        # a cap's rim carries its rim points' new weights, its middle their mean
            cj = []; cw = []
            for lp in cap_loops:
                cj += list(top[lp]); cw += list(tw[lp]); m = Wg[lp].mean(0); t4 = np.argsort(-m)[:4]; cj.append(t4); cw.append(m[t4] / m[t4].sum())
            cj = np.array(cj); cw = np.array(cw)
    if os.environ.get("GEN_DUMP"): np.savez(os.environ["GEN_DUMP"], v=v, rest=rest, f=f, top=top, tw=tw, names=np.array(names))
    rn = vertex_normals(rest, f)
    chunks = []; came_from = []
    if own is not None:        # a point is split wherever its corners carry different UV (the file's seams)
        key = np.concatenate([f.reshape(-1, 1), np.round(uvp.reshape(-1, 2) * 65535).astype(np.int64)], 1); uq, inv = np.unique(key, axis=0, return_inverse=True)
        vi = uq[:, 0]; chunks.append((rest[vi], rn[vi], uq[:, 1:] / 65535.0, top[vi], tw[vi], inv.reshape(-1, 3))); came_from.append(vi)
        own_rec.update(pointsAfterSeamSplit=int(len(vi)), pointsBefore=int(len(np.unique(f))), seamsOf="the made layout" if baker else "the file's own layout")
    else:
        for sel, uv in ((front, uv_f), (~front, uv_b)):
            ff = f[sel]; used = np.unique(ff); remap = -np.ones(len(v), np.int64); remap[used] = np.arange(len(used))
            chunks.append((rest[used], rn[used], uv[used], top[used], tw[used], remap[ff])); came_from.append(used)
    if os.environ.get("GEN_FROM"): np.savez(out_path + ".from.npz", came_from=np.concatenate(came_from), v=v)        # for check_colour_carry.py
    if cap_n:
        cf = np.array(cap_f) - base_n
        duv = np.stack([(12 * np.array(cap_slot[1:]) + 6.0) / tex, np.full(len(cv), 1 - 6.0 / tex)], 1)
        chunks.append((cr, vertex_normals(cr, cf), duv, cj, cw, cf))
    off = 0; Pn = []; Nn = []; UV = []; Jn = []; Wn = []; Fn = []
    for p, n, uv, j, wt, ff in chunks:
        Pn.append(p); Nn.append(n); UV.append(uv); Jn.append(j); Wn.append(wt); Fn.append(ff + off); off += len(p)
    Pn = np.concatenate(Pn).astype(np.float32); Nn = np.concatenate(Nn).astype(np.float32); UV = np.concatenate(UV).astype(np.float32)
    Jn = np.concatenate(Jn).astype(np.uint8); Wn = np.concatenate(Wn).astype(np.float32); Fn = np.concatenate(Fn).astype(np.uint32)
    # --- the rough tier's one cloth mesh: the hand-built cloth that stays and the ring join the generated mesh
    join_rec = None; Cn = None; orm_new = None; slots = []
    if JOIN == "cloth":
        keep_of = {i: (ours_keep[a0:a0 + n0] if ours_keep is not None else None) for i, a0, n0 in F0_span}
        parts = joined_parts(g, man, keep_of, nb, os.path.join(os.path.dirname(os.path.abspath(out_path)), "join_" + os.path.basename(out_path)))
        lo_uv = UV[:len(UV) - cap_n] * tex if cap_n else UV * tex        # the generated mesh's own layout must stay clear of the parts' patches
        x1 = SLOT0 + SLOT * len(parts); near = (lo_uv[:, 1] > tex - STRIP - 1) & (lo_uv[:, 0] > SLOT0 - 2) & (lo_uv[:, 0] < x1 + 2)
        assert not near.any(), f"{int(near.sum())} points of the generated layout lie on the joined parts' patches"
        fa = own_rec["factors"] if own is not None and "metallicRoughness" in extra else None
        rf = (fa["roughness"][0] if len(fa["roughness"]) == 1 else 1.0) if fa else 1.0; mf = (fa["metallic"][0] if len(fa["metallic"]) == 1 else 1.0) if fa else 1.0
        if fa is None:        # no roughness page of the file's: a small one is made, the generated cloth's flat values on it and each part's on its patch
            side = max(64, tex // 8); orm_new = np.zeros((side, side, 3), np.uint8); orm_new[:] = (255, int(round(255 * 0.85)), 0)
        Cn = [np.ones((len(Pn), 3), np.float32)]; Pj = [Pn]; Nj = [Nn]; UVj = [UV]; Jj = [Jn]; Wj = [Wn]; Fj = [Fn]; off = len(Pn); prs = []
        for k, pt in enumerate(parts):
            c0 = SLOT0 + SLOT * k; uvk = np.array([(c0 + SLOT / 2) / tex, 1 - STRIP / 2 / tex]); atlas[tex - STRIP:, c0:c0 + SLOT] = 255
            orm = (255, int(np.clip(round(255 * pt["rough"] / rf), 0, 255)), int(np.clip(round(255 * pt["metal"] / mf), 0, 255)) if mf > 0 else 0)
            pages_ = ([(orm_new, orm)] if orm_new is not None else []) + ([(extra[kd], (128, 128, 255) if kd == "normal" else orm) for kd in extra] if own is not None else [])
            for pg, val in pages_:
                q = pg.shape[0] / tex; pg[int(round((tex - STRIP) * q)):, int(round(c0 * q)):int(round((c0 + SLOT) * q))] = val
            Pj.append(pt["P"].astype(np.float32)); Nj.append(pt["N"].astype(np.float32)); UVj.append(np.tile(uvk, (len(pt["P"]), 1)).astype(np.float32)); Jj.append(pt["J"].astype(np.uint8)); Wj.append(pt["W"].astype(np.float32))
            Cn.append(pt["C"].astype(np.float32)); Fj.append((pt["F"] + off).astype(np.uint32)); off += len(pt["P"])
            slots.append(dict(part=pt["name"], uv=[float(uvk[0]), float(uvk[1])], wanted=dict(baseColor=[255, 255, 255], roughness=orm[1] / 255 * rf, metal=orm[2] / 255 * mf), asked=dict(roughness=pt["rough"], metal=pt["metal"])))
            prs.append(pt["rec"])
        Pn = np.concatenate(Pj); Nn = np.concatenate(Nj); UV = np.concatenate(UVj); Jn = np.concatenate(Jj); Wn = np.concatenate(Wj); Fn = np.concatenate(Fj); Cn = np.concatenate(Cn)
        join_rec = dict(mode=JOIN, parts=prs, factorsOfTheMaterial=dict(roughness=rf, metallic=mf), roughnessPage=("made here, PNG, %d x %d: the generated cloth's flat 0.85 and 0, a part's values on its patch" % (orm_new.shape[1], orm_new.shape[0])) if orm_new is not None else "the file's own, a part's values on its patch",
                        colour="a part's flat colour times its vertex colours, as vertex colours of the one mesh (the generated cloth's are 1, 1, 1); its patch on the page is white")
    # --- the file
    g.remove_mesh_nodes(({p_["name"] for p_ in parts} if JOIN == "cloth" else set()) | {f"{man}_{c}" for c in MEN[man]["cloth"]} | ({f"{man}_{c}" for c in MEN[man].get("ours", [])} if mode == "pass1" else set()))
    if ours_keep is not None:
        for i, a0, n0 in F0_span:
            if "mesh" in g.j["nodes"][i] and not ours_keep[a0:a0 + n0].all(): g.keep_faces(i, ours_keep[a0:a0 + n0])        # a joined part is gone already: its cut went into the join
    buf = io.BytesIO(); Image.fromarray(atlas).save(buf, "JPEG", quality=IMG["Q_COLOUR"], optimize=False, subsampling=0); jpg = buf.getvalue()
    mat = f"{man}_gen_projected" if own is None else f"{man}_gen_baked" if baker else f"{man}_gen_own"
    t = g.add_image(jpg, "image/jpeg", mat); more = {}; pages = {}
    if own is not None:
        by_src = {}        # one page a source image: a file whose occlusion and roughness share an image keeps them shared
        for kind, pg in extra.items():
            src = own_rec[kind]["imageIndex"]
            if src not in by_src:
                b2 = io.BytesIO(); Image.fromarray(pg).save(b2, "JPEG", quality=IMG["Q_MAPS"], optimize=False, subsampling=0); by_src[src] = (g.add_image(b2.getvalue(), "image/jpeg", f"{mat}_{kind}"), len(b2.getvalue()))
            more[kind] = by_src[src][0]; pages[kind] = dict(px=[int(pg.shape[1]), int(pg.shape[0])], bytes=by_src[src][1], sharedPage=f"image {src} of the file")
    g.j["materials"].append({"name": mat, "doubleSided": True, "pbrMetallicRoughness": {"baseColorTexture": {"index": t}, "metallicFactor": 0.0, "roughnessFactor": 0.85}})
    if more:
        m_ = g.j["materials"][-1]; fa = own_rec["factors"]
        if "normal" in more: m_["normalTexture"] = {"index": more["normal"], "scale": 1.0 if baker else own_rec["normal"]["scale"]}
        if "metallicRoughness" in more:
            m_["pbrMetallicRoughness"]["metallicRoughnessTexture"] = {"index": more["metallicRoughness"]}
            m_["pbrMetallicRoughness"]["metallicFactor"] = fa["metallic"][0] if len(fa["metallic"]) == 1 else 1.0; m_["pbrMetallicRoughness"]["roughnessFactor"] = fa["roughness"][0] if len(fa["roughness"]) == 1 else 1.0
        if "occlusion" in more: m_["occlusionTexture"] = {"index": more["occlusion"], "strength": own_rec["occlusion"]["strength"]}
    if orm_new is not None:
        b3 = io.BytesIO(); Image.fromarray(orm_new).save(b3, "PNG", optimize=False); m_ = g.j["materials"][-1]
        m_["pbrMetallicRoughness"]["metallicRoughnessTexture"] = {"index": g.add_image(b3.getvalue(), "image/png", f"{mat}_joinedRoughness")}; m_["pbrMetallicRoughness"]["metallicFactor"] = 1.0; m_["pbrMetallicRoughness"]["roughnessFactor"] = 1.0
        join_rec["roughnessPageBytes"] = len(b3.getvalue())
    prim = {"attributes": {"POSITION": g.add_accessor(Pn, 5126, "VEC3", 34962, minmax=True), "NORMAL": g.add_accessor(Nn, 5126, "VEC3", 34962),
                           "TEXCOORD_0": g.add_accessor(UV, 5126, "VEC2", 34962), "JOINTS_0": g.add_accessor(Jn, 5121, "VEC4", 34962), "WEIGHTS_0": g.add_accessor(Wn, 5126, "VEC4", 34962)},
            "indices": g.add_accessor(Fn.ravel(), 5125, "SCALAR", 34963), "material": len(g.j["materials"]) - 1}
    gen_name = f"{man}_gen_cloth" if join_rec else f"{man}_gen_suit"
    if join_rec:
        prim["attributes"]["COLOR_0"] = g.add_accessor(Cn, 5126, "VEC3", 34962)
        for nd in g.j["nodes"]:        # the lamp's shadow comes from the cloth mesh only (lead, B392): said in the file, for the loader to read
            if nd.get("name") in MEN[man]["keep"] and "mesh" in nd and nd["name"] not in {p_["name"] for p_ in parts}: nd["extras"] = dict(nd.get("extras", {}), castShadow=False)
    g.j["meshes"].append({"name": gen_name, "primitives": [prim]})
    g.j["nodes"].append({"name": gen_name, "mesh": len(g.j["meshes"]) - 1, "skin": 0})
    holder = next(n for n in g.j["nodes"] if n.get("name") == f"{man}_skeleton"); holder["children"].append(len(g.j["nodes"]) - 1)
    g.compact(); sha = g.save(out_path)
    g2 = Glb(out_path); dig1 = (g2.skeleton_digest(), g2.animation_digest(), len(g2.j.get("animations", [])))
    assert dig0 == dig1, "the skeleton or a performance changed"
    tris = {n["name"]: int(len(g2.mesh_arrays(i)[2])) for i, n in g2.mesh_nodes()}
    R = {k: np.array(x) for k, x in fit["rest"].items()}; Jf = {k: np.array(x) for k, x in fit["joints"].items()}
    rec = dict(file=os.path.basename(out_path), sha256=sha, bytes=os.path.getsize(out_path), triangles=tris, trianglesTotal=int(sum(tris.values())),
               points=int(len(Pn)), texture=(dict(px=[tex, tex], bytes=len(jpg), kind="projected, not generated", frontBox=fbox, backBox=bbox, frontFaces=int(front.sum()), backFaces=int((~front).sum()), fileOwn=own_rec) if own is None else
                        dict(px=[tex, tex], bytes=len(jpg), kind=("the file's images baked onto a layout made for the thinned mesh, saved as JPEG" if baker else "the file's own base colour image on the file's own UV, resized to the page and saved again as JPEG"), bake=bake_rec, images=1 + len({p_["sharedPage"] for p_ in pages.values()}), otherMaps=pages, imageSettings=IMG, fileOwn=own_rec,
                             notCarried=[k for k in own_rec if k in ("normal", "metallicRoughness", "occlusion", "emissive") and k not in pages])),
               skeletonDigest=dig1[0], performancesDigest=dig1[1], performances=dig1[2], sameAsBase=True, base=dict(file=base_path, sha256=hashlib.sha256(open(base_path, "rb").read()).hexdigest()),
               caps=cap_rec, kept=MEN[man]["keep"] + ([f"{man}_{c}" for c in MEN[man].get("ours", [])] if mode != "pass1" else []), removed=[f"{man}_{c}" for c in MEN[man]["cloth"]] + ([f"{man}_{c}" for c in MEN[man].get("ours", [])] if mode == "pass1" else []),
               stretchAlongBone={n: round(float(B[names.index(n)]["k"]), 4) for n in ("spine_1", "upper_arm_L", "forearm_L", "upper_arm_R", "forearm_R", "thigh_L", "shin_L", "thigh_R", "shin_R")},
               shoulderMoveM={s: [round(float(x), 4) for x in (R["upper_arm" + s] - R["chest"]) - (Jf["upper_arm" + s] - Jf["chest"])] for s in ("_L", "_R")},
               widen=fit["widen"], mode=mode, envelope=env_rec, budget=dict(triangles=MEN[man].get("bodyBudgetFilm"), within=(None if not MEN[man].get("bodyBudgetFilm") or "rough" in os.path.basename(out_path) else bool(sum(tris.values()) <= MEN[man]["bodyBudgetFilm"]))),
               weights=dict(source="nearest 6 posed base cloth points, place + 0.05 x facing", smoothingRounds=12, bonesPerPoint=4) if mode == "pass1" else
                       dict(forUnposing="nearest 6 posed base cloth points, place + 0.05 x facing, 12 smoothing rounds", inTheFile="nearest 6 points of the hand-built cloth (made finer) in our rest pose, place + 0.05 x facing + MU x part, REST_W smoothing rounds", bonesPerPoint=4),
               restBounds=[Pn.min(0).round(4).tolist(), Pn.max(0).round(4).tolist()])
    nodes = g2.mesh_nodes(); rec["meshes"] = len(nodes); rec["materials"] = len(g2.j["materials"]); rec["imagesInTheFile"] = len(g2.j.get("images", []))
    if join_rec:        # what the saved file's images give at each part's patch, read as the page reads them (between texels)
        mt = g2.j["materials"][g2.j["meshes"][next(n for _, n in nodes if n["name"] == gen_name)["mesh"]]["primitives"][0]["material"]]; pbr = mt["pbrMetallicRoughness"]
        def img(ti):
            im = g2.j["images"][g2.j["textures"][ti]["source"]]; bv = g2.j["bufferViews"][im["bufferView"]]; o = bv.get("byteOffset", 0)
            return np.asarray(Image.open(io.BytesIO(bytes(g2.bin[o:o + bv["byteLength"]]))).convert("RGB")).astype(float)
        A = img(pbr["baseColorTexture"]["index"]); M = img(pbr["metallicRoughnessTexture"]["index"]); Nm = img(mt["normalTexture"]["index"]) if "normalTexture" in mt else None
        for sl in slots:
            u = np.array([sl["uv"]]); mr = bilinear(M, u)[0]
            sl["read"] = dict(baseColor=[round(float(x), 2) for x in bilinear(A, u)[0]], roughness=round(float(mr[1]) / 255 * pbr.get("roughnessFactor", 1.0), 4), metal=round(float(mr[2]) / 255 * pbr.get("metallicFactor", 1.0), 4))
            if Nm is not None: sl["read"]["normal"] = [round(float(x), 2) for x in bilinear(Nm, u)[0]]
        skin_shadow = [n["name"] for _, n in nodes if n.get("extras", {}).get("castShadow") is False]
        join_rec.update(patches=slots, mesh=gen_name, noShadowAskedOf=skin_shadow,
                        draws=dict(mainPass=len(nodes), lampShadowPass=len(nodes) - len(skin_shadow), rule="one draw a mesh primitive; the shadow count holds once the loader reads the node's extras.castShadow (false on the skin mesh); the loader as it stands lets every mesh cast"),
                        budget=dict(triangles=MEN[man].get("roughBudget"), within=bool(sum(tris.values()) <= MEN[man]["roughBudget"]) if MEN[man].get("roughBudget") else None))
        rec["join"] = join_rec
    json.dump(rec, open(rec_path, "w"), indent=1)
    print("BIND", out_path, sha[:16], rec["bytes"], "bytes", rec["trianglesTotal"], "triangles", "caps", cap_rec)
    return rec

if __name__ == "__main__":
    a = sys.argv[1:]
    build(a[0], a[1], a[2], a[3], a[4], a[5], int(a[6]), a[7], a[8], a[9] if len(a) > 9 else "pass2")

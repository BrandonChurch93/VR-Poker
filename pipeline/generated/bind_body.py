#!/usr/bin/env python3
"""Step 3 of a generated body: bind the thinned mesh to OUR skeleton, bring it into OUR rest pose, colour it, write the file.

  python3 pipeline/generated/bind_body.py <fit.json> <prep.npz> <base-body.glb> <front.png> <back.png> <out.glb> <texture px> <record.json> <man>

The skeleton, its bone names, its rest pose, the named points and every performance are the base file's, byte for
byte (two digests are compared at the end). Taken out of the base file: its cloth meshes. Kept: <man>_body (our
rigged hands, wrists and neck) and <man>_ring. Added: one skinned mesh <man>_gen_suit.

  weights  the base body's cloth is posed into the generated mesh's stance (linear blend); each generated point
           takes the weights of the nearest posed base points (place and facing), smoothed over the mesh, 4 bones.
  unpose   per bone: stretch along the bone to our bone's length, then the rigid turn into our rest pose; the
           stretches are blended linearly, the turns with dual quaternions (no pinch at the seated hip and knee).
  colour   PROJECTED, NOT GENERATED: the derived front picture is thrown on the faces that look forward, the derived
           back picture on the rest, straight along the depth. The pictures' painted light is kept as it is.
"""
import sys, os, json, io, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage, sparse
from scipy.spatial.transform import Rotation
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb

CLOTH = ("jacket", "shirt", "tie", "waistcoat", "trousers", "buttons", "pocket_square", "shoes")
DARK = (26, 22, 22)        # inside of a cuff and of the collar: the caps' colour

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
        sfx = n[-2:]; assert n.split("_")[0] in ("thumb", "index", "middle", "ring", "little"), n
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

def build(fit_path, prep_path, base_path, front_png, back_png, out_path, tex, rec_path, man):
    fit = json.load(open(fit_path)); d = np.load(prep_path); v = d["v"].astype(float); f = d["f"].astype(np.int64)
    g = Glb(base_path); names, par, W, _ = g.skeleton(); B = bones(fit, names)
    dig0 = (g.skeleton_digest(), g.animation_digest(), len(g.j.get("animations", [])))
    # --- weights from the base body's cloth, posed into the generated stance
    P = []; N = []; JN = []; WT = []
    for i, n in g.mesh_nodes():
        if not any(n["name"] == f"{man}_{c}" for c in CLOTH if c not in ("buttons", "pocket_square")): continue
        p, _, fc, jn, wt, _ = g.mesh_arrays(i); wt = wt / wt.sum(1, keepdims=True)
        q = pose_forward(p, jn, wt, B); P.append(q); N.append(vertex_normals(q, fc)); JN.append(jn); WT.append(wt)
    P = np.concatenate(P); N = np.concatenate(N); JN = np.concatenate(JN); WT = np.concatenate(WT)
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
    top = np.argsort(-Wg, 1)[:, :4]; tw = np.take_along_axis(Wg, top, 1); tw[tw < 0.01] = 0; tw /= tw.sum(1, keepdims=True)
    top[tw == 0] = 0
    # --- colour: front picture on forward faces, back picture on the rest
    half = tex // 2
    fimg, fbox = picture(front_png, half, tex); bimg, bbox = picture(back_png, half, tex)
    atlas = np.concatenate([fimg, bimg], 1); atlas[-12:, :12] = DARK
    bmin, bmax = np.array(fit["bounds"][0]), np.array(fit["bounds"][1])
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); front = fn[:, 2] >= 0
    ux = (v[:, 0] - bmin[0]) / (bmax[0] - bmin[0]); uy = 1.0 - (v[:, 1] - bmin[1]) / (bmax[1] - bmin[1])      # 0..1 in the cut-out's box, y down
    inset = lambda t: 0.5 / half + t * (1 - 1.0 / half)
    uv_f = np.stack([inset(ux) * 0.5, uy], 1); uv_b = np.stack([0.5 + inset(1 - ux) * 0.5, uy], 1)
    # --- caps on the three cut rims, sunk 3 cm: the collar's dark, a cuff's in the cuff rim's own colour at 0.6
    cap_v = []; cap_w = []; cap_j = []; cap_f = []; cap_n = 0; base_n = len(v); cap_rec = []; cap_slot = [0]; cap_slots_used = []        # slot 0 = the dark patch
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
            px = np.array([atlas[min(tex - 1, int(uv_f[i, 1] * tex)), min(half - 1, int(uv_f[i, 0] * tex))] for i in lp], float)
            atlas[-12:, 12 * slot:12 * slot + 12] = np.clip(np.median(px, 0) * 0.6, 0, 255).astype(np.uint8)
        else: slot = 0
        cap_slot += [slot if nm != "collar" else 0] * (len(lp) + 1)
        if nm != "collar": cap_slots_used.append(slot)
        ring = [v[i] for i in lp]; cap_v += ring + [c - 0.03 * nvec]
        for i in lp: cap_j.append(top[i]); cap_w.append(tw[i])
        m = Wg[lp].mean(0); t4 = np.argsort(-m)[:4]; cap_j.append(t4); cap_w.append(m[t4] / m[t4].sum())
        for a in range(len(lp)):
            tri = [k0 + a, k0 + (a + 1) % len(lp), k0 + len(lp)]
            pa, pb, pc = ring[a], ring[(a + 1) % len(lp)], c - 0.03 * nvec
            if np.cross(pb - pa, pc - pa) @ nvec < 0: tri = [tri[1], tri[0], tri[2]]
            cap_f.append(tri)
        cap_n += len(lp) + 1; cap_rec.append(dict(rim=nm, points=len(lp)))
    # --- unpose, normals on the welded mesh, then split the points along the picture seam
    rest = unpose(v, top, tw, B); rn = vertex_normals(rest, f)
    chunks = []
    for sel, uv in ((front, uv_f), (~front, uv_b)):
        ff = f[sel]; used = np.unique(ff); remap = -np.ones(len(v), np.int64); remap[used] = np.arange(len(used))
        chunks.append((rest[used], rn[used], uv[used], top[used], tw[used], remap[ff]))
    if cap_n:
        cv = np.array(cap_v); cj = np.array(cap_j); cw = np.array(cap_w); cf = np.array(cap_f) - base_n
        cr = unpose(cv, cj, cw, B); duv = np.stack([(12 * np.array(cap_slot[1:]) + 6.0) / tex, np.full(len(cv), 1 - 6.0 / tex)], 1)
        chunks.append((cr, vertex_normals(cr, cf), duv, cj, cw, cf))
    off = 0; Pn = []; Nn = []; UV = []; Jn = []; Wn = []; Fn = []
    for p, n, uv, j, wt, ff in chunks:
        Pn.append(p); Nn.append(n); UV.append(uv); Jn.append(j); Wn.append(wt); Fn.append(ff + off); off += len(p)
    Pn = np.concatenate(Pn).astype(np.float32); Nn = np.concatenate(Nn).astype(np.float32); UV = np.concatenate(UV).astype(np.float32)
    Jn = np.concatenate(Jn).astype(np.uint8); Wn = np.concatenate(Wn).astype(np.float32); Fn = np.concatenate(Fn).astype(np.uint32)
    # --- the file
    g.remove_mesh_nodes({f"{man}_{c}" for c in CLOTH})
    buf = io.BytesIO(); Image.fromarray(atlas).save(buf, "JPEG", quality=88, optimize=False, subsampling=0); jpg = buf.getvalue()
    t = g.add_image(jpg, "image/jpeg", f"{man}_gen_projected")
    g.j["materials"].append({"name": f"{man}_gen_projected", "doubleSided": True, "pbrMetallicRoughness": {"baseColorTexture": {"index": t}, "metallicFactor": 0.0, "roughnessFactor": 0.85}})
    prim = {"attributes": {"POSITION": g.add_accessor(Pn, 5126, "VEC3", 34962, minmax=True), "NORMAL": g.add_accessor(Nn, 5126, "VEC3", 34962),
                           "TEXCOORD_0": g.add_accessor(UV, 5126, "VEC2", 34962), "JOINTS_0": g.add_accessor(Jn, 5121, "VEC4", 34962), "WEIGHTS_0": g.add_accessor(Wn, 5126, "VEC4", 34962)},
            "indices": g.add_accessor(Fn.ravel(), 5125, "SCALAR", 34963), "material": len(g.j["materials"]) - 1}
    g.j["meshes"].append({"name": f"{man}_gen_suit", "primitives": [prim]})
    g.j["nodes"].append({"name": f"{man}_gen_suit", "mesh": len(g.j["meshes"]) - 1, "skin": 0})
    holder = next(n for n in g.j["nodes"] if n.get("name") == f"{man}_skeleton"); holder["children"].append(len(g.j["nodes"]) - 1)
    g.compact(); sha = g.save(out_path)
    g2 = Glb(out_path); dig1 = (g2.skeleton_digest(), g2.animation_digest(), len(g2.j.get("animations", [])))
    assert dig0 == dig1, "the skeleton or a performance changed"
    tris = {n["name"]: int(len(g2.mesh_arrays(i)[2])) for i, n in g2.mesh_nodes()}
    R = {k: np.array(x) for k, x in fit["rest"].items()}; Jf = {k: np.array(x) for k, x in fit["joints"].items()}
    rec = dict(file=os.path.basename(out_path), sha256=sha, bytes=os.path.getsize(out_path), triangles=tris, trianglesTotal=int(sum(tris.values())),
               points=int(len(Pn)), texture=dict(px=[tex, tex], bytes=len(jpg), kind="projected, not generated", frontBox=fbox, backBox=bbox, frontFaces=int(front.sum()), backFaces=int((~front).sum())),
               skeletonDigest=dig1[0], performancesDigest=dig1[1], performances=dig1[2], sameAsBase=True, base=dict(file=base_path, sha256=hashlib.sha256(open(base_path, "rb").read()).hexdigest()),
               caps=cap_rec, kept=[f"{man}_body", f"{man}_ring"], removed=[f"{man}_{c}" for c in CLOTH],
               stretchAlongBone={n: round(float(B[names.index(n)]["k"]), 4) for n in ("spine_1", "upper_arm_L", "forearm_L", "upper_arm_R", "forearm_R", "thigh_L", "shin_L", "thigh_R", "shin_R")},
               shoulderMoveM={s: [round(float(x), 4) for x in (R["upper_arm" + s] - R["chest"]) - (Jf["upper_arm" + s] - Jf["chest"])] for s in ("_L", "_R")},
               widen=fit["widen"], weights=dict(source="nearest 6 posed base cloth points, place + 0.05 x facing", smoothingRounds=12, bonesPerPoint=4),
               restBounds=[Pn.min(0).round(4).tolist(), Pn.max(0).round(4).tolist()])
    json.dump(rec, open(rec_path, "w"), indent=1)
    print("BIND", out_path, sha[:16], rec["bytes"], "bytes", rec["trianglesTotal"], "triangles", "caps", cap_rec)
    return rec

if __name__ == "__main__":
    a = sys.argv[1:]
    build(a[0], a[1], a[2], a[3], a[4], a[5], int(a[6]), a[7], a[8])

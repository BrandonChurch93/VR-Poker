#!/usr/bin/env python3
"""The sleeve's intake (rulings B1033 3b, B1043 2). One unrigged GLB of a cuff, a CLOSED SOLID as a file made from
side views is, goes in; the film and rough files of both hands come out with their sleeve replaced:
  - the file is laid onto the built left cuff (scale, axes, place, and the turn round the arm);
  - both ends are cut open by planes;
  - the cuff's turned-in lip is made: the band's surface set inward by the cloth's thickness, joined at the rim;
  - the built tube goes on from the far rim to the built end (its first stretch drawn onto the rim's outline);
  - BOTH WAYS: `--way colour` keeps the file's own UVs and its own colour picture (laid under the built denim's
    pictures as one sheet, so the sleeve stays one draw); `--way denim` lays the built denim over the file's shape by
    new UVs (round the arm and up the arm, as the built sleeve's run) and keeps the built pictures' bytes.
No Blender. No bone is moved. The tool writes into --out-dir only.

  python3 pipeline/hands_intake/sleeve.py --in <cuff.glb> --way colour|denim --out-dir <folder>
      [--hands <folder with the four hand files to carry on from, default public/models/hands>]
      [--flip 1] [--roll-deg <degrees added to the fit's turn round the arm>] [--cloth-mm 2.5] [--lip-mm 30]
      [--button keep|drop] [--report r.json]
"""
import argparse, io, json, os, sys
import numpy as np
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from glb import Glb, write_glb
from rig import mesh_of, dense, top4
import intake as I

say = lambda *a: print("[sleeve]", *a, flush=True)
mm = lambda x: round(float(x) * 1000, 3)
GUTTER = 16           # rows between the two pictures of the one sheet (way colour)
LEAST_FAR_M = 0.05    # the built tube is whole from here up the arm (below it the built cuff is slit and has its lip)
FILM_BYTES = 10_000_000   # B1033 (3e): the film file 10 MB or under
BLEND_M = 0.06        # over this length the built tube passes from the file's rim to its own outline
smooth = lambda k: (lambda c: c * c * (3 - 2 * c))(np.clip(k, 0, 1))
angle = lambda P, mid=(0.0, 0.0): np.arctan2(P[:, 0] - mid[0], P[:, 1] - mid[1])   # round the arm, 0 at +y, toward +x (clay-pose.ts, cuffLip)


# ---------------------------------------------------------------- pieces of a mesh
def clip(m, d):
    """Keeps the part of the mesh where d (one number a point) is above 0; triangles that cross are cut."""
    P, N, UV, F = m["P"], m["N"], m["UV"], m["F"]
    d = np.where(np.abs(d) < 1e-9, 1e-9, d)
    inside = d > 0
    cnt = inside[F].sum(axis=1)
    newP, newN, newUV, made, n0 = [], [], [], {}, len(P)

    def cut(i, j):
        a, b = (i, j) if i < j else (j, i)
        if (a, b) not in made:
            t = d[a] / (d[a] - d[b])
            nn = N[a] + t * (N[b] - N[a])
            newP.append(P[a] + t * (P[b] - P[a])); newN.append(nn / max(np.linalg.norm(nn), 1e-12)); newUV.append(UV[a] + t * (UV[b] - UV[a]))
            made[(a, b)] = n0 + len(newP) - 1
        return made[(a, b)]
    tris = []
    for f in F[(cnt == 1) | (cnt == 2)]:
        k = inside[f]
        if k.sum() == 1:
            a = int(np.argmax(k)); i, j, l = int(f[a]), int(f[(a + 1) % 3]), int(f[(a + 2) % 3])
            tris.append((i, cut(i, j), cut(i, l)))
        else:
            a = int(np.argmin(k)); l, i, j = int(f[a]), int(f[(a + 1) % 3]), int(f[(a + 2) % 3])
            p, q = cut(j, l), cut(l, i)
            tris += [(i, j, p), (i, p, q)]
    F2 = np.vstack([F[cnt == 3], np.array(tris, dtype=np.int64).reshape(-1, 3)])
    P2 = np.vstack([P, np.array(newP).reshape(-1, 3)]); N2 = np.vstack([N, np.array(newN).reshape(-1, 3)]); UV2 = np.vstack([UV, np.array(newUV).reshape(-1, 2)])
    on = np.zeros(len(P2), dtype=bool)
    on[n0:] = True
    F2, P2, N2, UV2, on = I.compact(F2, P2, N2, UV2, on)
    return {"P": P2, "N": N2, "UV": UV2, "F": F2}, on


def join(*ms):
    off, Ps, Ns, UVs, Fs = 0, [], [], [], []
    for m in ms:
        Ps.append(m["P"]); Ns.append(m["N"]); UVs.append(m["UV"]); Fs.append(m["F"] + off)
        off += len(m["P"])
    return {"P": np.vstack(Ps), "N": np.vstack(Ns), "UV": np.vstack(UVs), "F": np.vstack(Fs)}


def weld(m, uv=True, nrm=True):
    """Points that lie in one place (and, if asked, at one place on the sheet and with one normal) become one point.
    The pieces of the sleeve meet at rims where each piece has its own points; the simplifier holds such points
    fast, and a sleeve of five pieces could not go under 2,177 triangles before this."""
    key = [np.round(m["P"] / 1e-6)]
    if uv: key.append(np.round(m["UV"] / 1e-6))
    if nrm: key.append(np.round(m["N"] / 0.05))
    _, first, inv = np.unique(np.hstack(key).astype(np.int64), axis=0, return_index=True, return_inverse=True)
    F = inv.ravel()[m["F"]]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0])]
    return {"P": m["P"][first], "N": m["N"][first], "UV": m["UV"][first], "F": F}


def sample(P, F, n, rng):
    ar = I.areas(P, F)
    t = rng.choice(len(F), n, p=ar / ar.sum())
    u, v = rng.random(n), rng.random(n)
    k = u + v > 1
    u[k], v[k] = 1 - u[k], 1 - v[k]
    return P[F[t, 0]] + u[:, None] * (P[F[t, 1]] - P[F[t, 0]]) + v[:, None] * (P[F[t, 2]] - P[F[t, 0]])


def rings(P, on):
    """How many closed outlines the cut's points make (points welded by place): one is a tube's end."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    return on


def outline(P, on, mid):
    """The cut's outline as the distance from the middle line by the angle round the arm: a function of the angle."""
    th = angle(P[on], mid)
    r = np.hypot(P[on, 0] - mid[0], P[on, 1] - mid[1])
    o = np.argsort(th)
    th, r = th[o], r[o]
    return lambda q: np.interp(q, np.r_[th[-1] - 2 * np.pi, th, th[0] + 2 * np.pi], np.r_[r[-1], r, r[0]])


def star(P, F, on, mid):
    """Is the cut one outline that goes once round the middle line? Its edges' turn round the line, summed, is one
    whole turn, and no edge goes backward by more than a little."""
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    e = e[on[e[:, 0]] & on[e[:, 1]]]
    if len(e) == 0:
        return {"edges": 0, "turns": 0.0, "backward": 0}
    th = angle(P, mid)
    step = np.angle(np.exp(1j * (th[e[:, 1]] - th[e[:, 0]])))
    whole = abs(step.sum()) / (2 * np.pi)
    back = int((np.sign(step) != np.sign(step.sum())).sum())
    return {"edges": int(len(e)), "turns": round(float(whole), 3), "backward": back}


# ---------------------------------------------------------------- the fit onto the built cuff
def rz(deg):
    a = np.radians(deg)
    return np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1.0]])   # adds deg to the angle round the arm


def fit_cuff(P, F, built, rng, flip, roll_deg):
    """Scale, turn and place that lay the file onto the built left cuff. The built cuff is tried cut at several
    lengths (a file is some stretch of an arm, and which stretch is not known); the least distance left wins. Then the
    turn round the arm is tried every 15 degrees, since a tube says little about it."""
    src = sample(P, F, 12000, rng)
    bz = built["P"][:, 2]
    rows = []
    for crop in (0.05, 0.065, 0.08, 0.1, 0.125, 0.155, 0.19, 0.23):
        m, _ = clip(built, crop - bz)
        ref = sample(m["P"], m["F"], 12000, rng)
        ca, cb = src.mean(axis=0), ref.mean(axis=0)
        s0 = np.sqrt(((ref - cb) ** 2).sum(axis=1).mean() / ((src - ca) ** 2).sum(axis=1).mean())
        fit = I.Fit(src, ref)
        ai, bi = rng.choice(len(src), 1500, replace=False), rng.choice(len(ref), 1500, replace=False)
        tries = sorted(((fit.run((s0, t, cb - s0 * t @ ca), ai, bi, 12)[::-1]) for t in I.axis_turns()), key=lambda t: t[0])
        tr, err = fit.run(tries[0][1], np.arange(len(src)), np.arange(len(ref)), 80)
        rows.append((err, crop, tr, fit))
    rows.sort(key=lambda t: t[0])
    err, crop, (sc, r, t), fit = rows[0]
    if flip:   # end over end, about the built cuff's middle at half the crop
        turn = np.diag([1.0, -1.0, -1.0])
        c = np.array([0, 0, crop / 2])
        r, t = turn @ r, turn @ (t - c) + c
        (sc, r, t), err = fit.run((sc, r, t), np.arange(len(src)), np.arange(len(fit.ref)), 80)
    rolls = []
    for deg in range(0, 360, 15):
        q = rz(deg)
        tr, e = fit.run((sc, q @ r, q @ t), np.arange(0, len(src), 4), np.arange(0, len(fit.ref), 4), 25)
        rolls.append((e, deg, tr))
    rolls.sort(key=lambda t: t[0])
    tr, e = fit.run(rolls[0][2], np.arange(len(src)), np.arange(len(fit.ref)), 120)
    if roll_deg:
        q = rz(roll_deg)
        tr = (tr[0], q @ tr[1], q @ tr[2])
    rep = {"builtCuffTriedToMm": [mm(c) for _, c, _, _ in sorted(rows, key=lambda t: t[1])], "leftAtEachMm": [mm(e_) for e_, _, _, _ in sorted(rows, key=lambda t: t[1])],
           "builtCuffTakenToMm": mm(crop), "leftMm": mm(e), "scale": round(float(tr[0]), 6), "flippedByHand": bool(flip), "rollAddedByHandDeg": float(roll_deg),
           "turnRoundTheArm": {"bestDeg": rolls[0][1], "leftMm": mm(rolls[0][0]), "nextDeg": rolls[1][1], "nextLeftMm": mm(rolls[1][0]), "worstLeftMm": mm(rolls[-1][0])}}
    return tr, rep


# ---------------------------------------------------------------- the lip, the tube, the UVs
def turned_in_lip(m, z_rim, depth, cloth):
    """The band's surface from the rim to `depth` up the arm, set inward by the cloth's thickness and turned to face the
    arm, and a strip that joins it to the outer side at the rim."""
    P, N, UV, F = m["P"], m["N"], m["UV"], m["F"]
    low = (P[:, 2] <= z_rim + depth)[F].all(axis=1)
    Fi, Pi, Ni, UVi, was = I.compact(F[low], P, N, UV, np.arange(len(P)))
    inner = {"P": Pi - cloth * Ni, "N": -Ni, "UV": UVi, "F": Fi[:, ::-1]}
    on = np.abs(P[:, 2] - z_rim) < 1e-7
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    e = e[on[e[:, 0]] & on[e[:, 1]]]
    to_inner = -np.ones(len(P), dtype=np.int64)
    to_inner[was] = np.arange(len(was))
    a, b = e[:, 0], e[:, 1]
    k = len(e)
    # four points of its own for each edge of the rim, facing the hand: b, a, a', b'
    sp = np.vstack([P[b], P[a], inner["P"][to_inner[a]], inner["P"][to_inner[b]]])
    suv = np.vstack([UV[b], UV[a], UV[a], UV[b]])
    sn = np.tile([0.0, 0.0, -1.0], (4 * k, 1))
    i = np.arange(k)
    sf = np.vstack([np.c_[i, k + i, 2 * k + i], np.c_[i, 2 * k + i, 3 * k + i]])
    strip = {"P": sp, "N": sn, "UV": suv, "F": sf}
    return inner, strip, {"innerTriangles": int(len(Fi)), "rimEdges": int(k)}


def built_tube(cuff, z_far, piece, on_far, mid):
    """The built sleeve from the far rim to its end: cut at the rim's plane, its first BLEND_M drawn onto the rim's
    outline, and a zip of triangles between the two outlines."""
    tube, on = clip(cuff, cuff["P"][:, 2] - z_far)
    shape = star(tube["P"], tube["F"], on, mid)
    ra, rb = outline(piece["P"], on_far, mid), outline(tube["P"], on, mid)
    th = angle(tube["P"], mid)
    w = 1.0 - smooth((tube["P"][:, 2] - z_far) / BLEND_M)
    k = 1.0 + w * (ra(th) / rb(th) - 1.0)
    P = tube["P"].copy()
    P[:, 0] = mid[0] + (P[:, 0] - mid[0]) * k
    P[:, 1] = mid[1] + (P[:, 1] - mid[1]) * k
    tube["P"] = P
    # the zip: both outlines by the angle, merged
    ia, ib = np.flatnonzero(on_far), np.flatnonzero(on)
    ia, ib = ia[np.argsort(angle(piece["P"][ia], mid))], ib[np.argsort(angle(tube["P"][ib], mid))]
    ta, tb = angle(piece["P"][ia], mid), angle(tube["P"][ib], mid)
    na, nb = len(ia), len(ib)
    zp, zn, zuv, zf = [], [], [], []
    i = j = 0
    while i < na or j < nb:
        a0, b0 = ia[i % na], ib[j % nb]
        next_a = ta[i + 1] if i + 1 < na else ta[0] + 2 * np.pi
        next_b = tb[j + 1] if j + 1 < nb else tb[0] + 2 * np.pi
        step_a = (i < na) and (j >= nb or next_a <= next_b)
        if step_a:
            a1 = ia[(i + 1) % na]
            tri = [(piece["P"][a0], piece["N"][a0]), (tube["P"][b0], tube["N"][b0]), (piece["P"][a1], piece["N"][a1])]
            i += 1
        else:
            b1 = ib[(j + 1) % nb]
            tri = [(piece["P"][a0], piece["N"][a0]), (tube["P"][b0], tube["N"][b0]), (tube["P"][b1], tube["N"][b1])]
            j += 1
        for p, n in tri:
            zp.append(p); zn.append(n); zuv.append(tube["UV"][b0])
        zf.append((len(zp) - 3, len(zp) - 2, len(zp) - 1))
    zipm = {"P": np.array(zp), "N": np.array(zn), "UV": np.array(zuv), "F": np.array(zf, dtype=np.int64)}
    gap = float(np.abs(np.hypot(*(piece["P"][ia, :2] - mid).T) - rb(ta) * (ra(ta) / rb(ta))).max())
    return tube, zipm, {"builtTubeTriangles": int(len(tube["F"])), "zipTriangles": int(len(zf)), "builtOutline": shape, "rimPoints": [int(na), int(nb)], "outlinesApartMm": mm(gap)}


def denim_uvs(m, cuff, mid):
    """Way denim: the built denim laid over the file's shape. u runs round the arm as the built sleeve's does (found
    from the built sleeve itself), v up the arm as the built sleeve's does. The mesh is cut along the picture's seam,
    so that no triangle crosses it and every u stays within 0..1 (the rough sheet does not repeat)."""
    cz, cth, cuv, cn = cuff["P"][:, 2], angle(cuff["P"]), cuff["UV"], cuff["N"]
    out = (cn[:, 0] * np.sin(cth) + cn[:, 1] * np.cos(cth)) > 0.3
    far = out & (cz > 0.1)
    for sign in (1.0, -1.0):
        dd = np.mod(cuv[far, 0] - sign * cth[far] / (2 * np.pi), 1.0)
        off = np.angle(np.exp(2j * np.pi * dd).mean()) / (2 * np.pi)
        res = np.abs(np.mod(dd - off + 0.5, 1.0) - 0.5).mean()
        if sign == 1.0 or res < best[0]:
            best = (res, sign, off)
    res, sign, off = best
    # v by the height. The built cuff is rings of points, each ring one v, and a ring is not level (the cuff's edge
    # waves by millimetres): so each ring gives one height, its middle one, and v runs straight between the rings.
    # (Before: the middle v of 2.5 mm steps of height. Rings crossing a step made v's slope jump from step to step and
    # the twill lay in waves.) A ring that would turn v back is left out.
    ring_v = np.round(cuv[:, 1], 4)
    pairs = sorted((float(np.median(cz[out & (ring_v == v)])), float(v)) for v in np.unique(ring_v[out]) if (out & (ring_v == v)).sum() >= 8)
    zs, vs = [], []
    for z_, v_ in pairs:
        if z_ > 0.26:
            break
        if not vs or (v_ < vs[-1] and z_ > zs[-1] + 1e-5):
            zs.append(z_); vs.append(v_)
    zs, vs = np.array(zs), np.array(vs)
    th_seam = sign * (1.0 - off) * 2 * np.pi if sign > 0 else (off - 1.0) * 2 * np.pi   # where u is 1 (and 0)
    th_seam = float(np.angle(np.exp(1j * th_seam)))
    d = np.sin(angle(m["P"], mid) - th_seam)
    half_a, on_a = clip(m, d)
    half_b, on_b = clip(m, -d)
    outm = []
    for half, on, lo in ((half_a, on_a, 0.0), (half_b, on_b, np.pi)):
        rel = np.mod(angle(half["P"], mid) - th_seam, 2 * np.pi)
        rel = np.where(rel > lo + 1.5 * np.pi, rel - 2 * np.pi, rel) if lo == 0.0 else np.where(rel < 0.5 * np.pi, rel + 2 * np.pi, rel)
        rel = np.clip(rel, lo, lo + np.pi)
        u = (1.0 + sign * rel / (2 * np.pi)) if sign < 0 else rel / (2 * np.pi)
        u = np.clip(u, 0.0, 1.0)
        half["UV"] = np.c_[u, np.interp(half["P"][:, 2], zs, vs)]
        outm.append(half)
    rep = {"uRoundTheArm": "with the angle" if sign > 0 else "against the angle", "uOffset": round(float(off), 4), "builtSleeveOffThatLine": round(float(res), 4),
           "seamAtDeg": round(float(np.degrees(th_seam)), 1), "vAtTheRim": round(float(vs[0]), 3), "vAt100Mm": round(float(np.interp(0.1, zs, vs)), 3),
           "ringsOfTheBuiltCuffUsed": int(len(zs)), "vForAMmOfHeight": {"least": round(float(np.min(-np.diff(vs) / np.diff(zs)) / 1000), 5), "most": round(float(np.max(-np.diff(vs) / np.diff(zs)) / 1000), 5)}}
    return join(*outm), rep


def one_sheet(tpl_g, src_g, src_mat):
    """Way colour: the built denim's three pictures with the file's own under them, one sheet each. Returns the PNGs by
    the built picture's name, and how a v of each half is carried."""
    from PIL import Image
    j = tpl_g.json
    mat = next(m for m in j["materials"] if m["name"] == "hand_denim")
    pbr = mat["pbrMetallicRoughness"]
    src = src_g.json["materials"][src_mat] if src_mat is not None and src_mat >= 0 else {}
    spbr = src.get("pbrMetallicRoughness", {})

    def built(info):
        im = j["images"][j["textures"][info["index"]]["source"]]
        return im["name"], Image.open(io.BytesIO(tpl_g.view(im["bufferView"]))).convert("RGB")
    lin = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    enc = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - 0.055)
    out, rep = {}, {}
    for what, info, sinfo, flat in (("colour", pbr["baseColorTexture"], spbr.get("baseColorTexture"), (255, 255, 255)),
                                    ("normal", mat["normalTexture"], src.get("normalTexture"), (128, 128, 255)),
                                    ("roughness", pbr["metallicRoughnessTexture"], spbr.get("metallicRoughnessTexture"), (255, 255, 255))):
        name, top = built(info)
        w, h = top.size
        pic = I.picture(src_g, sinfo)
        if sinfo:
            I.transform_of(sinfo)
        low = np.asarray((pic if pic else Image.new("RGB", (4, 4), flat)).resize((w, h), Image.LANCZOS), dtype=np.float64)
        if what == "colour":
            low = enc(lin(low / 255.0) * np.array(spbr.get("baseColorFactor", [1, 1, 1, 1])[:3], dtype=np.float64)) * 255.0
        if what == "normal":
            n = low / 127.5 - 1.0
            n[..., :2] *= float((sinfo or {}).get("scale", 1.0)) / float(info.get("scale", 1.0))
            n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-9)
            low = (n + 1.0) * 127.5
        if what == "roughness":
            low[..., 1] *= float(spbr.get("roughnessFactor", 1.0))
            low[..., 2] *= float(spbr.get("metallicFactor", 1.0))
        t = np.asarray(top, dtype=np.float64)
        sheet = np.vstack([t, np.repeat(t[-1:], GUTTER // 2, axis=0), np.repeat(low[:1], GUTTER // 2, axis=0), low])
        buf = io.BytesIO()
        Image.fromarray(np.clip(np.round(sheet), 0, 255).astype(np.uint8)).save(buf, format="PNG", optimize=True)
        out[name] = buf.getvalue()
        rep[what] = {"picture": name, "px": [int(w), int(sheet.shape[0])], "bytes": len(buf.getvalue()), "wasBytes": len(tpl_g.view(j["images"][j["textures"][info["index"]]["source"]]["bufferView"])), "fromTheFilesPicture": pic is not None}
        size = (w, h)
    h, total = size[1], size[1] * 2 + GUTTER
    return out, {"builtV": [0.0, h / total], "fileV": [(h + GUTTER) / total, 1.0]}, rep


# ---------------------------------------------------------------- the files
def put_prim(j, arrays, mesh, P, N, UV, F, J, W, material, part=None):
    attrs = {}
    if part is not None:
        attrs["_PART"] = I.add_accessor(j, arrays, part.astype(np.float32), "SCALAR", 34962)
    attrs.update({
        "POSITION": I.add_accessor(j, arrays, P.astype(np.float32), "VEC3", 34962, True),
        "NORMAL": I.add_accessor(j, arrays, N.astype(np.float32), "VEC3", 34962),
        "TEXCOORD_0": I.add_accessor(j, arrays, UV.astype(np.float32), "VEC2", 34962),
        "JOINTS_0": I.add_accessor(j, arrays, J.astype(np.uint8), "VEC4", 34962),
        "WEIGHTS_0": I.add_accessor(j, arrays, W.astype(np.float32), "VEC4", 34962)})
    mesh["primitives"] = [{"attributes": attrs, "indices": I.add_accessor(j, arrays, F.astype(np.uint32 if len(P) > 65535 else np.uint16).reshape(-1), "SCALAR", 34963), "material": material}]


def finish(j, arrays, blobs, out_path):
    I.prune(j)
    for a in j["accessors"]:
        if a.get("_minmax"):
            a.pop("min", None); a.pop("max", None)
    return write_glb(out_path, j, arrays, blobs)


def drop_mesh(j, name):
    """A mesh leaves the file: its node is taken out of the scene and of its parent, and carries no mesh."""
    at = next((i for i, m in enumerate(j["meshes"]) if m["name"] == name), None)
    if at is None:
        return False
    for ni, n in enumerate(j["nodes"]):
        if n.get("mesh") == at:
            n.pop("mesh"); n.pop("skin", None)
            for o in j["nodes"]:
                if ni in o.get("children", []):
                    o["children"].remove(ni)
            for s in j["scenes"]:
                if ni in s.get("nodes", []):
                    s["nodes"].remove(ni)
    j["meshes"].pop(at)
    for n in j["nodes"]:
        if n.get("mesh", -1) > at:
            n["mesh"] -= 1
    return True


def write_film(tpl_path, side, out_path, m, sheets, drop_button):
    g, j, arrays, blobs = I.template(tpl_path)
    name = f"{side}_denim_cuff_mesh"
    old = mesh_of(g, name)
    oj, ow = top4(dense(old["J"], old["W"], 25))
    mesh = next(x for x in j["meshes"] if x["name"] == name)
    n = len(m["P"])
    put_prim(j, arrays, mesh, m["P"], m["N"], m["UV"], m["F"], np.tile(oj[0], (n, 1)), np.tile(ow[0], (n, 1)), mesh["primitives"][0]["material"])
    if sheets:
        for im in j["images"]:
            if im.get("name") in sheets:
                blobs[im["_blob"]], im["mimeType"] = sheets[im["name"]], ("image/png" if sheets[im["name"]][:4] == b"\x89PNG" else "image/jpeg")
    dropped = drop_mesh(j, f"{side}_cuff_button_mesh") if drop_button else False
    size = finish(j, arrays, blobs, out_path)
    return {"bytes": size, "buttonMeshDropped": dropped}


def write_rough(tpl_path, side, out_path, m, way, sheets, v_of, drop_button, shared):
    """The built rough file with the cuff's part of its one-mesh hand and of its shadow hand replaced, taken down to
    the triangles the built cuff has. The cuff's place on the rough sheet stays; way colour paints it from the one
    sheet (once, for both hands); way denim leaves every picture's bytes as they are."""
    from PIL import Image
    g, j, arrays, blobs = I.template(tpl_path)
    rep = {}
    lo = hi = None
    over = 0
    for mesh_name in (f"{side}_hand_mesh", f"{side}_hand_shadow_mesh"):
        old = mesh_of(g, mesh_name)
        fpart = old["PART"][old["F"]].max(axis=1)
        fmin = old["PART"][old["F"]].min(axis=1)
        if not np.array_equal(fpart, fmin):
            raise SystemExit("sleeve: a triangle of the rough hand lies in two parts")
        budget = int((fpart == 1).sum())
        if mesh_name.endswith("_shadow_mesh"):
            # the shadow hand carries no picture: its cuff is taken down with no sheet's place held, so the UV's seams
            # do not stop it, and it gives back the triangles the drawn cuff kept over its budget
            budget = max(200, budget - over)
            w = weld(m, uv=False, nrm=False)
            Fs = I.simplify(w["P"], np.zeros_like(w["UV"]), w["F"], budget) if len(w["F"]) > budget else w["F"]
        else:
            w = weld(m)
            Fs = I.simplify(w["P"], w["UV"], w["F"], budget) if len(w["F"]) > budget else w["F"]
            over = max(0, len(Fs) - budget)
        Fs, Ps, Ns, UVs = I.compact(Fs, w["P"], w["N"], w["UV"])
        cuff_uv = old["UV"][old["PART"] == 1]
        lo, hi = cuff_uv.min(axis=0), cuff_uv.max(axis=0)
        gone = (1, 3) if drop_button else (1,)
        keep = ~np.isin(old["PART"], gone)
        re = np.cumsum(keep) - 1
        oj, ow = top4(dense(old["J"], old["W"], 25))
        row = np.flatnonzero(old["PART"] == 1)[0]
        before, after = old["F"][fpart < 1], old["F"][(fpart > 1) & ~np.isin(fpart, gone)]
        nk = int(keep.sum())
        allP = np.vstack([old["P"][keep], Ps]); allN = np.vstack([old["N"][keep], Ns])
        allUV = np.vstack([old["UV"][keep], lo + np.clip(UVs, 0, 1) * (hi - lo)])
        allJ = np.vstack([oj[keep], np.tile(oj[row], (len(Ps), 1))]); allW = np.vstack([ow[keep], np.tile(ow[row], (len(Ps), 1))])
        part = np.r_[old["PART"][keep], np.ones(len(Ps))]
        allF = np.vstack([re[before], Fs + nk, re[after]])       # the parts in the order the built file has them
        mesh = next(x for x in j["meshes"] if x["name"] == mesh_name)
        put_prim(j, arrays, mesh, allP, allN, allUV, allJ, allW, allF, mesh["primitives"][0]["material"], part) if False else put_prim(j, arrays, mesh, allP, allN, allUV, allF, allJ, allW, mesh["primitives"][0]["material"], part)
        rep[mesh_name] = {"cuffTriangles": int(len(Fs)), "builtCuffTriangles": budget, "triangles": int(len(allF)), "points": int(len(allP))}
    rep["cuffPlaceUv"] = [lo.round(4).tolist(), hi.round(4).tolist()]
    if way == "colour":
        mat = next(x for x in j["materials"] if x["name"] == "hand_rough")
        pbr = mat["pbrMetallicRoughness"]
        if shared:
            for im in j["images"]:
                if im.get("name") in shared["pictures"]:
                    blobs[im["_blob"]], im["mimeType"] = shared["pictures"][im["name"]]
            rep["sheet"] = {"sharedWith": shared["side"]}
        else:
            for what, info, built_name in (("colour", pbr["baseColorTexture"], "denim_color"), ("normal", mat["normalTexture"], "denim_normal"), ("roughness", pbr["metallicRoughnessTexture"], "denim_rough")):
                im = j["images"][j["textures"][info["index"]]["source"]]
                pil = Image.open(io.BytesIO(blobs[im["_blob"]])).convert("RGB")
                src = Image.open(io.BytesIO(sheets[built_name])).convert("RGB")
                box, px = I.resample(src, None, lo, hi, pil.size)
                arr = np.asarray(pil, dtype=np.float64).copy()
                if what == "roughness":
                    px[..., 0] = arr[box[1]:box[3], box[0]:box[2], 0]
                arr[box[1]:box[3], box[0]:box[2]] = px
                buf = io.BytesIO()
                Image.fromarray(np.clip(np.round(arr), 0, 255).astype(np.uint8)).save(buf, format="PNG", optimize=True)
                blobs[im["_blob"]], im["mimeType"] = buf.getvalue(), "image/png"
                rep.setdefault("sheet", {})[what] = {"bytes": len(buf.getvalue()), "boxPx": list(box)}
            rep["_shared"] = {"side": side, "pictures": {im["name"]: (blobs[im["_blob"]], im["mimeType"]) for im in j["images"] if im.get("name") in I.SHEETS}}
    else:
        rep["sheet"] = "every picture's bytes are the file's that was carried on from"
    rep["bytes"] = finish(j, arrays, blobs, out_path)
    return rep


# ---------------------------------------------------------------- measures
def inside_of(m, rng, n=200000):
    """The sleeve's inner side as a grid: the least distance from the middle line by the angle (72) and the height (2 mm)."""
    s = sample(m["P"], m["F"], n, rng)
    ka = np.floor((angle(s) + np.pi) / (2 * np.pi) * 72).astype(int) % 72
    kz = np.floor(s[:, 2] / 0.002).astype(int)
    z0, z1 = kz.min(), kz.max()
    grid = np.full((72, z1 - z0 + 1), np.inf)
    np.minimum.at(grid, (ka, kz - z0), np.hypot(s[:, 0], s[:, 1]))
    return grid, z0


def through(grid, z0, pts):
    """Points of another part that stand outside the sleeve's inner side, at rest: how many, and the deepest."""
    ka = np.floor((angle(pts) + np.pi) / (2 * np.pi) * 72).astype(int) % 72
    kz = np.floor(pts[:, 2] / 0.002).astype(int) - z0
    ok = (kz >= 0) & (kz < grid.shape[1])
    r = np.hypot(pts[:, 0], pts[:, 1])
    lim = np.full(len(pts), np.inf)
    lim[ok] = grid[ka[ok], kz[ok]]
    d = r - lim
    d = d[np.isfinite(d)]
    return {"under": int(len(d)), "through": int((d > 0).sum()), "deepestMm": mm(d.max()) if len(d) and d.max() > 0 else 0.0}


def lip_by_angle(m):
    """The lip as the page reads it (clay-pose.ts, cuffLip): the least height of the cloth in 24 places round the arm."""
    k = np.round(angle(m["P"]) / (2 * np.pi) * 24 + 24).astype(int) % 24
    least = np.full(24, np.inf)
    np.minimum.at(least, k, m["P"][:, 2])
    return least


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="src", required=True)
    ap.add_argument("--way", required=True, choices=["colour", "denim"])
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--hands", default="public/models/hands")
    ap.add_argument("--flip", default="0")
    ap.add_argument("--roll-deg", type=float, default=0.0)
    ap.add_argument("--cloth-mm", type=float, default=2.5)
    ap.add_argument("--lip-mm", type=float, default=30.0)
    ap.add_argument("--cut-mm", type=float, default=3.0)
    ap.add_argument("--button", default=None, choices=["keep", "drop"])
    ap.add_argument("--report", default=None)
    a = ap.parse_args()
    os.makedirs(a.out_dir, exist_ok=True)
    rng = np.random.default_rng(20261205)
    drop_button = (a.button or ("drop" if a.way == "colour" else "keep")) == "drop"
    rep = {"in": a.src, "way": a.way, "hands": a.hands, "clothMm": a.cloth_mm, "lipMm": a.lip_mm, "button": "dropped" if drop_button else "kept", "bars": []}

    def bar(name, ok, value):
        rep["bars"].append({"bar": name, "pass": bool(ok), "value": value})
        say(("PASS " if ok else "MISS ") + name + ": " + str(value))

    src_g, mesh, read = I.read_unrigged(a.src)
    mesh, shells = I.drop_shells(mesh, 0.002)
    mats, counts = np.unique(mesh["M"], return_counts=True)
    src_mat = int(mats[np.argmax(counts)])
    rep["read"] = {**read, **shells, "points": int(len(mesh["P"])), "triangles": int(len(mesh["F"])), "materials": int(len(mats))}
    say(f"read {a.src}: {len(mesh['P'])} points, {len(mesh['F'])} triangles, {shells['shells']} shells ({shells['kept']} kept), {len(mats)} materials")
    tl = Glb(os.path.join(a.hands, "left-hand.film.glb"))
    built = mesh_of(tl, "left_denim_cuff_mesh")
    built = {k: built[k] for k in ("P", "N", "UV", "F")}

    # 1. onto the built cuff
    (sc, r, t), rep["fit"] = fit_cuff(mesh["P"], mesh["F"], built, rng, a.flip == "1", a.roll_deg)
    say(f"fit: scale {sc:.5f}, the built cuff taken to {rep['fit']['builtCuffTakenToMm']} mm, {rep['fit']['leftMm']} mm left; the turn round the arm {rep['fit']['turnRoundTheArm']}")
    piece = {"P": sc * mesh["P"] @ r.T + t, "N": mesh["N"] @ r.T, "UV": mesh["UV"].copy(), "F": mesh["F"]}
    if np.linalg.det(r) < 0:
        raise SystemExit("sleeve: the fit mirrors the file; that is not taken")
    z0, z1 = float(piece["P"][:, 2].min()), float(piece["P"][:, 2].max())
    mid_of = lambda m, on: tuple(m["P"][on, :2].mean(axis=0))

    # 2. both ends cut open: 3 mm in from each end, and farther in by 1 mm steps until the cut is one outline round the arm
    def open_end(m, near):
        for more in range(0, 16):
            c = (z0 + (a.cut_mm + more) / 1000) if near else (z1 - (a.cut_mm + more) / 1000)
            out, on = clip(m, (m["P"][:, 2] - c) if near else (c - m["P"][:, 2]))
            shape = star(out["P"], out["F"], on, mid_of(out, on))
            r_ = np.hypot(*(out["P"][on, :2] - np.array(mid_of(out, on))).T)
            if abs(shape["turns"] - 1.0) < 0.02 and shape["backward"] == 0 and r_.min() > 0.6 * np.median(r_):
                return out, c, shape, more
        raise SystemExit(f"sleeve: no plane within 18 mm of the {'near' if near else 'far'} end cuts the file to one outline round the arm ({shape})")
    piece, z_near, shape_near, more_near = open_end(piece, True)
    piece, z_far, shape_far, more_far = open_end(piece, False)
    # the rim goes where the built rim is: the built cloth's least height
    shift = float(built["P"][:, 2].min()) - z_near
    piece["P"][:, 2] += shift
    z_near, z_far = z_near + shift, z_far + shift
    rep["cuts"] = {"lengthOfTheFileMm": mm(z1 - z0), "nearMmIn": a.cut_mm + more_near, "farMmIn": a.cut_mm + more_far, "rimAtMm": mm(z_near), "farRimAtMm": mm(z_far), "movedAlongTheArmMm": mm(shift), "near": shape_near, "far": shape_far}
    say(f"cut open: the rim at {mm(z_near)} mm, the far rim at {mm(z_far)} mm (the file {mm(z1 - z0)} mm long); outlines {shape_near} and {shape_far}")
    bar(f"the far rim is {int(LEAST_FAR_M * 1000)} mm or more up the arm (the built tube is whole from there)", z_far >= LEAST_FAR_M, mm(z_far))
    if z_far < LEAST_FAR_M:
        raise SystemExit("sleeve: the file is too short for the built tube to go on from its far rim")
    on_far = np.abs(piece["P"][:, 2] - z_far) < 1e-7
    mid = mid_of(piece, on_far)

    # 3. the UVs of each way
    sheets, v_of = None, None
    if a.way == "denim":
        piece, rep["denimUvs"] = denim_uvs(piece, built, (0.0, 0.0))
        on_far = np.abs(piece["P"][:, 2] - z_far) < 1e-7
        say(f"denim laid over: {rep['denimUvs']}")
    else:
        sheets, v_of, rep["oneSheet"] = one_sheet(tl, src_g, src_mat)
        uv = piece["UV"]
        outside = int(((uv < 0) | (uv > 1)).any(axis=1).sum())
        rep["oneSheet"]["fileUvOutside01"] = outside
        if outside:
            raise SystemExit(f"sleeve: {outside} of the file's UVs lie outside 0..1; a repeating picture cannot share a sheet")
        piece["UV"] = np.c_[uv[:, 0], v_of["fileV"][0] + uv[:, 1] * (v_of["fileV"][1] - v_of["fileV"][0])]
        say(f"one sheet: {rep['oneSheet']}")

    # 4. the lip
    inner, strip, rep["lip"] = turned_in_lip(piece, z_near, a.lip_mm / 1000, a.cloth_mm / 1000)
    say(f"lip: {rep['lip']}")

    # 5. each side: the built tube from the far rim, the files
    shared = None
    for side in ("left", "right"):
        tf, tr_ = os.path.join(a.hands, f"{side}-hand.film.glb"), os.path.join(a.hands, f"{side}-hand.rough.glb")
        gs = Glb(tf)
        cuff = mesh_of(gs, f"{side}_denim_cuff_mesh")
        cuff = {k: cuff[k] for k in ("P", "N", "UV", "F")}
        flip = np.array([1.0 if side == "left" else -1.0, 1, 1])
        mine = join(piece, inner, strip)
        mine = {"P": mine["P"] * flip, "N": mine["N"] * flip, "UV": mine["UV"], "F": mine["F"] if side == "left" else mine["F"][:, ::-1]}
        far = np.zeros(len(mine["P"]), dtype=bool)
        far[: len(piece["P"])] = on_far
        smid = (mid[0] * flip[0], mid[1])
        if v_of:
            cuff["UV"] = np.c_[cuff["UV"][:, 0], v_of["builtV"][0] + cuff["UV"][:, 1] * (v_of["builtV"][1] - v_of["builtV"][0])]
        tube, zipm, trep = built_tube(cuff, z_far, mine, far, smid)
        whole = join(mine, zipm, tube)
        out_f, out_r = os.path.join(a.out_dir, f"{side}-hand.film.glb"), os.path.join(a.out_dir, f"{side}-hand.rough.glb")
        # the film file is held at 10 MB: a dense sleeve is taken down (its sheet's place held) until the file fits,
        # never under the built sleeve's count; if the pictures of way colour are what is over, the colour sheet is
        # written as a JPEG at quality 92 and the sleeve is tried again from the whole
        floor = len(cuff["F"])

        def hold():
            frep = write_film(tf, side, out_f, whole, sheets, drop_button)
            film_m, held, per = whole, [], 37.0   # bytes a triangle, measured on the stand-in; then the slope of the last two
            while frep["bytes"] > FILM_BYTES and len(held) < 6 and len(film_m["F"]) > floor:
                ask = max(floor, int(len(film_m["F"]) - (frep["bytes"] - FILM_BYTES * 0.99) / per))
                w = weld(whole)
                Fs = I.simplify(w["P"], w["UV"], w["F"], ask)
                Fs, Ps, Ns, UVs = I.compact(Fs, w["P"], w["N"], w["UV"])
                was_n, was_b = len(film_m["F"]), frep["bytes"]
                film_m = {"P": Ps, "N": Ns, "UV": UVs, "F": Fs}
                frep = write_film(tf, side, out_f, film_m, sheets, drop_button)
                if was_n > len(Fs) and was_b > frep["bytes"]:
                    per = (was_b - frep["bytes"]) / (was_n - len(Fs))
                held.append({"asked": ask, "triangles": int(len(Fs)), "bytes": frep["bytes"]})
            return film_m, frep, held
        film_m, frep, held = hold()
        if frep["bytes"] > FILM_BYTES and sheets and "colourSheetAsJpeg" not in rep:
            from PIL import Image
            name = rep["oneSheet"]["colour"]["picture"]
            buf = io.BytesIO()
            Image.open(io.BytesIO(sheets[name])).convert("RGB").save(buf, format="JPEG", quality=92, subsampling=0)
            rep["colourSheetAsJpeg"] = {"picture": name, "pngBytes": len(sheets[name]), "jpegBytes": len(buf.getvalue()), "quality": 92, "because": f"{side} film file {frep['bytes']} bytes with the sleeve at {len(film_m['F'])} triangles"}
            say(f"the colour sheet as a JPEG: {rep['colourSheetAsJpeg']}")
            sheets[name] = buf.getvalue()
            film_m, frep, held = hold()
        frep["heldAt10MB"] = held
        rrep = write_rough(tr_, side, out_r, whole, a.way, sheets, v_of, drop_button, shared)
        shared = rrep.pop("_shared", shared)
        cost = {"film": I.cost_of(out_f), "rough": I.cost_of(out_r), "builtFilm": I.cost_of(tf), "builtRough": I.cost_of(tr_)}
        # what stands through the cloth at rest, read the same way on the built sleeve and on this one
        hand = Glb(out_f)
        others = {}
        for nm in (f"{side}_hand_clay_mesh", f"{side}_watch_strap_mesh", f"{side}_watch_case_mesh"):
            try:
                others[nm] = mesh_of(hand, nm)["P"]
            except StopIteration:
                pass
        gb, zb = inside_of(cuff, rng)
        gn, zn = inside_of(film_m, rng)
        thr = {nm.split("_", 1)[1]: {"builtSleeve": through(gb, zb, p), "thisSleeve": through(gn, zn, p)} for nm, p in others.items()}
        lip = lip_by_angle(film_m)
        lipb = lip_by_angle(cuff)
        rep[side] = {"sleeveTriangles": int(len(film_m["F"])), "sleeveTrianglesBeforeTheHold": int(len(whole["F"])), "builtSleeveTriangles": int(len(cuff["F"])), "ofTheFile": int(len(piece["F"])), **trep, "film": frep, "rough": rrep, "cost": cost,
                     "standsThroughTheClothAtRest": thr, "lipMm": {"least": mm(lip.min()), "most": mm(lip.max())}, "builtLipMm": {"least": mm(lipb.min()), "most": mm(lipb.max())}}
        say(f"{side}: sleeve {len(film_m['F'])} triangles on film ({len(whole['F'])} before the 10 MB hold; built {len(cuff['F'])}); film {cost['film']} (built {cost['builtFilm']}); rough {cost['rough']} (built {cost['builtRough']})")
        say(f"{side}: through the cloth at rest {thr}; lip {rep[side]['lipMm']} (built {rep[side]['builtLipMm']}); tube {trep}")
        bar(f"{side} film: no more draws than the file carried on from", cost["film"]["draws"] <= cost["builtFilm"]["draws"], [cost["film"]["draws"], cost["builtFilm"]["draws"]])
        bar(f"{side} rough: no more draws", cost["rough"]["draws"] <= cost["builtRough"]["draws"], [cost["rough"]["draws"], cost["builtRough"]["draws"]])
        bar(f"{side} rough: no more triangles", cost["rough"]["triangles"] <= cost["builtRough"]["triangles"], [cost["rough"]["triangles"], cost["builtRough"]["triangles"]])
        bar(f"{side} film file {FILM_BYTES} bytes or under", frep["bytes"] <= FILM_BYTES, frep["bytes"])
        bar(f"{side}: the built tube's cut is one outline round the arm", abs(trep["builtOutline"]["turns"] - 1.0) < 0.02, trep["builtOutline"])
    if a.way == "denim":
        same = all(Glb(os.path.join(a.out_dir, f"{s}-hand.{t}.glb")).view(im["bufferView"]) == Glb(os.path.join(a.hands, f"{s}-hand.{t}.glb")).view(im2["bufferView"])
                   for s in ("left", "right") for t in ("film", "rough")
                   for im, im2 in zip(Glb(os.path.join(a.out_dir, f"{s}-hand.{t}.glb")).json["images"], Glb(os.path.join(a.hands, f"{s}-hand.{t}.glb")).json["images"]))
        bar("way denim: every picture's bytes are as they were", same, same)
    else:
        l, r_ = Glb(os.path.join(a.out_dir, "left-hand.rough.glb")), Glb(os.path.join(a.out_dir, "right-hand.rough.glb"))
        by = lambda g: {im["name"]: g.view(im["bufferView"]) for im in g.json["images"]}
        bl, br = by(l), by(r_)
        same = [n for n in br if n in bl and bl[n] == br[n]]
        bar(f"one set of sheets: each of the right rough file's {len(br)} pictures is the left's bytes", len(same) == len(br), len(same))
    rep["pass"] = all(b["pass"] for b in rep["bars"])
    if a.report:
        with open(a.report, "w") as f:
            json.dump(rep, f, indent=1)
    say("ALL BARS PASS" if rep["pass"] else "A BAR IS MISSED: " + "; ".join(b["bar"] for b in rep["bars"] if not b["pass"]))
    sys.exit(0 if rep["pass"] else 2)


if __name__ == "__main__":
    main()

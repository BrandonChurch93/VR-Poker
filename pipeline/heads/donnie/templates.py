"""Read a starting head ("template") from its own files into one common form.

Plain numpy, no Blender, no template code is run: only the template's data
files are read (ICT-FaceKit .obj; MakeHuman/MPFB2 base.obj and .target).

load(template_id, tools_dir, config_shapes, look) returns a dict:
  verts   (N,3) float64, Blender frame of look.json, metres, eyes 64 mm apart
  polys   list of tuples of vertex indices (into verts)
  uvs     list of tuples of (u,v) per polygon corner, or None
  part    (N,) array of part names: skin, mouth_interior, gums, tongue,
          teeth_upper, teeth_lower, eye_L, eye_R
  shapes  {name in faces.shapes: (N,3) delta}, exact zeros where unmoved
  missing names in faces.shapes the template does not carry
  notes   plain words about what was read
"""
import gzip
import json
import os
import re

import numpy as np


def _obj(path, want_faces=True):
    v, vt, polys, puv, groups = [], [], [], [], []
    g = None
    op = gzip.open if path.endswith(".gz") else open
    with op(path, "rt") as f:
        for line in f:
            if line.startswith("v "):
                v.append(line[2:])
            elif not want_faces:
                continue
            elif line.startswith("vt "):
                vt.append(line[3:])
            elif line.startswith("g "):
                g = line[2:].strip()
            elif line.startswith("f "):
                c = [p.split("/") for p in line[2:].split()]
                polys.append(tuple(int(p[0]) - 1 for p in c))
                puv.append(tuple(int(p[1]) - 1 if len(p) > 1 and p[1] else -1 for p in c))
                groups.append(g)
    V = np.array(" ".join(v).split(), dtype=np.float64).reshape(-1, 3)
    VT = np.array(" ".join(vt).split(), dtype=np.float64).reshape(len(vt), -1)[:, :2] if vt else None
    return V, VT, polys, puv, groups


def _to_blender(a):
    """obj frame (x left, y up, z front) to Blender (x left, -y front, z up)."""
    return np.stack([a[:, 0], -a[:, 2], a[:, 1]], axis=1)


def _ranges(rs):
    return np.concatenate([np.arange(a, b + 1) for a, b in rs])


def _components(n, polys, idx):
    """connected components among the vertices idx; returns label per idx."""
    parent = {int(i): int(i) for i in idx}

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a
    for p in polys:
        if p[0] in parent:
            r = find(p[0])
            for q in p[1:]:
                if q in parent:
                    parent[find(q)] = r
    return np.array([find(int(i)) for i in idx])


def _finish(V, polys, puv, VT, part, shapes, eye_L, eye_R, look, keep):
    """cut to the kept vertices, move to the common frame, zero the float dust."""
    cl, cr = V[eye_L].mean(0), V[eye_R].mean(0)
    if cl[0] < cr[0]:
        raise SystemExit("template: the eye named left is not on +X; check the frame")
    s = look["eyeDistanceM"] / np.linalg.norm(cl - cr)
    o = (cl + cr) / 2
    low = (V[:, 2] - o[2]) * s < -look["neckCutBelowEyesM"]
    keep = np.array([i for i in keep if not (part[i] == "skin" and low[i])])
    remap = -np.ones(len(V), dtype=np.int64)
    remap[keep] = np.arange(len(keep))
    P, U = [], []
    for p, u in zip(polys, puv):
        if all(remap[i] >= 0 for i in p):
            P.append(tuple(int(remap[i]) for i in p))
            U.append(tuple((float(VT[j][0]), float(VT[j][1])) if j >= 0 else (0.0, 0.0) for j in u) if VT is not None else None)
    floor = look["deltaFloorM"]
    out = {}
    for k, d in shapes.items():
        d = d[keep] * s
        d[np.linalg.norm(d, axis=1) < floor] = 0.0
        out[k] = d
    return dict(verts=(V[keep] - o) * s, polys=P, uvs=U if VT is not None else None,
                part=np.array(part, dtype=object)[keep], shapes=out, scale=s)


def load_ict(root, names, look):
    t = look["templates"]["ict_facekit"]
    base = os.path.join(root, t["folder"])
    V, VT, polys, puv, _ = _obj(os.path.join(base, t["neutral"]))
    V = _to_blender(V)
    n = len(V)
    part = np.array(["drop"] * n, dtype=object)
    for k, rs in t["ranges"].items():
        if k in ("note", "dropped"):
            continue
        part[_ranges(rs)] = k
    cache = os.path.join(root, "cache_ict_shapes.npz")
    files = sorted(f[:-4] for f in os.listdir(os.path.join(base, t["shapeFolder"]))
                   if f.endswith(".obj") and not f.startswith(("identity", "generic")))
    if os.path.exists(cache):
        z = np.load(cache)
        raw = {k: z[k] for k in z.files}
    else:
        raw = {}
        for f in files:
            W = _to_blender(_obj(os.path.join(base, t["shapeFolder"], f + ".obj"), False)[0])
            raw[f] = (W - V).astype(np.float32)
        np.savez_compressed(cache, **raw)
    shapes, missing, used = {}, [], set()
    for name in names:
        cand = name
        for side, suf in t["sides"].items():
            if name.endswith(side):
                cand = name[: -len(side)] + suf
        if cand not in raw and name in raw:
            cand = name
        if cand in raw:
            shapes[name] = raw[cand].astype(np.float64); used.add(cand)
        elif name in t["sumOfSides"]:
            shapes[name] = sum(raw[name + suf].astype(np.float64) for suf in t["sides"].values())
            used.update(name + suf for suf in t["sides"].values())
        else:
            missing.append(name)
    # gums and tongue come as one range: split by connected pieces. The pieces
    # that jawOpen moves belong to the lower jaw; of those, the tongue is the
    # piece nearest the middle of the mouth.
    gi = np.where(part == "gums_tongue")[0]
    lab = _components(n, polys, gi)
    jo = np.linalg.norm(shapes["jawOpen"], axis=1)
    pieces = []
    for l in np.unique(lab):
        ii = gi[lab == l]
        pieces.append((l, ii, float(jo[ii].mean()), V[ii].mean(0), V[ii].min(0), V[ii].max(0)))
    info = [dict(points=len(p[1]), jawMove=round(p[2], 4), centre=[round(float(x), 2) for x in p[3]],
                 size=[round(float(x), 2) for x in (p[5] - p[4])]) for p in pieces]
    moving = [p for p in pieces if p[2] > 0.25 * max(q[2] for q in pieces)]
    # the tongue is the widest-in-depth single lump that is not a horseshoe: the
    # moving piece with the fewest points far from the middle line
    tongue = min(moving, key=lambda p: (np.abs(V[p[1]][:, 0]) > 0.6 * np.abs(V[gi][:, 0]).max()).mean()) if moving else None
    for l, ii, mv, c, lo, hi in pieces:
        part[ii] = "gums"
    if tongue is not None and len(moving) > 1:
        part[tongue[1]] = "tongue"
    keep = np.where(part != "drop")[0]
    eL, eR = np.where(part == "eye_L")[0], np.where(part == "eye_R")[0]
    out = _finish(V, polys, puv, VT, part, shapes, eL, eR, look, keep)
    out["missing"] = missing
    out["notes"] = dict(points_in_template=n, shape_files=len(files), shape_files_used=len(used),
                        shape_files_unused=sorted(set(files) - used), gum_tongue_pieces=info,
                        dropped="lacrimal fluid, eye blend, eye occlusion and eyelashes (ranges 'dropped'): not clay parts")
    return out


def _target(path, n):
    d = np.zeros((n, 3))
    with open(path) as f:
        for line in f:
            if line[:1] in "#\n" or not line.strip():
                continue
            a = line.split()
            d[int(a[0])] = (float(a[1]), float(a[2]), float(a[3]))
    return d


def load_mpfb(root, names, look):
    t = look["templates"]["mpfb2"]
    base = os.path.join(root, t["folder"])
    V, VT, polys, puv, groups = _obj(os.path.join(base, t["neutral"]))
    n = len(V)
    vg = json.load(open(os.path.join(base, t["groupsFile"])))
    part = np.array(["drop"] * n, dtype=object)
    for k, g in t["groups"].items():
        part[_ranges(vg[g])] = "skin" if k == "body" else k
    shapes, missing = {}, []
    for name in names:
        hit = None
        for pk in t["packs"].values():
            p = os.path.join(root, pk["folder"], name + ".target")
            if os.path.exists(p):
                hit = p
        if hit:
            shapes[name] = _to_blender(_target(hit, n))
        else:
            missing.append(name)
    V = _to_blender(V)
    eL, eR = np.where(part == "eye_L")[0], np.where(part == "eye_R")[0]
    s = look["eyeDistanceM"] / np.linalg.norm(V[eL].mean(0) - V[eR].mean(0))
    zc = (V[eL].mean(0)[2] + V[eR].mean(0)[2]) / 2 - 1.2 * look["neckCutBelowEyesM"] / s
    # the head is the piece of the body above the cut that holds the face; arms
    # raised above the cut would be other pieces, so keep the piece with the eyes
    above = np.where((part == "skin") & (V[:, 2] > zc))[0]
    okp = [p for p, g in zip(polys, groups) if all(V[i, 2] > zc and part[i] == "skin" for i in p)]
    lab = _components(n, okp, above)
    eye_mid = (V[eL].mean(0) + V[eR].mean(0)) / 2
    near = above[np.argmin(np.linalg.norm(V[above] - eye_mid, axis=1))]
    head = above[lab == lab[np.where(above == near)[0][0]]]
    drop = np.setdiff1d(np.where(part == "skin")[0], head)
    part[drop] = "drop"
    keep = np.where(part != "drop")[0]
    polys2 = [p for p, g in zip(polys, groups)]
    out = _finish(V, polys2, puv, VT, part, shapes, eL, eR, look, keep)
    out["missing"] = missing
    out["notes"] = dict(points_in_template=n, head_points_kept=int(len(keep)),
                        dropped="everything below the neck cut, eyelashes, hair, skirt, tights and joint helpers")
    return out


def load(template_id, root, names, look):
    return {"ict_facekit": load_ict, "mpfb2": load_mpfb}[template_id](root, names, look)


def shape_names(config, man):
    s = config["faces"]["shapes"]
    return list(s["arkit"]) + list(s["visemes"]) + list(s["extras"][man])


if __name__ == "__main__":
    import sys
    cfg = json.load(open(sys.argv[1]))
    look = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "look.json")))
    for tid in sys.argv[3:]:
        T = load(tid, sys.argv[2], shape_names(cfg, "Sal"), look)
        V = T["verts"]
        print(tid, "points", len(V), "polys", len(T["polys"]), "shapes", len(T["shapes"]), "missing", T["missing"])
        for p in sorted(set(T["part"])):
            ii = np.where(T["part"] == p)[0]
            print(f"  {p:15s} {len(ii):6d}  min {np.round(V[ii].min(0),3)} max {np.round(V[ii].max(0),3)}")
        print("  notes", json.dumps(T["notes"])[:900])
        for nm in ("jawOpen", "eyeBlinkLeft", "eyeLookOutLeft", "tongueOut", "viseme_PP", "mouthSmileLeft"):
            if nm in T["shapes"]:
                d = np.linalg.norm(T["shapes"][nm], axis=1)
                mv = d > 0
                print(f"  {nm:15s} moved {int(mv.sum()):6d} max {d.max()*1000:.1f} mm parts", {p: int((mv & (T['part'] == p)).sum()) for p in sorted(set(T['part']))})

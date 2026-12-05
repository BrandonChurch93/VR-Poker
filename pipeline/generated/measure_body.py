#!/usr/bin/env python3
"""What a body file does in every performance: pass-through per category and cloth stretch per bone. No picture is read.

  python3 pipeline/generated/measure_body.py <body.glb> <head.glb> <man> <seat z of the table's middle in the body's frame> <out.json>

Every performance of the file is played step by step (its own key times, STEP as the file says) with linear blend
skinning, as the game's page does. "Cloth" is every skinned mesh but <man>_body and <man>_ring; "skin" is <man>_body.
Points are sorted by the bone that holds them most. Depth of a point inside another part: the point's nearest point
of that part (within 6 cm) is found and the depth is measured against that point's outward facing; 0 if outside.

  sleeveInTrunk   cloth points of upper arm / forearm inside the cloth of hips, spine and chest
  sleeveInThigh   the same inside the cloth of the thighs
  handInTrunk     skin points of a hand and its fingers inside the trunk cloth
  handInHand      skin points of one hand inside the other
  handInHead      skin points of a hand inside the head mesh (the head file's morph mesh at rest, on the mount)
  throughTable    any point inside the table's top: a disc of radius 0.6 m, 0.662 to 0.752 m high (Sal's stand-in disc
                  of pipeline/blender/sal/build_body.py on agent/blender-sal), its middle <seat z> in front of the man
  stretch         cloth edges: length in the pose over length at rest, the 99.5th percentile per bone, worst step
"""
import sys, os, json
import numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb
MEN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "men.json")))

def vnormals(v, f):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for c in range(3): np.add.at(n, f[:, c], fn)
    l = np.linalg.norm(n, axis=1, keepdims=True); l[l == 0] = 1
    return n / l

def depth(P, tree, Q, N, reach=0.06):
    if len(P) == 0 or len(Q) == 0: return np.zeros(len(P))
    d, i = tree.query(P); s = -np.einsum("ij,ij->i", P - Q[i], N[i])
    return np.where((s > 0) & (d < reach), s, 0.0)

def measure(body_path, head_path, man, table_z, out_path, every=1):
    g = Glb(body_path); names, par, W0, ibm = g.skeleton(); joints = g.j["skins"][0]["joints"]; nb = len(names)
    nodes = g.j["nodes"]; parent = g.parents() if callable(getattr(g, "parents", None)) else {}
    def local(i, rot=None):
        n = nodes[i]; M = np.eye(4)
        if "matrix" in n: return np.array(n["matrix"], float).reshape(4, 4).T
        q = rot if rot is not None else n.get("rotation", [0, 0, 0, 1])
        M[:3, :3] = Rotation.from_quat(q).as_matrix() * np.array(n.get("scale", [1, 1, 1]))
        M[:3, 3] = n.get("translation", [0, 0, 0]); return M
    order = []
    def walk(i):
        order.append(i)
        for c in nodes[i].get("children", []): walk(c)
    for r in g.j["scenes"][0]["nodes"]: walk(r)
    pmap = {c: i for i in order for c in nodes[i].get("children", [])}
    rest_local = {i: local(i) for i in order}
    def worlds(rots):
        Wd = {}
        for i in order:
            L = local(i, rots[i]) if i in rots else rest_local[i]
            Wd[i] = Wd[pmap[i]] @ L if i in pmap else L
        return Wd
    # meshes
    cloth = dict(v=[], f=[], j=[], w=[], gen=[]); skin = dict(v=[], f=[], j=[], w=[], gen=[]); tris = {}
    for i, n in g.mesh_nodes():
        p, _, f, jn, wt, _ = g.mesh_arrays(i); tris[n["name"]] = int(len(f))
        if "skin" not in n: continue                                         # a stand-in head hung on a bone is not cloth
        if n["name"] in MEN[man]["keep"] and n["name"] != MEN[man]["skin"]: continue
        d = skin if n["name"] == MEN[man]["skin"] else cloth
        d["f"].append(f + sum(len(x) for x in d["v"])); d["v"].append(p); d["j"].append(jn); d["w"].append(wt / wt.sum(1, keepdims=True)); d["gen"].append(np.full(len(p), n["name"] in (f"{man}_gen_suit", f"{man}_gen_cloth")))        # _gen_cloth: a rough tier's joined mesh, the hand-built shirt, tie and ring in it counted with the generated cloth
    for d in (cloth, skin):
        for k in d: d[k] = np.concatenate(d[k])
        dense = np.zeros((len(d["v"]), nb)); np.add.at(dense, (np.repeat(np.arange(len(d["v"])), 4), d["j"].ravel()), d["w"].ravel())
        d["dom"] = np.array(names)[dense.argmax(1)]
    grp = lambda d, keys: np.isin(d["dom"], keys)
    fing = lambda s: [n for n in names if n.endswith(s) and n.split("_")[0] in ("hand", "thumb", "index", "middle", "ring", "little", "pinky")]
    trunk = grp(cloth, ["root", "hips", "spine_1", "spine_2", "chest"]); thigh = grp(cloth, ["thigh_L", "thigh_R"])
    sleeves = {f"{b}_{s}": grp(cloth, [f"{b}_{s}"]) for b in ("upper_arm", "forearm") for s in "LR"}
    hands = {s: grp(skin, fing("_" + s)) for s in "LR"}
    e = np.unique(np.sort(np.concatenate([cloth["f"][:, [0, 1]], cloth["f"][:, [1, 2]], cloth["f"][:, [2, 0]]]), 1), axis=0)
    e_rest = np.linalg.norm(cloth["v"][e[:, 0]] - cloth["v"][e[:, 1]], axis=1); e_ok = e_rest > 1e-5
    e_dom = cloth["dom"][e[:, 0]]; e_gen = cloth["gen"][e[:, 0]]; has_gen = bool(cloth["gen"].any()) and not bool(cloth["gen"].all())        # generated cloth beside hand-built cloth in one file
    # head (rest shape) in the mount's frame
    has_head = head_path != "-"                                              # "-": no head file of ours for this man yet
    if has_head:
        h = Glb(head_path); hi = next(i for i, n in h.mesh_nodes() if n["name"] == "head"); hp, _, hf, _, _, _ = h.mesh_arrays(hi)
        hn = vnormals(hp, hf); htree = cKDTree(hp); mount = g.node_index(f"{man}_head_mount")
    def skinned(d, Wd):
        M = np.stack([Wd[j] @ ibm[k] for k, j in enumerate(joints)])
        out = np.zeros_like(d["v"]); vh = np.concatenate([d["v"], np.ones((len(d["v"]), 1))], 1)
        for c in range(4): out += d["w"][:, c:c + 1] * np.einsum("nij,nj->ni", M[d["j"][:, c]], vh)[:, :3]
        return out
    cats = {}
    def note(cat, dep, dom, perf, step):
        m = float(dep.max()) if len(dep) else 0.0
        c = cats.setdefault(cat, dict(worstM=0.0, points=0, performance="", step=None, bone="", performancesOver5mm=set()))
        if m > 0.005: c["performancesOver5mm"].add(perf)
        if m > c["worstM"]: c.update(worstM=round(m, 4), points=int((dep > 0.001).sum()), performance=perf, step=step, bone=str(dom[dep.argmax()]))
    stretch = {}; stretch_gen = {}
    def one(rots, perf, step):
        Wd = worlds(rots); cv = skinned(cloth, Wd); sv = skinned(skin, Wd); cn = vnormals(cv, cloth["f"]); sn = vnormals(sv, skin["f"])
        Q = cv[trunk]; tt = cKDTree(Q); Nq = cn[trunk]; Qh = cv[thigh]; th = cKDTree(Qh) if thigh.any() else None; Nh = cn[thigh]
        for k, m in sleeves.items():
            note("sleeveInTrunk", depth(cv[m], tt, Q, Nq), cloth["dom"][m], perf, step)
            if th is not None: note("sleeveInThigh", depth(cv[m], th, Qh, Nh), cloth["dom"][m], perf, step)
        for s in "LR":
            hv = sv[hands[s]]; note("handInTrunk", depth(hv, tt, Q, Nq), skin["dom"][hands[s]], perf, step)
            o = "R" if s == "L" else "L"; ov = sv[hands[o]]
            if s == "L" and len(ov) and len(hv): note("handInHand", depth(hv, cKDTree(ov), ov, sn[hands[o]], 0.03), skin["dom"][hands[s]], perf, step)
            if has_head:
                Mi = np.linalg.inv(Wd[mount]); hl = hv @ Mi[:3, :3].T + Mi[:3, 3]
                note("handInHead", depth(hl, htree, hp, hn), skin["dom"][hands[s]], perf, step)
        for nm, d, v in (("cloth", cloth, cv), ("skin", skin, sv)) if table_z is not None else ():
            r = np.hypot(v[:, 0], v[:, 2] - table_z); dep = np.minimum(np.minimum(0.6 - r, 0.752 - v[:, 1]), v[:, 1] - 0.662); dep = np.where(dep > 0, dep, 0.0)
            note("throughTable." + nm, dep, d["dom"], perf, step)
            if nm == "cloth" and has_gen: note("throughTable.generatedCloth", dep[d["gen"]], d["dom"][d["gen"]], perf, step)
        ratio = np.linalg.norm(cv[e[:, 0]] - cv[e[:, 1]], axis=1)[e_ok] / e_rest[e_ok]
        if os.environ.get("MEASURE_DUMP", "").startswith(f"{perf}:{step}:"):        # MEASURE_DUMP=<performance>:<step>:<file.npz> keeps one pose to look at
            np.savez(os.environ["MEASURE_DUMP"].split(":", 2)[2], posed=cv, rest=cloth["v"], f=cloth["f"], e=e[e_ok], ratio=ratio, dom=e_dom[e_ok], w=cloth["w"], j=cloth["j"], names=np.array(names))
        for b in np.unique(e_dom[e_ok]):
            r = ratio[e_dom[e_ok] == b]
            if len(r) < 40: continue
            hi_, lo_ = float(np.percentile(r, 99.5)), float(np.percentile(r, 0.5)); s = stretch.setdefault(str(b), dict(longest=1.0, shortest=1.0))
            if hi_ > s["longest"]: s.update(longest=round(hi_, 3), longestAt=[perf, step])
            if lo_ < s["shortest"]: s.update(shortest=round(lo_, 3), shortestAt=[perf, step])
            if not has_gen: continue
            r = ratio[(e_dom[e_ok] == b) & e_gen[e_ok]]
            if len(r) < 40: continue
            hi_ = float(np.percentile(r, 99.5)); s = stretch_gen.setdefault(str(b), dict(longest=1.0))
            if hi_ > s["longest"]: s.update(longest=round(hi_, 3), longestAt=[perf, step])
    one({}, "(rest pose)", 0)
    rest = {k: dict(worstM=v["worstM"], points=v["points"], bone=v["bone"]) for k, v in cats.items()}
    steps = 0
    for a in g.j.get("animations", []):
        ch = [(c["target"]["node"], g.acc(a["samplers"][c["sampler"]]["input"]).astype(float), g.acc(a["samplers"][c["sampler"]]["output"]).astype(float)) for c in a["channels"] if c["target"]["path"] == "rotation"]
        times = np.unique(np.concatenate([t for _, t, _ in ch]))
        for si, t in enumerate(times):
            if si % every: continue
            rots = {n: q[max(0, np.searchsorted(ts, t, side="right") - 1)] for n, ts, q in ch}
            one(rots, a.get("name", ""), si); steps += 1
    for c in cats.values(): c["performancesOver5mm"] = len(c["performancesOver5mm"] - {"(rest pose)"})
    rec = dict(file=os.path.basename(body_path), bytes=os.path.getsize(body_path), triangles=tris, trianglesTotal=int(sum(tris.values())),
               performances=len(g.j.get("animations", [])), stepsPlayed=steps, tableMiddleInFrontM=table_z,
               atRest=rest, worstOverPerformances=cats, clothStretchPerBone=dict(sorted(stretch.items(), key=lambda kv: -kv[1]["longest"])),
               generatedClothStretchPerBone=dict(sorted(stretch_gen.items(), key=lambda kv: -kv[1]["longest"])) if has_gen else "the file's cloth is all of one kind: see clothStretchPerBone")
    json.dump(rec, open(out_path, "w"), indent=1)
    print("MEASURE", rec["file"], rec["performances"], "performances", steps, "steps")
    for k, v in cats.items(): print(f"  {k:22s} worst {v['worstM']:.4f} m  bone {v['bone']:12s} {v['performance']} step {v['step']}  ({v['performancesOver5mm']} performances over 5 mm; at rest {rest[k]['worstM']:.4f})")
    for k, v in list(rec["clothStretchPerBone"].items())[:6]: print(f"  stretch {k:12s} longest x{v['longest']} at {v.get('longestAt')}  shortest x{v['shortest']}")
    if has_gen:
        for k, v in list(rec["generatedClothStretchPerBone"].items())[:6]: print(f"  generated cloth alone, stretch {k:12s} longest x{v['longest']} at {v.get('longestAt')}")
    return rec

if __name__ == "__main__":
    a = sys.argv[1:]; measure(a[0], a[1], a[2], None if a[3] == "-" else float(a[3]), a[4], int(a[5]) if len(a) > 5 else 1)      # a sixth word N plays every Nth step only (a quick look, not for a record)

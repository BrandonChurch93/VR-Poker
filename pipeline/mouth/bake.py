#!/usr/bin/env python3
"""A head file with one face baked into its rest place, for drawing that face in the game's own page.

The game's capture page gives no way to set a head's shape weights, so a face the game's own state does not reach
(a mix under trial, one speech shape at its largest weight) is drawn like this: the face is added into the head's
POSITION, every shape of the head is set to nothing (their names stay, so the game's face code runs as it is and adds
nothing), the man's own thing is moved by its `rideM`, and proof.mjs serves the file in the head's place (`--serve`).
The file made here is a tool of the proof: it is written outside the tree and never shipped.

  bake.py --man sal --glb public/assets/men/sal-head.film.glb --face laughC3b --out /tmp/x.glb [--probe] [--cut 30]

--probe adds one more node, `mouth_probe`: the hollow's own triangles pushed a little outward (away from the hollow's
inside; never more than 0.4 of the way to the skin, read at every place of each triangle and not only at its points,
and without the triangles hung on the lip loop), two-sided, unlit pure green. Any line of sight that enters the mouth and misses the piece meets it, so the
green pixels of a game still are the see-through pixels. --cut N takes N triangles out of the hollow's back wall first:
the control that shows the probe is seen when the hollow has a hole.
"""
import sys, os, json, argparse
import numpy as np
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import glbio  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--man", required=True); ap.add_argument("--glb", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--face", default=None); ap.add_argument("--mix", default=None)
    ap.add_argument("--probe", action="store_true"); ap.add_argument("--cut", type=int, default=0)
    ap.add_argument("--probe-mm", type=float, default=2.5)
    ap.add_argument("--probe-out", default="middle", choices=("middle", "winding"))
    a = ap.parse_args()
    fit = json.load(open(os.path.join(HERE, "fit", f"{a.man}.json")))
    mix = json.loads(a.mix) if a.mix else ({} if a.face in (None, "rest") else fit["faces"][a.face])
    g, b = glbio.load(a.glb)
    head_name = fit.get("headNode", "head")
    hi, hnode = glbio.node_of(g, head_name)
    d = glbio.read_draw(g, b, head_name)
    P = d["attrs"]["POSITION"].astype(np.float64).copy()
    missing = [k for k in mix if k not in d["names"]]
    for nm, w in mix.items():
        if nm in d["names"]:
            P += w * d["targets"][d["names"].index(nm)]
    rw = glbio.Rewriter(g, b)
    prim = d["prim"]
    rw.drop.add(prim["attributes"]["POSITION"])
    prim["attributes"]["POSITION"] = rw.add(P, "VEC3", 5126, target=34962, minmax=True)
    for t in prim.get("targets", []):
        for v in t.values():
            rw.drop.add(v)
    if prim.get("targets"):
        zero = rw.add_shape(np.zeros((len(P), 3), np.float32))
        prim["targets"] = [{"POSITION": zero} for _ in prim["targets"]]
    # the man's own thing rides the lips by the file's numbers: moved here, and its ride set to nothing
    rode = {}
    for n in g["nodes"]:
        ride = (n.get("extras") or {}).get("rideM")
        if ride:
            t = np.array(n.get("translation", [0, 0, 0]), float)
            for nm, w in mix.items():
                if nm in ride:
                    t += w * np.array(ride[nm], float)
            n["translation"] = [float(x) for x in t]
            n["extras"]["rideM"] = {k: [0.0, 0.0, 0.0] for k in ride}
            rode[n.get("name")] = [round(float(x), 5) for x in t]
    part = np.round(d["attrs"]["_PART"][:, 0]).astype(int)
    F = d["idx"].astype(np.int64)
    mi = d["mesh"]["extras"]["mouthInside"]; n_add, L = mi["points"], mi["loopPoints"]
    loop = np.arange(len(part) - L, len(part)); is_loop = np.zeros(len(part), bool); is_loop[loop] = True
    hollow_pt = (part == 5) | is_loop
    tri_h = hollow_pt[F].all(1) & (part[F] == 5).any(1)
    note = {"face": a.face, "mix": mix, "shapesNotInTheHead": missing, "ownThingMovedTo": rode, "hollowTriangles": int(tri_h.sum())}
    if a.cut:
        cen = P[F[tri_h]].mean(1)
        back = cen[np.argmin(cen[:, 2])]
        order = np.argsort(np.linalg.norm(cen - back, axis=1))[:a.cut]
        gone = np.nonzero(tri_h)[0][order]
        keep = np.ones(len(F), bool); keep[gone] = False
        rw.drop.add(prim["indices"])
        ct = g["accessors"][prim["indices"]]["componentType"]
        prim["indices"] = rw.add(F[keep].reshape(-1), "SCALAR", ct, target=34963)
        note["trianglesCutFromTheHollowsBack"] = int(len(gone))
    if a.probe:
        Fh = F[tri_h]
        Fh = Fh[~is_loop[Fh].any(1)]                    # the triangles hung on the lip loop lie on the skin's own edge: left out
        rows = np.unique(Fh); remap = -np.ones(len(P), np.int64); remap[rows] = np.arange(len(rows))
        Q = P[rows]
        # outward: against the hollow's own normals (the hollow shows its front to its inside)
        nrm = np.zeros((len(P), 3))
        fn = np.cross(P[Fh[:, 1]] - P[Fh[:, 0]], P[Fh[:, 2]] - P[Fh[:, 0]])
        for k in range(3):
            np.add.at(nrm, Fh[:, k], fn)
        nrm = nrm[rows]; nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
        mid = Q.mean(0)
        flip = np.sign(np.einsum("ij,ij->i", nrm, mid - Q)); flip[flip == 0] = 1   # make every normal look at the middle
        # --probe-out winding: the shell goes against each point's own normal as its triangles are wound, with no look at
        # the middle. Where the hollow narrows fast behind the lips its wall is a ledge that faces the front and not the
        # middle: "middle" pushes the shell there to the wall's seen side, and the wall itself is then counted as a hole.
        turned = int((flip < 0).sum())
        if a.probe_out == "winding":
            flip[:] = 1
        out = -nrm * flip[:, None]
        # how far the skin is from each point of the shell: the skin's triangles near the mouth, each read at 16 places
        Fs = F[(part[F] == 0).all(1)]
        Fs = Fs[np.linalg.norm(P[Fs].mean(1) - P[loop].mean(0), axis=1) < 0.09]
        bary = np.array([[i, j, 6 - i - j] for i in range(7) for j in range(7 - i)], float) / 6.0
        samples = np.einsum("bk,tkc->tbc", bary, P[Fs]).reshape(-1, 3)
        tree = cKDTree(samples)
        to_skin = tree.query(Q)[0]
        # ... and from every place of the shell's own triangles (a long triangle between two points that are clear can
        # still cross a fold of the skin): each point takes the least of its triangles' places
        places = np.einsum("bk,tkc->tbc", bary, P[Fh])
        least_t = tree.query(places.reshape(-1, 3))[0].reshape(len(Fh), -1).min(1)
        least = np.full(len(P), np.inf)
        for k in range(3):
            np.minimum.at(least, Fh[:, k], least_t)
        to_skin = np.minimum(to_skin, least[rows])
        off = np.minimum(a.probe_mm * 0.001, 0.4 * to_skin)
        S = Q + out * off[:, None]
        g.setdefault("extensionsUsed", [])
        if "KHR_materials_unlit" not in g["extensionsUsed"]:
            g["extensionsUsed"].append("KHR_materials_unlit")
        g["materials"].append({"name": "mouth_probe", "doubleSided": True, "extensions": {"KHR_materials_unlit": {}},
                               "pbrMetallicRoughness": {"baseColorFactor": [0.0, 1.0, 0.0, 1.0], "metallicFactor": 0.0, "roughnessFactor": 1.0}})
        pa = rw.add(S, "VEC3", 5126, target=34962, minmax=True)
        ia = rw.add(remap[Fh].reshape(-1), "SCALAR", 5125, target=34963)
        g["meshes"].append({"name": "mouth_probe", "primitives": [{"attributes": {"POSITION": pa}, "indices": ia, "material": len(g["materials"]) - 1}]})
        node = {"name": "mouth_probe", "mesh": len(g["meshes"]) - 1}
        for k in ("translation", "rotation", "scale", "matrix"):
            if k in hnode:
                node[k] = hnode[k]
        g["nodes"].append(node); ni = len(g["nodes"]) - 1
        parent = next((n for n in g["nodes"] if hi in n.get("children", [])), None)
        if parent is not None:
            parent["children"].append(ni)
        else:
            for sc in g["scenes"]:
                if hi in sc.get("nodes", []):
                    sc["nodes"].append(ni)
        note["probe"] = {"out": a.probe_out, "pointsWhoseNormalLooksAwayFromTheMiddle": turned, "ofPoints": int(len(Q)), "triangles": int(len(Fh)), "pushedOutMm": {"least": round(float(off.min()) * 1000, 2), "median": round(float(np.median(off)) * 1000, 2), "most": round(float(off.max()) * 1000, 2)}}
    rw.write(a.out)
    note["bytes"] = os.path.getsize(a.out)
    print(json.dumps(note))


if __name__ == "__main__":
    main()

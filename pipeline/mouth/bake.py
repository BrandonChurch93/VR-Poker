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

--far adds, in the shell's place, one node `mouth_far`: a one-sided green ball round the whole head that shows its
front to its inside, so that only its far half is drawn, as a sheet behind the head. It puts nothing near the hollow's
walls. Green inside the head's outline is then a line of sight gone through the head (pipeline/mouth/trials/farcount.py
counts it against the head's outline and the piece's picture, both drawn again from a trace). --cut is its control too.
"""
import sys, os, json, argparse
import numpy as np
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import glbio  # noqa: E402



def closest_on_tris(p, a, b, c):
    """The nearest place of each triangle (a, b, c) to each point p, row by row (Ericson, Real-Time Collision Detection 5.1.5)."""
    ab, ac, ap = b - a, c - a, p - a
    d1, d2 = (ab * ap).sum(1), (ac * ap).sum(1)
    bp = p - b; d3, d4 = (ab * bp).sum(1), (ac * bp).sum(1)
    cp = p - c; d5, d6 = (ab * cp).sum(1), (ac * cp).sum(1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4
    den = np.where(np.abs(va + vb + vc) > 1e-30, va + vb + vc, 1.0)
    out = a + ab * (vb / den)[:, None] + ac * (vc / den)[:, None]                     # inside the face
    def put(mask, val):
        out[mask] = val[mask]
    safe = lambda x: np.where(np.abs(x) > 1e-30, x, 1.0)
    put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), b + (c - b) * ((d4 - d3) / safe((d4 - d3) + (d5 - d6)))[:, None])
    put((vb <= 0) & (d2 >= 0) & (d6 <= 0), a + ac * (d2 / safe(d2 - d6))[:, None])
    put((vc <= 0) & (d1 >= 0) & (d3 <= 0), a + ab * (d1 / safe(d1 - d3))[:, None])
    put((d6 >= 0) & (d5 <= d6), c); put((d3 >= 0) & (d4 <= d3), b); put((d1 <= 0) & (d2 <= 0), a)
    return out


def inner_side(pl, Pw, Fw, k=12, nb=16, with_dist=False):
    """How far each place stands on a wall's inner side (metres, negative outside): against its nearest place on the
    wall's triangles, signed by the normals of the triangles that share that place (a fold's edge takes both)."""
    wn = np.cross(Pw[Fw[:, 1]] - Pw[Fw[:, 0]], Pw[Fw[:, 2]] - Pw[Fw[:, 0]]); wn /= np.maximum(np.linalg.norm(wn, axis=1, keepdims=True), 1e-12)
    bary = np.array([[i, j, nb - i - j] for i in range(nb + 1) for j in range(nb + 1 - i)], float) / nb
    tree = cKDTree(np.einsum("bk,tkc->tbc", bary, Pw[Fw]).reshape(-1, 3)); of = np.repeat(np.arange(len(Fw)), len(bary))
    k = min(k, len(of))
    cand = np.sort(of[tree.query(pl, k=k)[1]], axis=1)
    fresh = np.ones(cand.shape, bool); fresh[:, 1:] = cand[:, 1:] != cand[:, :-1]
    dist = np.full(cand.shape, np.inf); near = np.zeros(cand.shape + (3,))
    for j in range(k):
        t = Fw[cand[:, j]]
        q = closest_on_tris(pl, Pw[t[:, 0]], Pw[t[:, 1]], Pw[t[:, 2]])
        near[:, j] = q; dist[:, j] = np.where(fresh[:, j], np.linalg.norm(pl - q, axis=1), np.inf)
    best = dist.argmin(1); d0 = dist.min(1)
    share = (dist <= d0[:, None] + 1e-5)
    pn = (wn[cand] * share[..., None]).sum(1)
    q0 = near[np.arange(len(pl)), best]
    sd = np.einsum("ij,ij->i", pl - q0, pn / np.maximum(np.linalg.norm(pn, axis=1, keepdims=True), 1e-12))
    return (sd, d0) if with_dist else sd

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--man", required=True); ap.add_argument("--glb", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--face", default=None); ap.add_argument("--mix", default=None)
    ap.add_argument("--probe", action="store_true"); ap.add_argument("--cut", type=int, default=0)
    ap.add_argument("--probe-mm", type=float, default=2.5)
    ap.add_argument("--probe-skin-mm", type=float, default=3.0)
    ap.add_argument("--probe-out", default="middle", choices=("middle", "winding"))
    ap.add_argument("--probe-under", default="beside", choices=("beside", "head"))
    ap.add_argument("--far", action="store_true", help="a far green sheet instead of the shell: see the head of the file")
    ap.add_argument("--far-mm", type=float, default=60.0)
    ap.add_argument("--hide", default=None, help="a node by name made too small to see (a man's own thing, to see what lies behind it)")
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
    F = d["idx"].astype(np.int64)
    # A head that names no hollow (no piece fitted into it yet: its mesh has no `mouthInside`) bakes all the same: a face
    # is made of the head's own shapes. Only --probe and --cut read the hollow, and on such a head they stop with a word.
    mi = (d["mesh"].get("extras") or {}).get("mouthInside")
    if mi is None:
        if a.probe or a.cut:
            sys.exit(f"bake.py: --probe and --cut read the hollow, and the head `{head_name}` of {a.glb} names none (no mouthInside)")
        note = {"face": a.face, "mix": mix, "shapesNotInTheHead": missing, "ownThingMovedTo": rode, "hollowTriangles": 0, "headNamesNoHollow": True}
    else:
        part = np.round(d["attrs"]["_PART"][:, 0]).astype(int)
        n_add, L = mi["points"], mi["loopPoints"]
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
        # The shell must not cut into the hollow itself: where the wall folds (a mouth's corner), a triangle of the shell
        # hung between points pushed different ways can pass the wall's inner side by a hair, and the game then draws a
        # green line a part of a pixel wide inside the mouth, which is the probe's and not a view through the head
        # (MEASURED on Sal's rough laugh, Dec 6 2026: one triangle 0.59 mm inside at the left corner, 5 green px on one
        # straight line along that triangle's edge). Every triangle of the shell is cut into 64 small ones and a small
        # one with a place on the wall's inner side is left out; the note says how much of the shell that is.
        Fw = F[tri_h]
        ns = 8; idx_of = {}; grid = []
        for i in range(ns + 1):
            for j in range(ns + 1 - i):
                idx_of[(i, j)] = len(grid); grid.append([i / ns, j / ns, 1 - (i + j) / ns])
        grid = np.array(grid); small = []
        for i in range(ns):
            for j in range(ns - i):
                small.append([idx_of[(i, j)], idx_of[(i + 1, j)], idx_of[(i, j + 1)]])
                if i + j < ns - 1:
                    small.append([idx_of[(i + 1, j)], idx_of[(i + 1, j + 1)], idx_of[(i, j + 1)]])
        small = np.array(small)
        b3 = np.array([[i, j, 4 - i - j] for i in range(5) for j in range(5 - i)], float) / 4
        Fr0 = remap[Fh]
        pts = np.einsum("gk,tkc->tgc", grid, S[Fr0])                                   # triangle, grid point, xyz
        tri_s = pts[:, small]                                                            # triangle, small, corner, xyz
        pl = np.einsum("bk,tskc->tsbc", b3, tri_s); fl = pl.reshape(-1, 3)
        sdm = inner_side(fl, P, Fw).reshape(len(Fr0), len(small), -1).max(2)
        ar = np.linalg.norm(np.cross(tri_s[:, :, 1] - tri_s[:, :, 0], tri_s[:, :, 2] - tri_s[:, :, 0]), axis=2) / 2
        keep_s = sdm <= 0.00005
        # ... and the shell must not come out of the head's skin: where the hollow's wall lies a hair under the skin (the
        # cheek beside a mouth's corner in a laugh) the push outward, measured against the skin at sampled places, can
        # carry a triangle's edge through the skin, and the game draws a dotted green line OVER THE SKIN, which is no
        # view through the mouth (MEASURED on Sal's rough laugh, Dec 6 2026: 21 px on one line over the cheek below the
        # left corner with the cigar hidden). A small triangle with a place on the skin's outer side and within
        # --probe-skin-mm of the skin is left out and counted apart.
        ssd, sdist = inner_side(fl, P, Fs, nb=8, with_dist=True)
        outside = ((ssd > -0.0001) & (sdist < a.probe_skin_mm * 0.001)).reshape(len(Fr0), len(small), -1).any(2)
        out_of_skin = {"smallTrianglesLeftOut": int((outside & keep_s).sum()), "areaMm2": round(float(ar[outside & keep_s].sum()) * 1e6, 1),
                       "withinMmOfTheSkin": a.probe_skin_mm}
        keep_h = keep_s.copy(); keep_s = keep_s & ~outside
        S = pts.reshape(-1, 3)
        Fr = (small[None] + (np.arange(len(Fr0)) * len(grid))[:, None, None])[keep_s]
        cut_in = {"shellTrianglesWithAPlaceInside": int((~keep_h).any(1).sum()), "deepestMm": round(float(max(sdm.max(), 0)) * 1000, 2),
                  "smallTrianglesLeftOut": int((~keep_h).sum()), "ofSmallTriangles": int(keep_h.size),
                  "leftOutAreaMm2": round(float(ar[~keep_h].sum()) * 1e6, 1), "shellAreaMm2": round(float(ar.sum()) * 1e6, 1)}
        g.setdefault("extensionsUsed", [])
        if "KHR_materials_unlit" not in g["extensionsUsed"]:
            g["extensionsUsed"].append("KHR_materials_unlit")
        g["materials"].append({"name": "mouth_probe", "doubleSided": True, "extensions": {"KHR_materials_unlit": {}},
                               "pbrMetallicRoughness": {"baseColorFactor": [0.0, 1.0, 0.0, 1.0], "metallicFactor": 0.0, "roughnessFactor": 1.0}})
        pa = rw.add(S, "VEC3", 5126, target=34962, minmax=True)
        ia = rw.add(Fr.reshape(-1), "SCALAR", 5125, target=34963)
        g["meshes"].append({"name": "mouth_probe", "primitives": [{"attributes": {"POSITION": pa}, "indices": ia, "material": len(g["materials"]) - 1}]})
        node = {"name": "mouth_probe", "mesh": len(g["meshes"]) - 1}
        if a.probe_under == "beside":
            for k in ("translation", "rotation", "scale", "matrix"):
                if k in hnode:
                    node[k] = hnode[k]
        g["nodes"].append(node); ni = len(g["nodes"]) - 1
        parent = next((n for n in g["nodes"] if hi in n.get("children", [])), None)
        if a.probe_under == "head":                     # the shell hangs on the head's own node and goes where the game turns it
            hnode.setdefault("children", []).append(ni)
        elif parent is not None:
            parent["children"].append(ni)
        else:
            for sc in g["scenes"]:
                if hi in sc.get("nodes", []):
                    sc["nodes"].append(ni)
        note["probe"] = {"shellKeptOutOfTheHollow": cut_in, "shellKeptUnderTheSkin": out_of_skin, "out": a.probe_out, "pointsWhoseNormalLooksAwayFromTheMiddle": turned, "ofPoints": int(len(Q)), "triangles": int(len(Fr)), "pushedOutMm": {"least": round(float(off.min()) * 1000, 2), "median": round(float(np.median(off)) * 1000, 2), "most": round(float(off.max()) * 1000, 2)}}
    if a.far:
        # --far: a second witness that puts nothing near the hollow's walls. One more node, `mouth_far`: a ball around
        # the whole head, --far-mm outside its farthest point, unlit green, ONE-sided and wound to show its front to its
        # inside. From any eye outside it the near half is turned away and not drawn; the far half stands as a green
        # sheet behind the head. The game draws the head's fronts only, so a line of sight that gets through a hole in
        # the mouth passes the head's far side undrawn and ends on the sheet: green INSIDE THE MOUTH'S OPENING is a view
        # through the head (green.py --opening tells inside from outside; all round the head's outline the sheet is seen
        # and means nothing). What it cannot see: a hole behind which a thing of the body stands between head and sheet.
        cen = (P.min(0) + P.max(0)) / 2; rad = float(np.linalg.norm(P - cen, axis=1).max()) + a.far_mm * 0.001
        nu, nv = 48, 24; pts = []; tris = []
        for j in range(nv + 1):
            th = np.pi * j / nv
            for i in range(nu):
                ph = 2 * np.pi * i / nu
                pts.append(cen + rad * np.array([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)]))
        for j in range(nv):
            for i in range(nu):
                q0, q1, q2, q3 = j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + i, (j + 1) * nu + (i + 1) % nu
                tris += [[q0, q1, q2], [q1, q3, q2]]
        pts = np.array(pts); tris = np.array(tris)
        fnm = np.cross(pts[tris[:, 1]] - pts[tris[:, 0]], pts[tris[:, 2]] - pts[tris[:, 0]])
        ar2 = np.linalg.norm(fnm, axis=1); tris = tris[ar2 > 1e-12]; fnm = fnm[ar2 > 1e-12]
        away = np.einsum("ij,ij->i", fnm, cen - pts[tris].mean(1)) < 0          # a triangle whose front looks away from the middle is turned
        tris[away] = tris[away][:, [0, 2, 1]]
        g.setdefault("extensionsUsed", [])
        if "KHR_materials_unlit" not in g["extensionsUsed"]:
            g["extensionsUsed"].append("KHR_materials_unlit")
        g["materials"].append({"name": "mouth_far", "doubleSided": False, "extensions": {"KHR_materials_unlit": {}},
                               "pbrMetallicRoughness": {"baseColorFactor": [0.0, 1.0, 0.0, 1.0], "metallicFactor": 0.0, "roughnessFactor": 1.0}})
        pa = rw.add(pts, "VEC3", 5126, target=34962, minmax=True)
        ia = rw.add(tris.reshape(-1).astype(np.int64), "SCALAR", 5125, target=34963)
        g["meshes"].append({"name": "mouth_far", "primitives": [{"attributes": {"POSITION": pa}, "indices": ia, "material": len(g["materials"]) - 1}]})
        hnode.setdefault("children", []).append(len(g["nodes"])); g["nodes"].append({"name": "mouth_far", "mesh": len(g["meshes"]) - 1})
        note["far"] = {"middle": [round(float(x), 4) for x in cen], "radiusMm": round(rad * 1000, 1), "triangles": int(len(tris)), "turned": int(away.sum()), "under": head_name}
    if a.hide:
        for n in g["nodes"]:
            if n.get("name") == a.hide:
                n["scale"] = [1e-6, 1e-6, 1e-6]; note["hidden"] = a.hide
    rw.write(a.out)
    note["bytes"] = os.path.getsize(a.out)
    print(json.dumps(note))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""lip_unfold.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers> [<work of lip_crest_lit.sh and flat_patch_row.sh on that pair>]]]

A trial by places (lead's B3447 (4), B3606 (6): one trial in the laugh's shapes alone against lip_fold_row.py's row:
neighbouring triangles of the upper lip stand closer than 20 degrees at the laugh's still, 0 px at rest), made on a pair
that is already built. The file is laid with what the page lays at the laugh's still (lip_fold_row.json's weights).
THE PLACE: the triangles of the head's skin before the line whose rest middle stands within acrossMostM of the middle
across, between yFromToM in height, before frontZOverM, and not under the upper line there (the upper lip, the skin
under the nose and beside the corners; not the lower lip, not the skin behind the lips). With a fifth word, the work
of the laugh's stills of the same pair, THE PLACE is instead the row's own: the triangles lip_fold_row.py tells show
on the upper lip's px at the laugh's still, and no other.
THE STEP, at the still: as long as a pair of the place's triangles that share an edge stands more than toDeg apart,
every point of such a pair that may move goes step of the way, along its own facing at the still, toward the middle
of the points it shares an edge with (and alongTheSkin of that share of the way across its facing); never further than moveMostM from where the laugh puts it now. Where the
points in hand come to rest (no point moves stillUnderM in a round) and a pair still stands over, the points that share an edge with the points of the
pairs still over move with them from there on, one ring further each time, ringsMost rings at the most. A point of
no pair over the angle, and of no ring about one, does not move in that round. A point may
move when it is not one of the line's own points, not of the skin behind the lips, and stands in mouthSmileLeft's or
mouthSmileRight's list with every copy of its place.
WHERE IT IS WRITTEN: the point's move at the still goes into mouthSmileLeft's and mouthSmileRight's lists (laid at
weight 1 each at the laugh's still), shared by how far each of the two moves the point now (all into the one list it
stands in, where it stands in one). So it is whole at the laugh's still and goes with the smile: every face that lays
mouthSmile takes its share of it; jawOpen's list and every other shape stay. The line's own points stay; no point is
added, no rest place, no facing, no colour and no texel changes; each file keeps its count of bytes. Places are taken
as one across a seam. A point that would have to move and may not is counted.
A fourth word is a JSON of a trial's own numbers, laid over the ones below and written into the record."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
WORK = sys.argv[5] if len(sys.argv) > 5 else None
C = {"apartOverDeg": 20.0, "toDeg": 17.0, "step": 0.5, "rounds": 400, "moveMostM": 0.003, "alongTheSkin": 0.0, "stillUnderM": 0.000002, "ringsMost": 3, "acrossMostM": 0.045, "yFromToM": [-0.112, -0.070], "frontZOverM": 0.04, "underTheLineM": 0.0005, "into": ["mouthSmileLeft", "mouthSmileRight"], "tiers": ["film", "rough"]}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def one(src, dst, tier, spec):
    raw = bytearray(open(src, "rb").read())
    if tier not in C["tiers"]:
        open(dst, "wb").write(bytes(raw)); return {"copiedByteForByte": True}
    jl = struct.unpack_from("<I", raw, 12)[0]; gj = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in gj["nodes"] if n.get("name") == "head"][0]; mesh = gj["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
    def moves(nm):
        ac = gj["accessors"][pr["targets"][names.index(nm)]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac, nm + "'s moves are not a sparse list: not this tool's to change"
        sp = ac["sparse"]; bi = gj["bufferViews"][sp["indices"]["bufferView"]]; bv = gj["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        return ix, np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, o).reshape(-1, 3).copy(), o
    g = LT.load(src); pt = A.parts(g); grp = pt["grp"]; P = g["P"]; part = g["part"]; n = len(P); shapes = spec["shapes"]; Q0 = A.lay(g, shapes)
    L = [moves(nm) for nm in C["into"]]; slot = []
    for ix, val, o in L:
        s = np.full(n, -1); s[ix] = np.arange(len(ix)); slot.append(s); D = np.zeros((n, 3)); D[ix] = val; assert np.abs(D - g["T"][C["into"][len(slot) - 1]]).max() < 1e-9, "the list read here is not the reader's"
    sbp = pt["sb"]; skin = (part[g["tri"]] == 0).all(1) & ~sbp[g["tri"]].any(1); tri = grp[g["tri"][skin]]; tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
    U = np.nonzero(pt["upLine"])[0]; U = U[np.argsort(P[U, 0])]; mid = P[tri].mean(1); ly = np.interp(mid[:, 0], P[U, 0], P[U, 1])
    place = (np.abs(mid[:, 0]) <= C["acrossMostM"]) & (mid[:, 1] >= C["yFromToM"][0]) & (mid[:, 1] <= C["yFromToM"][1]) & (mid[:, 2] >= C["frontZOverM"]) & (mid[:, 1] >= ly - C["underTheLineM"])
    tp = tri[place]
    if WORK:
        import lip_fold_row as LF
        k = {}; LF.tier(os.path.dirname(os.path.abspath(src)), WORK, tier, spec, keep=k); tp = grp[k["tri"][k["shown"]]]; tp = tp[(tp[:, 0] != tp[:, 1]) & (tp[:, 1] != tp[:, 2]) & (tp[:, 0] != tp[:, 2])]
    E = {}
    for ti, (a, b, c) in enumerate(tp):
        for e in ((a, b), (b, c), (c, a)): E.setdefault((min(e), max(e)), []).append(ti)
    pairs = np.array(sorted({(i, j) for v in E.values() for i in v for j in v if i < j})); nbr = {}
    for a, b, c in tri:                                               # a point's neighbours over every triangle of the skin before the line
        for u, v in ((a, b), (b, c), (c, a)): nbr.setdefault(int(u), set()).add(int(v)); nbr.setdefault(int(v), set()).add(int(u))
    members = {}
    for i in np.nonzero(part == 0)[0]: members.setdefault(int(grp[i]), []).append(int(i))
    may = np.zeros(n, bool)
    for r, ms in members.items(): may[r] = (not pt["line"][r]) and (not sbp[r]) and all(slot[0][m] >= 0 or slot[1][m] >= 0 for m in ms)
    Q = Q0.copy()
    def angles(X):
        F = unit(np.cross(X[tp[:, 1]] - X[tp[:, 0]], X[tp[:, 2]] - X[tp[:, 0]])); return np.degrees(np.arccos(np.clip((F[pairs[:, 0]] * F[pairs[:, 1]]).sum(1), -1, 1))), F
    restA, _ = angles(P); a0, _ = angles(Q0); rounds = 0; cannot = set(); act = set(); rings = 0
    for rounds in range(C["rounds"]):
        a, F = angles(Q); bad = a > C["toDeg"]
        if not bad.any(): break
        V = np.unique(tp[np.unique(pairs[bad].ravel())].ravel()); cannot |= {int(v) for v in V if not may[v]}; act = {int(v) for v in V if may[v]}
        for _ in range(rings): act |= {u for v in list(act) for u in nbr[v] if may[u]}
        V = np.array(sorted(act), dtype=int)
        if not len(V): break
        fn = np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]); N = np.zeros((n, 3))
        for k in range(3): np.add.at(N, tri[:, k], fn)
        N = unit(N); new = Q.copy()
        for v in V:
            d = Q[sorted(nbr[int(v)])].mean(0) - Q[v]; up = (d @ N[v]) * N[v]; p = Q[v] + C["step"] * (up + C["alongTheSkin"] * (d - up)); off = p - Q0[v]; m = np.linalg.norm(off)
            new[v] = Q0[v] + off * min(1.0, C["moveMostM"] / max(m, 1e-12))
        still = np.abs(new - Q).max() < C["stillUnderM"]; Q = new
        if still:                                                     # the points in hand rest and a pair still stands over: the points next to them join, ringsMost times
            if rings >= C["ringsMost"]: break
            rings += 1
    a1, _ = angles(Q); dQ = Q - Q0; moved = np.nonzero(np.linalg.norm(dQ, axis=1) > 1e-7)[0]; w = [float(shapes.get(nm, 0)) for nm in C["into"]]; assert all(x > 0 for x in w), "a shape the move is written into is not laid at the still"
    vals = [L[0][1], L[1][1]]; written = 0
    for r in moved:
        for m in members[int(r)]:
            s0, s1 = slot[0][m], slot[1][m]; m0 = np.linalg.norm(vals[0][s0]) if s0 >= 0 else 0.0; m1 = np.linalg.norm(vals[1][s1]) if s1 >= 0 else 0.0
            sh0 = 1.0 if s1 < 0 else 0.0 if s0 < 0 else (m0 / (m0 + m1) if m0 + m1 > 1e-9 else 0.5)
            if s0 >= 0: vals[0][s0] += dQ[r] * sh0 / w[0]
            if s1 >= 0: vals[1][s1] += dQ[r] * (1 - sh0) / w[1]
            written += 1
    for (ix, _, o), v in zip(L, vals): raw[o:o + v.nbytes] = v.astype("<f4").tobytes()
    open(dst, "wb").write(bytes(raw)); g2 = LT.load(dst); Q2 = A.lay(g2, shapes); a2, _ = angles(Q2[grp] if False else Q2); st = np.linalg.norm(dQ[moved], axis=1) if len(moved) else np.zeros(1)
    S = {nm: 1.0 for nm in C["into"]}; s_before, _ = angles(A.lay(g, S)); s_after, _ = angles(A.lay(g2, S)); over = lambda x: int((x > C["apartOverDeg"]).sum())
    return {"thePlacesTriangles": int(len(tp)), "pairsOfThemThatShareAnEdge": int(len(pairs)), "pairsOverTheAngle": {"atRest": over(restA), "atTheLaughsStillBefore": over(a0), "atTheLaughsStillAfterAsWritten": over(a2), "withTheSmileAloneBefore": over(s_before), "withTheSmileAloneAfter": over(s_after)},
            "greatestAngleDeg": {"atRest": round(float(restA.max()), 1), "atTheLaughsStillBefore": round(float(a0.max()), 1), "atTheLaughsStillAfterAsWritten": round(float(a2.max()), 1)}, "rounds": int(rounds), "ringsJoined": int(rings),
            "placesMoved": int(len(moved)), "pointsWritten": written, "placesThatWouldHaveToMoveAndMayNot": len(cannot), "ofThemTheLinesOwn": int(sum(bool(pt["line"][v]) for v in cannot)),
            "moveAtTheStillMm": {"middle": round(float(np.median(st)) * 1000, 3), "greatest": round(float(st.max()) * 1000, 3)}, "theLinesOwnPointsMoved": int(pt["line"][moved].sum()), "restPlacesMoved": int((np.abs(g2["P"] - P).max(1) > 0).sum()),
            "greatestOffWhatTheStepAskedMm": round(float(np.abs(Q2 - Q)[grp == np.arange(n)].max()) * 1000, 5),
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


def main():
    src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); spec = json.load(open(os.environ.get("LIP_FOLD_SPEC") or os.path.join(HERE, "lip_fold_row.json")))
    git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": C, "thePlace": "the row's own: the triangles lip_fold_row.py tells show on the upper lip at the laugh's still" if WORK else "by the box of the step's numbers", "thePlacesWork": WORK,
           "laidAtTheStill": spec["shapes"], "laugh": "starts at tick 1,200, the still stands 60 ticks on; a blink of %.3f stands in it" % spec["shapes"].get("eyeBlinkLeft", 0), "theWeightsFile": os.path.basename(os.environ.get("LIP_FOLD_SPEC") or "lip_fold_row.json")}
    for t in ("film", "rough"): out[t] = one("%s/vince-head.%s.glb" % (src, t), "%s/vince-head.%s.glb" % (dst, t), t, spec)
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))


if __name__ == "__main__":
    main()

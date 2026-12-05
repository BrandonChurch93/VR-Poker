"""The hair of the head of one of Brandon's Tripo files, cut out along the kinds (tripo_kinds.py), as arrays for tripo_hair_blender.py.

    python3 tripo_hair_prep.py --work <folder> --name donnie

Writes <work>/<name>/hair_hi.npz: `co` the points (welded by place, the file's own frame), `tri` the triangles, `no` his normals there, `uv` his unwrapping for each
corner of each triangle (u, v as in the file), `said` a json of counts and of his mean roughness and colour on the hair.
The hair is the largest joined piece of kind 2 (hair of the head). Brows and moustache are not in it.
"""
import argparse, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import tripo_feat, tripo_kinds as T  # noqa: E402


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--work", required=True); ap.add_argument("--name", required=True); a = ap.parse_args()
    D = os.path.join(a.work, a.name) + "/"
    F = tripo_feat.features(D); F_N = np.load(D + "N.npy"); kind = np.load(D + "kinds.npy")
    W, nv = F["W"], F["nweld"]
    hair = kind == T.K["hair"]
    pc = T.pieces(W, hair, nv); ids, inv = np.unique(pc[hair], return_inverse=True); n = np.bincount(inv)
    keep = np.zeros(len(kind), bool); keep[hair] = inv == int(n.argmax())
    tri_w = W[keep]; used, tri = np.unique(tri_w, return_inverse=True); tri = tri.reshape(-1, 3).astype(np.int32)
    # a welded point's place: any of the file's points that weld to it
    Pw = np.zeros((nv, 3), np.float32); Pw[W.ravel()] = F["P"][F["I"].ravel()]
    co = Pw[used]
    # his normals: the mean of the file's own at the points welded to one place; how far they part is said
    Nw = np.zeros((nv, 3), np.float64); np.add.at(Nw, W.ravel(), F_N[F["I"].ravel()])
    ln = np.linalg.norm(Nw, axis=1, keepdims=True); Nw = (Nw / np.maximum(ln, 1e-12)).astype(np.float32); no = Nw[used]
    part = float(np.degrees(np.arccos(np.clip((F_N[F["I"][keep].ravel()] * Nw[W[keep].ravel()]).sum(1), -1, 1))).max())
    uv = F["UV"][F["I"][keep].ravel()].astype(np.float32)
    # edges used once = the cut's edge
    e = np.sort(np.r_[tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]], axis=1); ue, cnt = np.unique(e, axis=0, return_counts=True)
    # the loops of the cut: joined groups of the edges used once
    be = ue[cnt == 1]; par = np.arange(len(co))
    def find(x):
        while par[x] != x:
            par[x] = par[par[x]]; x = par[x]
        return x
    for u, v in be:
        ru, rv = find(u), find(v)
        if ru != rv: par[ru] = rv
    roots = np.array([find(x) for x in np.unique(be)]); lr, lc = np.unique(roots, return_counts=True)
    said = dict(loopsOfTheCut=int(len(lr)), pointsInTheLongestLoops=sorted(lc.tolist())[::-1][:8],
                eulerNumber=int(len(co) - len(ue) + len(tri)), mostHisNormalsPartAtAWeldedPlaceDeg=round(part, 2),
                trianglesOfKindHair=int(hair.sum()), trianglesInTheLargestPiece=int(keep.sum()), points=int(len(co)),
                edgesOnTheCut=int((cnt == 1).sum()), edgesSharedByMoreThanTwo=int((cnt > 2).sum()),
                box=[co.min(0).round(5).tolist(), co.max(0).round(5).tolist()],
                hisMeanRoughness=round(float(np.average(F["rm"][keep, 1], weights=F["area"][keep]) / 255.0), 4),
                hisMeanMetal=round(float(np.average(F["rm"][keep, 2], weights=F["area"][keep]) / 255.0), 4),
                hisMeanColour8bit=[round(float(v), 1) for v in np.average(F["col"][keep], axis=0, weights=F["area"][keep])],
                area=round(float(F["area"][keep].sum()), 5))
    np.savez(D + "hair_hi.npz", co=co, no=no, tri=tri, uv=uv, said=json.dumps(said))
    print(json.dumps(said, indent=1))


if __name__ == "__main__":
    main()

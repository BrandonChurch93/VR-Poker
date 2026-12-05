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
    ap = argparse.ArgumentParser(); ap.add_argument("--work", required=True); ap.add_argument("--name", required=True)
    ap.add_argument("--below", type=float, default=-1e9, help="hair triangles with their middle below this y (file's units) go")
    ap.add_argument("--light", type=float, default=0.0, help="the luminance over which a triangle at the cut is not hair; 0 = from the hair itself")
    ap.add_argument("--underTo", type=float, default=-1e9, help="up to this y, a triangle at the cut that is turned toward the head's upright axis goes (the strand tips' under-turn at the collar)")
    ap.add_argument("--axis", default="0,0.02", help="x,z of the head's upright axis in the file's units")
    ap.add_argument("--kept", default="", help="write which of the file's triangles are in the piece (packed bits, the file's own order)")
    a = ap.parse_args()
    D = os.path.join(a.work, a.name) + "/"
    F = tripo_feat.features(D); F_N = np.load(D + "N.npy"); kind = np.load(D + "kinds.npy")
    W, nv = F["W"], F["nweld"]
    hair = kind == T.K["hair"]; n_kind = int(hair.sum())
    # the edge pulled in off the skin's and the cloth's colour: his colour picture runs soft over the kinds' border, so the outermost
    # triangles of kind 2 carry skin's or shirt's colour. A triangle that touches the cut and is lighter than hair is goes; again and
    # again until none does. "Lighter than hair is": over the hair's own middle luminance by 2.5 times the step from its middle to its
    # 99th hundredth (or --light).
    lum = F["col"][:, :3].astype(np.float64) @ np.array([0.299, 0.587, 0.114]); p50, p99 = np.percentile(lum[hair], [50, 99])
    light = a.light if a.light > 0 else p50 + 2.5 * (p99 - p50); peeled = 0; rounds = 0
    for rounds in range(1, 81):
        b = (np.bincount(W[hair].ravel(), minlength=nv) > 0) & (np.bincount(W[~hair].ravel(), minlength=nv) > 0)
        t = hair & b[W].any(1) & (lum > light)
        if not t.any(): break
        hair &= ~t; peeled += int(t.sum())
    under = hair & (F["mid"][:, 1] < a.below); hair &= ~under
    # the under-turn at the collar: where the strand tips round under toward the neck, the surface faces the head. Seen from the front
    # through the opening these are dark scraps along the collar line. At the cut and up to --underTo, a triangle whose normal points
    # toward the upright axis goes; again and again until none does.
    ax = [float(v) for v in a.axis.split(",")]; r = F["mid"][:, [0, 2]] - ax; r /= np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-9)
    inward = ((F["n"][:, [0, 2]] * r).sum(1) < -0.1) & (F["mid"][:, 1] < a.underTo); turned = 0
    for _ in range(400):
        if not inward.any(): break
        b = (np.bincount(W[hair].ravel(), minlength=nv) > 0) & (np.bincount(W[~hair].ravel(), minlength=nv) > 0)
        t = hair & b[W].any(1) & inward
        if not t.any(): break
        hair &= ~t; turned += int(t.sum())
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
    if a.kept: np.savez_compressed(a.kept, kept=np.packbits(keep), triangles=len(keep))
    said = dict(trianglesOfKind2=n_kind, lightLine=round(float(light), 1), hairsLuminance_50_99=[round(float(p50), 1), round(float(p99), 1)],
                trianglesPulledOffTheEdgeForTheirColour=peeled, roundsOfPulling=rounds, below=(a.below if a.below > -1e8 else None),
                trianglesBelowThePlane=int(under.sum()), underTo=(a.underTo if a.underTo > -1e8 else None), trianglesOfTheUnderTurn=turned, trianglesInScrapsDropped=int(hair.sum() - keep.sum()), loopsOfTheCut=int(len(lr)), pointsInTheLongestLoops=sorted(lc.tolist())[::-1][:8],
                eulerNumber=int(len(co) - len(ue) + len(tri)), mostHisNormalsPartAtAWeldedPlaceDeg=round(part, 2),
                trianglesInThePiece=int(keep.sum()), points=int(len(co)),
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

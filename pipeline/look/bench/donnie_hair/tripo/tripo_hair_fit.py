"""A hair piece of tripo_hair_pack.py laid on a head builder's own scalp (B1042 (4)): the points are moved, nothing else. The same points, the
same triangles, the same unwrapping, in the same order; `co`, `no` and `ta` change, the pictures stand.

The piece is the outside of the hair as it stands in the Tripo file and has no scalp under it. Placed on another head by one scale and one
origin it splits wherever that head's scalp stands outside it and hangs open wherever the scalp stands inside. Here:

  1. the piece's points are taken into the scalp's frame: q = (co - origin) x scale, then x mm to read in mm;
  2. each point of the cut's edge that lies nearer the scalp than --pull mm (the hairline; an edge that hangs free, such as the cut at the
     collar, is farther, or is named with --freeBelow) is laid on the scalp at its nearest place;
  3. that move is carried into the piece as the smoothest field that has those values on the edge (each of x, y, z harmonic over the
     piece's points, the free edges left free), so the strands keep their shape;
  4. wherever the scalp then comes nearer the piece than --gap mm (rising from 0 at the laid edge to the whole gap --ramp mm in), the points
     are pushed out along the scalp's normal, the push spread over --reach mm so it makes no step;
  5. the rim's second ring moves with its edge points; normals and tangents turn with the surface.

    python3 tripo_hair_fit.py --piece <name>_hair.<tier>.npz --scalp scalp.npz --out <folder> [--scale 1 --origin 0,0,0 --mm 529.262]
        [--gap 1.5 --ramp 6 --reach 30 --pull 12 --freeBelow <y in the file's frame>] [--glb <name>_hair.<tier>.glb]

scalp.npz: `co` (points), `tri` (triangles), the head's skin with no hair on it wherever the piece could lie. Writes <stem>.fit.npz (and
<stem>.fit.glb, the given glb with POSITION, NORMAL and TANGENT put in), <stem>.fit.json (every number MEASURED here).
"""
import argparse, heapq, json, os, struct
import numpy as np
from scipy import sparse
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree


def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)


def vnormals(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, T[:, k], n)
    return unit(N)


class Surface:
    """Nearest place on a triangle mesh, with the side the asker stands on (+ outside, by the points' normals there)."""

    def __init__(self, V, F, outward=None):
        self.V = V.astype(np.float64); self.F = F.astype(np.int64); self.N = vnormals(self.V, self.F)
        if outward is None:
            c = self.V[self.F].mean(1); fn = np.cross(self.V[self.F[:, 1]] - self.V[self.F[:, 0]], self.V[self.F[:, 2]] - self.V[self.F[:, 0]])
            outward = float((fn * (c - self.V.mean(0))).sum()) > 0
        self.turned = not outward
        if not outward: self.N = -self.N
        m = np.bincount(self.F.ravel(), minlength=len(self.V)).max(); self.inc = np.full((len(self.V), m), -1, np.int64); fill = np.zeros(len(self.V), int)
        for f, t in enumerate(self.F):
            for v in t: self.inc[v, fill[v]] = f; fill[v] += 1
        self.tv = cKDTree(self.V); self.tc = cKDTree(self.V[self.F].mean(1)); self.open = None; self.under_reach = None

    def mark_open(self, step=0.5, tol=0.05):
        """--openScalp 1: a scalp that is not closed under the hair (a builder's head with no skin under his own shell). A point whose nearest place on the
        scalp lies on an open edge has no scalp under it: it is told as outside, at its true distance, so it is not counted under the scalp and not pushed."""
        e = np.sort(np.concatenate([self.F[:, [0, 1]], self.F[:, [1, 2]], self.F[:, [2, 0]]]), 1); ue, c = np.unique(e, axis=0, return_counts=True); b = ue[c == 1]; pts = []
        for i, j in b:
            n = max(2, int(np.ceil(np.linalg.norm(self.V[j] - self.V[i]) / step)) + 1); w = np.linspace(0, 1, n)[:, None]; pts.append(self.V[i] * (1 - w) + self.V[j] * w)
        self.open = cKDTree(np.concatenate(pts)) if len(b) else None; self.open_tol = tol; return int(len(b))

    def nearest(self, P, k=8):
        P = P.astype(np.float64); out_c = np.zeros_like(P); out_n = np.zeros_like(P); out_d = np.zeros(len(P))
        for s in range(0, len(P), 4000):
            p = P[s:s + 4000]; kk = min(k, len(self.V)); nn = self.tv.query(p, k=kk)[1].reshape(len(p), -1)
            cand = np.concatenate([self.inc[nn].reshape(len(p), -1), self.tc.query(p, k=min(k, len(self.F)))[1].reshape(len(p), -1)], 1)
            ok = cand >= 0; f = np.where(ok, cand, 0); t = self.F[f]; a, b, c = self.V[t[..., 0]], self.V[t[..., 1]], self.V[t[..., 2]]; q = p[:, None, :]
            ab, ac, ap = b - a, c - a, q - a; d00 = (ab * ab).sum(-1); d01 = (ab * ac).sum(-1); d11 = (ac * ac).sum(-1); d20 = (ap * ab).sum(-1); d21 = (ap * ac).sum(-1)
            den = d00 * d11 - d01 * d01; good = den > 1e-30; den = np.where(good, den, 1.0); v = (d11 * d20 - d01 * d21) / den; w = (d00 * d21 - d01 * d20) / den; u = 1 - v - w
            ins = good & (u >= 0) & (v >= 0) & (w >= 0); best = np.where(ins[..., None], np.stack([u, v, w], -1), 0.0); bd = np.where(ins, ((q - (a + v[..., None] * ab + w[..., None] * ac)) ** 2).sum(-1), np.inf)
            for (i, j, x, y) in ((0, 1, a, b), (1, 2, b, c), (2, 0, c, a)):
                e = y - x; tt = np.clip(((q - x) * e).sum(-1) / np.maximum((e * e).sum(-1), 1e-30), 0, 1); dd = ((q - (x + tt[..., None] * e)) ** 2).sum(-1)
                take = (~ins) & (dd < bd); bc = np.zeros(tt.shape + (3,)); bc[..., i] = 1 - tt; bc[..., j] = tt
                best = np.where(take[..., None], bc, best); bd = np.where(take, dd, bd)
            bd = np.where(ok, bd, np.inf); m = bd.argmin(1); r = np.arange(len(p)); tb = t[r, m]; bb = best[r, m]
            cl = (self.V[tb] * bb[..., None]).sum(1); nr = unit((self.N[tb] * bb[..., None]).sum(1)); d = np.sqrt(bd[r, m])
            sg = np.where(((p - cl) * nr).sum(1) >= 0, 1.0, -1.0)
            if self.open is not None: sg = np.where(self.open.query(cl)[0] < self.open_tol, 1.0, sg)
            if self.under_reach is not None: sg = np.where(d > self.under_reach, 1.0, sg)   # --underReach mm: no hair lies that deep under a scalp; the nearest skin is another part of the head
            out_c[s:s + 4000] = cl; out_n[s:s + 4000] = nr; out_d[s:s + 4000] = d * sg
        return out_c, out_n, out_d


def graph(n, T):
    e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); e = np.unique(np.sort(e, 1), axis=0)
    return e


def far_from(P, E, src):
    """Distance along the edges from the nearest of src (Dijkstra)."""
    adj = [[] for _ in range(len(P))]; L = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1)
    for (a, b), l in zip(E, L): adj[a].append((b, l)); adj[b].append((a, l))
    g = np.full(len(P), np.inf); h = [(0.0, int(s)) for s in src]
    for s in src: g[s] = 0.0
    heapq.heapify(h)
    while h:
        d, x = heapq.heappop(h)
        if d > g[x]: continue
        for y, l in adj[x]:
            if d + l < g[y]: g[y] = d + l; heapq.heappush(h, (d + l, y))
    return g


def turn(old, new, vecs):
    """Each vector turned by the least turn that takes old (unit) to new (unit)."""
    ax = np.cross(old, new); s = np.linalg.norm(ax, axis=1, keepdims=True); c = (old * new).sum(1, keepdims=True); k = ax / np.maximum(s, 1e-12)
    return np.where(s > 1e-9, vecs * c + np.cross(k, vecs) * s + k * (k * vecs).sum(1, keepdims=True) * (1 - c), vecs)


def put_in_glb(src, dst, co, no, ta):
    b = open(src, "rb").read(); jl = struct.unpack_from("<I", b, 12)[0]; J = json.loads(b[20:20 + jl]); o = 20 + jl; bl = struct.unpack_from("<I", b, o)[0]; B = bytearray(b[o + 8:o + 8 + bl])
    at = J["meshes"][0]["primitives"][0]["attributes"]
    for name, arr in (("POSITION", co), ("NORMAL", no), ("TANGENT", ta)):
        if name not in at or arr is None: continue
        ac = J["accessors"][at[name]]; bv = J["bufferViews"][ac["bufferView"]]; off = bv.get("byteOffset", 0) + ac.get("byteOffset", 0); arr = np.ascontiguousarray(arr, "<f4")
        assert ac["componentType"] == 5126 and ac["count"] == len(arr) and "byteStride" not in bv, name
        if name == "POSITION":
            was = np.frombuffer(bytes(B[off:off + arr.nbytes]), "<f4").reshape(arr.shape); ac["min"] = [float(x) for x in arr.min(0)]; ac["max"] = [float(x) for x in arr.max(0)]
        B[off:off + arr.nbytes] = arr.tobytes()
    js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
    open(dst, "wb").write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(B)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(B), 0x004E4942) + bytes(B))
    return was


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--piece", required=True); ap.add_argument("--scalp", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--scale", type=float, default=1.0); ap.add_argument("--origin", default="0,0,0"); ap.add_argument("--mm", type=float, required=True, help="mm to a unit of the scalp's frame")
    ap.add_argument("--gap", type=float, default=1.5); ap.add_argument("--ramp", type=float, default=6.0); ap.add_argument("--reach", type=float, default=30.0); ap.add_argument("--pull", type=float, default=12.0)
    ap.add_argument("--openScalp", type=int, default=0); ap.add_argument("--underReach", type=float, default=0.0); ap.add_argument("--freeBelow", type=float, default=-1e9); ap.add_argument("--mendGap", type=float, default=0.0); ap.add_argument("--mend", type=int, default=0); ap.add_argument("--glb", default=""); ap.add_argument("--scalpOutward", type=int, default=-1)
    a = ap.parse_args(); z = np.load(a.piece); co = z["co"].astype(np.float64); T = z["tri"].astype(np.int64); nf = int(z["trianglesBeforeTheRim"]); TH = T[:nf]; TR = T[nf:]
    org = np.array([float(x) for x in a.origin.split(",")]); k = a.scale * a.mm; P0 = (co - org) * k            # the piece in the scalp's frame, in mm
    S = np.load(a.scalp); surf = Surface(S["co"].astype(np.float64) * a.mm, S["tri"], None if a.scalpOutward < 0 else bool(a.scalpOutward))
    open_edges = surf.mark_open() if a.openScalp else None
    surf.under_reach = a.underReach if a.underReach > 0 else None
    hair = np.zeros(len(co), bool); hair[TH.ravel()] = True; rimonly = np.zeros(len(co), bool); rimonly[TR.ravel()] = True; rimonly &= ~hair
    E = graph(len(co), TH); cnt = {}
    for t in TH:
        for i in range(3): e = (min(t[i], t[(i + 1) % 3]), max(t[i], t[(i + 1) % 3])); cnt[e] = cnt.get(e, 0) + 1
    edge = np.zeros(len(co), bool); BE = np.array([e for e, c in cnt.items() if c == 1], np.int64).reshape(-1, 2); edge[BE.ravel()] = True
    c0, n0, d0 = surf.nearest(P0); pulled = edge & (np.abs(d0) <= a.pull) & (co[:, 1] >= a.freeBelow); free = edge & ~pulled
    # 3. the edge's move, carried in as a harmonic field
    H = np.flatnonzero(hair); loc = -np.ones(len(co), int); loc[H] = np.arange(len(H)); A = sparse.coo_matrix((np.ones(len(E) * 2), (np.r_[loc[E[:, 0]], loc[E[:, 1]]], np.r_[loc[E[:, 1]], loc[E[:, 0]]])), shape=(len(H), len(H))).tocsr()
    Lp = sparse.diags(np.asarray(A.sum(1)).ravel()) - A; isb = pulled[H]; ub = np.flatnonzero(~isb); bb = np.flatnonzero(isb); D = np.zeros((len(H), 3)); D[bb] = (c0 - P0)[H][bb]
    if len(bb) and len(ub): lu = splu(Lp[ub][:, ub].tocsc()); D[ub] = np.stack([lu.solve(-(Lp[ub][:, bb] @ D[bb][:, i])) for i in range(3)], 1)
    P = P0.copy(); P[H] += D; g = far_from(P0, E, np.flatnonzero(pulled)) if pulled.any() else np.full(len(co), np.inf); need = a.gap * np.clip(g / a.ramp, 0, 1); need[~hair] = 0
    # 4. the least gap, the push spread over the reach
    el = float(np.median(np.linalg.norm(P0[E[:, 0]] - P0[E[:, 1]], axis=1))); its = int(np.clip((a.reach / el) ** 2, 10, 600)); W = sparse.diags(1.0 / (np.asarray(A.sum(1)).ravel() + 1)) @ (A + sparse.eye(len(H))); rounds = []
    for r in range(6):
        c1, n1, d1 = surf.nearest(P); short = np.maximum(0.0, need - d1)[H]; rounds.append(dict(pointsShort=int((short > 0.05).sum()), mostShort_mm=round(float(short.max()), 2)))
        if short.max() < 0.05: break
        env = short.copy()
        for _ in range(its): env = np.maximum(short, W @ env); env[bb] = 0
        P[H] += env[:, None] * n1[H]
    # 4b (only with --mend 1; tried on Donnie's film piece at 2:49 PM MT on the 5th of December: 7 turned triangles came to 2 and 7 points went
    # under the scalp, so it is off unless asked). Triangles the move turned over: the move of their points, and of the points next to them, is meaned with their neighbours' moves
    # until none is turned; the edge points among them are laid on the scalp again and the rest kept from under it. After 6 rounds
    # the three points of each triangle still turned take one move (the mean of theirs) and the edge points among them are no longer laid
    # again, only kept from under the scalp
    tnr = lambda Q: np.cross(Q[TH[:, 1]] - Q[TH[:, 0]], Q[TH[:, 2]] - Q[TH[:, 0]]); t0n = tnr(P0); mend = []; touched = np.zeros(len(H), bool)
    for r in range(60 if a.mend else 0):
        bad = (t0n * tnr(P)).sum(1) < 0; mend.append(int(bad.sum()))
        if not bad.any(): break
        sel = np.zeros(len(co), bool); sel[TH[bad].ravel()] = True; sl = sel[H] | ((A @ sel[H].astype(np.float64)) > 0); touched |= sl
        Dh = (P - P0)[H]; Dh[sl] = (W @ Dh)[sl]
        if r >= 6:   # meaning alone has not untangled them: the three points of each turned triangle take one move, the mean of theirs
            for t in TH[bad]: Dh[loc[t]] = Dh[loc[t]].mean(0)
        P[H] = P0[H] + Dh; idx = H[sl]; cm, nm, dm = surf.nearest(P[idx]); pe = pulled[idx]
        if r < 6: P[idx[pe]] = cm[pe]
        else: P[idx[pe]] += np.maximum(0.0, -dm[pe])[:, None] * nm[pe]
        # the points the mend touches are held off the scalp by --mendGap at most (the full gap's push is what turned thin triangles over)
        sh = np.maximum(0.0, np.minimum(need[idx], a.mendGap) - dm); sh[pe] = 0; P[idx] += sh[:, None] * nm
    c1, n1, d1 = surf.nearest(P)
    # 5. the rim's second ring with its edge points; normals and tangents with the surface
    if rimonly.any():
        ed = np.flatnonzero(edge); part = ed[cKDTree(P0[ed]).query(P0[rimonly])[1]]; P[rimonly] = P0[rimonly] + (P[part] - P0[part])
    gn0 = vnormals(P0, TH); gn1 = vnormals(P, TH)
    if rimonly.any(): gn0[rimonly] = gn0[part]; gn1[rimonly] = gn1[part]
    no = unit(turn(gn0, gn1, z["no"].astype(np.float64))); ta = z["ta"].astype(np.float64).copy(); ta[:, :3] = unit(turn(gn0, gn1, ta[:, :3])); cof = (P / k + org)
    stem = os.path.join(a.out, os.path.basename(a.piece)[:-4]); os.makedirs(a.out, exist_ok=True); kw = {}
    tr0 = cKDTree(co)
    for key in z.files:
        if key.startswith("edge"): kw[key] = cof[tr0.query(z[key])[1]].astype(np.float32)
    np.savez(stem + ".fit.npz", co=cof.astype(np.float32), no=no.astype(np.float32), ta=ta.astype(np.float32), uv=z["uv"], tri=z["tri"], trianglesBeforeTheRim=nf, **kw)
    glb = None
    if a.glb:
        was = put_in_glb(a.glb, stem + ".fit.glb", cof, no, ta if True else None); glb = dict(file=os.path.basename(stem + ".fit.glb"), bytes=os.path.getsize(stem + ".fit.glb"), pointsOfTheGivenGlbPartFromTheNpz_most=float(np.abs(was - z["co"]).max()))
    # measures
    pc = lambda x: [round(float(v), 2) for v in np.percentile(x, [5, 50, 95])]; hh = hair & ~edge
    tn = lambda Q: unit(np.cross(Q[TH[:, 1]] - Q[TH[:, 0]], Q[TH[:, 2]] - Q[TH[:, 0]])); flips = int(((tn(P0) * tn(P)).sum(1) < 0).sum())
    l0 = np.linalg.norm(P0[E[:, 0]] - P0[E[:, 1]], axis=1); l1 = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1)

    def scalp_out(Q):
        ps = Surface(Q, TH, True); ps.N = vnormals(Q, TH); cs, ns, ds = ps.nearest(surf.V); near = np.abs(ds) < 25
        # a scalp point counts as under the piece when its nearest place on the piece is within 25 mm and not on the piece's edge (within
        # 0.3 mm of it)
        tt = np.linspace(0, 1, 33)[None, :, None]; smp = (Q[BE[:, 0]][:, None] * (1 - tt) + Q[BE[:, 1]][:, None] * tt).reshape(-1, 3)
        on_edge = cKDTree(smp).query(cs)[0] < 0.3 if len(BE) else np.zeros(len(cs), bool); m = near & ~on_edge
        return dict(scalpPointsUnderThePiece=int(m.sum()), ofThemOutsideThePiece=int((m & (ds > 0)).sum()), ofThemOutsideByOver1mm=int((m & (ds > 1)).sum()), mostOutside_mm=round(float(ds[m].max()), 2) if m.any() else 0.0)

    said = dict(piece=os.path.basename(a.piece), scalp=dict(file=os.path.basename(a.scalp), points=int(len(surf.V)), triangles=int(len(surf.F)), normalsTurnedToFaceOut=surf.turned),
                move="q = (co - [%s]) x %s, x %s mm" % (a.origin, a.scale, a.mm), openScalp=None if open_edges is None else dict(openEdgesOfTheScalp=open_edges, rule="a point whose nearest place on the scalp is on an open edge is told as outside"), underReach_mm=a.underReach if a.underReach > 0 else None, gap_mm=a.gap, ramp_mm=a.ramp, reach_mm=a.reach, pull_mm=a.pull, freeBelow=None if a.freeBelow < -1e8 else a.freeBelow,
                points=int(len(co)), pointsOfTheHair=int(hair.sum()), pointsOnTheEdge=int(edge.sum()), edgePointsLaidOnTheScalp=int(pulled.sum()), edgePointsLeftFree=int(free.sum()),
                before=dict(edgeToTheScalp_mm_5_50_95=pc(d0[edge]), laidEdgeToTheScalp_mm_5_50_95=pc(d0[pulled]) if pulled.any() else None, restToTheScalp_mm_5_50_95=pc(d0[hh]), pointsUnderTheScalp=int((d0[hair] < 0).sum()), pointsNearerThanTheGap=int((d0[hh] < a.gap).sum()), **scalp_out(P0)),
                after=dict(edgeToTheScalp_mm_5_50_95=pc(d1[edge]), laidEdgeToTheScalp_mm_most=round(float(np.abs(d1[pulled]).max()), 3) if pulled.any() else None, restToTheScalp_mm_5_50_95=pc(d1[hh]), pointsUnderTheScalp=int((d1[hair] < -0.01).sum()), pointsShortOfTheirGapByOver_0_05mm=int(((need - d1)[hair] > 0.05).sum()), **scalp_out(P)),
                moved_mm_5_50_95_most=pc(np.linalg.norm(P - P0, axis=1)[hair]) + [round(float(np.linalg.norm(P - P0, axis=1).max()), 2)], roundsOfThePush=rounds, spreadingStepsARound=its,
                trianglesTurnedOverByTheMove=flips, turnedTrianglesByRoundOfTheMend=mend, pointsTheMendTouched=int(touched.sum()), edgesLengthAfterOverBefore_5_50_95=pc(l1 / np.maximum(l0, 1e-9)), normalsTurned_deg_50_95_most=[round(float(v), 2) for v in np.percentile(np.degrees(np.arccos(np.clip((gn0 * gn1).sum(1), -1, 1)))[hair], [50, 95, 100])], glb=glb)
    json.dump(said, open(stem + ".fit.json", "w"), indent=1); print(json.dumps(said))


if __name__ == "__main__":
    main()

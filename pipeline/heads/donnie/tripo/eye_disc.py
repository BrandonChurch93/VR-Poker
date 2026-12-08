"""eye_disc.py: the two eyeballs' dark disc given a colour and a pupil (numpy; no render).

    python3 eye_disc.py --glb donnie-head.rough.glb --out OUT.glb --iris 0.078,0.0325,0.030 --pupil-share 0.5 --report R.json
    python3 eye_disc.py --read-pupil /tmp/copy_of_the_sheet.png:519.8,363.6,14.7        # only reads a picture: where the disc's dark middle ends

What it does to each eyeball (the draws eyeball_L and eyeball_R; the head's own draw is not read or written):
  * the ball's axis is the way from its middle to the point at the top of the bulge; every point lies on a ring round it;
  * two rings are taken out: of the rings between the disc's rim and the white, and of the rings on the ball's back (--back-deg or more from the
    axis, the pole kept; a back ring counts as --back-cost), the two whose going changes the run of colour and of height from ring to ring the
    least, read on the file; and two new rings are laid inside the disc at the pupil's edge, one just inside it in the pupil's colour and one
    just outside in the iris's colour: so the counts of points and triangles of the file stay what they were;
  * the points inside the pupil take the pupil's colour; every other point as dark as the disc or darker takes the iris's colour times its own
    darkness over the disc's (the dark ring at the rim stays a dark ring); a point between the disc and the white keeps its share of white.
The pupil's edge is --pupil-share of the disc's rim, both as seen from the front (the rim: where the cube root of the rings' luma crosses half-way from disc to white; the same cube root weighs what a ring's going costs).
Nothing else in the file is touched: the material, the node, the head, the hair, the pictures.
"""
import argparse, json, sys, os, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
LUM = np.array([0.2126, 0.7152, 0.0722])

def lab(rgb_lin):
    c = np.clip(np.asarray(rgb_lin, float), 0, 1)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    x = M @ c / np.array([0.95047, 1.0, 1.08883]); f = np.where(x > 216 / 24389, np.cbrt(x), (24389 / 27 * x + 16) / 116)
    return [round(float(116 * f[1] - 16), 2), round(float(500 * (f[0] - f[1])), 2), round(float(200 * (f[1] - f[2])), 2)]

def read_pupil(spec):
    from PIL import Image
    path, nums = spec.rsplit(':', 1); cx, cy, r = [float(v) for v in nums.split(',')]
    im = np.asarray(Image.open(path).convert('RGB')).astype(float) / 255.0; lin = np.where(im <= 0.04045, im / 12.92, ((im + 0.055) / 1.055) ** 2.4); l = lin @ LUM
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]; d = np.hypot(xx - cx, yy - cy) / r
    edges = np.arange(0, 1.0001, 0.1); run = [float(np.median(l[(d >= a) & (d < b)])) for a, b in zip(edges[:-1], edges[1:])]
    dark = min(run[:3]); iris = float(np.median(run[6:9])); half = 0.5 * (dark + iris); share = None
    for i in range(len(run) - 1):
        if run[i] <= half < run[i + 1]:
            share = float(edges[i] + 0.05 + 0.1 * (half - run[i]) / (run[i + 1] - run[i])); break
    return dict(picture=path, discPx=[cx, cy, r], medianLinearLumaByTenthOfTheRadius=[round(v, 4) for v in run], pupilsLuma=round(dark, 4), irisLuma=round(iris, 4),
                pupilEndsAtShareOfTheRadius=None if share is None else round(share, 3), rule='the share of the radius where the median luma crosses half-way from the darkest of the inner three tenths to the median of tenths 7 to 9')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--glb'); ap.add_argument('--out'); ap.add_argument('--report')
    ap.add_argument('--iris', default='0.078,0.0325,0.030'); ap.add_argument('--pupil', default='0.004,0.003,0.003')
    ap.add_argument('--pupil-share', type=float, default=0.5); ap.add_argument('--edge-deg', type=float, default=0.8)
    ap.add_argument('--back-deg', type=float, default=120.0); ap.add_argument('--back-cost', type=float, default=0.01)
    ap.add_argument('--read-pupil', action='append', default=[])
    a = ap.parse_args()
    if a.read_pupil:
        rows = [read_pupil(s) for s in a.read_pupil]; print(json.dumps(rows))
        if a.report and not a.glb: json.dump(dict(tool='pipeline/heads/donnie/tripo/eye_disc.py --read-pupil', rows=rows), open(a.report, 'w'), indent=1)
        if not a.glb: return
    import glbedit
    J, B = glbedit.load(a.glb); iris = np.array([float(v) for v in a.iris.split(',')]); pup = np.array([float(v) for v in a.pupil.split(',')]); rep = {}
    for name in ('eyeball_L', 'eyeball_R'):
        m = glbedit.read(J, B, name); P = m['P']; C = m['C'].copy(); N = m['N']; T = m['T']; n0 = len(P); t0 = len(T)
        r = np.linalg.norm(P, axis=1); top = int(np.argmax(r)); ax = P[top] / r[top]; ang = np.degrees(np.arccos(np.clip(P @ ax / np.maximum(r, 1e-12), -1, 1)))
        keys = np.round(ang, 1); rings = sorted(set(keys.tolist())); ring_of = np.array([rings.index(k) for k in keys.tolist()]); assert rings[0] == 0.0 and (ring_of == 0).sum() == 1
        seg = int((ring_of == 1).sum()); lum = C[:, :3] @ LUM; rl = np.array([lum[ring_of == i].mean() for i in range(len(rings))]); rr = np.array([r[ring_of == i].mean() for i in range(len(rings))])
        old_iris = C[top, :3].copy(); li = float(old_iris @ LUM); front = [i for i in range(len(rings)) if rings[i] < 30]; lw = float(rl[front].max()); iw = int(np.argmax(rl[front]))
        # the rim: where the cube root of the rings' luma crosses half-way from the disc to the white, in degrees from the axis
        g = np.cbrt(rl); half = 0.5 * (np.cbrt(li) + np.cbrt(lw)); k = next(i for i in range(1, iw + 1) if g[i] > half); rim = rings[k - 1] + (rings[k] - rings[k - 1]) * (half - g[k - 1]) / (g[k] - g[k - 1])
        th_p = float(np.degrees(np.arcsin(a.pupil_share * np.sin(np.radians(rim)))))
        first_out = next(i for i in range(1, len(rings)) if rings[i] > th_p + a.edge_deg); assert rings[first_out] - th_p > a.edge_deg, 'no room between the pupil and the next ring'
        # the two rings to take out: among those after the first ring past the pupil and before the white, the ones whose going costs least
        cand = [i for i in range(first_out + 1, iw)] + [i for i in range(len(rings) - 1) if rings[i] >= a.back_deg]; gone = []
        def cost(i, live):
            if rings[i] >= a.back_deg: return a.back_cost
            lo = max(j for j in live if j < i); hi = min(j for j in live if j > i); f = (rings[i] - rings[lo]) / (rings[hi] - rings[lo])
            return abs(g[lo] + f * (g[hi] - g[lo]) - g[i]) / np.cbrt(lw) + abs(rr[lo] + f * (rr[hi] - rr[lo]) - rr[i]) / rr[0]
        live = list(range(len(rings))); costs = []
        for _ in range(2):
            best = min((c for c in cand if c not in gone), key=lambda i: cost(i, live)); costs.append(round(float(cost(best, live)), 5)); gone.append(best); live.remove(best)
        # colours
        t = np.clip((lum - li) / (lw - li), 0, 1); s = np.minimum(1.0, lum / li); newC = C.copy(); frontp = ang < 30
        newC[frontp, :3] = C[frontp, :3] + ((1 - t) * s)[frontp, None] * (iris - old_iris)[None, :]
        inside = ang < th_p; newC[inside, :3] = pup
        # the two new rings, on the azimuths of the first ring past the pupil, on the bulge's own height run
        u = np.cross(ax, [0, 1, 0]); u /= np.linalg.norm(u); v = np.cross(ax, u)
        def az(i): return np.arctan2(P[i] @ v, P[i] @ u)
        def ring_ids(i): ids = np.nonzero(ring_of == i)[0]; return ids[np.argsort([az(j) for j in ids])]
        inner = max(i for i in range(len(rings)) if rings[i] < th_p - a.edge_deg / 2 + 1e-9) if any(0 < rings[i] < th_p - a.edge_deg / 2 for i in range(len(rings))) else 0
        outer = ring_ids(first_out); azs = np.array([az(j) for j in outer])
        def height(th): return float(np.interp(th, [rings[i] for i in live], [rr[i] for i in live]))
        def mk(th):
            th_ = np.radians(th); d = np.cos(th_) * ax[None, :] + np.sin(th_) * (np.cos(azs)[:, None] * u[None, :] + np.sin(azs)[:, None] * v[None, :]); return d * height(th), d
        f = lambda th: (th - 0.0) / (rings[first_out] - 0.0)
        PA, dA = mk(th_p - a.edge_deg / 2); PB, dB = mk(th_p + a.edge_deg / 2)
        def nrm(th):
            w = f(th); x = (1 - w) * N[top][None, :] + w * N[outer]; return x / np.linalg.norm(x, axis=1, keepdims=True)
        CA = np.tile(np.append(pup, 1.0)[:C.shape[1]], (seg, 1)); CB = np.tile(np.append(iris, 1.0)[:C.shape[1]], (seg, 1))
        # points: drop the two rings, add the two
        keep = np.array([ring_of[i] not in gone for i in range(n0)]); remap = -np.ones(n0, int); remap[keep] = np.arange(int(keep.sum()))
        P2 = np.vstack([P[keep], PA, PB]); N2 = np.vstack([N[keep], nrm(th_p - a.edge_deg / 2), nrm(th_p + a.edge_deg / 2)]); C2 = np.vstack([newC[keep], CA, CB])
        base = int(keep.sum()); A = base + np.arange(seg); Bn = base + seg + np.arange(seg)
        def band(lo, hi, flip_like):
            out = []
            for q in range(seg):
                q2 = (q + 1) % seg; out += [[lo[q], hi[q], hi[q2]], [lo[q], hi[q2], lo[q2]]]
            return out
        def fan(c, ring):
            return [[c, ring[q], ring[(q + 1) % seg]] for q in range(seg)]
        # triangles kept: those with no point of a ring that goes and not wholly inside rings inner..first_out
        Tk = []
        for tri in T:
            rs = set(ring_of[tri].tolist())
            if rs & set(gone): continue
            if rs <= {inner, first_out}: continue
            Tk.append(remap[tri].tolist())
        new = []
        in_ids = remap[ring_ids(inner)] if inner else None; out_ids = remap[outer]
        new += fan(int(remap[top]), A) if inner == 0 else band(in_ids, A, None)
        new += band(A, Bn, None); new += band(Bn, out_ids, None)
        # the rings on each side of one that went are joined again
        for lo, hi in sorted({(max(j for j in live if j < g), min(j for j in live if j > g)) for g in gone}):
            a_, b_ = remap[ring_ids(lo)], remap[ring_ids(hi)]
            new += fan(int(b_[0]), a_) if len(b_) == 1 else fan(int(a_[0]), b_) if len(a_) == 1 else band(a_, b_, None)
        T2 = np.array(Tk + new, int)
        # every new triangle faces out of the ball
        fn = np.cross(P2[T2[:, 1]] - P2[T2[:, 0]], P2[T2[:, 2]] - P2[T2[:, 0]]); cen = P2[T2].mean(1); wrong = (fn * cen).sum(1) < 0; T2[wrong] = T2[wrong][:, [0, 2, 1]]
        m2 = dict(m); m2.update(P=P2, N=N2, C=C2, T=T2); J, B = glbedit.replace(J, B, name, m2)
        ring_iris = (np.degrees(np.arccos(np.clip(P2 @ ax / np.linalg.norm(P2, axis=1), -1, 1))) > th_p) & (np.degrees(np.arccos(np.clip(P2 @ ax / np.linalg.norm(P2, axis=1), -1, 1))) < rings[first_out] - 1e-6)
        rep[name] = dict(points=[n0, len(P2)], triangles=[t0, len(T2)], ringsDegWere=rings[:iw + 2], ringsTakenOutDeg=[rings[g] for g in sorted(gone)], theirCost=costs, rimDeg=round(float(rim), 2), pupilEdgeDeg=round(th_p, 2),
                         newRingsDeg=[round(th_p - a.edge_deg / 2, 2), round(th_p + a.edge_deg / 2, 2)], segments=seg, discWasLinear=[round(float(x), 4) for x in old_iris], discWasLab=lab(old_iris),
                         irisLinear=[round(float(x), 4) for x in iris], irisLabOfThePlainColour=lab(iris), pupilLinear=[round(float(x), 4) for x in pup], trianglesTurnedToFaceOut=int(wrong.sum()),
                         pointsRecoloured=int((np.abs(newC[keep] - C[keep]).max(1) > 1e-6).sum()))
    glbedit.save(a.out, J, B); raw = open(a.out, 'rb').read()
    out = dict(tool='pipeline/heads/donnie/tripo/eye_disc.py', read=a.glb, readSha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), wrote=a.out, sha256=hashlib.sha256(raw).hexdigest(), bytes=len(raw),
               pupilShareOfTheRim=a.pupil_share, edgeDeg=a.edge_deg, eyes=rep)
    if a.report: json.dump(out, open(a.report, 'w'), indent=1)
    print(json.dumps({k: (v if k != 'eyes' else {e: {kk: vv for kk, vv in d.items() if kk in ('points', 'triangles', 'ringsTakenOutDeg', 'rimDeg', 'pupilEdgeDeg', 'irisLabOfThePlainColour', 'trianglesTurnedToFaceOut')} for e, d in v.items()}) for k, v in out.items()}))

if __name__ == '__main__':
    main()

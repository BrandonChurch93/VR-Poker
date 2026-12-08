"""lips_point.py: where the holds' reader finds the place between the lips, read on a tier and laid at one place for both tiers (numpy).

    python3 lips_point.py --glb TIER.glb [--read-only] [--at X,Y] [--band 0.10] [--out OUT.glb] [--report x.json]

THE READING (src/scenes/men/holds.tool.ts, mouthOf; the same rule as Sal's places tool): a lip is every point that the lip's shape (mouthRollUpper,
mouthRollLower) moves more than HALF as far as the point it moves most, over every draw of the head that carries the shape; the place is midway
between the two lips' MEANS OVER POINTS, pushed forward to the foremost point of either lip. Numbers here are mm in the head's frame (the file's
own, before its root step).

WHY TWO TIERS OF ONE FACE READ APART: the mean is over points, not over skin. Film has many more points high on the upper lip and behind it (the
mouth's lining counts too) than rough has, so the two means differ though the lips stand at the same place and the shapes move them alike.
MEASURED on ca862222: film [-1.36, -90.01, 39.78], rough [0.41, -92.34, 38.79], 3.09 mm apart.

WHAT --at DOES: points whose move is within --band of the half-way mark are the ones that decide the reading. One at a time, the cheapest such
point that brings the reading nearer --at (across and up; a point that would change the foremost is never taken) has its move for that shape made
2 in 100 longer than the mark (it joins the lip) or 2 in 100 shorter (it leaves), its direction kept. Points that stand at one place (a seam) go
together. The point that moves most is never touched, so the mark stays. No rest point, UV or triangle changes. Every point changed is listed in
the report with its move before and after.
"""
import argparse, json, os, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out'); ap.add_argument('--report'); ap.add_argument('--at'); ap.add_argument('--band', type=float, default=0.10)
ap.add_argument('--margin', type=float, default=0.02); ap.add_argument('--within-mm', type=float, default=0.1); ap.add_argument('--read-only', action='store_true')
a = ap.parse_args()
J, B = glbio.load(a.glb); before = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()
SH = ('mouthRollUpper', 'mouthRollLower')
draws = []
for n in J['nodes']:
    if 'mesh' not in n: continue
    me = J['meshes'][n['mesh']]; names = me.get('extras', {}).get('targetNames', []); pr = me['primitives'][0]
    if not all(s in names for s in SH) or 'targets' not in pr: continue
    P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64) * 1000.0 + np.array(n.get('translation', [0, 0, 0])) * 1000.0
    draws.append(dict(name=n.get('name'), P=P, acc={s: pr['targets'][names.index(s)]['POSITION'] for s in SH}, D={s: glbio.acc(J, B, pr['targets'][names.index(s)]['POSITION']).astype(np.float64) * 1000.0 for s in SH}))
if not draws: sys.exit('no draw carries the two lip shapes')
P = np.concatenate([d['P'] for d in draws]); D = {s: np.concatenate([d['D'][s] for d in draws]) for s in SH}; own = np.concatenate([np.full(len(d['P']), i) for i, d in enumerate(draws)])
_, grp = np.unique(np.round(P, 3), axis=0, return_inverse=True); grp = grp.ravel()
def read(D):
    far = {s: np.linalg.norm(D[s], axis=1) for s in SH}; k = {s: (far[s] > 0) & (far[s] > far[s].max() / 2) for s in SH}
    m = (P[k[SH[0]]].mean(0) + P[k[SH[1]]].mean(0)) / 2; m[2] = max(P[k[SH[0]], 2].max(), P[k[SH[1]], 2].max()); return m, far, k
m0, far0, k0 = read(D)
facts = lambda far, k: {s: dict(points=int(k[s].sum()), mostMoveMm=round(float(far[s].max()), 3), meanMm=np.round(P[k[s]].mean(0), 3).tolist(), pointsWithin10In100OfTheMark=int((np.abs(far[s] / (far[s].max() / 2) - 1) < 0.10).sum())) for s in SH}
rep = dict(tool='lips_point.py', file=os.path.basename(a.out or a.glb), sha256Before=before, drawsThatCarryTheLipShapes=[d['name'] for d in draws], readingBeforeMm=np.round(m0, 3).tolist(), lipsBefore=facts(far0, k0))
changed = []
if a.at and not a.read_only:
    at = np.array([float(v) for v in a.at.split(',')]); D = {s: D[s].copy() for s in SH}
    for _ in range(400):
        m, far, k = read(D); r = at - m[:2]; err = float(np.linalg.norm(r))
        if err <= a.within_mm: break
        best = None
        for s in SH:
            th = far[s].max() / 2; n_ = int(k[s].sum()); mean = P[k[s]].mean(0); top = int(np.argmax(far[s])); rel = far[s] / th - 1
            cand = np.where((np.abs(rel) <= a.band) & (far[s] > 0))[0]
            for g in np.unique(grp[cand]):
                mem = np.where(grp == g)[0]
                if top in mem or np.any(far[s][mem] <= 0) or np.any(np.abs(rel[mem]) > a.band) or len(set(k[s][mem].tolist())) != 1: continue
                if any((s, int(i)) in {(c['shape'], c['point']) for c in changed} for i in mem): continue          # a point is changed once for a shape
                if P[mem, 2].max() >= m[2] - 1e-9: continue                                                          # never the foremost
                inn = bool(k[s][mem[0]]); c_ = len(mem)
                new_mean = (mean * n_ - P[mem].sum(0)) / (n_ - c_) if inn else (mean * n_ + P[mem].sum(0)) / (n_ + c_)
                e2 = float(np.linalg.norm(r - (new_mean[:2] - mean[:2]) / 2)); cost = a.margin + float(np.abs(rel[mem]).max())
                if e2 < err - 1e-6:
                    sc = (err - e2) / cost
                    if best is None or sc > best[0]: best = (sc, s, mem, inn, th)
        if best is None: break
        _, s, mem, inn, th = best; goal = th * (1 - a.margin) if inn else th * (1 + a.margin)
        for i in mem:
            was = float(far[s][i]); D[s][i] *= goal / was
            changed.append(dict(shape=s, draw=draws[int(own[i])]['name'], point=int(i - sum(len(d['P']) for d in draws[:int(own[i])])), atMm=np.round(P[i], 2).tolist(), moveWasMm=round(was, 4), moveIsMm=round(float(goal), 4), what='leaves the lip' if inn else 'joins the lip'))
    for s in SH:
        if abs(np.linalg.norm(D[s], axis=1).max() - far0[s].max()) > 1e-9: sys.exit('the most move changed')
    # written back: each shape is a sparse list (which points, how far); only the changed points' values are written
    off = 0
    for d in draws:
        n_ = len(d['P'])
        for s in SH:
            ac = J['accessors'][d['acc'][s]]; new = (D[s][off:off + n_] / 1000.0).astype(np.float32); old = (d['D'][s] / 1000.0).astype(np.float32); ch = np.where(np.abs(new - old).max(1) > 0)[0]
            if not len(ch): continue
            if 'sparse' in ac and 'bufferView' not in ac:
                sp = ac['sparse']; vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]
                idx = np.frombuffer(bytes(B), np.dtype(glbio.CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
                o_ = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); val = np.frombuffer(bytes(B), '<f4', sp['count'] * 3, o_).reshape(-1, 3).copy()
                where = {int(v): j for j, v in enumerate(idx)}
                for i in ch:
                    if int(i) not in where: sys.exit('a changed point is not in the shape\'s list')
                    val[where[int(i)]] = new[i]
                B[o_:o_ + val.nbytes] = val.tobytes(); full = np.zeros((n_, 3), np.float32); full[idx] = val
                if 'min' in ac: ac['min'] = np.minimum(full.min(0), 0).tolist() if len(idx) < n_ else full.min(0).tolist(); ac['max'] = np.maximum(full.max(0), 0).tolist() if len(idx) < n_ else full.max(0).tolist()
            else: glbio.put(J, B, d['acc'][s], new)
        off += n_
    glbio.save(a.out, J, B)
    J2, B2 = glbio.load(a.out); D2 = {s: np.concatenate([glbio.acc(J2, B2, d['acc'][s]).astype(np.float64) * 1000.0 for d in draws]) for s in SH}; m1, far1, k1 = read(D2)
    ch_mm = [abs(c['moveIsMm'] - c['moveWasMm']) for c in changed]
    rep.update(sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), atMm=at.tolist(), bandOfTheMark=a.band, readingMm=np.round(m1, 3).tolist(), offTheAskedPlaceMm=round(float(np.linalg.norm(m1[:2] - at)), 3), lips=facts(far1, k1),
               pointsChanged=len(changed), mostChangeOfAMoveMm=round(max(ch_mm), 4) if ch_mm else 0.0, changed=changed)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k_: v for k_, v in rep.items() if k_ != 'changed'}))

"""lip_loop.py: reads the inner lip loop of a tier's head file: the closed chain of edges round the mouth where a skin triangle (one that
owns texels) meets a lining triangle (the mouth's inside, not seen at rest). A measuring tool: it changes no file (numpy).

    python3 lip_loop.py --glb TIER.glb --marks own:0,lining0:N,laid:N,lining:N[,bag:N,hair:N] --faces '{"laugh":{...}}' --out loop.json

Points are welded by place (a thousandth of a mm). An edge is of the loop when a skin triangle (kinds own, laid) and a lining triangle
(kinds lining0, lining, bag) share it and its middle lies in --box (mm, the head's frame). The chains are walked; the longest closed one is
written: for each place a point row of the head draw that stands there, the rest place in mm, and the place in each face of --faces (rest
plus the sum of weight times the shape's move). The other chains' sizes are in the report.
"""
import argparse, json, os, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--marks', required=True); ap.add_argument('--faces', default='{}'); ap.add_argument('--out', required=True)
ap.add_argument('--box', default='-48,-116,-5,48,-66,45'); ap.add_argument('--draw', default='head'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, a.draw); P = np.asarray(m['P'], np.float64) * 1000; T = np.asarray(m['T']).reshape(-1, 3); S = np.asarray(m['S'], np.float64) * 1000; names = list(m['names'])
marks = [(k.split(':')[0], int(k.split(':')[1])) for k in a.marks.split(',')]; kind = np.empty(len(T), object)
for i, (k, s0) in enumerate(marks): kind[s0:(marks[i + 1][1] if i + 1 < len(marks) else len(T))] = k
skin = np.isin(kind, ['own', 'laid']); lin = np.isin(kind, ['lining0', 'lining', 'bag'])
_, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); rep = np.zeros(w.max() + 1, np.int64); rep[w[::-1]] = np.arange(len(P))[::-1]
bx = [float(x) for x in a.box.split(',')]; ed = {}
for t in range(len(T)):
    if not (skin[t] or lin[t]): continue
    for x, y in ((0, 1), (1, 2), (2, 0)):
        i, j = int(w[T[t, x]]), int(w[T[t, y]]); k = (min(i, j), max(i, j)); ed.setdefault(k, [False, False])[0 if skin[t] else 1] = True
loop_e = []
for (i, j), (s_, l_) in ed.items():
    if s_ and l_:
        mid = 0.5 * (P[rep[i]] + P[rep[j]])
        if bx[0] < mid[0] < bx[3] and bx[1] < mid[1] < bx[4] and bx[2] < mid[2] < bx[5]: loop_e.append((i, j))
nb = {}
for i, j in loop_e: nb.setdefault(i, []).append(j); nb.setdefault(j, []).append(i)
seen = set(); chains = []
for s0 in sorted(nb):
    if s0 in seen: continue
    ch = [s0]; seen.add(s0); cur = s0
    while True:
        nx = [q for q in nb[cur] if q not in seen]
        if not nx: break
        cur = nx[0]; ch.append(cur); seen.add(cur)
    chains.append((ch, ch[0] in nb[ch[-1]] and len(ch) > 2))
chains.sort(key=lambda c: -len(c[0])); ch, closed = chains[0]
faces = json.loads(a.faces); idx = {n: i for i, n in enumerate(names)}; rows = rep[np.array(ch)]
out = dict(tool='lip_loop.py', file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), draw=a.draw, marks=a.marks, boxMm=bx,
           frame='the head draw\'s own frame, mm: origin between the eyes, x to his left, y up, z forward (the file itself holds metres; the head\'s root node adds a step of 0, 0, 72 mm)',
           loop=dict(places=len(ch), closed=bool(closed), otherChains=[dict(places=len(c[0]), closed=bool(c[1])) for c in chains[1:]],
                     pointsWithThreeOrMoreLoopEdges=int(sum(1 for q in nb.values() if len(q) > 2))),
           pointRows=[int(x) for x in rows], restMm=np.round(P[rows], 3).tolist(), faces={})
for fname, sh in faces.items():
    Q = P[rows].copy()
    for n_, wt in sh.items(): Q += wt * S[idx[n_]][rows]
    out['faces'][fname] = dict(shapes=sh, placesMm=np.round(Q, 3).tolist(), boxMm=[np.round(Q.min(0), 2).tolist(), np.round(Q.max(0), 2).tolist()])
json.dump(out, open(a.out, 'w')); print(json.dumps(dict(file=out['file'], loop=out['loop'], restBoxMm=[np.round(P[rows].min(0), 2).tolist(), np.round(P[rows].max(0), 2).tolist()], faces={k: v['boxMm'] for k, v in out['faces'].items()})))

#!/usr/bin/env python3
"""skin_inside_the_opening_in_memory.py: a READER for trials held in memory (B2773 (1)). It counts the skin drawn inside the opening as
box_px_what.py does (B2686 (3)) but from the head file's triangles alone, with no still: the camera, where the head stood and the shapes
laid are read from the record of a still of the same tier, camera and face (no px of it is read) (numpy, scipy).

    python3 skin_inside_the_opening_in_memory.py --glb HEAD.glb [--json HEAD.json] --record STILL.png.record.json --box x0,y0,x1,y1
            [--run 10] [--piece 3] [--near 5.0] [--map M.png] [--out r.json]

HOW: every px of the box (x1 and y1 stand outside) is traced as held_px_trace.py traces it (the line from the camera through the px's
middle; every triangle of every draw it meets, nearest first; the page draws the nearest that turns its front or belongs to a
two-sided draw), in the head's own frame, in mm. Each px is named as box_px_what.py names it, with doubled_rows_cover.py's rules for a
pair's row, a row that lies under the skin at rest with skin close behind (not the skin) and a skin row from under the skin at rest
with no skin close behind (counted with the skin). The pieces, the opening and the runs of at most --run px of skin between two px of
the opening on a line, a column or a diagonal are box_px_what.py's own; groups of at least --piece px are counted.
WHAT IT IS NOT: the committed reading. box_px_what.py on a traced still is; this one is checked against it on files that have both
(--against WHAT.json says whether the count, the groups' boxes and every px's kind agree). It reads no colour, so it says nothing of
black, dark, pale or lit px. It changes nothing and judges nothing.
As a module: count(head, others, own, rec, box, ...) takes the head draw's points at rest (mm), its rows and its shapes' moves (mm), so
a trial can change them in memory before any file is written; count.last then holds each px's triangles for the trial's own questions.
"""
import argparse, collections, hashlib, json, os, sys
import numpy as np
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
SKIN_UNDER = 'a skin row from under the skin at rest, no skin close behind'; LINING = "the head's own lining"

def load(glb, jsn=None):
    J, B = glbio.load(glb); m = glbio.read_mesh(J, B, 'head'); others = []
    for me in J['meshes']:
        if me['name'] == 'head': continue
        pr = me['primitives'][0]; names = (me.get('extras') or {}).get('targetNames') or []
        others.append(dict(name=me['name'], P=glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000.0, T=glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int), names=names,
                           S={k: glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float) * 1000.0 for i, k in enumerate(names)}, two=bool(J['materials'][pr['material']].get('doubleSided'))))
    two = bool(J['materials'][[me for me in J['meshes'] if me['name'] == 'head'][0]['primitives'][0]['material']].get('doubleSided'))
    own = json.load(open(jsn or glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']
    return dict(P=np.asarray(m['P'], float) * 1000.0, T=np.asarray(m['T']).astype(int), S=np.asarray(m['S'], float) * 1000.0, names=list(m['names']), two=two), others, own

def count(head, others, own, rec, box, run=10, piece=3, near=5.0):
    M4 = lambda e: np.array(e, float).reshape(4, 4).T; balls = rec['eyeballsInTheRoom']; W = M4(balls['eyeball_L']['hangsOnWorld']); Wi = np.linalg.inv(W)
    shapes = dict(((rec.get('face') or {}).get('shapes') or {}), **(rec.get('eyeShapesThePageHadSetAtTheStill') or {}))
    P = head['P']; T = head['T']; names = head['names']; Q = P + sum(w * head['S'][names.index(k)] for k, w in shapes.items() if k in names); rows = np.arange(len(T))
    cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['px']
    f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
    R = Wi[:3, :3]; eye = (Wi @ np.append(cam, 1.0))[:3] * 1000.0; f, r, u = R @ f, R @ r, R @ u; sc = np.linalg.norm(f); f, r, u = f / sc, r / sc, u / sc
    x0, y0, x1, y1 = box; H, Wd = y1 - y0, x1 - x0
    gx, gy = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5); D = f + r[None, None] * (((gx / Wp) * 2 - 1) * t * Wp / Hp)[..., None] + u[None, None] * ((1 - (gy / Hp) * 2) * t)[..., None]; D /= np.linalg.norm(D, axis=2)[..., None]
    draws = [('head', Q, T, head['two'])]
    for o in others:
        Po = o['P'] + sum(w * o['S'][k] for k, w in shapes.items() if k in o['S'])
        if o['name'] in balls: Mb = Wi @ M4(balls[o['name']]['world']); Mb[:3, 3] *= 1.0; Po = (Po / 1000.0) @ Mb[:3, :3].T * 1000.0 + (Wi @ M4(balls[o['name']]['world']))[:3, 3] * 1000.0
        draws.append((o['name'], Po, o['T'], o['two']))
    hits = [[[] for _ in range(Wd)] for _ in range(H)]
    for di, (name, Pd, Td, two) in enumerate(draws):
        d = Pd - eye; z = d @ f; z = np.where(np.abs(z) < 1e-9, 1e-9, z); sx = ((d @ r) / z / (t * Wp / Hp) + 1) / 2 * Wp; sy = (1 - (d @ u) / z / t) / 2 * Hp
        tx, ty, tz = sx[Td], sy[Td], z[Td]; ok = (tz > 0).all(1) & (tx.max(1) >= x0 - 1) & (tx.min(1) <= x1 + 1) & (ty.max(1) >= y0 - 1) & (ty.min(1) <= y1 + 1)
        for i in np.nonzero(ok)[0]:
            a0 = max(x0, int(np.floor(tx[i].min() - 1.5))); a1 = min(x1 - 1, int(np.ceil(tx[i].max() + 0.5))); b0 = max(y0, int(np.floor(ty[i].min() - 1.5))); b1 = min(y1 - 1, int(np.ceil(ty[i].max() + 0.5)))
            if a1 < a0 or b1 < b0: continue
            dd = D[b0 - y0:b1 - y0 + 1, a0 - x0:a1 - x0 + 1].reshape(-1, 3); p0 = Pd[Td[i, 0]]; e1 = Pd[Td[i, 1]] - p0; e2 = Pd[Td[i, 2]] - p0; h = np.cross(dd, e2); det = h @ e1; good = np.abs(det) > 1e-12; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            s = eye - p0; uu = (h @ s) * inv; q = np.cross(s, e1); vv = (dd @ q) * inv; tt = (e2 @ q) * inv; n = np.cross(e1, e2); hit = good & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0)
            for k in np.nonzero(hit)[0]:
                yy, xx = divmod(int(k), a1 - a0 + 1); hits[b0 - y0 + yy][a0 - x0 + xx].append((float(tt[k]), di, int(i), bool(n @ dd[k] < 0)))
    # doubled_rows_cover.py's rules, on the rows the box draws
    key = {}
    for i, tr in enumerate(T): key.setdefault(tuple(sorted(tuple(np.round(P[p], 3)) for p in tr)), []).append(i)
    wind = lambda i, X=P: np.cross(X[T[i][1]] - X[T[i][0]], X[T[i][2]] - X[T[i][0]])
    pairs = [tuple(v) for v in key.values() if len(v) == 2 and wind(v[0]) @ wind(v[1]) < 0]; inpair = np.zeros(len(T), bool); pair_of = {}
    for p_ in pairs: inpair[list(p_)] = True; pair_of[p_[0]] = p_; pair_of[p_[1]] = p_
    to = lambda o: (eye - o) / np.linalg.norm(eye - o)
    def places(X, pair): t0 = X[T[pair[0]]]; mid = t0.mean(0); return [mid] + [c + 0.1 * (mid - c) for c in t0]
    def meet(X, nrm, o, d, ok):
        tri = X[T]; v0 = tri[:, 0]; e1 = tri[:, 1] - v0; e2 = tri[:, 2] - v0; h = np.cross(d, e2); det = (e1 * h).sum(1); good = ok & (np.abs(det) > 1e-12); inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
        s = o - v0; uu = (s * h).sum(1) * inv; q = np.cross(s, e1); vv = (q @ d) * inv; tt = (q * e2).sum(1) * inv; hit = good & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 1e-6)
        return (float(tt[hit].min()), int(rows[hit][np.argmin(tt[hit])])) if hit.any() else None
    nP = np.cross(P[T][:, 1] - P[T][:, 0], P[T][:, 2] - P[T][:, 0]); nQ = np.cross(Q[T][:, 1] - Q[T][:, 0], Q[T][:, 2] - Q[T][:, 0])
    def front(X, nrm, pair):
        out = []
        for o in places(X, pair):
            d = to(o); ok = nrm @ d > 0; ok[list(pair)] = False; out.append(meet(X, nrm, o, d, ok))
        return out
    drawn = {}; behind = {}
    for yy in range(H):
        for xx in range(Wd):
            hs = sorted(hits[yy][xx]); dr = next((h_ for h_ in hs if h_[3] or draws[h_[1]][3]), None); drawn[(xx, yy)] = dr
            behind[(xx, yy)] = [(h_[0] - hs[0][0], h_[1], h_[2], h_[3]) for h_ in hs if h_ is not dr][:6]
    rows_drawn = sorted({d_[2] for d_ in drawn.values() if d_ and d_[1] == 0}); under = {}; mine = set()
    for r_ in rows_drawn:
        f0 = front(P, nP, (r_, r_)); under[r_] = (min(x[0] for x in f0), max(x[0] for x in f0)) if all(f0) else None
    for p_ in {pair_of[r_] for r_ in rows_drawn if r_ in pair_of}:
        if not all(front(P, nP, p_)): continue
        fq = front(Q, nQ, p_)
        if all(fq): continue
        for o, fr in zip(places(Q, p_), fq):
            if fr is not None: continue
            d = to(o); got = meet(Q, nQ, o, -d, (nQ @ d > 0) & (rows < own) & ~inpair)
            if got and got[0] <= near: mine.update(p_); break
    kind = np.empty((H, Wd), object); rowat = np.full((H, Wd), -1)
    count.last = dict(drawn=drawn, behind=behind, draws=[d_[0] for d_ in draws], Q=Q, under=under, mine=mine, inpair=inpair, eye=eye)   # for a trial's own questions; not read here
    for (xx, yy), dr in drawn.items():
        if dr is None: kind[yy, xx] = 'no triangle'; continue
        if dr[1] != 0: kind[yy, xx] = 'another draw: ' + draws[dr[1]][0]; continue
        r_ = dr[2]; rowat[yy, xx] = r_
        if r_ in mine: kind[yy, xx] = "a pair's row"; continue
        if under[r_] is not None:
            bh = [b for b in behind[(xx, yy)] if b[1] == 0 and b[3] and b[2] < own and not inpair[b[2]] and round(b[0], 2) <= near]
            if bh: kind[yy, xx] = 'a row that lies under the skin at rest'; continue
            if r_ < own: kind[yy, xx] = SKIN_UNDER; continue
        kind[yy, xx] = LINING if r_ >= own else "the skin's back" if not dr[3] else 'the skin'
    sk = (kind == 'the skin') | (kind == SKIN_UNDER); grid = ~sk & (kind != 'no triangle'); lab, n = ndimage.label(grid, structure=np.ones((3, 3), int)); best = None
    for i in range(1, n + 1):
        m_ = lab == i; c = int(m_.sum())
        if c < piece: continue
        ks = set(kind[m_])
        if (LINING in ks or any(k.startswith('another draw') for k in ks)) and (best is None or c > best[0]): best = (c, i)
    out = dict(pxOfTheBox=H * Wd, kinds=dict(collections.Counter(kind.reshape(-1)).most_common()), theOpening=None, px=0, groups=[], pxInSmallerGroupsNotCounted=0, rowsWithTheMostPx={})
    if best is None: return out, kind, rowat, None
    op = lab == best[1]; ys, xs = np.nonzero(op); out['theOpening'] = dict(px=best[0], box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1]); hit = np.zeros_like(op)
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        for y, x in zip(ys, xs):
            cells = []
            for k in range(1, run + 2):
                xx, yy = x + dx * k, y + dy * k
                if not (0 <= xx < Wd and 0 <= yy < H): cells = None; break
                if op[yy, xx]: break
                if not sk[yy, xx] or k > run: cells = None; break
                cells.append((yy, xx))
            for c in cells or []: hit[c] = True
    lb, m = ndimage.label(hit, structure=np.ones((3, 3), int)); cnt = collections.Counter(); keep = np.zeros_like(hit)
    for i in range(1, m + 1):
        gy_, gx_ = np.nonzero(lb == i)
        if len(gy_) < piece: out['pxInSmallerGroupsNotCounted'] += len(gy_); continue
        keep[gy_, gx_] = True; cnt.update(str(int(v)) for v in rowat[gy_, gx_])
        out['groups'].append(dict(px=len(gy_), box=[int(gx_.min()) + x0, int(gy_.min()) + y0, int(gx_.max()) + x0 + 1, int(gy_.max()) + y0 + 1], rowsWithTheMostPx=dict(collections.Counter(str(int(v)) for v in rowat[gy_, gx_]).most_common(5))))
    out['groups'].sort(key=lambda g: -g['px']); out['px'] = int(keep.sum()); out['rowsWithTheMostPx'] = dict(cnt.most_common(8))
    return out, kind, rowat, keep

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json'); ap.add_argument('--record', required=True); ap.add_argument('--box', required=True); ap.add_argument('--run', type=int, default=10)
    ap.add_argument('--piece', type=int, default=3); ap.add_argument('--near', type=float, default=5.0); ap.add_argument('--map'); ap.add_argument('--against'); ap.add_argument('--out'); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; rec = json.load(open(a.record)); head, others, own = load(a.glb, a.json); out, kind, rowat, keep = count(head, others, own, rec, box, a.run, a.piece, a.near)
    out = dict(tool='pipeline/heads/donnie/tripo/skin_inside_the_opening_in_memory.py', head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()),
               record=dict(file=os.path.basename(a.record), ofTheHeadFile=rec['head']['sha256'], tier=rec['tier'], camera=rec['camera'], face=(rec.get('face') or {}).get('shapes')), box=box, runsOfAtMostPx=a.run, groupsOfAtLeastPx=a.piece, nearMm=a.near, trianglesThatOwnTexels=own, **out)
    if a.against:
        w = json.load(open(a.against)); d = w['skinDrawnInsideTheOpening']; theirs = collections.Counter({k: v['px'] for k, v in w['kinds'].items()})
        out['againstBoxPxWhat'] = dict(file=os.path.basename(a.against), ofTheHeadFile=w['head']['sha256'], sameHeadFile=w['head']['sha256'] == out['head']['sha256'], itsPx=d['px'], thisPx=out['px'], itsGroups=[[g['px']] + g['box'] for g in d['groups']], theseGroups=[[g['px']] + g['box'] for g in out['groups']],
                                       groupsTheSame=[[g['px']] + g['box'] for g in d['groups']] == [[g['px']] + g['box'] for g in out['groups']], itsKinds=dict(theirs), kindsTheSame=dict(theirs) == out['kinds'])
    if a.map:
        from PIL import Image
        col = {'the skin': (200, 200, 200), SKIN_UNDER: (110, 110, 230), LINING: (60, 60, 160), "a pair's row": (220, 40, 40), 'a row that lies under the skin at rest': (240, 160, 0), "the skin's back": (160, 0, 160), 'no triangle': (0, 0, 0)}
        m = np.zeros(kind.shape + (3,), np.uint8)
        for (yy, xx), k in np.ndenumerate(kind): m[yy, xx] = col.get(k, (0, 150, 60))
        if keep is not None: m[keep] = (255, 255, 0)
        Image.fromarray(m).save(a.map)
    if a.out: json.dump(out, open(a.out, 'w'), indent=1)
    print(json.dumps({k: out[k] for k in ('px', 'pxInSmallerGroupsNotCounted', 'theOpening', 'kinds')}), [[g['px']] + g['box'] for g in out['groups']], json.dumps(out.get('againstBoxPxWhat', {}))[:600])

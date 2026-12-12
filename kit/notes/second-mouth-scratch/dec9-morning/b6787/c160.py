#!/usr/bin/env python3
# c160.py <base film> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <trial film> <page_c140.film.log>
# B6787 (1): by file and by sum. No draw, no make, no trace. Writes nothing. It meets nothing.
# It runs c156.py to the letter up to its line "res = []" (so c125's read of the base film, the lay, the lamps, the sum, the
# control G1, and c156's WRAP and FELT terms as read from src/world/lights.ts at bcbbbe7c, no number named anew).
# CONTROL FIRST: c156 stops there if G1 is not HELD.
# Then: (a) what c140's log says of the face its still sets (lines that carry weights; the row's title); the face is taken
# from c124's log (the same test's still on the base film) and that is SAID as taken, not read from c140;
# (b) the trial film read alone: its head's places and triangles against the base's, its stored NORMAL, and its OWN normal at
# the still = the stored NORMAL plus each shape's NORMAL step times that shape's weight, made one long per point (as three.js
# does for a file with steps: objectNormal += step * weight, then normalize);
# (c) at row 1's skin px: the page's Lum base (c124 "first") > trial (c140 "p3 block first"); the sum alone, with WRAP, with
# FELT at its most, with both, base's stored normal > trial's own normal; the score at both ends, as c156 scored.
import sys, re, struct, json
import numpy as np
TRIAL, LOG140 = sys.argv[7], sys.argv[8]
SRC6 = open('/tmp/l99/c156.py').read().split('\n')
a6 = [k for k, s in enumerate(SRC6) if s.startswith('import sys')][0]; b6 = [k for k, s in enumerate(SRC6) if s.startswith('res = []')][0]
exec('\n'.join(SRC6[a6:b6]))
# (a) the face
log140 = rd(LOG140); pr140 = [s.split('] film probe ', 1)[1] for s in log140 if '] film probe ' in s]
wts = draws['head']['w']
out('(a) THE FACE: c140\'s log: lines that carry weights %d; probe lines %d; lines whose title says "laugh\'s peak" %d (c124\'s log: %d). So c140\'s log does not print the face its still sets. TAKEN, not read from c140: the head\'s weights of c124\'s log (the same row\'s still on the base film): %d not 0: %s' % (
    sum(1 for s in log140 if 'weights not 0' in s), len(pr140), sum(1 for s in log140 if "laugh's peak" in s), sum(1 for s in log if "laugh's peak" in s),
    len(wts), ', '.join('%s=%.3f' % (k, v) for k, v in sorted(wts.items(), key=lambda kv: -abs(kv[1]))[:8]) + (' ... %d more' % (len(wts) - 8) if len(wts) > 8 else '')))
mb = [re.match(r'^p3 block first: ([0-9a-f]+)$', s) for s in pr140]; mb = [m for m in mb if m and len(m.group(1)) == BW * BH * 6]
if len(mb) != 1: out('c140\'s log: %d blocks "p3 block first" of the box\'s size; stopped' % len(mb)); done()
h_ = mb[0].group(1); blk['trial'] = np.array([int(h_[k:k + 2], 16) for k in range(0, len(h_), 2)], dtype=float).reshape(BH, BW, 3) @ W709
# (b) the trial film
keepJ, keepBIN = J, BIN
raw_ = open(TRIAL, 'rb').read(); jl_ = struct.unpack('<I', raw_[12:16])[0]; J = json.loads(raw_[20:20 + jl_]); BIN = raw_[20 + jl_ + 8:]
nd_ = [q for q in J['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; mesh_ = J['meshes'][nd_['mesh']]; pp_ = mesh_['primitives'][0]; A_ = pp_['attributes']
tP0 = acc(A_['POSITION']).copy(); tP1 = tP0.copy(); tN = acc(A_['NORMAL']).copy(); tNs = tN.copy(); names_ = mesh_.get('extras', {}).get('targetNames', []); used = []; nsteps = 0
for k_, t_ in enumerate(pp_.get('targets', [])):
    nsteps += 1 if 'NORMAL' in t_ else 0
    if k_ < len(names_) and names_[k_] in wts:
        if 'POSITION' in t_: tP1 += wts[names_[k_]] * acc(t_['POSITION'])
        if 'NORMAL' in t_:
            d_ = acc(t_['NORMAL']); tNs += wts[names_[k_]] * d_; used.append((names_[k_], wts[names_[k_]], int((np.abs(d_).max(axis=1) > 0).sum())))
ttri = acc(pp_['indices']).astype(int).reshape(-1, 3); J, BIN = keepJ, keepBIN
same_n = len(tP0) == len(P0) and len(ttri) == len(tri)
if not same_n: out('(b) THE TRIAL FILM: head %d points, %d triangles; the base %d, %d. Not the same counts: the lay of the base does not stand for it; stopped' % (len(tP0), len(ttri), len(P0), len(tri))); done()
unit = lambda N: N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-30)
NS0 = unit(tN); NS = unit(tNs); a_st = dg(N0, NS0); a_own = dg(N0, NS); a_step = dg(NS0, NS)
out('(b) THE TRIAL FILM %s: head %d points, %d triangles, as the base; triangles the same: %s; rest places apart at most %.4f mm; places at the still (with the taken weights) apart at most %.4f mm. Shapes that carry a NORMAL: %d of %d; of them with a weight not 0 at the still: %s' % (
    TRIAL.split('/')[-1], len(tP0), len(ttri), 'YES' if np.array_equal(ttri, tri) else 'NO', float(np.abs(tP0 - P0).max()) * 1000, float(np.abs(tP1 - P1).max()) * 1000, nsteps, len(pp_.get('targets', [])),
    '; '.join('%s weight %.3f, rows with a step %d' % u for u in used) if used else 'none'))
out('(b) NORMALS, the trial against the base\'s stored: the trial\'s stored differs over 0.01 degrees at %d points (most %.1f); the trial\'s own at the still differs at %d points (most %.1f, mean of those %.1f); the steps alone turn %d points' % (
    int((a_st > 0.01).sum()), float(a_st.max()), int((a_own > 0.01).sum()), float(a_own.max()), float(a_own[a_own > 0.01].mean()) if (a_own > 0.01).any() else 0.0, int((a_step > 0.01).sum())))
geo_ok = np.array_equal(ttri, tri) and float(np.abs(tP1 - P1).max()) < 1e-5
if not geo_ok: out('(b) NOTE: the trial\'s places or triangles are not the base\'s to 0.01 mm: the px below are laid by the BASE\'s lay; what follows is weaker for it')
# (c) the px
res = []; K = np.pi * 0.140 * YL
for x, y, r in rows:
    f = front(x + 642 + 0.5, y + 0.5); z, nm, t, w = f; i = tri[t]
    rest = w[0] * P0[i[0]] + w[1] * P0[i[1]] + w[2] * P0[i[2]]
    def on(N):
        v = w[0] * N[i[0]] + w[1] * N[i[1]] + w[2] * N[i[2]]; return v / np.linalg.norm(v)
    n1 = NM @ on(NS); n1 = n1 / np.linalg.norm(n1); E1 = light(r['G'], n1, 'A')[0]
    F0 = felt(r['G'], r['n0'], on(N0), rest); F1 = felt(r['G'], n1, on(NS), rest); W0 = light_wrap(r['G'], r['n0']); W1 = light_wrap(r['G'], n1)
    res.append(dict(x=x, y=y, p0=L('first', x, y), p1=L('trial', x, y), pt=L('turned', x, y), E0=r['E0'], E1=E1, W0=W0, W1=W1, T0=W0 + K * F0['share'], T1=W1 + K * F1['share'],
                    Fo0=r['E0'] + K * F0['share'], Fo1=E1 + K * F1['share'], F0=F0, F1=F1, a01=ang(r['n0'], n1), a1t=ang(n1, r['n_turned']), ny0=float(r['n0'][1]), ny1=float(n1[1]),
                    steps=sum(1 for v in i if a_step[v] > 0.01)))
pred = lambda q, a, b: q['p0'] * (q[b] / q[a]) ** (1 / 2.2) if q[a] > 0 else float('nan')
for q in res:
    if q['x'] < 256: continue
    out('+x END px %d,%d: the page, base %.0f > trial %.0f (c124\'s turned %.0f). Points with a step %d of 3. Base stored to trial\'s own %.1f degrees; trial\'s own to c125\'s turned %.1f. Normal\'s y %.3f > %.3f. hfFelt %.3f > %.3f, hfDownCap %.3f > %.3f, share %.4f > %.4f. Sum alone %.4f > %.4f says %.0f; WRAP says %.0f; FELT at most says %.0f; both say %.0f' % (
        q['x'], q['y'], q['p0'], q['p1'], q['pt'], q['steps'], q['a01'], q['a1t'], q['ny0'], q['ny1'], q['F0']['fe'], q['F1']['fe'], q['F0']['dc'], q['F1']['dc'], q['F0']['share'], q['F1']['share'],
        q['E0'], q['E1'], pred(q, 'E0', 'E1'), pred(q, 'W0', 'W1'), pred(q, 'Fo0', 'Fo1'), pred(q, 'T0', 'T1')))
def score(sel, a, b):
    mv = [q for q in sel if abs(q['p1'] - q['p0']) >= 3]; ok = sum(1 for q in mv if (q['p1'] > q['p0']) == (q[b] > q[a]))
    er = np.mean([abs(pred(q, a, b) - q['p1']) for q in sel]) if sel else float('nan')
    return '%d of %d px that move 3 Lum or more go the page\'s way; mean miss %.1f Lum over %d px' % (ok, len(mv), er, len(sel))
for nm_, sel in (('+x END', [q for q in res if q['x'] >= 256]), ('LOW END', [q for q in res if q['x'] <= 142])):
    mv = [q for q in sel if abs(q['p1'] - q['p0']) >= 3]
    out('%s, %d skin px: the page base > trial: mean %.1f > %.1f; darker on the trial at %d, lighter at %d, within 3 Lum at %d; points with a step: %d px hold one or more; mean turn base stored to trial\'s own %.1f degrees' % (
        nm_, len(sel), np.mean([q['p0'] for q in sel]) if sel else 0, np.mean([q['p1'] for q in sel]) if sel else 0, sum(1 for q in mv if q['p1'] < q['p0']), sum(1 for q in mv if q['p1'] > q['p0']),
        len(sel) - len(mv), sum(1 for q in sel if q['steps']), np.mean([q['a01'] for q in sel]) if sel else 0))
    out('%s, the sum alone: %s' % (nm_, score(sel, 'E0', 'E1')))
    out('%s, with WRAP: %s' % (nm_, score(sel, 'W0', 'W1')))
    out('%s, with FELT at its most: %s' % (nm_, score(sel, 'Fo0', 'Fo1')))
    out('%s, with WRAP and FELT at its most: %s' % (nm_, score(sel, 'T0', 'T1')))
    out('%s, the felt share by itself (the same way as the page): %d of %d; the other way: %d; no change of share: %d; mean share %.4f > %.4f' % (
        nm_, sum(1 for q in mv if (q['p1'] > q['p0']) == (q['F1']['share'] > q['F0']['share']) and q['F1']['share'] != q['F0']['share']), len(mv),
        sum(1 for q in mv if (q['p1'] > q['p0']) != (q['F1']['share'] > q['F0']['share']) and q['F1']['share'] != q['F0']['share']), sum(1 for q in mv if q['F1']['share'] == q['F0']['share']),
        np.mean([q['F0']['share'] for q in sel]) if sel else 0, np.mean([q['F1']['share'] for q in sel]) if sel else 0))
out('WHAT THIS CANNOT SAY: the face of c140\'s still (its log prints none; c124\'s weights are taken); hfShadow and the lamp\'s level (both at 1, their most, so the size is a bound); any shadow map; the mirror light; whether the page\'s px on the trial is the same triangle as on the base (the lay is the base\'s); what else differs between c124\'s page and c140\'s page besides the film.')
out('This read meets nothing: a sum by file, not a draw. It moves no line of the NOT MET list. Nothing is called a cause.')
done()

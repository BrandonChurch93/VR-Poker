#!/usr/bin/env python3
"""SCRATCH t2_dots7.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4, the far dots, rough: a read of depth by files. Words and bar pushed first: b6018/dots7.words.txt. Nothing is written; no make, no draw, no bar.
t2_dots5.py's own lines down to its names (the laying, owner(), bary()) are run as they lie. Then, per dot px and control px:
 (1) as the files lie: the hidden triangles (no skin; facing the eye) that cover a sample place: least height on the page, mm behind the skin
     at the sample, slope in mm a px;
 (2) all corners laid on a grid of 1/16 px, and of 1/256 px (nearest): the owner of each sample again; the px counts if an owner is no skin;
 (3) the owner's colour in the flat-colour still beside the colour one sample of four would need."""
import sys, io, json, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots7'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, kind, FAR, part, px_of, dP, dotcol, WAYS, owner, bary, argv = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'px_of', 'dP', 'dotcol', 'WAYS', 'owner', 'bary', 'argv'))
def hidden(F, S, X, Y, zskin):
    out = []
    def scan(Sx, I, lab, kd):
        A, B, C = Sx[I[:, 0]], Sx[I[:, 1]], Sx[I[:, 2]]; lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
        ar = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        for k in np.flatnonzero((hi[:, 0] >= X) & (lo[:, 0] <= X) & (hi[:, 1] >= Y) & (lo[:, 1] <= Y) & (ar * F['sign'] > 1e-12)):
            if kd is not None and kd[k] == 2: continue
            w = bary(A[k], B[k], C[k], X, Y)
            if (w < 0).any(): continue
            z = 1 / (w / np.array([A[k, 2], B[k, 2], C[k, 2]])).sum(); sides = [np.linalg.norm(A[k, :2] - B[k, :2]), np.linalg.norm(B[k, :2] - C[k, :2]), np.linalg.norm(C[k, :2] - A[k, :2])]
            M = np.array([[A[k, 0], A[k, 1], 1], [B[k, 0], B[k, 1], 1], [C[k, 0], C[k, 1], 1]]); ab = np.linalg.solve(M, np.array([A[k, 2], B[k, 2], C[k, 2]]))
            out.append(dict(lab=lab, k=int(k), parts=(' '.join(str(int(part[q])) for q in I[k]) if lab == 'head' else ''), h=abs(ar[k]) / max(sides), behind=(z - zskin) * 1000, slope=np.hypot(ab[0], ab[1]) * 1000))
    scan(S, T, 'head', kind)
    for nm, (St, It) in zip(F['tnames'], F['teeth']): scan(St, It, nm, None)
    return out
def points_to(need):
    r, g, b = need
    if g > 200 and r < 200 and b < 200: return 'teeth_lower'
    if r > 200 and g > 200 and b > 200: return 'part 5'
    if r > 200 and b > 200 and g < 200: return 'part 4'
    if r > 200 and g < 200 and b < 200: return 'teeth_upper'
    return '?'
def named(o):
    if o['lab'] != 'head': return o['lab']
    p = [int(part[q]) for q in o['pts']]; return 'part %d' % max(p)
GR = (16, 256); tot = {(g, w, what): [0, 0, 0] for g in GR for w in WAYS for what in ('dot', 'control')}  # px, px named, px named with the colour pointed to
for tick in sorted(px_of):
    F = FAR[tick]; J = json.load(open('%s/rough.pose.on.%d.json' % (argv[4], tick))); F['tnames'] = [q['name'] for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')]
    S = F['px'](F['W'] + dP @ F['M'].T); dots = [(x, y) for w, x, y in px_of[tick] if w == 'dot']; ds = set(dots)
    ctl = [((x + 3, y) if (x + 3, y) not in ds else (x - 3, y)) for x, y in dots]
    LAID = {}
    for gq in GR:
        S2 = S.copy(); S2[:, :2] = np.round(S[:, :2] * gq) / gq; F2 = dict(F); F2['teeth'] = []
        for St, It in F['teeth']:
            St2 = St.copy(); St2[:, :2] = np.round(St[:, :2] * gq) / gq; F2['teeth'].append((St2, It))
        LAID[gq] = (F2, S2)
    for what, lst in (('dot', dots), ('control', ctl)):
        for x, y in lst:
            dc = dotcol.get((tick, x, y)) if what == 'dot' else None; want = points_to(dc[2]) if dc else None
            print('tick %d, %s px %d,%d%s' % (tick, what, x, y, (': one sample of four would be %s, which points to %s' % (dc[2], want)) if dc else ''))
            seen = {}
            for way, SP in WAYS.items():
                for sx, sy in SP:
                    z, o = owner(F, S, x + sx, y + sy)
                    for h in hidden(F, S, x + sx, y + sy, z):
                        key = (h['lab'], h['k']); e = seen.setdefault(key, dict(h, n=0)); e['n'] += 1; e['behind'] = min(e['behind'], h['behind'])
            if not seen: print('   (1) as the files lie: no hidden triangle that faces the eye covers a sample place (8 places)')
            for (lab, k), e in sorted(seen.items(), key=lambda kv: kv[1]['behind'])[:6]:
                print('   (1) hidden: %s triangle %d%s: at %d of 8 places, least height %.3f px, at least %.2f mm behind the skin, slope %.1f mm a px' % (lab, k, (' parts ' + e['parts']) if e['parts'] else '', e['n'], e['h'], e['behind'], e['slope']))
            if len(seen) > 6: print('   (1) and %d more, farther behind' % (len(seen) - 6))
            for gq in GR:
                F2, S2 = LAID[gq]
                for way, SP in WAYS.items():
                    hit = []
                    for sx, sy in SP:
                        z, o = owner(F2, S2, x + sx, y + sy)
                        if o is not None and not (o['lab'] == 'head' and o['kind'] == 2): hit.append((sx, sy, o))
                    r = tot[(gq, way, what)]; r[0] += 1; r[1] += 1 if hit else 0
                    ok = bool(hit) and want is not None and all(named(o) == want for _, _, o in hit); r[2] += 1 if ok else 0
                    if hit: print('   (2) grid 1/%d px, samples %s: owner no skin at %d of 4: %s%s' % (gq, way, len(hit), '; '.join('%.3f %.3f %s triangle %d (%s)' % (sx, sy, o['lab'], o['k'], named(o)) for sx, sy, o in hit), (' -> the colour pointed to: %s' % ('yes' if ok else 'NO')) if want else ''))
print('== THE COUNTS')
for gq in GR:
    for way in WAYS:
        d, c = tot[(gq, way, 'dot')], tot[(gq, way, 'control')]; holds = d[1] >= 7 and d[1] > c[1] and d[2] == d[1]
        print('grid 1/%d px, samples %s: dot px named %d of %d (with the colour pointed to %d); control px named %d of %d -> the bar: %s' % (gq, way, d[1], d[0], d[2], c[1], c[0], 'met' if holds else 'NOT MET'))

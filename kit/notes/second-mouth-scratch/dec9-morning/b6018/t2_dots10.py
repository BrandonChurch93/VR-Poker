#!/usr/bin/env python3
"""SCRATCH t2_dots10.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
Line 4: the thin triangles dots9.out names, their shape in the world as posed and on the page. Words first: b6018/dots10.words.txt. No bar. Nothing is written."""
import sys, io, json, base64, contextlib, numpy as np
src = open('/tmp/l30/t2_dots5.py').read(); src = src[src.index('import sys, io, json'):src.index("names = {2: 'skin'")]
ns = {'__name__': 'dots10'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots5.py', 'exec'), ns)
P0, T, FAR, part, dP, argv = (ns[k] for k in ('P0', 'T', 'FAR', 'part', 'dP', 'argv'))
NAMED = {40: [('teeth_lower', 224), ('teeth_lower', 225)], 71: [('head', 11810), ('head', 11812)], 100: [('head', 11739), ('head', 11590)], 125: [('head', 11837), ('head', 11838), ('head', 11590)]}
dec = lambda s, ty: np.frombuffer(base64.b64decode(s), ty)
def shape(W3, S2):
    s3 = sorted(np.linalg.norm(W3[i] - W3[(i + 1) % 3]) * 1000 for i in range(3)); n = np.cross(W3[1] - W3[0], W3[2] - W3[0]); a3 = np.linalg.norm(n) / 2 * 1e6
    s2 = sorted(np.linalg.norm(S2[i, :2] - S2[(i + 1) % 3, :2]) for i in range(3)); a2 = abs((S2[1, 0] - S2[0, 0]) * (S2[2, 1] - S2[0, 1]) - (S2[1, 1] - S2[0, 1]) * (S2[2, 0] - S2[0, 0])) / 2
    return s3, 2 * a3 / s3[2], s2, 2 * a2 / s2[2], n / max(np.linalg.norm(n), 1e-18)
for tick, lst in NAMED.items():
    F = FAR[tick]; J = json.load(open('%s/rough.pose.on.%d.json' % (argv[4], tick))); eye = np.array(J['eye'], float); Wh = F['W'] + dP @ F['M'].T; S = F['px'](Wh)
    tw = {q['name']: (dec(q['world'], np.float32).reshape(-1, 3).astype(float), dec(q['index'], np.uint32).reshape(-1, 3).astype(int)) for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')}
    for lab, k in lst:
        if lab == 'head': W3 = Wh[T[k]]; S2 = S[T[k]]; pts = ' '.join(str(int(q)) for q in T[k]); pp = 'part ' + ' '.join(str(int(part[q])) for q in T[k])
        else: Wt, It = tw[lab]; W3 = Wt[It[k]]; S2 = F['px'](W3); pts = ' '.join(str(int(q)) for q in It[k]); pp = lab
        s3, h3, s2, h2, n = shape(W3, S2); ray = W3.mean(0) - eye; ray /= np.linalg.norm(ray); ang = 90 - np.degrees(np.arccos(abs(float(n @ ray))))
        print('tick %d, %s triangle %d (%s; points %s): in the world as posed sides %.2f %.2f %.2f mm, least height %.2f mm; on the page sides %.2f %.2f %.2f px, least height %.3f px; its face %.2f degrees from edge-on to the eye' % (tick, lab, k, pp, pts, *s3, h3, *s2, h2, ang))

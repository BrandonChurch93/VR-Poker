#!/usr/bin/env python3
# c134.py <the base film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <the trial film glb>
# B6650: by file and by sum, before the draw. No draw, no fit. Writes nothing. See c134.words.txt.
# The trial is my fit run on Donnie's scratch film head (b6650_make.sh). This tool reads which NORMAL steps the trial's head
# rows carry, makes the trial's normals at the laugh's hold by the page's own printed weights (rest + sum of weight times
# step, made unit) and puts them, row by row, beside the base's stored normals and the probe's "turned" normals of the c124
# still: over the rows that take a step, and at row 1's px.
# It runs c132.py's own lines (which run c125.py's and c123.py's): first down to c132's read of its seventh argument's head,
# then c132's px read and its three group prints. In those prints "scratch" means THE TRIAL at the hold, and "a scratch row"
# means the trial's own row of the same number standing at the base row's rest place (to 1 micrometre).
# The sum is c123's; it leaves out the wrap term of lights.ts line 1511. Print limit as an argument.
import sys
S2 = open('/tmp/l99/c132.py').read().split('\n')
a2 = [k for k, s in enumerate(S2) if s.startswith('import sys, re')][0]; b2 = [k for k, s in enumerate(S2) if s.startswith('nd2 = ')][0]
exec('\n'.join(S2[a2:b2]))
nd2 = [q for q in J2['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; m2 = J2['meshes'][nd2['mesh']]; p2 = m2['primitives'][0]; names2 = list(m2.get('extras', {}).get('targetNames', []))
PS = acc2(p2['attributes']['POSITION']); NS = acc2(p2['attributes']['NORMAL']); NS = NS / np.maximum(np.linalg.norm(NS, axis=1, keepdims=True), 1e-30)
I2 = acc2(p2['indices']).astype(int).reshape(-1, 3)
if len(PS) != len(P0) or len(I2) != len(tri):
    out('THE TRIAL\'S HEAD IS NOT THE BASE\'S ROW FOR ROW: rows %d against %d, triangles %d against %d. Nothing more is read.' % (len(PS), len(P0), len(I2), len(tri))); done(); sys.exit(0)
part = hd['part']; ok = np.linalg.norm(PS - P0, axis=1) <= 1e-6
out('THE TRIAL: %s, %d B, sha256 %s. Its head against the base\'s, row for row: rows %d = %d; triangles the same %s; rows at the same rest place %d; stored normals apart by over 0.1 deg %d; shapes %d, with a NORMAL key %d' % (
    SCR, len(raw), hashlib.sha256(raw).hexdigest()[:8], len(PS), len(P0), 'YES' if np.array_equal(I2, np.asarray(tri).astype(int)) else 'NO', int(ok.sum()), int((dg(NS, N0) > 0.1).sum()),
    len(p2.get('targets', [])), sum(1 for t in p2.get('targets', []) if 'NORMAL' in t)))
Wh = draws['head']['w']; add = np.zeros_like(NS); said = []
for k, t in enumerate(p2.get('targets', [])):
    nmk = names2[k] if k < len(names2) else '?'
    if 'NORMAL' not in t: continue
    st = acc2(t['NORMAL']); nz = np.abs(st).max(1) > 1e-9
    if nz.any():
        said.append('%s %d (skin %d, my piece %d)' % (nmk, int(nz.sum()), int((nz & (part == 0)).sum()), int((nz & (part != 0)).sum())))
        if nmk in Wh and Wh[nmk] != 0: add += Wh[nmk] * st
out('THE TRIAL\'S SHAPES WITH A NORMAL STEP NOT 0, rows: %s' % ('; '.join(said) if said else 'none'))
NH = NS + add; NH = NH / np.maximum(np.linalg.norm(NH, axis=1, keepdims=True), 1e-30); stepped = np.abs(add).max(1) > 1e-9
NSC = NH; st_b = stepped; dS = dg(N0, NSC); dT = dg(N0, NT); dST = dg(NSC, NT)
if st_b.any():
    out('AT THE HOLD by the page\'s weights: %d trial rows take a step (marked skin %d, my piece\'s parts %d). Over them: stored to trial mean %.1f deg; stored to turned mean %.1f; trial to turned mean %.1f, median %.1f deg; within 5 deg %d, within 10 deg %d, over 20 deg %d' % (
        int(st_b.sum()), int((st_b & (part == 0)).sum()), int((st_b & (part != 0)).sum()), dS[st_b].mean(), dT[st_b].mean(), dST[st_b].mean(), float(np.median(dST[st_b])),
        int((dST[st_b] <= 5).sum()), int((dST[st_b] <= 10).sum()), int((dST[st_b] > 20).sum())))
else: out('AT THE HOLD: no trial row takes a step')
a3 = [k for k, s in enumerate(S2) if s.startswith('def px_read')][0]; b3 = [k for k, s in enumerate(S2) if s.startswith('done()')][0]
exec('\n'.join(S2[a3:b3]))
done()

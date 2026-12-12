#!/usr/bin/env python3
# c139.py <base film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <the trial film glb> <the scratch head glb> <the trial's fit report json>
# B6678 (1), by file only. No draw, no make. Writes nothing. See b6678.words.txt.
# The lip's loop is the trial's head draw's last rows (fit_mouth.py line 1580 at bcbbbe7c writes there the head's own NORMAL
# steps of the rows the loop copies). The trial does not say which input rows those are. So for each loop row this tool
# looks in the fit's input (the scratch head) for the rows whose NORMAL step is the loop row's in EVERY shape (to 0.000001),
# and says where the nearest such row stands against the loop row, whether its POSITION steps are the loop row's too, and
# whether the trial kept a skin row at that input row's rest place. For the 6 loop rows that stand at no skin row's rest
# place it prints row by row; for the other 75 it prints counts, as a check of the way.
# It runs c134.py's own lines down to its group prints (which run c132's, c125's, c123's), drops their prints, adds its own.
import sys
SC = open('/tmp/l99/c134.py').read().split('\n')
a4 = [k for k, s in enumerate(SC) if s.strip() == 'import sys'][0]; b4 = [k for k, s in enumerate(SC) if s.startswith('a3 = ')][0]
exec('\n'.join(SC[a4:b4]))
del lines[:]
n = len(P0); L = int(json.load(open(sys.argv[9]))['lipLoop']['points']); loop = np.arange(n - L, n); pc = part != 0
T = p2.get('targets', []); K = len(T)
TN = np.stack([acc2(t['NORMAL'])[loop] if 'NORMAL' in t else np.zeros((L, 3)) for t in T]); TP = np.stack([acc2(t['POSITION'])[loop] for t in T])
tsk = cKDTree(P0[~pc]); dsk, _ = tsk.query(P0[loop]); lone = dsk > 1e-6
raw = open(sys.argv[8], 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J2 = json.loads(raw[20:20 + jl]); BIN2 = raw[20 + jl + 8:]
ndi = [q for q in J2['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; mi = J2['meshes'][ndi['mesh']]; pi = mi['primitives'][0]; ni = list(mi.get('extras', {}).get('targetNames', []))
PI = acc2(pi['attributes']['POSITION']); TI = pi.get('targets', [])
same_names = (ni == names2) and len(TI) == K
IN = np.stack([acc2(t['NORMAL']) if 'NORMAL' in t else np.zeros((len(PI), 3)) for t in TI]); IP = np.stack([acc2(t['POSITION']) for t in TI])
res = []
for a in range(L):
    dn = np.abs(IN - TN[:, a][:, None, :]).max(axis=(0, 2)); cand = np.where(dn <= 1e-6)[0]; dist = np.linalg.norm(PI - P0[loop[a]], axis=1)
    if len(cand):
        j = int(cand[np.argmin(dist[cand])]); dp = float(np.abs(IP[:, j] - TP[:, a]).max()); kept = bool(tsk.query(PI[j])[0] <= 1e-6)
        res.append(dict(row=int(loop[a]), n=len(cand), j=j, mm=float(dist[j] * 1000), dp=dp, kept=kept, dn=0.0, shp=''))
    else:
        j = int(np.argmin(dn)); k = int(np.abs(IN[:, j] - TN[:, a]).max(axis=1).argmax())
        res.append(dict(row=int(loop[a]), n=0, j=j, mm=float(dist[j] * 1000), dp=float(np.abs(IP[:, j] - TP[:, a]).max()), kept=bool(tsk.query(PI[j])[0] <= 1e-6), dn=float(dn[j]), shp=names2[k] if k < len(names2) else '?'))
def cnt(R):
    return 'an input row with the same NORMAL step in every shape: %d; the nearest such at the loop row\'s own rest place (to 1 micrometre): %d; its POSITION steps the loop row\'s too (to 0.000001): %d; a skin row of the trial at that input row\'s place: %d' % (
        sum(1 for r in R if r['n']), sum(1 for r in R if r['n'] and r['mm'] <= 0.001), sum(1 for r in R if r['n'] and r['dp'] <= 1e-6), sum(1 for r in R if r['n'] and r['kept']))
A = [r for r, l in zip(res, lone) if not l]; B = [r for r, l in zip(res, lone) if l]
out('THE WAY: shapes %d in both files, the same names in the same order: %s; the loop\'s rows %d to %d; loop rows at no skin row\'s rest place: %d' % (K, 'YES' if same_names else 'NO', int(loop[0]), int(loop[-1]), int(lone.sum())))
out('THE %d LOOP ROWS THAT STAND AT A SKIN ROW\'S PLACE (a check of the way): %s' % (len(A), cnt(A)))
out('THE %d LOOP ROWS THAT STAND AT NO SKIN ROW\'S PLACE: %s' % (len(B), cnt(B)))
for r, a in [(r, a) for a, (r, l) in enumerate(zip(res, lone)) if l]:
    nzs = [(names2[k], float(np.linalg.norm(TN[k, a]))) for k in range(K) if np.abs(TN[k, a]).max() > 1e-9]
    out('LOOP ROW %d: at rest %.2f %.2f %.2f mm; the nearest skin row of the trial %.3f mm off; shapes in which it carries a NORMAL step: %d (%s). %s' % (
        r['row'], P0[r['row']][0] * 1000, P0[r['row']][1] * 1000, P0[r['row']][2] * 1000, dsk[a] * 1000, len(nzs), ', '.join('%s %.3f' % v for v in nzs),
        ('Input rows with the same step in every shape: %d; the nearest is input row %d, %.3f mm from the loop row at rest; its POSITION steps against the loop row\'s: largest difference %.6f; a skin row of the trial at that input row\'s place: %s' % (r['n'], r['j'], r['mm'], r['dp'], 'YES' if r['kept'] else 'NO'))
        if r['n'] else ('NO input row carries the same step in every shape; the nearest in step is input row %d, %.3f mm off, apart by %.6f at most (in %s)' % (r['j'], r['mm'], r['dn'], r['shp']))))
done()

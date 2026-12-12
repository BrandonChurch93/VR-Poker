#!/usr/bin/env python3
# c135.py <base film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <the trial film glb> <the scratch head glb>
# B6650, after the draw: by file and by sum. No draw, no fit. Writes nothing. See b6650.words.3.txt.
# c134 found the trial's STORED normals apart from the base's at 466 rows. The draw's change on row 1 can then come from the
# stored normals, from the shapes' steps, or both. This tool reads: where the 466 rows are, whether the trial's or the base's
# stored normal there is the fit's input's own, whether any point under row 1's px is one of them, and the lamps' sum at
# row 1's px for the base's stored normals, the trial's stored normals with NO step, and the trial at the hold.
# It runs c134.py's own lines down to its group prints (which run c132's, c125's, c123's), drops their prints, adds its own.
import sys
SC = open('/tmp/l99/c134.py').read().split('\n')
a4 = [k for k, s in enumerate(SC) if s.strip() == 'import sys'][0]; b4 = [k for k, s in enumerate(SC) if s.startswith('a3 = ')][0]
exec('\n'.join(SC[a4:b4]))
del lines[:]
d = dg(NS, N0); ch = d > 0.1; bx0 = np.array([-0.048, -0.116, -0.005]); bx1 = np.array([0.048, -0.066, 0.045]); inb = np.all((P0 >= bx0) & (P0 <= bx1), axis=1)
out('THE ROWS WHERE THE TRIAL\'S STORED NORMAL STANDS APART FROM THE BASE\'S by over 0.1 deg: %d (marked skin %d, my piece\'s parts %d); in my fit\'s box %d; apart by: mean %.1f, median %.1f, most %.1f deg; over 10 deg %d. Of them rows that take a step at the hold: %d' % (
    int(ch.sum()), int((ch & (part == 0)).sum()), int((ch & (part != 0)).sum()), int((ch & inb).sum()), d[ch].mean(), float(np.median(d[ch])), d[ch].max(), int((d[ch] > 10).sum()), int((ch & stepped).sum())))
NSt = NS.copy(); NHt = NH.copy()
raw = open(sys.argv[8], 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J2 = json.loads(raw[20:20 + jl]); BIN2 = raw[20 + jl + 8:]
ndi = [q for q in J2['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; pi = J2['meshes'][ndi['mesh']]['primitives'][0]
PI = acc2(pi['attributes']['POSITION']); NI = acc2(pi['attributes']['NORMAL']); NI = NI / np.maximum(np.linalg.norm(NI, axis=1, keepdims=True), 1e-30)
tI = cKDTree(PI); tr_in = 0; ba_in = 0; none = 0
for i in np.where(ch)[0]:
    c = tI.query_ball_point(P0[i], 1e-6)
    if not c: none += 1; continue
    if min(float(np.degrees(np.arccos(np.clip(NI[j] @ NSt[i], -1, 1)))) for j in c) <= 0.1: tr_in += 1
    if min(float(np.degrees(np.arccos(np.clip(NI[j] @ N0[i], -1, 1)))) for j in c) <= 0.1: ba_in += 1
out('OF THOSE %d ROWS, against the fit\'s input (the scratch head, whose stored normals are the other input\'s by c131): the trial\'s stored normal is an input row\'s at the same place at %d; the base\'s is at %d; no input row at the place %d' % (int(ch.sum()), tr_in, ba_in, none))
a3 = [k for k, s in enumerate(S2) if s.startswith('def px_read')][0]; b3 = [k for k, s in enumerate(S2) if s.startswith('def group')][0]
exec('\n'.join(S2[a3:b3]))
def said(nm, pxs):
    I = sorted(set(int(v) for p in pxs for v in (tri[front(p[0] + 642 + 0.5, p[1] + 0.5)[2]] if front(p[0] + 642 + 0.5, p[1] + 0.5) and front(p[0] + 642 + 0.5, p[1] + 0.5)[1] == 'head' else [])))
    g = globals(); E = {}
    for k, N in (('stored', NSt), ('hold', NHt)):
        g['NSC'] = N; R = [px_read(*p) for p in pxs]; R = [r for r in R if r and r['nm'] == 'head']
        E[k] = (float(np.mean([r['Es'] for r in R])), float(np.mean([r['E0'] for r in R])), sum(1 for r in R if r['Es'] > r['E0'] * 1.02), sum(1 for r in R if r['Es'] < r['E0'] * 0.98), len(R))
    I = np.array(I)
    out('%s: %d px on %d points; points among the rows whose stored normal differs: %d; points that take a step at the hold: %d. The lamps\' sum in the mean: the base\'s stored %.4f; the trial\'s stored with NO step %.4f (lighter at %d px, darker at %d); the trial at the hold %.4f (lighter at %d px, darker at %d)' % (
        nm, E['hold'][4], len(I), int(ch[I].sum()), int(stepped[I].sum()), E['stored'][1], E['stored'][0], E['stored'][2], E['stored'][3], E['hold'][0], E['hold'][2], E['hold'][3]))
said('ROW 1\'S LOW END, 19 skin px', [p for p in skinpx if p[0] <= 142])
said('ROW 1\'S +x END, 7 skin px', [p for p in skinpx if p[0] >= 256])
said('THE NEWLY DARK COLUMNS OF THE TURNED STILL %s' % newc, newpx)
done()

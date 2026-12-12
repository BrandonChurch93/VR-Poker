#!/usr/bin/env python3
# c138.py <base film glb> <page_c124.film.log> <page_c115.film.log> <page_c114.film.log> <page_c112.film.log> <print limit> <the trial film glb> <the scratch head glb> <the trial's fit report json> <file to write>
# B6668 (3), by file only. No draw, no make. It WRITES ONE FILE, its tenth argument, in /tmp: the row numbers of the head
# rows with a stored normal of length 0. See b6668.words.txt.
# (a) Are the 81 rows of my piece that take a NORMAL step the lip's loop's 81 points? By fit_mouth.py line 1580 (bcbbbe7c)
#     the head draw's rows are written as: the head's kept rows, then my piece's new rows (step 0), then the loop's rows
#     (the head's own steps of the rows they copy). So the loop's rows are the draw's LAST rows, as many as the fit's
#     report says under lipLoop.points. Read: are the piece rows with a step exactly those, and does each stand at a skin
#     row's rest place with that skin row's step.
# (b) The rows of length 0: their numbers in the fit's input (the scratch head; c131: its stored normals are the other
#     input's) and in the trial (the base's are the same rows by c136); parts if the file names parts.
# It runs c134.py's own lines down to its group prints (which run c132's, c125's, c123's), drops their prints, adds its own.
import sys
SC = open('/tmp/l99/c134.py').read().split('\n')
a4 = [k for k, s in enumerate(SC) if s.strip() == 'import sys'][0]; b4 = [k for k, s in enumerate(SC) if s.startswith('a3 = ')][0]
exec('\n'.join(SC[a4:b4]))
del lines[:]
n = len(P0); L = int(json.load(open(sys.argv[9]))['lipLoop']['points']); last = np.zeros(n, bool); last[n - L:] = True; pc = part != 0
anyst = np.zeros(n, bool); steps = []
for k, t in enumerate(p2.get('targets', [])):
    if 'NORMAL' in t:
        st = acc2(t['NORMAL']); nz = np.abs(st).max(1) > 1e-9
        if nz.any(): anyst |= nz; steps.append(st)
tsk = cKDTree(P0[~pc]); skin_rows = np.where(~pc)[0]; at = 0; same = 0; samehold = 0
for i in np.where(last)[0]:
    c = [skin_rows[j] for j in tsk.query_ball_point(P0[i], 1e-6)]
    if c:
        at += 1
        if any(all(np.abs(s[i] - s[j]).max() <= 1e-6 for s in steps) for j in c): same += 1
        if any(np.abs(add[i] - add[j]).max() <= 1e-6 for j in c): samehold += 1
out('(a) THE LOOP. The fit\'s report: lipLoop.points %d. The trial\'s head draw: %d rows; its last %d rows are rows %d to %d; of them marked as my piece\'s %d (marks there: %s). Rows of my piece with a NORMAL step in any shape: %d, of them among the last %d: %d, elsewhere: %d. Rows of my piece that take a step at the hold: %d, of them among the last %d: %d. Of the last %d rows: with a step in any shape %d; standing at a skin row\'s rest place %d; carrying that skin row\'s step in every shape %d; at the hold %d' % (
    L, n, L, n - L, n - 1, int((last & pc).sum()), ' '.join('%g:%d' % (v, int((part[last] == v).sum())) for v in sorted(set(part[last].tolist()))),
    int((pc & anyst).sum()), L, int((pc & anyst & last).sum()), int((pc & anyst & ~last).sum()), int((pc & stepped).sum()), L, int((pc & stepped & last).sum()),
    L, int((last & anyst).sum()), at, same, samehold))
# (b)
zt = np.linalg.norm(acc2(p2['attributes']['NORMAL']), axis=1) < 1e-6; zb = np.linalg.norm(np.asarray(hd['N'], dtype=float), axis=1) < 1e-6
tkeys = sorted(p2['attributes'])
raw = open(sys.argv[8], 'rb').read(); shaI = hashlib.sha256(raw).hexdigest()[:8]; jl = struct.unpack('<I', raw[12:16])[0]; J2 = json.loads(raw[20:20 + jl]); BIN2 = raw[20 + jl + 8:]
ndi = [q for q in J2['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; pi = J2['meshes'][ndi['mesh']]['primitives'][0]
PI = acc2(pi['attributes']['POSITION']); RI = acc2(pi['attributes']['NORMAL']); zi = np.linalg.norm(RI, axis=1) < 1e-6; FI = acc2(pi['indices']).astype(int).reshape(-1, 3)
tI = cKDTree(PI); twin = 0
for i in np.where(zi)[0]:
    if any((not zi[j]) for j in tI.query_ball_point(PI[i], 1e-6)): twin += 1
mv = np.zeros(len(PI), bool); mvn = []
tn = list(J2['meshes'][ndi['mesh']].get('extras', {}).get('targetNames', []))
for k, t in enumerate(pi.get('targets', [])):
    m = np.abs(acc2(t['POSITION'])).max(1) > 1e-9
    if (m & zi).any(): mvn.append('%s %d' % (tn[k] if k < len(tn) else '?', int((m & zi).sum())))
    mv |= m
usedI = int(np.isin(FI, np.where(zi)[0]).any(axis=1).sum()); Z = PI[zi] * 1000
tT = cKDTree(P0[zt]); back = sum(1 for i in np.where(zi)[0] if tT.query_ball_point(PI[i], 1e-6))
ri = np.where(zi)[0]; rt = np.where(zt)[0]
with open(sys.argv[10], 'w') as f:
    f.write('Head rows with a stored normal of length 0. Written by c138.py (B6668 (3) (b)), by file, no draw.\n')
    f.write('THE FIT\'S INPUT: %s, sha256 %s, draw "head", %d rows: %d rows of length 0. Row numbers from 0, in the draw\'s own order:\n' % (sys.argv[8], shaI, len(PI), len(ri)))
    f.write(' '.join(str(int(v)) for v in ri) + '\n')
    f.write('THE TRIAL: %s, draw "head", %d rows: %d rows of length 0 (the base film /tmp/s113/base.film.glb has the same rows: %s). Row numbers from 0:\n' % (sys.argv[7], n, len(rt), 'YES' if np.array_equal(zt, zb) else 'NO'))
    f.write(' '.join(str(int(v)) for v in rt) + '\n')
out('(b) THE ROWS OF LENGTH 0. The fit\'s input (sha256 %s), draw "head": %d of %d rows; row numbers from %d to %d; keys of the draw: %s; a key that names parts: %s. Of them: with another input row at the same rest place whose normal is NOT of length 0: %d; moved by a shape: %d (%s); triangles of the input that use one: %d of %d; x under 0: %d, x over 0: %d; at rest in mm x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f (the head\'s whole draw: y %.1f to %.1f, z %.1f to %.1f). Input rows of length 0 with a trial row of length 0 at the same place: %d' % (
    shaI, len(ri), len(PI), int(ri.min()), int(ri.max()), ' '.join(sorted(pi['attributes'])), 'NONE' if not any(k.startswith('_') for k in pi['attributes']) else ' '.join(k for k in pi['attributes'] if k.startswith('_')),
    twin, int((mv & zi).sum()), '; '.join(mvn) if mvn else 'none', usedI, len(FI), int((PI[zi][:, 0] < 0).sum()), int((PI[zi][:, 0] > 0).sum()),
    Z[:, 0].min(), Z[:, 0].max(), Z[:, 1].min(), Z[:, 1].max(), Z[:, 2].min(), Z[:, 2].max(), PI[:, 1].min() * 1000, PI[:, 1].max() * 1000, PI[:, 2].min() * 1000, PI[:, 2].max() * 1000, back))
out('(b) THE TRIAL, draw "head": %d of %d rows of length 0; row numbers from %d to %d; keys of the draw: %s; by my fit\'s own mark _PART: %s (0 is the head\'s skin). The file written: %s, 5 lines' % (
    len(rt), n, int(rt.min()), int(rt.max()), ' '.join(tkeys), ' '.join('%g:%d' % (v, int((part[zt] == v).sum())) for v in sorted(set(part[zt].tolist()))), sys.argv[10]))
done()

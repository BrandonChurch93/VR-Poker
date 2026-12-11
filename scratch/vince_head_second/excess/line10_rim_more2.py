#!/usr/bin/env python3
"""line10_rim_more2.py <tier> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> <line10_rim_more.print.txt>
The read of line10_more2_words.txt (pushed before this tool), on the lead's B6074 (9). Run in the head's tree under ulimit -v 3000000,
python3 -B. A SUM BY FILES ALONE; no make, no draw, no file written, NO BAR. It is line10_rim_more.py's (2), word for word (the carrying
of line10_rim_sum.py, pose(), the faces, the row's line), with one thing added: each row is printed with the old form's shares (wgt) and
with the corrected shares of line10_rim_sum2.py (a point whose own fall in jawOpen is under 1 mm at jawOpen 1.0 gets no lift).
CONTROL: each old-form row's text must stand in the named old print. (3), the toothpick, is not read. SIZED (B5935 (1)): line10_rim_sum.py
ran 10 s on film and 3 s on rough (its own print); this draws 15 pictures a tier where line10_rim_more.py drew 9. No line is cut."""
import sys, io, json, contextlib, resource, time
sys.dont_write_bytecode = True
import numpy as np
t0 = time.time(); tier = sys.argv[1]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier, old[3]]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(old[2]).read(), old[2], 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[0]); print(o.getvalue().splitlines()[1])
P0, D, LAUGH, CELL, names, wgt, moved, picture, reads = (ns[k] for k in 'P0 D LAUGH CELL names wgt moved picture reads'.split())
fall = -D['jawOpen'][:, 1].astype(np.float64) * 1000; w2 = np.where(fall < 1.0, 0.0, wgt); OLD = open(old[5]).read()
print('  the old form\'s points %d; left out by the correction (own fall under 1 mm at jawOpen 1.0) %d; the corrected form\'s points %d' % (int(moved.sum()), int((moved & (fall < 1.0)).sum()), int((w2 > 1e-3).sum())))
def pose(face, A, w):
    P = P0.astype(np.float64).copy()
    for k in names:
        v = face.get(k, 0)
        if v: P = P + D[k].astype(np.float64) * v
    P[:, 1] += A / 1000 * w * face.get('jawOpen', 0) / LAUGH['jawOpen']; return P
rows = [json.loads(l) for l in open(old[4])]; mouth = lambda s: {k: v for k, v in s.items() if k.startswith(('jaw', 'mouth', 'viseme', 'cheek', 'nose', 'tongue', 'vince_'))}
speak = [r for r in rows if r.get('lineId') == 'C6.07'][0]; laugh = [r for r in rows if r.get('lineId') == 'C6.21'][0]
faces = [('jawOpen alone at 1.0', {'jawOpen': 1.0}), ('C6.07 at tick %d as the page read it back' % (speak['tick'] - speak['lineSince']), mouth(speak['shapes'])), ('the laugh at its peak (tick %d) as the page read it back' % (laugh['tick'] - laugh['lineSince']), mouth(laugh['shapes']))]
print('  (2) THE ROW\'S PICTURE IN OTHER FACES, the weights from %s: face | A mm | wide mm | his left corner at 0.04, 0.076 | his right corner | least opening, his left corner to 0.15 of the width (mm, at share)' % old[4])
found = 0; nold = 0; same = 0; ncor = 0; zero = 0
def row(face, A, w):
    pic = picture(pose(face, A, w)); w_, L, R = reads(pic); wide = pic['right'] - pic['left']; h = pic['patch'].sum(0)
    cols = range(int(pic['right'] - 0.15 * wide), pic['right'] - 2); least = min(cols, key=lambda c: h[c])
    return '        %.1f | %.1f | %.3f, %.3f | %.3f, %.3f | %.1f mm at %.3f' % (A, w_, L[0], L[1], R[0], R[1], h[least] * CELL * 1000, (pic['right'] - least) / wide), h[least] * CELL * 1000
for nm, face in faces:
    head = '      %s: %s; shapes of these the file does not carry: %s' % (nm, ', '.join('%s %.4g' % kv for kv in face.items()), ', '.join(k for k in face if k not in names) or 'none')
    print(head); print('         CONTROL, this face\'s line as text in the old print: %s' % ('found' if head in OLD else 'NOT FOUND'))
    for A in (0.0, 3.0, 4.5):
        ro, _ = row(face, A, wgt); ok = (ro + '\n') in OLD; nold += 1; found += ok
        print('%s   <- the old form; CONTROL, this row as text in the old print: %s' % (ro, 'found' if ok else 'NOT FOUND'))
        if A > 0:
            rc, mm = row(face, A, w2); ncor += 1; same += rc == ro; zero += mm < 0.05
            print('%s   <- the CORRECTED form: %s' % (rc, 'the same text as the old form\'s row' if rc == ro else 'DIFFERS from the old form\'s row'))
print('  SUMS, %s: old-form rows found in the old print %d of %d | corrected rows the same text as the old form\'s %d of %d | corrected rows with a least opening of 0.0 mm: %d' % (tier, found, nold, same, ncor, zero))
print('  NOT READ: (3) the toothpick (parked). ended; %.1f s; peak memory %d MB' % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))

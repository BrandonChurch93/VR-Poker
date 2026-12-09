#!/usr/bin/env python3
"""lowtravel.py <head.glb> <fit json> [--src dir]: the lead's B4500 (3): "the greatest travel of the lower row in any shape the game plays, beside that 10 mm"
(on the fitted piece a lower tooth can stand 10 mm down on film before the head's through count sees it). No draw.
Read from the file's draw "head": every point of the lower row (_PART 2). For each shape of the file at weight 1: the farthest any lower-row point goes from
its rest place (mm) and the farthest it goes DOWN (-y, mm). A shape is marked "in src" when its name stands in a .ts file under --src (src/faces if not given).
Then each face of the fit json's `faces` (the mixes the fit and the tests count on, the game's laughs among them): the same two numbers for the whole mix."""
import sys, os, re, json, glob, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
g, b = glbio.load(sys.argv[1]); d = glbio.read_draw(g, b, 'head'); A = d['attrs']; part = np.round(A['_PART'][:, 0]).astype(int); lo = part == 2
src = sys.argv[sys.argv.index('--src') + 1] if '--src' in sys.argv else 'src/faces'
words = set(re.findall(r'[A-Za-z_][A-Za-z0-9_]*', ' '.join(open(f).read() for f in glob.glob(src + '/**/*.ts', recursive=True))))
print("%s: %d points, lower row %d points, %d shapes; mm; 'in src' = the name stands in a .ts file under %s" % (sys.argv[1], len(part), lo.sum(), len(d['names']), src))
rows = []
for n, T in zip(d['names'], d['targets']):
    t = np.asarray(T, float)[lo] * 1000.0; rows.append((float(np.linalg.norm(t, axis=1).max()), float(max(-t[:, 1].min(), 0)), n, n in words))
rows.sort(reverse=True)
for far, down, n, s in rows:
    if far > 0.005: print("  %-22s farthest %6.2f, down %6.2f  %s" % (n, far, down, 'in src' if s else 'not in src'))
print("  shapes that move no lower-row point by 0.005 mm: %d" % sum(1 for r in rows if r[0] <= 0.005))
ins = [r for r in rows if r[3]]
print("  the greatest of one shape in src at weight 1: farthest %.2f mm (%s), down %.2f mm (%s); beside 10 mm" % (ins[0][0], ins[0][2], max(r[1] for r in ins), max(ins, key=lambda r: r[1])[2]))
faces = json.load(open(sys.argv[2])).get('faces', {})
for nm, mix in faces.items():
    t = np.zeros((int(lo.sum()), 3))
    for k, v in mix.items():
        if k in d['names']: t += v * np.asarray(d['targets'][d['names'].index(k)], float)[lo] * 1000.0
    print("  face %-10s farthest %6.2f, down %6.2f" % (nm, np.linalg.norm(t, axis=1).max(), max(-t[:, 1].min(), 0)))
# --lines <dir> [--man Name]: every baked line of that man under <dir> (public/faces/*.json; a curve is one byte a frame or one byte held, value b / 255, as
# src/faces/performance.ts reads it): for each frame the mix of the file's own curves alone (what src/faces/live.ts lays over a line is not in it), the
# farthest any lower-row point goes and the farthest down; printed: the greatest of all frames of all lines, the line and frame it stands in, and the ten lines
# with the greatest. Shapes a line moves that the head file lacks are counted.
if '--lines' in sys.argv:
    import base64
    ld = sys.argv[sys.argv.index('--lines') + 1]; man = sys.argv[sys.argv.index('--man') + 1] if '--man' in sys.argv else 'Vince'
    T = np.stack([np.asarray(t, float)[lo] * 1000.0 for t in d['targets']], 0); best = []; nfr = 0; lack = set()
    for f in sorted(glob.glob(ld + '/*.json')):
        j = json.load(open(f))
        if j.get('man') != man or 'curves' not in j: continue
        n = int(j['frames']); W = np.zeros((n, len(d['names'])))
        for k, c in j['curves'].items():
            if k not in d['names']: lack.add(k); continue
            W[:, d['names'].index(k)] = (c / 255.0) if isinstance(c, (int, float)) else np.frombuffer(base64.b64decode(c), np.uint8)[:n] / 255.0
        use = np.nonzero(np.abs(T).max((1, 2)) > 0.005)[0]; M = np.einsum('fs,spc->fpc', W[:, use], T[use]); far = np.linalg.norm(M, axis=2).max(1); down = np.maximum(-M[:, :, 1].min(1), 0); nfr += n
        i = int(down.argmax()); best.append((float(down[i]), float(far.max()), j.get('id', os.path.basename(f)), i, {d['names'][s]: round(float(W[i, s]), 3) for s in use if W[i, s] > 0.004}))
    best.sort(reverse=True)
    print("  baked lines of %s under %s: %d lines, %d frames; curves of shapes the head file lacks: %s" % (man, ld, len(best), nfr, sorted(lack) or 'none'))
    for dn, fr, i, k, w in best[:10]: print("    %-8s frame %4d: down %6.2f mm, farthest in the line %6.2f; the mix there %s" % (i, k, dn, fr, w))
    print("  the greatest of all frames: down %.2f mm (%s frame %d); beside 10 mm; lines whose greatest is over 10 mm down: %d of %d" % (best[0][0], best[0][2], best[0][3], sum(1 for r in best if r[0] > 10), len(best)))

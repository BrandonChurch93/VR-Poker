#!/usr/bin/env python3
"""way2_forecast.py <tier> <own_peak_fold_eased.py> <jaw050_rows_faces.py> <line10_seat_faces.py> <line10_rim_more.py> <line10_rim_sum.py> <line10_rims.py> <weights.jsonl of a draw> <the game tree's src/faces/names.ts> <line8_by_shape.py>
Run in the head's tree. Lead's B5901 (5)(b): SUMS, NO MAKE, no draw, no file written, NO BAR. Way two in the form of Report 182
("fold 2": each point of the fold behind the lower lip that stands over 0.5 mm over the rim at the page's own peak is lowered to
0.45 mm over, the drop spread over two rings of FOLD POINTS ONLY, weights 1, 2/3, 1/3), found again here by own_peak_fold_eased.py's
own code (carried by running it), and its forecast for the lines of the list that a sum of mine can read.
HOW THE FORM IS CARRIED, said before any number: the drop is written into the shapes mouthStretchLeft and mouthStretchRight, each
taking the drop / 0.90, so that at the laugh's own weights (0.45 and 0.45) the fold is lowered by the drop and at any other face
by (mouthStretchLeft + mouthStretchRight) / 0.90 of it. No rest place moves. (Report 179: mouthStretch is the one shape of the
peak that the face LAUGH_AT_JAW_050 does not hold.)
PRINTED, the placed pair beside the form:
 (1) the faces that hold a mouthStretch weight: the row's face LAUGH_AT_JAW_050, every row of the named weights.jsonl;
 (2) on the row's face (jawOpen 0.50) and on the page's own peak: the row at 405 by its own code, line 10's four numbers, the
     toothpick by my measure of 66 places (not the row's own);
 (3) the fold's count over the rim along the laugh's rise, the page's own peak x 0.1 to 1.0 (beside, no row asks it);
 (4) line 8 (row B) by line8_by_shape.py's port with the form in the still's two shapes; the band's points that move; the skin
     triangles that hold a place of the band and a place that moves (row A reads sides of the band's triangles);
 (5) FROM THE SEAT (the test's ACROSS and UP) and from the front, the page's own peak, cells of 0.2 mm of line 10's own picture:
     the cells whose nearest surface is a fold triangle holding a point over the rim, as placed; and the cells whose kind (fold,
     the lower lip's showing skin, the opening, other) is not the same with the form as without. As px of the seat's still the
     cells are counted by a scale: the command line's last word is the opening's width in px in the seat's still of the laugh
     (a reader's or a measured number, named in the print), divided by the opening's width in mm from the seat in this sum.
NOT READ HERE, said by name: the rows of the toothpick at 540, 596, 665 and 719 and the row of the teeth in the flesh have no
port of mine; they are read only by the head's test on a made pair."""
import sys, io, json, re, contextlib
sys.dont_write_bytecode = True
import numpy as np
tier = sys.argv[1]; a = sys.argv; pxw = float(a[11]) if len(a) > 11 else None
def carry(path, argv):
    ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(path).read(), path, 'exec'), ns)
    sys.argv = old; return ns, o.getvalue()
E, oe = carry(a[2], ['x', tier] + a[3:10])
print(oe.splitlines()[0]); print('  carried own_peak_fold_eased.py, its own line for fold 2: %s' % [l for l in oe.splitlines() if l.strip().startswith('fold 2 ')][0].strip())
A, B, field, lay, stands, line, page, inv, W, foldW, nb, P0, fold, st0, ov0, row405 = (E[k] for k in 'A B field lay stands line page inv W foldW nb P0 fold st0 ov0 row405'.split())
LAUGH = A['LAUGH']; f = dict(page); f['_fix'] = 1.0
req = np.zeros(W)
for i in ov0: req[inv[i]] = max(req[inv[i]], st0[i] - 0.00045)
for rnd in range(1, 7):
    drop = field(req, 2, (1, 2 / 3, 1 / 3), True, False); lay(drop); st = stands(f); still_ = {i: s for i, s in st.items() if s > 0.0005}
    if not still_: break
    for i, s in still_.items(): req[inv[i]] += s - 0.00045
low = np.nonzero(drop > 1e-7)[0]; step = max(abs(drop[w] - np.mean([drop[p] for p in nb[w]])) for w in low)
moved = drop[inv] > 1e-7
print('  THE FORM found again: rounds %d; places that move %d (not fold %d), points %d; greatest drop %.2f mm; greatest step %.2f mm; each of mouthStretchLeft and mouthStretchRight would carry up to %.2f mm more down' % (rnd, len(low), int((~foldW[low]).sum()), int(moved.sum()), drop.max() * 1000, step * 1000, drop.max() / 0.9 * 1000))
def wf(face):
    g = dict(face); g['_fix'] = (face.get('mouthStretchLeft', 0) + face.get('mouthStretchRight', 0)) / 0.9; return g
def no(face):
    g = dict(face); g['_fix'] = 0.0; return g
print('  (1) FACES THAT HOLD mouthStretch: the row\'s face LAUGH_AT_JAW_050: Left %s, Right %s' % (LAUGH.get('mouthStretchLeft', 0), LAUGH.get('mouthStretchRight', 0)))
rows = [json.loads(l) for l in open(a[8])]; seen_ = set()
for r in rows:
    s = r.get('shapes', {}); key = (r.get('lineId'), r.get('tick'), r.get('lineSince'))
    if key in seen_: continue
    seen_.add(key); print('      the draw\'s row lineId %s, tick %s since %s: mouthStretchLeft %s, mouthStretchRight %s, jawOpen %s' % (key[0], key[1], key[2], s.get('mouthStretchLeft', 0), s.get('mouthStretchRight', 0), s.get('jawOpen', 0)))
print('  (2) THE ROW\'S FACE (jawOpen 0.50) as placed : %s' % line(no(LAUGH))[1]); print('      THE ROW\'S FACE (jawOpen 0.50) with the form: %s' % line(wf(LAUGH))[1])
print('      THE PAGE\'S OWN PEAK as placed            : %s' % line(no(page))[1]); print('      THE PAGE\'S OWN PEAK with the form        : %s' % line(wf(page))[1])
print('  (3) ALONG THE LAUGH\'S RISE (the page\'s own peak x t), the row at 405\'s own code, as placed | with the form:')
for t in [x / 10 for x in range(1, 11)]:
    ft = {k: v * t for k, v in page.items()}; p = row405(no(ft)); q = row405(wf(ft)); g = lambda s: re.search(r'; (\d+) stand over 0.5 mm over the rim, the highest ([-0-9.]+) mm', s).groups()
    print('      %.1f: %s over, highest %s mm | %s over, highest %s mm' % ((t,) + g(p) + g(q)))
# (4) line 8 by its port
L8, o8 = carry(a[10], ['x', tier]); print('  (4) LINE 8: ' + o8.splitlines()[1].strip())
same = len(L8['P']) == len(P0) and np.allclose(L8['P'], P0, atol=1e-7); fix = np.zeros_like(P0, dtype=np.float32); fix[:, 1] = -drop[inv].astype(np.float32)
print('      the port\'s points are the sum\'s points, one for one: %s' % same)
before = L8['said'](L8['off'](L8['still']))
for k in ('mouthStretchLeft', 'mouthStretchRight'): L8['D'][k] = (L8['D'][k] + fix / np.float32(0.9)).astype(np.float32)
after = L8['said'](L8['off'](L8['still']))
band = L8['band']; bp = set(int(x) for x in inv[band]); mp = set(int(x) for x in low); T8 = L8['T']; skin8 = L8['skin']
both = sum(1 for c in T8 if skin8[c].all() and (set(int(x) for x in inv[c]) & bp) and (set(int(x) for x in inv[c]) & mp))
print('      row B (points, median, over 10, over 20, greatest) as placed %s | with the form %s; band points that move %d of %d; skin triangles holding a place of the band and a place that moves: %d' % (before, after, int(moved[band].sum()), len(band), both))
# (5) from the seat and from the front
Tb = B['ns']['T']; skin = A['part'] == A['num']['skin']; shows = A['shows']; foldT = np.array([skin[c].all() and fold[c].any() for c in Tb]); lowT = np.array([shows[c].all() for c in Tb]); CELL = B['CELL']
over = np.zeros(len(P0), bool)
for i, s in st0.items(): over[i] = s > 0.0005
holds = over[Tb].any(1)
print('  (5) WHAT SHOWS OF IT, the page\'s own peak, cells of %.1f mm:' % (CELL * 1000))
for view in ('front', 'seat'):
    va, vu = B['views'][view]; vd = np.cross(va, vu); pics = []
    for face in (no(page), wf(page)):
        Q = B['pose'](face); pic = B['picture'](np.stack([Q @ va, Q @ vu, Q @ vd], 1)); tri = pic['tri']; sn = tri >= 0; tt = np.where(sn, tri, 0)
        kind = np.zeros(tri.shape, np.int8); kind[sn & lowT[tt]] = 2; kind[sn & foldT[tt]] = 1; kind[pic['patch'].astype(bool) & (kind == 0)] = 3
        pics.append((pic, kind, sn & foldT[tt] & holds[tt]))
    (p0, k0, o0), (p1, k1, o1) = pics; wide = (p0['right'] - p0['left']) * CELL * 1000; n = int(o0.sum()); scale = None if pxw is None else pxw / wide; px = lambda c: '' if scale is None or view != 'seat' else ' = %.1f px of the seat\'s still at %.3f px a mm' % (c * (CELL * 1000 * scale) ** 2, scale)
    ch = int((k0 != k1).sum()) if k0.shape == k1.shape else -1; pt = int((p0['patch'].astype(bool) != p1['patch'].astype(bool)).sum()) if k0.shape == k1.shape else -1
    hi = max(st0.values()) * 1000
    print('      from the %s (the opening %.1f mm wide): as placed, cells of fold triangles holding a point over the rim %d (%.1f mm2)%s; cells whose kind changes with the form %d (%.1f mm2)%s; of them cells of the opening %d; the highest point over the rim stands %.2f mm over%s' % (view, wide, n, n * (CELL * 1000) ** 2, px(n), ch, ch * (CELL * 1000) ** 2, px(ch), pt, hi, '' if scale is None or view != 'seat' else ' = %.2f px high' % (hi * scale)))
lay(np.zeros(W))

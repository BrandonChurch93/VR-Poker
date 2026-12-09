#!/usr/bin/env python3
"""stripcols.py <tool dir> <laughstrip json with the weights> <label=film glb> <label=film glb> ...: B4845 (2) / B4877 (1), the one print of which points
carry the miss of the film laugh's lower strip. For each file and view (level; the seat's +0.44 degree) lowstrip.py's own lines at the laugh's peak
(each column of 0.5 mm: the upper lip's rim, the lower lip's crest, the upper row's tips, the lower row's tops; the same call as laugh_strip.py makes),
the four numbers, and then, the first file against each other file: the columns of the strip that are lost or won and, in them, how far the crest
(the head's skin) and the lower tops (the mouth's piece) each moved; and the points themselves in the pose: the lower row (_PART 2) and the skin points
that make the crest in the lost columns (their rows, rest x and y, whether in the head's corner box). Reads only."""
import sys, os, json, subprocess, tempfile, numpy as np
T = sys.argv[1]; W = json.load(open(sys.argv[2]))['tiers']['film']['weights']; H = 0.2; BOX = (30.6, 43.6, -91.5, -78.2)
src_txt = open(os.path.join(T, 'lowtops.py')).read().replace('\nmain()\n', '\n'); ns = {}; exec(compile(src_txt, 'lowtops.py', 'exec'), ns); read = ns['read']
files = [a.split('=', 1) for a in sys.argv[3:]]; L = {}; PO = {}
def lines(p, e):
    with tempfile.NamedTemporaryFile(suffix='.txt') as f:
        subprocess.run([sys.executable, os.path.join(T, 'lowstrip.py'), p, ','.join(f'{k}={v}' for k, v in W.items()), '--step', '0.25', '--to', '0.25', '--elev', str(e), '--lines', f.name], check=True, capture_output=True)
        x, rim, crest, tipU, topL = np.genfromtxt(f.name, skip_header=1).T
    hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL)
    seenU = hasU & (rim - tipU >= H) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= H); hu = np.where(seenU, rim - np.maximum(tipU, crest), np.nan)
    win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim); seen = hasL & (rim > crest) & (np.minimum(topL, win) - crest >= H); hl = np.where(seen, np.minimum(topL, win) - crest, np.nan)
    return dict(x=x, rim=rim, crest=crest, tipU=tipU, topL=topL, seenU=seenU, seen=seen, hu=hu, hl=hl)
print('weights of the pose: ' + ', '.join(f'{k} {v:g}' for k, v in W.items()))
print('\n== the four numbers on each tree (bars: width share 0.50 to 0.70, greatest share 0.25 to 0.40)')
for lab, p in files:
    PO[lab] = read(p, W)
    for vn, e in (('level', 0.0), ('seat', 0.44)):
        d = L[lab, vn] = lines(p, e)
        print('  %-34s %-5s width share %.3f (strip %3d of %3d upper columns), greatest share %.3f (strip %.2f mm of upper %.2f mm)' % (lab, vn, d['seen'].sum() / d['seenU'].sum(), d['seen'].sum(), d['seenU'].sum(), np.nanmax(d['hl']) / np.nanmax(d['hu']), np.nanmax(d['hl']), np.nanmax(d['hu'])))
a0 = files[0][0]; R0, P0, part0, F0, jaw0, _ = PO[a0]
for lab, p in files[1:]:
    R1, P1, part1, F1, jaw1, _ = PO[lab]
    print('\n== %s against %s' % (lab, a0))
    for vn, e in (('level', 0.0), ('seat', 0.44)):
        a, b = L[a0, vn], L[lab, vn]; lost = a['seen'] & ~b['seen']; won = ~a['seen'] & b['seen']; both = a['seen'] & b['seen']
        print('  %s: strip columns %d -> %d: lost %d, won %d, kept %d; upper columns %d -> %d' % (vn, a['seen'].sum(), b['seen'].sum(), lost.sum(), won.sum(), both.sum(), a['seenU'].sum(), b['seenU'].sum()))
        for nm, m in (('lost', lost), ('kept', both)):
            if not m.any(): continue
            dc = (b['crest'] - a['crest'])[m]; dt = (b['topL'] - a['topL'])[m]; ok = ~np.isnan(dc) & ~np.isnan(dt)
            print('    in the %d %s columns (x %.1f..%.1f mm): the crest moved %+.2f mm in the mean (%+.2f..%+.2f); the lower tops moved %+.2f mm in the mean (%+.2f..%+.2f); columns where the crest rose more than the tops %d, where the tops fell more than the crest rose %d'
                  % (m.sum(), nm, a['x'][m].min(), a['x'][m].max(), np.nanmean(dc), np.nanmin(dc), np.nanmax(dc), np.nanmean(dt), np.nanmin(dt), np.nanmax(dt), int((dc[ok] > -dt[ok]).sum()), int((-dt[ok] >= dc[ok]).sum())))
        if lost.any() and vn == 'level':
            print('    the lost columns one by one (x; crest before -> now; lower tops before -> now; seen height before -> now, mm):')
            for c in np.where(lost)[0]:
                hb = min(b['topL'][c], b['rim'][c] if np.isnan(b['tipU'][c]) or b['tipU'][c] >= b['rim'][c] else max(b['tipU'][c], b['crest'][c])) - b['crest'][c]
                print('      x %+6.1f  crest %7.2f -> %7.2f (%+.2f)   tops %7.2f -> %7.2f (%+.2f)   seen %.2f -> %.2f' % (a['x'][c], a['crest'][c], b['crest'][c], b['crest'][c] - a['crest'][c], a['topL'][c], b['topL'][c], b['topL'][c] - a['topL'][c], a['hl'][c], hb))
    # the points themselves, in the pose
    lo0 = part0 == 2; lo1 = part1 == 2
    if lo0.sum() == lo1.sum():
        d = (P1[lo1] - P0[lo0]) * 1000; print('  the lower row (_PART 2, %d points) in the pose: moved up %+.2f mm in the mean (%+.2f..%+.2f), forward %+.2f mm in the mean (%+.2f..%+.2f); its highest point y %.2f -> %.2f mm' % (lo0.sum(), d[:, 1].mean(), d[:, 1].min(), d[:, 1].max(), d[:, 2].mean(), d[:, 2].min(), d[:, 2].max(), P0[lo0][:, 1].max() * 1000, P1[lo1][:, 1].max() * 1000))
    sk0 = part0 == 0; sk1 = part1 == 0
    if sk0.sum() == sk1.sum() and np.abs(R0[sk0] - R1[sk1]).max() < 1e-6:
        d = (P1[sk1] - P0[sk0]) * 1000; mv = np.linalg.norm(d, axis=1) > 0.01; Rm = R0[sk0] * 1000; inb = (Rm[:, 0] >= BOX[0]) & (Rm[:, 0] <= BOX[1]) & (Rm[:, 1] >= BOX[2]) & (Rm[:, 1] <= BOX[3])
        print('  the skin (_PART 0, %d points, the same rest points) in the pose: %d points stand elsewhere by over 0.01 mm; of them in the corner box (rest x %.1f..%.1f, y %.1f..%.1f mm) %d, outside it %d' % (sk0.sum(), mv.sum(), *BOX, (mv & inb).sum(), (mv & ~inb).sum()))
        if mv.any():
            print('    those points: rest x %.1f..%.1f, y %.1f..%.1f, z %.1f..%.1f mm; in the pose they moved up %+.2f mm in the mean (%+.2f..%+.2f), forward %+.2f (%+.2f..%+.2f), to the side %+.2f (%+.2f..%+.2f)' % (Rm[mv][:, 0].min(), Rm[mv][:, 0].max(), Rm[mv][:, 1].min(), Rm[mv][:, 1].max(), Rm[mv][:, 2].min(), Rm[mv][:, 2].max(), d[mv][:, 1].mean(), d[mv][:, 1].min(), d[mv][:, 1].max(), d[mv][:, 2].mean(), d[mv][:, 2].min(), d[mv][:, 2].max(), d[mv][:, 0].mean(), d[mv][:, 0].min(), d[mv][:, 0].max()))
            a, b = L[a0, 'level'], L[lab, 'level']; lost = a['seen'] & ~b['seen']
            if lost.any():
                xs = a['x'][lost]; Pm = P1[sk1] * 1000; incol = (Pm[:, 0] >= xs.min() - 0.25) & (Pm[:, 0] <= xs.max() + 0.25)
                print('    of them, standing in the lost columns (pose x %.1f..%.1f mm) %d; skin points in those columns that did not move %d' % (xs.min(), xs.max(), (mv & incol).sum(), (~mv & incol).sum()))
    else:
        print('  the skin: %d and %d points; rest points differ by up to %.3f mm (not the same rest skin)' % (sk0.sum(), sk1.sum(), np.abs(R0[sk0] - R1[sk1]).max() * 1000 if sk0.sum() == sk1.sum() else float('nan')))

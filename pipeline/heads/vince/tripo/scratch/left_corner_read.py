"""left_corner_read.py: ONE read, no build, no draw (the lead's B5489 (4)): why the line dark trial's darkening does not reach the
left corner at the laugh. On my held lit laugh stills (placed pair and trial pair, the 13.3 degree camera, 1280 x 720) and the
raster of the page's own laugh read (scratch skin_paint/line_dark_sum.py's cut): the px that show the first mouth's builder's
left corner box by place (rest x -45.6..-31.6, y -109.6..-103.6, z 27.7..50.3 mm); for each px the triangle most of its cells
show and how many of its three corners the trial's set holds; the corners the set does not hold, each with its rest place, its
kind, whether the file names it behind the lips, its stored colour and its px. His 13 rows (his mail of 4:57 PM, STATED by him)
are read beside mine by number. His still, his file and his camera are not mine."""
import sys, io, json, contextlib, collections, numpy as np
from PIL import Image
SRC = open('/tmp/vh/linedark/line_dark_sum.py').read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index('import sys, io, json'):SRC.index("# the sum's own error")], ns)
T = '/tmp/vh/linedark/trial'; SET = json.load(open(T + '/line_dark_set.json')); CN = ns['CN']
HIS13 = [5756, 5776, 5777, 5792, 5804, 5805, 5822, 5823, 5838, 5847, 5892, 5893, 5836]
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]
for t in ('film', 'rough'):
    d = ns['D'][t]; L = d['L']; R = d['R']; T0 = R['T0']; sb = R['sb_']; cls = R['cls']; Cb = d['Cb']; P0 = R['h']['P'] * 1000.0; nP = len(sb)
    inset = np.zeros(nP, bool); inset[d['allset']] = True; assert int(inset.sum()) == len(SET[t]['points'])
    A = d['LS']; B = np.asarray(Image.open('%s/t/lit/vince_%s_cam_laugh.png' % (T, t)).convert('RGB')).astype(float)
    key = [k for k in d['hispx'] if k.startswith('the left corner')][0]; pxs = d['hispx'][key]; S = L['S']; Lt = L['tid']; Lsh = L['shows']
    print('==', t, '| the trial\'s set', int(inset.sum()), 'points (k %s)' % SET[t]['k'], '| px of my laugh still that show his left corner box:', len(pxs), '| box x %d..%d y %d..%d' % (min(q[0] for q in pxs), max(q[0] for q in pxs), min(q[1] for q in pxs), max(q[1] for q in pxs)))
    rows = collections.defaultdict(list); ptpx = collections.Counter(); ptbright = collections.Counter(); showk = collections.Counter()
    for x, y in pxs:
        r0 = y * S - L['y0b']; c0 = x * S - L['x0b']; tt = Lt[r0:r0 + S, c0:c0 + S].ravel(); tt = tt[(tt >= 0) & (tt < len(T0))]
        if not len(tt): rows['no head cell'].append((x, y)); continue
        top = collections.Counter(tt.tolist()).most_common(1)[0][0]; cs = T0[top]; n = int(inset[cs].sum()); rows[n].append((x, y))
        sh = Lsh[r0:r0 + S, c0:c0 + S].ravel(); showk[int(collections.Counter(sh.tolist()).most_common(1)[0][0])] += 1
        for p in cs:
            if not inset[p]: ptpx[int(p)] += 1; ptbright[int(p)] += int(A[y, x, 0] > 180)
    print('  px by how many corners of the triangle most of their cells show are in the set (placed -> trial on those px):')
    for n in sorted(rows, key=str):
        a = np.array([A[y, x] for x, y in rows[n]]); b = np.array([B[y, x] for x, y in rows[n]]); rg = lambda v: (v[:, 0] / np.maximum(v[:, 1], 1))
        print('    %s: %d px | luma mean %.1f -> %.1f | lit mean (%.0f,%.0f,%.0f) -> (%.0f,%.0f,%.0f) | px with R over 180: %d -> %d | R over G mean %.2f -> %.2f | px that changed %d | greatest R %.0f -> %.0f' % ((str(n) + ' of 3' if n != 'no head cell' else n, len(a), lum(a).mean(), lum(b).mean()) + tuple(a.mean(0)) + tuple(b.mean(0)) + (int((a[:, 0] > 180).sum()), int((b[:, 0] > 180).sum()), rg(a).mean(), rg(b).mean(), int((a != b).any(1).sum()), a[:, 0].max(), b[:, 0].max())))
    out = sorted(ptpx); o = np.array(out)
    print('  corners under those px that the set does NOT hold:', len(out), 'points | kinds:', {CN[k]: int(n) for k, n in sorted(collections.Counter(cls[o].tolist()).items())}, '| the file names behind the lips:', int(sb[o].sum()), 'of', len(out), '| stored COLOR_0:', dict(collections.Counter(tuple(int(v) for v in Cb[p]) for p in out).most_common(5)))
    print('    rest places of them: x %.1f..%.1f, y %.1f..%.1f, z %.1f..%.1f mm' % (P0[o, 0].min(), P0[o, 0].max(), P0[o, 1].min(), P0[o, 1].max(), P0[o, 2].min(), P0[o, 2].max()))
    print('    the twenty with most px (point: px, of them with R over 180 on the placed still; rest x, y, z mm; kind; behind the lips by the file; stored):')
    for p in sorted(out, key=lambda p: -ptpx[p])[:20]:
        print('      %d: %d px, %d | %.1f, %.1f, %.1f | %s | %s | %s' % (p, ptpx[p], ptbright[p], P0[p, 0], P0[p, 1], P0[p, 2], CN[int(cls[p])], bool(sb[p]), tuple(int(v) for v in Cb[p])))
    sbset = set(np.where(sb)[0].tolist()); allsb_in = len(sbset & set(d['allset']))
    print('  the file\'s points behind the lips:', len(sbset), '| in the set:', allsb_in, '| points behind the lips among the corners under these px and NOT in the set:', sorted(int(p) for p in out if sb[p]))
    if t == 'film':
        print('  his 13 rows by number on my placed film file (STATED by him as the rows under 94 left-corner px of HIS still that my set does not darken):')
        for p in HIS13:
            print('      %d: in the set %s | behind the lips by the file %s | kind %s | stored %s | rest %.1f, %.1f, %.1f mm | under my left corner px: %d px' % (p, bool(inset[p]), bool(sb[p]), CN[int(cls[p])], tuple(int(v) for v in Cb[p]), P0[p, 0], P0[p, 1], P0[p, 2], ptpx.get(p, 0)))
        # the rest still by the sum, the 13 added at the trial's k (decides nothing; a forecast before any make)
        k = SET[t]['k']; C1 = Cb.copy(); C1[d['allset']] = np.round(C1[d['allset']] * k); C2 = C1.copy(); C2[HIS13] = np.round(C2[HIS13] * k); BX = (545, 205, 755, 435)
        W = d['W']; p1 = ns['carry'](W, R, BX, Cb, C1); p2 = ns['carry'](W, R, BX, Cb, C2); m = (p1.astype(int) != p2.astype(int)).any(2); ys, xs = np.nonzero(m)
        print('  REST from seat1 by the sum (box x 545..755, y 205..435): px the 13 added at k %s would change beside the trial: %d' % (k, int(m.sum())), ('| box x %d..%d y %d..%d | greatest change %d levels | by more than 8: %d' % (xs.min(), xs.max(), ys.min(), ys.max(), int(np.abs(p1.astype(int) - p2.astype(int)).max()), int((np.abs(p1.astype(int) - p2.astype(int)).max(2) > 8).sum()))) if m.any() else '')
        Rt = R['tid']; Rs = R['shows']; okc = (Rt >= 0) & (Rt < len(T0)); has = np.zeros(nP, bool); has[HIS13] = True; cy, cx = np.nonzero(okc & has[T0[np.clip(Rt, 0, len(T0) - 1)]].any(2))
        print('  cells of the rest read that show a triangle cornered at one of the 13:', len(cy), '| px:', len({((x + R['x0b']) // R['S'], (y + R['y0b']) // R['S']) for x, y in zip(cx.tolist(), cy.tolist())}), '| what those cells show:', dict(collections.Counter(Rs[cy, cx].tolist())))
        ro = np.asarray(Image.open('%s/rest/rough/vince_rough_cam_rest.png' % T).convert('RGB'))
        print('  the lines by the sum (row y, first, second): the trial', ns['lines'](p1, ro)['film'], '| with the 13 added', ns['lines'](p2, ro)['film'], '| the trial\'s draw read 0.792 and 18.7')

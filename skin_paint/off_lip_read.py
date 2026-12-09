"""A read, no build, no draw, no file of the head written: on the laugh's lit stills (C6.21, tick 60), the px in which the second
form's draw differs from the placed pair's, by what the px's cells show and whether a point the second form writes is a corner of a
triangle shown in the px. For the readers' find on sheet m467 (px that differ off the upper lip's band). Uses line_dark_sum.py's
raster of the laugh page read."""
import sys, json, collections, numpy as np
from PIL import Image
SRC = open('/tmp/vh/linedark/line_dark_sum.py').read(); exec(SRC[SRC.index('import sys, io, json'):SRC.index('CN = [')])
BEH = [3, 4, 12]
F2 = json.load(open("/tmp/vh/ulr2/upper_lip_red_form2.json")); KEY = json.load(open('/tmp/vh/sheetU/key.json'))
def pts(o):
    out = set()
    def walk(v):
        if isinstance(v, dict):
            for k, w in v.items():
                if k in ('points', 'rows', 'numbers'): out.update(int(i) for i in w)
                else: walk(w)
        elif isinstance(v, list):
            for w in v: walk(w)
    walk(o['groups']); return out
for tier, row in (('film', 2), ('rough', 1)):
    L = raster(tier, 'laugh', '0,1.25,0.898,-0.827,1.26,0,13.3', '330,330,860,650'); T0 = L['T0']; part = L['part']; num = L['num']; sb = L['sb_']
    W = pts(F2[tier]); A = np.asarray(Image.open('/tmp/vh/ulr2/t/lit/vince_%s_cam_laugh.png' % tier).convert('RGB')).astype(int); B = np.asarray(Image.open('/tmp/vh/sr/lit/vince_%s_cam_laugh.png' % tier).convert('RGB')).astype(int)
    d = np.abs(A - B).max(2); ys, xs = np.nonzero(d); k = [r for r in KEY['rows'] if r['row'] == row][0]; cut = (k['Astill'] if k['A'] == 'second form' else k['Bstill'])['cut']
    print('==', tier, '| points the second form writes', len(W), '| px that differ on the whole still', len(xs), 'box x %d..%d y %d..%d' % (xs.min(), xs.max(), ys.min(), ys.max()), '| the sheet cell\'s cut', cut)
    isW = np.zeros(len(part), bool); isW[sorted(W)] = True; tot = collections.Counter(); withW = collections.Counter(); noW = []; behW = 0
    x0, y0, x1, y1 = 330, 330, 860, 650
    for x, y in zip(xs.tolist(), ys.tolist()):
        if not (x0 <= x <= x1 and y0 <= y <= y1): tot['outside the raster box'] += 1; continue
        _, _, t1, s1 = cells_of(L, x, y, x, y); cnt = collections.Counter(s1.ravel().tolist()); top = cnt.most_common(1)[0][0]
        nm = 'showing skin' if top in (1, 2) else 'skin behind the lips' if top in BEH else L['NAMES'][top]; tot[nm] += 1
        ok = (t1 >= 0) & (t1 < len(T0)); tr = T0[t1[ok]]; has = isW[tr].any()
        if has: withW[nm] += 1
        else: noW.append((x - cut[0], y - cut[1], int(d[y, x]), nm))
    print('  by what most of the px\'s cells show:', dict(tot)); print('  of them with a written point as a corner of a triangle shown in the px:', dict(withW), '| with none:', len(noW))
    if noW: print('  those with none (cell x, y, greatest difference, kind), first 30:', noW[:30], '| greatest difference among them', max(q[2] for q in noW))
    # which written points are behind the lips by the file's own name, and the kinds of the written points
    w = np.array(sorted(W)); print('  written points named skin behind the lips by the file:', int(sb[w].sum()), '| parts of the written points:', dict(collections.Counter(int(p) for p in part[w])), '| skin is part', num['skin'])
    # the reader's groups off the lip (w2, film row 2), in cell px
    if tier == 'film':
        for nm, (gx0, gx1, gy0, gy1) in (('393 px', (129, 157, 187, 221)), ('317 px', (472, 494, 134, 164)), ('302 px', (113, 149, 156, 178)), ('257 px', (458, 473, 173, 209)), ('124 px', (176, 200, 216, 242))):
            sx0, sy0 = gx0 + cut[0], gy0 + cut[1]; sx1, sy1 = gx1 + cut[0], gy1 + cut[1]; m = d[sy0:sy1 + 1, sx0:sx1 + 1] > 0; ps = set(); kinds = collections.Counter()
            for yy, xx in zip(*np.nonzero(m)):
                x, y = int(xx) + sx0, int(yy) + sy0
                if not (x0 <= x <= x1 and y0 <= y <= y1): continue
                _, _, t1, s1 = cells_of(L, x, y, x, y); ok = (t1 >= 0) & (t1 < len(T0)); c = np.unique(T0[t1[ok]]); ps |= {int(p) for p in c if isW[p]}
                top = collections.Counter(s1.ravel().tolist()).most_common(1)[0][0]; kinds['showing skin' if top in (1, 2) else 'skin behind the lips' if top in BEH else L['NAMES'][top]] += 1
            P = 1000.0 * L['h']['P'][sorted(ps)] if ps else np.zeros((0, 3)); print('  w2\'s group of', nm, 'cell x %d..%d y %d..%d' % (gx0, gx1, gy0, gy1), ': px that differ', int(m.sum()), '| kinds', dict(kinds), '| written points shown there', len(ps), sorted(ps)[:12], '| their rest places, mm, x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f' % (tuple(np.r_[P.min(0), P.max(0)][[0, 3, 1, 4, 2, 5]]) if len(P) else (0,) * 6))

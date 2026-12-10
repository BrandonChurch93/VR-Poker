"""upper_lip_red_3_sum.py [depths]   (run from the tree, PYTHONDONTWRITEBYTECODE=1; a copy of F2 at /dev/shm/f2/f2.png, deleted after)

THE SUM of the third form of the upper lip's red (bars scratch/upper_lip_red_3.bars.txt, 89b7e8da; lead's B5471 (4), his word of
4:27 PM and B5504 (1)). A SUM, not a draw; it decides nothing. No file of the head is written.

The set, cut by this file on the placed pair with the raster of the page's own reads (scratch skin_paint/line_dark_sum.py's):
  seed: the points the second form writes (upper_lip_red_form2.json; the points it left white stay out);
  grown upward over triangle sides through points that are skin, are NOT named behind the lips by the file, stand no more than
  31 mm from the middle at rest, and at rest from seat1 are corners of no triangle shown in a px more than 4 px above the
  line's row (V4) nor shown outside the rest read's cells;
  less (V7) every point that corners a triangle of which any cell at the laugh shows as skin behind the lips;
  less every point whose stored COLOR_0 is not white.
The rule (V1, V3): G and B = 255 less round(depth * fall), fall 1 to 23 mm from the middle, straight to 0 at 31 mm; R stays 255.
For each depth asked: the rest pictures and the laugh pictures by the sum (each px carried by the share its cells' colour
without light changes), then U1 to U4 and the two lines by their own readers, and V4, V5, V6, V7, V2 and V3 by this file.
The copy's two numbers (V1's two ratios at rest, V2's lip height at the laugh in parts of the mouth's width) are read on the copy
in /dev/shm by the px rules written here, the same rules on my stills."""
import sys, io, json, contextlib, collections, subprocess, numpy as np
from PIL import Image
SRC = open('/tmp/vh/linedark/line_dark_sum.py').read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index('import sys, io, json'):SRC.index("# the sum's own error")], ns)
DEPTHS = [int(v) for v in sys.argv[1].split(',')] if len(sys.argv) > 1 else [57, 64, 70, 76]
BEH = [3, 4, 12]; F2 = json.load(open('/tmp/vh/ulr2/upper_lip_red_form2.json')); OUT = '/tmp/vh/ulr3'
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
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]; rg = lambda v: v[..., 0] / np.maximum(v[..., 1], 1)
RB = {'film': (586, 340, 694, 399), 'rough': (586, 340, 694, 399)}; LB = (381, 331, 859, 649); LY = {'film': 366, 'rough': 365}
def top_class(ns_, x0, y0, x1, y1):
    """per px of the box: is most of its head cells' showing class skin before the lips (1, 2), skin behind (BEH), or other; -1 no head cell"""
    S = ns_['S']; r0, c0, tid, shows = ns['cells_of'](ns_, x0, y0, x1, y1); H, W = y1 - y0 + 1, x1 - x0 + 1
    sh = shows.reshape(H, S, W, S).transpose(0, 2, 1, 3).reshape(H, W, S * S); ok = (tid >= 0).reshape(H, S, W, S).transpose(0, 2, 1, 3).reshape(H, W, S * S)
    front = (np.isin(sh, [1, 2]) & ok).sum(2); beh = (np.isin(sh, BEH) & ok).sum(2); oth = ok.sum(2) - front - beh; n = ok.sum(2)
    k = np.full((H, W), -1); m = n > 0; k[m & (front >= beh) & (front >= oth)] = 0; k[m & (beh > front) & (beh >= oth)] = 1; k[m & (oth > front) & (oth > beh)] = 2; return k
SETS = {}; INFO = {}
for t in ('film', 'rough'):
    d = ns['D'][t]; R = d['R']; L = d['L']; T0 = R['T0']; sb = R['sb_']; part = R['part']; num = R['num']; Cb = d['Cb']; P0 = R['h']['P'] * 1000.0; nP = len(sb); S = R['S']
    skin = part == num['skin']; W2 = sorted(pts(F2[t])); ly = LY[t]
    # rest: for each triangle the least px row in which a cell shows it; for each point the least over its triangles; and whether shown at all
    Rt = R['tid']; ok = (Rt >= 0) & (Rt < len(T0)); cy, cx = np.nonzero(ok); prow = (cy + R['y0b']) // S; trmin = np.full(len(T0), 10 ** 6); np.minimum.at(trmin, Rt[cy, cx], prow)
    pmin = np.full(nP, 10 ** 6)
    for j in range(3): np.minimum.at(pmin, T0[:, j], trmin)
    # triangles that touch the edge of the rest read's cells cannot be vouched for: a point of such a triangle is left out
    edge = np.zeros(len(T0), bool)
    for sl in (Rt[0, :], Rt[-1, :], Rt[:, 0], Rt[:, -1]):
        e = sl[(sl >= 0) & (sl < len(T0))]; edge[e] = True
    pedge = np.zeros(nP, bool); pedge[T0[edge].ravel()] = True
    ax = np.abs(P0[:, 0]); okp = skin & ~sb & (ax <= 31.0) & (pmin >= ly - 4) & (pmin < 10 ** 6) & ~pedge
    # grow from the seed over triangle sides
    adj = collections.defaultdict(set)
    for a, b, c in T0[skin[T0].all(1)]:
        adj[a] |= {b, c}; adj[b] |= {a, c}; adj[c] |= {a, b}
    seed = [p for p in W2 if okp[p]]; got = set(seed); todo = list(seed)
    while todo:
        p = todo.pop()
        for q in adj[p]:
            if okp[q] and q not in got: got.add(q); todo.append(q)
    # V7: corners of triangles any cell of which shows as skin behind the lips at the laugh
    Lt = L['tid']; okL = (Lt >= 0) & (Lt < len(T0)) & np.isin(L['shows'], BEH); tb = np.zeros(len(T0), bool); tb[Lt[okL]] = True; v7 = np.zeros(nP, bool); v7[T0[tb].ravel()] = True
    white = (Cb[:, :3] == 255).all(1)
    final = sorted(p for p in got if not v7[p] and white[p]); SETS[t] = np.array(final, int)
    fall = np.clip((31.0 - ax) / 8.0, 0, 1)
    INFO[t] = dict(d=d, fall=fall, P0=P0, sb=sb, T0=T0)
    f = np.array(final, int)
    print('==', t, '| the second form wrote', len(W2), '| of them allowed by the grow\'s rules (not behind the lips, within 31 mm, V4 at rest, inside the rest read)', len(seed), '| grown to', len(got), '| less V7\'s points', int(sum(v7[p] for p in got)), '(of the seed: %d)' % int(sum(v7[p] for p in seed)), '| less not white', int(sum((not white[p]) and (not v7[p]) for p in got)), '| THE SET', len(final))
    print('   the set\'s rest places: |x| 0..%.1f mm, y %.1f..%.1f, z %.1f..%.1f | with fall 1: %d, between: %d, 0: %d | of the second form\'s 9 middle points in the set: %s' % (ax[f].max(), P0[f, 1].min(), P0[f, 1].max(), P0[f, 2].min(), P0[f, 2].max(), int((fall[f] >= 1).sum()), int(((fall[f] > 0) & (fall[f] < 1)).sum()), int((fall[f] <= 0).sum()), sorted(set(final) & {0, 171, 353, 2412, 5524, 5525, 5815, 5829, 6334}) if t == 'film' else 'film only'))
    print('   second form\'s points left out, by why: beyond 31 mm %d | behind the lips %d | V4 at rest or outside the rest read %d | V7 %d' % (int(sum(ax[p] > 31 for p in W2)), int(sum(sb[p] for p in W2)), int(sum((ax[p] <= 31) and (not sb[p]) and not okp[p] for p in W2)), int(sum(okp[p] and v7[p] for p in W2))))
def colours(t, depth):
    i = INFO[t]; C = i['d']['Cb'].copy(); f = SETS[t]; g = 255 - np.round(depth * i['fall'][f]); C[f, 1] = g; C[f, 2] = g; return C
def readers(film, rough):
    f = OUT + '/w/film.png'; r = OUT + '/w/rough.png'; subprocess.run(['mkdir', '-p', OUT + '/w']); Image.fromarray(film).save(f); Image.fromarray(rough).save(r)
    subprocess.run(['python3', '-B', '/tmp/vh/ulrow/upper_lip_red_row.py', f, r, OUT + '/w/u.json', 'sum', 'sum'], capture_output=True); subprocess.run(['python3', '-B', '/tmp/vh/lipline/lips_line_rest.py', f, r, OUT + '/w/r.json', 'sum', 'sum'], capture_output=True)
    u = json.load(open(OUT + '/w/u.json'))['rows']; q = json.load(open(OUT + '/w/r.json'))['rows']; o = {}
    for n in ('film', 'rough'):
        a = u[n]; b = q[n]; o[n] = 'U1 %d | U2 %.1f | U3 %d and %.1f | U4 %.1f and %d | first line %.3f | second line %.1f | row y %d' % (a['U1_columnsWithNoUpperLipOfThe28'], a['U2_upperLipsMiddlePxHighOverThe28'], a['U3_columnsWithNoUpperLipOfThe11Middle'], a['U3_middlePxHighOverThe11Middle'], a['U4_lowerLipsMiddlePxHighOverThe28'], a['U4_lowerLipsGreatestOverThe28'], b['R1_shareOverThe11MiddleColumns'], b['R2_greatestOverTheMiddleValueOnTheLinesRow'], b['theLinesRowY'])
    return o
def v5rest(img, t):
    ly = LY[t]; lip = img[ly - 3:ly, 624:652].astype(float); sk = img[ly - 10:ly - 5, 624:652].astype(float); return rg(lip).mean() / rg(sk).mean()
def v1rest(img, t):
    ly = LY[t]; a = img[ly - 3:ly].astype(float); m = rg(a[:, 637:648]).mean(); return m / rg(a[:, 624:637]).mean(), m / rg(a[:, 648:652]).mean()
print('today, the placed pair by the readers:', readers(ns['D']['film']['W'], ns['D']['rough']['W']))
print('the second form\'s rest stills by the readers:', readers(ns['D']['film']['T'], ns['D']['rough']['T']))
for t in ('film', 'rough'):
    d = ns['D'][t]; ly = LY[t]; dW = (d['W'].astype(int) != d['T'].astype(int)).any(2); ys, xs = np.nonzero(dW)
    print('  ', t, '| the second form by V4\'s measure (px that differ at rest more than 4 px above the line\'s row):', int((ys < ly - 4).sum()), '| V5 at rest: placed %.4f, second form %.4f' % (v5rest(d['W'], t), v5rest(d['T'], t)), '| V1 at rest (middle over left, middle over right): placed %.3f, %.3f; second form %.3f, %.3f' % (v1rest(d['W'], t) + v1rest(d['T'], t)))
def _ext(L_):
    S_ = L_['S']; return (-(-L_['x0b'] // S_), -(-L_['y0b'] // S_), (L_['x0b'] + L_['tid'].shape[1]) // S_ - 1, (L_['y0b'] + L_['tid'].shape[0]) // S_ - 1)
_e = [_ext(INFO[t]['d']['L']) for t in ('film', 'rough')]; LB = (max(LB[0], *[e[0] for e in _e]), max(LB[1], *[e[1] for e in _e]), min(LB[2], *[e[2] for e in _e]), min(LB[3], *[e[3] for e in _e]))
print('the laugh\'s box as the two rasters hold it (px):', LB, '| the rasters:', _e)
KL = {t: top_class(INFO[t]['d']['L'], *LB) for t in ('film', 'rough')}
SECL = {t: np.asarray(Image.open('/tmp/vh/ulr2/t/lit/vince_%s_cam_laugh.png' % t).convert('RGB')).astype(float) for t in ('film', 'rough')}
def laugh_read(t, pic, tag):
    d = INFO[t]['d']; A = d['LS']; x0, y0, x1, y1 = LB; a = A[y0:y1 + 1, x0:x1 + 1]; b = pic[y0:y1 + 1, x0:x1 + 1].astype(float); k = KL[t]
    dif = (a != b).any(2); red = (b[..., 1] < a[..., 1]) | (b[..., 2] < a[..., 2]); drop = a[..., 1] - b[..., 1]
    v7n = int((red & (k == 1)).sum())
    # the band: in each column, the px of showing skin made redder by 3 or more, counted up from the opening's upper edge (the lowest showing-skin px above the first px of the column that is not showing skin, in the upper half)
    H, W = k.shape; hts = []; inband = np.zeros((H, W), bool); cols = []
    for x in range(W):
        col = k[:, x]; nz = np.nonzero((col == 1) | (col == 2))[0]
        if not len(nz): continue
        top = nz.min(); yy = top - 1; h = 0
        while yy >= 0 and col[yy] == 0 and drop[yy, x] >= 3: h += 1; yy -= 1
        yy2 = top - 1
        while yy2 >= 0 and col[yy2] == 0 and (top - 1 - yy2) < BAND[t]: inband[yy2, x] = True; yy2 -= 1
        hts.append(h); cols.append(x + x0)
    hts = np.array(hts); off = int((dif & ~inband).sum())
    s = '%s %s | laugh: px that differ %d | V7 px that show skin behind the lips made redder %d | V2 height of the redder px up from the opening, middle %.1f, least %d, greatest %d, over %d columns (x %d..%d), columns with none %d | V6 px that differ outside the band of %d px: %d (of them showing skin %d, behind %d, other %d)' % (t, tag, int(dif.sum()), v7n, np.median(hts) if len(hts) else 0, hts.min() if len(hts) else 0, hts.max() if len(hts) else 0, len(hts), min(cols), max(cols), int((hts == 0).sum()), BAND[t], off, int((dif & ~inband & (k == 0)).sum()), int((dif & ~inband & (k == 1)).sum()), int((dif & ~inband & (k == 2)).sum()))
    return s, drop, inband
BAND = {'film': int(float(__import__('os').environ.get('BAND_FILM', 12))), 'rough': int(float(__import__('os').environ.get('BAND_ROUGH', 12)))}
for t in ('film', 'rough'): print(laugh_read(t, SECL[t], 'the second form\'s own draw')[0])
for depth in DEPTHS:
    pic = {}; lp = {}
    for t in ('film', 'rough'):
        d = INFO[t]['d']; C = colours(t, depth); pic[t] = ns['carry'](d['W'], d['R'], RB[t], d['Cb'], C); lp[t] = ns['carry'](d['LS'].astype('uint8'), d['L'], LB, d['Cb'], C)
    o = readers(pic['film'], pic['rough']); print('== depth', depth, '(G and B %d where the fall is 1)' % (255 - depth))
    for t in ('film', 'rough'):
        d = INFO[t]['d']; ly = LY[t]; dW = (d['W'].astype(int) != pic[t].astype(int)).any(2); ys, xs = np.nonzero(dW)
        print('  ', t, 'rest:', o[t], '| px that differ', len(ys), ('rows y %d..%d' % (ys.min(), ys.max())) if len(ys) else '', '| V4 px more than 4 above the line\'s row:', int((ys < ly - 4).sum()), '| V5 %.4f' % v5rest(pic[t], t), '| V1 %.3f, %.3f' % v1rest(pic[t], t))
        s, drop, inband = laugh_read(t, lp[t], 'by the sum'); print('  ', s)
        if t == 'rough':
            # V3: the mean G drop by column along the band, over the columns that show points 23 to 31 mm out
            P0 = INFO[t]['P0']; L = d['L']; X = (L['X'] + L['x0b']) / L['S']; f = SETS[t]; ax = np.abs(P0[f, 0])
            for side, sg in (('left end', -1), ('right end', 1)):
                m = (ax >= 23) & (ax <= 31) & (np.sign(P0[f, 0]) == sg)
                if not m.any(): print('     V3', side, ': no point of the set stands 23 to 31 mm out'); continue
                xa, xb = int(X[f[m]].min()), int(X[f[m]].max()); cs = range(max(xa, LB[0]), min(xb, LB[2]) + 1); mean = [float(drop[:, x - LB[0]][inband[:, x - LB[0]]].mean()) if inband[:, x - LB[0]].any() else 0.0 for x in cs]
                inner_x = X[f[m]][np.argmin(ax[m])]; mean = mean if abs(inner_x - xa) < abs(inner_x - xb) else mean[::-1]  # going outward
                rise = max([mean[i + 1] - mean[i] for i in range(len(mean) - 1)] or [0]); print('     V3', side, ': columns x %d..%d | the mean G drop going outward: first %.1f, last %.1f | greatest rise outward %.1f (bar: no more than 2) | at the outermost column %.1f (bar: under 3)' % (xa, xb, mean[0], mean[-1], rise, mean[-1]))
json.dump({t: {'points': [int(p) for p in SETS[t]], 'fall': [round(float(INFO[t]['fall'][p]), 4) for p in SETS[t]]} for t in SETS}, open(OUT + '/third_set.json', 'w'))

"""line_dark_sum.py: a read and ONE forecast BY SUM (lead's B5453 (4)(a), (b)). No build, no draw, no file of the head written; it
decides nothing. Run in the clone at agent/head-vince: the PLACED pair's files and the placed pair's stills already drawn.
THE RECIPE, written before any of its numbers was read (Dec 9, 2026, after the lead's B5453; a first run was stopped unread
because its laugh sum was slow, and the sum was then made to hold each box's cells once and to carry the laugh's px by the rule alone:
k multiplies the three colours alike, so R over G of a px does not change and no px can come under the rule by it):
 the raster is shade_sum.py's (8 x 8 cells a px, nearest wins; stick, body, room and light NOT drawn), on the page's own read at
  rest from seat1 (/tmp/vh/pw/restb.<tier>.json) and at the laugh (/tmp/vh/pw/laugh.<tier>.json, the 13.3 degree camera);
 (a) the laugh: in the placed pair's lit laugh still, box x 380..860, y 330..650, the px with R over 180 and R over G over 1.9 (the
  first mouth's builder's rule, on MY still, which is not his still nor his file); for each, what its cells show; the points behind
  the lips (the file's extras.skinBehindTheLips) that are corners of triangles shown in those px as skin behind the lips;
 (a2) added after the first full print read 0 such px on my still on both tiers (the rule finds none there): his px are joined BY
  PLACE instead, on the placed film file: the skin points whose rest place lies in his two boxes (the left corner x -45.6..-31.6, y
  -109.6..-103.6, z +27.7..+50.3; the lower lip's inner edge y -109.1..-106.4, z +59.7..+62.1 with |x| under 12, the file's
  thousandths), and the right corner as the left one's mirror (x +31.6..+45.6); the px of my laugh still that show them, and their
  lit colour there; LAUGH set = those of them the file names behind the lips. His still, his file and his camera are not mine.
 (b) the sets: REST film = the points behind the lips that are corners of triangles shown as skin behind the lips in the px x
  641..644 of the line's row y 366, with the island's four (5521, 5537, 5943, 6448); REST rough = the same in x 637..647 of the
  line's row y 365; LAUGH = (a)'s points. A darkening k multiplies the three colours of COLOR_0 of a set's points (rounded to the
  byte). THE SUM: a cell's colour without light is the texel at the cell (in linear light) times its triangle's corners' COLOR_0
  / 255 weighed by the cell's place in the triangle; a px of the still is carried, in linear light, by the ratio of the sum of its
  cells' colour after to before (cells that show no head count as the px's mean before); the light is taken as the SAME on every
  cell of a px, which at the line (shadowed cells beside lit ones) is not known to hold. k runs 0.95, 0.90 .. 0.05, 0.00; the
  least darkening is the greatest k at which lips_line_rest.py on the forecast picture reads film's second line 20 or under and
  rough's first line 0.51 or over.
 the sum's own error, read first: the same sum fed the SECOND FORM's colours on its points, against the second form's drawn rest
  stills (px that differ, the greatest and mean difference), and the readers' numbers on forecast and on draw.
 the loop rows: skin points that share a triangle with a point of the lining (the first mouth's builder's words; his counts film
  127, rough 32 are printed beside mine)."""
import sys, io, json, contextlib, subprocess, os, collections, functools, numpy as np
print = functools.partial(print, flush=True)
from PIL import Image
SRC = open('/tmp/vh/seam/shade_sum.py').read(); PRE = SRC[SRC.index('import sys, io, json'):SRC.index("for nm, SET in ((")]
def raster(tier, pw, cam, box):
    ns = {}; old = sys.argv; sys.argv = ['x', f'public/assets/men/vince-head.{tier}.glb', f'/tmp/vh/pw/{pw}.{tier}.json', 't', box, f'cam={cam}']
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
def lin(c): c = np.asarray(c, float) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
def cells_of(ns, x0, y0, x1, y1):
    S = ns['S']; r0 = y0 * S - ns['y0b']; c0 = x0 * S - ns['x0b']; return r0, c0, ns['tid'][r0:(y1 + 1) * S - ns['y0b'], c0:(x1 + 1) * S - ns['x0b']], ns['shows'][r0:(y1 + 1) * S - ns['y0b'], c0:(x1 + 1) * S - ns['x0b']]
PRECACHE = {}
def pre(ns, x0, y0, x1, y1, only=None):
    k_ = (id(ns), x0, y0, x1, y1)
    if k_ in PRECACHE: return PRECACHE[k_]
    S = ns['S']; T0 = ns['T0']; X = ns['X']; Y = ns['Y']; r0, c0, tid, shows = cells_of(ns, x0, y0, x1, y1)
    ok = (tid >= 0) & (tid < len(T0))
    if only is not None: ok &= np.kron(only, np.ones((S, S), bool))
    iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; px = ix + c0 + 0.5; py = iy + r0 + 0.5
    xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
    d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
    b0 = ((yb - yc) * (px - xc) + (xc - xb) * (py - yc)) / d; b1 = ((yc - ya) * (px - xc) + (xa - xc) * (py - yc)) / d
    B = np.clip(np.stack([b0, b1, 1 - b0 - b1], 1), 0, 1); B /= np.maximum(B.sum(1, keepdims=True), 1e-9)
    UV = ns['UV']; img = ns['img']; Hh, Ww = img.shape[:2]; uv = (B[:, :, None] * UV[tr]).sum(1)
    tex = lin(img[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)])
    N = np.zeros(((y1 - y0 + 1), (x1 - x0 + 1))); np.add.at(N, (iy // S, ix // S), 1)
    PRECACHE[k_] = (iy // S, ix // S, tr, B, tex, N); return PRECACHE[k_]
def albedo(ns, x0, y0, x1, y1, Cnew, only=None):
    """per px of the box: the sum over its head cells of the colour without light, and the count of head cells"""
    gy, gx, tr, B, tex, N = pre(ns, x0, y0, x1, y1, only); out = []
    for C in Cnew:
        a = tex * (B[:, :, None] * (C[tr] / 255.0)).sum(1); A = np.zeros(N.shape + (3,)); np.add.at(A, (gy, gx), a); out.append(A)
    return out, N
def carry(still, ns, box, Cold, Cnew, only=None):
    x0, y0, x1, y1 = box; (A0, A1), N = albedo(ns, x0, y0, x1, y1, [Cold, Cnew], only); S2 = ns['S'] ** 2
    mean0 = A0 / np.maximum(N, 1)[:, :, None]; den = A0 + (S2 - N)[:, :, None] * mean0; num = A1 + (S2 - N)[:, :, None] * mean0
    ratio = np.where((N[:, :, None] > 0) & (den > 1e-12), num / np.maximum(den, 1e-12), 1.0)
    out = still.astype(float).copy(); out[y0:y1 + 1, x0:x1 + 1] = enc(lin(out[y0:y1 + 1, x0:x1 + 1]) * ratio); return np.clip(np.round(out), 0, 255).astype('uint8')
def lines(film, rough):
    f = '/tmp/vh/linedark/w/film.png'; r = '/tmp/vh/linedark/w/rough.png'; Image.fromarray(film).save(f); Image.fromarray(rough).save(r)
    subprocess.run(['python3', '-B', '/tmp/vh/lipline/lips_line_rest.py', f, r, '/tmp/vh/linedark/w/r.json', 'sum', 'sum'], capture_output=True)
    q = json.load(open('/tmp/vh/linedark/w/r.json'))['rows']; return {n: (q[n]['theLinesRowY'], q[n]['R1_shareOverThe11MiddleColumns'], q[n]['R2_greatestOverTheMiddleValueOnTheLinesRow']) for n in q}
CN = ["shaded already", "the line's own (not at the lower middle)", "kept at the lower middle (not the line's own)", "both the line's own and kept at the lower middle", "skin behind, none of these", "skin before the lips"]
BEH = [3, 4, 12]; RBOX = (600, 340, 689, 399); LBOX = (380, 330, 860, 650); ISL = [5521, 5537, 5943, 6448]
F2 = json.load(open('/tmp/vh/ulr2/upper_lip_red_form2.json')); D = {}
for tier, ly, xs in (('film', 366, range(641, 645)), ('rough', 365, range(637, 648))):
    R = raster(tier, 'restb', '0,1.25,0.898,-0.859,1.23,0,70', '540,200,760,440'); L = raster(tier, 'laugh', '0,1.25,0.898,-0.827,1.26,0,13.3', '380,330,860,650')
    sb = R['sb_']; cls = R['cls']; Cb = R['Cb'].astype(float); T0 = R['T0']; part = R['part']; num = R['num']; nP = len(part)
    print('==', tier, '| points', nP, '| skin behind the lips', int(sb.sum()), '| the laugh\'s page read:', str(L['d'].get('what', ''))[:120], '| state', str(L['d'].get('state', ''))[:80])
    # the loop rows
    isk = part[T0] == num['skin']; ili = part[T0] == num['mouth_interior']; lt = isk.any(1) & ili.any(1); loop = np.zeros(nP, bool); loop[T0[lt][isk[lt]]] = True
    key = collections.defaultdict(list)
    for i in np.where(part == num['skin'])[0]: key[R['h']['P'][i].tobytes()].append(i)
    lplace = {R['h']['P'][i].tobytes() for i in np.where(loop)[0]}; loopByPlace = np.array([part[i] == num['skin'] and R['h']['P'][i].tobytes() in lplace for i in range(nP)])
    print(' loop rows (skin points sharing a triangle with a lining point):', int(loop.sum()), 'on', int(lt.sum()), 'triangles (the first mouth\'s builder: film 127 on 148, rough 32 on 64); skin points at a loop row\'s place:', int(loopByPlace.sum()))
    # the rest set
    r0, c0, tid, shows = cells_of(R, min(xs), ly, max(xs), ly); m = np.isin(shows, BEH) & (tid >= 0) & (tid < len(T0)); cand = np.unique(T0[tid[m]]); rest = sorted(int(p) for p in cand if sb[p]); notbeh = sorted(int(p) for p in cand if not sb[p])
    if tier == 'film': rest = sorted(set(rest) | set(ISL))
    # (a) the laugh
    LS = np.asarray(Image.open('/tmp/vh/sr/lit/vince_%s_cam_laugh.png' % tier).convert('RGB')).astype(float); x0, y0, x1, y1 = LBOX; sub = LS[y0:y1 + 1, x0:x1 + 1]
    hot = (sub[:, :, 0] > 180) & (sub[:, :, 0] / np.maximum(sub[:, :, 1], 1) > 1.9); hy, hx = np.nonzero(hot); hx += x0; hy += y0; S = L['S']; lset = set(); kinds = collections.Counter(); grp = collections.defaultdict(lambda: [0, set(), set(), [9999, 9999, -1, -1]])
    for x, y in zip(hx.tolist(), hy.tolist()):
        _, _, t1, s1 = cells_of(L, x, y, x, y); cnt = collections.Counter(s1.ravel().tolist()); top = cnt.most_common(1)[0][0]
        nm = 'showing skin' if top in (1, 2) else 'skin behind the lips' if top in BEH else L['NAMES'][top]; kinds[nm] += 1
        mb = np.isin(s1, BEH) & (t1 >= 0) & (t1 < len(T0)); ms = np.isin(s1, [1, 2]) & (t1 >= 0) & (t1 < len(T0)); pb = {int(p) for p in np.unique(T0[t1[mb]]) if sb[p]}; lset |= pb
        g = 'left of x 560' if x < 560 else 'right of x 690' if x > 690 else 'x 560..690'; G = grp[g]; G[0] += 1; G[1] |= pb; G[2] |= {int(p) for p in np.unique(T0[t1[ms]])}; G[3] = [min(G[3][0], x), min(G[3][1], y), max(G[3][2], x), max(G[3][3], y)]
    print(' (a) the lit laugh still of the placed pair: px with R over 180 and R over G over 1.9 in the box x 380..860, y 330..650:', len(hx), '| by what most of the px\'s cells show:', dict(kinds))
    img = R['img']; UV = R['UV']; Hh, Ww = img.shape[:2]
    def tex(ps): return img[np.clip((UV[ps][:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((UV[ps][:, 0] * Ww).astype(int), 0, Ww - 1)]
    def say(name, ps):
        ps = sorted(ps)
        if not ps: print('  ', name, ': 0 points'); return
        a = np.array(ps); c = collections.Counter(tuple(int(v) for v in Cb[p]) for p in ps); t = tex(a).mean(0)
        print('  ', name, ':', len(ps), 'points | kinds:', {CN[k]: int(n) for k, n in sorted(collections.Counter(cls[a].tolist()).items())}, '| stored COLOR_0:', dict(c.most_common(4)), '| the base colour picture at them, mean (%.0f,%.0f,%.0f)' % tuple(t), '| loop rows among them:', int(loop[a].sum()), '(at a loop row\'s place %d)' % int(loopByPlace[a].sum()), '| written by the second form:', len(set(ps) & set().union(*[set(g['points']) for g in F2[tier]['groups']])), '| numbers', ps[0], '..', ps[-1])
    for g in sorted(grp): print('   ', g, ':', grp[g][0], 'px')
    near = (sub[:, :, 0] > 160) & (sub[:, :, 0] / np.maximum(sub[:, :, 1], 1) > 1.7); rg = sub[:, :, 0] / np.maximum(sub[:, :, 1], 1)
    print('   read beside it: px with R over 160 and R over G over 1.7:', int(near.sum()), '| the greatest R over G among px with R over 180: %.2f' % (rg[sub[:, :, 0] > 180].max() if (sub[:, :, 0] > 180).any() else 0), '| px with R over 180:', int((sub[:, :, 0] > 180).sum()))
    P0 = R['h']['P'] * 1000.0; skin = part == num['skin']; lset = set()
    HIS = {'the left corner (his 362 px on 61 rows)': (P0[:, 0] >= -45.6) & (P0[:, 0] <= -31.6) & (P0[:, 1] >= -109.6) & (P0[:, 1] <= -103.6) & (P0[:, 2] >= 27.7) & (P0[:, 2] <= 50.3),
           'the right corner, the mirror box (his 5 px)': (P0[:, 0] >= 31.6) & (P0[:, 0] <= 45.6) & (P0[:, 1] >= -109.6) & (P0[:, 1] <= -103.6) & (P0[:, 2] >= 27.7) & (P0[:, 2] <= 50.3),
           "the lower lip's inner edge (his 93 px on 13 rows)": (np.abs(P0[:, 0]) < 12) & (P0[:, 1] >= -109.1) & (P0[:, 1] <= -106.4) & (P0[:, 2] >= 59.7) & (P0[:, 2] <= 62.1)}
    print('   rest places of the skin, the file\'s thousandths: x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f' % (P0[skin, 0].min(), P0[skin, 0].max(), P0[skin, 1].min(), P0[skin, 1].max(), P0[skin, 2].min(), P0[skin, 2].max()))
    Lt = L['tid']; Lsh = L['shows']; okc = (Lt >= 0) & (Lt < len(T0)); Sx = L['S']; D_px = {}
    for nm, mk in HIS.items():
        pts = np.where(mk & skin)[0]; inb = [int(p) for p in pts if sb[p]]; lset |= set(inb); has = np.zeros(nP, bool); has[pts] = True
        cy, cx = np.nonzero(okc & has[T0[np.clip(Lt, 0, len(T0) - 1)]].any(2)); pxs = sorted({((x + L['x0b']) // Sx, (y + L['y0b']) // Sx) for x, y in zip(cx.tolist(), cy.tolist())}); pxs = [q for q in pxs if 0 <= q[0] < 1280 and 0 <= q[1] < 720]
        v = np.array([LS[y, x] for x, y in pxs]) if pxs else np.zeros((0, 3)); D_px[nm] = pxs
        print('   ', nm, ':', len(pts), 'skin points in the box, behind the lips', len(inb), '| px of my laugh still that show them:', len(pxs), ('box x %d..%d y %d..%d' % (min(q[0] for q in pxs), max(q[0] for q in pxs), min(q[1] for q in pxs), max(q[1] for q in pxs))) if pxs else '', '| lit there: mean (%.0f,%.0f,%.0f), greatest R %.0f, px with R over 180: %d, with R over G over 1.9: %d, with both: %d' % ((tuple(v.mean(0)) + (v[:, 0].max(), int((v[:, 0] > 180).sum()), int((v[:, 0] / np.maximum(v[:, 1], 1) > 1.9).sum()), int(((v[:, 0] > 180) & (v[:, 0] / np.maximum(v[:, 1], 1) > 1.9)).sum()))) if len(v) else (0, 0, 0, 0, 0, 0, 0)))
        say('    all the skin points in the box', [int(p) for p in pts]); say('    those behind the lips', inb)
    say('LAUGH set (the points behind the lips in his boxes, by place)', lset); say('REST set', rest); print('   REST set numbers:', rest, '| corners of those triangles that the file does not name behind the lips (not in the set):', notbeh)
    allset = sorted(set(rest) | lset); say('BOTH sets together', allset)
    D[tier] = dict(R=R, L=L, Cb=Cb, rest=rest, lset=sorted(lset), allset=allset, LS=LS, hot=hot, hispx=D_px, W=np.asarray(Image.open('/tmp/vh/lit/%s/vince_%s_cam_rest.png' % (tier, tier)).convert('RGB')), T=np.asarray(Image.open('/tmp/vh/ulr2/rest/%s/vince_%s_cam_rest.png' % (tier, tier)).convert('RGB')))
# the sum's own error on the second form
fc = {}
for tier in D:
    d = D[tier]; C2 = d['Cb'].copy()
    for g in F2[tier]['groups']: C2[g['points']] = g['colour']
    fc[tier] = carry(d['W'], d['R'], RBOX, d['Cb'], C2); dif = (d['W'].astype(int) != d['T'].astype(int)).any(2); e = np.abs(fc[tier].astype(int) - d['T'].astype(int))[dif]
    print('the sum\'s own error,', tier, ': px the second form\'s draw differs from the placed pair\'s in', int(dif.sum()), '| forecast against draw on those px: greatest', int(e.max()), 'mean %.2f' % e.mean(), '| px the forecast changes outside them', int(((fc[tier].astype(int) != d['W'].astype(int)).any(2) & ~dif).sum()))
print(' the lines (row y, first line, second line) on the forecast of the second form:', lines(fc['film'], fc['rough']), '| on its draw:', lines(D['film']['T'], D['rough']['T']), '| on the placed pair:', lines(D['film']['W'], D['rough']['W']))
# the forecast
print('THE FORECAST BY SUM, k on the REST set and the LAUGH set of each tier (k 1.00 = as placed):')
found = {}
for k in [round(1 - 0.05 * i, 2) for i in range(1, 21)]:
    pic = {}; row = []
    for tier in D:
        d = D[tier]; C2 = d['Cb'].copy(); C2[d['allset']] = np.round(C2[d['allset']] * k); pic[tier] = carry(d['W'], d['R'], RBOX, d['Cb'], C2)
        allpx = sorted(set().union(*[set(v) for v in d['hispx'].values()]))
        if allpx:
            bx = (min(q[0] for q in allpx), min(q[1] for q in allpx), max(q[0] for q in allpx), max(q[1] for q in allpx)); ls = carry(d['LS'].astype('uint8'), d['L'], bx, d['Cb'], C2).astype(float); v0 = np.array([d['LS'][y, x] for x, y in allpx]); v1 = np.array([ls[y, x] for x, y in allpx])
            row.append('%s laugh, the %d px that show his places: mean (%.0f,%.0f,%.0f) to (%.0f,%.0f,%.0f), px with R over 180 %d to %d, changed at all %d' % ((tier, len(allpx)) + tuple(v0.mean(0)) + tuple(v1.mean(0)) + (int((v0[:, 0] > 180).sum()), int((v1[:, 0] > 180).sum()), int((v0 != v1).any(1).sum()))))
    q = lines(pic['film'], pic['rough']); okf = q['film'][2] <= 20; okr = q['rough'][1] >= 0.51
    if okf and 'film' not in found: found['film'] = k
    if okr and 'rough' not in found: found['rough'] = k
    print('  k %.2f | film row %d first %.3f second %.1f %s | rough row %d first %.3f second %.1f %s | %s' % (k, q['film'][0], q['film'][1], q['film'][2], 'second line 20 or under' if okf else 'over 20', q['rough'][0], q['rough'][1], q['rough'][2], 'first line 0.51 or over' if okr else 'under 0.51', ' | '.join(row)))
print('the least darkening by this sum (the greatest k of the steps):', found or 'none of the steps')

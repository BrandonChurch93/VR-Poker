#!/usr/bin/env python3
"""SCRATCH t2_dots5.py <glbio dir> <rough glb> <records' file glb> <far_keep dir> <farlog.py print> <dots2.out>
B6018 (2), NOT MET line 4 (the far dots, rough). Words and bar pushed first: b6018/dots5.words.txt. By files and kept records; nothing is written;
no make, no draw, no bar. t2_dots.py's own laying (the file named, at each tick's kept eye and pose; the teeth nodes as the records pose them).
Per dot px and per control px, for the four sample places (as written, and y turned over):
 (a) the triangle that owns the sample: the nearest that the flat-colour still draws there: a facing triangle of the head's draw, an all-skin
     triangle seen from behind (the still's second draw, cyan), or a facing triangle of a teeth node;
 (b) whether the px's middle lies inside it;
 (c) where not: the colour its plane gives at the middle from its points' COLOR_0 as maskhead.py lays them (teeth: the flat material colour),
     the colour at the nearest place inside, the dot's drawn colour and the colour one sample of four would need (dots2.out);
     print only: on the head as shipped, how many texels the carried picture's place lies from the nearest inside place, and both texels.
 (d) the counts, dots against control."""
import sys, io, json, contextlib, re, numpy as np
argv = sys.argv[:]; src = open('/tmp/l25/t2_dots.py').read(); src = src[src.index('import sys, re, numpy'):src.index('G = 8; names')]
sys.argv = argv[:6]; ns = {'__name__': 'dots5'}; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(src, 't2_dots.py', 'exec'), ns)
P0, T, kind, FAR, part, px_of = (ns[k] for k in ('P0', 'T', 'kind', 'FAR', 'part', 'px_of')); glbio = ns['ns']['glbio']
g0, b0 = glbio.load(argv[3]); dP = P0 - glbio.read_draw(g0, b0, 'head')['attrs']['POSITION'].astype(float)
g, b = glbio.load(argv[2]); D = glbio.read_draw(g, b, 'head'); UV = D['attrs']['TEXCOORD_0'].astype(float).reshape(len(P0), -1)[:, :2]
pal = np.array([[128, 128, 128], [255, 0, 0], [0, 255, 0], [255, 255, 0], [255, 0, 255], [255, 255, 255], [255, 128, 0], [128, 0, 255]], float)
COL = pal[part]; TEETHCOL = {'teeth_upper': np.array([255., 0, 0]), 'teeth_lower': np.array([0., 255, 0])}; CYAN = np.array([0., 255, 255])
img = None
try:
    from PIL import Image
    node = glbio.node_of(g, 'head'); nd = node if isinstance(node, dict) else g['nodes'][node]; pr = g['meshes'][nd['mesh']]['primitives'][0]
    tex = g['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']; im = g['textures'][tex]['source']
    img = np.asarray(Image.open(io.BytesIO(bytes(glbio.image_bytes(g, b, im)))).convert('RGB')).astype(int); print('the shipped head\'s colour picture: %d x %d texels' % (img.shape[1], img.shape[0]))
except Exception as e: print('the shipped head\'s colour picture was not opened (%s): the texel print is left out' % str(e)[:120])
dotcol = {}
for l in open(argv[6]):
    m = re.match(r'tick (\d+), dot px (\d+),(\d+):.*colours \[(.*?)\] against \[(.*?)\], one sample of four would be \[(.*?)\]', l)
    if m: dotcol[(int(m.group(1)), int(m.group(2)), int(m.group(3)))] = tuple([int(v) for v in m.group(k).split(',')] for k in (4, 5, 6))
SAMP = [(.375, .125), (.875, .375), (.125, .625), (.625, .875)]
WAYS = {'as written': SAMP, 'y turned over': [(sx, 1 - sy) for sx, sy in SAMP]}
def bary(a, bb, c, X, Y):
    ar = (bb[0] - a[0]) * (c[1] - a[1]) - (bb[1] - a[1]) * (c[0] - a[0])
    w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / ar; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / ar; return np.array([w0, w1, 1 - w0 - w1])
def carry(w, z, attr):  # the plane's own value at a place, right for the eye's depth
    q = w / z; return (q[:, None] * attr).sum(0) / q.sum()
def inside_place(a, bb, c, p):  # the nearest place of the triangle to p, in px
    best = None
    for u, v in ((a, bb), (bb, c), (c, a)):
        d = v[:2] - u[:2]; t = np.clip(((p - u[:2]) * d).sum() / max((d * d).sum(), 1e-18), 0, 1); q = u[:2] + t * d; dd = np.linalg.norm(q - p)
        if best is None or dd < best[0]: best = (dd, q)
    return best
def owner(F, S, X, Y):
    best = (1e9, None)
    def scan(Sx, I, lab, colf, kindf):
        nonlocal best
        A, B, C = Sx[I[:, 0]], Sx[I[:, 1]], Sx[I[:, 2]]; lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
        ar = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        for k in np.flatnonzero((hi[:, 0] >= X) & (lo[:, 0] <= X) & (hi[:, 1] >= Y) & (lo[:, 1] <= Y) & (np.abs(ar) > 1e-12)):
            faces = ar[k] * F['sign'] > 0; kk = kindf(k)
            if not faces and kk != 2: continue  # the still draws fronts only, and the all-skin triangles' backs in cyan
            w = bary(A[k], B[k], C[k], X, Y)
            if (w < 0).any(): continue
            z = 1 / (w / np.array([A[k, 2], B[k, 2], C[k, 2]])).sum()
            if z < best[0]: best = (z, dict(lab=lab, k=int(k), tri=(A[k], B[k], C[k]), pts=I[k], faces=bool(faces), kind=kk, col=colf(k, faces), uv=(UV[I[k]] if lab == 'head' else None)))
    scan(S, T, 'head', lambda k, f: COL[T[k]] if f else np.tile(CYAN, (3, 1)), lambda k: int(kind[k]))
    for nm, (St, It) in zip(F['tnames'], F['teeth']): scan(St, It, nm, lambda k, f, nm=nm: np.tile(TEETHCOL[nm], (3, 1)), lambda k: 0)
    return best
names = {2: 'skin', 0: 'the piece', -1: 'skin and piece'}
tot = {w: {'dot': [0, 0, 0, 0], 'control': [0, 0, 0, 0]} for w in WAYS}  # px, px with a middle outside, samples outside, px where carried differs from inside
for tick in sorted(px_of):
    F = FAR[tick]; J = json.load(open('%s/rough.pose.on.%d.json' % (argv[4], tick))); F['tnames'] = [q['name'] for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')]
    S = F['px'](F['W'] + dP @ F['M'].T); dots = [(x, y) for w, x, y in px_of[tick] if w == 'dot']; ds = set(dots)
    ctl = [((x + 3, y) if (x + 3, y) not in ds else (x - 3, y)) for x, y in dots]
    for what, lst in (('dot', dots), ('control', ctl)):
        for x, y in lst:
            mid = np.array([x + .5, y + .5]); dc = dotcol.get((tick, x, y)) if what == 'dot' else None
            print('tick %d, %s px %d,%d%s' % (tick, what, x, y, (': drawn %s against %s; one sample of four would be %s' % dc) if dc else ''))
            for way, SP in WAYS.items():
                nout = 0; diff = False; line = []
                for sx, sy in SP:
                    z, o = owner(F, S, x + sx, y + sy)
                    if o is None: line.append('%.3f %.3f: none' % (sx, sy)); continue
                    a, bb, c = o['tri']; w = bary(a, bb, c, mid[0], mid[1]); ins = bool((w >= 0).all()); zz = np.array([a[2], bb[2], c[2]])
                    who = ('%s triangle %d (%s%s)' % (o['lab'], o['k'], names[o['kind']] if o['lab'] == 'head' else 'teeth', '' if o['faces'] else ', seen from behind')) + (' parts %s' % ' '.join(str(int(part[q])) for q in o['pts']) if o['lab'] == 'head' else '')
                    if ins: line.append('%.3f %.3f: %s, middle inside' % (sx, sy, who)); continue
                    nout += 1; dd, q = inside_place(a, bb, c, mid); wi = np.clip(bary(a, bb, c, q[0], q[1]), 0, None); wi /= wi.sum()
                    cc = carry(w, zz, o['col']); ci = carry(wi, zz, o['col']); same = bool(np.abs(cc - ci).max() < 0.5); diff = diff or not same
                    t = '%.3f %.3f: %s, middle OUTSIDE by %.2f px; plane\'s colour at the middle %s, at the nearest inside place %s (%s)' % (sx, sy, who, dd, np.round(cc).astype(int).tolist(), np.round(ci).astype(int).tolist(), 'the same' if same else 'DIFFER')
                    if o['uv'] is not None and img is not None:
                        H, Wd_ = img.shape[:2]; uc = carry(w, zz, o['uv']) * (Wd_, H); ui = carry(wi, zz, o['uv']) * (Wd_, H)
                        tx = lambda u: img[int(np.clip(np.floor(u[1]), 0, H - 1)), int(np.clip(np.floor(u[0]), 0, Wd_ - 1))].tolist()
                        t += '; shipped head, print only: carried picture\'s place %.1f texels from the inside one, texel %s against %s' % (np.linalg.norm(uc - ui), tx(uc), tx(ui))
                    line.append(t)
                r = tot[way][what]; r[0] += 1; r[1] += 1 if nout else 0; r[2] += nout; r[3] += 1 if diff else 0
                print('   samples %s: middle outside the owner at %d of 4' % (way, nout))
                for t in line: print('      ' + t)
print('== (d) THE COUNTS')
for way in WAYS:
    d, c = tot[way]['dot'], tot[way]['control']
    print('samples %s: dot px with the middle outside an owner %d of %d (samples %d of %d); control px %d of %d (samples %d of %d); px where the carried colour differs from the inside colour: dots %d, control %d' % (way, d[1], d[0], d[2], 4 * d[0], c[1], c[0], c[2], 4 * c[0], d[3], c[3]))
    i = d[1] > c[1]; ii = d[3] > 0 and d[3] == d[1]
    print('   bar (i) more dot px than control px: %s; bar (ii) the carried colour nearer the dot\'s colour than the inside colour at the dot px so counted: %s -> the guess %s on this way' % ('yes' if i else 'NO', 'to be read from the lines above' if d[3] else 'NO (the two colours are the same at every one)', 'DOES NOT HOLD' if not (i and d[3]) else 'is read from the lines above'))

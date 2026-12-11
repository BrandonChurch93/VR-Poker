#!/usr/bin/env python3
"""SCRATCH a9.py: a8.py with two prints more in each pose (see a9.words.txt): the upper half's moved points, and the shapes' own normal steps. SCRATCH a8.py: see a8.words.txt (list line 18, Q2 and Q3). By files alone, c98.py's reader with the pose's record named: bcbbbe7c's film against the tip's
film, the head's draw, in three poses at the page's seat (the laugh, the spoken shape, the hold; the records of my own kept stills). In a window over the mouth:
how many skin points differ posed, by how much, by quarter; which shapes that weigh in the pose differ in their steps there. And at rest: the skin's normals,
its uv, and the files' pictures by sha256. Reads two film files and three records; writes nothing. No light, no draw, no bar."""
import io, contextlib, hashlib, json, numpy as np
BASE, TIP = '/tmp/s113/base.film.glb', '/tmp/s113/tip/donnie-head.film.glb'
LAUGH = '/tmp/l16/str/base_film_laugh_seat26.3.png.record.json'
POSES = [('the laugh', LAUGH), ('the spoken shape', '/tmp/l16/str/base_film_spoken_seat26.3.png.record.json'), ('the hold', '/tmp/l16/str/base_film_hold_seat26.3.png.record.json')]
src0 = open('/tmp/l98/c98.py').read(); cut = src0.index('R = [(lab, read(glb), pg, pc)')
b = 'return dict(nU=nU, skin=skin, bx=bx, sg=sg)'; assert src0.count(b) == 1 and src0.count(LAUGH) == 1
X0, X1, Y0, Y1 = 730, 950, 490, 590
def quarters(S, mx, my):
    return ', '.join('%s %s %d' % (a, c, int((uy & lx).sum())) for a, uy in (('upper', S[:, 1] < my), ('lower', S[:, 1] >= my)) for c, lx in (('left', S[:, 0] < mx), ('right', S[:, 0] >= mx)))
first = True
for pose, rec in POSES:
    W = json.load(open(rec))['face']['shapes']; on = sorted(k for k, v in W.items() if v)
    src = src0[:cut].replace(LAUGH, rec).replace(b, 'return dict(nU=nU, skin=skin, bx=bx, sg=sg, posed=posed, world=world, px=px, glbio=glbio)')
    G = {}
    try:
        with contextlib.redirect_stdout(io.StringIO()): exec(compile(src, 'c98.py', 'exec'), G); D = G['read'](BASE)
    except Exception as e:
        print('%s: THE READER DID NOT RUN on this record: %s: %s' % (pose, type(e).__name__, str(e)[:160])); continue
    posed, world, px, glbio = D['posed'], D['world'], D['px'], D['glbio']
    def head(path):
        g, bn = glbio.load(path); H = glbio.read_draw(g, bn, 'head'); n = len(H['attrs']['POSITION'].reshape(-1, 3)); S = np.asarray(px(world(posed(H))))[:, :2]
        used = np.zeros(n, bool); used[np.unique(H['idx'])] = True
        return dict(g=g, bn=bn, H=H, S=S, used=used, part=np.round(H['attrs']['_PART'].reshape(n, -1)[:, 0]).astype(int))
    A, T = head(BASE), head(TIP)
    if first:
        first = False; k0 = (A['part'] == 0) & A['used']
        for nm in ('POSITION', 'NORMAL', 'TEXCOORD_0'):
            if nm in A['H']['attrs'] and nm in T['H']['attrs']:
                a_, t_ = A['H']['attrs'][nm].reshape(len(k0), -1)[k0], T['H']['attrs'][nm].reshape(len(k0), -1)[k0]; d = np.abs(a_ - t_).max(1)
                print('AT REST, all %d skin points, bcbbbe7c\'s film against the tip\'s: %s differs by 0.0001 or more at %d points (the most %.4f).' % (int(k0.sum()), nm, int((d >= 1e-4).sum()), d.max()))
        for lab, h in (("bcbbbe7c's film", A), ("the tip's film", T)):
            im = h['g'].get('images', []); print('   %s: %d pictures in the file, sha256: %s' % (lab, len(im), ' '.join(hashlib.sha256(bytes(glbio.image_bytes(h['g'], h['bn'], i))).hexdigest()[:8] for i in range(len(im)))))
    k = (A['part'] == 0) & A['used'] & (A['S'][:, 0] >= X0) & (A['S'][:, 0] <= X1) & (A['S'][:, 1] >= Y0) & (A['S'][:, 1] <= Y1)
    dp = np.linalg.norm(A['S'][k] - T['S'][k], axis=1); mv = dp >= 0.05; S = A['S'][k]; mx, my = float(np.median(S[:, 0])), float(np.median(S[:, 1])); idx = np.flatnonzero(k)
    print('%s (%d shapes weigh; the three: viseme_aa %s, jawOpen %s, mouthLowerDownLeft %s, mouthLowerDownRight %s): %d skin points in the window, page x %d to %d, y %d to %d.'
          % (pose.upper(), len(on), W.get('viseme_aa', 0), W.get('jawOpen', 0), W.get('mouthLowerDownLeft', 0), W.get('mouthLowerDownRight', 0), int(k.sum()), X0, X1, Y0, Y1))
    print('   posed, %d differ between the two films by 0.05 px or more; the middle of those %.2f px, the most %.2f px; by quarter (about x %.0f, y %.0f): %s.'
          % (int(mv.sum()), float(np.median(dp[mv])) if mv.any() else 0, dp.max() if len(dp) else 0, mx, my, quarters(S[mv], mx, my) if mv.any() else 'none'))
    tn = {}
    for nm, ta in zip(A['H']['names'], A['H']['targets']):
        if W.get(nm) and nm in T['H']['names']:
            d = np.linalg.norm(ta.reshape(-1, 3)[idx] - T['H']['targets'][T['H']['names'].index(nm)].reshape(-1, 3)[idx], axis=1).max() * 1e3
            if d >= 1e-3: tn[nm] = d * abs(W[nm])
    print('   shapes that weigh here and whose step differs in the window: %s.' % (', '.join('%s %.2f mm at its weight' % (a, v) for a, v in sorted(tn.items(), key=lambda t: -t[1])) or 'none'))
    up = mv & (S[:, 1] < my)
    if up.any():
        P = S[up]; Q = T['S'][k][up]; rt = P[:, 0] >= mx
        for nm_, m_ in (("the picture's left", ~rt), ("the picture's right", rt)):
            if m_.any(): print('   the upper half, %s: %d points that differ stand on page x %.0f to %.0f, y %.0f to %.0f on bcbbbe7c\'s; they move %.2f px in the middle and %.2f px at most; on the tip\'s a mean %.2f px in x and %.2f px in y from there.'
                               % (nm_, int(m_.sum()), P[m_, 0].min(), P[m_, 0].max(), P[m_, 1].min(), P[m_, 1].max(), float(np.median(dp[up][m_])), dp[up][m_].max(), (Q[m_, 0] - P[m_, 0]).mean(), (Q[m_, 1] - P[m_, 1]).mean()))
    nn = {}; held = 0
    for j, nm in enumerate(A['H']['names']):
        if W.get(nm) and nm in T['H']['names']:
            na, nt = A['H']['targetNormals'][j], T['H']['targetNormals'][T['H']['names'].index(nm)]
            if na is None or nt is None: continue
            held += 1; d = np.abs(np.asarray(na, float).reshape(-1, 3)[idx] - np.asarray(nt, float).reshape(-1, 3)[idx]).max(1); f = d >= 1e-3
            if f.any(): nn[nm] = (int(f.sum()), int((f & (S[:, 1] < my)).sum()), float(d.max()))
    print('   the shapes\' own normal steps (%d of the shapes that weigh hold them): differ in the window in %s.' % (held, ', '.join('%s at %d points (%d in the upper half; the most %.3f)' % (a, v[0], v[1], v[2]) for a, v in sorted(nn.items(), key=lambda t: -t[1][0])) or 'none'))

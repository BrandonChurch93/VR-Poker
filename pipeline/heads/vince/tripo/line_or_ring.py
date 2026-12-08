"""line_or_ring.py <work of line_or_ring.sh> <work of lip_crest_lit.sh on the same pair> <out json> <commit> <changes> <game's commit> <sha256 of the drawer> <pair>
Splits the lit px of lip_crest_lit's row (the same regions, the same px with blue in them, lit over lumOver) by who draws
them (lead's B3058 (3)): a px is the ring's when it has blue in it on the paint that paints the points behind the line's own
alone, the line's when it has blue in it on the paint that paints the line's own points alone; a px in a triangle that joins
both is counted as both. No bar: a count."""
import sys, os, json, subprocess, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); K = json.load(open(os.path.join(HERE, 'lip_crest_lit.json')))
work, litw, outp, commit, changes, gamec, drawer, pair = sys.argv[1:9]


def px(folder, kind, tier): return np.asarray(Image.open('%s/%s/vince_%s_cam_laugh.png' % (folder, kind, tier)).convert('RGB')).astype(int)
def tint_of(M): r, g, b = M[..., 0], M[..., 1], M[..., 2]; return (b - r > 16) & (b - g > 8)


def read(tier):
    L = px(litw, 'lit', tier).astype(float); M = px(litw, 'paint', tier); lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = tint_of(M); green = (g - r > 40) & (g - b > 60); grey = (abs(r - g) < 44) & (abs(g - b) < 16) & (r > 150) & (r < 236) & (g < 215); skin = tint | grey
    x0, y0, x1, y1 = K['underTheLowerRow']['boxPx']; A = np.zeros(lum.shape, bool)   # the regions as lip_crest_lit.py lays them
    for x in range(x0, x1):
        gy = np.nonzero(green[y0:y1, x])[0]; ty = np.nonzero(tint[y0:y1, x])[0]
        if len(gy) and len(ty) and ty.max() > gy.max(): A[y0 + gy.max() + 1:y0 + ty.max() + 1, x] = skin[y0 + gy.max() + 1:y0 + ty.max() + 1, x]
    c0, d0, c1, d1 = K['theLeftCornersFold']['boxPx']; B = np.zeros(lum.shape, bool); B[d0:d1, c0:c1] = tint[d0:d1, c0:c1]
    c0, d0, c1, d1 = K['theRightCornersFold']['boxPx']; B2 = np.zeros(lum.shape, bool); B2[d0:d1, c0:c1] = tint[d0:d1, c0:c1]
    red = (r - g > 110) & (r - b > 110); c0, d0, c1, d1 = K['overTheUpperRow']['boxPx']; U = np.zeros(lum.shape, bool)
    for x in range(c0, c1):
        ry = np.nonzero(red[d0:d1, x])[0]
        if len(ry): U[d0:d0 + ry.max() + 1, x] = tint[d0:d0 + ry.max() + 1, x]
    ring = tint_of(px(work, 'ring', tier)); line = tint_of(px(work, 'line', tier)); out = {}
    for name, R in (('underTheLowerRow', A), ('theLeftCornersFold', B), ('theRightCornersFold', B2), ('overTheUpperRow', U)):
        lit = R & (lum > K['lumOver']); med = lambda m: round(float(np.median(lum[m])), 1) if m.any() else None
        out[name] = {'litOverLum': int(lit.sum()), 'theLinesOwnPointsAlone': int((lit & line & ~ring).sum()), 'theRingBehindAlone': int((lit & ring & ~line).sum()), 'both': int((lit & ring & line).sum()), 'neither': int((lit & ~ring & ~line).sum()),
                     'lumMiddle': {'theLinesOwnPointsAlone': med(lit & line & ~ring), 'theRingBehindAlone': med(lit & ring & ~line), 'both': med(lit & ring & line)}}
    return out
blob = lambda p: subprocess.run(['git', 'hash-object', p], capture_output=True, text=True).stdout.strip()
rows = {t: read(t) for t in ('film', 'rough')}
rec = {'what': __doc__.split('\n', 1)[1].strip().replace('\n', ' '), 'commit': commit, 'changes': 'zero +changes' if str(changes) == '0' else '%s +changes' % changes, 'headMirrored': False, 'gamesCommit': gamec,
       'drawer': {'file': 'the mouth\'s builder\'s proofb29.mjs, as mailed, copied into the scratch worktree\'s pipeline/mouth', 'sha256': drawer}, 'still': K['still'], 'laugh': 'starts at tick 1,200, the still stands 60 ticks on; whether a blink stands in it: UNKNOWN', 'lumOver': K['lumOver'],
       'pair': {t: {'gitBlob': blob(os.path.join(pair, 'vince-head.%s.glb' % t)), 'bytes': os.path.getsize(os.path.join(pair, 'vince-head.%s.glb' % t))} for t in ('film', 'rough')}, 'rows': rows}
json.dump(rec, open(outp, 'w'), indent=1)
for t in rows:
    for n in rows[t]: print('line_or_ring', t, n, {k: v for k, v in rows[t][n].items() if k != 'lumMiddle'})

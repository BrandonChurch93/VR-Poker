"""lip_crest_lit.py <work folder> <out json> <commit> <changes> <game's commit> <sha256 of the drawer> [<crops' folder>]
Counts the row of lip_crest_lit.json on the stills lip_crest_lit.sh drew: <work>/lit/vince_<tier>_cam_laugh.png and
<work>/paint/vince_<tier>_cam_laugh.png. Exit 1 while a count is over its bar."""
import sys, os, json, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); K = json.load(open(os.path.join(HERE, 'lip_crest_lit.json')))
work, outp, commit, changes, gamec, drawer = sys.argv[1:7]; crops = sys.argv[7] if len(sys.argv) > 7 else None
REG = {}


def read(tier):
    L = np.asarray(Image.open('%s/lit/vince_%s_cam_laugh.png' % (work, tier)).convert('RGB')).astype(float); M = np.asarray(Image.open('%s/paint/vince_%s_cam_laugh.png' % (work, tier)).convert('RGB')).astype(int)
    lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); green = (g - r > 40) & (g - b > 60); grey = (abs(r - g) < 44) & (abs(g - b) < 16) & (r > 150) & (r < 236) & (g < 215); skin = tint | grey
    x0, y0, x1, y1 = K['underTheLowerRow']['boxPx']; A = np.zeros(lum.shape, bool)
    for x in range(x0, x1):
        gy = np.nonzero(green[y0:y1, x])[0]; ty = np.nonzero(tint[y0:y1, x])[0]
        if len(gy) and len(ty) and ty.max() > gy.max(): A[y0 + gy.max() + 1:y0 + ty.max() + 1, x] = skin[y0 + gy.max() + 1:y0 + ty.max() + 1, x]
    c0, d0, c1, d1 = K['theLeftCornersFold']['boxPx']; B = np.zeros(lum.shape, bool); B[d0:d1, c0:c1] = tint[d0:d1, c0:c1]; out = {}
    c0, d0, c1, d1 = K['theRightCornersFold']['boxPx']; B2 = np.zeros(lum.shape, bool); B2[d0:d1, c0:c1] = tint[d0:d1, c0:c1]
    red = (r - g > 110) & (r - b > 110); c0, d0, c1, d1 = K['overTheUpperRow']['boxPx']; U = np.zeros(lum.shape, bool)
    for x in range(c0, c1):
        ry = np.nonzero(red[d0:d1, x])[0]
        if len(ry): U[d0:d0 + ry.max() + 1, x] = tint[d0:d0 + ry.max() + 1, x]
    REG.update({'underTheLowerRow': A, 'theLeftCornersFold': B, 'theRightCornersFold': B2, 'overTheUpperRow': U})
    for name, R in (('underTheLowerRow', A), ('theLeftCornersFold', B), ('theRightCornersFold', B2), ('overTheUpperRow', U)):
        lit = R & (lum > K['lumOver']); ys, xs = np.nonzero(lit)
        out[name] = {'skinPx': int(R.sum()), 'litOverLum': int(lit.sum()), 'barPx': K[name]['barPx'], 'met': bool(int(lit.sum()) <= K[name]['barPx']), 'theirLumMiddle': round(float(np.median(lum[lit])), 1) if lit.any() else None,
                     'theirLumMost': round(float(lum[lit].max()), 1) if lit.any() else None, 'boxOfThemPx': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None, 'lowerRowPxInTheBox': int(green[y0:y1, x0:x1].sum()), 'upperRowPxInItsBox': int(red[d0:d1, c0:c1].sum())}
    if crops:
        os.makedirs(crops, exist_ok=True)
        for name, box, R in (('under', K['underTheLowerRow']['boxPx'], A), ('corner', K['theLeftCornersFold']['boxPx'], B), ('corner2', K['theRightCornersFold']['boxPx'], B2), ('upper', K['overTheUpperRow']['boxPx'], U)):
            s = (slice(box[1], box[3]), slice(box[0], box[2])); a = L[s].astype(np.uint8); m = M[s].astype(np.uint8); c = a.copy(); c[R[s] & (lum[s] > K['lumOver'])] = [0, 255, 0]
            Image.fromarray(np.hstack([np.kron(z, np.ones((4, 4, 1), np.uint8)) for z in (a, m, c)])).save('%s/%s_%s.png' % (crops, tier, name))
    return out
rows = {t: read(t) for t in ('film', 'rough')}; notmet = ['%s %s: %d px against %d' % (t, n, rows[t][n]['litOverLum'], rows[t][n]['barPx']) for t in rows for n in rows[t] if not rows[t][n]['met']]
rec = {'what': K['what'], 'commit': commit, 'changes': 'zero +changes' if str(changes) == '0' else '%s +changes' % changes, 'headMirrored': False, 'gamesCommit': gamec, 'drawer': {'file': 'the mouth\'s builder\'s proofb29.mjs, as mailed, copied into the scratch worktree\'s pipeline/mouth', 'sha256': drawer},
       'still': K['still'], 'lumOver': K['lumOver'], 'lum': K['lum'], 'rows': rows, 'notMet': notmet}
json.dump(rec, open(outp, 'w'), indent=1); print('lip_crest_lit:', 'MET' if not notmet else 'NOT MET: ' + '; '.join(notmet)); sys.exit(1 if notmet else 0)

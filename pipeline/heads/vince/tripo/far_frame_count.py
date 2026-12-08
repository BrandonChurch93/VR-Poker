"""far_frame_count.py <work folder> <out json> <out cut jpg> <commit> <changes> <game's commit> <sha256 of far_frame.mjs> <pair folder>
The far frame's record (lead's B2956 (3)). far_frame.sh drew, per tier, the lit still and the painted still of the engine's
night at the tick, from the seat's eye at 13.3 degrees and at 70. The four counts at 13.3 are lip_crest_lit.py's own, run on
those stills with nothing changed (<work>/count13.json). At 70 degrees the band under the lower row is counted by the same
rule in the same piece of the picture: the row's box drawn in toward the picture's middle by tan(6.65 deg) / tan(35 deg).
The cut: the lit stills round the mouth, film left and rough right, 13.3 degrees over 70, no word on it."""
import sys, os, json, math, subprocess, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); K = json.load(open(os.path.join(HERE, 'lip_crest_lit.json')))
work, outp, cut, commit, changes, gamec, sha, pair = sys.argv[1:9]
k = math.tan(math.radians(13.3 / 2)) / math.tan(math.radians(35.0)); W, H = K['still']['w'], K['still']['h']
box13 = K['underTheLowerRow']['boxPx']; box70 = [int(math.floor(W / 2 + (box13[0] - W / 2) * k)), int(math.floor(H / 2 + (box13[1] - H / 2) * k)), int(math.ceil(W / 2 + (box13[2] - W / 2) * k)), int(math.ceil(H / 2 + (box13[3] - H / 2) * k))]


SEEN = {}


def band(tier, fov, box):
    L = np.asarray(Image.open('%s/lit/vince_%s_cam%s.png' % (work, tier, fov)).convert('RGB')).astype(float); M = np.asarray(Image.open('%s/paint/vince_%s_cam%s.png' % (work, tier, fov)).convert('RGB')).astype(int)
    lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); green = (g - r > 40) & (g - b > 60); grey = (abs(r - g) < 44) & (abs(g - b) < 16) & (r > 150) & (r < 236) & (g < 215); skin = tint | grey
    x0, y0, x1, y1 = box; A = np.zeros(lum.shape, bool)
    for x in range(x0, x1):
        gy = np.nonzero(green[y0:y1, x])[0]; ty = np.nonzero(tint[y0:y1, x])[0]
        if len(gy) and len(ty) and ty.max() > gy.max(): A[y0 + gy.max() + 1:y0 + ty.max() + 1, x] = skin[y0 + gy.max() + 1:y0 + ty.max() + 1, x]
    lit = A & (lum > K['lumOver'])
    u = [430, 410, 790, 640] if fov == '13.3' else [int(round((W, H)[i % 2] / 2 + (v - (W, H)[i % 2] / 2) * k)) for i, v in enumerate([430, 410, 790, 640])]
    BL = np.zeros(lum.shape, bool); BL[u[1]:u[3], u[0]:u[2]] = tint[u[1]:u[3], u[0]:u[2]]; red = (r - g > 110) & (r - b > 110)
    SEEN[(tier, fov)] = {'boxPx': u, 'pxWithBlueInThem': int(BL.sum()), 'ofThemLitOverLum': int((BL & (lum > K['lumOver'])).sum()), 'upperRowPx': int(red[u[1]:u[3], u[0]:u[2]].sum()), 'lowerRowPx': int(green[u[1]:u[3], u[0]:u[2]].sum())}
    return {'boxPx': box, 'skinPx': int(A.sum()), 'litOverLum': int(lit.sum()), 'barPx': 0, 'met': bool(int(lit.sum()) == 0), 'theirLumMost': round(float(lum[lit].max()), 1) if lit.any() else None, 'lowerRowPxInTheBox': int(green[y0:y1, x0:x1].sum())}


c13 = json.load(open(work + '/count13.json'))['rows']; rows = {}; back = {}
for t in ('film', 'rough'):
    back[t] = {'lit': json.load(open('%s/lit/%s.back.json' % (work, t))), 'paint': json.load(open('%s/paint/%s.back.json' % (work, t)))}
    f = '%s/vince-head.%s.glb' % (pair, t)
    rows[t] = {'file': {'bytes': os.path.getsize(f), 'gitBlob': subprocess.check_output(['git', 'hash-object', f]).decode().strip()},
               'at13.3': c13[t], 'at70': {'underTheLowerRow': band(t, '70', box70)}, 'sameBandByTheSameRuleAt13.3': band(t, '13.3', box13)['litOverLum']}
    rows[t]['inTheFourBoxesTogether'] = {'what': 'a reading with no bar: every px with blue in it (the skin the file names as behind the lips, by the wide reading) in the box that holds the row\'s four boxes, and those of them lit over lumOver; with the px of the two rows of teeth seen there', 'at13.3': SEEN[(t, '13.3')], 'at70': SEEN[(t, '70')]}
notmet = ['%s %s at 13.3: %d px against %d' % (t, n, rows[t]['at13.3'][n]['litOverLum'], rows[t]['at13.3'][n]['barPx']) for t in rows for n in rows[t]['at13.3'] if not rows[t]['at13.3'][n]['met']]
notmet += ['%s underTheLowerRow at 70: %d px against 0' % (t, rows[t]['at70']['underTheLowerRow']['litOverLum']) for t in rows if not rows[t]['at70']['underTheLowerRow']['met']]
b = back['film']['lit']
rec = {'what': __doc__.split('\n', 1)[1].strip().replace('\n', ' '), 'commit': commit, 'changes': 'zero +changes' if str(changes) == '0' else '%s +changes' % changes, 'headMirrored': False, 'gamesCommit': gamec,
       'drawer': {'file': 'pipeline/heads/vince/tripo/far_frame.mjs, copied into the scratch worktree\'s pipeline/mouth', 'sha256': sha},
       'frame': {'preset': 'night.open', 'seed': b['seed'], 'tick': b['tick'], 'steppedByTheEnginesOwnStep': True, 'line': b['lineId'], 'lineSince': b['lineSince'], 'lineUntil': b['lineUntil'], 'action': b['action'], 'actionSince': b['actionSince'],
                 'blink': 'UNKNOWN', 'jawOpenReadBackFromThePage': 'UNKNOWN: the page gives no shape back', 'eye': b['eye'], 'aim': b['aim'], 'lensesUprightDeg': [13.3, 70], 'theSameReadBackOnAllFourPages': bool(all(back[t][kk] == b for t in back for kk in back[t]))},
       'pair': pair, 'lumOver': K['lumOver'], 'rows': rows, 'notMet': notmet}
json.dump(rec, open(outp, 'w'), indent=1)
mp = (b.get('mouthPointFallsAtPx') or {}).get('13.3') or [625, 520]; dx, dy = int(round(mp[0] - 625)), int(round(mp[1] - 520))   # the cut goes with the px the mouth's point is laid on (it stood at 625,520's cut wherever the point was laid)
c = [430 + dx, 400 + dy, 800 + dx, 650 + dy]; c7 = [int(round(W / 2 + (c[0] - W / 2) * k)), int(round(H / 2 + (c[1] - H / 2) * k)), int(round(W / 2 + (c[2] - W / 2) * k)), int(round(H / 2 + (c[3] - H / 2) * k))]
tw, th = (c[2] - c[0]) * 2, (c[3] - c[1]) * 2; sheet = Image.new('RGB', (tw * 2 + 8, th * 2 + 8), (0, 0, 0))
for i, t in enumerate(('film', 'rough')):
    sheet.paste(Image.open('%s/lit/vince_%s_cam13.3.png' % (work, t)).convert('RGB').crop(c).resize((tw, th), Image.LANCZOS), (i * (tw + 8), 0))
    sheet.paste(Image.open('%s/lit/vince_%s_cam70.png' % (work, t)).convert('RGB').crop(c7).resize((tw, th), Image.NEAREST), (i * (tw + 8), th + 8))
sheet.save(cut, quality=90)
print('far_frame:', 'band 0 at both lenses on both tiers' if not [n for n in notmet if 'underTheLowerRow' in n] else 'NOT MET: ' + '; '.join(notmet))
for t in rows: print(t, 'band 13.3:', rows[t]['at13.3']['underTheLowerRow']['litOverLum'], 'band 70:', rows[t]['at70']['underTheLowerRow']['litOverLum'], 'corners', rows[t]['at13.3']['theLeftCornersFold']['litOverLum'], rows[t]['at13.3']['theRightCornersFold']['litOverLum'], 'upper', rows[t]['at13.3']['overTheUpperRow']['litOverLum'], 'blue lit in the four boxes 13.3/70:', SEEN[(t, '13.3')]['ofThemLitOverLum'], SEEN[(t, '70')]['ofThemLitOverLum'], 'teeth px upper/lower', SEEN[(t, '13.3')]['upperRowPx'], SEEN[(t, '13.3')]['lowerRowPx'], 'rows in boxes', rows[t]['at13.3']['underTheLowerRow']['lowerRowPxInTheBox'], rows[t]['at13.3']['underTheLowerRow']['upperRowPxInItsBox'])

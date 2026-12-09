"""rest_diff.py <work folder> <out jpg> <out record json> <commit> <changes> <game's commit> <sha256 of the drawer> <pair before> <pair after>
Counts the px of rest's stills that differ between the two pairs (rest_diff.sh drew them) and draws, a tier a row, the
piece of the picture round the mouth: before, after, and the px that differ at all in white on black. No word on it."""
import sys, os, json, glob, subprocess, numpy as np
from PIL import Image
work, outp, recp, commit, changes, gamec, sha, pa, pb = sys.argv[1:10]; c = (380, 330, 860, 650); rows = {}; cells = []
for t in ('film', 'rough'):
    fa = sorted(glob.glob('%s/a/vince_%s_cam_rest*.png' % (work, t))); fb = sorted(glob.glob('%s/b/vince_%s_cam_rest*.png' % (work, t))); assert len(fa) == 1 and len(fb) == 1, (fa, fb)
    A = np.asarray(Image.open(fa[0]).convert('RGB')).astype(int); B = np.asarray(Image.open(fb[0]).convert('RGB')).astype(int); d = np.abs(A - B).max(2); ys, xs = np.nonzero(d > 0)
    rows[t] = {'pxDifferingAtAll': int((d > 0).sum()), 'pxDifferingByMoreThan8Of255': int((d > 8).sum()), 'greatestDifferenceOf255': int(d.max()), 'theirBoxPx': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
               'ofThemOutsideThePictureDrawn': int((d > 0).sum() - (d[c[1]:c[3], c[0]:c[2]] > 0).sum()),
               'filesBeforeAndAfter': [{'bytes': os.path.getsize(f), 'gitBlob': subprocess.check_output(['git', 'hash-object', f]).decode().strip()} for f in ('%s/vince-head.%s.glb' % (pa, t), '%s/vince-head.%s.glb' % (pb, t))]}
    D = np.zeros(A.shape, np.uint8); D[d > 0] = 255
    cells.append([Image.fromarray(X.astype(np.uint8)).crop(c) for X in (A, B, D)])
w, h = c[2] - c[0], c[3] - c[1]; sheet = Image.new('RGB', (w * 3 + 16, h * 2 + 8), (40, 40, 40))
for i, row in enumerate(cells):
    for j, im in enumerate(row): sheet.paste(im, (j * (w + 8), i * (h + 8)))
sheet.save(outp, quality=90)
rec = {'what': __doc__.split('\n', 1)[1].strip().replace('\n', ' '), 'commit': commit, 'changes': 'zero +changes' if str(changes) == '0' else '%s +changes' % changes, 'headMirrored': False, 'gamesCommit': gamec,
       'drawer': {'file': "the mouth's builder's proofb29.mjs, as mailed, copied into the scratch worktree's pipeline/mouth", 'sha256': sha}, 'still': 'rest, the seat\'s eye, 13.3 degrees upright, 1280 by 720', 'pictureCutPx': list(c), 'rows': rows}
json.dump(rec, open(recp, 'w'), indent=1)
for t in rows: print('rest_diff', t, 'px differing at all:', rows[t]['pxDifferingAtAll'], 'by more than 8:', rows[t]['pxDifferingByMoreThan8Of255'], 'box', rows[t]['theirBoxPx'])

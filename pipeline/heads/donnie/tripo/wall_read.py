"""wall_read.py DIR NAME TIER --box x0,y0,x1,y1 [--report out.json]
Reads the stills that seat_pair.mjs --wall drew (every draw that is not the head's file hidden, the background one flat colour).
The wall's colour is read from the still's four corners (they must agree). A px is wall if no channel is further than --within
levels from it. Wall px joined (4 ways) to the frame's edge are the wall round the head; wall px not joined to the edge stand inside
the head's outline: there the eye goes through the head's file. For each face: wall px inside the outline in the whole still and
in the box, and the box of each such piece."""
import argparse, glob, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('name'); ap.add_argument('tier')
ap.add_argument('--box', default='470,415,660,560'); ap.add_argument('--within', type=int, default=12); ap.add_argument('--report'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
rows = []; tot = 0; totbox = 0
for f in sorted(glob.glob(os.path.join(a.dir, '%s.%s.*.png' % (a.name, a.tier)))):
    face = os.path.basename(f)[len(a.name) + len(a.tier) + 2:-4]
    im = np.asarray(Image.open(f).convert('RGB')).astype(int); h, w = im.shape[:2]
    cs = [im[0, 0], im[0, w - 1], im[h - 1, 0], im[h - 1, w - 1]]
    if max(np.abs(c - cs[0]).max() for c in cs) > 2: sys.exit('%s: the four corners do not agree on the wall\'s colour: %s' % (f, [c.tolist() for c in cs]))
    wallc = cs[0]; wall = np.abs(im - wallc).max(2) <= a.within
    lab, n = ndimage.label(wall)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    inside = wall & ~np.isin(lab, list(edge))
    pieces = []
    if inside.any():
        l2, n2 = ndimage.label(inside)
        for i, sl in enumerate(ndimage.find_objects(l2)):
            pieces.append(dict(px=int((l2[sl] == i + 1).sum()), box=[int(sl[1].start), int(sl[0].start), int(sl[1].stop), int(sl[0].stop)]))
    inbox = int(inside[y0:y1, x0:x1].sum()); near = wall & ~inside
    rows.append(dict(face=face, wallColour=wallc.tolist(), wallPxRoundTheHead=int(near.sum()), wallPxRoundTheHeadInTheBox=int(near[y0:y1, x0:x1].sum()),
                     wallPxInsideTheHeadsOutline=int(inside.sum()), ofThemInTheBox=inbox, pieces=sorted(pieces, key=lambda p: -p['px'])[:12]))
    tot += int(inside.sum()); totbox += inbox
out = dict(tool='pipeline/heads/donnie/tripo/wall_read.py', dir=a.dir, name=a.name, tier=a.tier, box=[x0, y0, x1, y1], withinLevels=a.within, faces=len(rows),
           facesWithWallInsideTheOutline=sum(1 for r in rows if r['wallPxInsideTheHeadsOutline']), facesWithWallInsideTheOutlineInTheBox=sum(1 for r in rows if r['ofThemInTheBox']),
           wallPxInsideTheOutline=tot, ofThemInTheBox=totbox, rows=rows)
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'rows'}))
for r in rows:
    if r['wallPxInsideTheHeadsOutline']: print('  %s inside %d (box %d) round-in-box %d %s' % (r['face'], r['wallPxInsideTheHeadsOutline'], r['ofThemInTheBox'], r['wallPxRoundTheHeadInTheBox'], [(p['px'], p['box']) for p in r['pieces'][:4]]))

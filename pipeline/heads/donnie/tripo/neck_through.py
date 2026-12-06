"""Counts, from neck_probe.mjs's dumps, the pixels at which the seat looks THROUGH the head's own one-sided skin.

  python3 neck_through.py DUMP_DIR POSE_PREFIX OUT.json

Every pose whose name starts with POSE_PREFIX is rastered at the still's size from the seat's camera, the pixels'
middles, a depth buffer, a one-sided draw's away-facing triangles left out as the page leaves them out. A pixel is
counted when an away-facing triangle of the head draw is nearer than everything that is drawn there:
  bare                        nothing of the man is drawn behind it
  throughToTheBody            a draw of the men's file is seen behind it
  throughToTheHeadsOwnDraws   another draw or triangle of the head file is seen behind it (the open mouth, a fold)
with the head draw's triangle rows that the bare pixels lie under. The hair is not in the dumps: a pixel bare here
may be covered by the hair on the page. No number here says how it looks.
"""
import sys, os, json, glob
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_read import camera, raster
dump, pref, out = sys.argv[1], sys.argv[2], sys.argv[3]
meta = json.load(open(dump + '/dump.meta.json')); project, PW, PH = camera(meta)
off = 0; tri = []; tdraw = []; trow = []; hd = None
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
    lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); tdraw.append(np.full(len(q), di)); trow.append(q[:, 0])
    if s['head'] and s['name'] == 'head': hd = di
    off += len(s['pointRows'])
tri = np.concatenate(tri); tdraw = np.concatenate(tdraw); trow = np.concatenate(trow); ids = np.arange(len(tri))
side = np.array([s['side'] for s in meta['sel']])[tdraw]; ishead = np.array([s['head'] for s in meta['sel']])[tdraw]
box = (380, 300, 820, 700); shp = (box[3] - box[1], box[2] - box[0]); res = []
poses = sorted(os.path.basename(p)[:-4] for p in glob.glob(dump + '/' + pref + '*.f32'))
from collections import Counter
tot = Counter(); frames = 0; allrows = Counter()
for pose in poses:
    Pw = np.fromfile(f'{dump}/{pose}.f32', np.float32).reshape(-1, 3).astype(np.float64); px, z = project(Pw)
    A = px[tri]; area = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])
    front = area < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
    zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], box, zb, ib)
    away = (tdraw == hd) & ~drawn
    za = np.full(shp, np.inf); ia = np.full(shp, -1); raster(px, z, tri[away], ids[away], box, za, ia)
    hole = (ia >= 0) & (za < zb)        # the seat looks through an away-facing triangle of the head's skin
    bare = hole & (ib < 0); onbody = hole & (ib >= 0)
    onb = onbody.copy(); onb[onbody] = ~ishead[ib[onbody]]; onh = onbody & ~onb
    rows = Counter(trow[ia[bare]].tolist()); rows2 = Counter(trow[ia[onb]].tolist())
    if bare.sum() or onb.sum():
        frames += 1; ys, xs = np.nonzero(bare | onb)
        res.append(dict(pose=pose, barePx=int(bare.sum()), throughToTheBodyPx=int(onb.sum()), throughToTheHeadsOwnDrawsPx=int(onh.sum()), bareByHeadRow=dict(rows.most_common(6)), toBodyByHeadRow=dict(rows2.most_common(6)), box=[int(xs.min() + box[0]), int(ys.min() + box[1]), int(xs.max() + box[0]), int(ys.max() + box[1])]))
    tot['bare'] += int(bare.sum()); tot['toBody'] += int(onb.sum()); tot['toHead'] += int(onh.sum()); allrows.update(rows); 
json.dump(dict(dump=dump, poses=len(poses), prefix=pref, framesWithBareOrBodySeenThroughTheHeadsSkin=frames, totals=dict(tot), bareByHeadRow=dict(allrows.most_common(10)), rows=res), open(out, 'w'), indent=1)
print(pref, 'poses', len(poses), 'frames', frames, dict(tot), dict(allrows.most_common(6)))
for r in sorted(res, key=lambda r: -r['barePx'] - r['throughToTheBodyPx'])[:6]: print(r)

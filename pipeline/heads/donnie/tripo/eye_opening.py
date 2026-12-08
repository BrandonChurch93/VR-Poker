"""How far each eye stands open at rest, straight from the front, flat: his painted eye in Brandon's file and the ball seen through the
lids in a head file (the lead, B2072 (2), (3): on the trial under his disc one eye reads as standing wider open, with white on both sides).

His file (only read, never in git) carries no ball: his eye is paint on his skin (kind 5 of donnie.kinds.tri.npz). For him the opening is
his painted eye's reach: how wide, how high, and its area seen from the front (the sum of its triangles' areas, flat).
A head file: the opening is where the ball shows from the front at rest (eye_ground.py's own rule: the ball is seen where the skin does not
stand 0.1 mm or more in front of it), on a grid of 0.1 mm: how wide (columns with 3 or more seen places), how high (rows with 3 or more),
how high at the pupil's middle column, the area, how far the skin beside the opening stands in front of the ball (within 0.2 mm of the
opening, by its nose fifth, middle and outer fifth), the disc's seen area (the ball's places more than 0.3 mm proud of a plain ball of the
white's radius), the white's seen area, and the white's area in the columns past the disc on the nose side and on the outer side.
For each file it then says eyeball_L against eyeball_R: the area's and the height's ratio, and for a head file each eye against his.
What it does not say: how the eye looks, or what the page's look, light or camera do.

  python3 eye_opening.py --his HIS.glb --place cut.json --kinds donnie.kinds.tri.npz --heads NAME=a.glb,NAME2=b.glb --out eye_opening.json
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import his_surface, glbedit, eye_rows as er
from lid_clear import raster
from scipy import ndimage
ap = argparse.ArgumentParser()
for k in ('his', 'place', 'kinds', 'heads', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722]); r2_ = lambda v: round(float(v), 2)
for p in (a.his, a.heads): assert '/references/' not in p
out = dict(tool='pipeline/heads/donnie/tripo/eye_opening.py', view='straight from the front, flat, at rest (no camera of the page, no look laid)', hisFile={}, heads={})
Pm, T, how = his_surface.placed(a.his, a.place); kind = np.load(a.kinds)['kind']; Te = T[kind == 5]; his = {}
for ball, sg in (('eyeball_R', -1.0), ('eyeball_L', 1.0)):
    tri = Te[(Pm[Te[:, 0], 0] * sg > 0)]; X = Pm[np.unique(tri)]; A = Pm[tri]; area = 0.5 * np.abs((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])).sum()
    his[ball] = dict(wideMm=r2_(np.abs(X[:, 0]).max() - np.abs(X[:, 0]).min()), highMm=r2_(X[:, 1].max() - X[:, 1].min()), areaMm2=r2_(area))
his['eyeball_L_against_eyeball_R'] = dict(area=round(his['eyeball_L']['areaMm2'] / his['eyeball_R']['areaMm2'], 3), high=round(his['eyeball_L']['highMm'] / his['eyeball_R']['highMm'], 3), wide=round(his['eyeball_L']['wideMm'] / his['eyeball_R']['wideMm'], 3))
out['hisFile'] = dict(file=os.path.basename(a.his), sha256=sha(a.his), kindsSha256=sha(a.kinds), eyes=his)
for item in a.heads.split(','):
    name, glb = item.split('='); J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); M = er.load(glb); head = M['head']; I = head['I']; step = 0.0001
    part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(head['P']), int); skin = I[(part[I] == 0).all(1)]; row = dict(file=os.path.basename(glb), sha256=sha(glb), eyes={})
    for ball, sg in (('eyeball_R', -1.0), ('eyeball_L', 1.0)):
        nd = next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == ball); c = np.array(nd.get('translation') or [0, 0, 0], np.float64); b = M[ball]; e = er.eye(M, ball[-1], step, whole=True); x0, x1, y0, y1 = e['box']
        bm = glbedit.read(J, B, ball); col = np.asarray(bm['C'], float); col = col / (65535.0 if col.max() > 255 else 255.0 if col.max() > 1 else 1.0); lm_ = col[:, :3] @ LUM; pup = lm_ < 0.006; pup = pup if pup.any() else (lm_ <= lm_.min() + 1e-9); f = (b['P'][pup] - c).mean(0); f /= np.linalg.norm(f); r = float(np.median(np.linalg.norm(b['P'][pup] - c, axis=1)))
        ze = er.zbuffer(b['P'], b['I'], x0, x1, y0, y1, step); zh, tid = raster(head['P'], skin, x0, x1, y0, y1, step); vis = (ze > -1e8) & (ze >= zh - 1e-4); ny, nx = vis.shape
        X, Y = np.meshgrid(x0 + (np.arange(nx) + 0.5) * step, y0 + (np.arange(ny) + 0.5) * step); rwh = float(np.linalg.norm(b['P'] - c, axis=1).min()); q = rwh ** 2 - (X - c[0]) ** 2 - (Y - c[1]) ** 2
        disc = vis & (ze > c[2] + np.sqrt(np.maximum(q, 0)) + 0.0003) & (q > 0); cols = np.where(vis.sum(0) >= 3)[0]; rows = np.where(vis.sum(1) >= 3)[0]; px_ = c[0] + f[0] * r; jc = int(np.argmin(np.abs(X[0] - px_))); mm2 = (step * 1000) ** 2
        dc = np.where(disc.any(0))[0]; ax = np.abs(X[0]); dlo = ax[dc].min() if len(dc) else 0; dhi = ax[dc].max() if len(dc) else 0; white = vis & ~disc
        row['eyes'][ball] = dict(wideMm=r2_((cols.max() - cols.min() + 1) * step * 1000), highMm=r2_((rows.max() - rows.min() + 1) * step * 1000), highAtThePupilsMiddleColumnMm=r2_(vis[:, jc].sum() * step * 1000), areaMm2=r2_(vis.sum() * mm2), discSeenMm2=r2_(disc.sum() * mm2), whiteSeenMm2=r2_(white.sum() * mm2),
                                 whitePastTheDiscOnTheNoseSideMm2=r2_(white[:, ax < dlo].sum() * mm2), whitePastTheDiscOnTheOuterSideMm2=r2_(white[:, ax > dhi].sum() * mm2), ballsMiddleMm=[r2_(v * 1000) for v in c],
                                 againstHis=dict(area=round(vis.sum() * mm2 / his[ball]['areaMm2'], 3), high=round((rows.max() - rows.min() + 1) * step * 1000 / his[ball]['highMm'], 3), wide=round((cols.max() - cols.min() + 1) * step * 1000 / his[ball]['wideMm'], 3)))
        # beside the opening: the places within 0.2 mm of where the ball shows, where skin stands in front of the ball: how far in front (mm), by the opening's nose fifth, middle and outer fifth
        ring = ndimage.binary_dilation(vis, iterations=2) & ~vis & (ze > -1e8) & (zh > -1e8); gy, gx = np.nonzero(ring); u = (ax[gx] - ax[cols].min()) / max(ax[cols].max() - ax[cols].min(), 1e-9); gap = (zh - ze)[gy, gx] * 1000
        q3 = lambda v: dict(least=r2_(v.min()), middle=r2_(np.median(v)), most=r2_(v.max()), places=int(len(v))) if len(v) else None
        row['eyes'][ball]['skinInFrontOfTheBallBesideTheOpeningMm'] = dict(noseFifth=q3(gap[u < 0.2]), middle=q3(gap[(u >= 0.2) & (u <= 0.8)]), outerFifth=q3(gap[u > 0.8]))
    L = row['eyes']['eyeball_L']; R = row['eyes']['eyeball_R']; row['eyeball_L_against_eyeball_R'] = dict(area=round(L['areaMm2'] / R['areaMm2'], 3), high=round(L['highMm'] / R['highMm'], 3), highAtThePupilsMiddleColumn=round(L['highAtThePupilsMiddleColumnMm'] / R['highAtThePupilsMiddleColumnMm'], 3), wide=round(L['wideMm'] / R['wideMm'], 3), white=round(L['whiteSeenMm2'] / R['whiteSeenMm2'], 3))
    out['heads'][name] = row
json.dump(out, open(a.out, 'w'), indent=1)
print('his', json.dumps(his))
for n, r in out['heads'].items():
    for b in ('eyeball_R', 'eyeball_L'): print(n, b, json.dumps({k: v for k, v in r['eyes'][b].items() if k not in ('ballsMiddleMm', 'skinInFrontOfTheBallBesideTheOpeningMm')}))
    for b in ('eyeball_R', 'eyeball_L'): print(n, b, 'skin in front of the ball beside the opening, middle value mm: nose fifth, middle, outer fifth', [r['eyes'][b]['skinInFrontOfTheBallBesideTheOpeningMm'][k]['middle'] for k in ('noseFifth', 'middle', 'outerFifth')])
    print(n, 'L against R', json.dumps(r['eyeball_L_against_eyeball_R']))

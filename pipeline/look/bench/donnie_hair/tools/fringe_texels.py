"""The fringe window: how much normal picture and how many rows and points lie under the hair on the rough head against Brandon's file, and the grooves of his file there.

  python3 -B fringe_texels.py rough.glb [--win -56,58,56,100] [--zmin -40] [--at x,y,z mm] [--radius 6] --json out.json

Rough: the hair rows (three points of _PART 6) with their middle in the window; texels of the normal picture under them (drawn row by row) and
under no row that is not hair; their area. His file: the hair triangles (the kept list) with their middle in the window, in the head file's frame;
their area; the texels of his normal picture under them by the sum of their areas in his picture (overlaps counted twice, so an upper count).
Grooves: his hair points within --radius mm of --at (default: the middle of the rough row of points 4329, 4314, 4371); a plane through them; the height
over a smooth (second order) surface; the direction across the grooves is the main direction of his normals' part along the plane; along it the
height is read in 0.1 mm steps and the crossings through its own middle are counted: pitch = 2 x length / crossings; depth = 5 to 95 percent of the height."""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, os.path.join(HERE, '..', 'tripo'))
import ear_glbio as g
from hair_normal_texels import cover

ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--at', default=''); ap.add_argument('--radius', type=float, default=6.0)
ap.add_argument('--his', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz')); ap.add_argument('--json')
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]
J, B = g.load(a.glb); M = g.read_mesh(J, B, 'head'); P = M['P'].astype(float); T = M['T']; UV = M['UV']; part = M['part'].ravel()
mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]
def pic(key):
    v = J['bufferViews'][J['images'][J['textures'][mat[key]['index']]['source']]['bufferView']]; return Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']])))
S = pic('normalTexture').size[0]; hair = (part[T] == 6).all(1); mid = P[T].mean(1) * 1000
inw = lambda m: (m[:, 0] >= x0) & (m[:, 0] <= x1) & (m[:, 1] >= y0) & (m[:, 1] <= y1) & (m[:, 2] > a.zmin)
fr = np.where(hair & inw(mid))[0]; area = lambda P_, T_: np.linalg.norm(np.cross(P_[T_[:, 1]] - P_[T_[:, 0]], P_[T_[:, 2]] - P_[T_[:, 0]]), axis=1) / 2
mf = cover(UV, T, fr, S, slack=0.0); mo = cover(UV, T, np.where(~hair)[0], S, slack=0.0); mh = cover(UV, T, np.where(hair)[0], S, slack=0.0); mall = cover(UV, T, np.arange(len(T)), S, slack=0.0)
af = float(area(P, T[fr]).sum() * 1e6); out = {'rough': {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'rows': int(len(T)), 'points': int(len(P)), 'hairRows': int(hair.sum()),
       'window': a.win, 'fringeRows': int(len(fr)), 'fringePoints': int(len(np.unique(T[fr]))), 'fringeAreaMm2': round(af, 1), 'normalPictureSide': S, 'texelsUnderFringeRows': int(mf.sum()), 'ofThemUnderNoRowThatIsNotHair': int((mf & ~mo).sum()),
       'texelsAMm2': round(float(mf.sum()) / af, 3), 'mmATexel': round(float(np.sqrt(af / max(int(mf.sum()), 1))), 3), 'texelsUnderAllHairRows': int(mh.sum()), 'texelsUnderAnyRow': int(mall.sum()), 'texelsUnderNoRow': int(S * S - mall.sum()), 'colourPictureSide': pic('pbrMetallicRoughness' if False else 'normalTexture').size[0]}}
F = json.load(open(a.frames))[a.key]; R = np.array(F['R']); I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); Ih = I[kept]
HPall = np.load(a.his + '/P.npy'); q, inv = np.unique(Ih, return_inverse=True); Th = inv.reshape(-1, 3); HP = F['s'] * (HPall[q].astype(float) @ R.T) + np.array(F['t']); HN = np.load(a.his + '/N.npy')[q].astype(float) @ R.T; HUV = np.load(a.his + '/UV.npy')[q].astype(float)
hm = HP[Th].mean(1) * 1000; hw = inw(hm); ah = float(area(HP, Th[hw]).sum() * 1e6); info = json.load(open(a.his + '/info.json'))
try: Sh = Image.open(a.his + '/image2.png').size[0]
except Exception: Sh = None
uva = np.abs((HUV[Th[hw, 1], 0] - HUV[Th[hw, 0], 0]) * (HUV[Th[hw, 2], 1] - HUV[Th[hw, 0], 1]) - (HUV[Th[hw, 2], 0] - HUV[Th[hw, 0], 0]) * (HUV[Th[hw, 1], 1] - HUV[Th[hw, 0], 1])) / 2
out['his'] = {'trianglesOfTheFile': int(info['triangles']), 'hairTriangles': int(len(Th)), 'fringeTriangles': int(hw.sum()), 'fringePoints': int(len(np.unique(Th[hw]))), 'fringeAreaMm2': round(ah, 1), 'pointsAMm2': round(float(len(np.unique(Th[hw]))) / ah, 2),
              'mmBetweenPoints': round(float(np.sqrt(ah / len(np.unique(Th[hw])))), 3), 'normalPictureSide': Sh, 'texelsUnderFringeTriangles_bySumOfAreas': int(round(float(uva.sum()) * Sh * Sh)) if Sh else None,
              'texelsAMm2': round(float(uva.sum()) * Sh * Sh / ah, 2) if Sh else None, 'mmATexel': round(float(np.sqrt(ah / (uva.sum() * Sh * Sh))), 3) if Sh else None}
out['roughAgainstHis'] = {'areaShare': round(af / ah, 3), 'texelShare': round(float(mf.sum()) / (uva.sum() * Sh * Sh), 4) if Sh else None, 'rowsAgainstHisTriangles': round(len(fr) / float(hw.sum()), 5)}
# grooves
from scipy.spatial import cKDTree
r0 = np.where((np.sort(T, 1) == np.sort([4329, 4314, 4371])).all(1))[0]
at = np.array([float(v) for v in a.at.split(',')]) / 1000 if a.at else P[T[r0[0]]].mean(0); nb = np.array(cKDTree(HP).query_ball_point(at, a.radius / 1000)); X = (HP[nb] - HP[nb].mean(0)) * 1000
_, _, Vt = np.linalg.svd(X, full_matrices=False); u, v, h = X @ Vt[0], X @ Vt[1], X @ Vt[2]
A = np.stack([np.ones_like(u), u, v, u * u, u * v, v * v], 1); res = h - A @ np.linalg.lstsq(A, h, rcond=None)[0]
nt = HN[nb] @ Vt[:2].T; nt -= nt.mean(0); w_, V2 = np.linalg.eigh(nt.T @ nt); ax = V2[:, -1]; s = u * ax[0] + v * ax[1]; tcoord = -u * ax[1] + v * ax[0]
band = np.abs(tcoord) < 0.5; bins = np.arange(s[band].min(), s[band].max(), 0.1); k = np.digitize(s[band], bins); prof = np.array([res[band][k == i].mean() for i in range(1, len(bins)) if (k == i).any()])
c = prof - np.median(prof); cross = int((np.sign(c[1:]) != np.sign(c[:-1])).sum()); L = 0.1 * len(prof)
out['hisGrooves'] = {'atMm': [round(float(x), 2) for x in at * 1000], 'radiusMm': a.radius, 'hisPoints': int(len(nb)), 'acrossShareOfTheNormalsSpread': round(float(w_[-1] / w_.sum()), 3), 'profileLengthMm': round(L, 1), 'crossings': cross,
                     'pitchMm': round(2 * L / max(cross, 1), 2), 'depthMm_5to95': round(float(np.percentile(res, 95) - np.percentile(res, 5)), 3), 'profileDepthMm_5to95': round(float(np.percentile(prof, 95) - np.percentile(prof, 5)), 3)}
p = out['hisGrooves']['pitchMm']; out['toCarryTheGroovesInTheNormalPicture'] = {'texelsAGroove': 4, 'mmATexelWanted': round(p / 4, 3), 'texelsWantedUnderTheFringe': int(round(af / (p / 4) ** 2)), 'texelsThereNow': int(mf.sum()),
     'timesMore': round(af / (p / 4) ** 2 / max(int(mf.sum()), 1), 2), 'texelsUnderNoRowInTheRoughsPicture': int(S * S - mall.sum())}
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)

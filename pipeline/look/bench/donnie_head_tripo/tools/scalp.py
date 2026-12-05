"""scalp.py: the head's skin (no hair) against the hair builder's piece: how many of the skin's points stand outside the piece, and the skin written in the Tripo file's own frame for the hair builder (co, tri)."""
import numpy as np, json, sys
from scipy.spatial import cKDTree
fr = dict(mmAUnit=529.262, origin=[-0.0012, 0.51888, 0.2155], rollDeg=-0.089, yawDeg=-0.041, irisFrontMm=6.0)
ro, ya = np.radians(fr['rollDeg']), np.radians(fr['yawDeg'])
Rz_ = np.array([[np.cos(-ro), -np.sin(-ro), 0], [np.sin(-ro), np.cos(-ro), 0], [0, 0, 1]]); Ry_ = np.array([[np.cos(ya), 0, np.sin(ya)], [0, 1, 0], [-np.sin(ya), 0, np.cos(ya)]]); Rf = Ry_ @ Rz_
out = {}
for tier in ('film', 'rough'):
    z = np.load(f'o/donnie-head.{tier}.glb.fit.npz'); X = z['X']; T = z['Tw']
    hp = np.load(f'hair/donnie_hair.{tier}.npz'); Vh = ((hp['co'].astype(np.float64) - np.array(fr['origin'])) @ Rf.T) * fr['mmAUnit']; Vh[:, 2] += fr['irisFrontMm']; Nh = hp['no'].astype(np.float64) @ Rf.T
    nb = int(hp['trianglesBeforeTheRim']) if 'trianglesBeforeTheRim' in hp.files else len(hp['tri'])
    body = np.unique(hp['tri'][:nb]); tree = cKDTree(Vh[body]); d, j = tree.query(X); s = ((X - Vh[body][j]) * Nh[body][j]).sum(1)
    near = d < 12.0; outside = near & (s > 0.0)
    q = lambda a: [round(float(x), 2) for x in np.percentile(a, [5, 50, 95])]
    out[tier] = dict(skinPoints=int(len(X)), ofThemWithin12mmOfThePiece=int(near.sum()), ofThoseOutsideThePiece=int(outside.sum()), outsideByOver0p5mm=int((near & (s > 0.5)).sum()), outsideByOver1mm=int((near & (s > 1.0)).sum()), outsideByOver2mm=int((near & (s > 2.0)).sum()),
                     signedMmAt5_50_95=q(s[near]), underHairPoints=int(z['under_hair'].sum()), underHairSignedMmAt5_50_95=q(s[z['under_hair'] & near]) if (z['under_hair'] & near).any() else None)
    co = ((X.copy() - np.array([0, 0, fr['irisFrontMm']])) / fr['mmAUnit']) @ Rf + np.array(fr['origin'])
    np.savez_compressed(f'/tmp/fit/donnie_head_skin_no_hair.{tier}.npz', co=co.astype(np.float32), tri=T.astype(np.int32), underHair=z['under_hair'])
    back = ((co - np.array(fr['origin'])) @ Rf.T) * fr['mmAUnit']; back[:, 2] += fr['irisFrontMm']; out[tier]['roundTripMostMm'] = float(np.abs(back - X).max())
print(json.dumps(out))

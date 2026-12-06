"""Where his fringe's shape is lost on the way to a built head (B1713 (3)): the rows of the fringe before and after, by count.

  python3 -B fringe_counts.py --heads name=head.glb,name=head.glb [--piece name=piece.npz@frameKey] [--win -56,58,56,100] [--zmin -40] [--his /tmp/tripo/donnie] [--json out.json]

THE FRINGE'S BOX (the head file's frame, mm; the same box hair_normal_bake.py leaves unbaked): a row counts when its middle has x and y inside --win (x0,y0,x1,y1) and z over --zmin.
HIS FILE: his kept hair rows (tripo/donnie.hair.kept.npz) laid in the head file's frame (tripo/hair.on_head.frames.json). A HEAD: its all-hair rows (three points of _PART 6).
For each: rows, points, the rows' sides (mm), their area; THE OUTLINE: the sides that belong to one row only of that kind (where the hair ends), their count and length.
For each head against his file, in the box: how far his fringe's points stand from the head's fringe (the nearest of places laid every 0.5 mm on the head's rows), and the
angle between his point's normal and the normal of the head's row at that place: what of his shape the head's rows do not hold.
And the head's normal picture over its fringe rows: its texels, texels a mm2, and by how much it turns the rows' own normal (what it gives back of the shape the rows lost)."""
import sys, os, io, json, argparse, hashlib
from PIL import Image
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--heads', required=True); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--his', default='/tmp/tripo/donnie')
ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough'); ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz')); ap.add_argument('--piece'); ap.add_argument('--json')
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]; q = lambda v: [round(float(x), 2) for x in np.percentile(v, [10, 50, 90])]; unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def told(P, T, pick):
    """P mm, T the rows of the kind, pick which of them lie in the box"""
    Tb = T[pick]; e = np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); key = e[:, 0] * (len(P) + 1) + e[:, 1]; u, cnt = np.unique(key, return_counts=True); one = set(u[cnt == 1].tolist())
    eb = np.sort(np.concatenate([Tb[:, [0, 1]], Tb[:, [1, 2]], Tb[:, [2, 0]]]), axis=1); kb = eb[:, 0] * (len(P) + 1) + eb[:, 1]; out_ = np.array([k in one for k in kb.tolist()]); ln = np.linalg.norm(P[eb[:, 0]] - P[eb[:, 1]], axis=1)
    ar = np.linalg.norm(np.cross(P[Tb[:, 1]] - P[Tb[:, 0]], P[Tb[:, 2]] - P[Tb[:, 0]]), axis=1) / 2
    return {'rows': int(len(Tb)), 'points': int(len(np.unique(Tb))), 'rowsSideMm_10th_middle_90th': q(ln), 'areaMm2': round(float(ar.sum()), 0), 'outline': {'sides': int(out_.sum()), 'lengthMm': round(float(ln[out_].sum()), 1), 'aSidesLengthMm_10th_middle_90th': q(ln[out_]) if out_.any() else None}}
inbox = lambda mid: (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin)
F = json.load(open(a.frames))[a.key]; I = np.load(a.his + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool); HT = I[kept].astype(np.int64); R = np.array(F['R'])
HP = (F['s'] * (np.load(a.his + '/P.npy').astype(np.float64) @ R.T) + np.array(F['t'])) * 1000; HN = unit(np.load(a.his + '/N.npy').astype(np.float64) @ R.T); hin = inbox(HP[HT].mean(1))
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/fringe_counts.py', 'box': {'x0_y0_x1_y1_mm': [x0, y0, x1, y1], 'zOverMm': a.zmin}, 'hisFile': dict(told(HP, HT, hin), allHisHairRows=int(len(HT))), 'heads': {}}
hid = np.unique(HT[hin])
for spec in a.heads.split(','):
    name, f = spec.split('=', 1); J, B = g.load(f); M = g.read_mesh(J, B, 'head')
    if 'part' not in M or M['part'] is None: out['heads'][name] = {'file': os.path.basename(f), 'sha256': hashlib.sha256(open(f, 'rb').read()).hexdigest(), 'notRead': 'its head draw carries no _PART marks: the hair rows cannot be told'}; continue
    P = M['P'] * 1000; T = M['T']; part = M['part'].ravel(); hair = (part[T] == 6).all(1); TH = T[hair]; pick = inbox(P[TH].mean(1)); d = told(P, TH, pick)
    d.update({'file': os.path.basename(f), 'sha256': hashlib.sha256(open(f, 'rb').read()).hexdigest(), 'allHairRowsOfTheHead': int(hair.sum()), 'hisRowsToOneOfItsRows': round(out['hisFile']['rows'] / max(d['rows'], 1), 1), 'hisOutlineSidesToOneOfIts': round(out['hisFile']['outline']['sides'] / max(d['outline']['sides'], 1), 1)})
    SPl = []; SNl = []; UVl = []; UV = M['UV']
    for r in TH[pick]:
        p = P[r]; nn = int(np.ceil(max(np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[2] - p[0]), np.linalg.norm(p[2] - p[1])) / 0.5)) + 1; i, j = np.meshgrid(np.arange(nn + 1), np.arange(nn + 1)); ok = i + j <= nn; w = np.stack([i[ok], j[ok], nn - i[ok] - j[ok]], 1) / nn
        UVl.append(w @ UV[r]); SPl.append(w @ p); SNl.append(np.tile(unit(np.cross(p[1] - p[0], p[2] - p[0])), (len(w), 1)))
    SP = np.concatenate(SPl); SN = np.concatenate(SNl); dd, ii = cKDTree(SP).query(HP[hid], workers=-1); near = dd < 15; ang = np.degrees(np.arccos(np.clip((HN[hid][near] * SN[ii[near]]).sum(1), -1, 1)))
    d['hisFringeAgainstIt'] = {'hisPointsInTheBox': int(len(hid)), 'ofThemWithin15MmOfItsFringe': int(near.sum()), 'theyStandOffMm_middle_90th_most': [round(float(x), 2) for x in (np.median(dd[near]), np.percentile(dd[near], 90), dd[near].max())], 'hisNormalAgainstItsRowsDeg_10th_middle_90th': q(ang)}
    mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]; ni = J['textures'][mat['normalTexture']['index']]['source']; v = J['bufferViews'][J['images'][ni]['bufferView']]; pic = np.asarray(Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']]))).convert('RGB')).astype(np.float64); S = pic.shape[0]
    uv = np.concatenate(UVl); tx = np.clip((uv * S).astype(int), 0, S - 1); n = unit(pic[tx[:, 1], tx[:, 0]] / 127.5 - 1); off = np.degrees(np.arccos(np.clip(n[:, 2], -1, 1))); uvr = UV[TH[pick]]; e1 = uvr[:, 1] - uvr[:, 0]; e2 = uvr[:, 2] - uvr[:, 0]; ua = np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]).sum() / 2 * S * S
    d['itsNormalPictureInTheFringe'] = {'picturePx': int(S), 'texelsOfTheFringesRows': int(round(ua)), 'ofThemUnlikeTexels': int(len(np.unique(tx[:, 1] * S + tx[:, 0]))), 'texelsAMm2': round(float(ua / d['areaMm2']), 3), 'mmATexel': round(float(np.sqrt(d['areaMm2'] / ua)), 3), 'thePictureTurnsTheRowsNormalDeg_10th_middle_90th': q(off)}
    out['heads'][name] = d
if a.piece:      # a reduced hair piece of mine (tripo/, arrays co and tri), laid in the head file's frame by its own entry of the frames file
    for spec in a.piece.split(','):
        name, f, key = spec.split('=', 1)[0], spec.split('=', 1)[1].split('@')[0], spec.split('@')[1]; d = np.load(f, allow_pickle=True); Fp = json.load(open(a.frames))[key]; PP = (Fp['s'] * (d['co'].astype(np.float64) @ np.array(Fp['R']).T) + np.array(Fp['t'])) * 1000; TT = d['tri'].astype(np.int64)
        out.setdefault('pieces', {})[name] = dict(told(PP, TT, inbox(PP[TT].mean(1))), file=os.path.basename(f), frame=key, allItsRows=int(len(TT)))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
print(json.dumps(out, indent=1))

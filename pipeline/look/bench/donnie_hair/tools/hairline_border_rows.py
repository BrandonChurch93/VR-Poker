"""A reading, nothing is made: which triangles of a head's draw "head" hold the hair's edge (B1796 (2), Vince), by two rules, with each triangle's middle in mm.

  python3 -B hairline_border_rows.py --head head.glb [--front zMin,yMin] [--share 0.15] [--json out.json]

Rule A, BY THE POINTS: a triangle with at least one point of _PART 6 (hair) and at least one point of another _PART.
Rule B, BY THE COLOUR PICTURE: a triangle (all its points hair or skin, _PART 6 or 0) under which at least --share of the texels are darker and at least --share lighter
  than the middle between two lightnesses: the middle lightness ((r + g + b) / 3) of the texels under the all-hair triangles and of those under the all-skin triangles.
  A texel is under a triangle when its middle lies in the triangle's place in the picture; a triangle under which no texel's middle lies has none and is not of rule B.
--front zMin,yMin: the counts are also given for the triangles whose middle has z over zMin and y over yMin (mm): the forehead's and temples' side of the head.
The json lists every triangle of either rule: its number (index order, from 0), which rules, the kind of its points, its middle (mm, the head file's frame), its
area (mm2), its texels and their dark and light counts."""
import sys, io, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--front', default='-60,80'); ap.add_argument('--share', type=float, default=0.15); ap.add_argument('--json'); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel()
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v = J['bufferViews'][J['images'][ci]['bufferView']]; o = v.get('byteOffset', 0)
    lum = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).convert('RGB')).astype(float).mean(-1); S = lum.shape[0]
    h = part[T] == 6; sk = part[T] == 0; kind = np.where(h.all(1), 2, np.where(h.any(1) & ~h.all(1), 1, np.where(sk.all(1), 0, -1))); mid = P[T].mean(1); ar = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    cand = np.where((h | sk).all(1))[0]; tex = {}
    for r in cand:
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); tex[int(r)] = lum[ys[ok], xs[ok]]
    lh = np.median(np.concatenate([tex[int(r)] for r in cand if kind[r] == 2])); ls = np.median(np.concatenate([tex[int(r)] for r in cand if kind[r] == 0])); t = (lh + ls) / 2
    n = np.array([len(tex[int(r)]) for r in cand]); dk = np.array([int((tex[int(r)] < t).sum()) for r in cand]); lt = n - dk; B_ = (n > 0) & (dk >= np.maximum(a.share * n, 1)) & (lt >= np.maximum(a.share * n, 1)); ruleB = cand[B_]; ruleA = np.where(h.any(1) & ~h.all(1))[0]
    zf, yf = [float(x) for x in a.front.split(',')]; fr = (mid[:, 2] > zf) & (mid[:, 1] > yf); nn = dict(zip(cand.tolist(), n.tolist())); dd = dict(zip(cand.tolist(), dk.tolist()))
    def told(rows):
        rows = np.asarray(rows, np.int64); tx = np.array([nn.get(int(r), 0) for r in rows]); d = tx / np.maximum(ar[rows], 1e-9)
        return {'triangles': int(len(rows)), 'allSkin_hairAndSkin_allHair': [int((kind[rows] == k).sum()) for k in (0, 1, 2)], 'areaMm2': round(float(ar[rows].sum()), 1), 'texels': int(tx.sum()), 'texelsAMm2_least_middle_most': [round(float(x), 3) for x in np.percentile(d, [0, 50, 100])] if len(rows) else None,
                'middlesMm_x_y_z_least_most': [[round(float(mid[rows][:, c].min()), 1), round(float(mid[rows][:, c].max()), 1)] for c in range(3)] if len(rows) else None}
    allr = np.union1d(ruleA, ruleB); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_border_rows.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'draw_points_triangles': [int(len(P)), int(len(T))], 'picture': int(S),
           'lightness_middleUnderAllHair_middleUnderAllSkin_theLineBetween': [round(float(lh), 1), round(float(ls), 1), round(float(t), 1)], 'share': a.share, 'front_zOver_yOver_mm': [zf, yf],
           'ruleA_byThePoints': {'all': told(ruleA), 'front': told(ruleA[fr[ruleA]]), 'notFront': told(ruleA[~fr[ruleA]])}, 'ruleB_byTheColourPicture': {'all': told(ruleB), 'front': told(ruleB[fr[ruleB]])}, 'ofRuleBsFront_alsoOfRuleA': int(np.isin(ruleB[fr[ruleB]], ruleA).sum()),
           'rows': [{'triangle': int(r), 'ruleA': bool(r in set(ruleA.tolist())), 'ruleB': bool(r in set(ruleB.tolist())), 'front': bool(fr[r]), 'points': ['allSkin', 'hairAndSkin', 'allHair'][kind[r]], 'middleMm': [round(float(x), 2) for x in mid[r]], 'areaMm2': round(float(ar[r]), 2), 'texels': int(nn.get(int(r), 0)), 'texelsDark': int(dd.get(int(r), 0))} for r in allr]}
    if a.json: json.dump(out, open(a.json, 'w'), indent=0)
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'}))

if __name__ == '__main__': main()

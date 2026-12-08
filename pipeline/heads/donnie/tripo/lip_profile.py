#!/usr/bin/env python3
"""lip_profile.py: a READER of a head file alone (no page, no light). How long the lips' painted bands are along the skin on an upright
cut through the mouth, at rest and with shapes laid, so a band that a face stretches shows as a number (numpy, PIL).

    python3 lip_profile.py --head TIER.glb [--json TIER.json] [--x 0,6,-6] --mixes MIXES.json [--report r.json]

MIXES.json: {"name": {"shape": weight, ..}, ..}; each mix is read by itself. The head's frame, mm: x across, y up, z to the front.
THE CUT: the plane x = X at rest. Every skin triangle of the draw `head` (the triangles that own texels: TIER.json's
fit.linings.trianglesThatOwnTexels; so no lining of the mouth) that the plane crosses gives one piece of line; its two ends are kept as
places ON that triangle, so with shapes laid the same piece of skin is measured where the shapes carry it (the cut is not made again).
A PIECE'S PAINT: the head's own colour picture at the piece's middle (no light). LIP PAINT: red less green at or over the middle between
the largest red-less-green of the pieces whose middle lies at rest between y -110 and -75 mm and the median red-less-green of the pieces
between y -128 and -114 mm (the skin of the chin), among pieces whose paint's Rec. 709 luminance is 90 or more (the mustache's is under).
LOWER or UPPER: a piece is of the lower lip when the shape jawOpen at 1 moves its middle down by more than half of the largest such move
among the lip-paint pieces; else of the upper lip.
SAYS, for each lip's band and each mix: the pieces, the band's length along the skin at rest and with the mix laid and the one over the
other; the highest and lowest y of the band at rest and with the mix; and how the band faces at rest and with the mix: the mean, by
length, of how far each piece's triangle leans up from level (under 0 it faces down). It says nothing of how a lip looks.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json'); ap.add_argument('--x', default='0,6,-6'); ap.add_argument('--mixes', required=True); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head'); names = J['meshes'][mi]['extras']['targetNames']; P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000
own = json.load(open(a.json or a.head[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']; T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)[:own]; UV = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(float)
mat = J['materials'][pr['material']]; tex = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]; bv = J['bufferViews'][J['images'][tex['source']]['bufferView']]
pic = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')).astype(float); ph, pw = pic.shape[:2]
D = {n: glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float) * 1000 for i, n in enumerate(names)}; mixes = json.load(open(a.mixes)); LUM = np.array([0.2126, 0.7152, 0.0722])
def laid(mix):
    P = P0.copy()
    for k, w in mix.items():
        if k in D: P = P + w * D[k]
    return P
out = dict(tool='pipeline/heads/donnie/tripo/lip_profile.py', head=os.path.basename(a.head), headSha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), skinTriangles=int(own), mixes=mixes, cuts={})
for X in [float(v) for v in a.x.split(',')]:
    ends = []; tri = []
    for i, t in enumerate(T):
        s = P0[t, 0] - X
        if (s > 0).all() or (s < 0).all() or (s == 0).any(): continue
        e = []
        for j, k in ((0, 1), (1, 2), (2, 0)):
            if (s[j] > 0) != (s[k] > 0):
                f = s[j] / (s[j] - s[k]); w = np.zeros(3); w[j] = 1 - f; w[k] = f; e.append(w)
        if len(e) == 2: ends.append(e); tri.append(i)
    ends = np.array(ends); tri = np.array(tri); t3 = T[tri]
    at = lambda P: np.einsum('nek,nkd->ned', ends, P[t3])            # n pieces, 2 ends, xyz
    def lean(P):
        p = P[t3]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None]; return np.degrees(np.arcsin(np.clip(n[:, 1], -1, 1)))
    R = at(P0); mid = R.mean(1); uv = np.einsum('nek,nkd->ned', ends, UV[t3]).mean(1); paint = pic[np.minimum((uv[:, 1] % 1 * ph).astype(int), ph - 1), np.minimum((uv[:, 0] % 1 * pw).astype(int), pw - 1)]
    rg = paint[:, 0] - paint[:, 1]; fair = (paint @ LUM) >= 90; zone = fair & (mid[:, 1] > -110) & (mid[:, 1] < -75); chin = fair & (mid[:, 1] > -128) & (mid[:, 1] < -114)
    skin_rg = float(np.median(rg[chin])); top_rg = float(rg[zone].max()); cutoff = (skin_rg + top_rg) / 2; lip = zone & (rg >= cutoff)
    jaw = np.einsum('nek,nkd->ned', ends, D['jawOpen'][t3]).mean(1)[:, 1]; lower = lip & (jaw < 0.5 * jaw[lip].min()); upper = lip & ~lower
    cut = dict(piecesOnTheCut=int(len(tri)), paintRedLessGreen=dict(skinOfTheChin=round(skin_rg, 1), largestInTheLipsZone=round(top_rg, 1), lipAtOrOver=round(cutoff, 1)), bands={})
    for nm, sel in (('lowerLip', lower), ('upperLip', upper)):
        L0 = np.linalg.norm(R[sel, 0] - R[sel, 1], axis=1); b = dict(pieces=int(sel.sum()), restLengthMm=round(float(L0.sum()), 2), restYMm=[round(float(R[sel][:, :, 1].max()), 1), round(float(R[sel][:, :, 1].min()), 1)], restLeansUpDegMeanByLength=round(float((lean(P0)[sel] * L0).sum() / L0.sum()), 1), meanPaint=[int(round(v)) for v in paint[sel].mean(0)], mixes={})
        for mn, mix in mixes.items():
            P = laid(mix); M = at(P); L1 = np.linalg.norm(M[sel, 0] - M[sel, 1], axis=1)
            b['mixes'][mn] = dict(lengthMm=round(float(L1.sum()), 2), overRest=round(float(L1.sum() / L0.sum()), 3), yMm=[round(float(M[sel][:, :, 1].max()), 1), round(float(M[sel][:, :, 1].min()), 1)], heightMm=round(float(M[sel][:, :, 1].max() - M[sel][:, :, 1].min()), 2), heightOverRest=round(float((M[sel][:, :, 1].max() - M[sel][:, :, 1].min()) / (R[sel][:, :, 1].max() - R[sel][:, :, 1].min())), 3), leansUpDegMeanByLength=round(float((lean(P)[sel] * L1).sum() / L1.sum()), 1))
        cut['bands'][nm] = b
        print(f"x {X:+.0f} {nm}: {b['pieces']} pieces, rest {b['restLengthMm']} mm along the skin, y {b['restYMm']}, leans {b['restLeansUpDegMeanByLength']} deg, paint {b['meanPaint']}; " + '; '.join(f"{mn}: {v['lengthMm']} mm ({v['overRest']} of rest), height {v['heightMm']} mm ({v['heightOverRest']}), leans {v['leansUpDegMeanByLength']}" for mn, v in b['mixes'].items()))
    out['cuts'][f'{X:+.0f}'] = cut
if a.report: json.dump(out, open(a.report, 'w'), indent=1)

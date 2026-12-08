"""mouth_rows.py: the mouth's opening and the lips' gap on the face's middle column, read the sheets' measurer's way (B1252), on a head file (numpy).

    python3 mouth_rows.py TIER.glb [--json TIER.json] [--faces faces_of_the_tests.json] [--face laugh] [--x MM] [--step 0.05] [--report x.json]

The head is looked at straight from the front (along -z of the head's frame, no perspective). One picture column, the face's middle: x of the
place between the lips at rest (--x, else the mean x of the two eyeballs' nodes). On that column, for rest and for the face (the weights of
--face in --faces on every draw that has the shape), the nearest surface is found every --step mm and named: SKIN (a triangle of the head draw
that owns texels: the json's fit.linings.trianglesThatOwnTexels, or --own), LINING (the head draw's other triangles), or the mouth's parts. The LIP, as the picture has it, is the skin and the lining that runs on from it
with no step in depth (under --jump mm from one place to the next) to --roll mm deep: the lip's roll.
  THE GAP: from the upper lip's lower edge to the lower lip's upper edge = the run of the column that is NOT lip and holds the place between
    the lips (at rest: the lips' line; in a face: the longest run that is not lip between the nose's base and the chin). Teeth are not taken off.
  THE OPENING: the mustache's lower edge (it stands for the upper lip's top) to the lower lip's bottom. Both are places of the skin found at REST
    and followed into the face: the mustache's lower edge is the lowest skin place above the lips' line whose paint is as dark as the mustache
    (the baseColor picture, luminance under --dark of 255 after the vertex colour); the lower lip's bottom is the deepest place (least z) of the
    skin between the lower lip's bulge and the chin's.
Both are said in mm and in D, the distance of the two eyeballs' nodes, and as face minus rest. Bars (B1231 (3c), 0.8 of the sheet's): the
opening +0.295 D or more, the gap 0.326 D or more.
"""
import argparse, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio

ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--json'); ap.add_argument('--faces', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces_of_the_tests.json'))
ap.add_argument('--face', default='laugh'); ap.add_argument('--x', type=float); ap.add_argument('--step', type=float, default=0.05); ap.add_argument('--own', type=int); ap.add_argument('--dark', type=float, default=70.0); ap.add_argument('--roll', type=float, default=4.0); ap.add_argument('--jump', type=float, default=0.5)
ap.add_argument('--y', default='-175,-55'); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbio.load(a.glb); faces = json.load(open(a.faces)); w = faces[a.face]
tj = a.json or a.glb[:-4] + '.json'; own = a.own if a.own is not None else json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels']
draws = {}; eyes = {}
for n in J['nodes']:
    if 'mesh' not in n:
        continue
    m = J['meshes'][n['mesh']]; pr = m['primitives'][0]; tr = np.array(n.get('translation', [0, 0, 0]), float) * 1000
    if m['name'].startswith('eyeball'): eyes[m['name']] = tr; continue
    P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64) * 1000 + tr; names = m.get('extras', {}).get('targetNames', [])
    T = {names[i]: glbio.acc(J, B, t['POSITION']).astype(np.float64) * 1000 for i, t in enumerate(pr.get('targets', [])) if i < len(names)}
    Q = P.copy()
    for k, v in w.items():
        if k in T and v: Q += T[k] * v
    d = dict(P=P, Q=Q, I=glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int), pr=pr)
    if m['name'] == 'head':
        d['UV'] = glbio.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(np.float64); d['C'] = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(np.float64)[:, :3] if 'COLOR_0' in pr['attributes'] else None
    draws[m['name']] = d
D = float(np.linalg.norm(eyes['eyeball_L'] - eyes['eyeball_R'])); x0 = a.x if a.x is not None else float((eyes['eyeball_L'][0] + eyes['eyeball_R'][0]) / 2)
ya, yb = [float(v) for v in a.y.split(',')]; ys = np.arange(ya, yb, a.step)


def column(key):      # nearest surface on the column: z, the draw, the triangle, the place in it (barycentric)
    z = np.full(len(ys), -1e9); dr = np.full(len(ys), -1); tri = np.full(len(ys), -1); bc = np.zeros((len(ys), 3)); nm = list(draws)
    for di, name in enumerate(nm):
        d = draws[name]; X = d[key]; I = d['I']; xs = X[I][:, :, 0]; cr = (xs.min(1) <= x0) & (xs.max(1) >= x0) & (X[I][:, :, 1].max(1) >= ya) & (X[I][:, :, 1].min(1) <= yb)
        for t in np.nonzero(cr)[0]:
            p = X[I[t]]; den = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
            if abs(den) < 1e-12: continue
            i0 = max(0, int(np.floor((p[:, 1].min() - ya) / a.step))); i1 = min(len(ys) - 1, int(np.ceil((p[:, 1].max() - ya) / a.step)))
            if i1 < i0: continue
            yy = ys[i0:i1 + 1]; w0 = ((p[1, 1] - p[2, 1]) * (x0 - p[2, 0]) + (p[2, 0] - p[1, 0]) * (yy - p[2, 1])) / den; w1 = ((p[2, 1] - p[0, 1]) * (x0 - p[2, 0]) + (p[0, 0] - p[2, 0]) * (yy - p[2, 1])) / den; w2 = 1 - w0 - w1
            ok = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6); zz = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; ix = np.arange(i0, i1 + 1)[ok & (zz > z[i0:i1 + 1])]
            sel = ok & (zz > z[i0:i1 + 1]); z[ix] = zz[sel]; dr[ix] = di; tri[ix] = t; bc[ix] = np.stack([w0, w1, w2], 1)[sel]
    kind = np.array(['none'] * len(ys), dtype=object)
    for di, name in enumerate(nm):
        s = dr == di; kind[s] = name
        if name == 'head': kind[s & (tri < own)] = 'SKIN'; kind[s & (tri >= own)] = 'LINING'
    return z, kind, tri, bc


def runs(mask):
    out = []; i = 0
    while i < len(mask):
        if mask[i]:
            j = i
            while j + 1 < len(mask) and mask[j + 1]: j += 1
            out.append((i, j)); i = j + 1
        else: i += 1
    return out


def lip(kind, z):      # the lip as the picture has it: the skin, and the lining that runs on from it with no step in depth (the lip's roll), to --roll mm deep
    out = kind == 'SKIN'
    for rng in (range(1, len(kind)), range(len(kind) - 2, -1, -1)):
        prev = rng[0] - (1 if rng.step > 0 else -1); z0 = None
        for i in rng:
            j = i - (1 if rng.step > 0 else -1)
            if kind[j] == 'SKIN': z0 = z[j]
            if kind[i] == 'LINING' and out[j] and not out[i] and z0 is not None and abs(z[i] - z[j]) < a.jump and abs(z[i] - z0) < a.roll: out[i] = True
    return out


hd = draws['head']; zr, kr, tr_, br = column('P'); zf, kf, tf, bf = column('Q')
# the picture's paint on the rest column
mat = J['materials'][hd['pr']['material']]; ti = mat['pbrMetallicRoughness'].get('baseColorTexture', {}).get('index'); lum = np.full(len(ys), 255.0)
if ti is not None:
    im = J['images'][J['textures'][ti]['source']]; bv = J['bufferViews'][im['bufferView']]; pic = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB'), float)
    sk = kr == 'SKIN'; uv = (hd['UV'][hd['I'][tr_[sk]]] * br[sk][:, :, None]).sum(1); px = pic[np.clip((uv[:, 1] * pic.shape[0]).astype(int), 0, pic.shape[0] - 1), np.clip((uv[:, 0] * pic.shape[1]).astype(int), 0, pic.shape[1] - 1)]
    if hd['C'] is not None: px = px * (hd['C'][hd['I'][tr_[sk]]] * br[sk][:, :, None]).sum(1) / (65535.0 if hd['C'].max() > 255 else 255.0 if hd['C'].max() > 1.5 else 1.0)
    lum[sk] = px @ [0.2126, 0.7152, 0.0722]
# rest: the lips' line = the non-skin run (or the deepest crease) nearest the foremost of the lips; the place between the lips from the json
lipy = None
try: lipy = json.load(open(tj))['lipsPoint'].get('readingMm', json.load(open(tj))['lipsPoint'].get('readingBeforeMm'))[1]
except Exception: pass
if lipy is None: lipy = -90.0
il = int(round((lipy - ya) / a.step)); skin_r = kr == 'SKIN'
skin_r = lip(kr, zr); gr = [r for r in runs(~skin_r) if ys[r[0]] - 3 <= lipy <= ys[r[1]] + 3]; gap0 = (ys[gr[0][1]] - ys[gr[0][0]] + a.step) if gr else 0.0
# the mustache's lower edge at rest: the lowest dark skin place above the lips' line
dr_ = [r for r in runs(skin_r & (lum < a.dark) & (ys > lipy + 2)) if (r[1] - r[0]) * a.step >= 4.0]; iA = min(r[0] for r in dr_) if dr_ else il      # a dark run 4 mm long or more: the mustache, not the line between the lips
# the lower lip's bottom at rest: under the lips' line the lip's bulge (first local greatest z), then the least z before the chin's bulge
below = np.arange(0, il)[::-1]; zb_ = zr[below]; ib = int(np.argmax(zb_[:int(12 / a.step)])); rest_ = zb_[ib:ib + int(25 / a.step)]; iB = int(below[ib + int(np.argmin(rest_))])


def follow(i):      # the rest column's place i, in the face
    t = tr_[i]; return (hd['Q'][hd['I'][t]] * br[i][:, None]).sum(0)


A0 = (hd['P'][hd['I'][tr_[iA]]] * br[iA][:, None]).sum(0); B0 = (hd['P'][hd['I'][tr_[iB]]] * br[iB][:, None]).sum(0); A1 = follow(iA); B1 = follow(iB)
open0 = A0[1] - B0[1]; open1 = A1[1] - B1[1]
# the face's gap: the longest run that is not lip between the followed mustache edge and the followed lip's bottom
skin_f = lip(kf, zf); inside = (ys < A1[1]) & (ys > B1[1]); rf = [r for r in runs(~skin_f & inside)]; rf.sort(key=lambda r: r[0] - r[1]); gap1 = (ys[rf[0][1]] - ys[rf[0][0]] + a.step) if rf else 0.0
kinds = {}
if rf:
    for k in kf[rf[0][0]:rf[0][1] + 1]: kinds[k] = kinds.get(k, 0) + 1
rep = dict(tool='mouth_rows.py', file=os.path.basename(a.glb), face=a.face, columnXMm=round(x0, 2), DMm=round(D, 2), stepMm=a.step, skinTriangles=own,
           rest=dict(mustacheLowerEdgeMm=[round(float(v), 2) for v in A0], lowerLipBottomMm=[round(float(v), 2) for v in B0], openingMm=round(float(open0), 2), gapMm=round(float(gap0), 2), lipsLineYMm=round(float(lipy), 2)),
           face_=dict(mustacheLowerEdgeMm=[round(float(v), 2) for v in A1], lowerLipBottomMm=[round(float(v), 2) for v in B1], openingMm=round(float(open1), 2), gapMm=round(float(gap1), 2),
                      gapFromToYMm=[round(float(ys[rf[0][1]]), 2), round(float(ys[rf[0][0]]), 2)] if rf else None, whatTheGapShowsMm={k: round(v * a.step, 2) for k, v in kinds.items()}),
           openingFaceMinusRestD=round(float((open1 - open0) / D), 4), gapFaceMinusRestD=round(float((gap1 - gap0) / D), 4), bars=dict(opening=0.295, gap=0.326))
rep['openingHolds'] = bool(rep['openingFaceMinusRestD'] >= 0.295); rep['gapHolds'] = bool(rep['gapFaceMinusRestD'] >= 0.326)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))

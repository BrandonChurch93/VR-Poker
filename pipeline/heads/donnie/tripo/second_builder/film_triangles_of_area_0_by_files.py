#!/usr/bin/env python3
"""film_triangles_of_area_0_by_files.py (B5784 (4)): a read by files alone, no mend. The head draw of a film head file holds
triangles of area 0 at rest (found in b4's build). This reader says where they lie, whether Brandon's file holds triangles of
area 0 at the same places, and whether any of them stands at the front of the head in a px of a seat still. It changes no file.

    python3 -B film_triangles_of_area_0_by_files.py --in FILM.glb --his HIS.inframe.glb [--came TRIPO.glb] [--earlier NAME=GLB ...]
        [--record STILL.record.json ...] [--says TEXT] [--out r.json]

AREA 0: a triangle whose area at rest is under 0.000001 mm2 (the rule of b4's tool). KINDS: its three corners at one place (to
0.001 mm); two corners at one place; three places in one line. Rows = the points' rows in the file; a place can hold many rows.
PARTS: by the triangle's middle, the boxes of my own of brandons_file_against_a_head_from_the_seat_in_px.py in the head's frame
(mm; x to his left, y up, z front; the eyes' x from the eyeball nodes): lids = within 26 mm of an eye's x, -16 <= y <= 12,
z >= -30; then browHisLeft, browHisRight, nose, lips, chin, hairline, ears; all else: other. Of those in the lids' box also: his
left eye or his right eye; above or below the eye's middle (the eyeball node's y); the box of their middles.
AT THE SHAPES: for each shape of the head draw at 1, how many of the rest's area-0 triangles have an area of 0.000001 mm2 or
more (they open); and how many triangles of the whole draw have area 0 with the shape at 1.
BRANDON'S FILE: --his is his file in the head's frame (never in git): his triangles of area under 0.000001 mm2, their count
in the whole file and in the box of ours grown by 2 mm; for each of ours the way from its middle to the nearest middle of an
area-0 triangle of his (how many within 0.5 mm), and to the nearest POINT of his (to say whether his surface is there at all).
--came is his file as it came (its own frame and units): its triangles with two rows the same, with all three corners at one
place, and with an area under one millionth of the square of their longest side (free of the unit).
--earlier NAME=GLB: the same count of area 0 in the head draw of other film files (the film file at earlier commits, by git show).
THE SEAT (--record, as the seat reader: camera.placeM, camera.aimM, camera.fovDeg, eyeballsInTheRoom.eyeball_L.hangsOnWorld;
picture 1600 x 900): a depth picture of ALL draws of --in (places every 0.25 mm or closer, the nearest in each px kept). Each
area-0 triangle's three corners are set into the picture; it STANDS AT THE FRONT if a corner lies in the picture and no farther
than 0.25 mm behind the nearest place of the file in that corner's px. Counted: in the picture; at the front; the px they stand
in at the front; of those behind, the least, the median and the greatest depth behind the front in mm.
STATED in the output: a triangle of area 0 in the room has area 0 in every picture; it fills no px of its own. "At the front"
says the place is seen, not that the triangle is drawn. No bar. No file is changed, none written but --out.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--his', required=True); ap.add_argument('--came'); ap.add_argument('--earlier', action='append', default=[]); ap.add_argument('--record', action='append', default=[]); ap.add_argument('--out'); ap.add_argument('--says', default=''); a = ap.parse_args()
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('i2', 2)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}; EPS = 1e-6
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; out = np.zeros((A['count'], n))
        if 'bufferView' in A:
            bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0)
            if st and st != sz * n: out = np.frombuffer(s.f, dtype='u1', count=st * A['count'], offset=o).reshape(A['count'], st)[:, :sz * n].copy().view(dt).reshape(A['count'], n).astype(np.float64)
            else: out = np.frombuffer(s.f, dtype=dt, count=A['count'] * n, offset=o).reshape(A['count'], n).astype(np.float64)
        if 'sparse' in A:
            sp = A['sparse']; bi = s.g['bufferViews'][sp['indices']['bufferView']]; dti, _ = CT[sp['indices']['componentType']]; ix = np.frombuffer(s.f, dtype=dti, count=sp['count'], offset=s.b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
            bw = s.g['bufferViews'][sp['values']['bufferView']]; out = out.copy(); out[ix] = np.frombuffer(s.f, dtype=dt, count=sp['count'] * n, offset=s.b0 + bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return out
def area(P, I): return np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2
def head_of(G):
    """the head draw: points mm (with its node's place), triangles, the primitive, the shapes' names; and every draw's triangles' corners; the eyes' places"""
    draws = []; eyes = {}; head = None
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; m = G.g['meshes'][n['mesh']]
        if n.get('name', '').startswith('eyeball'): eyes[n['name']] = off
        for q in m['primitives']:
            P = G.acc(q['attributes']['POSITION']) * 1000.0 + off; I = G.acc(q['indices']).astype(np.int64).reshape(-1, 3); draws.append((m['name'], P, I))
            if m['name'] == 'head': head = (P, I, q, m.get('extras', {}).get('targetNames', []))
    return head, draws, eyes
def count0(path):
    G = Glb(path); (P, I, q, names), _, _ = head_of(G); return dict(sha256=sha(path), headDrawTriangles=int(len(I)), headDrawPoints=int(len(P)), ofArea0AtRest=int((area(P, I) < EPS).sum()))
G = Glb(a.inp); (P, I, q, names), draws, eyes = head_of(G); ar = area(P, I); Z = np.where(ar < EPS)[0]; TZ = P[I[Z]]; mid = TZ.mean(axis=1)
d01 = np.linalg.norm(TZ[:, 0] - TZ[:, 1], axis=1) < 1e-3; d12 = np.linalg.norm(TZ[:, 1] - TZ[:, 2], axis=1) < 1e-3; d02 = np.linalg.norm(TZ[:, 0] - TZ[:, 2], axis=1) < 1e-3; same = d01.astype(int) + d12.astype(int) + d02.astype(int)
kinds = dict(threeCornersAtOnePlace=int((same == 3).sum()), twoCornersAtOnePlace=int(((same >= 1) & (same < 3)).sum()), threePlacesInOneLine=int((same == 0).sum()), withTwoRowsTheSame=int(((I[Z][:, 0] == I[Z][:, 1]) | (I[Z][:, 1] == I[Z][:, 2]) | (I[Z][:, 0] == I[Z][:, 2])).sum()))
rowsOfThem = np.unique(I[Z]); usedElse = np.zeros(len(P), bool); usedElse[np.unique(I[ar >= EPS])] = True
kinds.update(rowsTheyUse=int(len(rowsOfThem)), ofThoseRowsUsedByNoTriangleWithAnArea=int((~usedElse[rowsOfThem]).sum()), placesTheyUse=int(len(np.unique(np.round(P[rowsOfThem] * 1000).astype(np.int64), axis=0))))
ex = sorted(v[0] for v in eyes.values()); PARTS = ['other', 'browHisLeft', 'browHisRight', 'lids', 'nose', 'lips', 'chin', 'hairline', 'ears']
def part_of(Q):
    x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]; ax = np.abs(x); o = np.zeros(len(Q), np.int8)
    o[(ax >= 95) & (y >= -75) & (y <= 25) & (z >= -172) & (z <= -78)] = 8; o[(ax <= 100) & (y >= 70) & (y <= 130) & (z >= -60)] = 7; o[(ax <= 40) & (y >= -150) & (y <= -106) & (z >= -20)] = 6
    o[(ax <= 42) & (y >= -102) & (y <= -76) & (z >= 5)] = 5; o[(ax <= 26) & (y >= -62) & (y <= -12) & (z >= -20)] = 4; o[np.any([np.abs(x - e) <= 26 for e in ex], axis=0) & (y >= -16) & (y <= 12) & (z >= -30)] = 3
    o[(x <= -12) & (x >= -70) & (y >= 12) & (y <= 34) & (z >= -30)] = 2; o[(x >= 12) & (x <= 70) & (y >= 12) & (y <= 34) & (z >= -30)] = 1; return o
po = part_of(mid); byPart = {PARTS[i]: int((po == i).sum()) for i in range(len(PARTS)) if (po == i).any()}; lids = {}
for nm, off in sorted(eyes.items()):
    s = (po == 3) & (np.abs(mid[:, 0] - off[0]) <= 26)
    if s.any(): lids[nm] = dict(eyesPlaceMm=[round(float(v), 2) for v in off], triangles=int(s.sum()), aboveTheEyesMiddle=int((s & (mid[:, 1] > off[1])).sum()), belowOrAtIt=int((s & (mid[:, 1] <= off[1])).sum()), boxOfTheirMiddlesMm=[[round(float(v), 2) for v in mid[s].min(axis=0)], [round(float(v), 2) for v in mid[s].max(axis=0)]],
                             fromTheEyesPlaceMm=dict(least=round(float(np.linalg.norm(mid[s] - off, axis=1).min()), 2), median=round(float(np.median(np.linalg.norm(mid[s] - off, axis=1))), 2), greatest=round(float(np.linalg.norm(mid[s] - off, axis=1).max()), 2)))
shapes = {}; tg = q.get('targets', [])
for k, t in enumerate(tg):
    D = G.acc(t['POSITION']) * 1000.0
    if not np.abs(D).max() > 0: continue
    P1 = P + D; a1 = area(P1, I); opened = int((a1[Z] >= EPS).sum())
    shapes[names[k] if k < len(names) else str(k)] = dict(ofTheRestsArea0ThatOpen=opened, greatestAreaAmongThemMm2=round(float(a1[Z].max()), 4), area0InTheWholeDrawAtThisShape=int((a1 < EPS).sum()))
opening = {k: v for k, v in sorted(shapes.items(), key=lambda kv: -kv[1]['ofTheRestsArea0ThatOpen']) if v['ofTheRestsArea0ThatOpen'] > 0}
print('head draw: triangles', len(I), 'of area 0 at rest', len(Z), '; kinds', kinds); print('by part', byPart); print('lids', json.dumps(lids)); print('shapes that open any:', len(opening), 'of', len(shapes), ';', [(k, v['ofTheRestsArea0ThatOpen'], v['greatestAreaAmongThemMm2']) for k, v in list(opening.items())[:14]])
print('other draws of area 0:', {n: int((area(Pd, Id) < EPS).sum()) for n, Pd, Id in draws if n != 'head'})
# Brandon's file in the head's frame
his = Glb(a.his); HP = []; HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HP.append(his.acc(p['attributes']['POSITION']) * 1000.0); HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += len(HP[-1])
HP = np.vstack(HP); HI = np.vstack(HI); har = np.concatenate([area(HP, HI[s:s + 500000]) for s in range(0, len(HI), 500000)]); hz = har < EPS; hmid = HP[HI[hz]].mean(axis=1) if hz.any() else np.zeros((0, 3))
lo = mid.min(axis=0) - 2; hi = mid.max(axis=0) + 2; inbox = int(((hmid >= lo) & (hmid <= hi)).all(axis=1).sum()) if len(hmid) else 0; dpt, _ = cKDTree(HP).query(mid)
if len(hmid): dz0, _ = cKDTree(hmid).query(mid)
else: dz0 = np.full(len(mid), np.inf)
hm = np.vstack([HP[HI[s_:s_ + 500000]].mean(axis=1) for s_ in range(0, len(HI), 500000)]); hin = ((hm >= lo) & (hm <= hi)).all(axis=1); del hm
hisr = dict(file=os.path.basename(a.his), sha256=sha(a.his), triangles=int(len(HI)), points=int(len(HP)), ofAreaUnder0000001Mm2=int(hz.sum()), ofThoseInTheBoxOfOursGrownBy2Mm=inbox, hisTrianglesOfAnyAreaInThatBox=int(hin.sum()) if hin is not None else None, leastAreaOfHisInThatBoxMm2=float(har[hin].min()) if hin is not None and hin.any() else None,
            oursWithAnArea0OfHisWithinHalfAMm=int((dz0 <= 0.5).sum()), fromOursToHisNearestPointMm=dict(least=round(float(dpt.min()), 2), median=round(float(np.median(dpt)), 2), greatest=round(float(dpt.max()), 2), within1Mm=int((dpt <= 1).sum()), over3Mm=int((dpt > 3).sum())))
print('his in frame:', {k: v for k, v in hisr.items() if k not in ('sha256',)})
came = None
if a.came:
    C = Glb(a.came); cP = []; cI = []; n0 = 0
    for m in C.g['meshes']:
        for p in m['primitives']: cP.append(C.acc(p['attributes']['POSITION'])); cI.append(C.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += len(cP[-1])
    cP = np.vstack(cP); cI = np.vstack(cI); rows2 = 0; one = 0; thin = 0; least = np.inf
    for s in range(0, len(cI), 500000):
        J = cI[s:s + 500000]; T = cP[J]; e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); ar_ = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1) / 2
        rows2 += int(((J[:, 0] == J[:, 1]) | (J[:, 1] == J[:, 2]) | (J[:, 0] == J[:, 2])).sum()); one += int((e == 0).sum()); thin += int((ar_ < 1e-6 * e * e).sum()); r_ = ar_[e > 0] / (e[e > 0] ** 2); least = min(least, float(r_.min()))
    came = dict(file=os.path.basename(a.came), sha256=sha(a.came), triangles=int(len(cI)), points=int(len(cP)), withTwoRowsTheSame=rows2, withAllThreeCornersAtOnePlace=one, withAnAreaUnderOneMillionthOfTheSquareOfTheirLongestSide=thin, leastAreaOverLongestSideSquared=least)
    print('his as it came:', {k: v for k, v in came.items() if k != 'sha256'})
earlier = {}
for e in a.earlier:
    nm, path = e.split('=', 1); earlier[nm] = count0(path); print('earlier', nm, earlier[nm]['sha256'][:8], 'head draw', earlier[nm]['headDrawTriangles'], 'triangles,', earlier[nm]['headDrawPoints'], 'points; of area 0', earlier[nm]['ofArea0AtRest'])
# the seat
W, Hh = 1600, 900; seats = {}
def places(T):
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / 0.25), 1, 400).astype(int); out = [T.reshape(-1, 3)]
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; out.append(np.einsum('sc,tcx->tsx', w, T[k == kk]).reshape(-1, 3))
    return np.vstack(out)
for rec in a.record:
    R = json.load(open(rec)); fov = R['camera']['fovDeg']; f = (Hh / 2) / math.tan(math.radians(fov) / 2); Cm = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; fw = (A_ - Cm) / np.linalg.norm(A_ - Cm); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, fw)
    M = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = M[:3, :3]; tm = M[:3, 3] * 1000
    def px(S):
        Wd = S @ Rm.T + tm - Cm; z = Wd @ fw; u = W / 2 + f * (Wd @ rt) / z; v = Hh / 2 - f * (Wd @ up) / z; iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); return iv * W + iu, z, ok
    D = np.full(W * Hh, np.inf); who = np.full(W * Hh, -1, np.int16)
    for di, (n, Pd, Id) in enumerate(draws):
        Dd = np.full(W * Hh, np.inf)
        for s in range(0, len(Id), 1500):
            k, z, ok = px(places(Pd[Id[s:s + 1500]])); np.minimum.at(Dd, k[ok], z[ok])
        nearer = Dd < D; who[nearer] = di; D = np.minimum(D, Dd)
    k, z, ok = px(TZ.reshape(-1, 3)); k = k.reshape(-1, 3); z = z.reshape(-1, 3); ok = ok.reshape(-1, 3); behind = np.where(ok, z - D[np.where(ok, k, 0)], np.inf); least = behind.min(axis=1); inpic = ok.any(axis=1); front = inpic & (least <= 0.25); hid = inpic & ~front
    kf = k[front][np.arange(front.sum()), behind[front].argmin(axis=1)] if front.any() else np.zeros(0, np.int64); kh = k[hid][np.arange(hid.sum()), behind[hid].argmin(axis=1)] if hid.any() else np.zeros(0, np.int64); wh = who[kh]; names_ = [d[0] for d in draws]
    seats['%s at %s' % (os.path.basename(rec), fov)] = dict(record=dict(file=os.path.basename(rec), sha256=sha(rec)), inThePicture=int(inpic.sum()), standAtTheFront=int(front.sum()), pxTheyStandInAtTheFront=int(len(np.unique(kf))), byPartAtTheFront={PARTS[i]: int((front & (po == i)).sum()) for i in range(len(PARTS)) if (front & (po == i)).any()},
        behindTheFront=int(hid.sum()), behindByMm=dict(least=round(float(least[hid].min()), 2), median=round(float(np.median(least[hid])), 2), greatest=round(float(least[hid].max()), 2)) if hid.any() else None, theDrawThatStandsBeforeThoseBehind={n: int((wh == i).sum()) for i, n in enumerate(names_) if (wh == i).any()},
        boxOfThePxAtTheFront=[int((kf % W).min()), int((kf // W).min()), int((kf % W).max()), int((kf // W).max())] if len(kf) else None)
    print('seat', os.path.basename(rec), fov, {k_: v for k_, v in seats['%s at %s' % (os.path.basename(rec), fov)].items() if k_ != 'record'})
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/film_triangles_of_area_0_by_files.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   rule='area 0 = under 0.000001 mm2 at rest; a triangle of area 0 in the room has area 0 in every picture and fills no px of its own; at the front = a corner no farther than 0.25 mm behind the nearest place of the file in its px',
                   **{'in': dict(path=a.inp, sha256=sha(a.inp))}, headDraw=dict(triangles=int(len(I)), points=int(len(P)), ofArea0AtRest=int(len(Z)), kinds=kinds, byPart=byPart, inTheLidsBoxByEye=lids, boxOfTheirMiddlesMm=[[round(float(v), 2) for v in mid.min(axis=0)], [round(float(v), 2) for v in mid.max(axis=0)]]),
                   otherDrawsOfArea0={n: int((area(Pd, Id) < EPS).sum()) for n, Pd, Id in draws if n != 'head'}, shapesOfTheHeadDrawWithAMove=len(shapes), shapesAtWhichAnyOfThemOpen=opening, area0InTheWholeDrawByShape={k: v['area0InTheWholeDrawAtThisShape'] for k, v in shapes.items()},
                   brandonsFileInTheHeadsFrame=hisr, brandonsFileAsItCame=came, earlierFilmFiles=earlier, fromTheSeat=seats), open(a.out, 'w'), indent=1)

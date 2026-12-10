#!/usr/bin/env python3
"""brandons_file_against_a_head_from_the_seat_in_px.py (B5750): how many px of the seat's picture Brandon's file and a head file
differ in, by part, by the camera's numbers alone. No page, no light, no paint: places only, both files at rest.

    python3 -B brandons_file_against_a_head_from_the_seat_in_px.py --his HIS.glb --head NAME=HEAD.glb [--head ...] --record STILL.png.record.json
        [--fov 26.3] [--px 1600,900] [--says TEXT] [--out r.json] [--map DIR]

THE CAMERA: a pinhole at the record's camera.placeM, aimed at camera.aimM, up (0,1,0), the upright angle --fov (the record's
camera.fovDeg if not given), the picture --px. THE HEAD'S PLACE IN THE ROOM: the record's eyeballsInTheRoom.eyeball_L.hangsOnWorld (the
world matrix of the node the head's draws hang on); both HIS (Brandon's file in the head's frame; never in git) and the head file's
draws (each at its node's place) are set into the room by it.
DEPTH PICTURES: for each px the nearest depth along the camera's axis, in mm, laid THE SAME WAY for both files (so that a steep
surface gives both the same lean): each triangle as places (its corners and places every 0.25 mm or closer on each triangle with a
side over 0.25 mm; a px here is about 0.59 mm at the head), the nearest in each px kept. Of the head file: every triangle of every
draw. Of HIS: his triangles whose middle stands at y >= -175 mm in the head's frame (above the collar).
THE PARTS: each px takes the part of HIS nearest place in it, by the boxes of my own of head_against_brandons_file_by_part.py in the
head's frame (browHisLeft, browHisRight, lids, nose, lips, chin, hairline; ears: |x| >= 95, -75 <= y <= 25, -172 <= z <= -78; all
else of his: other).
Per part and for the whole: px his file covers; of them px the head file covers too; px where his stands NEARER the seat than the
head file by over 1 mm and by over 3 mm; px where his stands FARTHER by over 1 mm and by over 3 mm; px his file covers and the head
file does not (hisAlone; and those of them with no px of the head file within 1 px: hisAloneClear). For the whole also: px the head
file covers and his does not, above the row of the picture where his lowest place of y >= -150 mm stands (oursAlone, oursAloneClear).
A px counted here is a px of PLACE, not of colour: it says where the two forms stand apart as the seat sees them, not what a reader
sees in a lit picture. --map DIR: DIR/NAME.seat.png, the picture's box around the head, grey where both cover within 1 mm, blue where
his is nearer by 1 to 3 mm, red over 3 mm, green where his is farther by 1 to 3 mm, orange over 3 mm, black his alone, purple ours
alone; it carries no word. The tool prints the mm a px at the mouth's middle (0, -90, 25 in the head's frame) by these numbers, to be
held against the 0.5863 mm a px read from the stills. The tool has no bar and says nothing of how a head looks. No file is changed.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--head', action='append', required=True); ap.add_argument('--record', required=True); ap.add_argument('--fov', type=float)
ap.add_argument('--px', default='1600,900'); ap.add_argument('--says', default=''); ap.add_argument('--out'); ap.add_argument('--map'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0)
        if st and st != sz * n: return np.frombuffer(s.f, dtype='u1', count=st * A['count'], offset=o).reshape(A['count'], st)[:, :sz * n].copy().view(dt).reshape(A['count'], n).astype(np.float64)
        return np.frombuffer(s.f, dtype=dt, count=A['count'] * n, offset=o).reshape(A['count'], n).astype(np.float64)
R = json.load(open(a.record)); W, Hh = [int(v) for v in a.px.split(',')]; fov = a.fov or R['camera']['fovDeg']; f = (Hh / 2) / math.tan(math.radians(fov) / 2)
C = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; fw = (A_ - C) / np.linalg.norm(A_ - C); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); upv = np.cross(rt, fw)
M = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = M[:3, :3]; tm = M[:3, 3] * 1000
def proj(P):
    """P (n,3) mm in the head's frame -> u, v (px, float), depth mm along the camera's axis."""
    Wd = P @ Rm.T + tm - C; z = Wd @ fw; return W / 2 + f * (Wd @ rt) / z, Hh / 2 - f * (Wd @ upv) / z, z
def places(T):
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / 0.25), 1, 400).astype(int); out = [T.reshape(-1, 3)]
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; out.append(np.einsum('sc,tcx->tsx', w, T[k == kk]).reshape(-1, 3))
    return np.vstack(out)
his = Glb(a.his); H = np.vstack([his.acc(p['attributes']['POSITION']) for m in his.g['meshes'] for p in m['primitives']]) * 1000.0; HI = []; n0 = 0
for m in his.g['meshes']:
    for p in m['primitives']: HI.append(his.acc(p['indices']).astype(np.int64).reshape(-1, 3) + n0); n0 += his.g['accessors'][p['attributes']['POSITION']]['count']
HI = np.vstack(HI); HI = HI[H[HI][:, :, 1].mean(axis=1) >= -175.0]
PARTS = ['other', 'browHisLeft', 'browHisRight', 'lids', 'nose', 'lips', 'chin', 'hairline', 'ears']
def part_of(P, eyes):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x); o = np.zeros(len(P), np.int8)
    o[(ax >= 95) & (y >= -75) & (y <= 25) & (z >= -172) & (z <= -78)] = 8; o[(ax <= 100) & (y >= 70) & (y <= 130) & (z >= -60)] = 7; o[(ax <= 40) & (y >= -150) & (y <= -106) & (z >= -20)] = 6
    o[(ax <= 42) & (y >= -102) & (y <= -76) & (z >= 5)] = 5; o[(ax <= 26) & (y >= -62) & (y <= -12) & (z >= -20)] = 4; o[np.any([np.abs(x - e) <= 26 for e in eyes], axis=0) & (y >= -16) & (y <= 12) & (z >= -30)] = 3
    o[(x <= -12) & (x >= -70) & (y >= 12) & (y <= 34) & (z >= -30)] = 2; o[(x >= 12) & (x <= 70) & (y >= 12) & (y <= 34) & (z >= -30)] = 1; return o
def his_pictures(eyes):
    D = np.full(W * Hh, np.inf); Pt = np.zeros(W * Hh, np.int8); lowest = 0; n = 0
    for pas in (0, 1):
        for s in range(0, len(HI), 150000):
            S = places(H[HI[s:s + 150000]]); u, v, z = proj(S); iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); k = iv[ok] * W + iu[ok]
            if pas == 0:
                np.minimum.at(D, k, z[ok]); n += len(S); lo = S[:, 1] >= -150.0
                if (ok & lo).any(): lowest = max(lowest, int(iv[ok & lo].max()))
            else:
                near = z[ok] <= D[k] + 1e-9; Pt[k[near]] = part_of(S[ok][near], eyes)
    return D.reshape(Hh, W), Pt.reshape(Hh, W), lowest, n
def our_picture(G):
    Df = np.full(W * Hh, np.inf); eyes = []; nt = 0
    for nd in G.g['nodes']:
        if 'mesh' not in nd: continue
        off = np.array(nd.get('translation', [0, 0, 0])) * 1000.0
        if nd.get('name', '').startswith('eyeball'): eyes.append(float(off[0]))
        for q in G.g['meshes'][nd['mesh']]['primitives']:
            P = G.acc(q['attributes']['POSITION']) * 1000.0 + off; I = G.acc(q['indices']).astype(np.int64).reshape(-1, 3); nt += len(I)
            for s0 in range(0, len(I), 20000):
                S = places(P[I[s0:s0 + 20000]]); u, v, z = proj(S); iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); np.minimum.at(Df, iv[ok] * W + iu[ok], z[ok])
    return Df.reshape(Hh, W), eyes, nt
def grown(mask):
    g = mask.copy(); g[1:] |= mask[:-1]; g[:-1] |= mask[1:]; g[:, 1:] |= mask[:, :-1]; g[:, :-1] |= mask[:, 1:]; g[1:, 1:] |= mask[:-1, :-1]; g[:-1, :-1] |= mask[1:, 1:]; g[1:, :-1] |= mask[:-1, 1:]; g[:-1, 1:] |= mask[1:, :-1]; return g
res = []; HP = None
for h in a.head:
    name, path = h.split('=', 1); G = Glb(path); DO, eyes, nt = our_picture(G)
    if HP is None: HP = his_pictures(eyes)
    DH, PT, lowest, nPlaces = HP; ch = np.isfinite(DH); co = np.isfinite(DO); both = ch & co; dz = np.zeros((Hh, W)); dz[both] = DO[both] - DH[both]; hisAlone = ch & ~co; oursAlone = co & ~ch; oursAlone[lowest + 1:] = False
    def stat(sel):
        s = sel & ch; return dict(pxHisCovers=int(s.sum()), pxBothCover=int((s & both).sum()), hisNearerOver1mm=int((s & (dz > 1)).sum()), hisNearerOver3mm=int((s & (dz > 3)).sum()), hisFartherOver1mm=int((s & (dz < -1)).sum()), hisFartherOver3mm=int((s & (dz < -3)).sum()),
                                 hisAlone=int((s & hisAlone).sum()), hisAloneClear=int((s & hisAlone & ~grown(co)).sum()), greatestHisNearerMm=round(float(dz[s & both].max()), 2) if (s & both).any() else None)
    parts = {PARTS[i]: stat(PT == i) for i in range(1, len(PARTS))}; whole = stat(np.ones_like(ch)); whole.update(oursAlone=int(oursAlone.sum()), oursAloneClear=int((oursAlone & ~grown(ch)).sum()), aboveThePicturesRow=lowest)
    res.append(dict(name=name, file=dict(path=path, sha256=sha(path)), triangles=nt, parts=parts, whole=whole))
    print(name, '(px his covers; his nearer over 1 mm, over 3 mm; his farther over 1 mm, over 3 mm; his alone, clear):', '; '.join('%s %d; %d, %d; %d, %d; %d, %d' % (k, p['pxHisCovers'], p['hisNearerOver1mm'], p['hisNearerOver3mm'], p['hisFartherOver1mm'], p['hisFartherOver3mm'], p['hisAlone'], p['hisAloneClear']) for k, p in list(parts.items()) + [('whole', whole)]), '; ours alone, clear:', whole['oursAlone'], whole['oursAloneClear'])
    if a.map:
        from PIL import Image
        os.makedirs(a.map, exist_ok=True); im = np.full((Hh, W, 3), 255, np.uint8); im[both] = (205, 205, 205); im[both & (dz > 1)] = (40, 90, 255); im[both & (dz > 3)] = (230, 0, 0); im[both & (dz < -1)] = (0, 170, 60); im[both & (dz < -3)] = (255, 150, 0); im[hisAlone] = (0, 0, 0); im[oursAlone] = (160, 0, 200)
        ys, xs = np.where(ch); Image.fromarray(im[max(ys.min() - 10, 0):min(lowest + 30, Hh), max(xs.min() - 10, 0):min(xs.max() + 10, W)]).save(os.path.join(a.map, name + '.seat.png'))
mm = float(proj(np.array([[0.0, -90.0, 25.0]]))[2][0]) / f
print('his places laid', HP[3], '; focal length px', round(f, 1), '; mm a px at the mouth\'s middle (0, -90, 25)', round(mm, 4))
if a.out:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/brandons_file_against_a_head_from_the_seat_in_px.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his), trianglesLaid=int(len(HI)), placesLaid=int(HP[3])), camera=dict(placeM=R['camera']['placeM'], aimM=R['camera']['aimM'], uprightAngleDeg=fov, px=[W, Hh], focalLengthPx=round(f, 2), mmAPxAtTheMouthsMiddle=round(mm, 4)),
                   headsWorldFromTheRecord=dict(record=os.path.basename(a.record), recordSha256=sha(a.record), hangsOnWorld=R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld']),
                   rule='depth along the camera\'s axis in mm; nearer = his depth less than the head file\'s; a px takes the part of his nearest place in it', heads=res), open(a.out, 'w'), indent=1)

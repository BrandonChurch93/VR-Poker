#!/usr/bin/env python3
"""triangles_of_area_0_at_rest_from_the_seat_in_states.py (B5784 (4), B5792 (2), an UNKNOWN of that read; a read by files alone;
no mend; it writes NO head file): the head draw of a head file holds triangles of area under 0.000001 mm2 at rest
(film_triangles_of_area_0_by_files.py: 1,259 in the film, 673 in the rough, all in the lids' box, none at the front from the
seat at rest). This tool reads whether those same triangles come to the front from the seat when shapes are driven.

    python3 -B triangles_of_area_0_at_rest_from_the_seat_in_states.py --in HEAD.glb --record STILL.record.json [--record ...] [--says TEXT] [--out r.json]

STATES (the head draw's shapes by name; a state without its shapes in the file is said and left out): rest; eyeBlinkLeft at 1;
eyeBlinkRight at 1; both blinks at 1; both blinks at 0.5; cheekSquintLeft and cheekSquintRight at 1; browInnerUp at 1; the
laugh's peak (jawOpen 0.6, mouthSmileLeft/Right 1, cheekSquintLeft/Right 0.75, mouthLowerDownLeft/Right 1,
mouthUpperUpLeft/Right 0.25, browOuterUpLeft 0.34, browOuterUpRight 0.38, browInnerUp 0.36).
THE TRIANGLES READ: those of the head draw whose area at rest is under 0.000001 mm2 (the set is fixed at rest).
PER STATE: how many of them have an area of 0.01 mm2 or more, their summed area in mm2, the greatest area; how many stand turned
toward the seat of the first --record (normal toward the camera).
FROM THE SEAT (each --record: camera.placeM, camera.aimM, camera.fovDeg, eyeballsInTheRoom.eyeball_L.hangsOnWorld; pictures
1600 x 900; every triangle of every draw of the head file laid as places every 0.25 mm or closer, the nearest in each px kept, the
rule of brandons_file_against_a_head_from_the_seat_in_px.py): px in which the nearest place is of one of those triangles (AT THE
FRONT); px in which one of them stands within 0.25 mm behind the front; and how far behind the front the nearest of them stands
over the px they fall in (least, median, greatest mm). Per eye (his left x > 0).
The other draws are laid as they stand at rest (the eyeballs, the hair, the mouth's parts are not moved by these states here).
The tool has no bar and says nothing of how a head looks. No file is changed, none written but --out.
"""
import argparse, hashlib, json, math, os, struct, subprocess
import numpy as np
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__)); EPS = 1e-6
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1), 5120: ('i1', 1), 5122: ('i2', 2)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
LAUGH = dict(jawOpen=0.6, mouthSmileLeft=1, mouthSmileRight=1, cheekSquintLeft=0.75, cheekSquintRight=0.75, mouthLowerDownLeft=1, mouthLowerDownRight=1, mouthUpperUpLeft=0.25, mouthUpperUpRight=0.25, browOuterUpLeft=0.34, browOuterUpRight=0.38, browInnerUp=0.36)
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; c = A['count']; out = np.zeros((c, n))
        if 'bufferView' in A:
            bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0)
            if st and st != sz * n: out = np.frombuffer(s.f, dtype='u1', count=st * c, offset=o).reshape(c, st)[:, :sz * n].copy().view(dt).reshape(c, n).astype(np.float64)
            else: out = np.frombuffer(s.f, dtype=dt, count=c * n, offset=o).reshape(c, n).astype(np.float64)
        if 'sparse' in A:
            sp = A['sparse']; bi = s.g['bufferViews'][sp['indices']['bufferView']]; dti, _ = CT[sp['indices']['componentType']]; ix = np.frombuffer(s.f, dtype=dti, count=sp['count'], offset=s.b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
            bw = s.g['bufferViews'][sp['values']['bufferView']]; out = out.copy(); out[ix] = np.frombuffer(s.f, dtype=dt, count=sp['count'] * n, offset=s.b0 + bw.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(sp['count'], n)
        return out
def places(T, step, ids=False):
    """places every step mm or closer on each triangle; with ids: also each place's triangle and its weights on the three corners"""
    e = np.max([np.linalg.norm(T[:, i] - T[:, (i + 1) % 3], axis=1) for i in range(3)], axis=0); k = np.clip(np.ceil(e / step), 1, 400).astype(int); out = [T.reshape(-1, 3)]; tid = [np.repeat(np.arange(len(T)), 3)]; wts = [np.tile(np.eye(3), (len(T), 1))]
    for kk in np.unique(k):
        if kk == 1: continue
        ij = np.array([(i, j) for i in range(kk + 1) for j in range(kk + 1 - i)]) / kk; w = np.c_[ij, 1 - ij.sum(1)]; sel = np.where(k == kk)[0]; out.append(np.einsum('sc,tcx->tsx', w, T[sel]).reshape(-1, 3))
        if ids: tid.append(np.repeat(sel, len(w))); wts.append(np.tile(w, (len(sel), 1)))
    return (np.vstack(out), np.concatenate(tid), np.vstack(wts)) if ids else np.vstack(out)
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
G = Glb(a.inp); OTHER = []; head = None
for n in G.g['nodes']:
    if 'mesh' not in n: continue
    off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; m = G.g['meshes'][n['mesh']]
    for q in m['primitives']:
        pp_ = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3)
        if m['name'] == 'head': head = pp_; I = ii; Q = q; names = m.get('extras', {}).get('targetNames', [])
        else: OTHER.append(pp_[ii])
cnt = len(head); SH = {names[k] if k < len(names) else str(k): G.acc(t['POSITION']) * 1000.0 for k, t in enumerate(Q.get('targets', []))}
def area(P): return np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2
Z = area(head) < EPS; ZI = np.where(Z)[0]; NZ = np.where(~Z)[0]; cz = head[I[ZI]].mean(axis=1); left = cz[:, 0] > 0
WANT = {'rest': {}, 'eyeBlinkLeft at 1': dict(eyeBlinkLeft=1), 'eyeBlinkRight at 1': dict(eyeBlinkRight=1), 'both blinks at 1': dict(eyeBlinkLeft=1, eyeBlinkRight=1), 'both blinks at 0.5': dict(eyeBlinkLeft=0.5, eyeBlinkRight=0.5),
        'cheekSquintLeft and cheekSquintRight at 1': dict(cheekSquintLeft=1, cheekSquintRight=1), 'browInnerUp at 1': dict(browInnerUp=1), "the laugh's peak": LAUGH}
STATES = {}; leftOut = []
for k, wts in WANT.items():
    if all(s_ in SH for s_ in wts): STATES[k] = head + sum((SH[s_] * v for s_, v in wts.items()), np.zeros((cnt, 3)))
    else: leftOut.append(k)
W, Hh = 1600, 900; SEATS = []
for rec in a.record:
    R = json.load(open(rec)); fov = R['camera']['fovDeg']; f = (Hh / 2) / math.tan(math.radians(fov) / 2); Cm = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; fw = (A_ - Cm) / np.linalg.norm(A_ - Cm); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, fw)
    M = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = M[:3, :3]; tm = M[:3, 3] * 1000; SEATS.append(dict(name='%s at %s' % (os.path.basename(rec), fov), f=f, C=Cm, fw=fw, rt=rt, up=up, Rm=Rm, tm=tm, camHead=(Cm - tm) @ Rm))
def px(s, S):
    Wd = S @ s['Rm'].T + s['tm'] - s['C']; z = Wd @ s['fw']; u = W / 2 + s['f'] * (Wd @ s['rt']) / z; v = Hh / 2 - s['f'] * (Wd @ s['up']) / z; iu = np.floor(u).astype(np.int64); iv = np.floor(v).astype(np.int64); ok = (iu >= 0) & (iu < W) & (iv >= 0) & (iv < Hh) & (z > 0); return (iv * W + iu)[ok], z[ok], ok
def depth(s, Ts):
    D = np.full(W * Hh, np.inf)
    for T_ in Ts:
        for c0 in range(0, len(T_), 1500):
            k, z, ok = px(s, places(T_[c0:c0 + 1500], 0.25)); np.minimum.at(D, k, z)
    return D
res = {}
for nm, P in STATES.items():
    ar = area(P)[ZI]; n_ = np.cross(P[I[ZI, 1]] - P[I[ZI, 0]], P[I[ZI, 2]] - P[I[ZI, 0]]); toward = ((n_ * (SEATS[0]['camHead'] - P[I[ZI]].mean(axis=1))).sum(axis=1) > 0) & (ar >= 0.01)
    out = dict(ofThemWithAnAreaOf0p01mm2OrMore=int((ar >= 0.01).sum()), theirSummedAreaMm2=round(float(ar.sum()), 2), greatestAreaMm2=round(float(ar.max()), 3), ofThoseTurnedTowardTheFirstSeat=int(toward.sum()), seats={})
    for s in SEATS:
        DO = depth(s, OTHER + [P[I[NZ]]]); DZ = np.full(W * Hh, np.inf); eye = np.zeros(W * Hh, np.int8); TZ = P[I[ZI]]
        for pas in (0, 1):
            for c0 in range(0, len(TZ), 1500):
                S, tid, _ = places(TZ[c0:c0 + 1500], 0.25, True); k, z, ok = px(s, S)
                if pas == 0: np.minimum.at(DZ, k, z)
                else:
                    near = z <= DZ[k] + 1e-9; eye[k[near]] = np.where(left[c0 + tid[ok][near]], 1, 2)
        has = np.isfinite(DZ); gap = DZ[has] - np.minimum(DO[has], DZ[has]); e_ = eye[has]; per = {}
        for en, ei in (('eyeHisLeft', 1), ('eyeHisRight', 2)):
            g = gap[e_ == ei]; per[en] = dict(pxTheyFallIn=int(len(g)), pxAtTheFront=int((g <= 0).sum()), pxWithin0p25mmBehindTheFront=int(((g > 0) & (g <= 0.25)).sum()), behindTheFrontMm=dict(least=round(float(g.min()), 2), median=round(float(np.median(g)), 2), greatest=round(float(g.max()), 2)) if len(g) else None)
        out['seats'][s['name']] = per
    res[nm] = out; print(nm, '; area 0.01 or more', out['ofThemWithAnAreaOf0p01mm2OrMore'], '; summed', out['theirSummedAreaMm2'], '; toward', out['ofThoseTurnedTowardTheFirstSeat'], '; px at the front (26.3 L, R / next record L, R):', [(v['eyeHisLeft']['pxAtTheFront'], v['eyeHisRight']['pxAtTheFront']) for v in out['seats'].values()], '; fall in', [(v['eyeHisLeft']['pxTheyFallIn'], v['eyeHisRight']['pxTheyFallIn']) for v in out['seats'].values()])
print('triangles of area 0 at rest', int(Z.sum()), 'of', len(I), '; his left eye', int(left.sum()), '; his right', int((~left).sum()), '; states left out', leftOut)
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/triangles_of_area_0_at_rest_from_the_seat_in_states.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r_), sha256=sha(r_)) for r_ in a.record], headDrawTriangles=int(len(I)), ofArea0AtRest=int(Z.sum()), atHisLeftEye=int(left.sum()), atHisRightEye=int((~left).sum()), statesLeftOut=leftOut, states=res), open(a.out, 'w'), indent=1)

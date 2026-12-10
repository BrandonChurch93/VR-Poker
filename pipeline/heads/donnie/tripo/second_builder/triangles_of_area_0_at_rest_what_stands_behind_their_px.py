#!/usr/bin/env python3
"""triangles_of_area_0_at_rest_what_stands_behind_their_px.py (B5784 (4), B5792 (2); a read by files alone; no mend; it writes NO
head file): in some states of the rough head, triangles of the head draw whose area at rest is under 0.000001 mm2 make px at the
front from the seat (triangles_of_area_0_at_rest_from_the_seat_at_named_states.py; that reader is not changed). This tool reads,
for those px, which of those triangles make them, where they lie, which way they face, and what stands next behind them.

    python3 -B triangles_of_area_0_at_rest_what_stands_behind_their_px.py --in HEAD.glb --record STILL.record.json [--record ...] --state NAME=W[,NAME=W...] [--state ...] [--says TEXT] [--out r.json]

STATES: each --state: the named shapes of the head draw at the given weights, together.
FROM THE SEAT (each --record; pictures 1600 x 900; EVERY triangle of every draw laid as places every 0.25 mm or closer, the
nearest in each px kept, the rule of brandons_file_against_a_head_from_the_seat_in_px.py), per eye (his left x > 0), for the px
in which the nearest place is of one of those triangles (AT THE FRONT):
  how many px; how many different triangles make them, each with its number in the head draw, its px, its area at the state in
  mm2, the place of its middle at the state in the head's frame in mm, whether its normal is toward the camera, and whether the
  mean of its points' normals (the file's NORMAL, at rest) is toward the camera;
  WHAT STANDS NEXT BEHIND in the same px: the draw whose nearest place is next (the head draw's other triangles are named
  "head"), px by draw, px with nothing behind, and how far behind in mm (least, median, greatest).
The other draws are laid as they stand at rest (the eyeballs are not turned). The tool has no bar and says nothing of how a head
looks. No file is changed, none written but --out.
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
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--record', action='append', required=True); ap.add_argument('--state', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
G = Glb(a.inp); OTHER = []; ONAME = []; head = None
for n in G.g['nodes']:
    if 'mesh' not in n: continue
    off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; m = G.g['meshes'][n['mesh']]
    for q in m['primitives']:
        pp_ = G.acc(q['attributes']['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3)
        if m['name'] == 'head': head = pp_; I = ii; Q = q; NRM = G.acc(q['attributes']['NORMAL']); names = m.get('extras', {}).get('targetNames', [])
        else: OTHER.append(pp_[ii]); ONAME.append(m['name'])
cnt = len(head); SH = {names[k] if k < len(names) else str(k): G.acc(t['POSITION']) * 1000.0 for k, t in enumerate(Q.get('targets', []))}
def area(P): return np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2
Z = area(head) < EPS; ZI = np.where(Z)[0]; NZ = np.where(~Z)[0]; cz = head[I[ZI]].mean(axis=1); left = cz[:, 0] > 0
WANT = {}
for st_ in a.state: WANT[' and '.join('%s at %s' % tuple(x.split('=')) for x in st_.split(','))] = {x.split('=')[0]: float(x.split('=')[1]) for x in st_.split(',')}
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
res = {}; pnZ = NRM[I[ZI]].mean(axis=1)
for nm, P in STATES.items():
    out = {}; TZ = P[I[ZI]]; arZ = area(P)[ZI]; nZ = np.cross(TZ[:, 1] - TZ[:, 0], TZ[:, 2] - TZ[:, 0]); mid = TZ.mean(axis=1)
    for s in SEATS:
        DD = [depth(s, [T_]) for T_ in OTHER + [P[I[NZ]]]]; DN = ONAME + ['head']; DO = np.min(DD, axis=0); who = np.argmin(DD, axis=0)
        DZ = np.full(W * Hh, np.inf); own = np.full(W * Hh, -1, np.int64)
        for pas in (0, 1):
            for c0 in range(0, len(TZ), 1500):
                S, tid, _ = places(TZ[c0:c0 + 1500], 0.25, True); k, z, ok = px(s, S)
                if pas == 0: np.minimum.at(DZ, k, z)
                else:
                    near = z <= DZ[k] + 1e-9; own[k[near]] = c0 + tid[ok][near]
        fr = np.where(np.isfinite(DZ) & (DZ <= DO))[0]; per = {}; toCam = s['camHead'] - mid
        for en, isl in (('eyeHisLeft', True), ('eyeHisRight', False)):
            q = fr[left[own[fr]] == isl]; tr, n_ = np.unique(own[q], return_counts=True); beh = DO[q] - DZ[q]; fin = np.isfinite(beh)
            per[en] = dict(pxAtTheFront=int(len(q)), trianglesThatMakeThem=[dict(numberInTheHeadDraw=int(ZI[t_]), px=int(c_), areaAtTheStateMm2=round(float(arZ[t_]), 3), middleMm=[round(float(v), 1) for v in mid[t_]], normalTowardTheCamera=bool((nZ[t_] * toCam[t_]).sum() > 0), pointsNormalsTowardTheCamera=bool((pnZ[t_] * toCam[t_]).sum() > 0)) for t_, c_ in zip(tr, n_)],
                           nextBehindPxByDraw={DN[d_]: int((who[q][fin] == d_).sum()) for d_ in np.unique(who[q][fin])}, pxWithNothingBehind=int((~fin).sum()), nextBehindMm=dict(least=round(float(beh[fin].min()), 2), median=round(float(np.median(beh[fin])), 2), greatest=round(float(beh[fin].max()), 2)) if fin.any() else None)
        out[s['name']] = per
    res[nm] = out
    for sn, per in out.items():
        for en, v in per.items():
            if v['pxAtTheFront']: print(nm, '|', sn.split(' at ')[-1], en, '| px', v['pxAtTheFront'], '| triangles', len(v['trianglesThatMakeThem']), '| normal toward', sum(x['normalTowardTheCamera'] for x in v['trianglesThatMakeThem']), '| points normals toward', sum(x['pointsNormalsTowardTheCamera'] for x in v['trianglesThatMakeThem']), '| behind', v['nextBehindPxByDraw'], 'nothing', v['pxWithNothingBehind'], v['nextBehindMm'], '| middle of the first', v['trianglesThatMakeThem'][0]['middleMm'])
print('triangles of area 0 at rest', int(Z.sum()), 'of', len(I), '; states read', len(STATES), '; left out', leftOut)
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/triangles_of_area_0_at_rest_what_stands_behind_their_px.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   **{'in': dict(path=a.inp, sha256=sha(a.inp))}, records=[dict(file=os.path.basename(r_), sha256=sha(r_)) for r_ in a.record], headDrawTriangles=int(len(I)), ofArea0AtRest=int(Z.sum()), atHisLeftEye=int(left.sum()), atHisRightEye=int((~left).sum()), statesLeftOut=leftOut, states=res), open(a.out, 'w'), indent=1)

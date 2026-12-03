"""Sal's actions: poses from text (actions.json), played pose to pose, measured, and written into the glTF file.

build_body.py calls this when it is given --actions=<actions.json>:
  run(G)                 solve every step of every performance, measure each step (table, layers, reach)
  pose_home(G)           put the puppet in the home pose (for the seated stills)
  stills(G, shot, dir)   one small picture of each held pose, from the player's eye
  after_export(G, glb)   write the performances into the exported file as glTF animations, then read them back

How a step is made. A pose is a short list of numbers (lean, side, twist, shoulders, and for each hand: where, which way
the fingers point, which way the palm looks, where the elbow goes, how the fingers curl). Between two poses the numbers
are mixed, then the bones are solved from them, so a hand moves on a straight line and never dips under the table.
A beat is: a few quick steps on the way, one step a little past the pose, the pose, then the pose held.
Blender holds no keys: this file writes the keys itself, one per step that changes, every one on the step grid, every
one STEP (no in-betweens made by the player). The neck and the head get no key at all.
"""
import hashlib
import json
import math
import os
import struct
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

FINGERS = ['index', 'middle', 'ring', 'little', 'thumb']
NV = 7 + 2 * 27 + 3 + 1  # then one more, the slump of the trunk in degrees (pose key `slump`); before it the last three: the hips' move forward (m), up (m) and the tip of the pelvis forward (degrees)
HIPS = slice(61, 65)      # the hips' three numbers and the slump, handed to _spine together
HIPS_ONLY = slice(61, 64)
S = {}      # the state shared by the calls


# ---------------------------------------------------------------- poses as numbers
def _unit(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else v


def _places(G):
    B, src = G['B'], G['B']['sources']
    top = G['TABLE_Z'] + src['railRiseM']
    seat_z = src['seatPlaceRoom'][1]
    out = {}
    for k, (x, z) in src['places'].items():
        out['@' + k.split('.')[0]] = np.array([x, -(z - seat_z), top])
    out['@betline'] = np.array([0.0, -(0.0 - seat_z) + src['lineRadiusM'], top])
    # the head's half width as it is drawn (the unit of a pose's `offHead`): measured on the head builder's file
    hd_ = [o for o in G['HEAD_OBJS'] if o.name.split('.')[0] == 'head']
    S['headHalf'] = float(max(abs((hd_[0].matrix_world @ v.co - G['HEAD_ROOTS'][0].matrix_world.translation)[0]) for v in hd_[0].data.vertices)) if hd_ else 0.1097
    # the cigar: measured on the head builder's file at build time
    eye = np.array(G['EYE'])
    cig = [o for o in G['HEAD_OBJS'] if o.name.split('.')[0] == 'cigar']
    if cig:
        o = cig[0]
        root = G['HEAD_ROOTS'][0].matrix_world.translation
        co = np.array([o.matrix_world @ v.co - root for v in o.data.vertices])
        out['@cigar'] = eye + (co.min(0) + co.max(0)) / 2
        out['@mouth'] = eye + np.array([0.0, co[:, 1].max(), (co[:, 2].min() + co[:, 2].max()) / 2])
        out['@cigarEnd'] = eye + np.array(o.matrix_world.translation - root)      # the cigar's own node: its mouth end
        S['cigarFrom'] = 'MEASURED on the head file at build time'
    else:
        out['@cigar'] = eye + np.array([0.03, -0.12, -0.085])
        out['@mouth'] = eye + np.array([0.0, -0.09, -0.085])
        out['@cigarEnd'] = out['@mouth']
        S['cigarFrom'] = 'STATED guess (the head file has no cigar)'
    return out, top


def _curls(grip):
    g = S['A']['grips'][grip]
    return np.array([g.get(f, g['all']) for f in FINGERS], float).reshape(-1)


def _hand_spec(name, side, seen):
    """The full text of one hand of a pose, after its bases are laid under it."""
    P = S['A']['poses'][name]
    base = _hand_spec(P['base'], side, seen) if 'base' in P else {}
    own = P.get(side)
    if own == 'mirror':
        other = _hand_spec(name, 'L' if side == 'R' else 'R', seen)
        out = {}
        for k, v in other.items():
            out[k] = [-v[0], v[1], v[2]] if isinstance(v, list) else v
        return out
    out = dict(base)
    if own:
        if 'at' in own:
            out.pop('hold', None)
            out.pop('off', None)
            out.pop('offHead', None)
        if 'hold' in own:
            out.pop('at', None)
            if 'off' not in own:
                out.pop('off', None)
            if 'offHead' not in own:
                out.pop('offHead', None)
        if 'off' in own:
            out.pop('offHead', None)        # a pose that writes its own offset in metres does not keep its base's
        if 'offHead' in own:
            out.pop('off', None)
        out.update(own)
    return out


def _spine_spec(name):
    P = S['A']['poses'][name]
    out = _spine_spec(P['base']) if 'base' in P else {'lean': 0, 'side': 0, 'twist': 0, 'shrug': [0, 0], 'fwd': [0, 0], 'hips': [0, 0, 0], 'slump': 0}
    for k in out:
        if k in P:
            out[k] = P[k]
    return out


def pose_vec(name):
    if name in S['vec']:
        return S['vec'][name]
    v = np.zeros(NV)
    sp = _spine_spec(name)
    v[0:7] = [sp['lean'], sp['side'], sp['twist'], sp['shrug'][0], sp['shrug'][1], sp['fwd'][0], sp['fwd'][1]]
    v[HIPS] = list(sp['hips']) + [sp['slump']]
    hd, hp = S['A']['rules']['holdPointM']
    for k, side in enumerate('LR'):
        h = _hand_spec(name, side, set())
        d = _unit(h['dir'])
        pn = np.asarray(h['palm'], float)
        pn = _unit(pn - np.dot(pn, d) * d)
        if 'hold' in h:
            t = h['hold']
            t = S['places'][t].copy() if isinstance(t, str) else np.asarray(t, float)
            if isinstance(h['hold'], str) and h['hold'] in ON_THE_HEAD:
                t = _on_head(t, sp['lean'], sp['side'], sp['twist'], list(sp['hips']) + [sp['slump']])
            if isinstance(h['hold'], str) and side == 'R' and S['A']['poses'][name].get('R') == 'mirror':
                t[0] = -t[0] if h['hold'] in ('@pot', '@betline') else t[0]
            t = t + np.asarray(h.get('off', [0, 0, 0]), float)
            if 'offHead' in h:
                # a place beside or over his head, in the head's own number: one unit is the head's half width as it
                # is drawn (MEASURED on the head file at build time, with headMount.scale), so the place follows its size
                t = t + np.asarray(h['offHead'], float) * S['headHalf']
            at = t - d * hd - pn * hp
        else:
            at = np.asarray(h['at'], float)
        o = 7 + 27 * k
        v[o:o + 3], v[o + 3:o + 6], v[o + 6:o + 9], v[o + 9:o + 12] = at, d, pn, _unit(h['elbow'])
        v[o + 12:o + 27] = _curls(h['grip'])
    ap = float(S['A']['poses'][name].get('apart', 0.0))      # each wrist this far outward from the place the pose names (so that no hand stands in the other)
    v[7] += ap
    v[34] -= ap
    v[36] += float(S['A']['poses'][name].get('lift', 0.0))  # the right wrist this far up (the hand that works over the hand that holds)
    S['vec'][name] = v
    return v


# ---------------------------------------------------------------- bones from the numbers
def _setup(G):
    arm = G['ARMO']
    S['rest'] = {b.name: b.matrix_local.copy() for b in arm.data.bones}
    S['parent'] = {b.name: (b.parent.name if b.parent else None) for b in arm.data.bones}
    S['loc'] = {n: (S['rest'][p].inverted() @ m if p else m.copy()) for n, m in S['rest'].items() for p in [S['parent'][n]]}
    S['len'] = {}
    for sd in ('_L', '_R'):
        S['len'][sd] = (arm.data.bones['upper_arm' + sd].length, arm.data.bones['forearm' + sd].length)
    S['blen'] = {b.name: b.length for b in arm.data.bones}
    S['posed'] = ['spine_1', 'spine_2', 'chest']
    for sd in ('_L', '_R'):
        S['posed'] += ['shoulder' + sd, 'upper_arm' + sd, 'forearm' + sd, 'hand' + sd]
        S['posed'] += [f'{f}_{i}{sd}' for f in FINGERS for i in (1, 2, 3)]
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'


def _swing(M0, ydir):
    R0 = M0.to_3x3().normalized()
    q = R0.col[1].normalized().rotation_difference(Vector(ydir).normalized())
    Rn = q.to_matrix() @ R0
    return Rn


def _with_rot(M0, R):
    M = R.to_4x4()
    M.translation = M0.translation
    return M


def _spine(lean, side, twist, hips=None):
    """The turn and the place of the three joints of the spine for one lean, side lean and twist (radians).
    hips: the hips' move, [forward m, up m, tip of the pelvis forward in degrees]. It is for a picture of a pose only
    (the reach stills for Brandon's choice): no performance may carry it, and nothing of it is written into the file."""
    R = S['A']['rules']
    Q, M = {}, {}
    rest, loc = S['rest'], S['loc']
    M['root'] = rest['root'].copy()
    M['hips'] = rest['hips'].copy()
    slump = math.radians(float(hips[3])) if hips is not None and len(hips) > 3 else 0.0
    if hips is not None and any(abs(float(x)) > 1e-9 for x in hips[:3]):
        f, u, tip = (float(x) for x in hips[:3])
        q = Quaternion((1, 0, 0), math.radians(tip))
        M['hips'] = Matrix.Translation(Vector((0.0, -f, u))) @ rest['hips'] @ q.to_matrix().to_4x4()
        Q['hips'] = q
        Q['@hipsAt'] = rest['hips'].to_3x3().inverted() @ Vector((0.0, -f, u))      # the move in the bone's own frame
        _legs(Q, M)
    prev = 'hips'
    # the rail holds his belly: when he leans forward the two lower joints of the spine turn no further than the rail
    # lets them (rules.railHoldsBellyDeg), and the chest takes the rest. Leaning back is shared out as before.
    leans = {n: lean * R['spineShares'][n] for n in ('spine_1', 'spine_2', 'chest')}
    if lean > 0:
        for n in ('spine_1', 'spine_2'):
            most = math.radians(R['railHoldsBellyDeg'][n])
            if leans[n] > most:
                leans['chest'] += leans[n] - most
                leans[n] = most
    # the slump (pose key `slump`, degrees): the low back rounds BACK and the chest folds FORWARD over it, so the
    # head comes down with little move forward (rules.slumpShares: what each joint turns for one degree of slump)
    if slump:
        for n in ('spine_1', 'spine_2', 'chest'):
            leans[n] += slump * R['slumpShares'][n]
    for n in ('spine_1', 'spine_2', 'chest'):
        s = R['spineShares'][n]
        q = (Quaternion((0, 1, 0), twist * s) @ Quaternion((0, 0, 1), -side * s) @ Quaternion((1, 0, 0), leans[n]))
        Q[n] = q
        M[n] = M[prev] @ loc[n] @ q.to_matrix().to_4x4()
        prev = n
    return Q, M


def _legs(Q, M):
    """With the hips moved, each leg is solved again, one of two ways.
    'floor': from the hip joint to a place of the ankle on the floor (the ankle at its standing height, legs.ankleZ,
    a little in front of the hip joint), the knee to the front, the foot flat as at rest.
    'kneel': when the hip is too high for the leg to reach the floor, the knee is put on the seat's top (a thigh's
    half thickness over it), behind the hip joint, and the shin lies back along the seat.
    'on-the-seat': when the hip is too high to kneel, the ankles stand over the seat's top under the hip joints.
    The record says which, and how far the foot is off the floor or the knee off the seat."""
    rest, loc, G = S['rest'], S['loc'], S['G']
    az = G['B']['legs']['ankleZ']
    sols, feet_off = {}, 0.0
    for sd in ('_L', '_R'):
        T0 = M['hips'] @ loc['thigh' + sd]
        Hp = np.array(T0.translation)
        l1, l2 = S['blen']['thigh' + sd], S['blen']['shin' + sd]
        far = (l1 + l2) * 0.998
        dz = Hp[2] - az
        most = math.sqrt(max(far * far - dz * dz, 0.0))
        ax = float(rest['foot' + sd].translation.x)
        dx = ax - Hp[0]
        fwd = math.sqrt(max((most * 0.9) ** 2 - dx * dx, 0.0))
        A = np.array([ax, Hp[1] - min(0.12, fwd), az])
        feet_off = max(feet_off, float(np.linalg.norm(A - Hp)) - far)
        sols[sd] = (T0, Hp, l1, l2, far, A)
    kneel = feet_off > 0.004
    how = 'kneel' if kneel else 'floor'
    knee_off, knee_y = 0.0, []
    for sd in ('_L', '_R'):
        T0, Hp, l1, l2, far, A = sols[sd]
        kz = G['SEAT_Z'] + G['B']['trousers']['thighR']
        kx = float(rest['shin' + sd].translation.x)
        if kneel and math.hypot(Hp[2] - kz, kx - Hp[0]) > l1 + 1e-6:
            # too high to kneel: he stands on the seat, the ankles over the seat's top under the hip joints
            how = 'on-the-seat'
            A = np.array([float(rest['foot' + sd].translation.x), Hp[1] + 0.03, G['SEAT_Z'] + az])
            knee_y.append(float(A[1]))
            dist = float(np.linalg.norm(A - Hp))
            if dist > far:
                knee_off = max(knee_off, dist - far)
        if kneel and how == 'kneel':
            dzk, dxk = Hp[2] - kz, kx - Hp[0]
            back = math.sqrt(max(l1 * l1 - dzk * dzk - dxk * dxk, 0.0))
            K = np.array([kx, Hp[1] + back, kz])
            A = K + np.array([0.0, l2, 0.0])
            knee_y.append(float(K[1]))
        else:
            to = A - Hp
            dist = float(np.linalg.norm(to))
            if dist > far:
                A = Hp + to / dist * far
                dist = far
            a = (A - Hp) / dist
            x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
            hgt = math.sqrt(max(l1 * l1 - x * x, 0.0))
            h = np.array([0.0, -1.0, 0.25])
            h = _unit(h - np.dot(h, a) * a)
            K = Hp + a * x + h * hgt
        Rt = _swing(T0, K - Hp)
        Mt = _with_rot(T0, Rt)
        Q['thigh' + sd] = (T0.to_3x3().normalized().inverted() @ Rt).to_quaternion()
        S0 = Mt @ loc['shin' + sd]
        Rs = _swing(S0, A - K)
        Ms = _with_rot(S0, Rs)
        Q['shin' + sd] = (S0.to_3x3().normalized().inverted() @ Rs).to_quaternion()
        F0 = Ms @ loc['foot' + sd]
        Q['foot' + sd] = (F0.to_3x3().normalized().inverted() @ rest['foot' + sd].to_3x3().normalized()).to_quaternion()
    Q['@legs'] = {'how': how, 'feetOffFloorM': 0.0 if kneel else max(feet_off, 0.0), 'kneeOffSeatM': knee_off,
                  'kneeY': min(knee_y) if knee_y else None}


# the places that are on his head: a hand sent to one of them goes to where the head is in that pose, not to where it
# is at no lean (the neck and the head carry no turn of their own, so they ride the chest)
ON_THE_HEAD = ('@cigar', '@cigarEnd', '@mouth')


def _on_head(place, lean, side, twist, hips=None):
    _, M = _spine(math.radians(lean), math.radians(side), math.radians(twist), hips)
    return np.array(M['chest'] @ S['rest']['chest'].inverted() @ Vector(place))


def solve(v):
    """The numbers of one step -> the turn of every posed bone (in its own rest frame), and what was clamped."""
    R = S['A']['rules']
    rest, loc = S['rest'], S['loc']
    Q, M = _spine(*(math.radians(x) for x in v[0:3]), v[HIPS])
    info = {'short': [0.0, 0.0], 'wrist': [None, None], 'moved': [0.0, 0.0], 'bend': [0.0, 0.0], 'turn': [0.0, 0.0], 'legs': Q.pop('@legs', {'how': 'as built', 'feetOffFloorM': 0.0, 'kneeOffSeatM': 0.0, 'kneeY': None})}
    for k, sd in enumerate(('_L', '_R')):
        sg = 1 if k == 0 else -1
        o = 7 + 27 * k
        shrug, fwd = math.radians(v[3 + k]), math.radians(v[5 + k])
        q = Quaternion((0, 0, 1), -sg * fwd) @ Quaternion((1, 0, 0), shrug)
        Q['shoulder' + sd] = q
        M['shoulder' + sd] = M['chest'] @ loc['shoulder' + sd] @ q.to_matrix().to_4x4()
        U0 = M['shoulder' + sd] @ loc['upper_arm' + sd]
        Sp = np.array(U0.translation)
        W = np.array(v[o:o + 3])
        d = _unit(v[o + 3:o + 6])
        pn = np.array(v[o + 6:o + 9])
        pn = _unit(pn - np.dot(pn, d) * d)
        cur = v[o + 12:o + 27]
        yv, zv = Vector(d), Vector(pn)
        Rh = Matrix((yv.cross(zv), yv, zv)).transposed()
        # the table under the hand: the wrist stays a set height over it, and no finger joint goes into it
        Mh = Rh.to_4x4()
        Mh.translation = Vector(W)
        lift = _surface(W) + R['wristAboveTableM'] - W[2]
        for fi, f in enumerate(FINGERS):
            Mj = Mh
            for j in range(3):
                n = f'{f}_{j + 1}{sd}'
                Mj = Mj @ loc[n] @ Quaternion((1, 0, 0), math.radians(cur[fi * 3 + j])).to_matrix().to_4x4()
                tip = Mj @ Vector((0, S['blen'][n], 0))
                lift = max(lift, _surface(tip) + R['fingerAboveTableM'] - tip.z)
        if lift > 0:
            W[2] += lift
        l1, l2 = S['len'][sd]
        far = (l1 + l2) * 0.995
        h_pole = np.array(v[o + 9:o + 12], dtype=float)
        for _try in range(8):
            to = W - Sp
            dist = np.linalg.norm(to)
            info['short'][k] = 0.0
            if dist > far:
                info['short'][k] = float(dist - far)
                W = Sp + to / dist * far
                dist = far
            a = (W - Sp) / dist
            x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
            hgt = math.sqrt(max(l1 * l1 - x * x, 0.0))
            h = _unit(h_pole - np.dot(h_pole, a) * a)
            E = Sp + a * x + h * hgt
            # the sleeve on the forearm (up to the elbow): no point of it under the table's top
            f = (W - E) / np.linalg.norm(W - E)
            u1 = _unit(np.cross(f, [0.0, 0.0, 1.0]) if abs(f[2]) < 0.99 else [1.0, 0.0, 0.0])
            u2 = np.cross(f, u1)
            need = 0.0
            need_elbow = 0.0
            for back, rad in S['sleeveRings']:
                c = W - f * back
                for ia in range(12):
                    ang = 2 * math.pi * ia / 12
                    q = c + (u1 * math.cos(ang) + u2 * math.sin(ang)) * rad
                    if back >= 0.15:
                        # near the elbow, only lift when the ring actually enters the table radius (not the +20mm outer margin)
                        rq = math.hypot(q[0], q[1] - S['tableY'])
                        if rq < S['tableR']:
                            surf = S['felt'] if rq < S['feltR'] else S['top']
                            need_elbow = max(need_elbow, surf + R['sleeveAboveTableM'] - q[2])
                    else:
                        need = max(need, _surface(q) + R['sleeveAboveTableM'] - q[2])
            if need <= 1e-5 and need_elbow <= 1e-5:
                break
            if need > 1e-5:
                W = W + np.array([0.0, 0.0, need])
            if need_elbow > 1e-5:
                h_pole = h_pole + np.array([0.0, 0.0, need_elbow * 2.0])
                W = W + np.array([0.0, 0.0, need_elbow * 0.5])
        # the sleeves stay out of the trunk: the elbow swings round the line from shoulder to wrist to where the
        # sleeve lies least deep in the trunk, and if that is not enough the wrist moves out of the trunk by what is left
        if S.get('solid') and R.get('sleeveOutOfTrunk', {}).get('on'):
            ru = R['sleeveOutOfTrunk']
            smats = {n: np.array(M[n] @ rest[n].inverted()) for n, _ in S['solid']['cuts']}
            W_asked = W.copy()
            for _try in range(ru['tries']):
                to = W - Sp
                dist = np.linalg.norm(to)
                if dist > far:
                    info['short'][k] = max(info['short'][k], float(dist - far))
                    W = Sp + to / dist * far
                    dist = far
                a = (W - Sp) / dist
                x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
                hgt = math.sqrt(max(l1 * l1 - x * x, 0.0))
                h0 = h_pole.copy()
                h0 = _unit(h0 - np.dot(h0, a) * a)
                hb = np.cross(a, h0)
                best = None
                for step in range(0, ru['swingStepsEachWay'] * 2 + 1):
                    n_ = (step + 1) // 2 * (1 if step % 2 else -1)
                    ang = math.radians(n_ * ru['swingStepDeg'])
                    hh = h0 * math.cos(ang) + hb * math.sin(ang)
                    Et = Sp + a * x + hh * hgt
                    pts, allow, isfore = _arm_rings(Sp, Et, W)
                    dep = _solid_depth(None, pts, smats)[0] - allow
                    wf, wu = max(float(dep[isfore].max()), 0.0), max(float(dep[~isfore].max()), 0.0)
                    # also keep the swung arm clear of the table (true table radius)
                    wt = 0.0
                    for pq in pts:
                        rq = math.hypot(pq[0], pq[1] - S['tableY'])
                        if rq < S['tableR']:
                            surf = S['felt'] if rq < S['feltR'] else S['top']
                            dt = surf + R['sleeveAboveTableM'] - pq[2]
                            if dt > wt:
                                wt = dt
                    score = wf * 10 + wu + wt * 20       # table and lower sleeve first, then upper sleeve
                    if best is None or score < best[0] - 1e-6:
                        best = (score, Et, pts, np.where(isfore, dep, -1.0), wf)
                    if score <= 0:
                        break
                score, E, pts, dep, worst = best
                if worst <= 0:
                    break
                # still in: the wrist moves away from the trunk's middle line by what is left (and a little more)
                i = int(np.argmax(dep))
                mid = np.array(M['chest'].translation)
                out = pts[i] - mid
                out[2] = 0.0
                W = W + _unit(out) * (worst + 0.003)
            if info['short'][k] < 1e-6:
                info['short'][k] = 0.0
            info['moved'][k] = float(np.linalg.norm(W - W_asked))
        Ru = _swing(U0, E - Sp)
        Mu = _with_rot(U0, Ru)
        Q['upper_arm' + sd] = (U0.to_3x3().normalized().inverted() @ Ru).to_quaternion()
        F0 = Mu @ loc['forearm' + sd]
        Rf = _swing(F0, W - E)
        # the hand's own turn (Rh, above): fingers along d, palm along pn
        rel = (Rf.inverted() @ Rh).to_quaternion()
        tw = 2 * math.atan2(rel.y, rel.w)
        tw = (tw + math.pi) % (2 * math.pi) - math.pi
        info['turn'][k] = math.degrees(tw)
        info['bend'][k] = math.degrees(math.acos(max(-1.0, min(1.0, float(np.dot(_unit(W - E), d))))))
        Rf = Rf @ Quaternion((0, 1, 0), tw * R['forearmTwistShare']).to_matrix()
        Mf = _with_rot(F0, Rf)
        Q['forearm' + sd] = (F0.to_3x3().normalized().inverted() @ Rf).to_quaternion()
        H0 = Mf @ loc['hand' + sd]
        Q['hand' + sd] = (H0.to_3x3().normalized().inverted() @ Rh).to_quaternion()
        info['wrist'][k] = [float(c) for c in H0.translation]
        for fi, f in enumerate(FINGERS):
            for j in range(3):
                Q[f'{f}_{j + 1}{sd}'] = Quaternion((1, 0, 0), math.radians(cur[fi * 3 + j]))
    return Q, info


def _arm_rings(Sp, E, W):
    """Rings of points round the sleeve from the middle of the upper arm to the hem, with how deep each may lie in
    the trunk (the upper sleeve is set into the trunk at rest: its rings may lie as deep as they do at rest)."""
    pts, allow, fore = [], [], []
    for (p0, p1, rings) in ((Sp, E, S['armRings']['upper']), (E, W, S['armRings']['fore'])):
        f = _unit(p1 - p0)
        u1 = _unit(np.cross(f, [0.0, 0.0, 1.0]) if abs(f[2]) < 0.99 else [1.0, 0.0, 0.0])
        u2 = np.cross(f, u1)
        L = np.linalg.norm(p1 - p0)
        for t, rad, al in rings:
            c = p0 + f * (L * t)
            for ia in range(12):
                ang = 2 * math.pi * ia / 12
                pts.append(c + (u1 * math.cos(ang) + u2 * math.sin(ang)) * rad)
                allow.append(al)
                fore.append(rings is S['armRings']['fore'])
    return np.array(pts), np.array(allow), np.array(fore)


def _surface(p):
    """The height of the table under a point: the felt, the rail round it, or nothing (far below) off the table."""
    r = math.hypot(p[0], p[1] - S['tableY'])
    if r < S['feltR']:
        return S['felt']
    return S['top'] if r < S['tableR'] + 0.02 else -10.0


LEGS = ['hips'] + [n + sd for sd in ('_L', '_R') for n in ('thigh', 'shin', 'foot')]


def apply(G, Q):
    pb = G['ARMO'].pose.bones
    if '@hipsAt' not in Q:                     # a pose with no move of the hips: the hips and the legs are as built
        for n in LEGS:
            pb[n].rotation_quaternion = Quaternion()
    pb['hips'].location = Q.get('@hipsAt', Vector((0, 0, 0)))
    for n, q in Q.items():
        if n[0] != '@':
            pb[n].rotation_quaternion = q
    bpy.context.view_layer.update()


def _rest_pose(G):
    for pb in G['ARMO'].pose.bones:
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector((0, 0, 0))
    bpy.context.view_layer.update()


# ---------------------------------------------------------------- the steps of a performance
def timeline(perf):
    """-> a list of steps; each is (the numbers, the name of the pose it holds or None on the way)."""
    R = S['A']['rules']
    cur = pose_vec(perf.get('start', 'home'))
    # a row of a CHAIN (the draw by pieces, the lead's M83, way B) may write `lead`: 0 where the row before it ends held in
    # this row's start pose, so the two rows join with no step drawn twice (the scene's owner, Dec 2, 2026, 6:34 PM MT)
    steps = [(cur, perf.get('start', 'home'))] * int(perf.get('lead', R['leadSteps']))
    for beat in perf['beats']:
        name, change, hold = beat[0], beat[1], beat[2]
        ov = beat[3] if len(beat) > 3 else R['overshootShare']
        tgt = pose_vec(name)
        for i in range(1, change + 1):
            u = i / (change + 1)
            t = 1 - (1 - u) ** 2
            steps.append((cur + (tgt - cur) * t, None))
        steps.append((cur + (tgt - cur) * (1 + ov), None))
        steps += [(tgt, name)] * max(1, hold)
        cur = tgt
    return steps


# ---------------------------------------------------------------- the measures
def _eval(G):
    dg = bpy.context.evaluated_depsgraph_get()
    out = {}
    for name, ob in G['OBJS'].items():
        me = ob.evaluated_get(dg).data
        n = len(me.vertices)
        co = np.empty(n * 3, 'f')
        me.vertices.foreach_get('co', co)
        nr = np.empty(n * 3, 'f')
        me.vertex_normals.foreach_get('vector', nr)
        out[name] = (co.reshape(-1, 3).astype(float), nr.reshape(-1, 3).astype(float))
    return out


PAIRS = [('sal_body', 'sal_shirt'), ('sal_body', 'sal_jacket'), ('sal_shirt', 'sal_waistcoat'), ('sal_shirt', 'sal_jacket'),
         ('sal_waistcoat', 'sal_jacket'), ('sal_tie', 'sal_waistcoat'), ('sal_trousers', 'sal_waistcoat'), ('sal_trousers', 'sal_jacket'),
         ('sal_shirt', 'sal_trousers')]


def _cover_setup(G):
    """At rest: for every point of an inner layer, the point of the outer layer that lies over it (straight out along
    the inner point's own normal, at most 3 cm; the outermost face when there are several). In a pose the same two points are found again and their gap is read."""
    ev = _eval(G)
    S['cover'] = []
    region = {}
    for name, ob in G['OBJS'].items():
        gn = [g.name for g in ob.vertex_groups]
        reg = []
        for v in ob.data.vertices:
            b = max(v.groups, key=lambda g: g.weight)
            n = gn[b.group]
            part = 'arm' if n.split('_')[0] in ('upper', 'forearm', 'hand', 'thumb', 'index', 'middle', 'ring', 'little') else \
                   'leg' if n.split('_')[0] in ('thigh', 'shin', 'foot') else 'trunk'
            reg.append(part + (n[-2:] if part != 'trunk' else ''))
        region[name] = reg
        S.setdefault('trunkPts', {})[name] = np.array([i for i, r in enumerate(reg) if r == 'trunk'], int)
    for inner, outer in PAIRS:
        ob = G['OBJS'][outer]
        me = ob.data
        me.calc_loop_triangles()
        tris = [tuple(t.vertices) for t in me.loop_triangles]
        S.setdefault('tris', {})[outer] = tris
        co_o = ev[outer][0]
        bvh = BVHTree.FromPolygons([Vector(c) for c in co_o], tris)
        co_i, nr_i = ev[inner]
        idx, tri, bary, gap0 = [], [], [], []
        for i in range(len(co_i)):
            p, n = Vector(co_i[i]), Vector(nr_i[i])
            # the cover is the OUTERMOST face of the outer layer within 3 cm (a sleeve's buried end inside the jacket
            # is passed by: nobody sees it), so the ray goes on after each hit
            loc, fi, dist, start = None, None, 0.0, 0.0003
            while start < 0.03:
                l2, _, f2, d2 = bvh.ray_cast(p + n * start, n, 0.03 - start)
                if l2 is None:
                    break
                loc, fi, dist = l2, f2, start + d2 - 0.0003
                start += d2 + 0.0005
            if loc is None or any(region[outer][j] != region[inner][i] for j in tris[fi]):
                continue                      # no cover, or the cover is another part of him (an arm beside the trunk)
            a, b, c = (co_o[j] for j in tris[fi])
            m = np.array([b - a, c - a]).T
            uv, *_ = np.linalg.lstsq(m, np.array(loc) - a, rcond=None)
            idx.append(i)
            tri.append(tris[fi])
            bary.append([1 - uv[0] - uv[1], uv[0], uv[1]])
            gap0.append(dist + 0.0003)
        S['cover'].append({'inner': inner, 'outer': outer, 'rest': co_i[np.array(idx, int)].copy() if idx else np.zeros((0, 3)), 'idx': np.array(idx, int), 'tri': np.array(tri, int).reshape(-1, 3),
                           'bary': np.array(bary).reshape(-1, 3), 'gap0': np.array(gap0)})


def _over_table(ev):
    """How much of his trunk is over the table: the points of the jacket, waistcoat, shirt, tie and trousers that keep
    to the trunk and stand inside the table's rim and over its top, and the height of the lowest of them over the top."""
    n, low = 0, 9.0
    for name in ('sal_jacket', 'sal_waistcoat', 'sal_shirt', 'sal_tie', 'sal_trousers'):
        co = ev[name][0][S['trunkPts'][name]]
        r = np.hypot(co[:, 0], co[:, 1] - S['tableY'])
        over = (r < S['tableR']) & (co[:, 2] > S['top'])
        if over.any():
            n += int(over.sum())
            low = min(low, float((co[over, 2] - S['top']).min()))
    return n, (low if n else 0.0)


def _measure(G, ev):
    out = {'layers': {}, 'table': {}}
    for c in S['cover']:
        if not len(c['idx']):
            continue
        co_i, nr_i = ev[c['inner']]
        co_o = ev[c['outer']][0]
        pt = (co_o[c['tri']] * c['bary'][:, :, None]).sum(1)
        gap = ((pt - co_i[c['idx']]) * nr_i[c['idx']]).sum(1)
        k = int(gap.argmin())
        S['where'][c['inner'] + ' under ' + c['outer']] = [round(float(x), 3) for x in c['rest'][k]]
        if os.environ.get('SAL_DEBUG') and gap.min() < -0.008:
            def wts(name, i):
                ob = G['OBJS'][name]
                gn = [g.name for g in ob.vertex_groups]
                return {gn[g.group]: round(g.weight, 2) for g in ob.data.vertices[i].groups if g.weight > 0.01}
            print('DEBUG', c['inner'], c['outer'], round(float(gap.min()), 4), 'gap at rest', round(float(c['gap0'][k]), 4), c['rest'][k].round(3),
                  wts(c['inner'], int(c['idx'][k])), [wts(c['outer'], int(j)) for j in c['tri'][k]])
        out['layers'][c['inner'] + ' under ' + c['outer']] = (float(gap.min()), int((gap < -0.001).sum()))
    # the second measure, made new in every pose: a watched inner point is THROUGH when no face of the outer layer lies
    # over it any more (straight out, 5 cm) and a face of the outer layer lies behind it (straight in, 3 cm)
    out['through'] = {}
    trees = {}
    for c in S['cover']:
        if not len(c['idx']):
            continue
        if c['outer'] not in trees:
            trees[c['outer']] = BVHTree.FromPolygons([Vector(x) for x in ev[c['outer']][0]], S['tris'][c['outer']])
        bvh = trees[c['outer']]
        co_i, nr_i = ev[c['inner']]
        worst, n_thr, at = 0.0, 0, None
        for kk, i in enumerate(c['idx']):
            p, n = Vector(co_i[i]), Vector(nr_i[i])
            if bvh.ray_cast(p + n * 0.0003, n, 0.05)[0] is not None:
                continue
            back = bvh.ray_cast(p - n * 0.0003, -n, 0.03)
            if back[0] is not None and back[3] > 0.001:
                n_thr += 1
                if back[3] > worst:
                    worst, at = back[3], [round(float(x), 3) for x in c['rest'][kk]]
                if os.environ.get('SAL_DEBUG'):
                    ob = G['OBJS'][c['inner']]
                    gn = [g.name for g in ob.vertex_groups]
                    print('DEBUG through', c['inner'], c['outer'], round(back[3], 4), c['rest'][kk].round(3), 'now', co_i[i].round(3), 'normal', nr_i[i].round(2),
                          {gn[g.group]: round(g.weight, 2) for g in ob.data.vertices[int(i)].groups if g.weight > 0.01})
        out['through'][c['inner'] + ' under ' + c['outer']] = (worst, n_thr, at)
    r0, cy = S['tableR'], S['tableY']
    for name in ('sal_body', 'sal_jacket', 'sal_shirt', 'sal_waistcoat', 'sal_ring', 'sal_buttons', 'sal_trousers'):
        co = ev[name][0]
        r = np.hypot(co[:, 0], co[:, 1] - cy)
        top = np.where(r < S['feltR'], S['felt'], S['top'])
        depth = np.minimum(top - co[:, 2], r0 - r)
        inside = (depth > 0) & (co[:, 2] > S['top'] - S['tableThick'])
        d = depth[inside]
        out['table'][name] = (float(d.max()) if len(d) else 0.0, int((d > 0.002).sum()))
        if os.environ.get('SAL_DEBUG') and len(d) and d.max() > 0.002:
            ob = G['OBJS'][name]
            gn = [g.name for g in ob.vertex_groups]
            i = int(np.where(inside)[0][int(d.argmax())])
            print('DEBUG table', name, round(float(d.max()), 4), 'now', co[i].round(3), 'rest', np.array(ob.data.vertices[i].co).round(3),
                  {gn[g.group]: round(g.weight, 2) for g in ob.data.vertices[i].groups if g.weight > 0.01})
    return out


# ---------------------------------------------------------------- an arm or a hand inside the trunk or a thigh
ARM_CLASSES = ('hand', 'lowerSleeve', 'upperSleeve')


def _solid_setup(G):
    """What the layer checks do not see: a hand, a cuff or a sleeve pushed INTO the trunk or a thigh.
    The trunk is taken as a solid from its own outline numbers (body.json trunk.profile, the outside of the jacket,
    from the jacket's hem to its top), turned with the spine bones as the clothes are; each thigh as a round bar from
    hip to knee (trousers.thighR). The shoulders' own move (shrug, forward) is not in this solid.
    Watched: every point of the clay hands and the ring ('hand'); every point of the cuffs and of the sleeves and
    their buttons that keeps mostly to the forearm or the hand ('lowerSleeve'); the sleeve points that keep mostly
    to the upper arm ('upperSleeve': these are set into the trunk at rest, so for them the number is how much DEEPER
    than at rest)."""
    B, DZ, TOR, J = G['B'], G['DZ'], G['TOR'], G['J']
    zs = np.linspace(J['hemZ'], J['topZ'], 240)
    S['solid'] = {'z': zs, 'tab': np.array([TOR(z) for z in zs]), 'DZ': DZ, 'lo': J['hemZ'], 'hi': J['topZ']}
    TB = G['TB']
    S['solid']['cuts'] = [('hips', -1e9), ('spine_1', TB['hipsBelow']), ('spine_2', TB['spine_1Below']), ('chest', TB['spine_2Below'])]
    S['solid']['blend'] = TB['blendM']
    hip, knee = np.array(G['LEGJ']['hip'], float), np.array(G['LEGJ']['knee'], float)
    S['solid']['thighs'] = [(hip * [sx, 1, 1], knee * [sx, 1, 1]) for sx in (1, -1)]
    S['solid']['thighR'] = B['trousers']['thighR']
    pick = {}
    for name in ('sal_body', 'sal_ring', 'sal_shirt', 'sal_jacket', 'sal_buttons'):
        ob = G['OBJS'][name]
        gn = [g.name for g in ob.vertex_groups]
        cls = {c: [] for c in ARM_CLASSES}
        for v in ob.data.vertices:
            n = gn[max(v.groups, key=lambda g: g.weight).group].split('_')[0]
            if n in ('hand', 'thumb', 'index', 'middle', 'ring', 'little', 'forearm'):
                cls['hand' if name in ('sal_body', 'sal_ring') else 'lowerSleeve'].append(v.index)
            elif n == 'upper' and name in ('sal_jacket', 'sal_buttons'):
                cls['upperSleeve'].append(v.index)
        pick[name] = {c: np.array(i, int) for c, i in cls.items() if i}
    S['solid']['pick'] = pick
    S['solid']['rest'] = None
    ev = _eval(G)
    S['solid']['rest'] = {name: {c: _solid_depth(G, ev[name][0][i])[0] for c, i in cl.items()} for name, cl in pick.items()}


def _arm_rings_setup(G):
    """The rings solve() keeps out of the trunk. Upper sleeve: at 0.5, 0.75 and 1 of the way from shoulder to elbow;
    each may lie as deep in the trunk as it does in the build pose, and no deeper. Lower sleeve: four rings from
    the elbow to the hem; none of them may lie in the trunk at all (each ring is taken rules.sleeveOutOfTrunk.clearM wider than the sleeve)."""
    A, ru = G['B']['arm'], S['A']['rules'].get('sleeveOutOfTrunk', {})
    clear = ru.get('clearM', 0.0)
    r0, r1, r2 = A['sleeveR']
    hemT = 1 - A['sleeveEndsBeforeWristM'] / A['foreM']
    S['armRings'] = {'upper': [[t, r0 + (r1 - r0) * t + 0.004, 0.0] for t in (0.5, 0.75, 1.0)],
                     'fore': [[t * hemT, r1 + (r2 - r1) * t * hemT + 0.004 + clear, 0.0] for t in (0.0, 0.34, 0.67, 1.0)]}
    rest = S['rest']
    Sp = np.array(rest['upper_arm_L'].translation)
    E = np.array(rest['forearm_L'].translation)
    W = np.array(rest['hand_L'].translation)
    mats = {n: np.eye(4) for n, _ in S['solid']['cuts']}
    pts, allow, fore = _arm_rings(Sp, E, W)
    dep = _solid_depth(None, pts, mats)[0]
    for i, ring in enumerate(S['armRings']['upper']):
        ring[2] = float(dep[i * 12:(i + 1) * 12].max())
    S['armRingsAtRest'] = {'upper': [round(float(dep[i * 12:(i + 1) * 12].max()), 4) for i in range(3)],
                           'fore': [round(float(dep[36 + i * 12:36 + (i + 1) * 12].max()), 4) for i in range(4)]}
    print('ARM RINGS at rest, deepest in the trunk', S['armRingsAtRest'])


def _solid_depth(G, pts, mats=None):
    """How deep each point lies inside the trunk solid and inside a thigh (0 when outside), in metres."""
    so = S['solid']
    if mats is None:
        pb = G['ARMO'].pose.bones
        mats = {n: np.array(pb[n].matrix @ S['rest'][n].inverted()) for n, _ in so['cuts']}
    pts = np.asarray(pts, float)
    p = np.c_[pts, np.ones(len(pts))]
    q = pts.copy()
    b = so['blend']
    for _ in range(4):                                   # back to where the point lies on the trunk at rest
        z = q[:, 2] - so['DZ']
        M = np.zeros((len(pts), 4, 4))
        tot = np.zeros(len(pts))
        for k, (name, lo) in enumerate(so['cuts']):
            hi = so['cuts'][k + 1][1] if k + 1 < len(so['cuts']) else 1e9
            t0 = np.clip((z - (lo - b)) / (2 * b), 0, 1)
            t1 = np.clip((z - (hi - b)) / (2 * b), 0, 1)
            w = (t0 * t0 * (3 - 2 * t0)) * (1 - t1 * t1 * (3 - 2 * t1))
            M += w[:, None, None] * mats[name]
            tot += w
        M /= tot[:, None, None]
        q = np.linalg.solve(M, p[:, :, None])[:, :3, 0]
    z = q[:, 2] - so['DZ']
    rx, ryf, ryb, cy, e = (np.interp(z, so['z'], so['tab'][:, k]) for k in range(5))
    yy = q[:, 1] - cy
    ry = np.where(yy < 0, ryf, ryb)
    f = (np.abs(q[:, 0] / rx) ** e + np.abs(yy / ry) ** e) ** (1 / e)
    r = np.hypot(q[:, 0], yy)
    d = np.where(f > 1e-6, r * (1 / np.maximum(f, 1e-6) - 1), np.minimum(rx, ry))
    d = np.minimum(d, np.minimum(z - so['lo'], so['hi'] - z))
    trunk = np.maximum(d, 0.0)
    thigh = np.zeros(len(pts))
    for a, c in so['thighs']:
        ac = c - a
        t = np.clip(((pts - a) @ ac) / (ac @ ac), 0, 1)
        dist = np.linalg.norm(pts - (a + t[:, None] * ac), axis=1)
        thigh = np.maximum(thigh, so['thighR'] - dist)
    return trunk, np.maximum(thigh, 0.0)


def _measure_solid(G, ev):
    out = {}
    for c in ARM_CLASSES:
        out[c] = [0.0, 0, 0.0, 0]                       # trunk: deepest, points over 2 mm; thigh: deepest, points over 2 mm
    for name, cl in S['solid']['pick'].items():
        for c, i in cl.items():
            trunk, thigh = _solid_depth(G, ev[name][0][i])
            if c == 'upperSleeve':
                trunk = np.maximum(trunk - S['solid']['rest'][name][c], 0.0)
            o = out[c]
            o[0], o[1] = max(o[0], float(trunk.max())), o[1] + int((trunk > 0.002).sum())
            o[2], o[3] = max(o[2], float(thigh.max())), o[3] + int((thigh > 0.002).sum())
    return out


# ---------------------------------------------------------------- a hand before his face, from the player's eye
def _face_setup(G):
    """For the check 'is a hand before his face as the player sees it' (the lead's job 1 of Dec 2, 2026, 8:12 AM MT).
    The chin and the head's half width are MEASURED on the head builder's file at build time: the chin as eyes_v1.py
    takes it (the lowest point of the mesh `head` within 6 cm of its front and 2 cm of its middle), the half width
    over all of the mesh `head`. The player's eye is room.v1's: config seat.eyeHeightM over his seat's place."""
    B = G['B']
    eye = np.array(G['EYE'])
    head = [o for o in G['HEAD_OBJS'] if o.name.split('.')[0] == 'head']
    S['face'] = None
    if not head:
        return
    root = G['HEAD_ROOTS'][0].matrix_world.translation
    co = np.array([head[0].matrix_world @ v.co - root for v in head[0].data.vertices])
    fr = co[(co[:, 1] < co[:, 1].min() + 0.06) & (np.abs(co[:, 0]) < 0.02)]
    k = int(fr[:, 2].argmin())
    pick = {}
    for name in ('sal_body', 'sal_ring'):
        ob = G['OBJS'][name]
        gn = [g.name for g in ob.vertex_groups]
        side = {'L': [], 'R': []}
        for v in ob.data.vertices:
            n = gn[max(v.groups, key=lambda g: g.weight).group]
            if n.split('_')[0] in ('hand', 'thumb', 'index', 'middle', 'ring', 'little') and n[-2:] in ('_L', '_R'):
                side[n[-1]].append(v.index)
        pick[name] = {sd: np.array(i, int) for sd, i in side.items() if i}
    S['face'] = {'chin': eye + fr[k], 'top': eye + np.array([0.0, 0.0, co[:, 2].max()]), 'half': float(np.abs(co[:, 0]).max()), 'pick': pick,
                 'eye': np.array([0.0, -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1]), G['C']['seat']['eyeHeightM']])}


def _box_share(x, z, x0, x1, z0, z1, cell=0.005):
    """The share (0 to 1) of the box x0..x1 by z0..z1 that lies inside the outline round the points (x, z)."""
    pts = sorted(set(zip(np.round(x, 5).tolist(), np.round(z, 5).tolist())))
    if len(pts) < 3 or z1 <= z0:
        return 0.0
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for q in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], q) <= 0:
            lo.pop()
        lo.append(q)
    for q in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], q) <= 0:
            up.pop()
        up.append(q)
    hull = np.array(lo[:-1] + up[:-1])
    if len(hull) < 3:
        return 0.0
    gx, gz = np.meshgrid(np.arange(x0 + cell / 2, x1, cell), np.arange(z0 + cell / 2, z1, cell))
    inside = np.ones(gx.shape, bool)
    for k in range(len(hull)):
        a, b = hull[k], hull[(k + 1) % len(hull)]
        inside &= (b[0] - a[0]) * (gz - a[1]) - (b[1] - a[1]) * (gx - a[0]) >= 0
    return float(inside.mean())


def _measure_face(v, ev):
    """For each hand: how far its highest point stands OVER the line of his chin as the player's eye sees it, in metres
    at the chin's own distance (0 when all of the hand is under the line), and the same for the points of the hand that
    are also within the head's width and under the line of the top of his head (those stand before his face; a hand
    held over his head does not)."""
    F = S['face']
    out = {'L': [0.0, 0.0, 0.0, 0.0], 'R': [0.0, 0.0, 0.0, 0.0]}
    if F is None:
        return out
    E = F['eye']
    chin = _on_head(F['chin'], *v[0:3], v[HIPS])
    dc = chin[1] - E[1]
    top = _on_head(F['top'], *v[0:3], v[HIPS])
    ztop = E[2] + (top[2] - E[2]) * dc / max(top[1] - E[1], 1e-6)   # the line of the top of his head, at the chin's distance
    mouth = _on_head(S['places']['@cigar'], *v[0:3], v[HIPS])       # the line of his mouth: the middle of the cigar in it
    zmouth = E[2] + (mouth[2] - E[2]) * dc / max(mouth[1] - E[1], 1e-6)
    for name, sides in F['pick'].items():
        for sd, i in sides.items():
            co = ev[name][0][i]
            t = dc / np.maximum(co[:, 1] - E[1], 1e-6)                 # the sight line through each point, carried to the chin's distance
            x = E[0] + (co[:, 0] - E[0]) * t
            z = E[2] + (co[:, 2] - E[2]) * t
            over = z - chin[2]
            out[sd][0] = max(out[sd][0], float(over.max()))
            face = (np.abs(x - chin[0]) < F['half']) & (z < ztop)      # beside his middle line and under the top of his head
            if face.any():
                out[sd][1] = max(out[sd][1], float(over[face].max()))
                # the share of the face's box the hand covers (the reviewers' A1): the box is the head's width by chin
                # to top at the chin's distance, cut into 5 mm squares; a square counts when it lies inside the outline
                # drawn round ALL the hand's points as the eye sees them, so the number is the most it can be
                out[sd][2] = max(out[sd][2], _box_share(x, z, chin[0] - F['half'], chin[0] + F['half'], chin[2], ztop))
                # how far the hand's highest point before his face stands over the line of his mouth (cheek, nose and eyes are over it)
                out[sd][3] = max(out[sd][3], float((z[face] - zmouth).max()))
    return out


def _head_setup(G):
    """For the check 'does a hand stand inside his head' (the hand-over's step 5, built Dec 2, 2026). The mesh `head` of the
    head builder's file, in the body's frame at rest. The head goes with the chest, as _on_head places it: the neck and
    the head carry no key in any action (where he looks is aimed live), so this is his head looking straight ahead."""
    S['headIn'] = None
    head = [o for o in G['HEAD_OBJS'] if o.name.split('.')[0] == 'head']
    if not head or S.get('face') is None:
        return
    root = G['HEAD_ROOTS'][0].matrix_world.translation
    eye = Vector(G['EYE'])
    co = [eye + (head[0].matrix_world @ v.co - root) for v in head[0].data.vertices]
    a = np.array(co)
    S['headIn'] = {'bvh': BVHTree.FromPolygons(co, [tuple(f.vertices) for f in head[0].data.polygons]), 'lo': a.min(0), 'hi': a.max(0)}
    # the measure tried on two points whose answer is known: one in the middle of the skull, one over the top of the head
    mid = Vector(((a[:, 0].min() + a[:, 0].max()) / 2, a[:, 1].min() + 0.6 * (a[:, 1].max() - a[:, 1].min()), a[:, 2].min() + 0.7 * (a[:, 2].max() - a[:, 2].min())))
    chin = Vector(S['face']['chin'])
    S['headIn']['tried'] = {'aPointInTheSkullIsInside': bool(_in_head(S['headIn']['bvh'], mid)),
                            'aPointOverTheHeadIsOutside': not _in_head(S['headIn']['bvh'], Vector((0.0, mid.y, a[:, 2].max() + 0.05))),
                            'aPointInTheOpenAir20mmUnderTheChinIsOutside': not _in_head(S['headIn']['bvh'], chin + Vector((0.0, 0.0, -0.02)))}
    if not all(S['headIn']['tried'].values()):
        raise SystemExit(f"STOP: the measure of a hand inside his head fails on a point whose answer is known: {S['headIn']['tried']}")


IN_HEAD_LINES = [Vector(d).normalized() for d in ((0.0, 0.0, 1.0), (0.31, 0.17, 0.93), (-0.23, -0.29, 0.93), (-0.28, 0.24, 0.93), (0.12, 0.36, 0.93))]


def _in_head(bvh, p):
    """Is the point inside the head's mesh: a line from the point crosses the skin an odd number of times. The mesh is open
    at the neck, below, so the lines go up and to the sides; THREE OF FIVE decide. Until Dec 2, 2:45 PM MT two of three
    decided (straight up, up and back-left, up and forward-right): MEASURED on the head at 1.18, a point in the open
    air 20 mm under the chin, on the head's middle line, then counted as inside, because the line straight up runs along
    the seam of the mesh and the line up and forward leaves through the open mouth (the mesh has 1,636 open edges: the
    mouth, the eyes, the neck). Two more lines go up and back, where the skull is closed; the known cases below hold."""
    votes = 0
    for d in IN_HEAD_LINES:
        n, o = 0, Vector(p)
        for _ in range(40):
            hit = bvh.ray_cast(o, d)
            if hit[0] is None:
                break
            n += 1
            o = hit[0] + d * 1e-5
        votes += n % 2
    return votes >= 3


def _measure_head(v, ev):
    """For each hand: how deep its deepest point stands inside the mesh of his head (0 when none is inside), in metres, and
    how many of its points stand deeper than 0.002 m."""
    H = S.get('headIn')
    out = {'L': [0.0, 0], 'R': [0.0, 0]}
    if not H:
        return out
    _, M = _spine(math.radians(v[0]), math.radians(v[1]), math.radians(v[2]), v[HIPS])
    T = np.array((M['chest'] @ S['rest']['chest'].inverted()).inverted())           # from this step back to the head at rest
    for name, sides in S['face']['pick'].items():
        for sd, i in sides.items():
            q = ev[name][0][i] @ T[:3, :3].T + T[:3, 3]
            for pt in q[np.all((q > H['lo']) & (q < H['hi']), axis=1)]:
                if _in_head(H['bvh'], pt):
                    d = float(H['bvh'].find_nearest(Vector(pt))[3])
                    out[sd][0] = max(out[sd][0], d)
                    out[sd][1] += int(d > 0.002)
    return out


# ---------------------------------------------------------------- one part standing in another (the lead, Dec 2, 2026, 11:00 AM MT)
TOUCH_CLOTH = ('sal_jacket', 'sal_shirt', 'sal_waistcoat', 'sal_tie', 'sal_pocket_square', 'sal_buttons')
ARM_GROUPS = ('hand', 'thumb', 'index', 'middle', 'ring', 'little', 'forearm', 'upper')
UP3 = (Vector((0.0, 0.0, 1.0)), Vector((0.31, 0.17, 0.93)).normalized(), Vector((-0.23, -0.29, 0.93)).normalized())


def _inside(bvh, p, dirs):
    """Is the point inside the mesh: a line from the point crosses the skin an odd number of times; two of three lines decide."""
    votes = 0
    for d in dirs:
        n, o = 0, Vector(p)
        for _ in range(40):
            hit = bvh.ray_cast(o, d)
            if hit[0] is None:
                break
            n += 1
            o = hit[0] + d * 1e-5
        votes += n % 2
    return votes >= 2


def _tris(ob):
    ob.data.calc_loop_triangles()
    return np.array([tuple(t.vertices) for t in ob.data.loop_triangles], int).reshape(-1, 3)


def _sub_tree(co, tris):
    """A search tree of some triangles of a mesh, from the points of this step."""
    if not len(tris):
        return None
    uniq, inv = np.unique(tris, return_inverse=True)
    return BVHTree.FromPolygons(co[uniq].tolist(), inv.reshape(-1, 3).tolist())


def _touch_setup(G):
    """For the checks 'does one part of him stand in another' that the layer checks and the trunk solid do not see:
    a hand in the other hand; the collar, the tie, the waistcoat or the jacket in his head (the chin and the jaw);
    the cloth of the trunk (lapel, pocket square, tie, waistcoat, shirt front, buttons) in a hand; the cards his left
    hand holds in the trunk or across that cloth. Two numbers each: points of the one inside the solid of the other
    (deepest, and how many deeper than 0.002 m), and faces of the one that cross faces of the other."""
    S['touch'] = None
    if S.get('face') is None:
        return
    OB = G['OBJS']
    T = {'hand': {}, 'cloth': {}, 'all': {}}
    bt = _tris(OB['sal_body'])
    for sd in 'LR':
        hv = S['face']['pick']['sal_body'][sd]
        isin = np.zeros(len(OB['sal_body'].data.vertices), bool)
        isin[hv] = True
        tr = bt[isin[bt].all(1)]
        remap = -np.ones(len(isin), int)
        remap[hv] = np.arange(len(hv))
        T['hand'][sd] = (hv, remap[tr].tolist())
    for name in TOUCH_CLOTH:
        if name not in OB:
            continue
        ob = OB[name]
        gn = [g.name for g in ob.vertex_groups]
        arm = np.array([bool(v.groups) and gn[max(v.groups, key=lambda g: g.weight).group].split('_')[0] in ARM_GROUPS for v in ob.data.vertices])
        tr = _tris(ob)
        T['all'][name] = tr
        T['cloth'][name] = (np.where(~arm)[0], tr[(~arm)[tr].all(1)])
    # the stand-in cards of the stills, as the left hand's hold point carries them (body.json stills.cards): corners and a grid of points
    hold = [o for o in bpy.data.objects if o.name == 'sal_hold_L']
    T['cards'] = None
    if hold:
        Q, _ = solve(pose_vec('home'))
        apply(G, Q)
        C = G['B']['stills']['cards']
        h = hold[0].matrix_world.translation
        inv = hold[0].matrix_world.inverted()
        quads, grid = [], []
        for i, deg in enumerate(C['fanDeg']):
            a = math.radians(deg)
            piv = Vector((h.x + C['pivot'][0], h.y + C['pivot'][1] - 0.002 * i, h.z + C['pivot'][2]))
            up = Vector((math.sin(a), 0, math.cos(a)))
            ac = Vector((math.cos(a), 0, -math.sin(a)))
            c = piv + up * (C['sizeM'][1] / 2)
            quads.append([inv @ (c + ac * sx * C['sizeM'][0] / 2 + up * sz * C['sizeM'][1] / 2) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
            for u in np.linspace(-0.5, 0.5, 9):
                for w in np.linspace(-0.5, 0.5, 12):
                    grid.append(inv @ (c + ac * u * C['sizeM'][0] + up * w * C['sizeM'][1]))
        T['cards'] = {'hold': hold[0], 'quads': quads, 'grid': grid, 'homeCurl': np.asarray(pose_vec('home'))[19:34].copy()}
        # the measure tried on cases whose answer is known, in the home pose
        ev = _eval(G)
        hv, tr = T['hand']['L']
        co = ev['sal_body'][0][hv]
        tree = BVHTree.FromPolygons(co.tolist(), tr)
        hm = G['ARMO'].pose.bones['hand_L'].matrix
        dirs = (Vector(hm.col[2][:3]), -Vector(hm.col[2][:3]), Vector(hm.col[0][:3]))
        sq = ev['sal_pocket_square'][0]
        c = sq.mean(0)
        flat = lambda z: BVHTree.FromPolygons([(c[0] - 0.05, c[1] - 0.05, z), (c[0] + 0.05, c[1] - 0.05, z), (c[0] + 0.05, c[1] + 0.05, z), (c[0] - 0.05, c[1] + 0.05, z)], [(0, 1, 2, 3)])
        sqt = _sub_tree(sq, T['all']['sal_pocket_square'])
        fc = sq[T['all']['sal_pocket_square'][0]].mean(0)                      # the middle of one face of the pocket square
        T['tried'] = {'aPointInThePalmIsInsideTheHand': bool(_inside(tree, hm @ Vector((0.0, 0.06, 0.0)), dirs)),
                      'aPointOffThePalmIsOutside': not _inside(tree, hm @ Vector((0.0, 0.06, 0.1)), dirs),
                      'aCardLaidThroughThePocketSquareCrossesIt': len(flat(float(c[2])).overlap(sqt)) > 0,
                      'aCardOverThePocketSquareDoesNot': len(flat(float(c[2]) + 0.2).overlap(sqt)) == 0,
                      'aPointBehindAFaceOfThePocketSquareCounts': _near_behind(sqt, [fc - 0.001 * np.array(sqt.find_nearest(Vector(fc))[1])])[0] > 0.0005,
                      'aPointBeforeThatFaceDoesNot': _near_behind(sqt, [fc + 0.001 * np.array(sqt.find_nearest(Vector(fc))[1])])[0] == 0.0}
        _rest_pose(G)
        if not all(T['tried'].values()):
            raise SystemExit(f"STOP: the measure of one part in another fails on a case whose answer is known: {T['tried']}")
    S['touch'] = T


def _near_behind(tree, pts):
    """For points near a cloth: how far the deepest stands behind the cloth's face nearest to it (the face's own outward
    side decides; only points that lie along that face's normal count, so that a point past the cloth's edge does not)."""
    worst, n = 0.0, 0
    for p in pts:
        loc, nor, _i, dist = tree.find_nearest(Vector(p), 0.03)
        if loc is None or dist < 1e-9:
            continue
        along = (Vector(p) - loc).dot(nor)
        if along < 0 and -along > 0.9 * dist:
            worst = max(worst, dist)
            n += int(dist > 0.002)
    return worst, n


def _measure_touch(G, v, ev):
    T = S.get('touch')
    out = {}
    if not T:
        return out
    pb = G['ARMO'].pose.bones
    hands = {}
    for sd in 'LR':
        hv, tr = T['hand'][sd]
        co = ev['sal_body'][0][hv]
        m = np.array(pb['hand_' + sd].matrix.to_3x3())
        hands[sd] = {'co': co, 'tr': tr, 'lo': co.min(0) - 0.003, 'hi': co.max(0) + 0.003, 'tree': None,
                     'dirs': (Vector(m[:, 2]), -Vector(m[:, 2]), Vector(m[:, 0]))}

    def tree_of(sd):
        h = hands[sd]
        if h['tree'] is None:
            h['tree'] = BVHTree.FromPolygons(h['co'].tolist(), h['tr'])
        return h['tree']

    def points_in(pts, tree, dirs):
        deep, n = 0.0, 0
        for p in pts:
            if _inside(tree, p, dirs):
                d = float(tree.find_nearest(Vector(p))[3])
                deep, n = max(deep, d), n + int(d > 0.002)
        return deep, n

    # 1. a hand in the other hand
    L, R = hands['L'], hands['R']
    if np.all(L['lo'] < R['hi']) and np.all(R['lo'] < L['hi']):
        for a, b in (('L', 'R'), ('R', 'L')):
            A, Bh = hands[a], hands[b]
            pts = A['co'][np.all((A['co'] > Bh['lo']) & (A['co'] < Bh['hi']), axis=1)]
            if len(pts):
                d, n = points_in(pts, tree_of(b), Bh['dirs'])
                out[f'hand {a} in hand {b}'] = [d, n, 0]
        cross = len(tree_of('L').overlap(tree_of('R')))
        if cross:
            out.setdefault('hand L in hand R', [0.0, 0, 0])[2] = cross
    # 2. the cloth of the trunk in a hand
    for sd in 'LR':
        h = hands[sd]
        for name, (tv, tr) in T['cloth'].items():
            co = ev[name][0]
            inb = np.zeros(len(co), bool)
            inb[tv] = np.all((co[tv] > h['lo']) & (co[tv] < h['hi']), axis=1)
            if not inb.any():
                continue
            d, n = points_in(co[inb], tree_of(sd), h['dirs'])
            ct = _sub_tree(co, tr[inb[tr].any(1)])
            cross = len(tree_of(sd).overlap(ct)) if ct else 0
            if d > 0 or cross:
                out[f'{name[4:]} in hand {sd}'] = [d, n, cross]
    # 3. the collar, the tie, the waistcoat, the jacket in his head
    H = S.get('headIn')
    if H:
        _, M = _spine(math.radians(v[0]), math.radians(v[1]), math.radians(v[2]), v[HIPS])
        Tm = np.array((M['chest'] @ S['rest']['chest'].inverted()).inverted())
        for name in ('sal_shirt', 'sal_tie', 'sal_waistcoat', 'sal_jacket'):
            q = ev[name][0] @ Tm[:3, :3].T + Tm[:3, 3]
            inb = np.all((q > H['lo']) & (q < H['hi']), axis=1)
            if not inb.any():
                continue
            deep, n, z = 0.0, 0, 0.0
            for pt in q[inb]:
                if _in_head(H['bvh'], pt):
                    d = float(H['bvh'].find_nearest(Vector(pt))[3])
                    if d > deep:
                        deep, z = d, float(pt[2] - S['face']['chin'][2])
                        S['touchAt'] = [round(float(c), 4) for c in (pt - S['face']['chin'])]
                    n += int(d > 0.002)
            tr = T['all'][name]
            ct = _sub_tree(q, tr[inb[tr].any(1)])
            pairs = H['bvh'].overlap(ct) if ct else []
            cross = len(pairs)
            if cross:
                sub = tr[inb[tr].any(1)]
                mid = q[sub[sorted({j for _, j in pairs})]].mean(1) - S['face']['chin']    # the crossing faces of the cloth, from the chin's lowest point
                S.setdefault('crossAt', {})[name[4:]] = [[round(float(c), 4) for c in mid.min(0)], [round(float(c), 4) for c in mid.max(0)]]
            if deep > 0 or cross:
                out[f'{name[4:]} in head'] = [deep, n, cross, round(z, 4)]
    # 4. the cards his left hand holds: in the trunk, and across the cloth
    Cd = T['cards']
    if Cd and np.allclose(np.asarray(v)[19:34], Cd['homeCurl']):
        mw = Cd['hold'].matrix_world
        grid = np.array([mw @ p for p in Cd['grid']])
        trunk = _solid_depth(G, grid)[0]
        if trunk.max() > 0:
            out['cards in trunk'] = [float(trunk.max()), int((trunk > 0.002).sum()), 0]
        quads = [[mw @ p for p in qd] for qd in Cd['quads']]
        flat = [p for qd in quads for p in qd]
        ctree = BVHTree.FromPolygons(flat, [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(len(quads))])
        a = np.array(flat)
        lo, hi = a.min(0) - 0.004, a.max(0) + 0.004
        for name, (tv, tr) in T['cloth'].items():
            co = ev[name][0]
            inb = np.zeros(len(co), bool)
            inb[tv] = np.all((co[tv] > lo) & (co[tv] < hi), axis=1)
            if not inb.any():
                continue
            ct = _sub_tree(co, tr[inb[tr].any(1)])
            cross = len(ctree.overlap(ct)) if ct else 0
            if cross:
                d, n = _near_behind(ct, grid)
                out[f'cards across {name[4:]}'] = [d, n, cross]
    return out


def run(G):
    A = json.load(open(G['OPT']['actions'] if os.path.isabs(G['OPT']['actions']) else os.path.join(G['ROOT'], G['OPT']['actions'])))
    S.update(A=A, vec={}, G=G)
    S['places'], S['top'] = _places(G)
    S['tableR'] = G['TABLE_R']
    S['tableY'] = G['B']['sources']['seatPlaceRoom'][1]
    S['tableThick'] = 0.09
    S['felt'] = G['TABLE_Z']
    S['feltR'] = G['B']['sources']['feltRadiusM']
    S['hz'] = G['C']['clock']['puppetStepHz']
    ARMJ, l2 = G['B']['arm'], G['B']['arm']['foreM']
    hem = ARMJ['sleeveEndsBeforeWristM']
    r1, r2 = ARMJ['sleeveR'][1], ARMJ['sleeveR'][2]
    # rings of the lower sleeve, as [how far back from the wrist, radius]: hem up through the elbow
    S['sleeveRings'] = [[hem + b, r2 + (r1 - r2) * b / (l2 - hem) + 0.004] for b in (0.0, 0.06, 0.12, 0.18, l2 - hem)]
    _setup(G)
    _rest_pose(G)
    _cover_setup(G)
    _solid_setup(G)
    _arm_rings_setup(G)
    _face_setup(G)
    _head_setup(G)
    _touch_setup(G)
    arm = G['ARMO']
    if G['OPT'].get('poses'):
        # a tool for the one who writes poses:  --poses  prints the checks of every pose on its own, held
        S['where'] = {}
        for name in A['poses']:
            Q, info = solve(pose_vec(name))
            apply(G, Q)
            ev = _eval(G)
            m = _measure(G, ev)
            so = _measure_solid(G, ev)
            print('POSE', name.ljust(24), 'short L %.3f R %.3f' % tuple(info['short']), 'moved L %.3f R %.3f' % tuple(info['moved']),
                  '| layers %.4f' % min([g for g, n in m['layers'].values()] or [0]), 'through', sum(n for d, n, at in m['through'].values()),
                  '| table %.4f' % max(d for d, n in m['table'].values()),
                  '| hand in trunk %.4f, lower sleeve %.4f, upper %.4f' % (so['hand'][0], so['lowerSleeve'][0], so['upperSleeve'][0]),
                  '| thigh %.4f' % max(so['hand'][2], so['lowerSleeve'][2]),
                  '| legs %s, feet off floor %.3f, knee off seat %.3f, knee y %s' % (info['legs']['how'].replace(' ', '-'), info['legs']['feetOffFloorM'], info['legs']['kneeOffSeatM'],
                                                                                        'none' if info['legs']['kneeY'] is None else '%.3f' % info['legs']['kneeY']),
                  '| trunk over the table: points %d, lowest %.4f over the top' % _over_table(ev),
                  '| before his face L %.4f R %.4f' % tuple(_measure_face(pose_vec(name), ev)[sd][1] for sd in ('L', 'R')),
                  '| in head L %.4f R %.4f' % tuple(_measure_head(pose_vec(name), ev)[sd][0] for sd in ('L', 'R')),
                  '| wrist bend L %.0f R %.0f, turn L %.0f R %.0f' % (info['bend'][0], info['bend'][1], info['turn'][0], info['turn'][1]),
                  '| touch ' + json.dumps({k: [round(x, 4) for x in t] for k, t in _measure_touch(G, pose_vec(name), ev).items() if t[0] > 0 or t[2] > 0}) + ' at ' + str(S.get('touchAt')) + ' crossing faces from, to (x, y, z from the chin) ' + str(S.get('crossAt')),
                  '| table by part ' + ' '.join('%s %.4f' % (k[4:], d) for k, (d, n) in m['table'].items() if d > 0.0005))
            if G['OPT'].get('spread'):
                # a tool for the one who writes poses:  --poses --spread  for every pose with a hand in the other hand, how far
                # each wrist must go outward (in steps of 0.004 m) until no point and no face of one hand stands in the other
                hin = lambda t: max(t.get('hand L in hand R', [0, 0, 0])[0], t.get('hand R in hand L', [0, 0, 0])[0]) > 0.002
                if hin(_measure_touch(G, pose_vec(name), ev)):
                    need = {}
                    for mode in ('apart', 'lift'):
                        for kk in range(1, 26):
                            v2 = pose_vec(name).copy()
                            if mode == 'apart':
                                v2[7] += 0.004 * kk
                                v2[34] -= 0.004 * kk
                            else:
                                v2[36] += 0.004 * kk
                            Q2, info2 = solve(v2)
                            apply(G, Q2)
                            if not hin(_measure_touch(G, v2, _eval(G))):
                                need[mode] = '%.3f (short %.4f %.4f moved %.4f %.4f)' % (0.004 * kk + float(A['poses'][name].get(mode, 0.0)), *info2['short'], *info2['moved'])
                                break
                        else:
                            need[mode] = 'not within 0.1'
                    print('SPREAD', name, 'apart', need['apart'], '| lift', need['lift'])
        _rest_pose(G)
    perfs, count = [], {}
    worst_layers, worst_table = {}, {}
    cache = {}
    fk_err = 0.0
    where_layers, cachew, worst_through, worst_solid = {}, {}, {}, {}
    for perf in A['performances']:
        if G['OPT'].get('only') and not any(o in perf['id'] for o in G['OPT']['only'].split(',')):      # a quick run of one row, or of several with commas between; never used by make_body.sh
            continue
        count[perf['id']] = count.get(perf['id'], 0) + 1
        name = f"{perf['id']}.{count[perf['id']]}"
        steps = timeline(perf)
        if any(np.abs(v[HIPS_ONLY]).max() > 1e-9 for v, _ in steps):
            raise SystemExit(f"STOP: the performance {name} holds a pose with a move of the hips. That move is for the reach pictures only (the lead, B108).")
        qs, rec = [], {'name': name, 'id': perf['id'], 'what': perf['what'], 'steps': len(steps), 'seconds': round(len(steps) / S['hz'], 3),
                       'layersWorstM': 0.0, 'layerPointsThrough': 0, 'tableWorstM': 0.0, 'tablePointsIn': 0, 'reachShortM': 0.0, 'wristMovedByTrunkRuleM': 0.0}
        for k in ('inTrunkM', 'inTrunkPoints', 'inThighM', 'inThighPoints'):
            rec[k] = {c: 0 for c in ARM_CLASSES}
        rec['handOverChinLineM'] = {'L': 0.0, 'R': 0.0}          # the highest point of each hand over his chin's line from the player's eye
        rec['handBeforeFaceM'] = {'L': 0.0, 'R': 0.0}            # the same for the points within his head's width
        rec['handCoversFaceShare'] = {'L': 0.0, 'R': 0.0}        # the most of the face's box a hand covers from the eye, at any step (0 to 1)
        rec['handCoversFaceAtHeld'] = {'L': [], 'R': []}         # the same at the first step of each held pose, in the order of `held`
        rec['handOverMouthLineM'] = {'L': 0.0, 'R': 0.0}         # how far a hand before his face stands over the line of his mouth, from the eye (his cheeks and eyes are over that line)
        rec['handOverMouthLineAtHeld'] = {'L': [], 'R': []}      # the same at the first step of each held pose
        rec['handBeforeFaceSteps'] = {'L': [], 'R': []}          # the steps at which a point of the hand stands before his face
        rec['handInHeadM'] = {'L': 0.0, 'R': 0.0}                # the deepest point of each hand inside the mesh of his head
        rec['handInHeadPoints'] = {'L': 0, 'R': 0}               # the most points of the hand deeper than 0.002 m in it at one step
        rec['handInHeadSteps'] = {'L': [], 'R': []}              # the steps at which a point of the hand stands deeper than that
        rec['touch'] = {}                                        # one part in another: [deepest m, most points deeper than 0.002 m at one step, most crossing faces at one step, the step of the deepest, steps with either]
        rec['wristBendDeg'] = {'L': 0.0, 'R': 0.0}               # the most the hand bends off the forearm's line
        rec['forearmTurnDeg'] = {'L': [0.0, 0.0], 'R': [0.0, 0.0]}   # the least and the most turn of the hand round the forearm's line, from the build pose
        deep_up = 0.0
        for istep, (v, held) in enumerate(steps):
            key = v.tobytes()
            if key not in cache:
                Q, info = solve(v)
                apply(G, Q)
                for k, sd in enumerate(('_L', '_R')):
                    fk_err = max(fk_err, (arm.pose.bones['hand' + sd].matrix.translation - Vector(info['wrist'][k])).length)
                S['where'] = {}
                ev = _eval(G)
                m = _measure(G, ev)
                m['solid'] = _measure_solid(G, ev)
                m['face'] = _measure_face(v, ev)
                m['head'] = _measure_head(v, ev)
                m['touch'] = _measure_touch(G, v, ev)
                cachew[key] = dict(S['where'])
                cache[key] = (Q, info, m)
            Q, info, m = cache[key]
            qs.append(Q)
            for k, (g, n) in m['layers'].items():
                rec['layersWorstM'] = min(rec['layersWorstM'], g)
                rec['layerPointsThrough'] = max(rec['layerPointsThrough'], n)
                w = worst_layers.setdefault(k, [0.0, 0, ''])
                if g < w[0]:
                    worst_layers[k] = [g, max(n, w[1]), name]
                    where_layers[k] = cachew[key].get(k)
                elif n > w[1]:
                    w[1] = n
            for k, (dpt, n, at) in m['through'].items():
                rec['throughWorstM'] = max(rec.get('throughWorstM', 0.0), round(dpt, 4))
                rec['throughPoints'] = max(rec.get('throughPoints', 0), n)
                w = worst_through.setdefault(k, [0.0, 0, '', None])
                if dpt > w[0]:
                    worst_through[k] = [round(dpt, 4), max(n, w[1]), name, at]
                elif n > w[1]:
                    w[1] = n
            for k, (dpt, n) in m['table'].items():
                if dpt > rec['tableWorstM']:
                    rec['tableWorstM'] = dpt
                    rec['tableWorstIn'] = k + (' at ' + held if held else ' between two poses')
                rec['tablePointsIn'] = max(rec['tablePointsIn'], n)
                w = worst_table.setdefault(k, [0.0, 0, ''])
                if dpt > w[0]:
                    worst_table[k] = [dpt, max(n, w[1]), name]
            for c, (dt, nt, dl, nl) in m['solid'].items():
                if c == 'upperSleeve' and dt > deep_up:               # the first step at which the upper sleeve stands deepest
                    deep_up, rec['upperSleeveDeepestStep'] = dt, istep
                rec['inTrunkM'][c] = max(rec['inTrunkM'][c], round(dt, 4))
                rec['inTrunkPoints'][c] = max(rec['inTrunkPoints'][c], nt)
                rec['inThighM'][c] = max(rec['inThighM'][c], round(dl, 4))
                rec['inThighPoints'][c] = max(rec['inThighPoints'][c], nl)
                w = worst_solid.setdefault(c, {'trunk': [0.0, 0, ''], 'thigh': [0.0, 0, '']})
                for part, dd, nn in (('trunk', dt, nt), ('thigh', dl, nl)):
                    if dd > w[part][0]:
                        w[part] = [round(dd, 4), max(nn, w[part][1]), name]
                    elif nn > w[part][1]:
                        w[part][1] = nn
            for sd, (ov, fc, share, om) in m['face'].items():
                rec['handCoversFaceShare'][sd] = round(max(rec['handCoversFaceShare'][sd], share), 3)
                rec['handOverMouthLineM'][sd] = round(max(rec['handOverMouthLineM'][sd], om), 4)
                if held and (istep == 0 or steps[istep - 1][1] != held):
                    rec['handCoversFaceAtHeld'][sd].append(round(share, 3))
                    rec['handOverMouthLineAtHeld'][sd].append(round(om, 4))
                rec['handOverChinLineM'][sd] = round(max(rec['handOverChinLineM'][sd], ov), 4)
                rec['handBeforeFaceM'][sd] = round(max(rec['handBeforeFaceM'][sd], fc), 4)
                if fc > 0.002:
                    rec['handBeforeFaceSteps'][sd].append(istep)
            for sd, (dh, nh) in m['head'].items():
                rec['handInHeadM'][sd] = round(max(rec['handInHeadM'][sd], dh), 4)
                rec['handInHeadPoints'][sd] = max(rec['handInHeadPoints'][sd], nh)
                if nh:
                    rec['handInHeadSteps'][sd].append(istep)
            for k, t in m['touch'].items():
                w = rec['touch'].setdefault(k, [0.0, 0, 0, istep, 0] + ([0.0] if len(t) > 3 else []))
                if t[0] > w[0]:
                    w[0], w[3] = round(t[0], 4), istep
                    if len(t) > 3:
                        w[5] = t[3]
                w[1], w[2] = max(w[1], t[1]), max(w[2], t[2])
                w[4] += int(t[1] > 0 or t[2] > 0)
            for k, sd in enumerate('LR'):
                rec['wristBendDeg'][sd] = round(max(rec['wristBendDeg'][sd], info['bend'][k]), 1)
                rec['forearmTurnDeg'][sd] = [round(min(rec['forearmTurnDeg'][sd][0], info['turn'][k]), 1), round(max(rec['forearmTurnDeg'][sd][1], info['turn'][k]), 1)]
            rec['reachShortM'] = max(rec['reachShortM'], max(info['short']))
            rec['wristMovedByTrunkRuleM'] = max(rec['wristMovedByTrunkRuleM'], max(info['moved']))
            if max(info['moved']) > 0:                             # which steps, how far, and whether a pose is held there
                rec.setdefault('wristMovedSteps', []).append([istep, round(max(info['moved']), 4), held or 'between two poses'])
        # the move's own mark: the same letters for two performances mean every step of the one is every step of the other
        slumped = any(abs(v[64]) > 1e-12 for v, _ in steps)      # a row with no slump keeps the moveSha it had before the key
        rec['moveSha'] = hashlib.sha256(b''.join(np.asarray(v if slumped else v[:64], dtype=np.float64).tobytes() for v, _ in steps)).hexdigest()[:12]
        if slumped:      # where the head's mount stands at each step against step 0 (mm down, mm forward), for a row that sinks
            h0 = _on_head(G['EYE'], *steps[0][0][0:3], steps[0][0][HIPS])
            rec['mountDownForwardMm'] = [[round(float(h0[2] - h[2]) * 1000, 1), round(float(h0[1] - h[1]) * 1000, 1)] for h in (_on_head(G['EYE'], *v[0:3], v[HIPS]) for v, _ in steps)]
        rec['held'] = [i for i, (v, held) in enumerate(steps) if held and (i == 0 or steps[i - 1][1] != held)]
        rec['heldNames'] = [steps[i][1] for i in rec['held']]
        # the step at which his hands meet the pile's edge (the lead, B108): from there the pile's own move is the engine's
        meets = [(i, n) for i, n in zip(rec['held'], rec['heldNames']) if n in ('pot_reach', 'pot_reach_one') or (n.startswith('potpush_') and n.endswith('_set'))]
        if meets:
            both = lambda n: n in ('pot_reach', 'potpush_you_set')
            hand = lambda n: ['sal_hold_L', 'sal_hold_R'] if both(n) else (['sal_hold_L'] if n == 'potpush_right_set' else ['sal_hold_R'])
            rec['handsMeetThePile'] = [{'step': int(i), 'seconds': round(i / S['hz'], 4), 'nodes': hand(n), 'pose': n} for i, n in meets]
        # Decision B97: the step at which each dealt card leaves his hand, the seat it goes to and the node it leaves from
        # the seats carry the engine's names (src/scenes/table/layout.ts SEATS); the cards count from 0 in the order dealt
        # FROM SAL'S CHAIR the man on his left is Donnie and the man on his right is Vince (src/core/world.ts: Sal at -z facing
        # the player, Vince at -x, Donnie at +x; his left hand is at +x). Until Dec 2, 2026, 5:25 PM MT the two names stood the
        # wrong way round here (found by the scene's owner on the bones: the hand at x +0.099 m where the record said Vince).
        seats = {'left': 'Donnie', 'player': 'You', 'right': 'Vince', 'self': 'Sal'}
        leaves = [(i, n) for i, n in zip(rec['held'], rec['heldNames']) if n.startswith('deal_') and n.split('_')[-1] in seats]
        if leaves:
            rec['dealsToSeats'] = len({n.split('_')[-1] for _, n in leaves})
            rec['cardLeaves'] = [{'card': k, 'step': int(i), 'seconds': round(i / S['hz'], 4), 'node': 'sal_hold_R',
                                  'to': seats[n.split('_')[-1]], 'pose': n} for k, (i, n) in enumerate(leaves)]
        if leaves and perf['id'] == 'sal.action.deal':
            # the round of four cards that the game plays five times (the engine's question, B112/B133): from the first step
            # of the held pose before the first card to the first step of the same pose after the last card; the steps
            # firstStep .. endStep - 1 are played `times` times, and the pose at endStep is the pose at firstStep
            first = max(i for i, n in zip(rec['held'], rec['heldNames']) if n == 'deck_hold' and i < leaves[0][0])
            end = min(i for i, n in zip(rec['held'], rec['heldNames']) if n == 'deck_hold' and i > leaves[-1][0])
            if steps[first][0].tobytes() != steps[end][0].tobytes():
                raise SystemExit(f"STOP: the round of {name} does not end in the pose it starts in (steps {first} and {end}); it cannot be played again from its start.")
            rec['round'] = {'firstStep': int(first), 'endStep': int(end), 'steps': int(end - first), 'seconds': round((end - first) / S['hz'], 4), 'times': 5}
        # the cards of his left hand (the lead, Dec 2, 2026, 11:00 AM MT): the file carries no cards. Where his left hand's fingers
        # leave the cards grip the cards are laid on the table by the move, and where they take the grip again he has them
        # again: the step, the node they leave or come back to, and the pose he goes to. The laying and the taking are the scene's.
        cgrip = np.asarray(pose_vec('home'))[19:34]
        inhand = [bool(np.allclose(np.asarray(v)[19:34], cgrip)) for v, _ in steps]
        nxt = lambda i: next((h for _, h in steps[i:] if h), '')
        down = [i for i in range(1, len(steps)) if inhand[i - 1] and not inhand[i]]
        up = [i for i in range(1, len(steps)) if inhand[i] and not inhand[i - 1]]
        if down:
            rec['cardsDown'] = [{'step': int(i), 'seconds': round(i / S['hz'], 4), 'node': 'sal_hold_L', 'pose': nxt(i)} for i in down]
            rec['cardsUp'] = [{'step': int(i), 'seconds': round(i / S['hz'], 4), 'node': 'sal_hold_L', 'pose': nxt(i)} for i in up]
        # the cigar (the lead, Dec 2, 2026; agreed with the scene's owner, 12:33 PM MT): the file carries no cigar; the scene
        # hangs the head's cigar on the hold node between the take and the return. A held pose takes the cigar when its
        # right hand holds at '@cigar'. A performance that takes it out has two runs of such poses: the take and the return.
        #   close: the second step of the take (the fingers close on it at his mouth; he has stood still one step)
        #   away:  the first step of the held pose after the take (the hand is away with it)
        #   back:  the second step of the return (the hand is back at the mouth and has stood still one step)
        #   leaves: the first step of the held pose after the return (the hand has left again)
        # No number here is typed by hand: all four are read from the beats.
        atc = [_hand_spec(n, 'R', set()).get('hold') == '@cigar' for n in rec['heldNames']]
        runs = [k for k in range(len(atc)) if atc[k] and (k == 0 or not atc[k - 1])]
        if runs:
            after = [next((j for j in range(k, len(atc)) if not atc[j]), None) for k in runs]
            if len(runs) != 2 or None in after:
                raise SystemExit(f"STOP: in {name} the right hand is at the cigar in {len(runs)} runs of held poses; the key 'cigar' needs a take and a return, each followed by a held pose.")
            mark = lambda k: {'step': int(rec['held'][k]), 'seconds': round(rec['held'][k] / S['hz'], 4), 'pose': rec['heldNames'][k]}

            def still(k):
                # the take and the return are marked at the SECOND step of the held pose: the trunk, and with it his head,
                # stands still from the step before, so the cigar changes hands while nothing moves (the scene's owner,
                # Dec 2, 2026, 1:01 PM MT: at the first step the head's own travel was 6.03 mm in the sips)
                i = int(rec['held'][k]) + 1
                if i >= len(steps) or steps[i][1] != rec['heldNames'][k] or steps[i][0].tobytes() != steps[i - 1][0].tobytes():
                    raise SystemExit(f"STOP: in {name} the pose {rec['heldNames'][k]} at the cigar is not held two steps; the key 'cigar' marks the second.")
                return {'step': i, 'seconds': round(i / S['hz'], 4), 'pose': rec['heldNames'][k]}
            rec['cigar'] = {'node': 'sal_hold_R', 'close': still(runs[0]), 'away': mark(after[0]), 'back': still(runs[1]), 'leaves': mark(after[1])}
        # which asked action of the game the performance shows (src/scenes/sal/character.ts, business), in the game's own
        # words, so that the scene picks by the word and never by a number; [] where it shows none of them
        rec['shows'] = list(perf.get('shows', []))
        # a piece of a chain (a TRIAL, the lead's M83, way B): which piece it is and for which seat (the engine's names), the
        # pose it starts from and ends in, and how many steps of its start pose it draws first (0: it joins the row before)
        if perf.get('chain'):
            rec['chain'] = dict(perf['chain'], startPose=perf.get('start', 'home'), endPose=perf['beats'][-1][0],
                                leadSteps=int(perf.get('lead', S['A']['rules']['leadSteps'])))
        if not all(isinstance(w, str) and w for w in rec['shows']):
            raise SystemExit(f"STOP: 'shows' of {name} must be a list of words.")
        for k in ('layersWorstM', 'tableWorstM', 'reachShortM', 'wristMovedByTrunkRuleM'):
            rec[k] = round(rec[k], 4)
        perfs.append((rec, qs, steps))
    _rest_pose(G)
    S['perfs'] = perfs
    need = G['C']['acting']['frequentActions']
    nmin = G['C']['acting']['actionVariantsMin']
    by_words = {i.split('.')[-1].replace('-', ' '): n for i, n in count.items()}
    # the ash: how far the hold point of the right hand stays from the ashtray's place when he reaches for it
    Q, info = solve(pose_vec('ash_reach'))
    apply(G, Q)
    hold = [o for o in bpy.data.objects if o.name == 'sal_hold_R'][0].matrix_world.translation
    ash = S['places']['@ashtray']
    ash_gap = float(math.hypot(hold.x - ash[0], hold.y - ash[1]))
    # the cigar in his fingers: where the hold node of the right hand stands when the fingers close on it (pose puff_reach),
    # against the cigar's middle and its mouth end (the cigar's own node), both read from the head file at build time
    # and carried by the head mount node to where the head is in this pose
    Q, info = solve(pose_vec('puff_reach'))
    apply(G, Q)
    hold = np.array([o for o in bpy.data.objects if o.name == 'sal_hold_R'][0].matrix_world.translation)
    hm = [o for o in bpy.data.objects if o.name == G['B']['headMount']['node']][0].matrix_world
    eye0 = Vector(G['EYE'])
    hk = float(G['B']['headMount'].get('scale', 1.0))                      # the places are measured on the head at its drawn
    cig = np.array(hm @ ((Vector(S['places']['@cigar']) - eye0) / hk))     # size and the node carries that size, so the node's
    mouth = np.array(hm @ ((Vector(S['places']['@cigarEnd']) - eye0) / hk))  # scale is taken out once: never scaled twice
    cigar_hold = {'from': S['cigarFrom'],
                  'holdNodeAt': [round(float(x), 4) for x in hold],
                  'cigarMiddleAt': [round(float(x), 4) for x in cig],
                  'cigarMouthEndAt': [round(float(x), 4) for x in mouth],
                  'holdFromCigarMiddleM': round(float(np.linalg.norm(hold - cig)), 4),
                  'holdFromMouthEndM': round(float(np.linalg.norm(hold - mouth)), 4),
                  'holdMinusMouthEnd (x his left, y back, z up)': [round(float(x), 4) for x in hold - mouth],
                  'headMovedByTheLeanM (the cigar middle in this pose against its place at no lean)': round(float(np.linalg.norm(cig - S['places']['@cigar'])), 4)}
    _rest_pose(G)
    S['record'] = {
        'cigarAtTheHoldNode (pose puff_reach, the frame the fingers close)': cigar_hold,
        'stepHz (config clock.puppetStepHz)': S['hz'],
        'performances': [r for r, _, _ in perfs],
        'count': len(perfs),
        'frequentActions (config acting.frequentActions)': {a: by_words.get(a, 0) for a in need},
        'variantsMin (config acting.actionVariantsMin)': nmin,
        'frequentActionsWithTooFew': [a for a in need if by_words.get(a, 0) < nmin],
        'notBuilt': A['notBuilt'],
        'layers (worst gap in metres over every step; negative means the inner point came out through its cover; points through by more than 1 mm; where)': {k: [round(v[0], 4), v[1], v[2]] for k, v in worst_layers.items()},
        'layerPointsWatched': {c['inner'] + ' under ' + c['outer']: int(len(c['idx'])) for c in S['cover']},
        'through (a watched inner point with no outer face over it and one behind it: deepest in metres, most points, in which action, the place of that point at rest)': worst_through,
        'layersWorstPointAtRest (x, y, z of the inner point at rest, metres)': where_layers,
        'table (deepest point inside the table stand-in, metres; points deeper than 2 mm; where)': {k: [round(v[0], 4), v[1], v[2]] for k, v in worst_table.items()},
        'tableStandIn': {'radiusM': S['tableR'], 'railTopZ': round(S['top'], 4), 'feltZ': S['felt'], 'feltRadiusM': S['feltR'], 'thickM': S['tableThick'],
                         'note': 'a plain disc: config seat.tableDiameterM and seat.tableHeightM (the felt), the rail rise and the felt radius copied from src/scenes/table/layout.ts into body.json; the thickness is this file\'s own number'},
        'armsInTrunk (deepest point of a hand, a lower sleeve or cuff, an upper sleeve inside the trunk solid and inside a thigh, metres; most points deeper than 2 mm; where. For the upper sleeve: deeper than at rest)': worst_solid,
        'armsInTrunkAtRest (deepest, metres: what the build itself sets into the trunk before any action)': {
            c: round(max([float(r[c].max()) for r in S['solid']['rest'].values() if c in r] or [0.0]), 4) for c in ARM_CLASSES},
        'armsInTrunkPointsWatched': {c: int(sum(len(cl[c]) for cl in S['solid']['pick'].values() if c in cl)) for c in ARM_CLASSES},
        'wristSolveErrorM (my bone arithmetic against Blender, worst over all steps)': round(fk_err, 6),
        'ashtrayGapM (hold point of the right hand to the ashtray place, on the plan, at his furthest reach)': round(ash_gap, 3),
        'cigarPlace': S['cigarFrom'],
        'stepsSolved': len(cache),
        'handInHeadTried': (S.get('headIn') or {}).get('tried', {}),
        'touchTried': (S.get('touch') or {}).get('tried', {}),
    }
    G['REC']['actions'] = S['record']


def pose_home(G, name='home'):
    Q, _ = solve(pose_vec(name))
    apply(G, Q)


def stills(G, shot, folder, size=300, most=6, cards=(), laid=()):
    B, C = G['B'], G['C']
    size = int(G['OPT'].get('stripSize', size))            # --stripSize=<pixels>: the side of each pose picture
    side = bool(G['OPT'].get('side'))                      # --side: each pose also from his right side (file side.NNN.png)
    fov = float(G['OPT'].get('stripFov', 40))              # --stripFov=<degrees>: a wider picture from the eye, for a hand that runs out of it
    side_m = float(G['OPT'].get('stripSideM', 1.7))        # --stripSideM=<metres>: how much the side picture shows, for the same
    st = os.path.join(folder, 'actions')
    os.makedirs(st, exist_ok=True)
    ey = -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])
    idx = {}
    done = {}
    only = G['OPT'].get('only')
    home_curl = np.asarray(pose_vec('home'))[19:34]
    for rec, qs, steps in S['perfs']:
        if only and not any(o in rec['name'] for o in only.split(',')):
            continue
        held = rec['held'][:-1] if len(rec['held']) > 1 else rec['held']       # the last is home again
        if len(held) > most:
            # each DIFFERENT pose once, at the step it is first held, before any pose is shown twice: a row that goes
            # to and fro between two poses used to be drawn as one of them only (the reviewers, strips 109 and 112)
            first, seen = [], set()
            for i in held:
                k = steps[i][0].tobytes()
                if k not in seen:
                    seen.add(k)
                    first.append(i)
            if len(first) > most:
                first = [first[round(i * (len(first) - 1) / (most - 1))] for i in range(most)]
            rest = [i for i in held if i not in first]
            while len(first) < most and rest:
                first.append(rest.pop(len(rest) // 2))
            held = sorted(first)
        shots = []
        for i in held:
            key = steps[i][0].tobytes()
            if key not in done:
                apply(G, qs[i])
                holds = bool(np.allclose(np.asarray(steps[i][0])[19:34], home_curl))   # his left hand in the cards grip
                for o in cards:
                    o.hide_render = not holds
                for o in laid:                             # his cards lie on the table while his left hand is off them
                    o.hide_render = holds
                f = f"pose.{len(done):03d}.png"
                shot(os.path.join(st, f), (0, ey, C['seat']['eyeHeightM']), (0, -0.25, 1.0), fov=fov, size=(size, size))
                if side:                                   # the camera of the seated side still: on his right, level, no depth
                    shot(os.path.join(st, 'side.' + f[5:]), (-6, -0.2, 0.8), (0, -0.2, 0.8), ortho=side_m, size=(size, size))
                done[key] = f
            shots.append({'step': i, 'pose': steps[i][1], 'file': done[key]})
            if side:
                shots[-1]['side'] = 'side.' + done[key][5:]
        idx[rec['name']] = shots
    json.dump(idx, open(os.path.join(st, 'index.json'), 'w'), indent=1)
    # --stepStills=<performance>:<step, 'deep' or 'moved'>[,...]  larger stills of one step from the player's eye, room.v1's own
    # camera numbers and a near one ('deep' is the step at which the upper sleeve stands deepest in the trunk; 'moved' is the step
    # at which the trunk rule moved a wrist the most, with the step before and the step after); for the one who checks a number by eye
    if G['OPT'].get('stepStills'):
        pv = math.radians(B['stills']['v1PitchDeg'])
        fs = C['formats']['seatStill']
        hfov = math.degrees(2 * math.atan(math.tan(math.radians(C['formats']['seatFovDegrees']) / 2) * fs['width'] / fs['height']))
        for spec in str(G['OPT']['stepStills']).split(','):
            pname, step = spec.split(':')
            for rec, qs, steps in S['perfs']:
                if rec['name'] != pname:
                    continue
                if step == 'deep':
                    which = [rec.get('upperSleeveDeepestStep', 0)]
                elif step == 'moved':                              # the step at which the trunk rule moved a wrist the most, the one before, the one after
                    m = max(rec.get('wristMovedSteps', [[0, 0, '']]), key=lambda t: t[1])[0]
                    which = [j for j in (m - 1, m, m + 1) if 0 <= j < len(qs)]
                else:
                    which = [int(step)]
                for i in which:
                    apply(G, qs[i])
                    for o in cards:
                        o.hide_render = not bool(np.allclose(np.asarray(steps[i][0])[19:34], home_curl))
                    for o in laid:
                        o.hide_render = bool(np.allclose(np.asarray(steps[i][0])[19:34], home_curl))
                    if step != 'moved':
                        shot(os.path.join(st, f'{pname}.step{i:03d}.v1.png'), (0, ey, C['seat']['eyeHeightM']),
                             (0, ey + math.cos(pv), C['seat']['eyeHeightM'] + math.sin(pv)), fov=hfov, size=(1360, round(1360 * fs['height'] / fs['width'])))
                    shot(os.path.join(st, f'{pname}.step{i:03d}.near.png'), (0, ey, C['seat']['eyeHeightM']), (0, -0.2, 1.08), fov=22, size=(1000, 1000) if step != 'moved' else (600, 600))
    for o in laid:
        o.hide_render = True
    pose_home(G)


# ---------------------------------------------------------------- into the glTF file
def after_export(G, glb):
    raw = open(glb, 'rb').read()
    magic, ver, total = struct.unpack('<III', raw[:12])
    jlen, jtype = struct.unpack('<II', raw[12:20])
    js = json.loads(raw[20:20 + jlen])
    blen, btype = struct.unpack('<II', raw[20 + jlen:28 + jlen])
    bin_ = bytearray(raw[28 + jlen:28 + jlen + blen])
    node = {n.get('name'): i for i, n in enumerate(js['nodes'])}
    js.setdefault('animations', [])
    hz = S['hz']

    def add(arr, typ):
        while len(bin_) % 4:
            bin_.append(0)
        off = len(bin_)
        bin_.extend(arr.astype('<f4').tobytes())
        js['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': arr.size * 4})
        acc = {'bufferView': len(js['bufferViews']) - 1, 'componentType': 5126, 'count': int(arr.shape[0]), 'type': typ}
        if typ == 'SCALAR':
            acc['min'], acc['max'] = [float(arr.min())], [float(arr.max())]
        js['accessors'].append(acc)
        return len(js['accessors']) - 1

    rest_q = {}
    for n in S['posed']:
        r = js['nodes'][node[n]].get('rotation', [0, 0, 0, 1])
        rest_q[n] = Quaternion((r[3], r[0], r[1], r[2]))
    keys_total = 0
    for rec, qs, steps in S['perfs']:
        # a key where the pose changes, and one on the last step so the length is the performance's
        ks = [0] + [i for i in range(1, len(steps)) if steps[i][0].tobytes() != steps[i - 1][0].tobytes()]
        if ks[-1] != len(steps) - 1:
            ks.append(len(steps) - 1)
        t = add(np.array([k / hz for k in ks]), 'SCALAR')
        anim = {'name': rec['name'], 'channels': [], 'samplers': []}
        for n in S['posed']:
            arr = []
            for k in ks:
                q = rest_q[n] @ qs[k][n]
                arr.append([q.x, q.y, q.z, q.w])
            a = add(np.array(arr), 'VEC4')
            anim['samplers'].append({'input': t, 'output': a, 'interpolation': 'STEP'})
            anim['channels'].append({'sampler': len(anim['samplers']) - 1, 'target': {'node': node[n], 'path': 'rotation'}})
        js['animations'].append(anim)
        rec['keys'] = len(ks)
        keys_total += len(ks)
    while len(bin_) % 4:
        bin_.append(0)
    js['buffers'][0]['byteLength'] = len(bin_)
    jb = json.dumps(js, separators=(',', ':')).encode()
    jb += b' ' * ((4 - len(jb) % 4) % 4)
    out = struct.pack('<III', magic, ver, 12 + 8 + len(jb) + 8 + len(bin_)) + struct.pack('<II', len(jb), jtype) + jb + struct.pack('<II', len(bin_), btype) + bytes(bin_)
    open(glb, 'wb').write(out)
    G['REC']['export']['bytes'] = len(out)
    G['REC']['actions']['inTheFile'] = check_file(glb, hz)
    G['REC']['actions']['inTheFile']['keysWritten'] = keys_total


def check_file(glb, hz):
    """Read the file back: every animation's keys on the step grid, every sampler STEP, no key on the neck or the head."""
    raw = open(glb, 'rb').read()
    jlen = struct.unpack('<I', raw[12:16])[0]
    js = json.loads(raw[20:20 + jlen])
    bin_ = raw[28 + jlen:]
    names = [n.get('name') for n in js['nodes']]
    off_grid, not_step, on_neck_head, worst = 0, 0, 0, 0.0
    longest = 0.0
    for a in js.get('animations', []):
        for s in a['samplers']:
            if s['interpolation'] != 'STEP':
                not_step += 1
            acc = js['accessors'][s['input']]
            bv = js['bufferViews'][acc['bufferView']]
            t = np.frombuffer(bin_, '<f4', acc['count'], bv.get('byteOffset', 0) + acc.get('byteOffset', 0)).astype(float)
            e = np.abs(t * hz - np.round(t * hz))
            worst = max(worst, float(e.max()))
            off_grid += int((e > 1e-3).sum())
            longest = max(longest, float(t.max()))
        for c in a['channels']:
            if names[c['target']['node']] in ('neck', 'head'):
                on_neck_head += 1
    # the node the head hangs from: its place and its axes in the file at rest, worked out up the chain of its parents
    parent = {}
    for i, n in enumerate(js['nodes']):
        for c in n.get('children', []):
            parent[c] = i

    def local(n):
        m = np.eye(4)
        if 'matrix' in n:
            return np.array(n['matrix'], float).reshape(4, 4).T
        x, y, z, w = n.get('rotation', [0, 0, 0, 1])
        m[:3, :3] = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
        m[:3, :3] = m[:3, :3] * np.array(n.get('scale', [1, 1, 1]))
        m[:3, 3] = n.get('translation', [0, 0, 0])
        return m

    def world(i):
        m = local(js['nodes'][i])
        while i in parent:
            i = parent[i]
            m = local(js['nodes'][i]) @ m
        return m
    mount = {}
    for nm in ('sal_head_mount', 'sal_hold_L', 'sal_hold_R'):
        if nm in names:
            i = names.index(nm)
            mw = world(i)
            mount[nm] = {'under': names[parent[i]] if i in parent else None, 'at (file axes: x his left, y up, z the way he faces)': [round(float(v), 4) for v in mw[:3, 3]]}
            if nm == 'sal_head_mount':
                # the node's scale (the head's one number, body.json headMount.scale) is read off the file first; the turn is what is left
                sc3 = np.linalg.norm(mw[:3, :3], axis=0)
                mount[nm]['scale (read from the file: the head hangs under it at scale 1 and is drawn this much larger)'] = [round(float(v), 6) for v in sc3]
                mount[nm]['axesOffTheFileAxes (largest number of its turn minus the unit turn)'] = round(float(np.abs(mw[:3, :3] / sc3 - np.eye(3)).max()), 6)
    return {'nodes': mount, 'animations': len(js.get('animations', [])), 'samplers': sum(len(a['samplers']) for a in js.get('animations', [])),
            'samplersNotStep': not_step, 'keysOffTheStepGrid': off_grid, 'worstOffGridInSteps': round(worst, 6),
            'channelsOnNeckOrHead': on_neck_head, 'longestSeconds': round(longest, 3),
            'names': [a['name'] for a in js.get('animations', [])]}

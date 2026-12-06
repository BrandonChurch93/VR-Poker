"""Vince's seated and table actions: solved from actions.json, verified for reach & table clearance,
and written as STEP-keyed glTF animations directly into vince-body.{film,rough}.glb.

Zero keys on `neck` or `head` (driven live by faceAt / applyBody).
"""
import json
import math
import os
import struct
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

FINGERS = ['index', 'middle', 'ring', 'little', 'thumb']
S = {}


def _unit(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else np.array([0.0, -1.0, 0.0])


def _places(G):
    """Map room places (src/scenes/table/layout.ts) into Vince's local Blender frame.
    Vince sits at [-0.859, 0.0] facing +X ([1, 0]).
    Local Blender X = -room_z (his own left), Local Blender Y = -(room_x + 0.859) (forward is -Y).
    """
    src = G['B']['sources']
    top = G['TABLE_Z'] + src['railRiseM']
    sx, sz = src['seatPlaceRoom']
    out = {}
    for k, (rx, rz) in src['places'].items():
        short = '@' + k.split('.')[0]
        out[short] = np.array([-(rz - sz), -(rx - sx), top])
    # Bet line directly in front of Vince (0.16 m from center toward Vince)
    out['@betline'] = np.array([0.0, -(0.0 - sx) + src['lineRadiusM'], top])
    # Rail directly in front of Vince (table edge at r=0.60 m -> 0.259 m ahead of seat)
    out['@rail'] = np.array([0.0, -(G['TABLE_R'] - abs(sx)), top + 0.015])
    # Mouth / chin for sip
    eye = np.array(G['EYE'])
    out['@mouth'] = eye + np.array([0.0, -0.095, -0.105])
    # Inside left jacket pocket (for top-up money)
    out['@pocket'] = np.array([0.06, -0.13, G['EYE'][2] - 0.44])
    return out, top


def _curls(grip):
    g = S['A']['grips'][grip]
    # A grip may tell the thumb's first bone a turn of its own besides the curl: `thumbTurn`
    # [about the bone's length, about the bone's local Z], degrees. With none the thumb only curls
    # about its local X, as before, and every clip that does not hold the glass is built as it was.
    tt = np.asarray(g.get('thumbTurn', [0.0, 0.0]), float)
    return np.concatenate([np.array([g.get(f, g['all']) for f in FINGERS], float).reshape(-1), tt])


def _pose_spec(name):
    P = S['A']['poses'][name]
    out = _pose_spec(P['base']) if 'base' in P else {
        'lean': 0.0, 'side': 0.0, 'twist': 0.0,
        'shrug': [0.0, 0.0], 'hipLift': 0.0,
        'L': {}, 'R': {},
    }
    for k in ('lean', 'side', 'twist', 'shrug', 'hipLift'):
        if k in P:
            out[k] = P[k]
    for sd in ('L', 'R'):
        if sd in P:
            merged = dict(out[sd])
            if P[sd] == 'mirror':
                other = out['L' if sd == 'R' else 'R']
                merged = {k: ([-v[0], v[1], v[2]] if isinstance(v, list) and len(v) == 3 else v) for k, v in other.items()}
            else:
                # A pose that writes its own place on a base told by the rim is no longer told by the rim.
                if 'at' in P[sd] and 'rim' not in P[sd]:
                    merged.pop('rim', None)
                merged.update(P[sd])
            out[sd] = merged
    return out


def _hand_by_rim(name, sd, h):
    """The hand's `at`, `dir`, `palm` that carry the glass to where the pose's `rim` tells it (B1266, B1344 (2)).

    The glass goes stiff with the hand from the pose `grab`, where it stands upright with its middle at
    `glassRestM` (his build frame: x his left, -y forward, z up). In this pose it is turned about its own axis by
    `spinDeg` (counter-clockwise seen from above) and then tipped toward him by `tiltDeg`. Its place is told one
    of two ways: `lips` names a sip, and the rim's lowest point is set on that sip's `lipsM`, read for this build's
    level from the file `--lips` names (src/scenes/men/lips.measured.json, made by `npm run men:holds`; never a
    written number); or `middleM` gives the glass's middle on the way there.
    """
    rim = h['rim']
    G = S['G']
    level = G['LEVEL']
    radius, half = float(rim['rimRadiusM']), float(rim['halfHeightM'])
    t, sp = math.radians(float(rim['tiltDeg'])), math.radians(float(rim['spinDeg']))
    turn = Matrix.Rotation(-t, 3, 'X') @ Matrix.Rotation(sp, 3, 'Z')
    axis = np.array([0.0, math.sin(t), math.cos(t)])
    rec = {'hand': sd, 'level': level, 'tiltDeg': float(rim['tiltDeg']), 'spinDeg': float(rim['spinDeg'])}
    if 'lips' in rim:
        path = G['OPT'].get('lips')
        if not path or path is True or not os.path.exists(path):
            raise RuntimeError(f"pose {name}: its hand is told by the rim and needs --lips=<src/scenes/men/lips.measured.json>; make it with `npm run men:holds`")
        lips = np.array(json.load(open(path))['Vince'][level]['sips'][rim['lips']]['lipsM'], float)
        low = radius * np.array([0.0, math.cos(t), -math.sin(t)])  # from the rim's middle to its lowest point
        middle = lips - low - axis * half
        rec['lipsM'] = [float(x) for x in lips]
    else:
        middle = np.asarray(rim['middleM'], float)
    grab = dict(_pose_spec(rim['grab'])[sd])
    if 'rim' in grab:
        raise RuntimeError(f"pose {name}: its grab {rim['grab']} is itself told by the rim")
    g_at, g_dir, g_palm, _, _ = _resolve_hand(grab)
    rest = np.asarray(rim['glassRestM'], float)
    rot = lambda v: np.array(turn @ Vector([float(x) for x in v]), float)
    out = {
        'at': [round(float(x), 5) for x in middle + rot(g_at - rest)],
        'dir': [round(float(x), 5) for x in rot(g_dir)],
        'palm': [round(float(x), 5) for x in rot(g_palm)],
    }
    S['rim'][name] = {**rec, 'glassMiddleM': [round(float(x), 5) for x in middle], **out}
    return out


def _resolve_hand(h, name=None, sd=None):
    if 'rim' in h:
        h = {k: v for k, v in h.items() if k not in ('at', 'off', 'dir', 'palm', 'rim')} | _hand_by_rim(name, sd, h)
    if 'at' in h:
        t = h['at']
        pos = S['places'][t].copy() if isinstance(t, str) else np.asarray(t, float)
    else:
        pos = np.array([0.16, -0.34, S['top'] + 0.06])
    if 'off' in h:
        pos = pos + np.asarray(h['off'], float)
    d = _unit(h.get('dir', [0.0, -1.0, 0.0]))
    pn = np.asarray(h.get('palm', [0.0, 0.0, -1.0]), float)
    pn = _unit(pn - np.dot(pn, d) * d)
    elb = np.asarray(h.get('elbow', [0.35, -0.10, -0.45]), float)
    curls = _curls(h.get('grip', 'rest'))
    return pos, d, pn, elb, curls


def pose_vec(name):
    if name in S['vec']:
        return S['vec'][name]
    raw = S['A']['poses'].get(name, {})
    if 'between' in raw:
        # A pose told as a share of the way from one pose to another, as a clip's own step between them would
        # stand, with the right wrist lifted by `liftRightM` (Vince's sip_in, Dec 6, 2026: the step midway from
        # sip_way_2 to sip_grab stood with the little finger's tip under the table's top once the grab took the
        # hold the lips' step fits; the hold itself is not moved).
        a, b, t = raw['between']
        vec = pose_vec(a) * (1.0 - float(t)) + pose_vec(b) * float(t)
        vec[37] += float(raw.get('liftRightM', 0.0))
        # The pose's own `lean` is the number it is drawn at (leanNote; tests/men.lean.test.ts reads it): it must
        # be the blend's.
        if abs(float(raw.get('lean', vec[0])) - float(vec[0])) > 1e-6:
            raise ValueError(f"{name}: its lean is written {raw.get('lean')} and the blend's is {float(vec[0])}")
        S['vec'][name] = vec
        return vec
    sp = _pose_spec(name)
    L_pos, L_d, L_pn, L_elb, L_c = _resolve_hand(sp['L'], name, 'L')
    R_pos, R_d, R_pn, R_elb, R_c = _resolve_hand(sp['R'], name, 'R')
    vec = np.concatenate([
        [sp['lean'], sp['side'], sp['twist'], sp['shrug'][0], sp['shrug'][1], sp['hipLift']],
        L_pos, L_d, L_pn, L_elb, L_c,
        R_pos, R_d, R_pn, R_elb, R_c,
    ])
    S['vec'][name] = vec
    return vec


def _rot_mat(axis, deg):
    return Matrix.Rotation(math.radians(deg), 3, Vector(axis))


def _solve_2bone_ik(p0, target, L1, L2, pole_dir):
    """Analytical 2-bone IK returning elbow position p1."""
    dvec = target - p0
    dist = float(np.linalg.norm(dvec))
    max_r = (L1 + L2) * 0.992
    min_r = abs(L1 - L2) + 0.02
    d_clamped = min(max(dist, min_r), max_r)
    u = dvec / dist if dist > 1e-6 else np.array([0.0, -1.0, 0.0])
    # Law of cosines
    cos_a = (L1 * L1 + d_clamped * d_clamped - L2 * L2) / (2 * L1 * d_clamped)
    cos_a = min(max(cos_a, -1.0), 1.0)
    sin_a = math.sqrt(max(0.0, 1.0 - cos_a * cos_a))
    pole = np.asarray(pole_dir, float)
    pole = pole - np.dot(pole, u) * u
    if np.linalg.norm(pole) < 1e-6:
        pole = np.array([0.0, 1.0, -1.0])
        pole = pole - np.dot(pole, u) * u
    pole = _unit(pole)
    p1 = p0 + u * (L1 * cos_a) + pole * (L1 * sin_a)
    p2 = p0 + u * d_clamped
    return p1, p2, max(0.0, dist - max_r)


def _quat_from_bone_vecs(rest_y, rest_z, target_y, target_z):
    """Build world rotation matrix aligning rest bone (Y=axis, Z=roll) to target (Y, Z)."""
    ry = _unit(rest_y)
    rz = _unit(rest_z - np.dot(rest_z, ry) * ry)
    rx = np.cross(ry, rz)
    R0 = np.column_stack([rx, ry, rz])

    ty = _unit(target_y)
    tz = target_z - np.dot(target_z, ty) * ty
    if np.linalg.norm(tz) < 1e-6:
        tz = rz - np.dot(rz, ty) * ty
    tz = _unit(tz)
    tx = np.cross(ty, tz)
    R1 = np.column_stack([tx, ty, tz])
    return Matrix((R1 @ R0.T).tolist()).to_quaternion()


def _init_rig(G):
    ao = G['ARMO']
    arm = ao.data
    rest = {}
    for b in arm.bones:
        m = b.matrix_local
        rest[b.name] = {
            'head': np.array(m.translation, float),
            'tail': np.array(b.tail_local, float),
            'mat3': m.to_3x3(),
            'parent': b.parent.name if b.parent else None,
        }
    S['rest'] = rest
    # Posed bones (everything EXCEPT neck and head!)
    S['posed'] = [b.name for b in arm.bones if b.name not in ('neck', 'head')]


def solve(vec):
    """Solve all posed bones' local pose-space quaternions from pose vector."""
    rest = S['rest']
    lean, side, twist, shL, shR, hip_lift = vec[:6]
    hands = [
        ('_L', 1.0, vec[6:35]),
        ('_R', -1.0, vec[35:64]),
    ]

    # World rotations of spine chain
    world_q = {}
    world_head = {}

    def set_bone_local(name, local_q):
        p = rest[name]['parent']
        if p is None:
            world_head[name] = rest[name]['head'].copy()
            # Parent world rot is identity
            R_rest = rest[name]['mat3'].to_quaternion()
            world_q[name] = R_rest @ local_q @ R_rest.inverted()
        else:
            p_q = world_q[p]
            rel = rest[name]['head'] - rest[p]['head']
            world_head[name] = world_head[p] + np.array(p_q @ Vector(rel), float)
            R_rest = rest[name]['mat3'].to_quaternion()
            world_q[name] = p_q @ (R_rest @ local_q @ R_rest.inverted())

    def world_delta_to_local(name, world_delta_q):
        """Given desired world rotation delta on bone `name` (relative to rest orientation),
        compute Blender pose_bone local rotation_quaternion."""
        p = rest[name]['parent']
        p_q = world_q[p] if p else Quaternion()
        # World bone matrix = world_delta_q @ rest_mat3 = p_q @ rest_mat3 @ local_q
        # => local_q = rest_mat3^-1 @ p_q^-1 @ world_delta_q @ rest_mat3
        R_rest = rest[name]['mat3'].to_quaternion()
        return R_rest.inverted() @ p_q.inverted() @ world_delta_q @ R_rest

    # Spine distribution across hips, spine_1, spine_2, chest.
    # Vince faces -Y and +Z is up, so a positive turn about +X carries his spine FORWARD, toward the table.
    # Until the lead's rulings B607 (2), B611 and B614 (Dec 5, 2026) these four lines turned by -lean, so a
    # positive lean was drawn leaning back. A pose's `lean` is now the angle drawn, in degrees, positive
    # toward the table (actions.json, leanNote).
    q_hips = Quaternion((1, 0, 0), math.radians(lean * 0.15))
    q_s1 = Quaternion((1, 0, 0), math.radians(lean * 0.30)) @ Quaternion((0, 1, 0), math.radians(side * 0.35)) @ Quaternion((0, 0, 1), math.radians(twist * 0.30))
    q_s2 = Quaternion((1, 0, 0), math.radians(lean * 0.30)) @ Quaternion((0, 1, 0), math.radians(side * 0.35)) @ Quaternion((0, 0, 1), math.radians(twist * 0.35))
    q_ch = Quaternion((1, 0, 0), math.radians(lean * 0.25)) @ Quaternion((0, 1, 0), math.radians(side * 0.30)) @ Quaternion((0, 0, 1), math.radians(twist * 0.35))

    Q = {}
    cum = Quaternion()
    for bname, dq in (('hips', q_hips), ('spine_1', q_s1), ('spine_2', q_s2), ('chest', q_ch)):
        cum = dq @ cum
        lq = world_delta_to_local(bname, cum)
        Q[bname] = lq
        set_bone_local(bname, lq)

    # Legs stay grounded / seated (extend slightly if hip_lift > 0 for stand-up)
    for sd in ('_L', '_R'):
        thigh_ext = math.radians(hip_lift * 68.0)
        shin_ext = math.radians(-hip_lift * 68.0)
        for bname, deg in ((f'thigh{sd}', thigh_ext), (f'shin{sd}', shin_ext), (f'foot{sd}', 0.0)):
            lq = Quaternion((1, 0, 0), deg)
            Q[bname] = lq
            set_bone_local(bname, lq)

    # Arms + hands + fingers
    reach_err = 0.0
    min_hand_z = 9.0
    for sd, sx, hvec in hands:
        target = hvec[0:3]
        h_dir = _unit(hvec[3:6])
        h_pn = _unit(hvec[6:9])
        elb_pole = hvec[9:12]
        curls = hvec[12:27]
        thumb_turn = hvec[27:29]
        shrug_deg = shL if sd == '_L' else shR

        # Shoulder shrug
        sh_name = f'shoulder{sd}'
        q_sh_w = Quaternion((0, 1, 0), math.radians(-sx * shrug_deg)) @ world_q['chest']
        lq_sh = world_delta_to_local(sh_name, q_sh_w)
        Q[sh_name] = lq_sh
        set_bone_local(sh_name, lq_sh)

        # Solve 2-bone IK from upper_arm head to target wrist
        ua_name = f'upper_arm{sd}'
        fa_name = f'forearm{sd}'
        ha_name = f'hand{sd}'

        p_sh = world_head[sh_name] + np.array(world_q[sh_name] @ Vector(rest[ua_name]['head'] - rest[sh_name]['head']), float)
        L1 = float(np.linalg.norm(rest[fa_name]['head'] - rest[ua_name]['head']))
        L2 = float(np.linalg.norm(rest[ha_name]['head'] - rest[fa_name]['head']))

        p_el, p_wr, err = _solve_2bone_ik(p_sh, target, L1, L2, elb_pole)
        reach_err = max(reach_err, err)
        min_hand_z = min(min_hand_z, float(p_wr[2]))

        # Upper arm orientation: pure minimum-twist swing from shoulder (zero shoulder candy-wrapper twist!)
        ua_rest_y = Vector(rest[ua_name]['tail'] - rest[ua_name]['head']).normalized()
        ua_parent_y = (world_q[sh_name] @ ua_rest_y).normalized()
        ua_target_y = Vector(p_el - p_sh).normalized()
        q_ua_w = ua_parent_y.rotation_difference(ua_target_y) @ world_q[sh_name]
        lq_ua = world_delta_to_local(ua_name, q_ua_w)
        Q[ua_name] = lq_ua
        set_bone_local(ua_name, lq_ua)

        # Forearm orientation: pure minimum-twist hinge from upper arm (zero elbow candy-wrapper twist!)
        fa_rest_y = Vector(rest[fa_name]['tail'] - rest[fa_name]['head']).normalized()
        fa_parent_y = (world_q[ua_name] @ fa_rest_y).normalized()
        fa_target_y = Vector(p_wr - p_el).normalized()
        q_fa_w = fa_parent_y.rotation_difference(fa_target_y) @ world_q[ua_name]
        lq_fa = world_delta_to_local(fa_name, q_fa_w)
        Q[fa_name] = lq_fa
        set_bone_local(fa_name, lq_fa)

        # Hand orientation
        ha_rest_y = rest[ha_name]['tail'] - rest[ha_name]['head']
        ha_rest_z = np.array(rest[ha_name]['mat3'] @ Vector((0, 0, 1)), float)
        q_ha_w = _quat_from_bone_vecs(ha_rest_y, ha_rest_z, h_dir, h_pn)
        lq_ha = world_delta_to_local(ha_name, q_ha_w)
        Q[ha_name] = lq_ha
        set_bone_local(ha_name, lq_ha)

        # Fingers (curl around local bone X axis toward palm)
        for fi, fname in enumerate(FINGERS):
            for seg in range(3):
                bname = f'{fname}_{seg + 1}{sd}'
                deg = float(curls[fi * 3 + seg])
                lq_f = Quaternion((1, 0, 0), math.radians(deg))
                if fname == 'thumb' and seg == 0:
                    lq_f = Quaternion((0, 1, 0), math.radians(float(thumb_turn[0]))) @ Quaternion((0, 0, 1), math.radians(float(thumb_turn[1]))) @ lq_f
                Q[bname] = lq_f
                set_bone_local(bname, lq_f)

    return Q, {'reachErrM': round(reach_err, 4), 'minWristZ': round(min_hand_z, 4)}


def apply(G, Q):
    ao = G['ARMO']
    for name, q in Q.items():
        pb = ao.pose.bones[name]
        pb.rotation_mode = 'QUATERNION'
        pb.rotation_quaternion = q
    bpy.context.view_layer.update()


def _rest_pose(G):
    ao = G['ARMO']
    for pb in ao.pose.bones:
        pb.rotation_mode = 'QUATERNION'
        pb.rotation_quaternion = Quaternion()
        pb.location = Vector((0, 0, 0))
    bpy.context.view_layer.update()


def _expand_perf(perf):
    """Expand a list of beats [(pose_name, move_steps, hold_steps), ...] into step vectors."""
    steps = []
    held = []
    prev_vec = pose_vec('home')
    for beat in perf['beats']:
        pose_name, move_n, hold_n = beat[0], beat[1], beat[2]
        # A fourth number paces the move by equal steps (the sips and the top up, B1091 (2)): the share of its
        # first and of its last step against each step between (1: every step the same; 0.5: half a step in and
        # half a step out). With none the move is the smooth step curve, as before.
        ends = float(beat[3]) if len(beat) > 3 else None
        tgt = pose_vec(pose_name)
        for k in range(1, move_n + 1):
            t = k / move_n
            if ends is None or move_n < 3:
                # Smooth ease-out step curve
                u = t * t * (3 - 2 * t)
            else:
                u = min(1.0, (ends + min(k - 1, move_n - 2) + (ends if k == move_n else 0.0)) / (2 * ends + move_n - 2))
            steps.append((prev_vec * (1 - u) + tgt * u, pose_name))
        held.append(len(steps) - 1 if steps else 0)
        for _ in range(hold_n):
            steps.append((tgt.copy(), pose_name))
        prev_vec = tgt
    if not steps:
        steps = [(pose_vec('home'), 'home')]
        held = [0]
    return steps, held


def run(G):
    A = json.load(open(G['OPT']['actions']))
    S['A'] = A
    S['hz'] = G['C']['clock']['puppetStepHz']
    S['places'], S['top'] = _places(G)
    S['vec'] = {}
    S['G'] = G
    S['rim'] = {}
    _init_rig(G)

    perfs = []
    worst_reach = 0.0
    steps_total = 0
    for perf in A['performances']:
        steps, held = _expand_perf(perf)
        qs = []
        p_reach = 0.0
        for v, _ in steps:
            q, info = solve(v)
            qs.append(q)
            p_reach = max(p_reach, info['reachErrM'])
            worst_reach = max(worst_reach, info['reachErrM'])
        steps_total += len(steps)
        rec = {
            'name': perf['name'],
            'steps': len(steps),
            'seconds': round((len(steps) - 1) / S['hz'], 3),
            'held': held,
            'worstReachErrM': round(p_reach, 4),
        }
        perfs.append((rec, qs, steps))

    S['perfs'] = perfs
    _rest_pose(G)
    S['record'] = {
        'stepHz': S['hz'],
        'count': len(perfs),
        'stepsSolved': steps_total,
        'worstReachErrM': round(worst_reach, 4),
        'performances': [r for r, _, _ in perfs],
        # The poses whose hand was told by the glass's rim: what each was aimed at and the hand solved from it.
        'byRim': S['rim'],
    }
    G['REC']['actions'] = S['record']


def pose_home(G, name='home'):
    Q, _ = solve(pose_vec(name))
    apply(G, Q)


def stills(G, shot, folder, size=360):
    os.makedirs(folder, exist_ok=True)
    showcase = [
        ('rest', 'home'),
        ('look_cards', 'look_cards'),
        ('push_bet', 'bet_push'),
        ('check_knock', 'knock_down'),
        ('fold', 'fold_push'),
        ('sip', 'sip_mouth'),
        ('laugh', 'laugh_peak'),
        ('lean_back', 'lean_back'),
        ('shoot_cuffs', 'shoot_cuffs'),
    ]
    out_idx = []
    for tag, pname in showcase:
        Q, _ = solve(pose_vec(pname))
        apply(G, Q)
        fn = f'action_{tag}.png'
        shot(os.path.join(folder, fn), (-0.78, -1.68, 1.24), (0.0, -0.18, 1.02), fov=40, size=(size, size))
        out_idx.append({'tag': tag, 'pose': pname, 'file': fn})
    json.dump(out_idx, open(os.path.join(folder, 'index.json'), 'w'), indent=2)
    pose_home(G)


def after_export(G, glb):
    raw = open(glb, 'rb').read()
    magic, ver, _ = struct.unpack('<III', raw[:12])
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
        ks = [0] + [i for i in range(1, len(steps)) if not np.allclose(steps[i][0], steps[i - 1][0], atol=1e-6)]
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
    out = (
        struct.pack('<III', magic, ver, 12 + 8 + len(jb) + 8 + len(bin_))
        + struct.pack('<II', len(jb), jtype)
        + jb
        + struct.pack('<II', len(bin_), btype)
        + bytes(bin_)
    )
    open(glb, 'wb').write(out)
    G['REC']['export']['bytes'] = len(out)
    G['REC']['actions']['inTheFile'] = check_file(glb, hz)
    G['REC']['actions']['inTheFile']['keysWritten'] = keys_total


def check_file(glb, hz):
    raw = open(glb, 'rb').read()
    jlen = struct.unpack('<I', raw[12:16])[0]
    js = json.loads(raw[20:20 + jlen])
    bin_ = raw[28 + jlen:]
    names = [n.get('name') for n in js['nodes']]
    off_grid, not_step, on_neck_head, worst = 0, 0, 0, 0.0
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
        for c in a['channels']:
            if names[c['target']['node']] in ('neck', 'head'):
                on_neck_head += 1
    return {
        'animations': len(js.get('animations', [])),
        'offGrid': off_grid,
        'notStep': not_step,
        'onNeckOrHead': on_neck_head,
        'worstGridErrSteps': round(worst, 6),
    }

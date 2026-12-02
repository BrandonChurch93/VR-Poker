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
import json
import math
import os
import struct
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

FINGERS = ['index', 'middle', 'ring', 'little', 'thumb']
NV = 7 + 2 * 27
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
    # the cigar: measured on the head builder's file at build time
    eye = np.array(G['EYE'])
    cig = [o for o in G['HEAD_OBJS'] if o.name.split('.')[0] == 'cigar']
    if cig:
        o = cig[0]
        root = G['HEAD_ROOTS'][0].matrix_world.translation
        co = np.array([o.matrix_world @ v.co - root for v in o.data.vertices])
        out['@cigar'] = eye + (co.min(0) + co.max(0)) / 2
        out['@mouth'] = eye + np.array([0.0, co[:, 1].max(), (co[:, 2].min() + co[:, 2].max()) / 2])
        S['cigarFrom'] = 'MEASURED on the head file at build time'
    else:
        out['@cigar'] = eye + np.array([0.03, -0.12, -0.085])
        out['@mouth'] = eye + np.array([0.0, -0.09, -0.085])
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
        if 'hold' in own:
            out.pop('at', None)
            if 'off' not in own:
                out.pop('off', None)
        out.update(own)
    return out


def _spine_spec(name):
    P = S['A']['poses'][name]
    out = _spine_spec(P['base']) if 'base' in P else {'lean': 0, 'side': 0, 'twist': 0, 'shrug': [0, 0], 'fwd': [0, 0]}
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
    hd, hp = S['A']['rules']['holdPointM']
    for k, side in enumerate('LR'):
        h = _hand_spec(name, side, set())
        d = _unit(h['dir'])
        pn = np.asarray(h['palm'], float)
        pn = _unit(pn - np.dot(pn, d) * d)
        if 'hold' in h:
            t = h['hold']
            t = S['places'][t].copy() if isinstance(t, str) else np.asarray(t, float)
            if isinstance(h['hold'], str) and side == 'R' and S['A']['poses'][name].get('R') == 'mirror':
                t[0] = -t[0] if h['hold'] in ('@pot', '@betline') else t[0]
            t = t + np.asarray(h.get('off', [0, 0, 0]), float)
            at = t - d * hd - pn * hp
        else:
            at = np.asarray(h['at'], float)
        o = 7 + 27 * k
        v[o:o + 3], v[o + 3:o + 6], v[o + 6:o + 9], v[o + 9:o + 12] = at, d, pn, _unit(h['elbow'])
        v[o + 12:o + 27] = _curls(h['grip'])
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


def solve(v):
    """The numbers of one step -> the turn of every posed bone (in its own rest frame), and what was clamped."""
    R = S['A']['rules']
    Q, M = {}, {}
    rest, loc = S['rest'], S['loc']
    for n in ('root', 'hips'):
        M[n] = rest[n].copy()
    lean, side, twist = (math.radians(x) for x in v[0:3])
    prev = 'hips'
    for n in ('spine_1', 'spine_2', 'chest'):
        s = R['spineShares'][n]
        q = (Quaternion((0, 1, 0), twist * s) @ Quaternion((0, 0, 1), -side * s) @ Quaternion((1, 0, 0), lean * s))
        Q[n] = q
        M[n] = M[prev] @ loc[n] @ q.to_matrix().to_4x4()
        prev = n
    info = {'short': [0.0, 0.0], 'wrist': [None, None]}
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
        to = W - Sp
        dist = np.linalg.norm(to)
        far = (l1 + l2) * 0.995
        if dist > far:
            info['short'][k] = float(dist - far)
            W = Sp + to / dist * far
            dist = far
        a = (W - Sp) / dist
        x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
        hgt = math.sqrt(max(l1 * l1 - x * x, 0.0))
        h = np.array(v[o + 9:o + 12])
        h = _unit(h - np.dot(h, a) * a)
        E = Sp + a * x + h * hgt
        Ru = _swing(U0, E - Sp)
        Mu = _with_rot(U0, Ru)
        Q['upper_arm' + sd] = (U0.to_3x3().normalized().inverted() @ Ru).to_quaternion()
        F0 = Mu @ loc['forearm' + sd]
        Rf = _swing(F0, W - E)
        # the hand's own turn (Rh, above): fingers along d, palm along pn
        rel = (Rf.inverted() @ Rh).to_quaternion()
        tw = 2 * math.atan2(rel.y, rel.w)
        tw = (tw + math.pi) % (2 * math.pi) - math.pi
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


def _surface(p):
    """The height of the table under a point: the felt, the rail round it, or nothing (far below) off the table."""
    r = math.hypot(p[0], p[1] - S['tableY'])
    if r < S['feltR']:
        return S['felt']
    return S['top'] if r < S['tableR'] + 0.02 else -10.0


def apply(G, Q):
    pb = G['ARMO'].pose.bones
    for n, q in Q.items():
        pb[n].rotation_quaternion = q
    bpy.context.view_layer.update()


def _rest_pose(G):
    for pb in G['ARMO'].pose.bones:
        pb.rotation_quaternion = Quaternion()
    bpy.context.view_layer.update()


# ---------------------------------------------------------------- the steps of a performance
def timeline(perf):
    """-> a list of steps; each is (the numbers, the name of the pose it holds or None on the way)."""
    R = S['A']['rules']
    cur = pose_vec(perf.get('start', 'home'))
    steps = [(cur, perf.get('start', 'home'))] * R['leadSteps']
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
    _setup(G)
    _rest_pose(G)
    _cover_setup(G)
    arm = G['ARMO']
    perfs, count = [], {}
    worst_layers, worst_table = {}, {}
    cache = {}
    fk_err = 0.0
    where_layers, cachew, worst_through = {}, {}, {}
    for perf in A['performances']:
        count[perf['id']] = count.get(perf['id'], 0) + 1
        name = f"{perf['id']}.{count[perf['id']]}"
        steps = timeline(perf)
        qs, rec = [], {'name': name, 'id': perf['id'], 'what': perf['what'], 'steps': len(steps), 'seconds': round(len(steps) / S['hz'], 3),
                       'layersWorstM': 0.0, 'layerPointsThrough': 0, 'tableWorstM': 0.0, 'tablePointsIn': 0, 'reachShortM': 0.0}
        for v, held in steps:
            key = v.tobytes()
            if key not in cache:
                Q, info = solve(v)
                apply(G, Q)
                for k, sd in enumerate(('_L', '_R')):
                    fk_err = max(fk_err, (arm.pose.bones['hand' + sd].matrix.translation - Vector(info['wrist'][k])).length)
                S['where'] = {}
                m = _measure(G, _eval(G))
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
                rec['tablePointsIn'] = max(rec['tablePointsIn'], n)
                w = worst_table.setdefault(k, [0.0, 0, ''])
                if dpt > w[0]:
                    worst_table[k] = [dpt, max(n, w[1]), name]
            rec['reachShortM'] = max(rec['reachShortM'], max(info['short']))
        rec['held'] = [i for i, (v, held) in enumerate(steps) if held and (i == 0 or steps[i - 1][1] != held)]
        rec['heldNames'] = [steps[i][1] for i in rec['held']]
        for k in ('layersWorstM', 'tableWorstM', 'reachShortM'):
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
    _rest_pose(G)
    S['record'] = {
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
        'wristSolveErrorM (my bone arithmetic against Blender, worst over all steps)': round(fk_err, 6),
        'ashtrayGapM (hold point of the right hand to the ashtray place, on the plan, at his furthest reach)': round(ash_gap, 3),
        'cigarPlace': S['cigarFrom'],
        'stepsSolved': len(cache),
    }
    G['REC']['actions'] = S['record']


def pose_home(G, name='home'):
    Q, _ = solve(pose_vec(name))
    apply(G, Q)


def stills(G, shot, folder, size=300, most=6):
    B, C = G['B'], G['C']
    st = os.path.join(folder, 'actions')
    os.makedirs(st, exist_ok=True)
    ey = -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])
    idx = {}
    done = {}
    only = G['OPT'].get('only')
    for rec, qs, steps in S['perfs']:
        if only and only not in rec['name']:
            continue
        held = rec['held'][:-1] if len(rec['held']) > 1 else rec['held']       # the last is home again
        if len(held) > most:
            held = [held[round(i * (len(held) - 1) / (most - 1))] for i in range(most)]
        shots = []
        for i in held:
            key = steps[i][0].tobytes()
            if key not in done:
                apply(G, qs[i])
                f = f"pose.{len(done):03d}.png"
                shot(os.path.join(st, f), (0, ey, C['seat']['eyeHeightM']), (0, -0.25, 1.0), fov=40, size=(size, size))
                done[key] = f
            shots.append({'step': i, 'pose': steps[i][1], 'file': done[key]})
        idx[rec['name']] = shots
    json.dump(idx, open(os.path.join(st, 'index.json'), 'w'), indent=1)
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
    return {'animations': len(js.get('animations', [])), 'samplers': sum(len(a['samplers']) for a in js.get('animations', [])),
            'samplersNotStep': not_step, 'keysOffTheStepGrid': off_grid, 'worstOffGridInSteps': round(worst, 6),
            'channelsOnNeckOrHead': on_neck_head, 'longestSeconds': round(longest, 3),
            'names': [a['name'] for a in js.get('animations', [])]}

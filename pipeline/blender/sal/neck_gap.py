"""A measure, no build: the gap between the neck's skin and the shirt collar's rim all round the neck, and what a ray
from the player's eye meets at each side of the neck (the lead, Dec 2, 2026, 3:55 PM MT). Reads the built files only;
the head hangs under sal_head_mount as the browser hangs it, so it has the node's scale.

  .tools/blender/blender --background --factory-startup --python pipeline/blender/sal/neck_gap.py -- \
      out/work/sal/sal-body.film.glb out/work/look/ict_facekit/sal-head.film.glb <out.json> <performance>:<step>[,...] [rays]

For each performance and step (`rest:0` is the file's own rest pose; step 0 of any row is home): the rim's point of
sal_shirt in each 10 degrees round the neck's middle (0 his left, 90 behind, -90 before him) and its distance to the
nearest skin (the mesh `head` or sal_body); the widest at his left (-60 to 20 degrees) and at his right.
With `rays`, for the first step given: what a ray from the player's eye meets through each second pixel of two boxes
of the still seated.<level>.seat.png (860 px, fov 34), one at each side of the neck, as a map of letters, and for the
shirt whether it is the facing between the two collars (over the rim top) or the band or leaf. The boxes' pixels and
the pixels of the lines BETWEEN are written for the head at 1.18 in the home pose: change them with the head.
About 2 s a run; 25 s for the 789 held steps of the 133 rows in four runs. It judges nothing.

Two more words after the steps (the seventh builder, Dec 2, 2026):
  record=<record.seated.film.json>   the rim's rise by angle (collar.fit, written by the build) is read from it, so the
                                     rim is found where the build put it; without it the rim is looked for at the old height.
  between                            for the first step given, the count of rays that pass BETWEEN the skin and the collar, in
                                     four views: from the player's eye, from the front, from his right and from his left.
  inner                              the rim's point in each 10 degrees is, of the shirt's points within 1 mm of the
                                     highest there, the one nearest the skin (the band has an inner and an outer skin 3 mm
                                     apart; without this word the highest point alone is taken, as the sixth builder's
                                     numbers were).
  inhead                             for every step given: how many points of sal_shirt, sal_tie, sal_waistcoat and
                                     sal_jacket stand inside the mesh `head` (head_clear.py's rule: lines up the head's own
                                     axis, three of five decide), and the deepest; and the least distance shirt to head skin.
  seen                               for every step given, from the player's eye and from the front, rays 1 mm apart (at the
                                     neck's middle plane) over 340 mm of width and from 10 mm under the collar's old top to
                                     150 mm over it, each counted by the FIRST thing it meets: (1) skinSeenOutsideTheShirt: it
                                     meets the head's skin at a point from which a level line to the neck's axis crosses the
                                     shirt (the jaw or the jowl has come out through the collar and is seen outside it);
                                     (2) clothTheHeadHides: it meets the head's skin, and the next cloth behind that skin lies
                                     inside the head (not seen); (3) clothSeenInsideTheHead: it meets cloth at a point inside
                                     the head (cloth seen through the skin, or in the open mouth). One ray is 1 mm by 1 mm.
  turn=<yaw>,<down>                  degrees. The head turned as the faces' code turns it live (src/faces/CONTRACT.md: the
                                     bone `neck` takes config faces.live.neckShare of the turn, the bone `head` the rest),
                                     laid on the pose of the step. Yaw to his left is positive; down is chin down.
  widths                             with `between` (the eighth builder, Dec 2, 2026): for each view and each side of the
                                     picture, row by row (1 mm), how WIDE each thing stands just outside the outermost skin (in
                                     mm, 1 ray = 1 mm), given for the row where the facing is widest and summed over the rows;
                                     and W, the skin's own width in that row (outermost skin to outermost skin). So the facing's
                                     seen width can be said as a share of the neck's width, as neck_read.py says it on a picture.
  map=<file.json>                    with `between`: what every ray of the four views meets first, as rows of letters (top row
                                     first; s skin, B the outside of the band, b its inside, F the facing, L the leaves or the
                                     front of the shirt, J the outside of the jacket, j its inside, o another part, . nothing).
THE RULE OF `between`: rays 1 mm apart (at the neck's middle plane) over the rows from 10 mm under the collar's old top to
70 mm over it. In each row and at each side of the picture S is the outermost ray that meets skin (the head or sal_body).
The rays that lie outside S by 40 mm or less are counted by what they meet first: the outside of the band, the inside of
the band, the facing, the leaves or front of the shirt, the outside of the jacket, the inside of the jacket (a face turned
to the neck), another part, nothing. The band is the piece of sal_shirt that holds the rim; the facing the other piece
that goes round behind the neck. "To what lies behind" is the sum of three: the inside of the band, the facing, the inside
of the jacket."""
import bpy, sys, json, math, os
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
B = json.load(open(ROOT + '/pipeline/blender/sal/body.json'))
C = json.load(open(ROOT + '/config/showcase.json'))
RIM_TOP = -B['shirt']['collarBelowEyesM']
HZ = C['clock']['puppetStepHz']
argv = sys.argv[sys.argv.index('--') + 1:]
BODY, HEAD, OUT, WHAT = argv[:4]
RAYS = 'rays' in argv[4:]
BETWEEN = 'between' in argv[4:]
INHEAD = 'inhead' in argv[4:]
SEEN = 'seen' in argv[4:]
NEAR = 'inner' in argv[4:]
WIDTHS = 'widths' in argv[4:]
MAP = ([w[4:] for w in argv[4:] if w.startswith('map=')] or [None])[0]
MAPS = {}
TURN = None
for w in argv[4:]:
    if w.startswith('turn='):
        TURN = [float(v) for v in w[5:].split(',')]
RISE = None
for w in argv[4:]:
    if w.startswith('record='):
        fit = json.load(open(w[7:])).get('collar', {}).get('fit')
        if fit:
            RISE = dict(zip([v for k, v in fit.items() if k.startswith('byDeg')][0], fit['rimRiseM']))


def rise_at(a):
    """The rim's rise over the collar's old top at an angle (degrees; 0 his left, 90 behind), from the build's record."""
    if not RISE:
        return 0.0
    lo = int(math.floor(a / 10.0)) * 10
    f = (a - lo) / 10.0
    k0, k1 = ((lo + 180) % 360) - 180, ((lo + 190) % 360) - 180
    return RISE[k0] * (1 - f) + RISE[k1] * f


for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=BODY)
body_objs = list(bpy.data.objects)
arm = [o for o in body_objs if o.type == 'ARMATURE'][0]
mount = bpy.data.objects.get('sal_head_mount')
bpy.ops.import_scene.gltf(filepath=HEAD)
head_objs = [o for o in bpy.data.objects if o not in body_objs]
for o in head_objs:
    if o.parent is None:
        o.parent = mount
        o.matrix_parent_inverse.identity()
        o.location = (0, 0, 0)
        o.rotation_mode = 'XYZ'
        o.rotation_euler = (0, 0, 0)
sc = bpy.context.scene
fps = sc.render.fps / sc.render.fps_base
ho = [o for o in head_objs if o.type == 'MESH' and o.name.split('.')[0] == 'head'][0]
loc = np.array([v.co for v in ho.data.vertices])
zmin = loc[:, 2].min()
lowring = loc[(loc[:, 2] < zmin + 0.022) & (loc[:, 2] > zmin + 0.006)]
cy = (lowring[:, 1].max() + lowring[:, 1].min()) / 2
print('MESHES', sorted(o.name for o in bpy.data.objects if o.type == 'MESH'))


def at(perf, step):
    if perf == 'rest':
        if arm.animation_data:
            arm.animation_data.action = None
        for pb in arm.pose.bones:
            pb.rotation_quaternion, pb.location, pb.scale = (1, 0, 0, 0), (0, 0, 0), (1, 1, 1)
        bpy.context.view_layer.update()
        return
    act = bpy.data.actions.get(perf)
    if act is None:
        raise SystemExit(f'STOP: no animation {perf}')
    arm.animation_data_create()
    arm.animation_data.action = act
    if hasattr(arm.animation_data, 'action_slot') and len(getattr(act, 'slots', [])):
        arm.animation_data.action_slot = act.slots[0]
    sc.frame_set(int(math.floor(step / HZ * fps + 1e-4)), subframe=(step / HZ * fps + 1e-4) % 1)
    bpy.context.view_layer.update()


def mesh_of(ob):
    ob = bpy.data.objects[ob] if isinstance(ob, str) else ob
    dg = bpy.context.evaluated_depsgraph_get()
    e = ob.evaluated_get(dg)
    me = e.to_mesh()
    co = [e.matrix_world @ v.co for v in me.vertices]
    faces = [tuple(f.vertices) for f in me.polygons]
    e.to_mesh_clear()
    return co, faces


def turn_head(yaw, down):
    """The live turn of the head, laid on the pose: the bone neck takes neckShare of it, the bone head the rest."""
    ns = C['faces']['live']['neckShare']
    for name, share in (('neck', ns), ('head', 1.0 - ns)):
        pb = arm.pose.bones[name]
        piv = pb.matrix.translation.copy()
        R = Matrix.Rotation(math.radians(yaw * share), 4, 'Z') @ Matrix.Rotation(math.radians(down * share), 4, 'X')
        pb.matrix = Matrix.Translation(piv) @ R @ Matrix.Translation(-piv) @ pb.matrix
        bpy.context.view_layer.update()


def in_mesh(bvh, p):
    votes = 0
    for d in [Vector(d).normalized() for d in ((0.0, 0.0, 1.0), (0.31, 0.17, 0.93), (-0.23, -0.29, 0.93), (-0.28, 0.24, 0.93), (0.12, 0.36, 0.93))]:
        n, o = 0, Vector(p)
        for _ in range(40):
            hit = bvh.ray_cast(o, d)
            if hit[0] is None:
                break
            n += 1
            o = hit[0] + d * 1e-5
        votes += n % 2
    return votes >= 3


shirt = bpy.data.objects['sal_shirt']
gnames = [g.name for g in shirt.vertex_groups]
out = {'rows': []}
for spec in WHAT.split(','):
    perf, step = spec.rsplit(':', 1)
    at(perf, int(step))
    if TURN:
        turn_head(TURN[0], TURN[1] if len(TURN) > 1 else 0.0)
    m = mount.matrix_world
    axis = m @ Vector((0.0, cy, 0.0))
    back = (m.to_3x3() @ Vector((0, 1, 0))).normalized()
    left = (m.to_3x3() @ Vector((1, 0, 0))).normalized()
    up = (m.to_3x3() @ Vector((0, 0, 1))).normalized()
    hco, hf = mesh_of(ho)
    hb = BVHTree.FromPolygons(hco, hf)
    bco, bf = mesh_of('sal_body')
    bb = BVHTree.FromPolygons(bco, bf)
    cco, cf = mesh_of('sal_shirt')
    top = RIM_TOP * m.to_scale()[2]
    best = {}
    for i, p in enumerate(cco):
        r = p - axis
        a = math.degrees(math.atan2(r.dot(back), r.dot(left)))
        if math.hypot(r.dot(back), r.dot(left)) < 0.16 and r.dot(up) <= top + rise_at(a) + 0.003:
            k = int(math.floor(a / 10.0))
            if k not in best or r.dot(up) > best[k][0]:
                best[k] = (r.dot(up), p, i)
    if NEAR:
        # the band has two skins, 3 mm apart, and their top edges stand within a millimetre of one height: of the shirt's
        # points within 1 mm of the highest in the 10 degrees, the one nearest the skin is the rim's point
        for i, p in enumerate(cco):
            r = p - axis
            a = math.degrees(math.atan2(r.dot(back), r.dot(left)))
            k = int(math.floor(a / 10.0))
            if k in best and math.hypot(r.dot(back), r.dot(left)) < 0.16 and best[k][0] - 0.001 <= r.dot(up) <= top + rise_at(a) + 0.003:
                if min(hb.find_nearest(p)[3], bb.find_nearest(p)[3]) < min(hb.find_nearest(best[k][1])[3], bb.find_nearest(best[k][1])[3]) - 1e-6:
                    best[k] = (best[k][0], p, i)
    bins = {}
    for k, (h, p, i) in sorted(best.items()):
        dh, db = hb.find_nearest(p)[3], bb.find_nearest(p)[3]
        w = sorted(((g.weight, gnames[g.group]) for g in shirt.data.vertices[i].groups if g.weight > 0.01), reverse=True)
        bins[k * 10] = {'gapMm': round(min(dh, db) * 1000, 1), 'toHeadMm': round(dh * 1000, 1), 'toBodyMm': round(db * 1000, 1), 'rimOverTopMm': round((h - top) * 1000, 1),
                        'weights': [[n, round(x, 2)] for x, n in w]}
    # his left side: the bins from -60 to 30 degrees (0 is his left, -90 his front); his right: 150 to 180 and -180 to -120
    L = {a: b for a, b in bins.items() if -60 <= a <= 20}
    Rr = {a: b for a, b in bins.items() if a >= 150 or a <= -130}
    row = {'performance': perf, 'step': int(step),
           'left widest': max(((b['gapMm'], a) for a, b in L.items())), 'right widest': max(((b['gapMm'], a) for a, b in Rr.items())),
           'all round widest': max(((b['gapMm'], a) for a, b in bins.items())), 'all round least': min(((b['gapMm'], a) for a, b in bins.items()))}
    if INHEAD:
        TI = (m @ Matrix.Diagonal([1.0 / c for c in m.to_scale()] + [1.0])).inverted()
        hl = [TI @ p for p in hco]
        hbl = BVHTree.FromPolygons(hl, hf)
        ha = np.array(hl)
        lo_, hi_ = ha.min(0), ha.max(0)
        row['inHead'] = {}
        for name in ('sal_shirt', 'sal_tie', 'sal_waistcoat', 'sal_jacket'):
            pts = cco if name == 'sal_shirt' else mesh_of(name)[0]
            cl = [TI @ p for p in pts]
            ca = np.array(cl)
            inb = np.all((ca > lo_) & (ca < hi_), axis=1)
            n, deep = 0, 0.0
            for i in np.nonzero(inb)[0]:
                if in_mesh(hbl, cl[i]):
                    n += 1
                    deep = max(deep, float(hbl.find_nearest(cl[i])[3]))
            row['inHead'][name[4:]] = [n, round(deep * 1000, 1)]
        row['shirtToHeadSkinLeastMm'] = round(min(hb.find_nearest(p)[3] for p in cco if (p - axis).length < 0.2) * 1000, 1)
        # where that nearest point stands (the eighth builder): degrees round the neck, mm from the neck's axis, mm over
        # the collar's old top, and the same three for the skin's point nearest to it
        ni_ = min((i for i, p in enumerate(cco) if (p - axis).length < 0.2), key=lambda i: hb.find_nearest(cco[i])[3])

        def place_(q):
            r_ = q - axis
            return [round(math.degrees(math.atan2(r_.dot(back), r_.dot(left))), 0), round(math.hypot(r_.dot(back), r_.dot(left)) * 1000, 1), round((r_.dot(up) - top) * 1000, 1)]
        row['shirtToHeadSkinLeastAt (shirt point, skin point: degrees, mm from the axis, mm over the old top)'] = [place_(cco[ni_]), place_(hb.find_nearest(cco[ni_])[0]), ni_]
    if RAYS or spec == WHAT.split(',')[0]:
        row['bins'] = bins
    print('ROW', json.dumps({k: v for k, v in row.items() if k != 'bins'}))
    if RAYS and spec == WHAT.split(',')[0]:
        # what a ray from the player's eye meets, pixel by pixel of the still seated.film.seat.png (860 x 860, fov 34)
        eye = Vector((0.0, -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1]), C['seat']['eyeHeightM']))
        f = (Vector((0, -0.1, 1.02)) - eye).normalized()
        rt = f.cross(Vector((0, 0, 1))).normalized()
        upc = rt.cross(f)
        tn = math.tan(math.radians(17))
        trees = {}
        for o in bpy.data.objects:
            if o.type == 'MESH':
                co, fa = mesh_of(o)
                if fa:
                    trees[o.name] = BVHTree.FromPolygons(co, fa)
        letter = {'sal_body': 'B', 'sal_shirt': 'S', 'sal_tie': 'T', 'sal_waistcoat': 'W', 'sal_jacket': 'J'}
        stats = {}
        for name, (x0, x1, y0, y1) in {'his right (picture left)': (318, 372, 322, 372), 'his left (picture right)': (492, 546, 322, 372)}.items():
            lines = []
            for py in range(y0, y1, 2):
                s = ''
                for px in range(x0, x1, 2):
                    d = (f + rt * (((px + 0.5) / 860 * 2 - 1) * tn) + upc * ((1 - (py + 0.5) / 860 * 2) * tn)).normalized()
                    hit = None
                    for n, t in trees.items():
                        h = t.ray_cast(eye, d)
                        if h[0] is not None and (hit is None or h[3] < hit[1][3]):
                            hit = (n, h)
                    if hit is None:
                        s += '.'
                        continue
                    n, h = hit
                    backface = h[1].dot(d) > 0
                    ch = letter.get(n, 'H' if n.split('.')[0] == 'head' else 'o')
                    s += ch.lower() if backface else ch
                    if n == 'sal_jacket' and 354 <= py <= 362 and ((352 <= px <= 358) or (502 <= px <= 510)):
                        r = h[0] - axis
                        cb_ = trees['sal_shirt'].find_nearest(h[0])
                        print('BETWEENPX', name, 'px', px, 'py', py, 'jacket hit: over the rim top mm', round((r.dot(up) - top) * 1000, 1), 'radius mm', round(math.hypot(r.dot(back), r.dot(left)) * 1000, 1), 'angle', round(math.degrees(math.atan2(r.dot(back), r.dot(left)))), 'from the eye mm', round(h[3] * 1000), 'to the shirt mm', round(cb_[3] * 1000, 1), 'to skin mm', round(min(hb.find_nearest(h[0])[3], bb.find_nearest(h[0])[3]) * 1000, 1), 'seen from its back' if backface else 'seen from its front')
                    if n != 'sal_shirt' and n.split('.')[0] != 'head':
                        r = h[0] - axis
                        # is there shirt further out on the same picture row, and skin further in? then this ray went between them
                        st = stats.setdefault(name, {'front': [], 'back': []})
                        st.setdefault('other:' + n, []).append(((r.dot(up) - top) * 1000, math.hypot(r.dot(back), r.dot(left)) * 1000, math.degrees(math.atan2(r.dot(back), r.dot(left))), min(hb.find_nearest(h[0])[3], bb.find_nearest(h[0])[3]) * 1000, px, py, h[3] * 1000))
                    if n == 'sal_shirt':
                        r = h[0] - axis
                        st = stats.setdefault(name, {'front': [], 'back': []})
                        st.setdefault('facing (over the rim top by more than 3 mm)' if (r.dot(up) - top) > 0.003 else 'band or leaf (at the rim top or under it)', []).append(((r.dot(up) - top) * 1000, math.hypot(r.dot(back), r.dot(left)) * 1000, math.degrees(math.atan2(r.dot(back), r.dot(left))), min(hb.find_nearest(h[0])[3], bb.find_nearest(h[0])[3]) * 1000, px, py, h[3] * 1000))
                        st['back' if backface else 'front'].append(((r.dot(up) - top) * 1000, math.hypot(r.dot(back), r.dot(left)) * 1000, math.degrees(math.atan2(r.dot(back), r.dot(left))), min(hb.find_nearest(h[0])[3], bb.find_nearest(h[0])[3]) * 1000))
                lines.append(f'{py:4d} ' + s)
            print('MAP', name, 'x', x0, 'to', x1, 'every 2 px; H head, B body skin, S shirt, T tie, W waistcoat, J jacket, o other; small letter: the face is seen from its back')
            print('\n'.join(lines))
        for name, st in stats.items():
            for side, v in st.items():
                if v:
                    a = np.array(v)
                    if len(a[0]) > 4:
                        print('PART', name, side, 'rays', len(v), 'height over the rim top mm', round(a[:, 0].min(), 1), 'to', round(a[:, 0].max(), 1), 'radius mm', round(a[:, 1].min(), 1), 'to', round(a[:, 1].max(), 1), 'angle', round(a[:, 2].min()), 'to', round(a[:, 2].max()), 'to skin mm', round(a[:, 3].min(), 1), 'to', round(a[:, 3].max(), 1), 'px', int(a[:, 4].min()), 'to', int(a[:, 4].max()), 'py', int(a[:, 5].min()), 'to', int(a[:, 5].max()), 'from the eye mm', round(a[:, 6].min()), 'to', round(a[:, 6].max()))
                        continue
                    print('SHIRT', name, side, 'faces: rays', len(v), 'height over the rim top mm', round(a[:, 0].min(), 1), 'to', round(a[:, 0].max(), 1), 'radius mm', round(a[:, 1].min(), 1), 'to', round(a[:, 1].max(), 1), 'angle', round(a[:, 2].min()), 'to', round(a[:, 2].max()), 'to skin mm', round(a[:, 3].min(), 1), 'to', round(a[:, 3].max(), 1))
    if BETWEEN and spec == WHAT.split(',')[0]:
        # the shirt's pieces: points at one place are one point; pieces are what edges join. The BAND is the piece that
        # holds the rim's points; the FACING the other piece that goes round behind the neck and stays near the collar
        key = {}
        root = list(range(len(cco)))

        def find(i):
            while root[i] != i:
                root[i] = root[root[i]]
                i = root[i]
            return i
        for i, p_ in enumerate(cco):
            k_ = (round(p_.x, 5), round(p_.y, 5), round(p_.z, 5))
            if k_ in key:
                root[find(i)] = find(key[k_])
            else:
                key[k_] = i
        for f_ in cf:
            for j in f_[1:]:
                root[find(j)] = find(f_[0])
        band = max(set(find(i) for h_, p_, i in best.values()), key=lambda r_: sum(1 for h_, p_, i in best.values() if find(i) == r_))
        piece = {}
        for i, p_ in enumerate(cco):
            piece.setdefault(find(i), []).append(p_ - axis)
        facing = [r_ for r_, ps_ in piece.items() if r_ != band and max(q.dot(back) for q in ps_) > 0.03 and min(q.dot(up) for q in ps_) > top - 0.03]
        V, F, own = [], [], []
        for o in bpy.data.objects:
            if o.type == 'MESH':
                co, fa = (cco, cf) if o.name == 'sal_shirt' else mesh_of(o)
                n0 = len(V)
                V += co
                for f_ in fa:
                    F.append(tuple(n0 + j for j in f_))
                    own.append(o.name if o.name != 'sal_shirt' else ('band' if find(f_[0]) == band else 'facing' if find(f_[0]) in facing else 'shirt'))
        allt = BVHTree.FromPolygons(V, F)
        eye = Vector((0.0, -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1]), C['seat']['eyeHeightM']))
        zs = [axis.z + top - 0.010 + 0.001 * j for j in range(81)]
        us = [0.001 * j for j in range(-170, 171)]
        views = {"from the player's eye": lambda u, z: (eye, (Vector((axis.x + u, axis.y, z)) - eye).normalized()),
                 'from the front': lambda u, z: (Vector((axis.x + u, axis.y - 2.0, z)), Vector((0, 1, 0))),
                 'from his right': lambda u, z: (Vector((axis.x - 2.0, axis.y + u, z)), Vector((1, 0, 0))),
                 'from his left': lambda u, z: (Vector((axis.x + 2.0, axis.y + u, z)), Vector((-1, 0, 0)))}
        row['between'] = {'pieces of the shirt': len(piece), 'facing pieces': len(facing)}
        for vname, ray in views.items():
            cnt, byplace = {}, {}
            wrows = {-1: [], 1: []}
            for z in zs:
                kinds, where = [], []
                for u in us:
                    o_, d_ = ray(u, z)
                    h = allt.ray_cast(o_, d_)
                    if h[0] is None:
                        kinds.append('nothing')
                        where.append(None)
                        continue
                    n = own[h[2]]
                    rr = h[0] - axis
                    where.append(int(math.floor(math.degrees(math.atan2(rr.dot(back), rr.dot(left))) / 10.0)) * 10)
                    rad = (left * rr.dot(left) + back * rr.dot(back)).normalized()
                    nn = h[1] if h[1].dot(d_) < 0 else -h[1]          # the side of the face the ray meets
                    if n.split('.')[0] == 'head' or n == 'sal_body':
                        kinds.append('skin')
                    elif n == 'band':
                        kinds.append('the outside of the band' if nn.dot(rad) > 0 else 'the inside of the band')
                    elif n == 'facing':
                        kinds.append('the facing')
                    elif n == 'shirt':
                        kinds.append('the leaves or the front of the shirt')
                    elif n == 'sal_jacket':
                        kinds.append('the outside of the jacket' if nn.dot(rad) > 0 else 'the inside of the jacket (a face turned to the neck)')
                    else:
                        kinds.append('another part (' + n.split('.')[0] + ')')
                MAPS.setdefault(vname, []).append(''.join('s' if k_ == 'skin' else 'B' if k_ == 'the outside of the band' else 'b' if k_ == 'the inside of the band' else 'F' if k_ == 'the facing' else 'L' if k_.startswith('the leaves') else 'J' if k_ == 'the outside of the jacket' else 'j' if k_.startswith('the inside of the jacket') else '.' if k_ == 'nothing' else 'o' for k_ in kinds))
                for sgn in (-1, 1):
                    idx = [i for i in range(len(us)) if us[i] * sgn > 0]
                    sk = [abs(us[i]) for i in idx if kinds[i] == 'skin']
                    if not sk:
                        continue
                    s_out = max(sk)
                    rowc = {}
                    for i in idx:
                        if s_out < abs(us[i]) <= s_out + 0.040:
                            rowc[kinds[i]] = rowc.get(kinds[i], 0) + 1
                    allsk = [us[i] for i in range(len(us)) if kinds[i] == 'skin']
                    wrows[sgn].append((round((z - axis.z - top) * 1000), int(round((max(allsk) - min(allsk)) * 1000)) + 1, rowc))
                    for i in idx:
                        if s_out < abs(us[i]) <= s_out + 0.040:
                            cnt[kinds[i]] = cnt.get(kinds[i], 0) + 1
                            if where[i] is not None and kinds[i] in ('the inside of the band', 'the facing', 'the inside of the jacket (a face turned to the neck)'):
                                kk = (kinds[i].split(' (')[0], where[i])
                                byplace[kk] = byplace.get(kk, 0) + 1
            behind = sum(v for k_, v in cnt.items() if k_ in ('the inside of the band', 'the facing', 'the inside of the jacket (a face turned to the neck)'))
            row['between'][vname] = {'raysToWhatLiesBehind (the inside of the band, the facing, the inside of the jacket)': behind, 'byWhatTheyMeet': dict(sorted(cnt.items()))}
            row['between'][vname]['whereTheyLand (degrees round the neck, 0 his left, -90 his front, 90 behind)'] = {k_: {str(a): n_ for (kn, a), n_ in sorted(byplace.items(), key=lambda t: t[0][1]) if kn == k_} for k_ in sorted(set(kn for kn, a in byplace))}
            if WIDTHS:
                # the side's name is the picture's: from the front and from the eye, u < 0 is the picture's left (his right)
                wd = {}
                for sgn, rows_ in wrows.items():
                    side = 'picture left' if sgn < 0 else 'picture right'
                    wd[side] = {}
                    for kind_ in ('the facing', 'the inside of the jacket (a face turned to the neck)', 'the inside of the band', 'the outside of the band', 'the leaves or the front of the shirt', 'the outside of the jacket'):
                        got = [(rc.get(kind_, 0), zmm, wmm) for zmm, wmm, rc in rows_]
                        if not got or max(g[0] for g in got) == 0:
                            continue
                        best_ = max(got)
                        wd[side][kind_.split(' (')[0]] = {'widestMm': best_[0], 'atRowMmOverTheOldTop': best_[1], 'skinWidthThereMm': best_[2],
                                                         'shareOfSkinWidth': round(best_[0] / best_[2], 3), 'rowsWithSome': sum(1 for g in got if g[0]), 'rays': sum(g[0] for g in got)}
                row['between'][vname]['widths (word widths)'] = wd
            print('BETWEEN', vname, json.dumps(row['between'][vname]))
        if MAP:
            json.dump({'rowsAreMm': 'the first row is 10 mm under the collar\'s old top; 1 mm a row, 1 mm a letter, 170 mm each side of the neck\'s middle', 'views': {k_: v_[::-1] for k_, v_ in MAPS.items()}}, open(MAP, 'w'), indent=0)
    if SEEN:
        # WHAT IS SEEN WHERE RIM AND SKIN MEET (the rule is at the file's top, word `seen`)
        V, F, own = [], [], []
        for o in bpy.data.objects:
            if o.type == 'MESH':
                co, fa = mesh_of(o)
                n0 = len(V)
                V += co
                for f_ in fa:
                    F.append(tuple(n0 + j for j in f_))
                    own.append('skin of the head' if o == ho else 'head file' if o in head_objs else o.name)
        allt = BVHTree.FromPolygons(V, F)
        CLOTH = {'sal_shirt': 'shirt', 'sal_tie': 'tie', 'sal_waistcoat': 'waistcoat', 'sal_jacket': 'jacket'}
        st = BVHTree.FromPolygons(cco, cf)
        eye = Vector((0.0, -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1]), C['seat']['eyeHeightM']))
        zs = [axis.z + top - 0.010 + 0.001 * j for j in range(161)]
        us = [0.001 * j for j in range(-170, 171)]
        row['seen'] = {}
        for vname, ray in (("from the player's eye", lambda u, z: (eye, (Vector((axis.x + u, axis.y, z)) - eye).normalized())),
                           ('from the front', lambda u, z: (Vector((axis.x + u, axis.y - 2.0, z)), Vector((0, 1, 0))))):
            hid, thru, outside, skin = {}, {}, 0, 0
            for z in zs:
                for u in us:
                    o_, d_ = ray(u, z)
                    h = allt.ray_cast(o_, d_)
                    if h[0] is None:
                        continue
                    n = own[h[2]]
                    if n in CLOTH:
                        if in_mesh(hb, h[0]):
                            thru[CLOTH[n]] = thru.get(CLOTH[n], 0) + 1
                    elif n == 'skin of the head':
                        skin += 1
                        q = h[0] + d_ * 1e-4
                        for _ in range(6):                                  # what lies behind the skin, inside the head
                            g = allt.ray_cast(q, d_)
                            if g[0] is None:
                                break
                            if own[g[2]] in CLOTH:
                                if in_mesh(hb, g[0]):
                                    hid[CLOTH[own[g[2]]]] = hid.get(CLOTH[own[g[2]]], 0) + 1
                                break
                            q = g[0] + d_ * 1e-4
                        rr = h[0] - axis
                        lvl = left * rr.dot(left) + back * rr.dot(back)
                        if lvl.length > 0.01 and st.ray_cast(h[0] - lvl.normalized() * 1e-4, -lvl.normalized(), lvl.length)[0] is not None:
                            outside += 1
            row['seen'][vname] = {'raysThatMeetTheHeadsSkin': skin, 'skinSeenOutsideTheShirt (the shirt lies between that skin and the neck\'s axis, level)': outside,
                                  'clothTheHeadHides (behind the skin, inside the head)': dict(sorted(hid.items())),
                                  'clothSeenInsideTheHead (through the skin or in the mouth)': dict(sorted(thru.items()))}
            print('SEEN', vname, json.dumps(row['seen'][vname]))
    out['rows'].append(row)
json.dump(out, open(OUT, 'w'), indent=1)
print('WROTE', OUT)

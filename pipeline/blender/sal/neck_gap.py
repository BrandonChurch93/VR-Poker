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
About 2 s a run; 25 s for the 789 held steps of the 133 rows in four runs. It judges nothing."""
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
RAYS = len(argv) > 4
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


shirt = bpy.data.objects['sal_shirt']
gnames = [g.name for g in shirt.vertex_groups]
out = {'rows': []}
for spec in WHAT.split(','):
    perf, step = spec.rsplit(':', 1)
    at(perf, int(step))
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
        if math.hypot(r.dot(back), r.dot(left)) < 0.16 and r.dot(up) <= top + 0.003:
            k = int(math.floor(a / 10.0))
            if k not in best or r.dot(up) > best[k][0]:
                best[k] = (r.dot(up), p, i)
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
                        print('BETWEEN', name, 'px', px, 'py', py, 'jacket hit: over the rim top mm', round((r.dot(up) - top) * 1000, 1), 'radius mm', round(math.hypot(r.dot(back), r.dot(left)) * 1000, 1), 'angle', round(math.degrees(math.atan2(r.dot(back), r.dot(left)))), 'from the eye mm', round(h[3] * 1000), 'to the shirt mm', round(cb_[3] * 1000, 1), 'to skin mm', round(min(hb.find_nearest(h[0])[3], bb.find_nearest(h[0])[3]) * 1000, 1), 'seen from its back' if backface else 'seen from its front')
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
    out['rows'].append(row)
json.dump(out, open(OUT, 'w'), indent=1)
print('WROTE', OUT)

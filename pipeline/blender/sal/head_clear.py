"""Reads the BUILT files back and measures his head against his clothes, with no build (the lead's B258 and B262; the
manager's M46, "nothing on the skin clips"). The head hangs under sal_head_mount as the browser hangs it, so it has the
node's scale.

  .tools/blender/blender --background --factory-startup --python pipeline/blender/sal/head_clear.py -- \
      out/work/sal/sal-body.film.glb out/work/look/ict_facekit/sal-head.film.glb <out.json> <performance>:<step>[,...]

For each performance and step, in metres, in the build's frame (X his left, he faces -Y, Z up):
  mountScale       the scale of sal_head_mount as the file holds it
  clothInHead      for sal_shirt, sal_tie, sal_waistcoat, sal_jacket: how many of its points stand inside the mesh `head`
                   (a line up from the point crosses the skin an odd number of times, three of five lines decide, as in the build), and the
                   deepest of them
  headToCloth      for four sets of points of the mesh `head` and each cloth: the nearest distance, and how many points
                   of the set stand BEHIND the cloth's nearest face within 0.02 m (a point behind a face is in or through
                   the cloth). The sets are picked in the head file's own lengths, so they are the same points of the
                   head at any scale: all of them 0.02 or more over the neck cut (file lengths); `chin` before the eyes
                   and 0.06 or more under them; `jowls` 0.05 or more to a side and 0.06 or more under the eyes; `back`
                   behind the neck's middle and 0.06 or more under the eyes; `skull` everything 0.06 under the eyes and up
  collarRimToSkin  the shirt collar's top rim behind the neck (the highest point of sal_shirt in each 10 degrees round
                   the neck's middle, over the back half): its distance to the nearest skin (the mesh `head` or sal_body);
                   least, mean, most. This is the gap a camera behind him looks into.
Nothing is written into the built files. About 5 s a step.
"""
import bpy, sys, json, math, os
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

RIM_TOP = -json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'body.json')))['shirt']['collarBelowEyesM']
argv = sys.argv[sys.argv.index('--') + 1:]
BODY, HEAD, OUT, WHAT = argv[:4]
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
C = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
HZ = C['clock']['puppetStepHz']
CLOTH = ('sal_shirt', 'sal_tie', 'sal_waistcoat', 'sal_jacket')

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=BODY)
body_objs = list(bpy.data.objects)
arm = [o for o in body_objs if o.type == 'ARMATURE'][0]
mount = bpy.data.objects.get('sal_head_mount')
bpy.ops.import_scene.gltf(filepath=HEAD)
head_objs = [o for o in bpy.data.objects if o not in body_objs]
for o in head_objs:
    if o.parent is None:                                  # the head hangs at the mount, as the browser hangs it
        o.parent = mount
        o.matrix_parent_inverse.identity()
        o.location = (0, 0, 0)
        o.rotation_mode = 'XYZ'
        o.rotation_euler = (0, 0, 0)
sc = bpy.context.scene
fps = sc.render.fps / sc.render.fps_base
ho = [o for o in head_objs if o.type == 'MESH' and o.name.split('.')[0] == 'head'][0]
# the head's points in the file's own lengths (the file's root is between the eyes; Blender's reader gives them z-up)
loc = np.array([v.co for v in ho.data.vertices])
zmin = loc[:, 2].min()
cut = zmin + 0.012
lowring = loc[(loc[:, 2] < zmin + 0.022) & (loc[:, 2] > zmin + 0.006)]
cy = (lowring[:, 1].max() + lowring[:, 1].min()) / 2
over = loc[:, 2] > cut + 0.02
SETS = {'chin': over & (loc[:, 1] < 0) & (loc[:, 2] < -0.06),
        'jowls': over & (np.abs(loc[:, 0]) > 0.05) & (loc[:, 2] < -0.06),
        'back': over & (loc[:, 1] > cy) & (loc[:, 2] < -0.06),
        'skull': loc[:, 2] >= -0.06}


def at(perf, step):
    if perf == 'rest':                                    # the file's own rest pose: no animation on the skeleton
        if arm.animation_data:
            arm.animation_data.action = None
        for pb in arm.pose.bones:
            pb.rotation_quaternion, pb.location, pb.scale = (1, 0, 0, 0), (0, 0, 0), (1, 1, 1)
        bpy.context.view_layer.update()
        return
    act = bpy.data.actions.get(perf)
    if act is None:
        raise SystemExit(f'STOP: no animation {perf} in {BODY}')
    arm.animation_data_create()
    arm.animation_data.action = act
    if hasattr(arm.animation_data, 'action_slot') and len(getattr(act, 'slots', [])):
        arm.animation_data.action_slot = act.slots[0]
    sc.frame_set(int(math.floor(step / HZ * fps + 1e-4)), subframe=(step / HZ * fps + 1e-4) % 1)
    bpy.context.view_layer.update()


def mesh_of(name_or_ob):
    ob = bpy.data.objects[name_or_ob] if isinstance(name_or_ob, str) else name_or_ob
    dg = bpy.context.evaluated_depsgraph_get()
    e = ob.evaluated_get(dg)
    me = e.to_mesh()
    co = [e.matrix_world @ v.co for v in me.vertices]
    faces = [tuple(f.vertices) for f in me.polygons]
    e.to_mesh_clear()
    return co, faces


def in_mesh(bvh, p):
    votes = 0
    # the build's own five lines (actions.py IN_HEAD_LINES): three of five decide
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


out = {'sets (points of the mesh head)': {k: int(v.sum()) for k, v in SETS.items()}, 'rows': []}
for spec in WHAT.split(','):
    perf, step = spec.rsplit(':', 1)
    at(perf, int(step))
    row = {'performance': perf, 'step': int(step), 'mountScale': [round(float(v), 6) for v in mount.matrix_world.to_scale()],
           'mountAt': [round(float(v), 4) for v in mount.matrix_world.translation]}
    hco, hf = mesh_of(ho)
    hb = BVHTree.FromPolygons(hco, hf)
    # the head's own frame in this pose, without the node's scale: "inside the head" is asked there, with the lines going
    # up the head's own axis (the mesh is open below, at the neck), inside the head's own box, as the build asks it
    mw = mount.matrix_world
    TI = (mw @ Matrix.Diagonal([1.0 / c for c in mw.to_scale()] + [1.0])).inverted()
    hl = [TI @ p for p in hco]
    hbl = BVHTree.FromPolygons(hl, hf)
    ha = np.array(hl)
    lo, hi = ha.min(0), ha.max(0)
    bco, bf = mesh_of('sal_body')
    bb = BVHTree.FromPolygons(bco, bf)
    row['clothInHead'], row['headToCloth'] = {}, {}
    for name in CLOTH:
        cco, cf = mesh_of(name)
        cl = [TI @ p for p in cco]
        ca = np.array(cl)
        inb = np.all((ca > lo) & (ca < hi), axis=1)
        n, deep, inside = 0, 0.0, []
        for i in np.nonzero(inb)[0]:
            if in_mesh(hbl, cl[i]):
                n += 1
                inside.append(cl[i])
                deep = max(deep, float(hbl.find_nearest(cl[i])[3]))
        row['clothInHead'][name[4:]] = {'points': n, 'deepestM': round(deep, 4)}
        if inside:      # where they lie, from the mount, in the head's own axes at its drawn size (x his left, y back, z up)
            ia = np.array(inside)
            row['clothInHead'][name[4:]]['boxFromTheMount'] = [[round(float(v), 4) for v in ia.min(0)], [round(float(v), 4) for v in ia.max(0)]]
        cb = BVHTree.FromPolygons(cco, cf)
        for sname, pick in SETS.items():
            near, behind = 9.0, 0
            for i in np.nonzero(pick)[0]:
                l, nrm, idx, d = cb.find_nearest(hco[i])
                if l is None:
                    continue
                near = min(near, d)
                if d < 0.02 and (hco[i] - l).dot(nrm) < 0:
                    behind += 1
            row['headToCloth'][f'{sname} to {name[4:]}'] = {'nearestM': round(float(near), 4), 'pointsBehindAFace': behind}
        if name == 'sal_shirt':
            m = mount.matrix_world
            axis = m @ Vector((0.0, cy, 0.0))                      # the neck's middle, carried by the mount
            back = (m.to_3x3() @ Vector((0, 1, 0))).normalized()
            left = (m.to_3x3() @ Vector((1, 0, 0))).normalized()
            up = (m.to_3x3() @ Vector((0, 0, 1))).normalized()
            best = {}
            for p in cco:
                r = p - axis
                a = math.degrees(math.atan2(r.dot(back), r.dot(left)))
                # the band's own rim: nothing higher than 3 mm over its top (the facing between the two collars rises to
                # the jacket's collar and is not the rim); the top is body.json shirt.collarBelowEyesM x the node's scale
                if 10 <= a <= 170 and math.hypot(r.dot(back), r.dot(left)) < 0.16 and r.dot(up) <= RIM_TOP * m.to_scale()[2] + 0.003:
                    k = int(a // 10)
                    if k not in best or r.dot(up) > best[k][0]:
                        best[k] = (r.dot(up), p)
            gaps = []
            for k, (h, p) in sorted(best.items()):
                gaps.append(min(hb.find_nearest(p)[3], bb.find_nearest(p)[3]))
            row['collarRimToSkin'] = {'leastM': round(min(gaps), 4), 'meanM': round(sum(gaps) / len(gaps), 4), 'mostM': round(max(gaps), 4), 'places': len(gaps),
                                      'rimOverTheMountM (least, most)': [round(min(h for h, p in best.values()), 4), round(max(h for h, p in best.values()), 4)]}
    out['rows'].append(row)
json.dump(out, open(OUT, 'w'), indent=1)
print('WROTE', OUT)

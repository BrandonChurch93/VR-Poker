"""Reads the BUILT files back and measures on them, with no build: for a question about one step of one performance.

  .tools/blender/blender --background --factory-startup --python pipeline/blender/sal/read_built.py -- \
      out/work/sal/sal-body.film.glb out/work/look/ict_facekit/sal-head.film.glb <out.json> <performance>:<step>[,...] [--neck]

For each performance and step it writes, in metres and degrees, in the build's frame (X his left, he faces -Y, Z up):
  the place of sal_head_mount, sal_hold_L, sal_hold_R; for each arm the angle at the elbow between the upper arm and the
  forearm (180 is a straight arm) and the straight distance from the shoulder joint to the wrist joint; the lowest point
  of the hand (the points of the mesh sal_body that go with the hand's and the fingers' bones), as height over the table's top; the nearest that hand
  comes to the mesh `head` of the head file (handToHeadM; hair and skin alike), and where that point of the hand is.
--neck: at step 0 of the first performance, rays from the player's eye through a grid round his neck: which mesh each ray
  meets first, and whether it meets the face from behind (a small letter). It prints the grid as letters.
--mouth: for each performance and step, the share of the mouth's own box that each hand covers from the player's eye
  (handCoversMouthBoxShare_L/R). The box is round the lips: the points the shapes mouthRollLower or mouthRollUpper move most.
Nothing is written into the built files. About 15 s.
"""
import bpy, sys, json, math, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index('--') + 1:]
ARGS = [a for a in argv if not a.startswith('--')]
BODY, HEAD, OUT, WHAT = ARGS[0], ARGS[1], ARGS[2], ARGS[3]
NECK = '--neck' in argv
MOUTH = '--mouth' in argv
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
C = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
B = json.load(open(os.path.join(ROOT, 'pipeline', 'blender', 'sal', 'body.json')))
HZ = C['clock']['puppetStepHz']
TABLE_TOP = C['seat']['tableHeightM'] + B['sources']['railRiseM']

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


def at(perf, step):
    act = bpy.data.actions.get(perf)
    if act is None:
        raise SystemExit(f'STOP: no animation {perf} in {BODY}')
    arm.animation_data_create()
    arm.animation_data.action = act
    if hasattr(arm.animation_data, 'action_slot') and len(getattr(act, 'slots', [])):
        arm.animation_data.action_slot = act.slots[0]
    sc.frame_set(int(math.floor(step / HZ * fps + 1e-4)), subframe=(step / HZ * fps + 1e-4) % 1)
    bpy.context.view_layer.update()


def joint(name):
    return arm.matrix_world @ arm.pose.bones[name].head


def place(name):
    return bpy.data.objects[name].matrix_world.translation.copy()


out = {'tableTopZ': TABLE_TOP, 'rows': []}
dg = bpy.context.evaluated_depsgraph_get
for spec in WHAT.split(','):
    perf, step = spec.rsplit(':', 1)
    at(perf, int(step))
    row = {'performance': perf, 'step': int(step)}
    for n in ('sal_head_mount', 'sal_hold_L', 'sal_hold_R'):
        row[n] = [round(v, 4) for v in place(n)]
    row['sal_head_mount_scale'] = [round(float(v), 6) for v in mount.matrix_world.to_scale()]   # the head's one number, on the node
    hd = [o for o in head_objs if o.type == 'MESH' and o.name.split('.')[0] == 'head'][0].evaluated_get(dg())
    hme = hd.to_mesh()
    HEAD_BVH = BVHTree.FromPolygons([hd.matrix_world @ v.co for v in hme.vertices], [tuple(f.vertices) for f in hme.polygons])
    hd.to_mesh_clear()
    sb = bpy.data.objects['sal_body'].evaluated_get(dg())
    me = sb.to_mesh()
    pts = [sb.matrix_world @ v.co for v in me.vertices]
    # the hand: the points that go most with a bone of the hand or of a finger of that side (as actions.py takes them)
    gn = [g.name for g in bpy.data.objects['sal_body'].vertex_groups]
    HAND = {'L': [], 'R': []}
    for vtx in me.vertices:
        if vtx.groups:
            n = gn[max(vtx.groups, key=lambda g: g.weight).group]
            if n.split('_')[0] in ('hand', 'thumb', 'index', 'middle', 'ring', 'little') and n[-2:] in ('_L', '_R'):
                HAND[n[-1]].append(vtx.index)
    for s in ('L', 'R'):
        sh, el, wr = joint(f'upper_arm_{s}'), joint(f'forearm_{s}'), joint(f'hand_{s}')
        row[f'elbowDeg_{s}'] = round(math.degrees((sh - el).angle(wr - el)), 1)
        row[f'shoulderToWristM_{s}'] = round((wr - sh).length, 4)
        row[f'upperArmPlusForearmM_{s}'] = round((el - sh).length + (wr - el).length, 4)
        row[f'upperArmFromUprightDeg_{s}'] = round(math.degrees((el - sh).angle(Vector((0, 0, 1)))), 1)
        hand = [pts[i] for i in HAND[s]]
        low = min(hand, key=lambda p: p.z)
        row[f'handLowestOverTableM_{s}'] = round(low.z - TABLE_TOP, 4)
        # the nearest the hand comes to the mesh `head` (hair and skin alike), and how high over the table that point of the hand is
        near = min(((p - HEAD_BVH.find_nearest(p)[0]).length, p) for p in hand)
        row[f'handToHeadM_{s}'] = round(near[0], 4)
        row[f'handNearestHeadAt_{s}'] = [round(c, 3) for c in near[1]]
    if MOUTH:
        # the mouth's own box (the scene's owner, Dec 2, 2026): the lips are the points of the mesh `head` that the shapes
        # mouthRollLower or mouthRollUpper move at least half as far as the point they move most; the box is their
        # width by their height as the player's eye sees them. The share is the part of that box inside the outline
        # round ALL the hand's points as the eye sees them (the rule of handCoversFaceShare), so it is the most it can be.
        ho = [o for o in head_objs if o.type == 'MESH' and o.name.split('.')[0] == 'head'][0]
        kb = ho.data.shape_keys.key_blocks
        lips = set()
        for kn in ('mouthRollLower', 'mouthRollUpper'):
            d = [(kb[kn].data[i].co - kb['Basis'].data[i].co).length for i in range(len(ho.data.vertices))]
            lips |= {i for i, v in enumerate(d) if v >= 0.5 * max(d)}
        ey = -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])
        E = Vector((0, ey, C['seat']['eyeHeightM']))
        lp = [ho.matrix_world @ kb['Basis'].data[i].co for i in lips]
        dist = sum(q.y for q in lp) / len(lp) - E.y
        proj = lambda q: (E.x + (q.x - E.x) * dist / max(q.y - E.y, 1e-6), E.z + (q.z - E.z) * dist / max(q.y - E.y, 1e-6))
        lx, lz = zip(*[proj(q) for q in lp])
        x0, x1, z0, z1 = min(lx), max(lx), min(lz), max(lz)
        row['mouthBoxM (width, height, as the eye sees it at the lips)'] = [round(x1 - x0, 4), round(z1 - z0, 4)]
        row['mouthBoxPoints'] = len(lips)
        for s in ('L', 'R'):
            hp = sorted(set((round(a, 5), round(b, 5)) for a, b in (proj(pts[i]) for i in HAND[s] if pts[i].y < dist + E.y + 0.05)))
            cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
            lo, up = [], []
            for q in hp:
                while len(lo) >= 2 and cross(lo[-2], lo[-1], q) <= 0:
                    lo.pop()
                lo.append(q)
            for q in reversed(hp):
                while len(up) >= 2 and cross(up[-2], up[-1], q) <= 0:
                    up.pop()
                up.append(q)
            hull = lo[:-1] + up[:-1]
            n = tot = 0
            if len(hull) >= 3:
                gx = x0 + 0.0005
                while gx < x1:
                    gz = z0 + 0.0005
                    while gz < z1:
                        tot += 1
                        n += all((hull[(k + 1) % len(hull)][0] - hull[k][0]) * (gz - hull[k][1]) - (hull[(k + 1) % len(hull)][1] - hull[k][1]) * (gx - hull[k][0]) >= 0 for k in range(len(hull)))
                        gz += 0.001
                    gx += 0.001
            row[f'handCoversMouthBoxShare_{s}'] = round(n / tot, 3) if tot else 0.0
    sb.to_mesh_clear()
    out['rows'].append(row)
    print('ROW', json.dumps(row))

if NECK:
    perf = WHAT.split(',')[0].rsplit(':', 1)[0]
    at(perf, 0)
    ey = -(B['stills']['youSeatRoomZ'] - B['sources']['seatPlaceRoom'][1])
    eye = Vector((0, ey, C['seat']['eyeHeightM']))
    m = place('sal_head_mount')
    letters, grid, counts = {}, [], {}
    nx, nz = 61, 41
    for k in range(nz):
        z = m.z - 0.04 - 0.2 * k / (nz - 1)
        line = ''
        for i in range(nx):
            x = -0.15 + 0.3 * i / (nx - 1)
            d = (Vector((x, m.y, z)) - eye).normalized()
            hit, loc, nor, idx, ob, mw = sc.ray_cast(dg(), eye, d)
            if not hit:
                line += '.'
                continue
            name = ob.name
            if name not in letters:
                letters[name] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[len(letters)]
            back = (mw.to_3x3() @ nor).dot(d) > 0
            line += letters[name].lower() if back else letters[name]
            key = name + (' (from behind)' if back else '')
            counts[key] = counts.get(key, 0) + 1
        grid.append(line)
    out['neck'] = {'eye': list(eye), 'mount': [round(v, 4) for v in m], 'xFromTo': [-0.15, 0.15], 'zFromTo': [round(m.z - 0.04, 4), round(m.z - 0.24, 4)],
                   'letters': letters, 'grid': grid, 'counts': counts}
    print('NECK letters', letters)
    for line in grid:
        print('NECK', line)
    print('NECK counts', counts)
json.dump(out, open(OUT, 'w'), indent=1)

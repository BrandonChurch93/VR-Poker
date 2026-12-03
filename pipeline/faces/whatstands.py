"""What stands at a place of a still (the sixth owner's; draws nothing; writes only <out.json>).
  blender --background --factory-startup --python pipeline/faces/whatstands.py -- <job.json> <letter> <view> <x0,y0,x1,y1> <step> <out.json>
The head is posed and the cigar moved exactly as pipeline/faces/strip_stills.py does for that still. For each pixel of
the box (every <step>th) a line from the camera through the pixel is cast into the scene: the first thing it meets
(object, material), and the next thing behind it with the gap in mm. Also every point of the cigar that is under the
skin, with its pixel in this view and its depth in mm.
"""
import json, math, os, struct, sys
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index("--") + 1:]
JOB = json.load(open(a[0])); letter, view = a[1], a[2]
x0, y0, x1, y1 = [int(v) for v in a[3].split(",")]; step = int(a[4]); outp = a[5]
GLB = JOB["head"]; W, H = JOB["size"]; ACROSS = JOB["acrossM"]
VIEWS = {"front": ((0, -1, 0), None), "player": ((0, -math.cos(math.radians(8)), math.sin(math.radians(8))), 1.2)}
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=GLB)
b = open(GLB, "rb").read()
J = json.loads(b[20:20 + struct.unpack("<I", b[12:16])[0]])
ride = next(n for n in J["nodes"] if n.get("name") == "cigar")["extras"]["rideM"]
head, cigar = bpy.data.objects["head"], bpy.data.objects["cigar"]
home = cigar.location.copy(); place = cigar.matrix_world.translation.copy()
centre = Vector((0.0, place.y + 0.02, place.z + 0.022))
kb = head.data.shape_keys.key_blocks
s = next(x for x in JOB["stills"] if x["letter"] == letter)
wts = s["shapes"]
for k in kb:
    if k.name != "Basis":
        k.value = wts.get(k.name, 0.0)
mv = Vector((0, 0, 0))
for k, x in wts.items():
    m = ride.get(k)
    if m:
        mv += x * Vector((m[0], -m[2], m[1]))
cigar.location = home + mv
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get(); dg.update()
d = Vector(VIEWS[view][0]).normalized(); far = 1.2
cam = centre + d * far
fwd = -d
right = fwd.cross(Vector((0, 0, 1))).normalized()
up = right.cross(fwd).normalized()
def pixel_of(p):
    v = p - cam; z = v.dot(fwd)
    return (W / 2 + v.dot(right) / z * far / ACROSS * W, H / 2 - v.dot(up) / z * far / ACROSS * W)
PARTS = {v: k for k, v in next(n for n in J["nodes"] if n.get("name") == "head")["extras"]["partNumbers"].items()}
def part_of(me, idx):
    pa = me.attributes.get("_PART"); col = me.attributes.get("Color")
    poly = me.polygons[idx]
    ps = [round(pa.data[v].value) for v in poly.vertices]
    part = PARTS.get(max(set(ps), key=ps.count), "?")
    c = [0, 0, 0]
    if col:
        for li in poly.loop_indices:
            cc = col.data[li].color
            for i in range(3): c[i] += cc[i] / len(poly.loop_indices)
    return part + " rgb " + ",".join(str(round(x * 255)) for x in c)
def mat_of(obj, idx):
    oe = obj.evaluated_get(dg)
    me = oe.data
    try:
        if obj.name == "head":
            return part_of(me, idx)
        mi = me.polygons[idx].material_index
        sl = oe.material_slots
        return sl[mi].material.name if mi < len(sl) and sl[mi].material else ""
    except Exception as ex:
        return "? " + str(ex)
sc = bpy.context.scene
grid = []
for py in range(y0, y1, step):
    row = []
    for px in range(x0, x1, step):
        tgt = centre + right * ((px + 0.5 - W / 2) / W * ACROSS) + up * ((H / 2 - py - 0.5) / W * ACROSS)
        dr = (tgt - cam).normalized()
        hits = []
        o = cam.copy()
        for _ in range(4):
            ok, loc, nor, idx, obj, _m = sc.ray_cast(dg, o, dr)
            if not ok:
                break
            hits.append([obj.name, mat_of(obj, idx), round((loc - cam).length * 1000, 2), round(nor.dot(-dr), 2), [round(c * 1000, 2) for c in loc]])
            o = loc + dr * 2e-5
        row.append(hits)
    grid.append(row)
# the cigar's points under the skin, with their pixel
he = head.evaluated_get(dg); me = he.to_mesh(); mw = he.matrix_world
bvh = BVHTree.FromPolygons([mw @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
near_part = lambda i: part_of(me, i)
under = []
allpts = 0
_inv = cigar.matrix_world.inverted()
_loc = []
for o in [cigar] + list(cigar.children_recursive):
    if o.type == "MESH":
        oe = o.evaluated_get(dg)
        _loc += [_inv @ (oe.matrix_world @ v.co) for v in oe.data.vertices]
import numpy as np
_wp = np.array([list(cigar.matrix_world @ q) for q in _loc])
_c = _wp.mean(axis=0)
_u, _s, _vt = np.linalg.svd(_wp - _c, full_matrices=False)
_ax = _vt[0]
_t = (_wp - _c) @ _ax
_pmin, _pmax = _c + _ax * _t.min(), _c + _ax * _t.max()
MOUTH_T = _t.min() if _pmin[1] > _pmax[1] else _t.max()
along = lambda p: round(abs(float((np.array(list(p)) - _c) @ _ax) - MOUTH_T) * 1000, 1)
import collections as _co
rings = sorted(_co.Counter(along(cigar.matrix_world @ q) for q in _loc).items())
for o in [cigar] + list(cigar.children_recursive):
    if o.type != "MESH":
        continue
    oe = o.evaluated_get(dg)
    for v in oe.data.vertices:
        p = oe.matrix_world @ v.co
        allpts += 1
        loc, nor, _i, dist = bvh.find_nearest(p)
        if (p - loc).dot(nor) < 0:
            px, py = pixel_of(p)
            under.append({"object": o.name, "px": round(px, 1), "py": round(py, 1), "deepMm": round(dist * 1000, 2), "alongFromMouthEndMm": along(p), "nearestFaceIs": near_part(_i), "xyzMm": [round(c * 1000, 1) for c in p]})
for row in grid:
    for hits in row:
        for h in hits:
            xyz = h.pop()
            h.append(along(Vector([c / 1000 for c in xyz])) if h[0] == "cigar" else None)
objs = [(o.name, o.type, [sl.material.name if sl.material else "" for sl in o.material_slots], [c.name for c in o.children]) for o in bpy.data.objects]
json.dump({"job": a[0], "letter": letter, "view": view, "box": [x0, y0, x1, y1], "step": step, "grid": grid, "cigarPoints": allpts, "cigarUnder": under, "objects": objs, "ringsAlongMm": rings, "rideMm": [round(x * 1000, 2) for x in mv]}, open(outp, "w"))
print("WROTE", outp, "under", len(under), "of", allpts)
for t in objs: print("OBJ", t)

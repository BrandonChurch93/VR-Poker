"""Step 2 of a generated body (Blender, headless): scale, cut the head and the hands off, thin out.

  blender --background --python pipeline/generated/prep_mesh.py -- <fit.json> <out.npz> <triangles> [<out2.npz> <triangles2>]

Reads the raw generated mesh named in fit.json, puts it in the fit's frame (glb frame: +x his left, +y up, +z front,
metres, feet on y = 0), cuts it at the collar plane (through the nape and the notch under the chin) and at the two
cuff planes (square to the arm at the cuff's end), drops every loose piece but the largest, and thins it to the
asked number of triangles (the part under the table top is thinned first). Writes points and triangles as .npz.
If the file has a UV layer, the cut and the thinning carry it (Blender interpolates it a triangle corner) and the .npz
also holds `uv`: one pair a triangle corner, in the file's own convention (v down).
"""
import bpy, bmesh, sys, json
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
fit = json.load(open(argv[0])); outs = [(argv[i], int(argv[i + 1])) for i in range(1, len(argv), 2)]

def G2B(p): return Vector((p[0], -p[2], p[1]))        # glb frame -> Blender frame

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=fit["raw"])
obs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active = obs[0]
if len(obs) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
# a delivered rig is not used (the men keep the game's skeleton and its performances): the mesh is taken as it stands
# in the file, its bone modifier, bone groups, shape keys and clips dropped, the bones themselves deleted
dropped = dict(armatures=[o.name for o in bpy.context.scene.objects if o.type == "ARMATURE"], boneGroups=len(ob.vertex_groups), shapeKeys=len(ob.data.shape_keys.key_blocks) if ob.data.shape_keys else 0, clips=len(bpy.data.actions))
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
for md in list(ob.modifiers): ob.modifiers.remove(md)
ob.vertex_groups.clear()
if ob.data.shape_keys: ob.shape_key_clear()
ob.animation_data_clear()
for o in [o for o in bpy.context.scene.objects if o.type != "MESH"]: bpy.data.objects.remove(o, do_unlink=True)
if dropped["armatures"] or dropped["boneGroups"] or dropped["shapeKeys"] or dropped["clips"]: print("PREP dropped the file's own rig:", json.dumps(dropped))
bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = ob.data
n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3).astype(np.float64)
g = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1)        # Blender -> glb frame
M = np.array((fit.get("turn") or {}).get("matrix", np.eye(3)))        # a file with another axis up: the fit's turn into our frame
if not (M == np.eye(3)).all(): g = g @ M.T.astype(np.float64); print("PREP turned into our frame:", fit["turn"]["upAxisInFile"], "up in the file")
g *= fit["scale"]; g[:, 1] -= g[:, 1].min(); g[:, 0] *= fit["widen"]; g[:, 0] += fit["shift_x"]; g[:, 2] += fit["shift_z"]
co = np.stack([g[:, 0], -g[:, 2], g[:, 1]], 1)
me.vertices.foreach_set("co", co.astype(np.float32).ravel()); me.update()

bm = bmesh.new(); bm.from_mesh(me)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)

def cut(point, normal, keep):
    """removes what lies on the normal's side of the plane, among the geometry whose every point passes keep()"""
    vl = [v for v in bm.verts if keep(v.co)]; vs = set(vl)        # the list keeps the mesh's own order (a set's order changes from run to run)
    es = [e for e in bm.edges if e.verts[0] in vs and e.verts[1] in vs]
    fs = [f for f in bm.faces if all(v in vs for v in f.verts)]
    bmesh.ops.bisect_plane(bm, geom=vl + es + fs, dist=1e-6, plane_co=G2B(point), plane_no=G2B(normal).normalized(), clear_outer=True, clear_inner=False)

nape = np.array(fit["nape"]); notch = np.array(fit["chin_notch"]); t = notch - nape
normal = np.array([0.0, -t[2], t[1]]); normal = normal if normal[1] > 0 else -normal          # square to the cut line, pointing up
y_lo = fit["shoulder_y"] + 0.03
cut(nape, normal, lambda c: c.z > y_lo and abs(c.x) < 0.30)
for a in ("arm_L", "arm_R"):
    w = G2B(fit[a]["wrist"])
    cut(fit[a]["cuff_end"], fit[a]["axis"], lambda c, w=w: (c - w).length < 0.27)
bm.to_mesh(me); bm.free()

# loose pieces: keep the largest
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.separate(type="LOOSE"); bpy.ops.object.mode_set(mode="OBJECT")
parts = sorted([o for o in bpy.context.scene.objects if o.type == "MESH"], key=lambda o: -len(o.data.polygons))
print("PREP pieces", [len(o.data.polygons) for o in parts][:8])
for o in parts[1:]: bpy.data.objects.remove(o, do_unlink=True)
ob = parts[0]; bpy.context.view_layer.objects.active = ob; ob.select_set(True)
vg = ob.vertex_groups.new(name="thin_first")
for v in ob.data.vertices:
    w = 0.5 + 0.5 * float(np.clip((0.70 - v.co.z) / 0.15, 0.0, 1.0))        # 1 under 0.55 m, 0.5 over 0.70 m (the table top is at 0.74 m); 0 would mean "never thinned"
    vg.add([v.index], w, "REPLACE")
base = ob.data.copy()
for path, tris in outs:
    ob.data = base.copy()
    now = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    m = ob.modifiers.new("thin", "DECIMATE"); m.decimate_type = "COLLAPSE"; m.ratio = tris / now; m.vertex_group = "thin_first"; m.vertex_group_factor = 1.0; m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier="thin")
    me = ob.data; me.calc_loop_triangles()
    nv = len(me.vertices); co = np.empty(nv * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    nt = len(me.loop_triangles); f = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get("vertices", f)
    v = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1).astype(np.float64); f = f.reshape(-1, 3).astype(np.int64)
    # one fixed order (Blender hands the same points back in a different order from run to run, MEASURED): points
    # sorted by x, y, z; each triangle turned so its lowest point comes first; triangles sorted
    order = np.lexsort((v[:, 2], v[:, 1], v[:, 0])); back = np.empty(nv, np.int64); back[order] = np.arange(nv); v = v[order]; f = back[f]
    k = f.argmin(1); f = np.stack([np.take_along_axis(f, ((k + i) % 3)[:, None], 1)[:, 0] for i in range(3)], 1)
    o = np.lexsort((f[:, 2], f[:, 1], f[:, 0])); f = f[o]
    if me.uv_layers.active is None:
        np.savez(path, v=v, f=f.astype(np.int32)); uvn = "no UV layer in the file"
    else:        # the file's own UV, a triangle corner, turned and sorted with its triangle
        luv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", luv); luv = luv.reshape(-1, 2).astype(np.float64)
        tl = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get("loops", tl); uv = luv[tl.reshape(-1, 3)]; uv[..., 1] = 1.0 - uv[..., 1]
        rows = np.arange(nt); uv = np.stack([uv[rows, (k + i) % 3] for i in range(3)], 1)[o]
        np.savez(path, v=v, f=f.astype(np.int32), uv=uv); uvn = "UV layer '%s' carried" % me.uv_layers.active.name
    print("PREP", path, "points", nv, "triangles", nt, "asked", tris, "from", now, "|", uvn)

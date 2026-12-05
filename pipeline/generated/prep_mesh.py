"""Step 2 of a generated body (Blender, headless): scale, cut the head and the hands off, thin out.

  blender --background --python pipeline/generated/prep_mesh.py -- <fit.json> <out.npz> <triangles> [<out2.npz> <triangles2>]

Reads the raw generated mesh named in fit.json, puts it in the fit's frame (glb frame: +x his left, +y up, +z front,
metres, feet on y = 0), cuts it at the collar plane (through the nape and the notch under the chin) and at the two
cuff planes (square to the arm at the cuff's end), drops every loose piece but the largest, and thins it to the
asked number of triangles (the part under the table top is thinned first). Writes points and triangles as .npz.
If the file has a UV layer, the cut and the thinning carry it (Blender interpolates it a triangle corner) and the .npz
also holds `uv`: one pair a triangle corner, in the file's own convention (v down), and `uv2`: a layout made for
the thinned mesh itself (same shape, same convention), with `made`, the settings it was made with.
"""
import bpy, bmesh, sys, json, math, os
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
fit = json.load(open(argv[0])); outs = [(argv[i], int(argv[i + 1])) for i in range(1, len(argv), 2)]

# the made layout: islands split where faces turn more than angleDeg; the gap between islands, a share of the page; the
# page on which the layout is checked, how near (in its texels) two parts may come, how far apart on the body two places
# must lie to count as two parts, and the most rounds of mending
MADE = dict(angleDeg=66.0, islandMargin=float(os.environ.get("GEN_MADE_MARGIN", 0.004)), marginMethod="FRACTION", checkPx=1024, nearPx=1.5, apartM=0.010, rounds=6)

def laid_over(uv, pos, px, near, apart):
    """the triangles of a layout (corner UV (n, 3, 2), corner places (n, 3, 3)) that come within `near` texels of where an
    earlier triangle already lies with a place of the body more than `apart` metres away, and the count of texels where
    that happens: two places of the body on one texel, or side by side with no gap (what a read between texels would mix).
    Every triangle is told by points 0.6 texel apart on it; a texel keeps the point of the earliest triangle on it."""
    P = uv * px; edge = np.maximum(np.maximum(np.linalg.norm(P[:, 1] - P[:, 0], axis=1), np.linalg.norm(P[:, 2] - P[:, 1], axis=1)), np.linalg.norm(P[:, 0] - P[:, 2], axis=1))
    steps = np.maximum(1, np.ceil(edge / 0.6).astype(np.int64)); S = []; Q = []; T = []
    for n in np.unique(steps):
        i = np.nonzero(steps == n)[0]; st = np.array([(a, b, n - a - b) for a in range(n + 1) for b in range(n + 1 - a)], float) / n
        S.append(np.einsum("sk,tkc->tsc", st, P[i]).reshape(-1, 2)); Q.append(np.einsum("sk,tkc->tsc", st, pos[i]).reshape(-1, 3)); T.append(np.repeat(i, len(st)))
    S = np.concatenate(S); Q = np.concatenate(Q); T = np.concatenate(T); c = np.clip(np.floor(S).astype(np.int64), 0, px - 1); cid = c[:, 1] * px + c[:, 0]
    o = np.lexsort((T, cid)); first = o[np.unique(cid[o], return_index=True)[1]]        # a texel's point: the earliest triangle's
    own = np.full(px * px, -1, np.int64); own[cid[first]] = T[first]; ouv = np.zeros((px * px, 2)); ouv[cid[first]] = S[first]; opl = np.zeros((px * px, 3)); opl[cid[first]] = Q[first]
    later = np.zeros(len(uv), bool); cells = np.zeros(px * px, bool); r = int(np.ceil(near))
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            x = c[:, 0] + dx; y = c[:, 1] + dy; ok = (x >= 0) & (x < px) & (y >= 0) & (y < px); nb = np.where(ok, y * px + x, 0)
            ok &= (own[nb] >= 0) & (own[nb] < T); ok[ok] &= np.linalg.norm(S[ok] - ouv[nb[ok]], axis=1) <= near; ok[ok] &= np.linalg.norm(Q[ok] - opl[nb[ok]], axis=1) > apart
            later[T[ok]] = True; cells[cid[ok]] = True
    return later, int(cells.sum())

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
        # a second layout, made for the thinned mesh itself (bind_body.py bakes the file's images onto it, so no colour
        # hangs on how the file's own seams came through the thinning): Blender's smart projection of the sorted mesh,
        # the same islands and the same packing every run (MEASURED: the same bytes over two runs)
        m2 = bpy.data.meshes.new("made"); m2.from_pydata(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1).tolist(), [], f.tolist()); m2.update()
        o2 = bpy.data.objects.new("made", m2); bpy.context.collection.objects.link(o2)
        bpy.ops.object.select_all(action="DESELECT"); o2.select_set(True); bpy.context.view_layer.objects.active = o2; m2.uv_layers.new(name="made")
        bpy.context.scene.tool_settings.use_uv_select_sync = True
        project = lambda: bpy.ops.uv.smart_project(angle_limit=math.radians(MADE["angleDeg"]), island_margin=MADE["islandMargin"], margin_method=MADE["marginMethod"], area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
        def corners():
            a = np.empty(len(m2.loops) * 2, np.float32); m2.uv_layers.active.data.foreach_get("uv", a); return a.reshape(-1, 3, 2).astype(np.float64)
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); project(); bpy.ops.object.mode_set(mode="OBJECT")
        lv = np.empty(len(m2.loops), np.int32); m2.loops.foreach_get("vertex_index", lv); assert (lv.reshape(-1, 3) == f).all(), "the made layout's corners are not in the triangles' order"
        # a projection can lay a folded part of an island over itself, or two parts of it side by side with no gap (the
        # two sides of a step, the step's own face gone to another island). The triangles that come that near an earlier
        # one are projected again on their own, then every island is brought to one scale and packed again, until no
        # texel has two places of the body within nearPx of its middle
        rounds = []
        for _ in range(MADE["rounds"] + 1):
            later, texels = laid_over(corners(), v[f], MADE["checkPx"], MADE["nearPx"], MADE["apartM"]); rounds.append(dict(texelsWithTwoPlaces=texels, trianglesProjectedAgain=int(later.sum())))
            if not later.any() or len(rounds) > MADE["rounds"]: break
            m2.polygons.foreach_set("select", later); ve = np.zeros(len(m2.vertices), bool); ve[f[later].ravel()] = True; m2.vertices.foreach_set("select", ve)
            ed = np.empty(len(m2.edges) * 2, np.int32); m2.edges.foreach_get("vertices", ed); ed = ed.reshape(-1, 2); m2.edges.foreach_set("select", ve[ed[:, 0]] & ve[ed[:, 1]]); m2.update()
            bpy.ops.object.mode_set(mode="EDIT"); project(); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT")
            bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=MADE["islandMargin"], margin_method=MADE["marginMethod"]); bpy.ops.object.mode_set(mode="OBJECT")
        uv2 = corners(); uv2[..., 1] = 1.0 - uv2[..., 1]
        bpy.data.objects.remove(o2, do_unlink=True); bpy.data.meshes.remove(m2)
        bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        e1 = uv2[:, 1] - uv2[:, 0]; e2 = uv2[:, 2] - uv2[:, 0]; share = float(np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]).sum() / 2)
        np.savez(path, v=v, f=f.astype(np.int32), uv=uv, uv2=uv2, made=np.array(json.dumps(dict(MADE, by="Blender %s uv.smart_project, then uv.average_islands_scale and uv.pack_islands where a part lay over another" % bpy.app.version_string, shareOfThePage=round(share, 4), rounds=rounds))))
        uvn = "UV layer '%s' carried; a layout made for this mesh beside it (%.0f %% of the page; texels with two places of the body, round by round: %s)" % (me.uv_layers.active.name, 100 * share, [r["texelsWithTwoPlaces"] for r in rounds])
    print("PREP", path, "points", nv, "triangles", nt, "asked", tris, "from", now, "|", uvn)

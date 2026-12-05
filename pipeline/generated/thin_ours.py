"""Thins pieces of the hand-built cloth that stay on a generated body (Blender, headless): the rough tier's collar, cuffs, tie.

  blender --background --python pipeline/generated/thin_ours.py -- <in.npz> <out.npz>

in.npz: `count`, and for piece i `P<i>` (points, one a place: the caller welds the file's repeated points), `F<i>`
(triangles), `T<i>` (triangles asked for). Each piece is thinned on its own with Blender's Decimate (collapse) to the
share T / len(F); a piece asked for all its triangles is left as it is. Edges that turn more than SHARP degrees are
marked sharp, so a fold of the collar keeps two normals.
out.npz: for piece i `P<i>` (points), `F<i>` (triangles), `N<i>` (one normal a triangle corner, (n, 3, 3)).
Bone weights and vertex colours are not carried here: bind_body.py reads them off the hand-built surface at the nearest
place, so nothing hangs on how Blender blends them.
"""
import bpy, sys, math
import numpy as np

argv = sys.argv[sys.argv.index("--") + 1:]; d = np.load(argv[0]); out = {}; SHARP = 60.0
for i in range(int(d["count"])):
    P = d[f"P{i}"].astype(float); F = d[f"F{i}"].astype(np.int64); want = int(d[f"T{i}"])
    me = bpy.data.meshes.new(f"piece{i}"); me.from_pydata(P.tolist(), [], F.tolist()); me.update()
    ob = bpy.data.objects.new(f"piece{i}", me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    if want < len(F):
        m = ob.modifiers.new("thin", "DECIMATE"); m.decimate_type = "COLLAPSE"; m.ratio = want / len(F); m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier="thin")
    me = ob.data
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(SHARP)); me.update(); me.calc_loop_triangles()
    assert all(len(p.vertices) == 3 for p in me.polygons), "a piece came back with a face that is not a triangle"
    v = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get("co", v)
    f = np.zeros(len(me.polygons) * 3, np.int64); me.polygons.foreach_get("vertices", f)
    cn = np.zeros(len(me.loops) * 3); me.corner_normals.foreach_get("vector", cn)
    ls = np.zeros(len(me.polygons), np.int64); me.polygons.foreach_get("loop_start", ls)
    lv = np.zeros(len(me.loops), np.int64); me.loops.foreach_get("vertex_index", lv)
    assert (lv.reshape(-1, 3) == f.reshape(-1, 3)).all() and (ls == np.arange(len(ls)) * 3).all()
    out[f"P{i}"] = v.reshape(-1, 3); out[f"F{i}"] = f.reshape(-1, 3); out[f"N{i}"] = cn.reshape(-1, 3, 3)
    print(f"THIN piece {i}: {len(F)} -> {len(f) // 3} triangles (asked {want}), {len(P)} -> {len(v) // 3} points")
    ob.select_set(False)
np.savez(argv[1], count=int(d["count"]), **out)

"""Blender: the cut-out hair (hair_hi.npz of tripo_hair_prep.py) reduced to the two tiers.

    blender -b --python tripo_hair_reduce.py -- --work <folder> --name donnie --film 21500 --rough 3450 [--filmEdge 0.006 --roughEdge 0.014]

Blender's frame is (X, Y, Z) = (x, -z, y) of the file, so that an export with y up gives the file's own frame back.
Writes <work>/<name>/hair_low.blend with the objects hair_film and hair_rough (no unwrapping yet) and prints what each is.
"""
import sys, json, time
import bpy, bmesh
import numpy as np

a = sys.argv[sys.argv.index("--") + 1:]
arg = dict(zip(a[0::2], a[1::2])); D = arg["--work"] + "/" + arg["--name"] + "/"
T_FILM, T_ROUGH = int(arg.get("--film", 21500)), int(arg.get("--rough", 3450))
t0 = time.time()


def mesh_from(name, co, tri):
    me = bpy.data.meshes.new(name); me.vertices.add(len(co)); me.loops.add(len(tri) * 3); me.polygons.add(len(tri))
    me.vertices.foreach_set("co", np.c_[co[:, 0], -co[:, 2], co[:, 1]].astype(np.float32).ravel())
    me.loops.foreach_set("vertex_index", tri.ravel().astype(np.int32))
    me.polygons.foreach_set("loop_start", np.arange(0, len(tri) * 3, 3, dtype=np.int32))
    me.polygons.foreach_set("loop_total", np.full(len(tri), 3, np.int32))
    me.update(calc_edges=True); me.validate()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob


def said(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data)
    b = [e for e in bm.edges if len(e.link_faces) == 1]; nm = sum(1 for e in bm.edges if len(e.link_faces) > 2)
    seen = set(); pieces = 0
    for v in bm.verts:
        if v.index in seen: continue
        pieces += 1; st = [v]; seen.add(v.index)
        while st:
            x = st.pop()
            for e in x.link_edges:
                o = e.other_vert(x)
                if o.index not in seen: seen.add(o.index); st.append(o)
    r = dict(points=len(bm.verts), edges=len(bm.edges), triangles=len(bm.faces), edgesOnTheCut=len(b), edgesOfMoreThanTwo=nm,
             pieces=pieces, eulerNumber=len(bm.verts) - len(bm.edges) + len(bm.faces))
    bm.free(); return r


def reduce(src, name, target):
    ob = src.copy(); ob.data = src.data.copy(); ob.name = name; bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True)
    m = ob.modifiers.new("d", "DECIMATE"); m.decimate_type = "COLLAPSE"; m.ratio = target / len(ob.data.polygons); m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier="d")
    return ob


def even_edge(ob, least):
    """The cut's edge is a saw of the file's tiny triangles and the reducer will not move it: its edges shorter than `least` are
    drawn together to their middles first, so the reduced piece spends its points on the hair and not on the saw."""
    bm = bmesh.new(); bm.from_mesh(ob.data); n0 = sum(1 for e in bm.edges if e.is_boundary)
    for _ in range(200):
        short = sorted((e for e in bm.edges if e.is_boundary and e.calc_length() < least), key=lambda e: e.calc_length())
        used = set(); pick = []
        for e in short:
            a, b = e.verts
            # only where drawing it together keeps the net a plain sheet: the two ends share no neighbour but the triangle's third point
            if len({x.other_vert(a).index for x in a.link_edges} & {x.other_vert(b).index for x in b.link_edges}) != 1: continue
            ring = {v.index for f in e.link_faces for v in f.verts}
            if ring & used: continue
            used |= ring; pick.append(e)
        if not pick: break
        bmesh.ops.collapse(bm, edges=pick, uvs=False); bm.verts.index_update()
    bmesh.ops.dissolve_degenerate(bm, dist=1e-7, edges=bm.edges[:])
    n1 = sum(1 for e in bm.edges if e.is_boundary); bm.to_mesh(ob.data); bm.free(); return n0, n1


for o in list(bpy.data.objects): bpy.data.objects.remove(o)
Z = np.load(D + "hair_hi.npz")
hi = mesh_from("hair_hi", Z["co"], Z["tri"]); print("HI", said(hi), round(time.time() - t0), "s", flush=True)
mid = reduce(hi, "hair_mid", 240000); print("MID", said(mid), round(time.time() - t0), "s", flush=True)
bpy.data.objects.remove(hi)
out = {}
for name, tg, least in (("hair_film", T_FILM, float(arg.get("--filmEdge", 0.006))), ("hair_rough", T_ROUGH, float(arg.get("--roughEdge", 0.014)))):
    pre = mid.copy(); pre.data = mid.data.copy(); bpy.context.scene.collection.objects.link(pre)
    ee = even_edge(pre, least); ob = reduce(pre, name, tg); bpy.data.objects.remove(pre)
    # loose scraps go: keep the largest joined piece
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table()
    lab = {}; groups = []
    for v in bm.verts:
        if v.index in lab: continue
        g = [v]; lab[v.index] = len(groups); st = [v]
        while st:
            x = st.pop()
            for e in x.link_edges:
                o = e.other_vert(x)
                if o.index not in lab: lab[o.index] = len(groups); st.append(o); g.append(o)
        groups.append(g)
    big = max(range(len(groups)), key=lambda i: len(groups[i]))
    drop = [v for i, g in enumerate(groups) if i != big for v in g]
    bmesh.ops.delete(bm, geom=drop, context="VERTS"); bm.to_mesh(ob.data); bm.free()
    for p in ob.data.polygons: p.use_smooth = True
    out[name] = said(ob); out[name]["scrapPointsDropped"] = len(drop); out[name]["edgesOnTheCutBeforeAndAfterEvening"] = list(ee); out[name]["leastEdgeOnTheCut"] = least; print(name, out[name], round(time.time() - t0), "s", flush=True)
bpy.data.objects.remove(mid)
bpy.ops.wm.save_as_mainfile(filepath=D + "hair_low.blend")
json.dump(out, open(D + "hair_low.json", "w"), indent=1)

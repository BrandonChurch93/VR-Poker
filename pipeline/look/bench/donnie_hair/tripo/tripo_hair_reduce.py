"""Blender: the cut-out hair (hair_hi.npz of tripo_hair_prep.py) reduced to the two tiers.

    blender -b --python tripo_hair_reduce.py -- --work <folder> --name donnie --film 21500 --rough 3450 [--filmEdge 0.006 --roughEdge 0.014]

Blender's frame is (X, Y, Z) = (x, -z, y) of the file, so that an export with y up gives the file's own frame back.
Writes <work>/<name>/hair_low.blend with the objects hair_film and hair_rough (no unwrapping yet) and prints what each is.
"""
import sys, json, time
import bpy, bmesh
from mathutils.bvhtree import BVHTree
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


def unfold(ob, bvh):
    """A triangle the reducer folded over (its own normal against the normal of the 240,000-triangle hair nearest its middle) shows as a
    dark sliver from the wrong side. Each is mended by turning one of its edges if that leaves no triangle against the surface; what is
    left is taken out and its hole filled."""
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.normal_update()
    def bad(f):
        # against his nearest normal at the triangle's middle, or (a fold inside a groove, where the nearest normal is the groove's wall)
        # against the mean of his normals at the middle and the three corners
        loc, n, i, d = bvh.find_nearest(f.calc_center_median())
        if n is None: return False
        if f.normal.dot(n) < 0: return True
        s = n.copy()
        for v in f.verts:
            l2, n2, i2, d2 = bvh.find_nearest(v.co)
            if n2 is not None: s += n2
        return s.length > 1e-9 and f.normal.dot(s.normalized()) < 0.1
    n0 = sum(1 for f in bm.faces if bad(f)); turned = 0
    for _ in range(3):
        todo = [f for f in bm.faces if bad(f)]
        if not todo: break
        for f in todo:
            if not f.is_valid or not bad(f): continue
            for e in list(f.edges):
                if not e.is_valid or len(e.link_faces) != 2: continue
                r = bmesh.ops.rotate_edges(bm, edges=[e], use_ccw=False)["edges"]
                if not r: continue
                for g in r[0].link_faces: g.normal_update()
                if all(not bad(g) for g in r[0].link_faces): turned += 1; break
                r2 = bmesh.ops.rotate_edges(bm, edges=r, use_ccw=True)["edges"]
                for g in (r2[0].link_faces if r2 else []): g.normal_update()
    left = [f for f in bm.faces if bad(f)]; n1 = len(left); filled = 0
    if left:
        was = {e for e in bm.edges if e.is_boundary}
        bmesh.ops.delete(bm, geom=left, context="FACES_ONLY")
        hole = [e for e in bm.edges if e.is_boundary and e not in was]
        f0 = len(bm.faces); bmesh.ops.holes_fill(bm, edges=hole, sides=12); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); filled = len(bm.faces) - f0
        loose = [e for e in bm.edges if not e.link_faces]; bmesh.ops.delete(bm, geom=loose, context="EDGES")
        loose = [v for v in bm.verts if not v.link_edges]; bmesh.ops.delete(bm, geom=loose, context="VERTS")
        bm.normal_update()
    # holes of at most 8 edges anywhere in the piece (a triangle taken out at a fold, a gap between two strands at the cut) are filled
    f1 = len(bm.faces); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=8)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); small = len(bm.faces) - f1; bm.normal_update()
    # tidying: an edge of more than two triangles loses its smallest; only the largest group of triangles joined ACROSS EDGES stays (a scrap
    # hanging by one point would be a chart of its own); the triangles' winding is made one (a filling can come out the other way round)
    over = 0
    for e in [e for e in bm.edges if len(e.link_faces) > 2]:
        if not e.is_valid or len(e.link_faces) <= 2: continue
        fs = sorted(e.link_faces, key=lambda f: f.calc_area()); over += len(fs) - 2; bmesh.ops.delete(bm, geom=fs[:len(fs) - 2], context="FACES")
    seen = set(); groups = []
    for f in bm.faces:
        if f in seen: continue
        g = [f]; seen.add(f); st = [f]
        while st:
            x = st.pop()
            for e in x.edges:
                for o in e.link_faces:
                    if o not in seen: seen.add(o); st.append(o); g.append(o)
        groups.append(g)
    groups.sort(key=len, reverse=True); hang = [f for g in groups[1:] for f in g]
    if hang: bmesh.ops.delete(bm, geom=hang, context="FACES")
    f2_ = len(bm.faces); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=8)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); small += len(bm.faces) - f2_
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.normal_update()
    if sum(1 for f in bm.faces if bad(f)) > len(bm.faces) / 2: bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.normal_update()
    n2 = sum(1 for f in bm.faces if bad(f)); bm.to_mesh(ob.data); bm.free()
    return dict(foldedOver=n0, mendedByTurningAnEdge=turned, takenOutAndFilled=n1, trianglesOfTheFilling=filled, trianglesFillingSmallHoles=small,
                trianglesTakenAtEdgesOfMoreThanTwo=over, trianglesHangingByAPointDropped=len(hang), groupsHangingByAPoint=len(groups) - 1, foldedOverAfter=n2)


for o in list(bpy.data.objects): bpy.data.objects.remove(o)
Z = np.load(D + "hair_hi.npz")
hi = mesh_from("hair_hi", Z["co"], Z["tri"]); print("HI", said(hi), round(time.time() - t0), "s", flush=True)
mid = reduce(hi, "hair_mid", 240000); print("MID", said(mid), round(time.time() - t0), "s", flush=True)
bpy.data.objects.remove(hi)
bmm = bmesh.new(); bmm.from_mesh(mid.data); bmm.normal_update(); BVH = BVHTree.FromBMesh(bmm)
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
    uf = unfold(ob, BVH)
    for p in ob.data.polygons: p.use_smooth = True
    out[name] = said(ob); out[name]["foldedOverByTheReducer"] = uf; out[name]["scrapPointsDropped"] = len(drop); out[name]["edgesOnTheCutBeforeAndAfterEvening"] = list(ee); out[name]["leastEdgeOnTheCut"] = least; print(name, out[name], round(time.time() - t0), "s", flush=True)
bpy.data.objects.remove(mid)
bpy.ops.wm.save_as_mainfile(filepath=D + "hair_low.blend")
json.dump(out, open(D + "hair_low.json", "w"), indent=1)

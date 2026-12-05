"""Blender: one tier of the reduced hair (hair_low.blend of tripo_hair_reduce.py) unwrapped in a few large charts, the file's colour and
normals drawn onto it by rays from the file's own hair, a turned-in rim added, and the whole written as arrays.

    blender -b --python tripo_hair_bake.py -- --work <folder> --name donnie --tier film --size 1024 --over 4 [--charts 4] [--nobake 1]

Blender's frame is (X, Y, Z) = (x, -z, y) of the file; every array written is in the file's own frame and units.
Writes <work>/<name>/hair_<tier>.npz (co, no, ta, uv, tri after the seams; `edge*` the cut's loops as ordered points; `said` json) and
<work>/<name>/hair_<tier>.colour.raw.png, .normal.raw.png (size * over, alpha 1 where a ray found his hair; reduced by tripo_hair_pack.py).
"""
import sys, json, time, math
import bpy, bmesh
import numpy as np

a = sys.argv[sys.argv.index("--") + 1:]
arg = dict(zip(a[0::2], a[1::2])); D = arg["--work"] + "/" + arg["--name"] + "/"; TIER = arg["--tier"]
SIZE, OVER, CHARTS = int(arg.get("--size", 1024)), int(arg.get("--over", 4)), int(arg.get("--charts", 4))
RIM = float(arg.get("--rim", 0.003)); CENTRE = [float(v) for v in arg.get("--centre", "0,0.55,0.02").split(",")]
CAGE = float(arg.get("--cage", 0.012 if TIER == "film" else 0.02)); NOBAKE = arg.get("--nobake", "0") == "1"
t0 = time.time()
bpy.ops.wm.open_mainfile(filepath=D + "hair_low.blend")
low = bpy.data.objects["hair_" + TIER]; me = low.data
for o in list(bpy.data.objects):
    if o is not low: bpy.data.objects.remove(o)

# ---- the charts: each triangle named by where it lies round the head's middle, small islands given to their neighbours
bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
lab = []
for f in bm.faces:
    c = f.calc_center_median(); d = np.array([c.x, c.z, -c.y]) - CENTRE; d /= np.linalg.norm(d); az = math.degrees(math.atan2(d[0], d[2]))
    if CHARTS == 1: k = 0
    elif CHARTS == 2: k = 0 if d[0] >= 0 else 1
    elif CHARTS == 3: k = 0 if d[1] > 0.5 else (1 if d[0] >= 0 else 2)
    else: k = 0 if d[1] > 0.5 else (3 if abs(az) > 120 else (1 if d[0] >= 0 else 2))
    lab.append(k)
nb = [[g.index for e in f.edges for g in e.link_faces if g is not f] for f in bm.faces]
for _ in range(40):
    comp = [-1] * len(lab); groups = []
    for i in range(len(lab)):
        if comp[i] >= 0: continue
        comp[i] = len(groups); g = [i]; st = [i]
        while st:
            x = st.pop()
            for y in nb[x]:
                if comp[y] < 0 and lab[y] == lab[x]: comp[y] = len(groups); g.append(y); st.append(y)
        groups.append(g)
    best = {}
    for gi, g in enumerate(groups):
        if lab[g[0]] not in best or len(g) > len(groups[best[lab[g[0]]]]): best[lab[g[0]]] = gi
    small = [g for gi, g in enumerate(groups) if best[lab[g[0]]] != gi]
    if not small: break
    for g in small:
        cnt = {}
        for x in g:
            for y in nb[x]:
                if comp[y] != comp[x]: cnt[lab[y]] = cnt.get(lab[y], 0) + 1
        if cnt:
            k = max(cnt, key=cnt.get)
            for x in g: lab[x] = k
# a triangle with two sides on a seam is a tooth: it goes to the other chart (twice), so the seams run shorter
for _ in range(3):
    for f in bm.faces:
        o = [g.index for e in f.edges for g in e.link_faces if g is not f and lab[g.index] != lab[f.index]]
        if len(o) >= 2 and lab[o[0]] == lab[o[1]]: lab[f.index] = lab[o[0]]
nseam = 0
for e in bm.edges:
    s = len(e.link_faces) == 2 and lab[e.link_faces[0].index] != lab[e.link_faces[1].index]
    e.seam = s; nseam += s
for f in bm.faces: f.select = True
bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
if not me.uv_layers: me.uv_layers.new(name="UVMap")
bpy.context.view_layer.objects.active = low; low.select_set(True)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
try: bpy.ops.uv.unwrap(method=arg.get("--method", "MINIMUM_STRETCH"), margin=0.004); how = arg.get("--method", "MINIMUM_STRETCH")
except Exception as ex: print("UNWRAP fell to ANGLE_BASED:", ex); bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=0.004); how = "ANGLE_BASED"
bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin=0.006)
bpy.ops.object.mode_set(mode="OBJECT")
print("UNWRAPPED", how, "seam edges", nseam, round(time.time() - t0), "s", flush=True)

nv, nf = len(me.vertices), len(me.polygons)
co = np.zeros(nv * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
vn = np.zeros(nv * 3, np.float32); me.vertex_normals.foreach_get("vector", vn); vn = vn.reshape(-1, 3)
tri = np.zeros(nf * 3, np.int32); me.loops.foreach_get("vertex_index", tri); tri = tri.reshape(-1, 3)
uv = np.zeros(nf * 6, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 3, 2)
# the tangents the normals are drawn in: Blender's own (MikkTSpace) for this unwrapping and these normals, at each corner
me.calc_tangents()
tg = np.zeros(nf * 9, np.float32); me.loops.foreach_get("tangent", tg); tg = tg.reshape(-1, 3, 3)
sg = np.zeros(nf * 3, np.float32); me.loops.foreach_get("bitangent_sign", sg); sg = sg.reshape(-1, 3)

# ---- the rays
if not NOBAKE:
    Z = np.load(D + "hair_hi.npz"); hco, hno, htri, huv = Z["co"], Z["no"], Z["tri"], Z["uv"]
    hm = bpy.data.meshes.new("hair_hi"); hm.vertices.add(len(hco)); hm.loops.add(len(htri) * 3); hm.polygons.add(len(htri))
    hm.vertices.foreach_set("co", np.c_[hco[:, 0], -hco[:, 2], hco[:, 1]].astype(np.float32).ravel())
    hm.loops.foreach_set("vertex_index", htri.ravel().astype(np.int32))
    hm.polygons.foreach_set("loop_start", np.arange(0, len(htri) * 3, 3, dtype=np.int32)); hm.polygons.foreach_set("loop_total", np.full(len(htri), 3, np.int32))
    hm.update(calc_edges=True)
    hm.polygons.foreach_set("use_smooth", np.ones(len(htri), bool))
    ul = hm.uv_layers.new(name="UVMap"); ul.data.foreach_set("uv", np.c_[huv[:, 0], 1.0 - huv[:, 1]].astype(np.float32).ravel())
    hm.normals_split_custom_set_from_vertices(np.c_[hno[:, 0], -hno[:, 2], hno[:, 1]].astype(np.float32).tolist())
    hi = bpy.data.objects.new("hair_hi", hm); bpy.context.scene.collection.objects.link(hi)
    mat = bpy.data.materials.new("his"); mat.use_nodes = True; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    ic = nt.nodes.new("ShaderNodeTexImage"); ic.image = bpy.data.images.load(D + "image0.jpg"); nt.links.new(ic.outputs["Color"], bs.inputs["Base Color"])
    inn = nt.nodes.new("ShaderNodeTexImage"); inn.image = bpy.data.images.load(D + "image2.png"); inn.image.colorspace_settings.name = "Non-Color"
    nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(inn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], bs.inputs["Normal"])
    hm.materials.append(mat)
    lm = bpy.data.materials.new("donnie_clay_hair"); lm.use_nodes = True; lnt = lm.node_tree; tn = lnt.nodes.new("ShaderNodeTexImage")
    me.materials.clear(); me.materials.append(lm)
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = int(arg.get("--samples", 2))
    sc.render.threads_mode = "AUTO"
    for o in bpy.data.objects: o.select_set(False)
    hi.select_set(True); low.select_set(True); bpy.context.view_layer.objects.active = low
    print("HI BUILT", round(time.time() - t0), "s", flush=True)
    for what, kw in (("colour", dict(type="DIFFUSE", pass_filter={"COLOR"})), ("normal", dict(type="NORMAL", normal_space="TANGENT"))):
        img = bpy.data.images.new("bake_" + what, SIZE * OVER, SIZE * OVER, alpha=True); img.generated_color = (0, 0, 0, 0)
        if what == "normal": img.colorspace_settings.name = "Non-Color"
        tn.image = img; lnt.nodes.active = tn; tn.select = True
        bpy.ops.object.bake(use_selected_to_active=True, cage_extrusion=CAGE, max_ray_distance=CAGE * 2.5, margin=0, use_clear=True, **kw)
        img.filepath_raw = D + "hair_%s.%s.raw.png" % (TIER, what); img.file_format = "PNG"; img.save()
        print("DRAWN", what, round(time.time() - t0), "s", flush=True)

# ---- the turned-in rim: each point of the cut's edge again, RIM inward along the surface's normal, one band of triangles; its unwrapping
# is the edge's own (no new chart, no new seam), its normals the edge's own (no bend in the light at the edge)
he = np.r_[tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]]; hf = np.r_[np.arange(nf), np.arange(nf), np.arange(nf)]; hc = np.r_[np.zeros(nf, int), np.ones(nf, int), np.full(nf, 2)]
key = np.sort(he, axis=1); key = key[:, 0].astype(np.int64) * nv + key[:, 1]; uk, inv, cnt = np.unique(key, return_inverse=True, return_counts=True)
on = cnt[inv] == 1; be, bf, bc = he[on], hf[on], hc[on]
bv = np.unique(be); new = -np.ones(nv, np.int64); new[bv] = nv + np.arange(len(bv))
co2 = np.r_[co, co[bv] - RIM * vn[bv]]; vn2 = np.r_[vn, vn[bv]]
ua, ub = uv[bf, bc], uv[bf, (bc + 1) % 3]; A, B = be[:, 0], be[:, 1]
rim_tri = np.r_[np.c_[B, A, new[A]], np.c_[B, new[A], new[B]]]; rim_uv = np.r_[np.stack([ub, ua, ua], 1), np.stack([ub, ua, ub], 1)]
tri2 = np.r_[tri, rim_tri]; uv2 = np.r_[uv, rim_uv]
ta_, tb_ = tg[bf, bc], tg[bf, (bc + 1) % 3]; sa_, sb_ = sg[bf, bc], sg[bf, (bc + 1) % 3]   # the rim takes its edge's tangents
tg2 = np.r_[tg, np.stack([tb_, ta_, ta_], 1), np.stack([tb_, ta_, tb_], 1)]; sg2 = np.r_[sg, np.stack([sb_, sa_, sa_], 1), np.stack([sb_, sa_, sb_], 1)]
# the cut's loops as ordered points (the outer edge, before the rim)
nxt = {}
for x, y in be.tolist(): nxt.setdefault(x, []).append(y)
loops = []; opened = 0
while nxt:
    s = next(iter(nxt)); lp = [s]; x = s
    while True:
        ys = nxt.get(x)
        if not ys: opened += 1; break          # an edge with no way on (a winding that is not one): said, not hidden
        y = ys.pop()
        if not ys: del nxt[x]
        if y == s: break
        lp.append(y); x = y
    loops.append(lp)
loops.sort(key=len, reverse=True)
# split by the seams: one point for each (place, unwrapping) pair
q = np.c_[tri2.ravel(), np.round(uv2.reshape(-1, 2) * 65536).astype(np.int64)]
u, first, idx = np.unique(q, axis=0, return_index=True, return_inverse=True)
P = co2[u[:, 0]]; N = vn2[u[:, 0]]; UV = uv2.reshape(-1, 2)[first]; I = idx.reshape(-1, 3).astype(np.int32)
f2 = lambda v: np.c_[v[:, 0], v[:, 2], -v[:, 1]].astype(np.float32)   # Blender's frame back to the file's
# one tangent a point: the mean of its corners', set square to the normal; the sign is the corners' (how far they part is said)
TG = np.zeros((len(P), 3), np.float64); np.add.at(TG, idx, tg2.reshape(-1, 3)); SG = np.zeros(len(P)); np.add.at(SG, idx, sg2.ravel()); CN = np.bincount(idx, minlength=len(P))
TG -= N * (TG * N).sum(1, keepdims=True); TG /= np.maximum(np.linalg.norm(TG, axis=1, keepdims=True), 1e-12)
part = np.degrees(np.arccos(np.clip((TG[idx] * tg2.reshape(-1, 3)).sum(1), -1, 1))); mixed = int((np.abs(SG) != CN).sum())
TA = np.c_[f2(TG), np.where(SG >= 0, 1.0, -1.0)].astype(np.float32)
# charts = joined groups in the unwrapping (without the rim)
par = np.arange(len(P))
def find(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
for t in I[:nf]:
    r = [find(int(v)) for v in t]; par[r[1]] = r[0]; par[find(r[2])] = r[0]
charts = len({find(int(v)) for v in np.unique(I[:nf])})
said = dict(tier=TIER, unwrapping=how, chartsAskedFor=CHARTS, charts=charts, seamEdges=int(nseam), pointsBeforeSeamsAndRim=int(nv), pointsOfTheRim=int(len(bv)),
            points=int(len(P)), triangles=int(len(I)), trianglesOfTheRim=int(len(rim_tri)), rimInward=RIM, loopsOfTheCut=[len(l) for l in loops], loopsOfTheCutThatDoNotClose=opened,
            cage=CAGE, raysReach=CAGE * 2.5, tangents="Blender's (MikkTSpace) at the corners, one a point; xyz in the file's frame, w the bitangent's sign as glTF's TANGENT",
            cornersTangentsPartFromThePoints_deg_mean_p99=[round(float(part.mean()), 2), round(float(np.percentile(part, 99)), 2)], pointsWithCornersOfBothSigns=mixed,
            pictureDrawnAt=SIZE * OVER, pictureKeptAt=SIZE, box=[f2(co).min(0).round(5).tolist(), f2(co).max(0).round(5).tolist()])
kw = {"edge%d" % i: f2(co[np.array(l)]) for i, l in enumerate(loops)}
np.savez(D + "hair_%s.npz" % TIER, ta=TA, co=f2(P), no=f2(N), uv=np.c_[UV[:, 0], 1.0 - UV[:, 1]].astype(np.float32), tri=I, nfHair=nf, said=json.dumps(said), **kw)
print("SAID", json.dumps(said), round(time.time() - t0), "s", flush=True)

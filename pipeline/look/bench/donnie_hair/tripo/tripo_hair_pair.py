"""A pair from the seat: a head builder's head file as it is, and the same file with the points of his hair shell moved to a fit's places (B1131 (3)).

    blender -b --python tripo_hair_pair.py -- --head <head>.glb --frame frames.json --key donnie.film --his <his shell>.npz --piece <piece>.npz --fit <piece>.fit.npz
        --eye -0.0012,0.51888,0.2268 --camDrop 0.01 --out <folder> [--hisHairNode hair] [--times 3] [--samples 24] [--halves as_is,compact,fit]

The pair differs only in where the shell's points stand: both halves are the builder's own file with its own materials and pictures. --piece is the piece before the
fit and --fit the same piece after it (same points, same order); each point of the builder's shell is matched to a point of --piece by its place (within 0.02 mm) and
moved to that point's place in --fit, its normal set to the fit's. Triangles of his shell with a point that has no match in --piece (the rim cut from the piece since,
points no triangle of the piece uses) are not drawn in the second half. frames.json[key]: s, R, t taking the file's frame to the head's own (metres).

Views (the seat of tripo_hair_on_head.py: a camera 1.22 m from the head's root, --camDrop m under the eye line, 400 mm of height at that distance; the lamp turns
with the camera): seat0 the head at rest, seatL and seatR the head turned 40 degrees to his left and to his right about the upright line through its root's origin.
Pictures, (510 x --times) x (600 x --times) px, nothing written on them: <view>.as_is.png (the file as it is), <view>.compact.png (the triangles the piece no longer
has not drawn, no point moved: the shell as the piece of --piece would stand in the file) and <view>.fit.png (those triangles not drawn and the points moved).
--halves as_is,compact,fit chooses which are drawn.
Counted beside, on a grid of 510 x 600 rays a view (views.json): the pixels where the skin is the nearest surface and the hair shell lies 0.05 to 10 mm behind it
(the skin standing through the hair), and the pixels where the hair is nearest; <view>.<half>.through.png marks the first white on the hair's grey.
"""
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a = sys.argv[sys.argv.index("--") + 1:]; arg = dict(zip(a[0::2], a[1::2])); OUT = arg["--out"]; os.makedirs(OUT, exist_ok=True)
F = json.load(open(arg["--frame"]))[arg["--key"]]; S = float(F["s"]); R = np.array(F["R"]); Tt = np.array(F["t"]); K = int(arg.get("--times", 3))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arg["--head"])
root = next(o for o in bpy.data.objects if o.parent is None); RT = np.array([root.location.x, root.location.z, -root.location.y])
bl = lambda p: np.c_[p[:, 0], -p[:, 2], p[:, 1]]
to_head = lambda co: S * (co @ R.T) + Tt
bpy.context.view_layer.update()
def world(ob):
    me = ob.data; c = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", c); c = c.reshape(-1, 3).astype(np.float64); M = np.array(ob.matrix_world); return c @ M[:3, :3].T + M[:3, 3]
def near(A, B):   # for each row of A the nearest row of B: index, distance
    idx = np.zeros(len(A), np.int64); d = np.zeros(len(A))
    for s in range(0, len(A), 512):
        D = np.linalg.norm(A[s:s + 512, None, :] - B[None, :, :], axis=2); idx[s:s + 512] = D.argmin(1); d[s:s + 512] = D.min(1)
    return idx, d
head = bpy.data.objects["head"]; hz = np.load(arg["--his"]); rec = dict(head=os.path.basename(arg["--head"]), key=arg["--key"])
if "--hisHairNode" in arg:
    shell = bpy.data.objects[arg["--hisHairNode"]]; me = shell.data; isShell = np.ones(len(me.polygons), bool)
else:
    shell = head; me = shell.data; W = world(shell); pv = np.zeros(len(me.polygons) * 3, np.int32); me.polygons.foreach_get("vertices", pv); pv = pv.reshape(-1, 3)
    mid = bl(to_head(hz["co"][hz["tri"]].mean(1)) + RT); _, d = near(W[pv].mean(1), mid); isShell = d < 2e-5
me = shell.data; W = world(shell); pv = np.zeros(len(me.polygons) * 3, np.int32); me.polygons.foreach_get("vertices", pv); pv = pv.reshape(-1, 3)
sv = np.unique(pv[isShell]); z0 = np.load(arg["--piece"]); z1 = np.load(arg["--fit"]); P0 = bl(to_head(z0["co"].astype(np.float64)) + RT); P1 = bl(to_head(z1["co"].astype(np.float64)) + RT); N1 = bl(z1["no"].astype(np.float64) @ R.T)
i, d = near(W[sv], P0); ok = d < 2e-5; mv = sv[ok]; to = i[ok]; has = np.zeros(len(W), bool); has[mv] = True
goneF = isShell & ~has[pv].all(1); moved = np.linalg.norm(P1[to] - W[mv], axis=1) * 1000
rec["shell"] = dict(triangles=int(isShell.sum()), points=int(len(sv)), pointsMatchedToThePiece=int(ok.sum()), pointsOfThePiece=int(len(P0)), pointsOfThePieceMatched=int(len(np.unique(to))),
                    trianglesNotDrawnInTheSecondHalf=int(goneF.sum()), moved_mm_5_50_95_most=[round(float(v), 2) for v in np.percentile(moved, [5, 50, 95]).tolist() + [moved.max()]])
# skin and other meshes for the rays
def tree(V, Fc): return BVHTree.FromPolygons([tuple(v) for v in V.tolist()], [tuple(int(x) for x in f) for f in Fc.tolist()])
if shell is head: skinT = tree(W, pv[~isShell])
else:
    Wh = world(head); ph = np.zeros(len(head.data.polygons) * 3, np.int32); head.data.polygons.foreach_get("vertices", ph); skinT = tree(Wh, ph.reshape(-1, 3))
# scene
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = int(arg.get("--samples", 24)); sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 510 * K, 600 * K, 100
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.render.image_settings.file_format = "PNG"; sc.render.film_transparent = False
GREY = 0.02; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (1, 1, 1, 1); bg.inputs["Strength"].default_value = 0.25
lp = w.node_tree.nodes.new("ShaderNodeLightPath"); bg2 = w.node_tree.nodes.new("ShaderNodeBackground"); bg2.inputs["Color"].default_value = (GREY, GREY, GREY, 1)
mx = w.node_tree.nodes.new("ShaderNodeMixShader"); wo = next(n for n in w.node_tree.nodes if n.type == "OUTPUT_WORLD")
w.node_tree.links.new(lp.outputs["Is Camera Ray"], mx.inputs["Fac"]); w.node_tree.links.new(bg.outputs["Background"], mx.inputs[1]); w.node_tree.links.new(bg2.outputs["Background"], mx.inputs[2]); w.node_tree.links.new(mx.outputs["Shader"], wo.inputs["Surface"])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_start = 0.01; cam.data.clip_end = 20
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sc.collection.objects.link(sun); sun.data.energy = 3.0; sun.data.angle = math.radians(5)
E_ = (to_head(np.array([[float(v) for v in arg["--eye"].split(",")]])) + RT)[0]; V = lambda x, y, zz: Vector((x, -zz, y))
D = 1.22; drop = float(arg.get("--camDrop", 0.01)); aim = V(0, E_[1] - 0.02, 0); views = {}
for nm, th in (("seat0", 0.0), ("seatL", 40.0), ("seatR", -40.0)):
    t = math.radians(th); views[nm] = dict(at=V(-D * math.sin(t), E_[1] - drop, D * math.cos(t)), headTurnedToHisLeftDeg=th)
def place(v):
    cam.data.type = "PERSP"; cam.data.sensor_fit = "VERTICAL"; cam.data.angle_y = 2 * math.atan(0.2 / D); f = (aim - v["at"]).normalized(); cam.location = v["at"]
    cam.rotation_euler = f.to_track_quat("-Z", "Y").to_euler(); bpy.context.view_layer.update(); m = cam.matrix_world; r = (m.to_3x3() @ Vector((1, 0, 0))).normalized(); u = (m.to_3x3() @ Vector((0, 1, 0))).normalized()
    ld = (f * math.cos(math.radians(35)) * math.cos(math.radians(30)) - u * math.sin(math.radians(35)) + r * math.cos(math.radians(35)) * math.sin(math.radians(30))).normalized()
    sun.rotation_euler = ld.to_track_quat("-Z", "Y").to_euler(); return f, r, u
def rays(v, hairT, name):
    f, r, u = place(v); o = v["at"]; th = 0.2 / D; img = np.zeros((600, 510), np.uint8); nh = ns = 0
    for jj in range(600):
        y = (0.5 - (jj + 0.5) / 600) * 2 * th
        for ii in range(510):
            x = ((ii + 0.5) / 510 - 0.5) * 2 * th * (510 / 600); dr = (f + r * x + u * y).normalized(); hh = hairT.ray_cast(o, dr)
            if hh[0] is None: continue
            hs = skinT.ray_cast(o, dr)
            if hs[0] is None or hh[3] <= hs[3]: nh += 1; img[jj, ii] = 90
            elif 0.00005 < hh[3] - hs[3] <= 0.010: ns += 1; img[jj, ii] = 255
    im = bpy.data.images.new("m", 510, 600); px = np.repeat(img[::-1].astype(np.float32).ravel() / 255.0, 4); px[3::4] = 1.0; im.pixels.foreach_set(px); im.filepath_raw = os.path.join(OUT, name); im.file_format = "PNG"; im.save(); bpy.data.images.remove(im)
    return dict(hairNearest=nh, skinStandingThroughTheHair=ns)
rec["views"] = {}
def half(tag, hairT):
    for nm, v in views.items():
        place(v); sc.render.filepath = os.path.join(OUT, "%s.%s.png" % (nm, tag)); bpy.ops.render.render(write_still=True)
        rec["views"].setdefault(nm, dict(headTurnedToHisLeftDeg=v["headTurnedToHisLeftDeg"], camera=[round(x, 5) for x in v["at"]]))[tag] = rays(v, hairT, "%s.%s.through.png" % (nm, tag))
HALVES = arg.get("--halves", "as_is,compact,fit").split(",")
if "as_is" in HALVES: half("as_is", tree(W, pv[isShell]))
# the middle: the shell as the piece has it since (the triangles the piece no longer has are not drawn), no point moved
gone = bpy.data.materials.new("not_drawn"); gone.use_nodes = True; nt = gone.node_tree; nt.nodes.clear(); o_ = nt.nodes.new("ShaderNodeOutputMaterial"); t_ = nt.nodes.new("ShaderNodeBsdfTransparent"); nt.links.new(t_.outputs[0], o_.inputs[0])
me.materials.append(gone); mi = np.zeros(len(me.polygons), np.int32); me.polygons.foreach_get("material_index", mi); mi[goneF] = len(me.materials) - 1; me.polygons.foreach_set("material_index", mi); me.update()
if "compact" in HALVES: half("compact", tree(W, pv[isShell & ~goneF]))
# the last: the shell's points to the fit's places
Mi = np.linalg.inv(np.array(shell.matrix_world)); L1 = P1[to] @ Mi[:3, :3].T + Mi[:3, 3]; n = len(me.vertices)
cn = np.zeros(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get("vector", cn); cn = cn.reshape(-1, 3); lv = np.zeros(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv); vn = np.zeros((n, 3), np.float32); vn[lv] = cn
Mr = np.array(shell.matrix_world)[:3, :3]; nl = N1[to] @ Mr; nl /= np.maximum(np.linalg.norm(nl, axis=1, keepdims=True), 1e-30); vn[mv] = nl
c = np.zeros(n * 3, np.float32); me.vertices.foreach_get("co", c); c = c.reshape(-1, 3); delta = np.zeros((n, 3), np.float32); delta[mv] = L1.astype(np.float32) - c[mv]
if me.shape_keys:
    for kb in me.shape_keys.key_blocks:
        k = np.zeros(n * 3, np.float32); kb.data.foreach_get("co", k); kb.data.foreach_set("co", (k.reshape(-1, 3) + delta).ravel())
me.vertices.foreach_set("co", (c + delta).ravel())
me.update(); me.normals_split_custom_set_from_vertices(vn.tolist()); me.update(); bpy.context.view_layer.update()
W2 = world(shell); rec["shell"]["pointsOffTheFitsPlaceAfterTheMove_mm_most"] = round(float(np.linalg.norm(W2[mv] - P1[to], axis=1).max() * 1000), 5)
if "fit" in HALVES: half("fit", tree(W2, pv[isShell & ~goneF]))
json.dump(rec, open(os.path.join(OUT, "views.json" if len(HALVES) == 3 else "views.%s.json" % "_".join(HALVES)), "w"), indent=1); print("DONE", json.dumps(rec))

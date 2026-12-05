"""Stills of a head file's ears from the seat (B1158): the file as it is, and the same picture with counted triangles painted.

    blender -b --python ear_still.py -- --head <head>.glb --frame frames.json --key donnie.film --eye -0.0012,0.51888,0.2268 --camDrop 0.01 --out <folder> --tag film
        [--marks marks.<tier>.hisLeft.npz,marks.<tier>.hisRight.npz] [--views seatL,seatR] [--lights seat,soft] [--times 6] [--crop ear|head] [--samples 24]

The seat is tripo_hair_pair.py's: a camera 1.22 m from the head's root, --camDrop m under the eye line, 400 mm of height at that distance; seat0 the head at rest,
seatL the head turned 40 degrees to his left (his right ear to the camera), seatR to his right. Lights, both mine and neither the game's: "seat" a sun 35 degrees up
and 30 to the side that turns with the camera over a dim sky (as in the pairs of B1131); "soft" an even white sky of strength 1.0 with a 3.6 m lamp 2.6 m off, 34
degrees to the side and 25 up (the sizes of the head builder's shots_seat.json; a stand-in for a studio light, not his proof light).
--crop ear: only the box of the ear's triangles (of --marks' "ear" lists) is drawn, at (510 x --times) x (600 x --times) px a whole frame. Nothing is written on a picture.
With --marks a second picture <..>.marked.png paints: red the triangles whose winding opposes the file's own normals, yellow those at a fold of over 120 degrees
(not red), light blue those whose three picture places lie within one texel (not red or yellow), green those with under a fifth of the ear's
middle count of texels a mm in their thinnest direction (ear_stretch.py), dark blue those that cover no texel's middle, violet those with over half their texels
also covered by a triangle that stands over 1 mm away in space (both ear_overlap.py). Where a triangle is in more than one list the earlier colour here wins. The lists are by the file's triangle rows. --clay 1 adds <..>.clay.png: every material one grey, the pictures
unread, the file's normals kept (the shape alone). --only marked|clay draws no plain picture.
"""
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]; arg = dict(zip(a[0::2], a[1::2])); OUT = arg["--out"]; os.makedirs(OUT, exist_ok=True); TAG = arg.get("--tag", "head")
F = json.load(open(arg["--frame"]))[arg["--key"]]; S = float(F["s"]); R = np.array(F["R"]); Tt = np.array(F["t"]); K = int(arg.get("--times", 6))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arg["--head"])
root = next(o for o in bpy.data.objects if o.parent is None); RT = np.array([root.location.x, root.location.z, -root.location.y])
to_head = lambda co: S * (co @ R.T) + Tt
bpy.context.view_layer.update(); head = bpy.data.objects["head"]; me = head.data
c = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", c); c = c.reshape(-1, 3).astype(np.float64); M = np.array(head.matrix_world); W = c @ M[:3, :3].T + M[:3, 3]
pv = np.zeros(len(me.polygons) * 3, np.int32); me.polygons.foreach_get("vertices", pv); pv = pv.reshape(-1, 3)
marks = [np.load(p) for p in arg["--marks"].split(",")] if "--marks" in arg else []
if marks:   # the file's triangle rows are the mesh's polygons, row for row: checked on the count and on the places
    import struct
    b = open(arg["--head"], "rb").read(); jl = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + jl]); B = b[20 + jl + 8:]
    mi = next(i for i, m in enumerate(J["meshes"]) if m["name"] == "head"); pr = J["meshes"][mi]["primitives"][0]
    def acc(i):
        A = J["accessors"][i]; v = J["bufferViews"][A["bufferView"]]; n = {"SCALAR": 1, "VEC3": 3}[A["type"]]; dt = {5123: "<u2", 5125: "<u4", 5126: "<f4"}[A["componentType"]]
        return np.frombuffer(B, dt, A["count"] * n, v.get("byteOffset", 0) + A.get("byteOffset", 0)).reshape(-1, n)
    P = acc(pr["attributes"]["POSITION"]).astype(np.float64); T = acc(pr["indices"]).reshape(-1, 3).astype(np.int64); assert len(T) == len(pv), (len(T), len(pv))
    off = np.abs(c[pv] - np.stack([P[T][..., 0], -P[T][..., 2], P[T][..., 1]], -1)).max(); assert off < 1e-5, off; print("ROWS", len(T), "polygons as the file's triangles, most off", off)
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = int(arg.get("--samples", 24)); sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 510 * K, 600 * K, 100
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.render.image_settings.file_format = "PNG"; sc.render.film_transparent = False
GREY = 0.02; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (1, 1, 1, 1)
lp = w.node_tree.nodes.new("ShaderNodeLightPath"); bg2 = w.node_tree.nodes.new("ShaderNodeBackground"); bg2.inputs["Color"].default_value = (GREY, GREY, GREY, 1)
mx = w.node_tree.nodes.new("ShaderNodeMixShader"); wo = next(n for n in w.node_tree.nodes if n.type == "OUTPUT_WORLD")
w.node_tree.links.new(lp.outputs["Is Camera Ray"], mx.inputs["Fac"]); w.node_tree.links.new(bg.outputs["Background"], mx.inputs[1]); w.node_tree.links.new(bg2.outputs["Background"], mx.inputs[2]); w.node_tree.links.new(mx.outputs["Shader"], wo.inputs["Surface"])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_start = 0.01; cam.data.clip_end = 20
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sc.collection.objects.link(sun); sun.data.angle = math.radians(5)
lamp = bpy.data.objects.new("lamp", bpy.data.lights.new("lamp", "AREA")); sc.collection.objects.link(lamp); lamp.data.shape = "SQUARE"; lamp.data.size = 3.6
E_ = (to_head(np.array([[float(v) for v in arg["--eye"].split(",")]])) + RT)[0]; V = lambda x, y, zz: Vector((x, -zz, y))
D = 1.22; drop = float(arg.get("--camDrop", 0.01)); aim = V(0, E_[1] - 0.02, 0); TH = dict(seat0=0.0, seatL=40.0, seatR=-40.0)
def place(nm, light):
    t = math.radians(TH[nm]); at = V(-D * math.sin(t), E_[1] - drop, D * math.cos(t))
    cam.data.type = "PERSP"; cam.data.sensor_fit = "VERTICAL"; cam.data.angle_y = 2 * math.atan(0.2 / D); f = (aim - at).normalized(); cam.location = at
    cam.rotation_euler = f.to_track_quat("-Z", "Y").to_euler(); bpy.context.view_layer.update(); m = cam.matrix_world; r = (m.to_3x3() @ Vector((1, 0, 0))).normalized(); u = (m.to_3x3() @ Vector((0, 1, 0))).normalized()
    if light == "seat":
        ld = (f * math.cos(math.radians(35)) * math.cos(math.radians(30)) - u * math.sin(math.radians(35)) + r * math.cos(math.radians(35)) * math.sin(math.radians(30))).normalized()
        sun.rotation_euler = ld.to_track_quat("-Z", "Y").to_euler(); sun.data.energy = 3.0; lamp.data.energy = 0.0; bg.inputs["Strength"].default_value = 0.25
    else:
        ld = (f * math.cos(math.radians(25)) * math.cos(math.radians(34)) - u * math.sin(math.radians(25)) + r * math.cos(math.radians(25)) * math.sin(math.radians(34))).normalized()
        lamp.location = aim - ld * 2.6; lamp.rotation_euler = ld.to_track_quat("-Z", "Y").to_euler(); lamp.data.energy = 250.0; sun.data.energy = 0.0; bg.inputs["Strength"].default_value = 1.0
    return at, f, r, u
def border(nm, at, f, r, u, pts, pad=0.012):
    th = 0.2 / D; d = pts - np.array(at); z = d @ np.array(f); x = (d @ np.array(r)) / z / (th * 510 / 600) * 0.5 + 0.5; y = (d @ np.array(u)) / z / th * 0.5 + 0.5
    sc.render.use_border = True; sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_max_x = max(0.0, float(x.min()) - pad * 600 / 510), min(1.0, float(x.max()) + pad * 600 / 510); sc.render.border_min_y, sc.render.border_max_y = max(0.0, float(y.min()) - pad), min(1.0, float(y.max()) + pad)
earOf = dict(seatL=1, seatR=0)   # marks are given his left first, his right second; seatL shows his right ear
def paint(col):
    m = bpy.data.materials.new("paint"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = col + (1,); e.inputs["Strength"].default_value = 1.0; nt.links.new(e.outputs[0], o.inputs[0]); return m
rec = {}
for nm in ([] if "--only" in arg else arg.get("--views", "seatL,seatR").split(",")):
    for light in arg.get("--lights", "seat,soft").split(","):
        at, f, r, u = place(nm, light)
        if arg.get("--crop", "ear") == "ear" and marks: border(nm, at, f, r, u, W[np.unique(pv[marks[earOf[nm]]["ear"]])])
        elif arg.get("--crop") == "head": border(nm, at, f, r, u, W, 0.004)
        sc.render.filepath = os.path.join(OUT, "%s.%s.%s.png" % (TAG, nm, light)); bpy.ops.render.render(write_still=True)
        rec["%s.%s" % (nm, light)] = dict(headTurnedToHisLeftDeg=TH[nm], border=[round(v, 4) for v in (sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y)] if sc.render.use_border else None)
if marks and arg.get("--marked", "1") == "1":
    n0 = len(me.materials); [me.materials.append(paint(cl)) for cl in ((1.0, 0.0, 0.0), (1.0, 0.85, 0.0), (0.2, 0.8, 1.0), (0.75, 0.2, 1.0), (0.0, 0.25, 1.0), (0.0, 0.8, 0.2))]
    mi = np.zeros(len(me.polygons), np.int32); me.polygons.foreach_get("material_index", mi); cnt = {}
    for mk in marks:
        if "shared" in mk: mi[mk["shared"]] = n0 + 3; mi[mk["noTexel"]] = n0 + 4
        if "thin" in mk: mi[mk["thin"]] = n0 + 5
        mi[mk["oneTexel"]] = n0 + 2; mi[mk["fold"]] = n0 + 1; mi[mk["opposed"]] = n0
    me.polygons.foreach_set("material_index", mi); me.update()
    for nm in arg.get("--views", "seatL,seatR").split(","):
        for light in arg.get("--lights", "seat,soft").split(",")[:1]:
            at, f, r, u = place(nm, light)
            if arg.get("--crop", "ear") == "ear": border(nm, at, f, r, u, W[np.unique(pv[marks[earOf[nm]]["ear"]])])
            sc.render.filepath = os.path.join(OUT, "%s.%s.%s.marked.png" % (TAG, nm, light)); bpy.ops.render.render(write_still=True)
if arg.get("--clay", "0") == "1":   # the shape alone: one grey for every material of the file, its pictures unread; the file's normals stay
    for mt in bpy.data.materials:
        mt.use_nodes = True; nt = mt.node_tree; nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); d = nt.nodes.new("ShaderNodeBsdfDiffuse"); d.inputs["Color"].default_value = (0.6, 0.6, 0.6, 1); nt.links.new(d.outputs[0], o.inputs[0])
    for nm in arg.get("--views", "seatL,seatR").split(","):
        at, f, r, u = place(nm, "seat")
        if marks: border(nm, at, f, r, u, W[np.unique(pv[marks[earOf[nm]]["ear"]])])
        sc.render.filepath = os.path.join(OUT, "%s.%s.clay.png" % (TAG, nm)); bpy.ops.render.render(write_still=True)
json.dump(rec, open(os.path.join(OUT, "%s.stills.json" % TAG), "w"), indent=1); print("DONE", json.dumps(rec))

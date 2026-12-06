"""Stills of one file from the player's seat with the head turned by the game's own turn, under the head builder's even light (B1184 (1), (3)).

    blender -b --python ear_seat.py -- --file <head>.glb | <his file>.glb --frames frames.json --key donnie.film [--his 1] --eye -0.0012,0.51888,0.2268
        --seat 0.898,-0.02,0.857 --views rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85 [--mirror 0] --times 3 [--box x0,y0,z0,x1,y1,z1] --out <folder> --tag film

The seat: the player's eye from the man's head centre in the man's own axes (x his left, y up, z forward), metres; for Donnie (0.898, -0.02, 0.857) from the faces'
owner's numbers (player eye [0, 1.25, 0.898], Donnie's head centre [0.857, 1.27, 0] facing [-1, 0, 0]): 1.241 m off, 46.3 degrees to his left. The head centre is taken
as the point between the eyes (--eye, his file's frame, taken into the head's by frames.json[key], plus the head file's root move).
A view is name:yaw:pitch, the head's whole turn in the room in degrees (yaw + to his left about y: the game's face.head.yaw + face.shoulders.yaw; pitch + down about x;
order YXZ). The head is turned about the upright line through the point 80 mm behind the eyes; the few mm the game's neck and chest bones also carry the head are
not drawn. Here the camera is carried round the still head by the turn's inverse, which is the same picture under an even sky.
--mirror 1 puts the seat on his other side (x negated): not a seat of the game, it shows his right ear as the seat shows his left.
--hisArrays <folder>: his own file drawn from its arrays as tripo_load.py took them out of it (points, normals, unwrapping, triangles; his three pictures byte for
byte: colour, roughness in green and metal in blue, normal), the triangles wholly under --hisLeastY (his units, default 0.2: under the collar) left out; no --file.
--his 1: the file is his own as it came, placed in the head's frame by frames.json[key] and the head file's root move (--root, default 0,0,0.072).
Light: the head builder's of his sheet at 15bdad7a: the sky alone, white, strength 1.0, no lamp; view transform Standard; Cycles; no backdrop (the picture has alpha).
One frame is 510 x 600 px times --times for 400 mm of height at the seat's distance; --box (mm, the head mesh's own frame) draws only that box's part of the frame.
Blender reads a normal picture by MikkTSpace tangents; the game by the unwrapping's slopes at each pixel. Nothing is written on a picture.
"""
import bpy, sys, os, json, math, hashlib
import numpy as np
from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index("--") + 1:]; arg = dict(zip(a[0::2], a[1::2])); OUT = arg["--out"]; os.makedirs(OUT, exist_ok=True); TAG = arg.get("--tag", "head"); K = int(arg.get("--times", 3))
F = json.load(open(arg["--frames"]))[arg["--key"]]; S = float(F["s"]); R = np.array(F["R"]); Tt = np.array(F["t"]); ROOT = np.array([float(v) for v in arg.get("--root", "0,0,0.072").split(",")])
bpy.ops.wm.read_factory_settings(use_empty=True)
if "--hisArrays" in arg:      # his file from its own arrays (tripo_load.py: P, N, UV, I and his three pictures byte for byte), the triangles wholly under --hisLeastY (his units) left out
    W_ = arg["--hisArrays"]; P = np.load(W_ + "/P.npy"); N = np.load(W_ + "/N.npy"); UV = np.load(W_ + "/UV.npy"); I = np.load(W_ + "/I.npy").astype(np.int64)
    I = I[(P[I][:, :, 1] > float(arg.get("--hisLeastY", "0.2"))).any(1)]; u, inv = np.unique(I.ravel(), return_inverse=True); I = inv.reshape(-1, 3).astype(np.int32); P = P[u]; N = N[u]; UV = UV[u]
    me = bpy.data.meshes.new("his"); me.vertices.add(len(P)); me.loops.add(len(I) * 3); me.polygons.add(len(I))
    me.vertices.foreach_set("co", np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).astype(np.float32).ravel()); me.loops.foreach_set("vertex_index", I.ravel()); me.polygons.foreach_set("loop_start", np.arange(0, len(I) * 3, 3, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(len(I), 3, np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(I), bool)); me.update(calc_edges=True); me.validate(clean_customdata=False)
    uvl = me.uv_layers.new(name="UVMap"); uvl.data.foreach_set("uv", np.stack([UV[I.ravel(), 0], 1.0 - UV[I.ravel(), 1]], 1).astype(np.float32).ravel())
    me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).astype(np.float32).tolist())
    mt = bpy.data.materials.new("his"); mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes["Principled BSDF"]
    def pic(f, cs):
        n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(os.path.join(W_, f)); n.image.colorspace_settings.name = cs; return n
    c_ = pic("image0.jpg", "sRGB"); r_ = pic("image1.jpg", "Non-Color"); n_ = pic("image2.png", "Non-Color"); sp = nt.nodes.new("ShaderNodeSeparateColor"); nm_ = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(c_.outputs["Color"], bs.inputs["Base Color"]); nt.links.new(r_.outputs["Color"], sp.inputs["Color"]); nt.links.new(sp.outputs["Green"], bs.inputs["Roughness"]); nt.links.new(sp.outputs["Blue"], bs.inputs["Metallic"])
    nt.links.new(n_.outputs["Color"], nm_.inputs["Color"]); nt.links.new(nm_.outputs["Normal"], bs.inputs["Normal"]); me.materials.append(mt)
    ob = bpy.data.objects.new("his", me); bpy.context.scene.collection.objects.link(ob); arg["--his"] = "1"; DRAWN = "his file from its arrays: %d triangles of %d" % (len(I), len(np.load(W_ + "/I.npy", mmap_mode="r")))
else:
    bpy.ops.import_scene.gltf(filepath=arg["--file"]); DRAWN = os.path.basename(arg["--file"])
objs = list(bpy.context.scene.objects)
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
if arg.get("--his", "0") == "1":
    M = Matrix.Identity(4)
    for i in range(3):
        for j in range(3): M[i][j] = S * R[i, j]
        M[i][3] = Tt[i] + ROOT[i]
    e = bpy.data.objects.new("placed", None); bpy.context.scene.collection.objects.link(e); e.matrix_world = C @ M @ C.inverted()
    for o in objs:
        if o.parent is None: o.parent = e
    RT = ROOT
else:
    root = next(o for o in objs if o.parent is None); RT = np.array([root.location.x, root.location.z, -root.location.y])
bpy.context.view_layer.update()
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = int(arg.get("--samples", 48)); sc.cycles.use_denoising = False; sc.render.threads_mode = "FIXED"; sc.render.threads = 4
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.render.film_transparent = True; sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
w = bpy.data.worlds.new("even"); w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.0; sc.world = w
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 510 * K, 600 * K, 100
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_start = 0.05; cam.data.clip_end = 20
E_ = S * (np.array([float(v) for v in arg["--eye"].split(",")]) @ R.T) + Tt + RT; seat = np.array([float(v) for v in arg.get("--seat", "0.898,-0.02,0.857").split(",")])
if arg.get("--mirror", "0") == "1": seat[0] = -seat[0]
pivot = E_ + np.array([0, -0.02, -0.08]); D = float(np.linalg.norm(seat)); V = lambda p: Vector((p[0], -p[2], p[1])); rec = {}
box = None
if "--box" in arg:
    b = [float(v) / 1000.0 for v in arg["--box"].split(",")]; box = np.array([[x, y, z] for x in (b[0], b[3]) for y in (b[1], b[4]) for z in (b[2], b[5])]) + RT
for spec in arg["--views"].split(","):
    nm, yaw, pitch = spec.split(":"); yaw = float(yaw) * (-1 if arg.get("--mirror", "0") == "1" else 1); pitch = float(pitch); cy, sy = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); cx, sx = math.cos(math.radians(pitch)), math.sin(math.radians(pitch))
    Rh = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])      # the head's turn: yaw about y, then pitch about x (YXZ)
    at = pivot + Rh.T @ ((E_ + seat) - pivot); up = Rh.T @ np.array([0, 1, 0.0]); aim = pivot
    f = (V(aim) - V(at)).normalized(); cam.location = V(at); q = f.to_track_quat("-Z", "Y"); cam.rotation_euler = q.to_euler(); bpy.context.view_layer.update()
    # roll so the room's upright (turned with the camera) stands upright in the frame
    m = cam.matrix_world.to_3x3(); r = m @ Vector((1, 0, 0)); u = m @ Vector((0, 1, 0)); upb = V(up); roll = math.atan2(upb.dot(r), upb.dot(u)); cam.rotation_euler = (q @ Matrix.Rotation(-roll, 3, "Z").to_quaternion()).to_euler(); bpy.context.view_layer.update()
    cam.data.type = "PERSP"; cam.data.sensor_fit = "VERTICAL"; cam.data.angle_y = 2 * math.atan(0.2 / D)
    sc.render.use_border = False
    if box is not None:
        m = cam.matrix_world.to_3x3(); r = np.array(m @ Vector((1, 0, 0))); u = np.array(m @ Vector((0, 1, 0))); fw = -np.array(m @ Vector((0, 0, 1))); pts = np.array([V(p) for p in box]); d = pts - np.array(V(at)); z = d @ fw; th = 0.2 / D
        x = (d @ r) / z / (th * 510 / 600) * 0.5 + 0.5; y = (d @ u) / z / th * 0.5 + 0.5; sc.render.use_border = True; sc.render.use_crop_to_border = True
        # the border is laid on whole pixels so that two files drawn with one box give frames of one size
        sc.render.border_min_x = max(0.0, math.floor(float(x.min()) * 510 * K) / (510 * K)); sc.render.border_max_x = min(1.0, math.ceil(float(x.max()) * 510 * K) / (510 * K))
        sc.render.border_min_y = max(0.0, math.floor(float(y.min()) * 600 * K) / (600 * K)); sc.render.border_max_y = min(1.0, math.ceil(float(y.max()) * 600 * K) / (600 * K))
    sc.render.filepath = os.path.join(OUT, "%s.%s.png" % (TAG, nm)); bpy.ops.render.render(write_still=True)
    rec[nm] = dict(file=os.path.basename(sc.render.filepath), headsTurnInTheRoomDeg=dict(yawToHisLeft=yaw, pitchDown=pitch), cameraFromTheHeadsCentreInTheHeadsOwnAxesM=[round(float(v), 4) for v in (Rh.T @ ((E_ + seat) - pivot) + pivot - E_)],
                   seatM=seat.tolist(), distanceM=round(D, 4), times=K, border=[round(v, 5) for v in (sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y)] if sc.render.use_border else None)
json.dump(dict(tool="ear_seat.py", drawn=DRAWN, drawnSha256=(hashlib.sha256(open(arg["--file"], "rb").read()).hexdigest() if "--file" in arg else None), key=arg["--key"], his=arg.get("--his", "0") == "1", mirror=arg.get("--mirror", "0") == "1",
               engine="CYCLES", samples=sc.cycles.samples, blender=bpy.app.version_string, light=dict(sky=1.0, skyColour=[1, 1, 1], lamps=0, viewTransform="Standard"), framePx=[510 * K, 600 * K], stills=rec),
          open(os.path.join(OUT, "%s.seat.json" % TAG), "w"), indent=1); print("DONE", json.dumps(rec))

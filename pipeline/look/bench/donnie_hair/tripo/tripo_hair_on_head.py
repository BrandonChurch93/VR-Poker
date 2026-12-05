"""A fitted hair piece drawn on a head builder's own head file, his own hair shell made unseen (B1111 (4)): the hair builder's reading, not the builder's proof.

    blender -b --python tripo_hair_on_head.py -- --head <head>.glb --piece <fitted piece>.npz --colour <piece>.colour.jpg --frame frames.json --key donnie.film
        --his <his shell>.npz --eye -0.0012,0.51888,0.2268 --camDrop 0.01 --out <folder> [--hisHairNode hair] [--rough 0.64]

frames.json[key]: s, R, t taking the file's frame to the head's own (metres): p = s R co + t. --his: the builder's shell in the file's frame (co, tri); its
triangles in the head's mesh are found by their middles and given a see-through material (where his hair is a node of its own, --hisHairNode, the node is not drawn).
With neither --his nor --hisHairNode (a head whose hair is in its skin, with no shell of its own) nothing of the head is made unseen.
--eye: the eye point in the file's frame. Views, each 510 x 600 px:
  under  from behind and below: orthographic, 1.5 px a mm, looking forward and 35 degrees up at the back's lower edge
  side   his left side, orthographic, the eye line on the middle row (as tripo_hair_views.py)
  front  orthographic, the eye line on the middle row
  seatL, seatR  from the seat: a camera 1.22 m from the head's root, --camDrop m under the eye line, 400 mm of height at that distance (18.6 degrees), the head turned
         40 degrees to his left and to his right about the upright line through its root's origin. The lamp turns with the camera.
Two pictures a view: <view>.png (the look: the head's own materials, the piece with its colour picture, no normal picture) and <view>.faces.png (which side of which
triangle is the nearest hair: body from outside green, body from inside red, rim from outside blue, rim from inside magenta; all else black). views.json: the cameras.
"""
import bpy, sys, os, json, math
import numpy as np
from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index("--") + 1:]; arg = dict(zip(a[0::2], a[1::2])); OUT = arg["--out"]; os.makedirs(OUT, exist_ok=True)
F = json.load(open(arg["--frame"]))[arg["--key"]]; S = float(F["s"]); R = np.array(F["R"]); Tt = np.array(F["t"])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=arg["--head"])
root = next(o for o in bpy.data.objects if o.parent is None); RT = np.array([root.location.x, root.location.z, -root.location.y])   # the root's step, in the file's axes order (x, y up, z front)
bl = lambda p: np.c_[p[:, 0], -p[:, 2], p[:, 1]]                       # y up, z front -> Blender's z up
to_head = lambda co: S * (co @ R.T) + Tt                                  # the file's frame -> the head's own (metres)
gone = bpy.data.materials.new("his_shell_unseen"); gone.use_nodes = True; nt = gone.node_tree; nt.nodes.clear(); o_ = nt.nodes.new("ShaderNodeOutputMaterial"); t_ = nt.nodes.new("ShaderNodeBsdfTransparent"); nt.links.new(t_.outputs[0], o_.inputs[0])
rec = dict(head=os.path.basename(arg["--head"]), piece=os.path.basename(arg["--piece"]), root=[float(v) for v in RT], hisShell={})
if "--hisHairNode" in arg:
    ob = bpy.data.objects[arg["--hisHairNode"]]; ob.hide_render = True; rec["hisShell"] = dict(node=ob.name, notDrawn=True, triangles=len(ob.data.polygons))
elif "--his" in arg:
    from mathutils import kdtree
    hz = np.load(arg["--his"]); mid = bl(to_head(hz["co"][hz["tri"]].mean(1))); ob = bpy.data.objects["head"]; me = ob.data; kd = kdtree.KDTree(len(mid))
    for i, q in enumerate(mid.tolist()): kd.insert(q, i)
    kd.balance(); c = np.zeros(len(me.polygons) * 3, np.float32); me.polygons.foreach_get("center", c); c = c.reshape(-1, 3); hit = np.array([kd.find(q)[2] < 2e-5 for q in c.tolist()])
    me.materials.append(gone); k = len(me.materials) - 1; mi = np.zeros(len(me.polygons), np.int32); me.polygons.foreach_get("material_index", mi); mi[hit] = k; me.polygons.foreach_set("material_index", mi); me.update()
    rec["hisShell"] = dict(trianglesOfHisShell=int(len(mid)), facesOfTheHeadMadeUnseen=int(hit.sum()), facesOfTheHead=int(len(hit)))
# the piece
z = np.load(arg["--piece"]); co = bl(to_head(z["co"].astype(np.float64)) + RT); no = bl(z["no"].astype(np.float64) @ R.T); tri = z["tri"].reshape(-1, 3); nb = int(z["trianglesBeforeTheRim"]); uv = z["uv"][tri.ravel()]
me = bpy.data.meshes.new("piece"); me.from_pydata(co.tolist(), [], tri.tolist()); me.update()
ul = me.uv_layers.new(name="UVMap"); ul.data.foreach_set("uv", np.c_[uv[:, 0], 1.0 - uv[:, 1]].astype(np.float32).ravel())
me.normals_split_custom_set_from_vertices(no.astype(np.float32).tolist())
look_m = bpy.data.materials.new("piece_look"); look_m.use_nodes = True; nt = look_m.node_tree; bs = nt.nodes["Principled BSDF"]; ic = nt.nodes.new("ShaderNodeTexImage"); ic.image = bpy.data.images.load(arg["--colour"])
nt.links.new(ic.outputs["Color"], bs.inputs["Base Color"]); bs.inputs["Roughness"].default_value = float(arg.get("--rough", 0.64)); bs.inputs["Metallic"].default_value = 0.0
def flat(name, front, back):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); g = nt.nodes.new("ShaderNodeNewGeometry"); mx = nt.nodes.new("ShaderNodeMixShader")
    e1 = nt.nodes.new("ShaderNodeEmission"); e1.inputs["Color"].default_value = (*front, 1); e2 = nt.nodes.new("ShaderNodeEmission"); e2.inputs["Color"].default_value = (*back, 1)
    nt.links.new(g.outputs["Backfacing"], mx.inputs["Fac"]); nt.links.new(e1.outputs[0], mx.inputs[1]); nt.links.new(e2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0]); return m
body_m = flat("body_faces", (0, 1, 0), (1, 0, 0)); rim_m = flat("rim_faces", (0, 0, 1), (1, 0, 1)); black = flat("black", (0, 0, 0), (0, 0, 0))
me.materials.append(look_m); me.materials.append(look_m); me.polygons.foreach_set("material_index", (np.arange(len(tri)) >= nb).astype(np.int32)); me.update()
piece = bpy.data.objects.new("piece", me); bpy.context.scene.collection.objects.link(piece)
# scene
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = int(arg.get("--samples", 24)); sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 510, 600, 100
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.render.image_settings.file_format = "PNG"; sc.render.film_transparent = False
GREY = 0.02; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (1, 1, 1, 1); bg.inputs["Strength"].default_value = 0.25
lp = w.node_tree.nodes.new("ShaderNodeLightPath"); bg2 = w.node_tree.nodes.new("ShaderNodeBackground"); bg2.inputs["Color"].default_value = (GREY, GREY, GREY, 1)
mx = w.node_tree.nodes.new("ShaderNodeMixShader"); wo = next(n for n in w.node_tree.nodes if n.type == "OUTPUT_WORLD")
w.node_tree.links.new(lp.outputs["Is Camera Ray"], mx.inputs["Fac"]); w.node_tree.links.new(bg.outputs["Background"], mx.inputs[1]); w.node_tree.links.new(bg2.outputs["Background"], mx.inputs[2]); w.node_tree.links.new(mx.outputs["Shader"], wo.inputs["Surface"])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.clip_start = 0.01; cam.data.clip_end = 20
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sc.collection.objects.link(sun); sun.data.energy = 3.0; sun.data.angle = math.radians(5)
E_ = (to_head(np.array([[float(v) for v in arg["--eye"].split(",")]])) + RT)[0]                                   # the eye point, y up, in the scene
pc = to_head(z["co"].astype(np.float64)) + RT; back = pc[pc[:, 2] < np.median(pc[:, 2])]; ylow = float(back[:, 1].min()); zmin = float(pc[:, 2].min())
V = lambda x, y, zz: Vector((x, -zz, y))                                                                              # y up -> Blender
views = {}; c35, s35 = math.cos(math.radians(35)), math.sin(math.radians(35))
views["under"] = dict(kind="ORTHO", look=V(0, s35, c35), centre=V(0, ylow + 0.07, zmin + 0.09))
views["side"] = dict(kind="ORTHO", look=V(-1, 0, 0), centre=V(0, E_[1], E_[2] - 0.13))
views["front"] = dict(kind="ORTHO", look=V(0, 0, -1), centre=V(E_[0], E_[1], 0))
D = 1.22; drop = float(arg.get("--camDrop", 0.01)); aim = V(0, E_[1] - 0.02, 0)
for nm, th in (("seatL", 40.0), ("seatR", -40.0)):   # the head turned th degrees to his left = the camera gone round the other way
    t = math.radians(th); views[nm] = dict(kind="PERSP", at=V(-D * math.sin(t), E_[1] - drop, D * math.cos(t)), aim=aim, headTurnedToHisLeftDeg=th)
rec["views"] = {}; rec["eyeInTheScene"] = [float(v) for v in E_]; rec["backsLowestY"] = ylow
def place(v):
    if v["kind"] == "ORTHO":
        cam.data.type = "ORTHO"; cam.data.ortho_scale = 0.4; f = v["look"].normalized(); cam.location = v["centre"] - f * 5.0
    else:
        cam.data.type = "PERSP"; cam.data.sensor_fit = "VERTICAL"; cam.data.angle_y = 2 * math.atan(0.2 / D); f = (v["aim"] - v["at"]).normalized(); cam.location = v["at"]
    cam.rotation_euler = f.to_track_quat("-Z", "Y").to_euler(); bpy.context.view_layer.update(); m = cam.matrix_world; r = (m.to_3x3() @ Vector((1, 0, 0))).normalized(); u = (m.to_3x3() @ Vector((0, 1, 0))).normalized()
    ld = (f * math.cos(math.radians(35)) * math.cos(math.radians(30)) - u * math.sin(math.radians(35)) + r * math.cos(math.radians(35)) * math.sin(math.radians(30))).normalized()
    sun.rotation_euler = ld.to_track_quat("-Z", "Y").to_euler(); return f, r, u
for nm, v in views.items():
    f, r, u = place(v); sc.render.filepath = os.path.join(OUT, nm + ".png"); bpy.ops.render.render(write_still=True)
    rec["views"][nm] = dict(kind=v["kind"], camera=[round(x, 5) for x in cam.location], looksAlong=[round(x, 5) for x in f], right=[round(x, 5) for x in r], axes="Blender's: x his left, y his back, z up", **({"headTurnedToHisLeftDeg": v["headTurnedToHisLeftDeg"]} if v["kind"] == "PERSP" else {"pxPerMm": 1.5}))
# which side of which triangle
me.materials[0] = body_m; me.materials[1] = rim_m
for ob in bpy.data.objects:
    if ob.type == "MESH" and ob is not piece:
        for i, m in enumerate(ob.data.materials):
            if m is not gone: ob.data.materials[i] = black
bg.inputs["Strength"].default_value = 0.0; bg2.inputs["Color"].default_value = (0, 0, 0, 1); sun.data.energy = 0.0; sc.cycles.samples = 1; sc.cycles.filter_width = 0.01; sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 32
for nm, v in views.items():
    place(v); sc.render.filepath = os.path.join(OUT, nm + ".faces.png"); bpy.ops.render.render(write_still=True)
json.dump(rec, open(os.path.join(OUT, "views.json"), "w"), indent=1); print("DONE", json.dumps(rec["hisShell"]))

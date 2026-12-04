"""Quick look at a mesh: front, his-right side, back, his-left side, three-quarter, in one strip.
  blender --background --python pipeline/generated/preview_mesh.py -- in.glb out.png [size] [yaw_offset_deg]
Cycles on the CPU (the build machine has no GPU), 12 samples, one sun beside the camera. No judgement is made here."""
import bpy, sys, math, os
from mathutils import Vector
argv = sys.argv[sys.argv.index("--") + 1:]
src, out = argv[0], argv[1]
size = int(argv[2]) if len(argv) > 2 else 640
yaw0 = float(argv[3]) if len(argv) > 3 else 0.0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for o in objs:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
ctr = (mn + mx) / 2; ext = mx - mn
print("PREVIEW bounds", tuple(round(v, 4) for v in mn), tuple(round(v, 4) for v in mx), "tris", sum(len(o.data.loop_triangles) or (o.data.calc_loop_triangles() or len(o.data.loop_triangles)) for o in objs))
sc = bpy.context.scene
# no GPU or EGL on the build machine: Cycles on the CPU, few samples, a key sun that follows the camera
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 12; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 2; sc.render.threads_mode = "FIXED"; sc.render.threads = 2
sc.view_settings.view_transform = "Standard"
for o in objs:
    if not o.data.materials:
        m = bpy.data.materials.new("plain"); m.diffuse_color = (0.8, 0.8, 0.8, 1); o.data.materials.append(m)
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sc.collection.objects.link(sun); sun.data.energy = 3.0; sun.data.angle = 0.2
sc.render.resolution_x = size; sc.render.resolution_y = size
sc.render.film_transparent = False
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True; sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.35, 0.35, 0.35, 1)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = max(ext) * 1.08
tiles = []
for i, (yaw, pitch) in enumerate([(0, 0), (90, 0), (180, 0), (270, 0), (35, 12)]):
    a = math.radians(yaw + yaw0); p = math.radians(pitch); d = max(ext) * 3
    # glTF import: the model's +Z (front) becomes Blender -Y; yaw 0 looks at the front
    pos = ctr + Vector((-math.sin(a) * math.cos(p) * d, -math.cos(a) * math.cos(p) * d, math.sin(p) * d))
    cam.location = pos
    cam.rotation_euler = (ctr - pos).to_track_quat("-Z", "Y").to_euler()
    a2 = a + math.radians(35); sp = ctr + Vector((-math.sin(a2) * d, -math.cos(a2) * d, 0.6 * d))
    sun.rotation_euler = (ctr - sp).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = f"{out}.{i}.png"; bpy.ops.render.render(write_still=True); tiles.append(sc.render.filepath)
import numpy as np
ims = []
for t in tiles:
    im = bpy.data.images.load(t); w, h = im.size
    a = np.array(im.pixels[:]).reshape(h, w, 4)[::-1]; ims.append(a); os.remove(t)
strip = np.concatenate(ims, 1)[::-1]
o = bpy.data.images.new("strip", strip.shape[1], strip.shape[0]); o.pixels = strip.ravel().tolist()
o.filepath_raw = out; o.file_format = "PNG"; o.save()

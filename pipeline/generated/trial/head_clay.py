"""Clay stills of a generated head mesh (plain grey, one light, no colour) and a Draco copy small enough for the repo.

  blender --background --python pipeline/generated/trial/head_clay.py -- <head.glb> <out dir> <side: right|left> [<draco out.glb>]

Writes <out>/clay_front.png and <out>/clay_side.png (orthographic, transparent ground, 1200 px, the same scale in both)
and prints the mesh's counts. The side still shows the man's own <side> (nose toward picture-right for "right").
"""
import bpy, sys, math, os, json
from mathutils import Vector
argv = sys.argv[sys.argv.index("--") + 1:]
src, out, side = argv[0], argv[1], argv[2]; draco = argv[3] if len(argv) > 3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
if len(objs) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = ob.data; me.calc_loop_triangles()
counts = dict(points=len(me.vertices), triangles=len(me.loop_triangles))
if draco:
    for m in list(me.materials): me.materials.clear()
    bpy.ops.export_scene.gltf(filepath=draco, export_format="GLB", use_selection=True, export_normals=False, export_texcoords=False, export_materials="NONE", export_animations=False,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_draco_position_quantization=16, export_yup=True)
    counts["draco_bytes"] = os.path.getsize(draco)
for p in me.polygons: p.use_smooth = True
clay = bpy.data.materials.new("clay"); clay.use_nodes = True
b = clay.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (0.55, 0.55, 0.55, 1); b.inputs["Roughness"].default_value = 0.75
me.materials.clear(); me.materials.append(clay)
mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for c in ob.bound_box:
    w = ob.matrix_world @ Vector(c); mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
ctr = (mn + mx) / 2; ext = mx - mn
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 2
sc.render.threads_mode = "FIXED"; sc.render.threads = 2; sc.view_settings.view_transform = "Standard"
sc.render.resolution_x = 1200; sc.render.resolution_y = 1200; sc.render.film_transparent = True
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True; sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.2, 0.2, 0.2, 1)
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sc.collection.objects.link(sun); sun.data.energy = 4.0; sun.data.angle = 0.05
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = max(ext) * 1.04; counts["ortho_scale"] = cam.data.ortho_scale; counts["bounds_blender"] = [list(mn), list(mx)]
d = max(ext) * 3
for name, yaw in (("front", 0.0), ("side", 90.0 if side == "right" else -90.0)):
    a = math.radians(yaw)       # yaw 0: camera in front (Blender -Y); +90: camera on his right (Blender -X)
    pos = ctr + Vector((-math.sin(a) * d, -math.cos(a) * d, 0)); cam.location = pos; cam.rotation_euler = (ctr - pos).to_track_quat("-Z", "Y").to_euler()
    a2 = a + math.radians(28); sp = ctr + Vector((-math.sin(a2) * d, -math.cos(a2) * d, 0.45 * d)); sun.rotation_euler = (ctr - sp).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(out, f"clay_{name}.png"); bpy.ops.render.render(write_still=True)
print("CLAY " + json.dumps(counts))

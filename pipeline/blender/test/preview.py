"""Look at a test head: load a .glb back into Blender, set some shapes, and
render stills on the processor (Cycles, no window, no graphics card).

    .tools/blender/blender --background --factory-startup \
        --python pipeline/blender/test/preview.py -- \
        out/work/phase0/test-head.film.sparse.nonormals.glb out/work/phase0/preview \
        rest= jawOpen=jawOpen:1 smile=mouthSmileLeft:1,mouthSmileRight:1

Each argument after the folder is `<label>=<shape>:<value>,...`; one PNG each.
It also proves the file loads back with its shapes (the importer reads the
sparse accessors). Not part of the build; a way to see what was measured.
"""
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:]
glb, out_dir, poses = argv[0], argv[1], argv[2:] or ["rest="]
os.makedirs(out_dir, exist_ok=True)

for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=glb)
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
print("[preview] loaded %s: %s" % (os.path.basename(glb), ", ".join(
    "%s (%d shapes)" % (o.name, len(o.data.shape_keys.key_blocks) - 1 if o.data.shape_keys else 0) for o in meshes)))

scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 24
scene.cycles.use_denoising = False
scene.cycles.seed = 0
scene.render.resolution_x = 640
scene.render.resolution_y = 640
scene.render.image_settings.file_format = "PNG"

world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.05, 0.055, 1)
scene.world = world

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
cam.data.lens = 85
cam.location = (0.16, -0.62, 0.02)                  # in front, a little to the man's left
cam.rotation_euler = (math.radians(89.0), 0.0, math.radians(14.5))
scene.collection.objects.link(cam)
scene.camera = cam
for name, loc, watts in (("key", (0.5, -0.6, 0.5), 60.0), ("fill", (-0.6, -0.5, 0.0), 12.0)):
    light = bpy.data.objects.new(name, bpy.data.lights.new(name, "AREA"))
    light.data.energy = watts
    light.data.size = 0.5
    light.location = loc
    direction = -light.location
    light.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(light)

for pose in poses:
    label, _, spec = pose.partition("=")
    want = {}
    for item in filter(None, spec.split(",")):
        k, _, v = item.partition(":")
        want[k] = float(v or 1.0)
    for o in meshes:
        if not o.data.shape_keys:
            continue
        for kb in o.data.shape_keys.key_blocks[1:]:
            kb.value = want.get(kb.name, 0.0)
    scene.render.filepath = os.path.join(out_dir, label + ".png")
    bpy.ops.render.render(write_still=True)
    print("[preview] wrote %s" % scene.render.filepath)

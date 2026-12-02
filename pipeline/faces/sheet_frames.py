"""Stills of a head wearing the faces of chosen frames of a performance file (for a review sheet).

  .tools/blender/blender -b --python pipeline/faces/sheet_frames.py -- <job.json>

Called by `npm run faces -- sheet`. The job names the head (.glb), the stills to make and, for each,
the value of every shape by NAME. The camera looks straight at the mouth from the front; the mouth
is found by the head's own shapes (mouthRollUpper, mouthRollLower), never by a point number, so the
script holds for a new head. These are stills: nobody watches the motion here.

THE CIGAR IS MOVED AS THE GAME MOVES IT, unless the job says `"ride": false`. The head file names, on
the node of the man's own thing, how far each shape carries it (`extras.rideM`, metres a shape at 1);
the face player adds those moves up for the face it shows (src/faces/head.ts, `applyFace`), and so does
this script. Until Dec 2, 2026, 8:20 AM MT this script left the cigar where it lies at rest, which the
game never draws: every review pair before that hour was drawn that way (README.md, "The cigar in the
stills"). `"ride": false` draws the old way, for a like-for-like look at an old sheet.
"""
import json
import math
import struct
import sys

import bpy
from mathutils import Vector

job = json.load(open(sys.argv[sys.argv.index("--") + 1]))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=job["glb"])
scene = bpy.context.scene
heads = [o for o in scene.objects if o.type == "MESH" and o.data.shape_keys]
head = max(heads, key=lambda o: len(o.data.vertices))
keys = head.data.shape_keys.key_blocks
basis = keys[0].data

# the own thing's ride, read from the file by NAME (the JSON part of the .glb), and its node here
ride = {}
thing = None
if job.get("ride", True):
    with open(job["glb"], "rb") as f:
        f.read(12)
        size, _kind = struct.unpack("<II", f.read(8))
        doc = json.loads(f.read(size))
    for node in doc.get("nodes", []):
        if isinstance(node.get("extras", {}).get("rideM"), dict):
            ride = node["extras"]["rideM"]
            thing = scene.objects.get(node["name"])
thing_rest = thing.location.copy() if thing else None

# the middle of the mouth: the points the two lip rolls move most
moved = []
for name in ("mouthRollUpper", "mouthRollLower"):
    block = keys[name].data
    far = [(block[i].co - basis[i].co).length for i in range(len(basis))]
    top = max(far)
    moved += [head.matrix_world @ basis[i].co for i, d in enumerate(far) if d >= 0.3 * top]
centre = sum(moved, Vector()) / len(moved)

cam_data = bpy.data.cameras.new("sheet")
cam_data.type = "ORTHO"
cam_data.ortho_scale = job.get("widthM", 0.17)
cam = bpy.data.objects.new("sheet", cam_data)
scene.collection.objects.link(cam)
# glTF's front (+Z) is Blender's -Y: stand in front and look back at the face, a little above the mouth
cam.location = (centre.x, centre.y - 1.0, centre.z + 0.015)
cam.rotation_euler = (math.pi / 2, 0, 0)
scene.camera = cam

sun_data = bpy.data.lights.new("sun", "SUN")
sun_data.energy = 3.0
sun = bpy.data.objects.new("sun", sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler = (math.radians(60), 0, math.radians(20))
world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.5, 0.5, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.8
scene.world = world

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = job.get("samples", 16)
scene.cycles.use_denoising = False
scene.render.resolution_x = scene.render.resolution_y = job.get("size", 320)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"

missing = set()
for still in job["stills"]:
    for block in keys[1:]:
        block.value = 0.0
    move = Vector((0, 0, 0))
    for name, value in still["shapes"].items():
        if name in keys:
            keys[name].value = value
        else:
            missing.add(name)
        if name in ride:
            m = ride[name]
            move += Vector((m[0], -m[2], m[1])) * value          # glTF (x, y, z) is Blender (x, -z, y)
    if thing:
        thing.location = thing_rest + move
    scene.render.filepath = still["file"]
    bpy.ops.render.render(write_still=True)
print("THE OWN THING:", f"moved by the file's ride ({len(ride)} shapes)" if thing else "left at rest (the job says so, or the file names no ride)")
if missing:
    print("SHAPES NOT ON THE HEAD:", sorted(missing))

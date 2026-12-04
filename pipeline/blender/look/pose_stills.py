"""Stills of a built head file (the .glb as the game gets it) in any mix of shapes, from four sides of the mouth.

  .tools/blender/blender --background --factory-startup --python pipeline/blender/look/pose_stills.py -- \
      <head.glb> <out folder> <tag>:<shape>=<value>,<shape>=<value> [<tag>:...] [--samples=16] [--size=560] [--height=0.2] [--views=front,three,left,player]
      [--lamp-in-eyes=0]

For each tag it writes <out folder>/<tag>_<view>.png. The head is read from the file; the cigar is moved by the
file's own rideM (weight times the move, summed), as the game moves it; the eyes do not turn. Same light and backdrop as
build_head.py's stills (look.json, render). The picture is centred a little under the place where the cigar
crosses the lips. Views (the camera's place from that centre; -Y is his front, +X his left, the cigar's side):
  front   straight from the front
  three   three quarter, from his left
  left    the side, from his left
  player  from the front, 1.2 m away and 8 degrees above (a stand-in for the player's eye: the table is 1.2 m
          across and the player's eyes are 0.46 m over it; the angle is the builder's own number, STATED)
--lamp-in-eyes=0 (off unless given; without it every pixel is as it was): the still's own lamp (one area lamp,
1.6 m square, about 2.1 m away) is taken out of the eyeballs' mirror, and nothing is put in its place. Without the
flag the lamp shows in each eyeball as a pale grey block on the iris (17 x 7 px = 7.9 x 3.3 mm in the front still
at --size=860 --height=0.40). With it the eyeballs are lit by a twin of the lamp (same place, size and watts) that
no mirror shows, and the head and the cigar by the lamp as before; the eyes then carry no point of light at all.
The game draws its own point; no still of this tool shows it. What the flag moves outside the eyes is in
trials/sheets/eye_lamp.table.md (MEASURED). A pair on one sheet is drawn with the same setting on both sides.
It writes nothing but the stills and reads no file under references/approved/.
"""
import json
import math
import os
import struct
import sys

import bpy
from mathutils import Vector

ARGV = sys.argv[sys.argv.index("--") + 1:]
GLB, OUT = ARGV[0], ARGV[1]
POSES = [a for a in ARGV[2:] if not a.startswith("--")]
FLAG = {a.split("=")[0]: a.split("=", 1)[1] for a in ARGV[2:] if a.startswith("--") and "=" in a}
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, "look.json")))["render"]
SIZE = int(FLAG.get("--size", 560))
HEIGHT = float(FLAG.get("--height", 0.2))
VIEWS = {"front": ((0, -1, 0), None), "three": ((0.7, -0.7, 0.0), None), "left": ((1, -0.05, 0), None),
         "player": ((0, -math.cos(math.radians(8)), math.sin(math.radians(8))), 1.2)}
WANT = FLAG.get("--views", "front,three,left,player").split(",")

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=GLB)
b = open(GLB, "rb").read()
J = json.loads(b[20:20 + struct.unpack("<I", b[12:16])[0]])
ride = next(n for n in J["nodes"] if n.get("name") == "cigar")["extras"]["rideM"]
head, cigar = bpy.data.objects["head"], bpy.data.objects["cigar"]
home = cigar.location.copy()
place = cigar.matrix_world.translation.copy()

sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = int(FLAG.get("--samples", R["samples"]))
sc.cycles.use_denoising = True
sc.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w")
w.use_nodes = True
nt = w.node_tree
bg = nt.nodes["Background"]
bg.inputs[0].default_value = (0.82, 0.82, 0.82, 1)
bg.inputs[1].default_value = R["world"]
seen = nt.nodes.new("ShaderNodeBackground")
seen.inputs[0].default_value = (R["backdrop"],) * 3 + (1,)
mix, lp = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeLightPath")
nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
nt.links.new(bg.outputs[0], mix.inputs[1])
nt.links.new(seen.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
sc.world = w
L = bpy.data.lights.new("key", "AREA")
L.energy, L.size = R["keyWatts"], 1.6
lo = bpy.data.objects.new("key", L)
lo.location = (-0.9, -1.7, 0.8)
sc.collection.objects.link(lo)
lo.rotation_euler = (Vector((0, 0, -0.03)) - lo.location).to_track_quat("-Z", "Y").to_euler()
if FLAG.get("--lamp-in-eyes") == "0":
    # the eyeballs alone: the key lamp no longer lights them; a twin of it that no mirror shows does
    balls = [o for o in bpy.data.objects if o.name.startswith("eyeball")]

    def group(name, state):
        c = bpy.data.collections.new(name)
        for o in balls:
            c.objects.link(o)
        for link in c.collection_objects:
            link.light_linking.link_state = state
        return c

    lo.light_linking.receiver_collection = group("key_not_the_eyes", "EXCLUDE")
    L2 = bpy.data.lights.new("key_eyes", "AREA")
    L2.energy, L2.size = L.energy, L.size
    l2 = bpy.data.objects.new("key_eyes", L2)
    l2.location, l2.rotation_euler = lo.location, lo.rotation_euler
    sc.collection.objects.link(l2)
    l2.visible_glossy = False
    l2.light_linking.receiver_collection = group("key_the_eyes", "INCLUDE")
cam = bpy.data.cameras.new("cam")
cam.sensor_fit, cam.sensor_height = "VERTICAL", 24
co = bpy.data.objects.new("cam", cam)
sc.collection.objects.link(co)
sc.camera = co
sc.render.resolution_x = sc.render.resolution_y = SIZE
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
centre = Vector((0.012, place.y + 0.02, place.z - 0.02))
os.makedirs(OUT, exist_ok=True)

for p in POSES:
    tag, _, rest = p.partition(":")
    wts = {k: float(v) for k, v in (x.split("=") for x in rest.split(",") if x)}
    kb = head.data.shape_keys.key_blocks
    for k in kb:
        if k.name != "Basis":
            k.value = wts.get(k.name, 0.0)
    missing = [k for k in wts if k not in kb]
    if missing:
        raise SystemExit(f"FAIL: the file has no shape {missing}")
    mv = Vector((0, 0, 0))
    for k, x in wts.items():
        m = ride.get(k)
        if m:
            mv += x * Vector((m[0], -m[2], m[1]))          # the file's frame (Y up, +Z front) to Blender's (Z up, -Y front)
    cigar.location = home + mv
    for v in WANT:
        d, dist = VIEWS[v]
        d = Vector(d).normalized()
        cam.lens = 90 if dist is None else dist * cam.sensor_height / HEIGHT
        far = HEIGHT * cam.lens / cam.sensor_height
        co.location = centre + d * far
        co.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
        sc.render.filepath = os.path.join(OUT, f"{tag}_{v}.png")
        bpy.ops.render.render(write_still=True)
        print("STILL", sc.render.filepath, "ride mm", [round(x * 1000, 1) for x in mv])

"""One head file at rest through one camera under one even light (lead's B1178 (1)): front and three-quarter.

  blender --background --factory-startup --python rest_stills.py -- <glb> <out folder> <name> <samples> <his | tier>

his : Brandon's file as it came. Nothing in it is changed: it is loaded with its own material and its three pictures,
      and the OBJECT is scaled and stepped into the game head's frame (tripo.json frame: metres a unit and the origin
      between the eyes; the camera and the light are rest_sheet.json's), so the three heads stand at one place before one camera.
tier: a built head file; its root node's own step is taken off, as the proof camera's stills do.
The light: an even sky from every side and nothing else (no lamp, no neon). The ground the camera sees is the proofs'.
Cycles on the CPU, 2 threads. No paid call.
"""
import bpy, json, math, os, sys
from mathutils import Vector

A = sys.argv[sys.argv.index("--") + 1:]
GLB, OUT, NAME, SAMPLES, KIND = A[0], A[1], A[2], int(A[3]), A[4]
HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "tripo.json")))
S = json.load(open(os.path.join(HERE, "rest_sheet.json")))
GROUND = json.load(open(os.path.join(HERE, "..", "vince.json")))["proofs"]["groundRgb"]
os.makedirs(OUT, exist_ok=True)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=GLB)
F = T["frame"]; s = F["metresAUnit"]
origin = (F["middleX"], F["eyeLineY"], F["irisFrontZ"] - F["eyeballRadiusM"] / s)        # the file's own axes: y up, z front
for o in bpy.data.objects:
    if o.parent is None:
        if KIND == "his":
            o.scale = (s, s, s); o.location = (-s * origin[0], s * origin[2], -s * origin[1])   # the scene's axes: z up, -y front
        else:
            o.location = (0, 0, 0)


def lin8(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.threads_mode = "FIXED"; sc.render.threads = 2
sc.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); w.use_nodes = True; nt = w.node_tree
bg = nt.nodes["Background"]; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = S["skyStrength"]
seen = nt.nodes.new("ShaderNodeBackground"); seen.inputs[0].default_value = tuple(lin8(c) for c in GROUND) + (1,)
mix, lp = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeLightPath")
nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(seen.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
sc.world = w
cam = bpy.data.cameras.new("cam"); cam.sensor_fit, cam.sensor_height, cam.lens = "VERTICAL", S["sensorMm"], S["lensMm"]
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
rec = {"samples": SAMPLES, "kind": KIND, "views": {}, "points": 0, "triangles": 0}
for o in bpy.data.objects:
    if o.type == "MESH":
        o.data.calc_loop_triangles(); rec["points"] += len(o.data.vertices); rec["triangles"] += len(o.data.loop_triangles)
for view, yaw in S["yawsDeg"].items():
    sc.render.resolution_x, sc.render.resolution_y = S["size"]; sc.render.resolution_percentage = 100
    dv = Vector((math.sin(math.radians(yaw)), -math.cos(math.radians(yaw)), 0))
    co.location = Vector(S["centreM"]) + dv * (S["heightM"] * cam.lens / cam.sensor_height)
    co.rotation_euler = (-dv).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT, f"{NAME}_{view}.png")
    bpy.ops.render.render(write_still=True)
    rec["views"][view] = {"yawToHisLeftDeg": yaw}
json.dump(rec, open(os.path.join(OUT, f"{NAME}_shots.json"), "w"), indent=1)
print("stills written")

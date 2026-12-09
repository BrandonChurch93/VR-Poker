"""Brandon's head of Vince, still: front and side through the old head's proof camera, under the old proof's lamp.
  blender --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- <head.glb> <out folder> <name> [samples] [faces json] [pick]
With a faces json (laugh_faces.ts's) and a pick's name the head wears that pick's shapes, as the faces' player gave them.
The eyeballs are turned by the pick's eyeLook weights, as the game turns them (eye_turn.py).
The head alone (no body), in its own frame (the root's step is taken off, as the old proof stills had none).
Nothing is written on a picture."""
import bpy, json, math, os, sys
from mathutils import Matrix, Vector
A = sys.argv[sys.argv.index("--") + 1:]
GLB, OUT, NAME = A[0], A[1], A[2]; SAMPLES = int(A[3]) if len(A) > 3 else 48
SHAPES = json.load(open(A[4]))["picks"][A[5]]["shapes"] if len(A) > 5 else {}
HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True; sys.path.insert(0, HERE)
import eye_turn  # noqa: E402
T = json.load(open(os.path.join(HERE, "tripo.json")))["proof"]
PR = json.load(open(os.path.join(HERE, "..", "vince.json")))["proofs"]
LAMP, GROUND = PR["lamp"], PR["groundRgb"]
os.makedirs(OUT, exist_ok=True)
WORN = {}
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=GLB)
for o in bpy.data.objects:
    if o.parent is None:
        o.location = (0, 0, 0)
    if o.type == "MESH":
        for p in o.data.polygons:
            p.use_smooth = True
        if o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                if kb.name in SHAPES:
                    kb.value = SHAPES[kb.name]; WORN[kb.name] = SHAPES[kb.name]


# the eyeballs turned as the game turns them: each eye's two angles from the pick's eyeLook weights (eye_turn.py)
EYES = eye_turn.turns(SHAPES)
for side, ball in (("left", "eyeball_L"), ("right", "eyeball_R")):
    o, e = bpy.data.objects.get(ball), EYES[side]
    e["turned"] = o is not None
    if o is not None:
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = o.rotation_quaternion @ (Matrix.Rotation(math.radians(e["yawToHisLeftDeg"]), 4, "Z") @ Matrix.Rotation(math.radians(e["pitchDownDeg"]), 4, "X")).to_quaternion()


def lin8(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.threads_mode = "FIXED"; sc.render.threads = 2
sc.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); w.use_nodes = True; nt = w.node_tree
bg = nt.nodes["Background"]; bg.inputs[0].default_value = (0.8, 0.8, 0.8, 1); bg.inputs[1].default_value = LAMP["skyStrength"]
seen = nt.nodes.new("ShaderNodeBackground"); seen.inputs[0].default_value = tuple(lin8(c) for c in GROUND) + (1,)
mix, lp = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeLightPath")
nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); nt.links.new(bg.outputs[0], mix.inputs[1]); nt.links.new(seen.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])
sc.world = w
L = bpy.data.lights.new("key", "AREA"); L.energy, L.size = LAMP["watts"], LAMP["sizeM"]
lo = bpy.data.objects.new("key", L); lo.location = tuple(LAMP["atM"]); sc.collection.objects.link(lo)
lo.rotation_euler = (Vector((0, 0, -0.03)) - lo.location).to_track_quat("-Z", "Y").to_euler()
cam = bpy.data.cameras.new("cam"); cam.sensor_fit, cam.sensor_height, cam.lens = "VERTICAL", T["sensorMm"], T["lensMm"]
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
rec = {"metresPerPixel": T["views"]["front"][1] / T["size"][1], "samples": SAMPLES, "shapesWorn": WORN, "eyeballsTurned": EYES, "eyeTurnDegrees": eye_turn.limits(), "shapesAskedAndNotInTheFile": sorted(set(SHAPES) - set(WORN)), "views": {}}
for view, (c, h, d) in T["views"].items():
    L.energy = LAMP["watts"] * (PR.get("lampSide", {}).get("wattsShare", 1.0) if view.startswith("side") else 1.0)
    sc.render.resolution_x, sc.render.resolution_y = T["size"]; sc.render.resolution_percentage = 100
    dv = Vector(d).normalized()
    co.location = Vector(c) + dv * (h * cam.lens / cam.sensor_height)
    co.rotation_euler = (-dv).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT, f"{NAME}_{view}.png")
    bpy.ops.render.render(write_still=True)
    rec["views"][view] = {"centreM": c, "heightM": h, "direction": d, "lampWattsShare": L.energy / LAMP["watts"]}
json.dump(rec, open(os.path.join(OUT, f"{NAME}_shots.json"), "w"), indent=1)
print("stills written")

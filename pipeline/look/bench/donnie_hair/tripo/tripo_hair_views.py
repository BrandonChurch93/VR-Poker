"""Blender: front, side and back of the file's own hair and of the two reduced tiers, the same camera and lamp for all three.

    blender -b --python tripo_hair_views.py -- --work <folder> --name donnie --hair <folder of tripo_hair_pack.py> --out <folder>
        --mm 529.262 --eye -0.0012,0.51888,0.2268 [--px 1.5 --frame 340,400 --sideCentre 130] [--sideFaces right] [--whole 1] [--only side] [--skip his]

--mm: millimetres to one unit of the file; --eye: the middle of the face on the eye line and the front of the eye, in the file's units
(both STATED by the head's builder from his cut). Each picture is --frame millimetres wide and high at --px pixels a millimetre,
the eye line at its middle row; front and back are centred on the face's middle, side on a column --sideCentre mm behind the eye's front,
the face toward the left (his left side seen), as the sheet's profile. --space object: the tiers' normal pictures are read as
<tier>.normal.object.png, normals in the file's frame (written by tripo_hair_redraw_back.py --views), not in a tangent frame. A side of the hair seen from inside is drawn as the grey ground.
The lamp stands 35 degrees up and 30 degrees to the left of the camera in every view.
"""
import sys, json, math
import bpy
import numpy as np
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index("--") + 1:]
arg = dict(zip(a[0::2], a[1::2])); D = arg["--work"] + "/" + arg["--name"] + "/"; H = arg["--hair"] + "/" + arg["--name"] + "_hair."; OUT = arg["--out"] + "/"
MM = float(arg["--mm"]); EYE = [float(v) for v in arg["--eye"].split(",")]; PX = float(arg.get("--px", 1.5))
FW, FH = [float(v) for v in arg.get("--frame", "340,400").split(",")]; SIDE = float(arg.get("--sideCentre", 130))
GREY = (46 / 255.0) ** 2.2
B = lambda v: Vector((v[0], -v[2], v[1]))   # the file's frame to Blender's

for o in list(bpy.data.objects): bpy.data.objects.remove(o)


def material(name, colour, normal, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; bs = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    ic = nt.nodes.new("ShaderNodeTexImage"); ic.image = bpy.data.images.load(colour); nt.links.new(ic.outputs["Color"], bs.inputs["Base Color"])
    inn = nt.nodes.new("ShaderNodeTexImage"); inn.image = bpy.data.images.load(normal); inn.image.colorspace_settings.name = "Non-Color"
    nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(inn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], bs.inputs["Normal"])
    if normal.endswith(".object.png"): nm.space = "OBJECT"   # --space object: the picture holds normals in the file's frame (Blender's axes), not in a tangent frame
    bs.inputs["Roughness"].default_value = rough; bs.inputs["Metallic"].default_value = 0.0
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (GREY, GREY, GREY, 1); geo = nt.nodes.new("ShaderNodeNewGeometry"); mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(geo.outputs["Backfacing"], mix.inputs["Fac"]); nt.links.new(bs.outputs["BSDF"], mix.inputs[1]); nt.links.new(em.outputs["Emission"], mix.inputs[2]); nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return m


def mesh(name, co, no, tri, uv_corner, mat):
    me = bpy.data.meshes.new(name); me.vertices.add(len(co)); me.loops.add(len(tri) * 3); me.polygons.add(len(tri))
    me.vertices.foreach_set("co", np.c_[co[:, 0], -co[:, 2], co[:, 1]].astype(np.float32).ravel()); me.loops.foreach_set("vertex_index", tri.ravel().astype(np.int32))
    me.polygons.foreach_set("loop_start", np.arange(0, len(tri) * 3, 3, dtype=np.int32)); me.polygons.foreach_set("loop_total", np.full(len(tri), 3, np.int32))
    me.update(calc_edges=True); me.polygons.foreach_set("use_smooth", np.ones(len(tri), bool))
    ul = me.uv_layers.new(name="UVMap"); ul.data.foreach_set("uv", np.c_[uv_corner[:, 0], 1.0 - uv_corner[:, 1]].astype(np.float32).ravel())
    me.normals_split_custom_set_from_vertices(np.c_[no[:, 0], -no[:, 2], no[:, 1]].astype(np.float32).tolist()); me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob


Z = np.load(D + "hair_hi.npz"); rough = float(json.loads(str(Z["said"]))["hisMeanRoughness"])
if arg.get("--whole", "0") == "1":   # the whole of his file, as it is (its own points, normals, unwrapping), the same camera and lamp
    P, N, UV, I = (np.load(D + n + ".npy") for n in ("P", "N", "UV", "I")); I = I.reshape(-1, 3)
    obs = {"whole": mesh("whole", P, N, I, UV[I.ravel()], material("his", D + "image0.jpg", D + "image2.png", rough))}; del P, N, UV, I
else:
    obs = {"his": mesh("his", Z["co"], Z["no"], Z["tri"], Z["uv"], material("his", D + "image0.jpg", D + "image2.png", rough))}
    for t in ("film", "rough"):
        z = np.load(H + t + ".npz"); obs[t] = mesh(t, z["co"], z["no"], z["tri"], z["uv"][z["tri"].ravel()], material(t, H + t + ".colour.jpg", H + t + (".normal.object.png" if arg.get("--space") == "object" else ".normal.jpg"), rough))
del Z

sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = int(arg.get("--samples", 24)); sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = int(round(FW * PX)), int(round(FH * PX)), 100
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.render.image_settings.file_format = "PNG"; sc.render.film_transparent = False
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes["Background"]; bg.inputs["Color"].default_value = (1, 1, 1, 1); bg.inputs["Strength"].default_value = 0.25
# the ground is the lamp-free grey: the world lights the hair a little, the camera sees the grey
lp = w.node_tree.nodes.new("ShaderNodeLightPath"); bg2 = w.node_tree.nodes.new("ShaderNodeBackground"); bg2.inputs["Color"].default_value = (GREY, GREY, GREY, 1)
mx = w.node_tree.nodes.new("ShaderNodeMixShader"); wo = next(n for n in w.node_tree.nodes if n.type == "OUTPUT_WORLD")
w.node_tree.links.new(lp.outputs["Is Camera Ray"], mx.inputs["Fac"]); w.node_tree.links.new(bg.outputs["Background"], mx.inputs[1]); w.node_tree.links.new(bg2.outputs["Background"], mx.inputs[2]); w.node_tree.links.new(mx.outputs["Shader"], wo.inputs["Surface"])
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = "ORTHO"; cam.data.ortho_scale = max(FW, FH) / MM
cam.data.clip_start = 0.01; cam.data.clip_end = 20
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); sc.collection.objects.link(sun); sun.data.energy = 3.0; sun.data.angle = math.radians(5)

# view: the direction the camera looks along (file's frame), the picture's right (file's frame), the centre
views = {"front": ((0, 0, -1), (1, 0, 0), (EYE[0], EYE[1], 0)), "back": ((0, 0, 1), (-1, 0, 0), (EYE[0], EYE[1], 0)),
         "side": ((-1, 0, 0), (0, 0, -1), (0, EYE[1], EYE[2] - SIDE / MM))}
FACES = arg.get("--sideFaces", "left")   # "right": his right side seen, the face toward the right (a sheet whose profile faces right)
if FACES == "right": views["side"] = ((1, 0, 0), (0, 0, 1), (0, EYE[1], EYE[2] - SIDE / MM))
rec = dict(mmToAUnit=MM, eye=EYE, pxPerMm=PX, frameMm=[FW, FH], sideCentreMm=SIDE, sideFaces=FACES, views={})
ONLY = arg["--only"].split(",") if "--only" in arg else list(views); SKIP = arg.get("--skip", "").split(",")   # --only side: that view alone; --skip his: that column not drawn
for vn, (look, right, centre) in views.items():
    if vn not in ONLY: continue
    f, r, u = B(look), B(right), B((0, 1, 0)); M = Matrix((r, u, -f)).transposed().to_4x4(); M.translation = B(centre) - f * 5
    cam.matrix_world = M
    ld = (f * math.cos(math.radians(35)) * math.cos(math.radians(30)) - u * math.sin(math.radians(35)) + r * math.cos(math.radians(35)) * math.sin(math.radians(30))).normalized()   # the way the light travels
    sun.rotation_euler = (-ld).to_track_quat("Z", "Y").to_euler()
    for on in obs:
        if on in SKIP: continue
        for k, o in obs.items(): o.hide_render = k != on
        sc.render.filepath = OUT + "%s.%s.png" % (on, vn); bpy.ops.render.render(write_still=True); print("DREW", on, vn, flush=True)
    rec["views"][vn] = dict(lookAlong=look, picturesRight=right, centre=centre)
if arg.get("--whole", "0") != "1": json.dump(rec, open(OUT + "views.json", "w"), indent=1)

"""Draws the starting head (ICT-FaceKit, unchanged) from the straight front, with no perspective, so that the
same face-point finder that reads the sheet can read the template. Blender, no window.

  .tools/blender/blender --background --factory-startup --python pipeline/heads/vince/template_views.py -- <out folder>

Writes template_front.png and template_front.json (how a pixel maps to metres across and up).
"""
import json, os, sys
import bpy, numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "pipeline", "blender", "look"))
import templates  # noqa: E402

out = sys.argv[sys.argv.index("--") + 1]
os.makedirs(out, exist_ok=True)
cfg = json.load(open(os.path.join(ROOT, "config", "showcase.json")))
look = json.load(open(os.path.join(ROOT, "pipeline", "blender", "look", "look.json")))
T = templates.load("ict_facekit", os.path.join(ROOT, ".tools", "templates"), templates.shape_names(cfg, "Vince"), look)

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)


def mat(name, rgb, rough=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough
    return m


V, P, part = T["verts"], T["polys"], T["part"]
colours = {"skin": (0.72, 0.5, 0.42), "eye_L": (0.9, 0.9, 0.9), "eye_R": (0.9, 0.9, 0.9), "teeth_upper": (0.9, 0.9, 0.85),
           "teeth_lower": (0.9, 0.9, 0.85), "gums": (0.5, 0.2, 0.2), "mouth_interior": (0.2, 0.05, 0.05)}
names = list(colours)
me = bpy.data.meshes.new("t"); me.from_pydata([tuple(v) for v in V], [], P); me.update()
for n in names:
    me.materials.append(mat(n, colours[n]))
me.materials.append(mat("iris", (0.05, 0.03, 0.02)))
mi = [names.index(part[p[0]]) for p in P]
# a dark iris where the template's eyeball faces the front, so the finder sees an eye and not a blank ball
for i, p in enumerate(P):
    if part[p[0]] in ("eye_L", "eye_R"):
        c = V[list(p)].mean(0)
        e = V[part == part[p[0]]]
        ec = (e.min(0) + e.max(0)) / 2
        if c[1] < ec[1] and np.hypot(c[0] - ec[0], c[2] - ec[2]) < 0.0058:
            mi[i] = len(names)
me.polygons.foreach_set("material_index", mi)
me.polygons.foreach_set("use_smooth", [True] * len(P))
ob = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(ob)

sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.8, 0.8, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
sc.world = w
L = bpy.data.lights.new("key", "AREA"); L.energy, L.size = 30, 1.6
lo = bpy.data.objects.new("key", L); lo.location = (-0.5, -1.7, 0.6); sc.collection.objects.link(lo)
lo.rotation_euler = (Vector((0, 0, -0.03)) - lo.location).to_track_quat("-Z", "Y").to_euler()
cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"
SPAN, SIZE, CZ = 0.34, 1024, -0.02
cam.ortho_scale = SPAN
co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -2, CZ); co.rotation_euler = (np.pi / 2, 0, 0)
sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.render.resolution_percentage = 100
sc.render.filepath = os.path.join(out, "template_front.png"); sc.render.image_settings.file_format = "PNG"
bpy.ops.render.render(write_still=True)
json.dump({"size": SIZE, "spanM": SPAN, "centreZ": CZ, "note": "x metres = (px - size/2) * span/size (the picture's right is his left: +x); z metres = centreZ - (py - size/2) * span/size"},
          open(os.path.join(out, "template_front.json"), "w"), indent=1)
print("TEMPLATE_VIEW done")

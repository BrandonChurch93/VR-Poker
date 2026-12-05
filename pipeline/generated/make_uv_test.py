"""A test file for the colour path: a mesh given a UV layout and maps of its own, its base colour a code of place.

  blender --background --factory-startup --python pipeline/generated/make_uv_test.py -- <in.glb> <out.glb> <triangles> <px> [up] [rig]

No delivered file with images has been seen here yet. This makes one to measure the path on: the in file (the stand-in:
Hunyuan3D-2mv, stand-in, never shipped; the test file stays under /tmp and is never committed) is thinned to
<triangles>, unwrapped (Blender's smart projection, so it has many islands and seams, more than a generator's own
layout is expected to have), and its base colour image is baked from the place of the surface itself:

    channel k = 255 x pingpong(place_k - boxmin_k, h_k) / h_k        (a triangle wave; h = 0.26, 0.22, 0.18 file units)

so any point of the finished body can be asked "does the colour under your UV say where you are?" (check_colour_carry.py).
A normal map (px) and a roughness/metal map (px / 2) of plain values are added so that the count and sizes of the images
that survive can be read. [up] = x or z writes the same file turned so that its up axis is not y (for the turn's test).
[rig] adds bones of the file's own (3 bones, every point bound to one of them) and one clip (for the test that a
delivered rig is recorded and dropped).
Writes <out.glb> and <out.glb>.json (box, h, sizes).
"""
import bpy, sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb

argv = sys.argv[sys.argv.index("--") + 1:]
src, out, tris, px = argv[0], argv[1], int(argv[2]), int(argv[3]); up = argv[4] if len(argv) > 4 else "y"; rig = len(argv) > 5 and argv[5] == "rig"
H = (0.26, 0.22, 0.18)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
obs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active = obs[0]
if len(obs) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
now = sum(len(p.vertices) - 2 for p in ob.data.polygons)
m = ob.modifiers.new("thin", "DECIMATE"); m.ratio = tris / now; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="thin")
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.002); bpy.ops.object.mode_set(mode="OBJECT")
me = ob.data; n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
lo = co.min(0); hi = co.max(0)        # Blender frame: glb x = x, glb y = z, glb z = -y
glb_min = [float(lo[0]), float(lo[2]), float(-hi[1])]

# --- the colour of place, baked on the layout
img = bpy.data.images.new("place", px, px, alpha=False); img.colorspace_settings.name = "Non-Color"
mat = bpy.data.materials.new("uvtest"); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
geo = nt.nodes.new("ShaderNodeNewGeometry"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sep.inputs[0])
comb = nt.nodes.new("ShaderNodeCombineXYZ")
for k, (axis, sign, base) in enumerate((("X", 1.0, glb_min[0]), ("Z", 1.0, glb_min[1]), ("Y", -1.0, glb_min[2]))):
    a = nt.nodes.new("ShaderNodeMath"); a.operation = "MULTIPLY_ADD"; a.inputs[1].default_value = sign; a.inputs[2].default_value = -base; nt.links.new(sep.outputs[axis], a.inputs[0])
    b = nt.nodes.new("ShaderNodeMath"); b.operation = "PINGPONG"; b.inputs[1].default_value = H[k]; nt.links.new(a.outputs[0], b.inputs[0])
    c = nt.nodes.new("ShaderNodeMath"); c.operation = "DIVIDE"; c.inputs[1].default_value = H[k]; nt.links.new(b.outputs[0], c.inputs[0])
    nt.links.new(c.outputs[0], comb.inputs[k])
em = nt.nodes.new("ShaderNodeEmission"); nt.links.new(comb.outputs[0], em.inputs["Color"])
o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(em.outputs[0], o.inputs["Surface"])
tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; nt.nodes.active = tex
me.materials.clear(); me.materials.append(mat)
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 1; sc.cycles.use_denoising = False
sc.render.bake.margin = 8; sc.cycles.bake_type = "EMIT"
bpy.ops.object.select_all(action="DESELECT"); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.bake(type="EMIT")
pix = np.array(img.pixels[:], np.float32).reshape(px, px, 4)[::-1, :, :3]; base_png = np.clip(np.round(pix * 255), 0, 255).astype(np.uint8)

# --- the file: UV only from Blender, the three images written in by hand
nt.nodes.clear(); bs = nt.nodes.new("ShaderNodeBsdfPrincipled"); o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(bs.outputs[0], o.inputs["Surface"])
if up != "y":        # the same man, lying: his up along x (turned about z) or along z (turned about x), in the glb frame
    import math
    ob.rotation_mode = "XYZ"        # the importer leaves the object on quaternions, where an euler turn is not read
    ob.rotation_euler = (0.0, math.radians(90), 0.0) if up == "x" else (math.radians(90), 0.0, 0.0)        # Blender frame
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
if rig:
    arm = bpy.data.armatures.new("deliveredRig"); ao = bpy.data.objects.new("deliveredRig", arm); bpy.context.collection.objects.link(ao)
    bpy.ops.object.select_all(action="DESELECT"); ao.select_set(True); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode="EDIT")
    for name, head, tail, parent in (("Hips", (0, 0, -0.2), (0, 0, 0.2), None), ("Spine", (0, 0, 0.2), (0, 0, 0.6), "Hips"), ("Head", (0, 0, 0.6), (0, 0, 0.9), "Spine")):
        b = arm.edit_bones.new(name); b.head = head; b.tail = tail
        if parent: b.parent = arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    for name in ("Hips", "Spine", "Head"): ob.vertex_groups.new(name=name)
    ob.vertex_groups["Hips"].add(list(range(len(me.vertices))), 1.0, "REPLACE")
    ob.parent = ao; md = ob.modifiers.new("Armature", "ARMATURE"); md.object = ao
    pb = ao.pose.bones["Spine"]; pb.rotation_mode = "XYZ"; pb.rotation_euler = (0, 0, 0); pb.keyframe_insert("rotation_euler", frame=1); pb.rotation_euler = (0.5, 0, 0); pb.keyframe_insert("rotation_euler", frame=20)
    sc.frame_set(1)
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True, export_materials="EXPORT", export_normals=True, export_texcoords=True, export_yup=True)
def enc(arr, fmt="PNG"):        # Blender's own writer (its Python has no PIL): an 8-bit RGB PNG of the values as they are
    h, w = arr.shape[:2]; im = bpy.data.images.new("tmp", w, h, alpha=False); im.colorspace_settings.name = "Non-Color"
    px4 = np.ones((h, w, 4), np.float32); px4[..., :3] = arr[::-1].astype(np.float32) / 255.0; im.pixels.foreach_set(px4.ravel())
    tmp = out + ".tmp.png"; im.filepath_raw = tmp; im.file_format = "PNG"; im.save(); data = open(tmp, "rb").read(); os.remove(tmp); bpy.data.images.remove(im); return data
g = Glb(out)
yy, xx = np.mgrid[0:px, 0:px]; nrm = np.zeros((px, px, 3), np.uint8); nrm[..., 0] = 128 + 20 * np.sin(xx / 6.0); nrm[..., 1] = 128 + 20 * np.sin(yy / 6.0); nrm[..., 2] = 250
orm = np.zeros((px // 2, px // 2, 3), np.uint8); orm[..., 0] = 255; orm[..., 1] = 200; orm[..., 2] = 0
tb = g.add_image(enc(base_png, "PNG"), "image/png", "uvtest_place"); tn = g.add_image(enc(nrm, "PNG"), "image/png", "uvtest_normal"); tm = g.add_image(enc(orm, "PNG"), "image/png", "uvtest_orm")
for mm in g.j["materials"]:
    mm["pbrMetallicRoughness"] = {"baseColorTexture": {"index": tb}, "metallicRoughnessTexture": {"index": tm}, "metallicFactor": 1.0, "roughnessFactor": 1.0}
    mm["normalTexture"] = {"index": tn, "scale": 1.0}; mm["occlusionTexture"] = {"index": tm}
g.save(out)
rec = dict(file=out, madeFrom=src, standing="made from the Hunyuan3D-2mv stand-in (Tencent Hunyuan 3D 2.0 Community License): stand-in, never shipped; a test file, kept under /tmp",
           triangles=int(sum(len(p.vertices) - 2 for p in me.polygons)), px=px, h=list(H), boxMinGlb=glb_min, upAxis=up, ownRig=rig,
           code="channel k = 255 * pingpong(place_k - boxMinGlb_k, h_k) / h_k, place in the y-up file's own frame and units",
           images=dict(baseColor=[px, px], normal=[px, px], metallicRoughnessAndOcclusion=[px // 2, px // 2]), bytes=os.path.getsize(out))
json.dump(rec, open(out + ".json", "w"), indent=1); print("UVTEST", json.dumps(rec))

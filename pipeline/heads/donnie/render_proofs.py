"""Render Donnie's head on his body for the proof sheets. Cycles on the processor, one soft light; behind him the sheets' light grey.

    .tools/blender/blender --background --python pipeline/heads/donnie/render_proofs.py -- \
        --head public/assets/men/donnie-head.film --out out/work/donnie_head/renders --views front,side

Every view is set in the head's own frame (the body's `donnie_head_mount`), so the eye line is level in the
picture whatever the body is doing. Beside each picture a .json says where the eye line fell, how many
pixels a millimetre is at the eyes, and which commit the files came from.
"""
import json
import math
import os
import subprocess
import sys

import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../.."))


def arg(name, default=None):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return argv[argv.index(name) + 1] if name in argv else default


SHOTS = json.load(open(arg("--shots", os.path.join(HERE, "shots.json"))))      # --shots: another list of pictures, for looking closely
PRESETS = json.load(open(os.path.join(HERE, "donnie.json")))["presets"]
TURN = json.load(open(os.path.join(HERE, "template.json")))["eyeTurnDegrees"]


def commit():
    head = subprocess.run(["git", "rev-parse", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = [l for l in subprocess.run(["git", "status", "--porcelain", "--untracked-files=no"], cwd=ROOT, capture_output=True, text=True).stdout.splitlines() if l.strip()]
    return head, len(dirty)


def colour_from_points(mat):
    """The page reads the colour from the points of the mesh; the importer here does not, so the same colour is
    wired to the base colour by hand, times the file's own colour picture where a material has one. Nothing else
    is touched: roughness, the normal map and every other number of the material are the file's own, and nothing
    is added that the file does not hold."""
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    # the file's own colour picture, if the material has one (the hair's strands): the page multiplies the points'
    # colour by it (glTF: COLOR_0 x baseColorTexture), and so does this
    picture, seen, todo = None, set(), [l.from_node for l in bsdf.inputs["Base Color"].links]
    while todo:
        n = todo.pop()
        if n.name in seen:
            continue
        seen.add(n.name)
        if n.type == "TEX_IMAGE":
            picture = n
            break
        todo += [l.from_node for i in n.inputs for l in i.links]
    for l in list(bsdf.inputs["Base Color"].links):
        nt.links.remove(l)
    att = nt.nodes.new("ShaderNodeVertexColor")
    if picture is None:
        nt.links.new(att.outputs["Color"], bsdf.inputs["Base Color"])
        return
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"
    mx.inputs["Factor"].default_value = 1.0
    nt.links.new(att.outputs["Color"], mx.inputs["A"]); nt.links.new(picture.outputs["Color"], mx.inputs["B"])
    nt.links.new(mx.outputs["Result"], bsdf.inputs["Base Color"])


def main():
    head_base = arg("--head", os.path.join(ROOT, "public/assets/men/donnie-head.film"))
    out = arg("--out", os.path.join(ROOT, "out/work/donnie_head/renders"))
    views = arg("--views", ",".join(SHOTS["views"])).split(",")
    threads = int(arg("--threads", "2"))
    os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    body = os.path.join(ROOT, SHOTS["body"])
    bpy.ops.import_scene.gltf(filepath=body)
    mount = bpy.data.objects["donnie_head_mount"]
    for o in bpy.data.objects:
        if o.name.startswith("donnie_standin_head"):
            o.hide_render = True
    if not SHOTS.get("bodyShown", True):                    # the head alone: the stand-in body is kept out of the picture
        for o in bpy.data.objects:
            o.hide_render = True
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=head_base + ".glb" if not head_base.endswith(".glb") else head_base)
    new = [o for o in bpy.data.objects if o not in before]
    root = next(o for o in new if o.name.startswith("donnie_head") and o.parent is None)
    bpy.context.view_layer.update()
    M = mount.matrix_world.copy()
    root.matrix_world = M @ root.matrix_local.copy()      # the file's own step forward is kept, as on the page
    M = root.matrix_world.copy()
    bpy.context.view_layer.update()
    # a mesh whose points carry no colour (the head reduced from Brandon's file) keeps its material as the file has it
    head_mats = {m.material for o in new if o.type == "MESH" and len(o.data.color_attributes) > 0 for m in o.material_slots if m.material}
    for mat in head_mats:
        colour_from_points(mat)
    for o in new:
        if o.type == "MESH":
            for p in o.data.polygons:
                p.use_smooth = True

    scn = bpy.context.scene
    scn.render.engine = "CYCLES"
    scn.cycles.device = "CPU"
    scn.cycles.samples = int(arg("--samples", SHOTS["samples"]))      # --samples: fewer, for a quick look
    scn.cycles.use_denoising = True
    scn.cycles.max_bounces = 4
    scn.render.threads_mode = "FIXED"
    scn.render.threads = threads
    scn.render.image_settings.file_format = "PNG"
    scn.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("w")
    scn.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    g = SHOTS["backdropGrey"]
    bg.inputs["Color"].default_value = (g, g, g, 1)
    bg.inputs["Strength"].default_value = SHOTS["skyStrength"]
    # what the lens sees behind him is the sheets' own light grey; the sky that lights him keeps its numbers
    seen = SHOTS.get("groundSeenGrey")
    if seen is not None:
        nt = world.node_tree
        out_n = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
        bg2 = nt.nodes.new("ShaderNodeBackground")
        bg2.inputs["Color"].default_value = (seen, seen, seen, 1)
        bg2.inputs["Strength"].default_value = 1.0
        lp = nt.nodes.new("ShaderNodeLightPath")
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0])
        nt.links.new(bg.outputs["Background"], mix.inputs[1])
        nt.links.new(bg2.outputs["Background"], mix.inputs[2])
        nt.links.new(mix.outputs["Shader"], out_n.inputs["Surface"])
    # mid-grey ground
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    ground = bpy.context.object
    gm = bpy.data.materials.new("ground")
    gm.use_nodes = True
    gm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.18, 0.18, 0.18, 1)
    gm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.9
    ground.data.materials.append(gm)
    if SHOTS.get("groundSeenGrey") is not None:
        ground.visible_camera = False                      # it still bounces its light; the lens sees the light grey

    # the head's own frame: it looks down -Y of the mount (the file's +Z), its left is +X, up is +Z
    eye = M.translation.copy()
    R = M.to_3x3().normalized()
    fwd, left, up = R @ Vector((0, -1, 0)), R @ Vector((1, 0, 0)), R @ Vector((0, 0, 1))

    light_d = bpy.data.lights.new("soft", "AREA")
    light_d.shape = "DISK"
    light_d.size = SHOTS["light"]["sizeM"]
    light_d.energy = SHOTS["light"]["watts"]
    light_d.specular_factor = SHOTS["light"].get("mirrorShare", 1.0)   # how much of the wide lamp a mirror (the wet eye) shows
    light = bpy.data.objects.new("soft", light_d)
    scn.collection.objects.link(light)
    if light_d.specular_factor == 0.0:
        # a mirror's own rays find neither the wide lamp nor the even sky nor the ground: the sky alone lies over a wet
        # eye as a grey veil that lifts the pupil from 10 of 255 to about 60
        light.visible_glossy = False
        world.cycles_visibility.glossy = False
        ground.visible_glossy = False
        # nor the head itself: turned aside, a wet eye showed the lit skin of the nose and lid as a brown wedge lying in
        # the pupil. (The page's coat mirrors lamps and surroundings, not the model's own skin.)
        for o in new:
            if o.type == "MESH":
                o.visible_glossy = False
    # the wide lamp, about 70 degrees across from the head, lies in a wet eye as a grey patch over the whole iris. What
    # the surfaces mirror is a small lamp instead (mirrorLamp): it gives no light to the clay's colour, only the gleam.
    ML = SHOTS.get("mirrorLamp")
    mirror = None
    if ML:
        md = bpy.data.lights.new("mirror", "AREA"); md.shape = "DISK"; md.size = ML["sizeM"]; md.energy = ML["watts"]
        md.diffuse_factor = 0.0; md.specular_factor = 1.0
        mirror = bpy.data.objects.new("mirror", md)
        scn.collection.objects.link(mirror)
    cam_d = bpy.data.cameras.new("cam")
    cam = bpy.data.objects.new("cam", cam_d)
    scn.collection.objects.link(cam)
    scn.camera = cam
    cam_d.lens = SHOTS["lensMm"]
    cam_d.sensor_fit = "VERTICAL"
    cam_d.sensor_height = 24.0

    def look(obj, frm, to, upv):
        z = (frm - to).normalized()
        x = upv.cross(z).normalized()
        y = z.cross(x)
        obj.matrix_world = Matrix(((x.x, y.x, z.x, frm.x), (x.y, y.y, z.y, frm.y), (x.z, y.z, z.z, frm.z), (0, 0, 0, 1)))

    head_sha, dirty = commit()
    for name in views:
        v = SHOTS["views"][name]
        # shapes
        mix = {k: x for k, x in (PRESETS[v["preset"]] if "preset" in v else v.get("shapes", {})).items()}
        for o in new:
            if o.type == "MESH" and o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks[1:]:
                    kb.value = float(mix.get(kb.name, 0.0))
        for side, nm in (("Left", "eyeball_L"), ("Right", "eyeball_R")):
            ob = next((o for o in new if o.name.split(".")[0] == nm), None)
            if ob is not None:
                ob.rotation_mode = "XYZ"
                # as the page turns them: yaw to his left, pitch down, from the eyeLook shares
                out_ = mix.get("eyeLookOut" + side, 0) * TURN["out"] - mix.get("eyeLookIn" + side, 0) * TURN["in"]
                yaw = out_ if side == "Left" else -out_
                pitch = mix.get("eyeLookDown" + side, 0) * TURN["down"] - mix.get("eyeLookUp" + side, 0) * TURN["up"]
                if "eyes" in v:
                    yaw, pitch = v["eyes"]
                # the imported eyeball's own axes are the file's turned to z-up: x left, -y forward, z up
                ob.rotation_euler = (math.radians(-pitch), 0, math.radians(yaw))
        az = math.radians(v["turnDeg"])       # 0 from the front, +90 from his left
        el = math.radians(v.get("riseDeg", 0))
        direction = (fwd * math.cos(az) + left * math.sin(az)) * math.cos(el) + up * math.sin(el)
        right = (-direction).cross(up).normalized()
        target = eye + up * (v["centreMm"][1] / 1000.0) + right * (v["centreMm"][0] / 1000.0)
        hmm, wmm = v["frameMm"][1], v["frameMm"][0]
        dist = SHOTS["cameraM"]
        cam_d.lens = 24.0 * dist / (hmm / 1000.0)
        frm = target + direction * dist
        look(cam, frm, target, up)
        px = SHOTS["pxPerMm"]
        scn.render.resolution_x = int(round(wmm * px))
        scn.render.resolution_y = int(round(hmm * px))
        scn.render.resolution_percentage = 100
        la = math.radians(SHOTS["light"]["turnDeg"]) + az * SHOTS["light"].get("followsCamera", 1.0)
        le = math.radians(SHOTS["light"]["riseDeg"])
        ldir = (fwd * math.cos(la) + left * math.sin(la)) * math.cos(le) + up * math.sin(le)
        look(light, eye + ldir * SHOTS["light"]["distM"], eye, up)
        if mirror is not None:
            ma = math.radians(ML["turnDeg"]) + az * SHOTS["light"].get("followsCamera", 1.0)
            me = math.radians(ML["riseDeg"])
            look(mirror, eye + ((fwd * math.cos(ma) + left * math.sin(ma)) * math.cos(me) + up * math.sin(me)) * ML["distM"], eye, up)
        scn.render.filepath = os.path.join(out, name + ".png")
        bpy.context.view_layer.update()
        bpy.ops.render.render(write_still=True)
        # where the eye line fell: the picture's centre row is the target's height
        eye_row = scn.render.resolution_y / 2.0 + v["centreMm"][1] * px
        rec = dict(view=name, file=name + ".png", commit=head_sha, changes=dirty, commitLabel=head_sha + ("" if dirty == 0 else f"+{dirty}changes"),
                   head=os.path.relpath(head_base, ROOT), body=SHOTS["body"], engine="CYCLES", samples=scn.cycles.samples, pxPerMm=px,
                   eyeRow=eye_row, midColumn=scn.render.resolution_x / 2.0 - v["centreMm"][0] * px, cameraM=dist, turnDeg=v["turnDeg"], shapes=mix, preset=v.get("preset"),
                   blender=bpy.app.version_string,
                   light=dict(SHOTS["light"], kind="one soft round lamp" + (" for the clay's colour; a small lamp (mirrorLamp) gives only the gleam" if ML else ""), mirrorLamp=ML, mirrorLampOnTheClay=("the small lamp gives nothing to the clay's colour (its diffuse share is 0): it makes the gleam on the wet surfaces. The clay's own sheen answers it a little: when the lamp went from turn -15 rise 24 to turn -27 rise 14 the seven skin patches of measure_light.py moved by 0.016 of F3's at most (rest front, 3c8f8c04 against 862db9de)" if ML else None), skyStrength=SHOTS["skyStrength"], backdropGrey=SHOTS["backdropGrey"], groundSeenGrey=SHOTS.get("groundSeenGrey"), bodyShown=SHOTS.get("bodyShown", True)),
                   addedAtRender="nothing: every material number and the normal maps are the file's own; only the colour of the points is wired to the base colour (times the file's own colour picture where a material has one), as the page reads it")
        json.dump(rec, open(os.path.join(out, name + ".json"), "w"), indent=1)
        print("RENDERED", name, rec["commitLabel"])


if __name__ == "__main__":
    main()

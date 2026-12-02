# The room's light, path-traced once into a light map (kit/03-METHOD.md, The room and its light), kept as the three
# groups of config look.lightGroups: lamp, neon, fill. Called by build_room.py when it is given  --light <file.png>:
#
#   .tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
#       pipeline/blender/room/room.layout.json public/models/room/room.rough.glb --set rough \
#       --light public/models/room/room.rough.light.png
#
# What is written:
#   <file.png>   one picture, three groups, one in each channel: red the lamp, green the neon, blue the fill.
#                Each group is white light of strength 1 on plain grey shapes (no material is final before the Look
#                lock, so no colour is baked in); the app gives each group its colour and its level and adds them, so
#                the lamp can dim and go out (kit/03). A channel holds sqrt(value / top), top in the json.
#   <file.json>  the tops, the size, the samples, the seconds each group took, which objects carry the map.
#   the glb      gets the map's own set of UVs (TEXCOORD_0: the shapes have no other) on the objects that stand still.
#
# What moves (the lamp's shade and bulb, the pull chain, the fan's blades, the beads) throws its shadow from where it
# rests but carries no map: the app lights it by its plain stand-in rule. The table is not the room's: a plain round
# stand-in of config's size stands in the bake so that the floor under the table is in its shadow, and is not written.
import json
import math
import os
import time

import bpy
import numpy as np

# The grain the path tracer leaves is smoothed over this many texels (a bell curve), inside the pieces only.
SMOOTH_TEXELS = 2.0
# The lamp of the bake, in Blender's watts. A three.js light of 1 candela is 4 pi of these (STATED, from the two
# programs' rules for a plain surface; not measured against a drawn frame).
LAMP_WATTS = 100.0
STILL = ["room.walls", "room.floor", "room.door", "room.kegs", "room.crates", "room.shelf", "room.fan", "room.neon-sign", "room.dartboard", "room.radio", "room.phone", "room.calendar"]


def bake(L, set_name, out_png, table, size=2048, samples=48):
    """L: the layout; table: {'across', 'high'} in metres. Returns the record written beside the picture."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.seed = 1987
    # The upper walls take the lamp only by bounces off the table and the floor: a few bright paths would stand as
    # white specks in the map, so a bounced path is held to a top, and the picture is cleaned by the denoiser.
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.sample_clamp_indirect = 3.0
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    scene.render.threads_mode = "AUTO"
    if scene.world is None:
        scene.world = bpy.data.worlds.new("none")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[1].default_value = 0.0

    image = bpy.data.images.new("room.light", size, size, alpha=False, float_buffer=True)
    image.colorspace_settings.name = "Non-Color"
    grey = bpy.data.materials.new("room.bake.grey")
    grey.use_nodes = True
    nodes = grey.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.5, 0.5, 0.5, 1)
    bsdf.inputs["Roughness"].default_value = 1.0
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = image
    nodes.active = tex
    glow = bpy.data.materials.new("room.bake.neon")
    glow.use_nodes = True
    for n in list(glow.node_tree.nodes):
        glow.node_tree.nodes.remove(n)
    emit = glow.node_tree.nodes.new("ShaderNodeEmission")
    outn = glow.node_tree.nodes.new("ShaderNodeOutputMaterial")
    glow.node_tree.links.new(emit.outputs[0], outn.inputs[0])
    emit.inputs[0].default_value = (1, 1, 1, 1)

    obs = {o.name: o for o in scene.objects if o.type == "MESH"}
    for name, o in obs.items():
        o.data.materials.clear()
        o.data.materials.append(glow if name == "room.neon-sign.tube" else grey)
    obs["room.lamp.bulb"].hide_render = True  # the light stands where the bulb is

    helpers = []
    # The beads: the file holds one strand; the curtain's other strands stand in the bake as copies of it.
    strand = obs["room.beads.strand"]
    door, beads = L["door"], L["beads"]
    for i in range(beads["strands"]):
        x = door["x"] - door["width"] / 2 + (i + 0.5) / beads["strands"] * door["width"]
        if abs(x - strand.location.x) < 1e-4:
            continue
        c = bpy.data.objects.new("bake.strand.%d" % i, strand.data)
        c.location = (x, strand.location.y, strand.location.z)
        scene.collection.objects.link(c)
        helpers.append(c)
    # The table's stand-in: a round slab of the config's size (not the room's shape; not written).
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=table["across"] / 2, depth=0.08, location=(0, 0, table["high"] - 0.04))
    slab = bpy.context.active_object
    slab.name = "bake.table"
    slab.data.materials.append(grey)
    helpers.append(slab)

    lamp = L["lamp"]
    bulb = (lamp["pivot"][0], lamp["rimY"] + lamp["bulbAboveRim"], lamp["pivot"][2])
    # The lamp is the look's lamp (config/look.json, lightGroups.lamp): a cone straight down from the bulb, its half
    # angle `angleDegrees` and its soft edge `softness` as the app's live lamp has them (a three.js spot light: full
    # strength inside angle x (1 - softness), none outside angle, a smooth step in the cosine between). Blender's
    # blend is a share of (1 - cos angle), so it is set to give the same inner cone.
    look_lamp = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "config", "look.json")))["lightGroups"]["lamp"]
    half = math.radians(min(89.0, float(look_lamp["angleDegrees"])))
    inner = half * (1.0 - float(look_lamp["softness"]))
    ld = bpy.data.lights.new("bake.lamp", "SPOT")
    ld.energy = LAMP_WATTS
    ld.shadow_soft_size = 0.03
    ld.spot_size = 2.0 * half
    ld.spot_blend = max(0.0, min(1.0, (math.cos(inner) - math.cos(half)) / (1.0 - math.cos(half))))
    lo = bpy.data.objects.new("bake.lamp", ld)
    lo.location = (bulb[0], -bulb[2], bulb[1])
    scene.collection.objects.link(lo)
    helpers.append(lo)

    # One set of UVs over everything that stands still, each piece given room by its size.
    still = [obs[n] for n in STILL]
    bpy.ops.object.select_all(action="DESELECT")
    for o in still:
        o.data.uv_layers.new(name="light")
        o.select_set(True)
    bpy.context.view_layer.objects.active = still[0]
    t0 = time.time()
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(75), island_margin=0.001, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    unwrap_seconds = time.time() - t0

    def group(kind):
        lo.hide_render = kind != "lamp"
        emit.inputs[1].default_value = 30.0 if kind == "neon" else 0.0
        t = time.time()
        if kind == "fill":
            scene.world.light_settings.distance = 1.5
            bpy.ops.object.bake(type="AO", margin=3, use_clear=True)
        else:
            bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=3, use_clear=True)
        px = np.empty(size * size * 4, dtype=np.float32)
        image.pixels.foreach_get(px)
        return px.reshape(size, size, 4)[:, :, 0].copy(), time.time() - t

    def spread(x, sigma=SMOOTH_TEXELS):
        r = int(math.ceil(sigma * 2.5))
        k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
        k /= k.sum()
        y = np.zeros_like(x)
        for i, w in enumerate(k):
            y += w * np.roll(x, i - r, axis=0)
        z = np.zeros_like(x)
        for i, w in enumerate(k):
            z += w * np.roll(y, i - r, axis=1)
        return z

    record = {"set": set_name, "size": size, "samples": samples, "smoothTexels": SMOOTH_TEXELS, "lamp": {"watts": LAMP_WATTS, "halfAngleDegrees": round(math.degrees(half), 2), "blend": round(ld.spot_blend, 4), "grey": 0.5}, "unwrapSeconds": round(unwrap_seconds, 1), "channels": {"lamp": "r", "neon": "g", "fill": "b"}, "encoding": "channel = sqrt(value / top)", "objects": STILL, "uv": "TEXCOORD_0", "groups": {}}
    kinds = ("lamp", "neon", "fill")
    raw = {}
    for kind in kinds:
        raw[kind], seconds = group(kind)
        record["groups"][kind] = {"seconds": round(seconds, 1)}
    # The path tracer's grain is smoothed over a few texels, only among texels that hold a piece of the room.
    held = np.zeros((size, size), dtype=np.float32)
    for kind in kinds:
        held = np.maximum(held, (raw[kind] > 0).astype(np.float32))
    share = np.maximum(spread(held), 1e-6)
    packed = np.ones((size, size, 4), dtype=np.float32)
    for k, kind in enumerate(kinds):
        values = np.where(held > 0, spread(raw[kind] * held) / share, 0.0)
        lit = values[held > 0]
        top = float(np.quantile(lit, 0.999)) if lit.size else 1.0
        record["groups"][kind].update({"top": round(top, 6), "mean": round(float(lit.mean()) if lit.size else 0.0, 6)})
        packed[:, :, k] = np.sqrt(np.clip(values / top, 0.0, 1.0))
    record["heldShare"] = round(float(held.mean()), 4)
    out = bpy.data.images.new("room.light.out", size, size, alpha=False)
    out.colorspace_settings.name = "Non-Color"
    out.pixels.foreach_set(packed.reshape(-1))
    out.filepath_raw = out_png
    out.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 90
    out.save_render(out_png, scene=scene)

    for h in helpers:
        bpy.data.objects.remove(h, do_unlink=True)
    for o in obs.values():
        o.data.materials.clear()
    obs["room.lamp.bulb"].hide_render = False
    record["bytes"] = os.path.getsize(out_png)
    with open(os.path.splitext(out_png)[0] + ".json", "w") as f:
        json.dump(record, f, indent=1)
        f.write("\n")
    return record

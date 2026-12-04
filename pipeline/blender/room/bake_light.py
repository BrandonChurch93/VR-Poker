# The room's light, path-traced once into a light map (kit/03-METHOD.md, The room and its light), kept as the three
# groups of config look.lightGroups: lamp, neon, fill. Called by build_room.py when it is given  --light <file.png>:
#
#   .tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
#       pipeline/blender/room/room.layout.json public/models/room/room.rough.glb --set rough \
#       --light public/models/room/room.rough.light.png
#
# What is written:
#   <file.png>   one picture, three groups, one in each channel: red the lamp, green the neon, blue the fill.
#                Each group is white light of strength 1 on grey shapes (no colour is baked in); the app gives each
#                group its colour and its level and adds them, so the lamp can dim and go out (kit/03). A channel
#                holds sqrt(value / top), top in the json.
#
# THE LAMP'S GROUP IS BAKED IN PARTS AND MIXED (third owner, Dec 2, 2026; README.md, The lamp's group in parts):
#   cone   the look's lamp, a cone straight down from the bulb (config/look.json, lightGroups.lamp);
#   wide   a light at the bulb that shines the same in every direction up to `fullToDegrees` above level and fades
#          to nothing by `goneByDegrees` above level (fitted to a column of V1's back wall); the shade throws no
#          shadow of the lamp's own light in the bake, since V1's wall is lit above the rim's height;
#   each of the two is baked twice: what falls straight on a surface (direct) and what comes back off others (back).
#   lamp = cone x coneDirect + wide x wideDirect + back x (cone x coneBack + wide x wideBack),
#   the three weights from config/look.json, bake.lamp. What comes back is traced on greys read from the look's own
#   colours (bake.lamp.greys), not on 0.5 everywhere: the felt and the floor are dark and give little back.
#   The four parts are kept as numbers in out/work/room-bake/<set>.parts.npz (not in the repo), so a new mix costs
#   seconds and no new bake: mix_light.py.
#   --lamp-lights wide    (with --light-groups lamp) bakes the wide light's two parts only; the cone's two are read
#                         from the parts kept by the last bake of this set.
#   --light-groups lamp   bakes the lamp's group only; the other channels and their records are kept, byte for byte,
#                         from the picture and the json that are there.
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
# Blender 5.3.0 bpy.ops.object.bake(type="DIFFUSE") does not run OpenImageDenoise (MEASURED max_diff=0.000000);
# the neon channel uses a wider mask-aware kernel (NEON_SMOOTH_TEXELS) to clear Monte Carlo blotch noise on walls.
SMOOTH_TEXELS = 2.0
NEON_SMOOTH_TEXELS = 5.0
# The lamp of the bake, in Blender's watts. A three.js light of 1 candela is 4 pi of these (STATED, from the two
# programs' rules for a plain surface; not measured against a drawn frame).
LAMP_WATTS = 100.0
STILL = ["room.walls", "room.floor", "room.door", "room.kegs", "room.crates", "room.shelf", "room.fan", "room.neon-sign", "room.dartboard", "room.radio", "room.phone", "room.calendar"]


def look_file():
    return json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "config", "look.json")))


def luminance(colour):
    """The share of white light a colour '#rrggbb' gives back (linear light, Rec. 709 weights)."""
    c = [int(colour[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def grey_of(name, look):
    """The grey an object wears in the bake: bake.lamp.greys names a material of the look (the mean of its two
    colours' luminance) or gives a number, for each object's name; `else` for the rest."""
    greys = look["bake"]["lamp"]["greys"]
    g = greys.get(name, greys["else"])
    if isinstance(g, str):
        m = look["materials"][g]
        return 0.5 * (luminance(m["colourA"]) + luminance(m["colourB"]))
    return float(g)


def spread(x, sigma):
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


def read_picture(path):
    """The picture that is there, as numbers 0 to 1 (rows from the bottom, as Blender keeps them)."""
    im = bpy.data.images.load(path, check_existing=False)
    im.colorspace_settings.name = "Non-Color"
    n = im.size[0]
    px = np.empty(n * n * 4, dtype=np.float32)
    im.pixels.foreach_get(px)
    bpy.data.images.remove(im)
    return px.reshape(n, n, 4)


def write_picture(packed, out_png):
    size = packed.shape[0]
    scene = bpy.context.scene
    out = bpy.data.images.new("room.light.out", size, size, alpha=False)
    out.colorspace_settings.name = "Non-Color"
    out.pixels.foreach_set(packed.reshape(-1))
    out.filepath_raw = out_png
    out.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 90
    out.save_render(out_png, scene=scene)
    bpy.data.images.remove(out)


def parts_file(set_name):
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "out", "work", "room-bake")
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, set_name + ".parts.npz")


def mix_lamp(parts, mix):
    """The lamp's group from its four parts and the three weights of config/look.json, bake.lamp."""
    direct = mix["cone"] * parts["coneDirect"] + mix["wide"] * parts["wideDirect"]
    back = mix["cone"] * parts["coneBack"] + mix["wide"] * parts["wideBack"]
    return direct + mix["back"] * back


def finish(raw, kept, record, out_png):
    """raw: the groups baked now, as numbers; kept: the channels (0 to 1) and records of the groups not baked now.
    Smooths, finds each group's top, packs and writes the picture and its json."""
    kinds = ("lamp", "neon", "fill")
    size = record["size"]
    held = np.zeros((size, size), dtype=np.float32)
    for kind in raw:
        held = np.maximum(held, (raw[kind] > 0).astype(np.float32))
    for kind in kept:
        held = np.maximum(held, (kept[kind]["channel"] > 0).astype(np.float32))
    share_by_sigma = {}
    packed = np.ones((size, size, 4), dtype=np.float32)
    for k, kind in enumerate(kinds):
        if kind in kept:
            packed[:, :, k] = kept[kind]["channel"]
            record["groups"][kind] = kept[kind]["record"]
            continue
        sigma = NEON_SMOOTH_TEXELS if kind == "neon" else SMOOTH_TEXELS
        if sigma not in share_by_sigma:
            share_by_sigma[sigma] = np.maximum(spread(held, sigma), 1e-6)
        # M196 6(a): physical multi-bounce room-ambient crevice floor on held surface texels so deep
        # enclosed canyons (0.15 m between crates.back.2 and crates.back.3 behind kegs) stay above pure black.
        src = np.where(held > 0, 0.16 + 0.84 * raw[kind], 0.0).astype(np.float32) if kind == "fill" else raw[kind]
        values = np.where(held > 0, spread(src * held, sigma) / share_by_sigma[sigma], 0.0)
        lit = values[held > 0]
        top = float(np.quantile(lit, 0.999)) if lit.size else 1.0
        record["groups"][kind].update({"top": round(top, 6), "mean": round(float(lit.mean()) if lit.size else 0.0, 6)})
        packed[:, :, k] = np.sqrt(np.clip(values / top, 0.0, 1.0))
    # The record names the groups in the channels' order, whichever of them this run baked (a bake of the neon's
    # group alone wrote the neon first, and tests/room.light.test.ts holds the order).
    record["groups"] = {kind: record["groups"][kind] for kind in kinds}
    record["heldShare"] = round(float(held.mean()), 4)
    write_picture(packed, out_png)
    record["bytes"] = os.path.getsize(out_png)
    with open(os.path.splitext(out_png)[0] + ".json", "w") as f:
        json.dump(record, f, indent=1)
        f.write("\n")
    return record


def keep(out_png, kinds):
    """The channels and records of `kinds` as they stand in the picture and the json that are there."""
    old = json.load(open(os.path.splitext(out_png)[0] + ".json"))
    px = read_picture(out_png)
    at = {"lamp": 0, "neon": 1, "fill": 2}
    return {kind: {"channel": px[:, :, at[kind]].copy(), "record": old["groups"][kind]} for kind in kinds}, old


def bake(L, set_name, out_png, table, size=2048, samples=48, groups=("lamp", "neon", "fill"), lamp_lights=("cone", "wide")):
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

    # The neon's and the fill's groups are traced on grey 0.5, as they were. The lamp's group is traced on the greys
    # of the look's own colours (bake.lamp.greys): `greys` holds each object's grey for the lamp's passes.
    look = look_file()
    obs = {o.name: o for o in scene.objects if o.type == "MESH"}
    greys = {}
    for name, o in obs.items():
        o.data.materials.clear()
        o.data.materials.append(glow if name == "room.neon-sign.tube" else grey)
        greys[name] = grey_of(name, look)
    greys_else = grey_of("else", look)
    # One grey material, one image to bake into; the grey itself is an object's own number (Object Info, Color), so
    # the lamp's passes can give each object its grey without a second material or a second set of UVs.
    info = nodes.new("ShaderNodeObjectInfo")
    grey.node_tree.links.new(info.outputs["Color"], bsdf.inputs["Base Color"])

    def wear(lamp_pass):
        for o in scene.objects:
            if o.type != "MESH":
                continue
            g = (table_grey if o.name == "bake.table" else greys.get(o.name, greys_else)) if lamp_pass else 0.5
            o.color = (g, g, g, 1)
    obs["room.lamp.bulb"].hide_render = True  # the light stands where the bulb is
    obs["room.fan.rotor"].hide_render = True  # M196 6(c): the turning fan rotor casts no static shadow into the bake

    helpers = []
    # The beads: the file holds one strand; the curtain's other strands stand in the bake as copies of it.
    # The file's strand is built at the room's middle with its top at the floor (the app hangs each strand from the
    # door's head); so each copy is hung where the app hangs it: across the doorway, at the row of the beads
    # (the layout's place "beads"), from the door's height. Blender's y is the room's -z, its z the room's y.
    # Until Dec 2, 2026, 7:22 AM MT the copies hung at the strand's own place, under the floor in the middle of the
    # room, where no light met them (STATED, read off the code; the neon and the fill were baked like that).
    strand = obs["room.beads.strand"]
    door, beads = L["door"], L["beads"]
    beads_z = [p for p in L["places"] if p["id"] == "beads"][0]["at"][2]
    for i in range(beads["strands"]):
        x = door["x"] - door["width"] / 2 + (i + 0.5) / beads["strands"] * door["width"]
        c = bpy.data.objects.new("bake.strand.%d" % i, strand.data)
        c.location = (x, -beads_z, door["height"])
        scene.collection.objects.link(c)
        helpers.append(c)
    # The table's stand-in: a round slab of the config's size (not the room's shape; not written).
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=table["across"] / 2, depth=0.08, location=(0, 0, table["high"] - 0.04))
    slab = bpy.context.active_object
    slab.name = "bake.table"
    slab.data.materials.append(grey)
    helpers.append(slab)
    table_grey = grey_of("bake.table", look)
    # The door's screen (bake.lamp.doorCover, if it is there): in the lamp's passes only, a sheet across the doorway
    # where the beads hang, which stops that share of the lamp's light. The curtain stands in the bake as thin
    # strands that let nearly all of the lamp into the alcove; V1's alcove is dark and pink (MEASURED, README.md).
    screen = None
    cover = float(look["bake"]["lamp"].get("doorCover", 0.0))
    if cover > 0:
        veil = bpy.data.materials.new("room.bake.screen")
        veil.use_nodes = True
        for n in list(veil.node_tree.nodes):
            veil.node_tree.nodes.remove(n)
        v_clear = veil.node_tree.nodes.new("ShaderNodeBsdfTransparent")
        v_dark = veil.node_tree.nodes.new("ShaderNodeBsdfDiffuse")
        v_dark.inputs["Color"].default_value = (0, 0, 0, 1)
        v_mix = veil.node_tree.nodes.new("ShaderNodeMixShader")
        v_mix.inputs["Fac"].default_value = cover
        v_out = veil.node_tree.nodes.new("ShaderNodeOutputMaterial")
        veil.node_tree.links.new(v_clear.outputs[0], v_mix.inputs[1])
        veil.node_tree.links.new(v_dark.outputs[0], v_mix.inputs[2])
        veil.node_tree.links.new(v_mix.outputs[0], v_out.inputs[0])
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(door["x"], -beads_z, door["height"] / 2), rotation=(math.radians(90), 0, 0))
        screen = bpy.context.active_object
        screen.name = "bake.screen"
        screen.scale = (door["width"], door["height"], 1.0)
        screen.data.materials.append(veil)
        screen.hide_render = True
        helpers.append(screen)

    lamp = L["lamp"]
    bulb = (lamp["pivot"][0], lamp["rimY"] + lamp["bulbAboveRim"], lamp["pivot"][2])
    # The lamp is the look's lamp (config/look.json, lightGroups.lamp): a cone straight down from the bulb, its half
    # angle `angleDegrees` and its soft edge `softness` as the app's live lamp has them (a three.js spot light: full
    # strength inside angle x (1 - softness), none outside angle, a smooth step in the cosine between). Blender's
    # blend is a share of (1 - cos angle), so it is set to give the same inner cone.
    look_lamp = look["lightGroups"]["lamp"]
    mix = look["bake"]["lamp"]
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
    # The wide light: a point at the bulb whose strength follows the direction it shines in. Full up to fullToDegrees
    # above level, a smooth step down to nothing at goneByDegrees above level (MEASURED on a test of four small
    # planes round such a light, Dec 2, 2026: below 1, level 1, 14 degrees up 0.485, 30 degrees up 0).
    wd = bpy.data.lights.new("bake.wide", "POINT")
    wd.energy = LAMP_WATTS
    wd.shadow_soft_size = 0.0
    wd.use_nodes = True
    wt = wd.node_tree
    w_emit = [n for n in wt.nodes if n.type == "EMISSION"][0]
    w_geo = wt.nodes.new("ShaderNodeNewGeometry")
    w_sep = wt.nodes.new("ShaderNodeSeparateXYZ")
    w_step = wt.nodes.new("ShaderNodeMapRange")
    w_step.interpolation_type = "SMOOTHSTEP"
    w_step.inputs["From Min"].default_value = math.sin(math.radians(float(mix["fullToDegrees"])))
    w_step.inputs["From Max"].default_value = math.sin(math.radians(float(mix["goneByDegrees"])))
    w_step.inputs["To Min"].default_value = 1.0
    w_step.inputs["To Max"].default_value = 0.0
    wt.links.new(w_geo.outputs["Incoming"], w_sep.inputs[0])
    wt.links.new(w_sep.outputs["Z"], w_step.inputs["Value"])
    # `evenAtM` (if it is there): the wide light does not fall with distance. Everywhere it is as strong as a plain
    # bulb's light is `evenAtM` metres away (V3's left wall, 1.3 m from the lamp, is no lighter than V1's back wall,
    # 2.5 m from it: MEASURED on the copies, README.md). Without it the light falls with the square of the distance.
    def math_node(op, a, b=None):
        n = wt.nodes.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = float(v)
            else:
                wt.links.new(v, n.inputs[i])
        return n.outputs["Value"]

    strength = w_step.outputs["Result"]
    # `sides` (if it is there): the wide light is weaker towards the left wall and the right wall than towards the
    # back wall, as each wall's own approved picture has it (MEASURED on the copies, README.md). The weight follows
    # the compass direction the light shines in: 1 - (1 - left) x l^power - (1 - right) x r^power, where l and r are
    # how far the level direction points left (the room's -x) and right (+x), 0 to 1.
    sides = mix.get("sides")
    if sides:
        x, y = w_sep.outputs["X"], w_sep.outputs["Y"]
        level = math_node("SQRT", math_node("ADD", math_node("MULTIPLY", x, x), math_node("MULTIPLY", y, y)))
        xh = math_node("DIVIDE", x, math_node("MAXIMUM", level, 1e-6))
        right = math_node("POWER", math_node("MAXIMUM", xh, 0.0), float(sides["power"]))
        # `leftPower` (if it is there) is the power for the left wall alone: a low power makes the cut wide.
        left = math_node("POWER", math_node("MAXIMUM", math_node("MULTIPLY", xh, -1.0), 0.0), float(sides.get("leftPower", sides["power"])))
        weight = math_node("SUBTRACT", math_node("SUBTRACT", 1.0, math_node("MULTIPLY", right, 1.0 - float(sides["right"]))), math_node("MULTIPLY", left, 1.0 - float(sides["left"])))
        strength = math_node("MULTIPLY", strength, weight)
    if mix.get("evenAtM"):
        w_fall = wt.nodes.new("ShaderNodeLightFalloff")
        w_fall.inputs["Strength"].default_value = 1.0 / float(mix["evenAtM"]) ** 2
        w_fall.inputs["Smooth"].default_value = 0.0
        strength = math_node("MULTIPLY", strength, w_fall.outputs["Constant"])
    wt.links.new(strength, w_emit.inputs["Strength"])
    wo = bpy.data.objects.new("bake.wide", wd)
    wo.location = lo.location
    scene.collection.objects.link(wo)
    helpers.append(wo)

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

    def one(kind, passes=("DIRECT", "INDIRECT")):
        t = time.time()
        if kind == "fill":
            scene.world.light_settings.distance = 1.5
            bpy.ops.object.bake(type="AO", margin=3, use_clear=True)
        else:
            bpy.ops.object.bake(type="DIFFUSE", pass_filter=set(passes), margin=3, use_clear=True)
        px = np.empty(size * size * 4, dtype=np.float32)
        image.pixels.foreach_get(px)
        return px.reshape(size, size, 4)[:, :, 0].copy(), time.time() - t

    def group(kind):
        lo.hide_render = True
        wo.hide_render = True
        emit.inputs[1].default_value = 30.0 if kind == "neon" else 0.0
        wear(False)
        # The shade throws the shadow of the neon and stands in the fill as before; in the lamp's passes it throws
        # no shadow of the lamp's own light (the wide light stands for the lit mouth of the shade; V1 wins).
        obs["room.lamp"].visible_shadow = True
        if screen is not None:
            screen.hide_render = True
        return one(kind)

    def lamp_parts():
        emit.inputs[1].default_value = 0.0
        wear(True)
        obs["room.lamp"].visible_shadow = False
        if screen is not None:
            screen.hide_render = False
        parts, seconds = {}, {}
        if len(lamp_lights) < 2:
            # The light not baked now is read from the parts kept by the last bake of this set.
            was = np.load(parts_file(set_name))
            parts = {k: was[k] for k in was.files if not k.startswith(lamp_lights[0])}
            seconds = {k: v for k, v in (old or {}).get("groups", {}).get("lamp", {}).get("parts", {}).items() if not k.startswith(lamp_lights[0])}
        for light, ob in (("cone", lo), ("wide", wo)):
            if light not in lamp_lights:
                continue
            lo.hide_render = ob is not lo
            wo.hide_render = ob is not wo
            # The pull chain hangs 0.14 m from the bulb. The wide light is a point: its shadow of the chain was a sharp
            # dotted line 2 m long up the left wall (SEEN in look 5; in no approved picture). So in the wide light's
            # two parts the pull chain throws no shadow. In the cone's parts it does, as before.
            obs["room.lamp-chain"].visible_shadow = ob is not wo
            for name, passes in (("Direct", ("DIRECT",)), ("Back", ("INDIRECT",))):
                parts[light + name], seconds[light + name] = one("lamp", passes)
                seconds[light + name] = round(seconds[light + name], 1)
        obs["room.lamp"].visible_shadow = True
        obs["room.lamp-chain"].visible_shadow = True
        if screen is not None:
            screen.hide_render = True
        return parts, seconds

    record = {"set": set_name, "size": size, "samples": samples, "smoothTexels": SMOOTH_TEXELS, "neonSmoothTexels": NEON_SMOOTH_TEXELS, "lamp": {"watts": LAMP_WATTS, "halfAngleDegrees": round(math.degrees(half), 2), "blend": round(ld.spot_blend, 4), "grey": "bake.lamp.greys of config/look.json (the neon and the fill: 0.5)"}, "unwrapSeconds": round(unwrap_seconds, 1), "channels": {"lamp": "r", "neon": "g", "fill": "b"}, "encoding": "channel = sqrt(value / top)", "objects": STILL, "uv": "TEXCOORD_0", "groups": {}}
    kinds = ("lamp", "neon", "fill")
    raw = {}
    kept, old = keep(out_png, [k for k in kinds if k not in groups]) if len(groups) < 3 else ({}, None)
    if old is not None and old["size"] != size:
        raise SystemExit("bake_light: the picture that is there is %d across, not %d: bake all three groups" % (old["size"], size))
    for kind in kinds:
        if kind not in groups:
            continue
        if kind == "lamp":
            parts, seconds = lamp_parts()
            np.savez_compressed(parts_file(set_name), **parts)
            raw[kind] = mix_lamp(parts, mix)
            record["groups"][kind] = {"seconds": round(sum(seconds.values()), 1), "parts": seconds, "mix": {k: mix[k] for k in ("cone", "wide", "back", "fullToDegrees", "goneByDegrees", "evenAtM", "doorCover", "sides") if k in mix}, "greys": {n: round(greys[n], 4) for n in STILL} | {"bake.table": round(table_grey, 4)}}
        else:
            raw[kind], seconds = group(kind)
            record["groups"][kind] = {"seconds": round(seconds, 1)}
    finish(raw, kept, record, out_png)

    for h in helpers:
        bpy.data.objects.remove(h, do_unlink=True)
    for o in obs.values():
        o.data.materials.clear()
    obs["room.lamp.bulb"].hide_render = False
    obs["room.fan.rotor"].hide_render = False
    return record

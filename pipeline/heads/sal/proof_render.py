"""Proof-light renderer for Sal's head (Cycles, 600x680 per view).

Supports both the tuned proof light (default) and a flat even light (--flat)
used to separate lamp falloff from surface/form darkening.

Usage:
  .tools/blender/blender --background --factory-startup --python pipeline/heads/sal/proof_render.py -- \\
      --glb public/models/sal/sal-head.film.glb --out /tmp/proof_out [--samples 64] [--flat]
"""
import sys
import os
import json
import math
import argparse
import bpy
from mathutils import Vector


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--glb", required=True)
    ap.add_argument("--sal-json", default="pipeline/blender/sal/sal.json")
    ap.add_argument("--out", required=True)
    ap.add_argument("--views", default="rest_front,rest_side,laugh_front,laugh_side")
    ap.add_argument("--samples", type=int, default=48)
    ap.add_argument("--flat", action="store_true")
    ap.add_argument("--watts", type=float, default=58.0)
    ap.add_argument("--fill-watts", type=float, default=16.0)
    ap.add_argument("--sky", type=float, default=0.58)
    ap.add_argument("--sky-floor", type=float, default=0.01)
    ap.add_argument("--turn", type=float, default=42.0)
    ap.add_argument("--rise", type=float, default=18.0)
    ap.add_argument("--fill-rise", type=float, default=12.0)
    ap.add_argument("--ground", type=float, default=0.70)
    return ap.parse_args(argv)


def main():
    args = parse_args()
    os.makedirs(args.out, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=args.glb)

    head_obj = None
    eye_objs = []
    cigar_obj = None
    for o in bpy.data.objects:
        if o.type == "MESH":
            if o.name.startswith("head") or (o.data.shape_keys and len(o.data.shape_keys.key_blocks) > 30):
                head_obj = o
            elif "eyeball" in o.name.lower():
                eye_objs.append(o)
            elif "cigar" in o.name.lower():
                cigar_obj = o

    eye_centers = [o.matrix_world.translation.copy() for o in eye_objs]
    eye_mid = (eye_centers[0] + eye_centers[1]) * 0.5

    with open(args.sal_json) as f:
        sal_cfg = json.load(f)
    laugh_preset = sal_cfg["presets"]["open laugh"]

    cigar_base_loc = cigar_obj.location.copy() if cigar_obj else None
    ride_m = {}
    if cigar_obj and "rideM" in cigar_obj:
        ride_m = json.loads(cigar_obj["rideM"]) if isinstance(cigar_obj["rideM"], str) else dict(cigar_obj["rideM"])
    elif head_obj and "rideM" in head_obj:
        ride_m = json.loads(head_obj["rideM"]) if isinstance(head_obj["rideM"], str) else dict(head_obj["rideM"])

    def set_expression(weights):
        kb = head_obj.data.shape_keys.key_blocks
        for k in kb:
            k.value = 0.0
        for name, val in weights.items():
            if name in kb:
                kb[name].value = float(val)
        if cigar_obj is not None:
            d = Vector((0.0, 0.0, 0.0))
            for name, val in weights.items():
                if name in ride_m and val:
                    v = ride_m[name]
                    d += Vector((v[0], -v[2], v[1])) * float(val)
            cigar_obj.location = cigar_base_loc + d

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.render.resolution_x = 600
    scene.render.resolution_y = 680

    # World: light-path separated sky (full-sphere soft studio ambient) + neutral light grey ground
    world = bpy.data.worlds.new("ProofWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_sky = nt.nodes.new("ShaderNodeBackground")
    if args.flat:
        bg_sky.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        bg_sky.inputs["Strength"].default_value = 1.05
    else:
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        sep_xyz = nt.nodes.new("ShaderNodeSeparateXYZ")
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (args.sky_floor, args.sky_floor, args.sky_floor, 1.0)
        ramp.color_ramp.elements[1].position = 1.0
        ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
        nt.links.new(tex_coord.outputs["Generated"], sep_xyz.inputs["Vector"])
        nt.links.new(sep_xyz.outputs["Z"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], bg_sky.inputs["Color"])
        bg_sky.inputs["Strength"].default_value = args.sky
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (args.ground, args.ground, args.ground, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_gloss = nt.nodes.new("ShaderNodeBackground")
    bg_gloss.inputs["Color"].default_value = (0.04, 0.04, 0.04, 1.0)
    bg_gloss.inputs["Strength"].default_value = 0.05 if not args.flat else 1.05
    mix_gloss = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Glossy Ray"], mix_gloss.inputs["Fac"])
    nt.links.new(bg_sky.outputs["Background"], mix_gloss.inputs[1])
    nt.links.new(bg_gloss.outputs["Background"], mix_gloss.inputs[2])
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(mix_gloss.outputs["Shader"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 85.0
    cam_data.sensor_width = 36.0
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    key_obj = None
    fill_obj = None
    catch_obj = None
    if not args.flat:
        key_data = bpy.data.lights.new("Key", type="AREA")
        key_data.shape = "DISK"
        key_data.size = 3.8
        key_data.energy = args.watts
        key_obj = bpy.data.objects.new("Key", key_data)
        key_obj.visible_glossy = False
        scene.collection.objects.link(key_obj)

        # Small crisp catchlight at key position so glossy eye coat mirrors one small lamp like F1
        catch_data = bpy.data.lights.new("Catchlight", type="AREA")
        catch_data.shape = "DISK"
        catch_data.size = 0.28
        catch_data.energy = 18.0
        catch_obj = bpy.data.objects.new("Catchlight", catch_data)
        catch_obj.visible_diffuse = False
        catch_obj.visible_glossy = True
        scene.collection.objects.link(catch_obj)

        # Level front bounce fill card (diffuse only, invisible to eye coat)
        fill_data = bpy.data.lights.new("LowFill", type="AREA")
        fill_data.shape = "DISK"
        fill_data.size = 3.2
        fill_data.energy = args.fill_watts
        fill_obj = bpy.data.objects.new("LowFill", fill_data)
        fill_obj.visible_glossy = False
        scene.collection.objects.link(fill_obj)

    def place_lights(target, base_yaw_deg=0.0):
        if args.flat:
            return
        dist = 2.6
        t_rad = math.radians(args.turn + base_yaw_deg)
        r_rad = math.radians(args.rise)
        key_pos = target + Vector((
            dist * math.cos(r_rad) * math.sin(t_rad),
            -dist * math.cos(r_rad) * math.cos(t_rad),
            dist * math.sin(r_rad),
        ))
        key_obj.location = key_pos
        key_rot = (target - key_pos).to_track_quat("-Z", "Y").to_euler()
        key_obj.rotation_euler = key_rot
        catch_obj.location = key_pos
        catch_obj.rotation_euler = key_rot

        # Level front bounce fill
        f_rad = math.radians(10.0 + base_yaw_deg)
        fr_rad = math.radians(args.fill_rise)
        fill_pos = target + Vector((
            dist * math.cos(fr_rad) * math.sin(f_rad),
            -dist * math.cos(fr_rad) * math.cos(f_rad),
            dist * math.sin(fr_rad),
        ))
        fill_obj.location = fill_pos
        fill_obj.rotation_euler = (target - fill_pos).to_track_quat("-Z", "Y").to_euler()

    def render_view(name, cam_pos, target, weights, base_yaw_deg=0.0):
        set_expression(weights)
        cam_obj.location = cam_pos
        cam_obj.rotation_euler = (target - cam_pos).to_track_quat("-Z", "Y").to_euler()
        place_lights(target, base_yaw_deg=base_yaw_deg)
        scene.render.filepath = os.path.join(args.out, f"{name}.png")
        bpy.ops.render.render(write_still=True)

    views = [v.strip() for v in args.views.split(",") if v.strip()]
    front_target = Vector((0.0, eye_mid.y, eye_mid.z - 0.015))
    front_cam = Vector((0.0, eye_mid.y - 0.80, eye_mid.z - 0.015))
    # Side view: camera on viewer-left (-X) looking at +X (head facing right, matching P1).
    # Rotate lights by -62 deg so the key illuminates the visible (-X) front-cheek and jaw like P1.
    side_target = Vector((0.0, eye_mid.y + 0.056, eye_mid.z - 0.015))
    side_cam = Vector((-0.88, eye_mid.y + 0.056, eye_mid.z - 0.015))

    if "rest_front" in views:
        render_view("rest_front", front_cam, front_target, {}, base_yaw_deg=0.0)
    if "rest_side" in views:
        render_view("rest_side", side_cam, side_target, {}, base_yaw_deg=-62.0)
    if "laugh_front" in views:
        render_view("laugh_front", front_cam, front_target, laugh_preset, base_yaw_deg=0.0)
    if "laugh_side" in views:
        render_view("laugh_side", side_cam, side_target, laugh_preset, base_yaw_deg=-62.0)


if __name__ == "__main__":
    main()

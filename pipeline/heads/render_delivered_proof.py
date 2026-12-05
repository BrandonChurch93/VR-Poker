"""Render the Step 6 delivered-head proof sheet (light-grey ground, full skull in frame).

Row 1: Target F (rest) | Render Rest Front | Target P (side) | Render Rest Side | Render Rest 3/4
Row 2: Render Rest | Render Smile | Render Laugh | Render Scowl

Reads ONLY staged copies of approved reference PNGs (never paths inside references/approved/).
"""
import argparse
import json
import os
import sys

import bpy
from mathutils import Vector


def _parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--glb", required=True)
    p.add_argument("--man", required=True, choices=("sal", "vince", "donnie"))
    p.add_argument("--presets", required=True, help="Path to sal.json with presets")
    p.add_argument("--tmp-dir", required=True, help="Temp folder for raw renders")
    p.add_argument("--samples", type=int, default=16)
    return p.parse_args(argv)


def _setup_scene(samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.05

    # Target-matched light grey studio ground (~RGB 228/255 on camera rays) without over-brightening lighting
    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg_light = nt.nodes.get("Background")
    bg_light.inputs["Color"].default_value = (0.82, 0.82, 0.83, 1.0)
    bg_light.inputs["Strength"].default_value = 0.55
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.90, 0.90, 0.91, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.15
    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    out_w = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_light.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out_w.inputs["Surface"])

    def add_area(name, loc, target, energy, size, color=(1.0, 0.99, 0.97)):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy, ld.size, ld.color = energy, size, color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        lo.visible_glossy = False

    tgt = (0.0, 0.03, -0.02)
    add_area("Key", (0.55, -0.95, 0.48), tgt, 16.0, 0.90, (1.0, 0.97, 0.94))
    add_area("Fill", (-0.65, -0.80, 0.25), tgt, 7.5, 1.10, (0.95, 0.97, 1.0))
    add_area("Rim", (-0.25, 0.85, 0.55), tgt, 8.0, 0.90, (1.0, 0.99, 0.98))
    add_area("Catch", (-0.24, -0.95, 0.30), tgt, 0.7, 0.07, (1.0, 0.99, 0.98))

    cam_o = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o
    cam_o.data.type = "PERSP"
    cam_o.data.lens = 110.0
    scene.render.resolution_x, scene.render.resolution_y = 512, 540
    return scene, cam_o


def _apply_weights(head_o, cigar_o, cigar_rest, ride_m, weights):
    if head_o.data.shape_keys:
        for kb in head_o.data.shape_keys.key_blocks:
            if kb.name != "Basis":
                kb.value = float(weights.get(kb.name, 0.0))
    if cigar_o is not None:
        dx = dy = dz = 0.0
        for k, wt in weights.items():
            if wt and k in ride_m:
                v = ride_m[k]
                dx += wt * v[0]
                dy += wt * (-v[2])
                dz += wt * v[1]
        cigar_o.location = Vector((cigar_rest[0] + dx, cigar_rest[1] + dy, cigar_rest[2] + dz))
    bpy.context.view_layer.update()


def main():
    args = _parse_args()
    os.makedirs(args.tmp_dir, exist_ok=True)

    with open(args.presets, encoding="utf-8") as f:
        presets = json.load(f).get("presets", {})
    w_rest = {}
    w_smile = presets.get("smile", presets.get("smirk", {"mouthSmileLeft": 0.65, "mouthSmileRight": 0.65}))
    w_laugh = presets.get("open laugh", {})
    w_scowl = presets.get("scowl", {"browDownLeft": 0.8, "browDownRight": 0.8, "mouthFrownLeft": 0.6, "mouthFrownRight": 0.6})

    scene, cam_o = _setup_scene(args.samples)
    bpy.ops.import_scene.gltf(filepath=args.glb)
    head_o = bpy.data.objects.get("head") or max(
        (o for o in bpy.data.objects if o.type == "MESH"), key=lambda o: len(o.data.vertices)
    )
    cigar_o = bpy.data.objects.get("cigar")
    if cigar_o is not None and args.man != "sal":
        cigar_o.hide_render = True
        cigar_o.hide_viewport = True
    ride_m = {k: list(v) for k, v in cigar_o["rideM"].items()} if (cigar_o and "rideM" in cigar_o) else {}
    cigar_rest = tuple(cigar_o.location) if cigar_o else (0.0, 0.0, 0.0)

    def render_shot(name, loc, tgt, weights):
        _apply_weights(head_o, cigar_o, cigar_rest, ride_m, weights)
        cam_o.location = Vector(loc)
        cam_o.rotation_euler = (Vector(tgt) - cam_o.location).to_track_quat("-Z", "Y").to_euler()
        out_p = os.path.join(args.tmp_dir, f"{name}.png")
        scene.render.filepath = out_p
        bpy.ops.render.render(write_still=True)
        return out_p

    # Cameras framed so full skull (including back of skull in side view) stays inside frame
    render_shot("front_rest", (0.0, -1.04, -0.025), (0.0, 0.0, -0.035), w_rest)
    render_shot("side_rest", (-1.12, 0.03, -0.025), (0.0, 0.03, -0.035), w_rest)
    render_shot("q3_rest", (-0.64, -0.84, -0.020), (0.0, 0.0, -0.035), w_rest)
    render_shot("front_smile", (0.0, -1.04, -0.025), (0.0, 0.0, -0.035), w_smile)
    render_shot("front_laugh", (0.0, -1.04, -0.025), (0.0, 0.0, -0.035), w_laugh)
    render_shot("front_scowl", (0.0, -1.04, -0.025), (0.0, 0.0, -0.035), w_scowl)
    print(f"RAW_RENDERS_DONE {args.tmp_dir}")


if __name__ == "__main__":
    main()

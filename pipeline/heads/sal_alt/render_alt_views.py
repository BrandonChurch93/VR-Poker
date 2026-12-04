#!/usr/bin/env python3
"""Render Sal's Second Free Local Take proof views from sal-head.film.glb.

Key light is placed on F1's viewer-right side (+X) so viewer-right ear & cheek are
lit and viewer-left ear is in warm shadow, matching F1 (M177 Point 6).

Usage:
  .tools/blender/blender -b --factory-startup -P pipeline/heads/sal_alt/render_alt_views.py -- <film.glb> <out_raw_dir> [--samples=32]
"""

import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
if len(argv) < 2:
    raise SystemExit("usage: render_alt_views.py -- <film.glb> <out_raw_dir> [--samples=32]")

FILM_GLB = os.path.abspath(argv[0])
OUT_RAW = os.path.abspath(argv[1])
SAMPLES = 32
for a in argv[2:]:
    if a.startswith("--samples="):
        SAMPLES = int(a.split("=", 1)[1])

HERE = os.path.dirname(os.path.abspath(__file__))
TABLE_PATH = os.path.join(HERE, "sal_table.json")
os.makedirs(OUT_RAW, exist_ok=True)

with open(TABLE_PATH, "r", encoding="utf-8") as f:
    TBL = json.load(f)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_render(w, h, bg_srgb=218, ambient_strength=0.18, samples=32):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0

    s = bg_srgb / 255.0
    lin = s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4

    world = bpy.data.worlds.new("AltWorld")
    sc.world = world
    nt = world.node_tree
    nt.nodes.clear()
    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (lin, lin, lin, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_amb = nt.nodes.new("ShaderNodeBackground")
    bg_amb.inputs["Color"].default_value = (0.82, 0.80, 0.78, 1.0)
    bg_amb.inputs["Strength"].default_value = ambient_strength
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_amb.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])


def add_f1_viewer_right_lights():
    """Place tile key light on F1's viewer-right (+X) side so viewer-right ear is bright and viewer-left is shaded."""
    sc = bpy.context.scene
    lights_info = {}

    def add_area(name, loc, target, energy, size, color=(1.0, 0.99, 0.98)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.shape = "DISK"
        ld.size = size
        ld.color = color
        ob = bpy.data.objects.new(name, ld)
        sc.collection.objects.link(ob)
        ob.location = loc
        direction = Vector(target) - Vector(loc)
        ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        lights_info[name] = dict(loc=list(loc), target=list(target), energy=energy, size=size)
        return ob

    # Strong soft key on VIEWER-RIGHT (+X = +0.72) matching F1's lighting direction!
    key = add_area("Key_ViewerRight", (+0.72, -1.05, 0.45), (0.0, 0.0, -0.02), energy=22.0, size=1.15)
    key.visible_glossy = False
    # Gentle fill on viewer-left (-X = -0.70) — much weaker so viewer-left ear reads shaded like F1!
    fill = add_area("Fill_ViewerLeft", (-0.70, -1.10, 0.14), (0.0, 0.0, -0.02), energy=4.5, size=1.25)
    fill.visible_glossy = False
    # Subtle top-right rim
    rim = add_area("Rim", (+0.55, 0.72, 0.48), (0.0, 0.06, 0.0), energy=4.8, size=0.95)
    rim.visible_glossy = False
    # Crisp corneal catchlight on upper-right matching F1
    catch = add_area("Catchlight", (+0.18, -0.88, 0.16), (0.0, 0.0, 0.0), energy=9.0, size=0.09)
    catch.visible_diffuse = False
    return lights_info


def make_cam(name, loc, target, lens=120.0, ortho_scale=None):
    cd = bpy.data.cameras.new(name)
    if ortho_scale is not None:
        cd.type = "ORTHO"
        cd.ortho_scale = ortho_scale
    else:
        cd.type = "PERSP"
        cd.lens = lens
        cd.sensor_width = 36.0
        cd.sensor_fit = "HORIZONTAL"
    cd.clip_start = 0.01
    cd.clip_end = 10.0
    ob = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    direction = Vector(target) - Vector(loc)
    ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = ob
    return ob


def main():
    clear_scene()
    setup_render(700, 740, bg_srgb=218, ambient_strength=0.18, samples=SAMPLES)
    lights_info = add_f1_viewer_right_lights()

    bpy.ops.import_scene.gltf(filepath=FILM_GLB)
    objs = {o.name: o for o in bpy.data.objects if o.type == "MESH"}
    sc = bpy.context.scene

    # 1. Exact F1 front camera (700x740, pupils-on-pupils at F1's 188.2 px spacing)
    eL = objs["eyeball_L"]
    eR = objs["eyeball_R"]
    cL = np.array(eL.matrix_world.translation, dtype=np.float64)
    cR = np.array(eR.matrix_world.translation, dtype=np.float64)
    v_left, v_right = (cR, cL) if cR[0] < cL[0] else (cL, cR)
    ipd_3d = abs(v_right[0] - v_left[0])
    mid_x_3d = 0.5 * (v_left[0] + v_right[0])
    mid_y_3d = 0.5 * (v_left[1] + v_right[1])
    mid_z_3d = 0.5 * (v_left[2] + v_right[2])
    iris_front_y = mid_y_3d - 0.0217

    f1_ipd_px = 188.2
    f1_mid_x = 347.4
    f1_pupil_y = 286.5
    front_span_x = ipd_3d * (700.0 / f1_ipd_px)
    front_cam_d = front_span_x * (120.0 / 36.0)
    mpp_front = front_span_x / 700.0
    cam_x = mid_x_3d - (f1_mid_x - 350.0) * mpp_front
    cam_z = mid_z_3d + (f1_pupil_y - 370.0) * mpp_front
    cam_y = iris_front_y - front_cam_d

    make_cam("FrontCam", (cam_x, cam_y, cam_z), (cam_x, mid_y_3d, cam_z), lens=120.0)
    sc.render.resolution_x = 700
    sc.render.resolution_y = 740
    sc.render.filepath = os.path.join(OUT_RAW, "built_front.png")
    bpy.ops.render.render(write_still=True)

    # 2. Exact P1 side ortho camera (600x600) — add balanced side key light for P1 profile view
    mpp_f1_tbl = float(TBL["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * mpp_f1_tbl * 1.132
    p1s_crown_y = float(TBL["p1_side"]["origin"]["row"])
    p1s_eye_x = float(TBL["p1_side"]["points"]["eye_centre"][0])
    p1s_eye_y = float(TBL["p1_side"]["points"]["eye_centre"][1])
    z_crown = (p1s_eye_y - p1s_crown_y) * mpp_p1
    box = TBL["p1_side"]["cut_box"]
    p1_cx = 0.5 * (box[0] + box[2])
    p1_cy = 0.5 * (box[1] + box[3])
    span_px = float(box[2] - box[0])
    side_y_c = (p1s_eye_x - p1_cx) * mpp_p1
    side_z_c = z_crown - (p1_cy - p1s_crown_y) * mpp_p1
    ortho_span = span_px * mpp_p1

    # Add soft profile light for side view (looking from -X toward +X)
    ld_s = bpy.data.lights.new("SideKey", type="AREA")
    ld_s.energy = 14.0
    ld_s.shape = "DISK"
    ld_s.size = 1.2
    ob_s = bpy.data.objects.new("SideKey", ld_s)
    sc.collection.objects.link(ob_s)
    ob_s.location = (-1.15, -0.35, 0.35)
    ob_s.rotation_euler = (Vector((0.0, 0.06, -0.02)) - ob_s.location).to_track_quat("-Z", "Y").to_euler()
    ob_s.visible_glossy = False

    make_cam("SideCam", (-1.0, side_y_c, side_z_c), (0.0, side_y_c, side_z_c), ortho_scale=ortho_span)
    sc.render.resolution_x = 600
    sc.render.resolution_y = 600
    sc.render.filepath = os.path.join(OUT_RAW, "built_side.png")
    bpy.ops.render.render(write_still=True)

    if "cigar" in objs:
        objs["cigar"].hide_render = True
        sc.render.filepath = os.path.join(OUT_RAW, "built_side_nocigar.png")
        bpy.ops.render.render(write_still=True)
        objs["cigar"].hide_render = False

    # Turn off SideKey for 3/4 turns so F1 viewer-right lighting stays consistent
    ob_s.hide_render = True

    # 3. Turned views: -50, -30, +30, +50 degrees yaw (520x560)
    sc.render.resolution_x = 520
    sc.render.resolution_y = 560
    pivot = Vector((0.0, 0.030, -0.025))
    dist = front_cam_d * 1.48
    for deg, tag in [(-50, "m50"), (-30, "m30"), (30, "p30"), (50, "p50")]:
        rad = -math.radians(deg)
        loc = (pivot.x + dist * math.sin(rad), pivot.y - dist * math.cos(rad), pivot.z)
        make_cam(f"Turn_{tag}", loc, pivot, lens=120.0)
        sc.render.filepath = os.path.join(OUT_RAW, f"built_turn_{tag}.png")
        bpy.ops.render.render(write_still=True)

    with open(os.path.join(OUT_RAW, "lights_info.json"), "w", encoding="utf-8") as f:
        json.dump(lights_info, f, indent=2)
    print("RENDER_ALT_VIEWS DONE ->", OUT_RAW)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Shared One-Light, One-Size, One-Camera Cycles renderer for M185 Point 7 one-sheet.

Renders BOTH Sal heads (Try 2 f45fe998 and Second Take 402be592) inside ONE script
with identical Cycles 64-sample AgX settings, identical studio world background
(0.84, 0.84, 0.85), identical 3-point studio area lights (key on viewer-right),
identical exposure 0.0, and identical cameras at 600x600.

Usage:
  .tools/blender/blender -b --factory-startup -P /tmp/m185_p7_render.py -- \
      <try2_glb> <second_take_glb> <sal_table_json> <out_dir> [--samples=64]
"""

from __future__ import annotations

import json
import math
import os
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
if len(argv) < 4:
    raise SystemExit("usage: m185_p7_render.py -- <try2_glb> <second_take_glb> <sal_table_json> <out_dir> [--samples=64]")

TRY2_GLB = os.path.abspath(argv[0])
SECOND_TAKE_GLB = os.path.abspath(argv[1])
TABLE_PATH = os.path.abspath(argv[2])
OUT_DIR = os.path.abspath(argv[3])
SAMPLES = 64
for a in argv[4:]:
    if a.startswith("--samples="):
        SAMPLES = int(a.split("=", 1)[1])

os.makedirs(OUT_DIR, exist_ok=True)


def load_cam_params(table_path: str):
    with open(table_path, "r", encoding="utf-8") as f:
        tbl = json.load(f)

    f1_mpp = float(tbl["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * f1_mpp * 1.132
    p1_box = tbl["p1_side"]["cut_box"]  # [1090, 150, 1460, 510] -> 370x360
    p1_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    p1_crown_y = float(tbl["p1_side"]["origin"]["row"])
    z_crown = (p1_eye_y - p1_crown_y) * mpp_p1
    p1_cx = 0.5 * (p1_box[0] + p1_box[2])
    p1_cy = 0.5 * (p1_box[1] + p1_box[3])
    side_y_c = (p1_eye_x - p1_cx) * mpp_p1
    side_z_c = z_crown - (p1_cy - p1_crown_y) * mpp_p1
    ortho_span = float(p1_box[2] - p1_box[0]) * mpp_p1

    # Exact F1 front camera scaled uniformly to 600x600 (matching 700x740 F1 tile scaled to 568x600 centered in 600x600)
    ipd_3d = 0.072
    r_eye = 0.0217
    f1_ipd_px = 188.2
    f1_mid_x = 347.4
    f1_pupil_y = 286.5
    front_span_x_700 = ipd_3d * (700.0 / f1_ipd_px)
    front_cam_d = front_span_x_700 * (120.0 / 36.0)
    mpp_front_700 = front_span_x_700 / 700.0
    cam_x = -(f1_mid_x - 350.0) * mpp_front_700
    cam_z = (f1_pupil_y - 370.0) * mpp_front_700
    cam_y = -r_eye - front_cam_d
    # Square 600x600 lens matching the exact vertical height of the 700x740 120mm frame
    front_lens_600 = 120.0 * (700.0 / 740.0)

    return dict(
        cam_x=cam_x,
        cam_y=cam_y,
        cam_z=cam_z,
        front_lens_600=front_lens_600,
        side_y_c=side_y_c,
        side_z_c=side_z_c,
        ortho_span=ortho_span,
        p1_cut_box=p1_box,
    )


STUDIO_SPEC = {
    "engine": "CYCLES",
    "device": "CPU",
    "samples": SAMPLES,
    "use_denoising": True,
    "view_transform": "AgX",
    "look": "None",
    "exposure": 0.0,
    "world_background_rgb": [0.84, 0.84, 0.85],
    "world_camera_strength": 1.0,
    "world_ambient_strength": 0.28,
    "resolution": [600, 600],
    "lights": [
        {
            "name": "Key_ViewerRight",
            "type": "AREA",
            "shape": "DISK",
            "loc": [0.65, -0.95, 0.45],
            "target": [0.0, 0.03, -0.02],
            "energy": 24.0,
            "size": 0.95,
            "color": [1.0, 0.98, 0.95],
            "visible_glossy": False,
        },
        {
            "name": "Fill_ViewerLeft",
            "type": "AREA",
            "shape": "DISK",
            "loc": [-0.75, -0.70, 0.24],
            "target": [0.0, 0.03, -0.02],
            "energy": 9.5,
            "size": 1.15,
            "color": [0.95, 0.97, 1.0],
            "visible_glossy": False,
        },
        {
            "name": "Rim_TopBack",
            "type": "AREA",
            "shape": "DISK",
            "loc": [-0.25, 0.85, 0.55],
            "target": [0.0, 0.04, -0.01],
            "energy": 9.0,
            "size": 0.90,
            "color": [1.0, 0.99, 0.97],
            "visible_glossy": False,
        },
    ],
}


def setup_shared_scene():
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = SAMPLES
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.render.resolution_x = 600
    sc.render.resolution_y = 600
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0

    # Shared light-grey studio world backdrop (0.84, 0.84, 0.85)
    w = bpy.data.worlds.new("SharedStudioWorld")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.84, 0.84, 0.85, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_amb = nt.nodes.new("ShaderNodeBackground")
    bg_amb.inputs["Color"].default_value = (0.84, 0.84, 0.85, 1.0)
    bg_amb.inputs["Strength"].default_value = 0.28
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_amb.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])

    # Shared 3-point studio area lights (key on viewer-right)
    for lspec in STUDIO_SPEC["lights"]:
        ld = bpy.data.lights.new(lspec["name"], type="AREA")
        ld.energy = lspec["energy"]
        ld.shape = lspec["shape"]
        ld.size = lspec["size"]
        ld.color = tuple(lspec["color"])
        lo = bpy.data.objects.new(lspec["name"], ld)
        sc.collection.objects.link(lo)
        lo.location = Vector(lspec["loc"])
        d = Vector(lspec["target"]) - lo.location
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        lo.visible_glossy = lspec["visible_glossy"]


def set_camera(cam_obj, loc, target, lens=None, ortho_scale=None):
    sc = bpy.context.scene
    sc.camera = cam_obj
    sc.render.resolution_x = 600
    sc.render.resolution_y = 600
    sc.render.resolution_percentage = 100
    cam = cam_obj.data
    if ortho_scale is not None:
        cam.type = "ORTHO"
        cam.ortho_scale = ortho_scale
    else:
        cam.type = "PERSP"
        cam.lens = lens
        cam.sensor_width = 36.0
        cam.sensor_fit = "HORIZONTAL"
    cam.clip_start = 0.01
    cam.clip_end = 20.0
    cam_obj.location = Vector(loc)
    d = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def render_head(tag: str, glb_path: str, cp: dict):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    setup_shared_scene()
    bpy.ops.import_scene.gltf(filepath=glb_path)

    # Ensure smooth shading on all imported meshes and reset any shape keys to 0 (rest pose)
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            for p in obj.data.polygons:
                p.use_smooth = True
            if obj.data.shape_keys is not None:
                for k in obj.data.shape_keys.key_blocks:
                    k.value = 0.0
            obj.hide_render = False

    cam_data = bpy.data.cameras.new("SharedCam")
    cam_obj = bpy.data.objects.new("SharedCam", cam_data)
    bpy.context.collection.objects.link(cam_obj)

    def do_render(view_name: str):
        out_path = os.path.join(OUT_DIR, f"{tag}_{view_name}.png")
        bpy.context.scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)
        print(f"[m185_p7] rendered {out_path}")

    # 1. Front (600x600, exact F1 scale)
    front_loc = (cp["cam_x"], cp["cam_y"], cp["cam_z"])
    front_tgt = (cp["cam_x"], 0.0, cp["cam_z"])
    set_camera(cam_obj, front_loc, front_tgt, lens=cp["front_lens_600"])
    do_render("front")

    # 2. Side (600x600, exact P1 unstretched ortho scale)
    side_loc = (-1.2, cp["side_y_c"], cp["side_z_c"])
    side_tgt = (0.0, cp["side_y_c"], cp["side_z_c"])
    set_camera(cam_obj, side_loc, side_tgt, ortho_scale=cp["ortho_span"])
    do_render("side")

    # 3. 30 deg & 50 deg three-quarter turns (600x600)
    pivot = Vector((0.0, 0.042, -0.025))
    dist = 0.90
    for deg in (30, 50):
        rad = math.radians(deg)
        loc = (pivot.x - dist * math.sin(rad), pivot.y - dist * math.cos(rad), pivot.z + 0.012)
        set_camera(cam_obj, loc, tuple(pivot), lens=85.0)
        do_render(f"turn_{deg}")


def main():
    cp = load_cam_params(TABLE_PATH)
    render_head("try2", TRY2_GLB, cp)
    render_head("second_take", SECOND_TAKE_GLB, cp)

    cam_record = {
        "studio": STUDIO_SPEC,
        "cameras": {
            "front": {
                "type": "PERSP",
                "res": [600, 600],
                "loc": [round(cp["cam_x"], 6), round(cp["cam_y"], 6), round(cp["cam_z"], 6)],
                "target": [round(cp["cam_x"], 6), 0.0, round(cp["cam_z"], 6)],
                "lens_mm": round(cp["front_lens_600"], 6),
                "sensor_width_mm": 36.0,
                "sensor_fit": "HORIZONTAL",
            },
            "side": {
                "type": "ORTHO",
                "res": [600, 600],
                "loc": [-1.2, round(cp["side_y_c"], 6), round(cp["side_z_c"], 6)],
                "target": [0.0, round(cp["side_y_c"], 6), round(cp["side_z_c"], 6)],
                "ortho_scale": round(cp["ortho_span"], 6),
            },
            "turn_30": {
                "type": "PERSP",
                "res": [600, 600],
                "pivot": [0.0, 0.042, -0.025],
                "dist": 0.90,
                "yaw_deg": 30,
                "lens_mm": 85.0,
                "sensor_width_mm": 36.0,
            },
            "turn_50": {
                "type": "PERSP",
                "res": [600, 600],
                "pivot": [0.0, 0.042, -0.025],
                "dist": 0.90,
                "yaw_deg": 50,
                "lens_mm": 85.0,
                "sensor_width_mm": 36.0,
            },
        },
    }
    with open(os.path.join(OUT_DIR, "render_spec.json"), "w", encoding="utf-8") as f:
        json.dump(cam_record, f, indent=2)
    print("[m185_p7] ALL 8 STILLS DONE")


if __name__ == "__main__":
    main()

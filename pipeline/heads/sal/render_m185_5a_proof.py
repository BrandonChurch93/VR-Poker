#!/usr/bin/env python3
"""Render M185 Point 5(a) + 5(c) + 6 proof stills directly from the exported 68-shape rigged GLB.

Runs inside Blender:
  .tools/blender/blender -b --factory-startup -P pipeline/heads/sal/render_m185_5a_proof.py -- \
      out/work/look/ict_facekit/sal-head.film.glb /tmp/m185_5a_proof --samples=48

Every still is rendered from the SAME exported `sal-head.film.glb` carrying all 68 shapes,
teeth, tongue, gums, eyeballs, lids, and cigar:
  - front_rest.png           (F1 front camera, rest pose)
  - side_rest.png            (P1 orthographic side camera, rest pose with cigar)
  - side_nocigar.png         (P1 orthographic side camera, no cigar for silhouette overlay)
  - turn_30.png              (30 deg 3/4 turn)
  - turn_50.png              (50 deg 3/4 turn)
  - jaw_open_front.png       (jawOpen=0.75, no cigar, verifying M177 5(c) mouth corners + teeth/tongue)
  - preset_0_neutral.png     (F1 panel 1: neutral)
  - preset_1_open_laugh.png  (F1 panel 2: open laugh)
  - preset_2_scowl.png       (F1 panel 3: scowl)
  - preset_3_side_eye.png    (F1 panel 4: sceptical side-eye)
"""

from __future__ import annotations

import json
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
SAL_JSON = os.path.join(REPO, "pipeline", "blender", "sal", "sal.json")


def _cam_params():
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    f1_mpp = float(tbl["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * f1_mpp * 1.132
    p1_box = tbl["p1_side"]["cut_box"]
    p1_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    p1_crown_y = float(tbl["p1_side"]["origin"]["row"])
    z_crown = (p1_eye_y - p1_crown_y) * mpp_p1
    p1_cx = 0.5 * (p1_box[0] + p1_box[2])
    p1_cy = 0.5 * (p1_box[1] + p1_box[3])
    side_y_c = (p1_eye_x - p1_cx) * mpp_p1
    side_z_c = z_crown - (p1_cy - p1_crown_y) * mpp_p1
    ortho_span = float(p1_box[2] - p1_box[0]) * mpp_p1

    ipd_3d = 0.072
    r_eye = 0.0217
    f1_ipd_px = 188.2
    f1_mid_x = 347.4
    f1_pupil_y = 286.5
    front_span_x = ipd_3d * (700.0 / f1_ipd_px)
    front_cam_d = front_span_x * (120.0 / 36.0)
    mpp_front = front_span_x / 700.0
    cam_x = -(f1_mid_x - 350.0) * mpp_front
    cam_z = (f1_pupil_y - 370.0) * mpp_front
    cam_y = -r_eye - front_cam_d
    return dict(
        cam_x=cam_x,
        cam_y=cam_y,
        cam_z=cam_z,
        side_y_c=side_y_c,
        side_z_c=side_z_c,
        ortho_span=ortho_span,
    )


def _setup_scene(samples: int):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = -0.15

    # Clean light-neutral studio backdrop matching F1/P1 proof cards
    w = bpy.data.worlds.new("StudioWorld")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.76, 0.76, 0.77, 1.0)
        bg.inputs[1].default_value = 0.42

    def add_area(name, loc, target, energy, size, color=(1.0, 0.98, 0.96)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        bpy.context.collection.objects.link(lo)
        lo.location = Vector(loc)
        d = Vector(target) - lo.location
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return lo

    target = (0.0, 0.03, -0.02)
    l_key = add_area("Key", (0.55, -0.95, 0.48), target, 18.0, 0.85, (1.0, 0.96, 0.92))
    l_fill = add_area("Fill", (-0.65, -0.80, 0.25), target, 7.5, 1.05, (0.94, 0.96, 1.0))
    l_rim = add_area("Rim", (-0.25, 0.85, 0.55), target, 9.0, 0.85, (1.0, 0.99, 0.97))
    # Prevent giant studio softboxes from washing out Sal's dark irises (clean F1 catchlight lives on iris texture)
    for lo in (l_key, l_fill, l_rim):
        lo.visible_glossy = False
    l_catch = add_area("Catch", (-0.24, -0.95, 0.30), target, 0.6, 0.06, (1.0, 0.99, 0.98))
    l_catch.visible_glossy = False


def _set_camera(cam_obj, loc, target, lens=120.0, ortho_scale=None, res=(700, 740)):
    sc = bpy.context.scene
    sc.camera = cam_obj
    sc.render.resolution_x = res[0]
    sc.render.resolution_y = res[1]
    sc.render.resolution_percentage = 100
    cam = cam_obj.data
    if ortho_scale is not None:
        cam.type = "ORTHO"
        cam.ortho_scale = ortho_scale
    else:
        cam.type = "PERSP"
        cam.lens = lens
        cam.sensor_width = 36.0
    cam.clip_start = 0.01
    cam.clip_end = 20.0
    cam_obj.location = Vector(loc)
    d = Vector(target) - cam_obj.location
    cam_obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def _apply_weights(head_obj, cigar_obj, eye_L, eye_R, cigar_rest_loc, ride_m, weights):
    kb = head_obj.data.shape_keys.key_blocks
    for k in kb:
        k.value = 0.0
    for name, val in weights.items():
        if name in kb:
            kb[name].value = float(val)

    # Apply cigar ride from GLB extras (`rideM`) so cigar rides with the lip cleanly
    if cigar_obj is not None:
        dx = dy = dz = 0.0
        for name, val in weights.items():
            if name in ride_m and val != 0.0:
                m = ride_m[name]
                # glTF (x, y, z) -> Blender (x, -z, y)
                dx += float(m[0]) * float(val)
                dy += -float(m[2]) * float(val)
                dz += float(m[1]) * float(val)
        cigar_obj.location = Vector((
            cigar_rest_loc[0] + dx,
            cigar_rest_loc[1] + dy,
            cigar_rest_loc[2] + dz,
        ))

    # Apply eyeball turn for eyeLook shapes (e.g. sceptical side-eye!)
    yaw_l = math.radians(30.0 * weights.get("eyeLookInLeft", 0.0) - 32.0 * weights.get("eyeLookOutLeft", 0.0))
    yaw_r = math.radians(-30.0 * weights.get("eyeLookInRight", 0.0) + 32.0 * weights.get("eyeLookOutRight", 0.0))
    pitch_l = math.radians(22.0 * weights.get("eyeLookUpLeft", 0.0) - 26.0 * weights.get("eyeLookDownLeft", 0.0))
    pitch_r = math.radians(22.0 * weights.get("eyeLookUpRight", 0.0) - 26.0 * weights.get("eyeLookDownRight", 0.0))
    if eye_L is not None:
        eye_L.rotation_euler = (pitch_l, 0.0, -yaw_l)
    if eye_R is not None:
        eye_R.rotation_euler = (pitch_r, 0.0, -yaw_r)


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    glb_path = os.path.abspath(argv[0]) if len(argv) > 0 else os.path.join(REPO, "out/work/look/ict_facekit/sal-head.film.glb")
    out_dir = os.path.abspath(argv[1]) if len(argv) > 1 else "/tmp/m185_5a_proof"
    samples = 48
    for a in argv[2:]:
        if a.startswith("--samples="):
            samples = int(a.split("=", 1)[1])
    os.makedirs(out_dir, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    _setup_scene(samples)
    bpy.ops.import_scene.gltf(filepath=glb_path)

    head_obj = bpy.data.objects.get("head")
    cigar_obj = bpy.data.objects.get("cigar")
    eye_L = bpy.data.objects.get("eyeball_L")
    eye_R = bpy.data.objects.get("eyeball_R")
    assert head_obj is not None, f"No 'head' object in {glb_path}"

    # Read cigar rideM from GLB extras if present
    ride_m = {}
    if cigar_obj is not None and "rideM" in cigar_obj:
        ride_m = {k: list(v) for k, v in cigar_obj["rideM"].items()}
    cigar_rest_loc = tuple(cigar_obj.location) if cigar_obj is not None else (0.0, 0.0, 0.0)

    # Ensure smooth shading on head & eyeballs
    for obj in (head_obj, eye_L, eye_R, cigar_obj):
        if obj is not None and obj.type == "MESH":
            for p in obj.data.polygons:
                p.use_smooth = True

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)

    cp = _cam_params()
    front_loc = (cp["cam_x"], cp["cam_y"], cp["cam_z"])
    front_tgt = (cp["cam_x"], 0.0, cp["cam_z"])

    def render(filename):
        bpy.context.scene.render.filepath = os.path.join(out_dir, filename)
        bpy.ops.render.render(write_still=True)

    # 1. Front rest (cigar clamped cleanly between lips via sal_cigarClench=1.0)
    _apply_weights(head_obj, cigar_obj, eye_L, eye_R, cigar_rest_loc, ride_m, {"sal_cigarClench": 1.0})
    if cigar_obj:
        cigar_obj.hide_render = False
    _set_camera(cam_obj, front_loc, front_tgt, lens=120.0, res=(700, 740))
    render("front_rest.png")

    # 2. Side rest (with cigar clamped and without cigar at pure unclenched rest)
    side_loc = (-1.2, cp["side_y_c"], cp["side_z_c"])
    side_tgt = (0.0, cp["side_y_c"], cp["side_z_c"])
    _set_camera(cam_obj, side_loc, side_tgt, ortho_scale=cp["ortho_span"], res=(600, 600))
    render("side_rest.png")
    _apply_weights(head_obj, cigar_obj, eye_L, eye_R, cigar_rest_loc, ride_m, {})
    if cigar_obj:
        cigar_obj.hide_render = True
    render("side_nocigar.png")
    _apply_weights(head_obj, cigar_obj, eye_L, eye_R, cigar_rest_loc, ride_m, {"sal_cigarClench": 1.0})
    if cigar_obj:
        cigar_obj.hide_render = False

    # 3. 3/4 turns at 30 deg and 50 deg
    pivot = Vector((0.0, 0.045, -0.020))
    dist = 0.88
    for deg in (30, 50):
        rad = math.radians(deg)
        loc = (pivot.x - dist * math.sin(rad), pivot.y - dist * math.cos(rad), pivot.z + 0.015)
        _set_camera(cam_obj, loc, tuple(pivot), lens=85.0, res=(600, 640))
        render(f"turn_{deg}.png")

    # 4. M177 5(c) Jaw Open check (jawOpen=0.75, cigar hidden so BOTH corners are 100% clear)
    if cigar_obj:
        cigar_obj.hide_render = True
    _apply_weights(head_obj, cigar_obj, eye_L, eye_R, cigar_rest_loc, ride_m, {"jawOpen": 0.75})
    _set_camera(cam_obj, front_loc, front_tgt, lens=120.0, res=(700, 740))
    render("jaw_open_front.png")

    # 5. All 4 F1 presets from sal.json (`neutral`, `open laugh`, `scowl`, `sceptical side-eye`)
    with open(SAL_JSON, "r", encoding="utf-8") as f:
        sal_cfg = json.load(f)
    presets = sal_cfg["presets"]
    preset_list = [
        ("preset_0_neutral.png", "neutral", True),
        ("preset_1_open_laugh.png", "open laugh", True),
        ("preset_2_scowl.png", "scowl", True),
        ("preset_3_side_eye.png", "sceptical side-eye", True),
    ]
    _set_camera(cam_obj, front_loc, front_tgt, lens=120.0, res=(700, 740))
    for fname, pname, show_cigar in preset_list:
        if cigar_obj:
            cigar_obj.hide_render = not show_cigar
        _apply_weights(head_obj, cigar_obj, eye_L, eye_R, cigar_rest_loc, ride_m, presets.get(pname, {}))
        render(fname)

    # 6. Pass 18: Open laugh in profile at the exact same side framing (no cigar, for blind_side_laugh_pair.png beside P1)
    if cigar_obj:
        cigar_obj.hide_render = True
    _apply_weights(head_obj, cigar_obj, eye_L, eye_R, cigar_rest_loc, ride_m, presets.get("open laugh", {}))
    _set_camera(cam_obj, side_loc, side_tgt, ortho_scale=cp["ortho_span"], res=(600, 600))
    render("side_open_laugh.png")

    print(f"Rendered all M185 5(a) proof stills to {out_dir}")


if __name__ == "__main__":
    main()

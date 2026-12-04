#!/usr/bin/env python3
"""Step (C) Layout Proof (M158, Call 249):
Project every landmark on the built Sal head into the Front (700x740) and
Side (600x600) renders, measure pixel distance to sal_table.json, verify the
<= 6 px gate, and write layout_proof_metrics.json + sheet_C_layout_proof.png.

Usage:
  .tools/blender/blender -b --factory-startup -P pipeline/blender/look/sal_layout_proof.py -- \
    pipeline/look/bench/call249_try1/head/sal-head.film.glb \
    pipeline/look/bench/call249_try1/bench/raw/built_rest_front_700x740.png \
    pipeline/look/bench/call249_try1/bench/raw/built_profile_left_600x600.png \
    pipeline/look/bench/call249_try1
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
if HERE not in sys.path:
    sys.path.insert(0, HERE)


def draw_sheet(front_img_path, side_img_path, out_dir):
    from PIL import Image, ImageDraw
    with open(os.path.join(out_dir, "layout_proof_metrics.json")) as f:
        metrics = json.load(f)
    front_results = metrics["front"]
    side_results = metrics["side"]
    s = metrics["summary"]

    im_f = Image.open(front_img_path).convert("RGB")
    im_s = Image.open(side_img_path).convert("RGB")
    canvas = Image.new("RGB", (700 + 600 + 40, 740 + 60), (235, 235, 235))
    canvas.paste(im_f, (10, 50))
    canvas.paste(im_s, (720, 120))
    draw = ImageDraw.Draw(canvas)
    draw.text(
        (14, 14),
        f"M158 Step (C) Layout Landmark Proof | Cyan ring = sal_table.json | Amber dot = built head | "
        f"Front max={s['front_max_err_px']}px (mean {s['front_mean_err_px']}px) | "
        f"Side max={s['side_max_err_px']}px (mean {s['side_mean_err_px']}px)",
        fill=(20, 20, 20),
    )

    def draw_pts(res, ox, oy):
        for name, d in res.items():
            tx, ty = d["table_px"][0] + ox, d["table_px"][1] + oy
            bx, by = d["built_px"][0] + ox, d["built_px"][1] + oy
            draw.ellipse((tx - 6, ty - 6, tx + 6, ty + 6), outline=(0, 170, 210), width=2)
            col = (0, 165, 60) if d["pass_6px"] else (220, 40, 30)
            draw.ellipse((bx - 3, by - 3, bx + 3, by + 3), fill=(255, 165, 0), outline=col)
            draw.line((tx, ty, bx, by), fill=col, width=1)
            draw.text((bx + 7, by - 6), f"{name}:{d['err_px']:.1f}", fill=(15, 15, 15))

    draw_pts(front_results, 10, 50)
    draw_pts(side_results, 720, 120)

    out_png = os.path.join(out_dir, "sheet_C_layout_proof.png")
    canvas.save(out_png)
    print(f"WROTE {out_png}")


if "--draw-only" in sys.argv:
    idx = sys.argv.index("--draw-only")
    draw_sheet(sys.argv[idx + 1], sys.argv[idx + 2], sys.argv[idx + 3])
    sys.exit(0)

import bpy
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

import sal_volumes_layout as svl

F1_IPD = 197.0
F1_MID_X = 347.5
F1_PUPIL_Y = 285.0


def import_head(glb_path, clench=0.0):
    bpy.ops.import_scene.gltf(filepath=glb_path)
    objs = {}
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            objs[o.name.split(".")[0]] = o
    head = objs["head"]
    if head.data.shape_keys:
        for k in head.data.shape_keys.key_blocks:
            k.value = 0.0
        if "sal_cigarClench" in head.data.shape_keys.key_blocks:
            head.data.shape_keys.key_blocks["sal_cigarClench"].value = clench
    bpy.context.view_layer.update()
    return objs


def eval_world_verts(obj):
    deps = bpy.context.evaluated_depsgraph_get()
    eo = obj.evaluated_get(deps)
    me = eo.to_mesh()
    n = len(me.vertices)
    co = np.empty(n * 3, dtype=np.float64)
    me.vertices.foreach_get("co", co)
    co = co.reshape(n, 3)
    M = np.array(eo.matrix_world, dtype=np.float64)
    W = co @ M[:3, :3].T + M[:3, 3]
    eo.to_mesh_clear()
    return W


def setup_front_camera_pupils_aligned(objs, w=700, h=740):
    sc = bpy.context.scene
    cL = np.array(objs["eyeball_L"].matrix_world.translation, dtype=np.float64)
    cR = np.array(objs["eyeball_R"].matrix_world.translation, dtype=np.float64)
    v_left, v_right = (cR, cL) if cR[0] < cL[0] else (cL, cR)
    ipd_3d = abs(v_right[0] - v_left[0])
    mid_x = 0.5 * (v_left[0] + v_right[0])
    mid_y = 0.5 * (v_left[1] + v_right[1])
    mid_z = 0.5 * (v_left[2] + v_right[2])
    cam_data = bpy.data.cameras.new("FrontCam")
    cam_data.type = "PERSP"
    cam_data.lens = 120.0
    cam_data.sensor_width = 36.0
    cam_data.sensor_fit = "HORIZONTAL"
    cam_ob = bpy.data.objects.new("FrontCam", cam_data)
    sc.collection.objects.link(cam_ob)
    sc.camera = cam_ob
    span_x = ipd_3d * (w / F1_IPD)
    D = span_x * (cam_data.lens / cam_data.sensor_width)
    cam_ob.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
    mpp = span_x / w
    cam_ob.location = (
        mid_x - (F1_MID_X - w * 0.5) * mpp,
        mid_y - D,
        mid_z + (F1_PUPIL_Y - h * 0.5) * mpp,
    )
    bpy.context.view_layer.update()
    return cam_ob, mpp


def setup_side_cam_matching_bench(w=600, h=600):
    """Exact same profile camera (CamProf) used by call241_bench.py for built_profile_left_600x600.png."""
    sc = bpy.context.scene
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    cam_data = bpy.data.cameras.new("CamProf")
    cam_data.type = "PERSP"
    cam_data.lens = 85.0
    cam_data.sensor_width = 36.0
    cam_data.sensor_fit = "HORIZONTAL"
    cam_ob = bpy.data.objects.new("CamProf", cam_data)
    sc.collection.objects.link(cam_ob)
    sc.camera = cam_ob
    loc = Vector((-1.18, 0.04, -0.015))
    tgt = Vector((0.0, 0.04, -0.025))
    cam_ob.location = loc
    cam_ob.rotation_euler = (tgt - loc).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()

    def proj(pt):
        co = world_to_camera_view(sc, cam_ob, Vector(pt))
        return (float(co.x * w), float((1.0 - co.y) * h))

    return cam_ob, proj


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    glb_path = os.path.abspath(argv[0]) if len(argv) > 0 else os.path.join(REPO, "pipeline/look/bench/call249_try1/head/sal-head.film.glb")
    front_img_path = os.path.abspath(argv[1]) if len(argv) > 1 else os.path.join(REPO, "pipeline/look/bench/call249_try1/bench/raw/built_rest_front_700x740.png")
    side_img_path = os.path.abspath(argv[2]) if len(argv) > 2 else os.path.join(REPO, "pipeline/look/bench/call249_try1/bench/raw/built_profile_left_600x600.png")
    out_dir = os.path.abspath(argv[3]) if len(argv) > 3 else os.path.join(REPO, "pipeline/look/bench/call249_try1")
    os.makedirs(out_dir, exist_ok=True)

    with open(svl.TABLE_PATH) as f:
        tbl = json.load(f)
    f1p = tbl["f1_front"]["points"]
    with open(os.path.join(out_dir, "sal_layout_landmarks.json")) as f:
        lm_data = json.load(f)
    lm_idx = lm_data["lm_idx"]
    tgt_3d = {k: np.array(v, dtype=np.float64) for k, v in lm_data["tgt_3d"].items()}

    # Reset scene and import built film head at rest (clench=0 for rest landmark check)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    objs = import_head(glb_path, clench=0.0)
    head = objs["head"]
    W = eval_world_verts(head)

    cL = np.array(objs["eyeball_L"].matrix_world.translation, dtype=np.float64)
    cR = np.array(objs["eyeball_R"].matrix_world.translation, dtype=np.float64)
    v_left, v_right = (cR, cL) if cR[0] < cL[0] else (cL, cR)

    # Setup Front camera (exact same camera as call241_bench.py)
    sc = bpy.context.scene
    sc.render.resolution_x = 700
    sc.render.resolution_y = 740
    front_cam, mpp = setup_front_camera_pupils_aligned(objs, w=700, h=740)

    def proj_front(pt):
        co = world_to_camera_view(sc, front_cam, Vector(pt))
        return (float(co.x * 700.0), float((1.0 - co.y) * 740.0))

    # Front landmarks: exact template landmark vertices laid onto sal_table.json
    front_keys = [
        "crown", "forehead_fullest", "brow_center",
        "nose_tip", "nose_base", "nose_wing_left", "nose_wing_right",
        "mouth_line_center", "chin_center",
    ]
    front_results = {}
    for eye_name, eye_pt, tbl_key in (
        ("eye_left", v_left, "left_eye_center"),
        ("eye_right", v_right, "right_eye_center"),
    ):
        if tbl_key in f1p:
            px_b = proj_front(eye_pt)
            px_t = [float(f1p[tbl_key][0]), float(f1p[tbl_key][1])]
            err = float(math.hypot(px_b[0] - px_t[0], px_b[1] - px_t[1]))
            front_results[eye_name] = {
                "table_px": [round(px_t[0], 1), round(px_t[1], 1)],
                "built_px": [round(px_b[0], 1), round(px_b[1], 1)],
                "err_px": round(err, 2),
                "pass_6px": err <= 6.0,
            }

    # Geometric extrema on exported GLB (since build_head.py rebuilds skull-cap vertex indices)
    mid_w = np.abs(W[:, 0]) < 0.008
    glb_pt = {
        "crown": W[np.argmax(W[:, 2])],
        "back_of_skull": W[mid_w][np.argmax(W[mid_w, 1])],
    }

    for k in front_keys:
        if k in f1p and (k in glb_pt or k in lm_idx):
            pt3 = glb_pt[k] if k in glb_pt else W[lm_idx[k]]
            px_b = proj_front(pt3)
            px_t = [float(f1p[k][0]), float(f1p[k][1])]
            err = float(math.hypot(px_b[0] - px_t[0], px_b[1] - px_t[1]))
            front_results[k] = {
                "table_px": [round(px_t[0], 1), round(px_t[1], 1)],
                "built_px": [round(px_b[0], 1), round(px_b[1], 1)],
                "err_px": round(err, 2),
                "pass_6px": err <= 6.0,
            }

    # Side camera (exact same CamProf as call241_bench.py)
    side_cam, proj_side = setup_side_cam_matching_bench(w=600, h=600)
    side_keys = [
        "crown", "back_of_skull", "forehead_fullest", "brow_center",
        "nose_root", "nose_tip", "nose_base", "mouth_line_center", "chin_center",
    ]
    side_results = {}
    for k in side_keys:
        if k in tgt_3d and (k in glb_pt or k in lm_idx):
            pt3 = glb_pt[k] if k in glb_pt else W[lm_idx[k]]
            px_b = proj_side(pt3)
            px_t = proj_side(tgt_3d[k])
            err = float(math.hypot(px_b[0] - px_t[0], px_b[1] - px_t[1]))
            side_results[k] = {
                "table_px": [round(px_t[0], 1), round(px_t[1], 1)],
                "built_px": [round(px_b[0], 1), round(px_b[1], 1)],
                "err_px": round(err, 2),
                "pass_6px": err <= 6.0,
            }

    # Summary stats
    f_errs = [v["err_px"] for v in front_results.values()]
    s_errs = [v["err_px"] for v in side_results.values()]
    metrics = {
        "front": front_results,
        "side": side_results,
        "summary": {
            "front_max_err_px": round(max(f_errs), 2) if f_errs else 0.0,
            "front_mean_err_px": round(float(np.mean(f_errs)), 2) if f_errs else 0.0,
            "front_all_le_6px": all(v["pass_6px"] for v in front_results.values()),
            "side_max_err_px": round(max(s_errs), 2) if s_errs else 0.0,
            "side_mean_err_px": round(float(np.mean(s_errs)), 2) if s_errs else 0.0,
            "side_all_le_6px": all(v["pass_6px"] for v in side_results.values()),
        },
    }
    out_json = os.path.join(out_dir, "layout_proof_metrics.json")
    with open(out_json, "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"WROTE {out_json}")
    print(json.dumps(metrics["summary"], indent=2))


if __name__ == "__main__":
    main()

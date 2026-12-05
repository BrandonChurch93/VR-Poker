#!/usr/bin/env python3
"""
find_head_landmarks.py — Find the 17 named facial surface landmarks (B898/B925)
on any head mesh (.glb/.gltf/.obj) by rendering flat-lit orthographic front and
side views, running MediaPipe FaceLandmarker on the front view, detecting ear
top/lobe on the side silhouettes/geometry, and raycasting every 2D point back
onto the 3D surface.

Supports reading/writing a small per-mesh JSON file as a hand-set fallback so
any GLB can run immediately even if auto-detection needs manual adjustment.

Landmark list (17 points covering all 15 groups named in B898 (1)):
  iris_L, iris_R,
  eye_inner_L, eye_outer_L, eye_inner_R, eye_outer_R,
  nose_tip, nose_wing_L, nose_wing_R,
  mouth_corner_L, mouth_corner_R, lip_mid,
  chin,
  ear_top_L, ear_lobe_L, ear_top_R, ear_lobe_R

Note on coordinate convention (game head space, meters):
  +X = subject's left (viewer's right in front view)
  -X = subject's right (viewer's left in front view)
  -Y = front (face looking toward -Y)
  +Z = up
"""
from __future__ import annotations

import json
import math
import os
import sys
import tempfile

import numpy as np

LANDMARK_NAMES = [
    "iris_L",
    "iris_R",
    "eye_inner_L",
    "eye_outer_L",
    "eye_inner_R",
    "eye_outer_R",
    "nose_tip",
    "nose_wing_L",
    "nose_wing_R",
    "mouth_corner_L",
    "mouth_corner_R",
    "lip_mid",
    "chin",
    "ear_top_L",
    "ear_lobe_L",
    "ear_top_R",
    "ear_lobe_R",
]

# InsightFace 2d106det 106-point facial landmark indices (verified on flat-lit ortho renders):
# Subject's RIGHT is on viewer's LEFT (u < 0.5 -> -X in game space):
#   eye_outer_R = 35, iris_R = 38, eye_inner_R = 39, nose_wing_R = 77, mouth_corner_R = 52
# Subject's LEFT is on viewer's RIGHT (u > 0.5 -> +X in game space):
#   eye_inner_L = 89, iris_L = 88, eye_outer_L = 93, nose_wing_L = 83, mouth_corner_L = 61
# Midline:
#   nose_tip = 86, lip_mid = avg(62, 60), chin = 0
LM106_INDICES = {
    "iris_R": [38],
    "iris_L": [88],
    "eye_outer_R": [35],
    "eye_inner_R": [39],
    "eye_inner_L": [89],
    "eye_outer_L": [93],
    "nose_tip": [86],
    "nose_wing_R": [77],
    "nose_wing_L": [83],
    "mouth_corner_R": [52],
    "mouth_corner_L": [61],
    "lip_mid": [62, 60],
    "chin": [0],
}


def detect_front_landmarks_2d(
    img_path: str,
    model_path: str = ".tools/2d106det.onnx",
    yunet_path: str = ".tools/yunet.onnx",
) -> dict[str, tuple[float, float]] | None:
    """Run YuNet face detector + InsightFace 2d106det ONNX on a front ortho render.
    Returns dict of name -> (u_norm, v_norm) in [0, 1] x [0, 1], or None.
    Falls back to calling system python3 if running inside Blender's bundled Python.
    """
    try:
        import cv2
        import onnxruntime as ort
    except ImportError:
        import subprocess
        script = (
            "import json, sys; "
            "sys.path.insert(0, 'pipeline/heads/sal'); "
            "from find_head_landmarks import detect_front_landmarks_2d; "
            "res = detect_front_landmarks_2d(sys.argv[1], sys.argv[2], sys.argv[3]); "
            "print(json.dumps(res))"
        )
        out = subprocess.check_output(
            ["python3", "-c", script, img_path, model_path, yunet_path],
            text=True,
        ).strip()
        data = json.loads(out)
        if data is None:
            return None
        return {k: (float(v[0]), float(v[1])) for k, v in data.items()}

    if not os.path.exists(model_path):
        raise FileNotFoundError(f"2d106det ONNX model not found: {model_path}")

    img = cv2.imread(img_path)
    if img is None:
        return None
    H, W = img.shape[:2]

    # Detect face box with YuNet if available, else center crop fallback
    cx, cy = W * 0.5, H * 0.5
    scale = 192.0 / (W * 0.72)
    if os.path.exists(yunet_path):
        det = cv2.FaceDetectorYN.create(yunet_path, "", (W, H), 0.25, 0.3, 5000)
        _, faces = det.detect(img)
        if faces is not None and len(faces) > 0:
            # Highest-confidence face
            best = faces[int(np.argmax(faces[:, -1]))]
            bx, by, bw, bh = best[:4]
            cx, cy = bx + bw * 0.5, by + bh * 0.5
            scale = 192.0 / (max(bw, bh) * 1.5)

    M = np.array(
        [[scale, 0.0, 96.0 - cx * scale], [0.0, scale, 96.0 - cy * scale]],
        dtype=np.float32,
    )
    crop = cv2.warpAffine(img, M, (192, 192), borderValue=0.0)
    blob = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB).transpose(2, 0, 1)[None].astype(np.float32)

    sess = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])
    in_name = sess.get_inputs()[0].name
    pred = sess.run(None, {in_name: blob})[0][0].reshape(106, 2)
    pred = (pred + 1.0) * 96.0
    IM = cv2.invertAffineTransform(M)
    pts = np.hstack([pred, np.ones((106, 1))]) @ IM.T  # (106, 2) in pixel coords

    pts_2d: dict[str, tuple[float, float]] = {}
    for name, idxs in LM106_INDICES.items():
        u = float(np.mean([pts[i, 0] for i in idxs])) / float(W)
        v = float(np.mean([pts[i, 1] for i in idxs])) / float(H)
        pts_2d[name] = (u, v)

    # Sanity check: iris_L should have larger u (+X) than iris_R (-X)
    if pts_2d["iris_L"][0] < pts_2d["iris_R"][0]:
        for base in ["iris", "eye_inner", "eye_outer", "nose_wing", "mouth_corner"]:
            pts_2d[f"{base}_L"], pts_2d[f"{base}_R"] = pts_2d[f"{base}_R"], pts_2d[f"{base}_L"]
    return pts_2d


def render_ortho_views_and_raycast(
    verts: np.ndarray,
    faces: list[tuple[int, ...]],
    out_dir: str,
    mesh_obj=None,
    model_path: str = ".tools/2d106det.onnx",
    img_size: int = 800,
) -> tuple[dict[str, list[float]], dict]:
    """Render flat-lit front + side orthographic views of the aligned head mesh
    in Blender, detect front landmarks with MediaPipe, find ear top/lobe on the
    lateral ear region, and raycast every point onto the 3D mesh surface.
    """
    import bpy
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    os.makedirs(out_dir, exist_ok=True)
    bvh = BVHTree.FromPolygons([Vector(v) for v in verts], faces)

    # Head center and ortho scale covering the head tightly with margin
    z_min, z_max = float(verts[:, 2].min()), float(verts[:, 2].max())
    z_mid = 0.5 * (z_min + z_max)
    x_span = float(verts[:, 0].max() - verts[:, 0].min())
    z_span = z_max - z_min
    ortho_scale = max(x_span, z_span) * 1.35
    ortho_scale = max(0.28, min(0.42, ortho_scale))

    # Build temporary clean scene for fast flat-lit clay render (or textured if mesh_obj has material)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 12
    scene.cycles.use_denoising = True
    scene.render.resolution_x = img_size
    scene.render.resolution_y = img_size
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    # Neutral bright studio world + soft directional key so untextured clay shows
    # crisp eye sockets, nose wings, and lip line for MediaPipe!
    world = bpy.data.worlds.new("LMWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.78, 0.78, 0.78, 1.0)
    bg.inputs["Strength"].default_value = 0.55
    out_w = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out_w.inputs["Surface"])

    # Soft front-top key + slight bottom fill so nostrils, lips, and lids cast clear soft shading
    lights = []
    for name, loc, energy, size in [
        ("LMKey", (0.18, -1.2, z_mid + 0.55), 18.0, 1.1),
        ("LMFill", (-0.22, -1.2, z_mid - 0.10), 8.0, 1.6),
    ]:
        ld = bpy.data.lights.new(name, type="AREA")
        ld.shape = "DISK"
        ld.size = size
        ld.energy = energy
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector((0.0, 0.0, z_mid)) - lo.location).to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)
        lights.append(lo)

    # Create temporary mesh object if not provided, with warm skin-tone clay material
    tmp_obj = None
    if mesh_obj is None:
        me = bpy.data.meshes.new("LM_TempMesh")
        me.from_pydata(verts.tolist(), [], faces)
        me.update()
        for p in me.polygons:
            p.use_smooth = True
        tmp_obj = bpy.data.objects.new("LM_TempMesh", me)
        scene.collection.objects.link(tmp_obj)
        mat = bpy.data.materials.new("LM_Clay")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (0.76, 0.55, 0.44, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.65
        tmp_obj.data.materials.append(mat)
    else:
        # If untextured, assign clay material temporarily so MediaPipe sees skin tone
        has_tex = any(
            m and m.use_nodes and any(n.type == "TEX_IMAGE" for n in m.node_tree.nodes)
            for m in mesh_obj.data.materials
        )
        if not has_tex:
            mat = bpy.data.materials.new("LM_Clay")
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs["Base Color"].default_value = (0.76, 0.55, 0.44, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.65
            mesh_obj.data.materials.clear()
            mesh_obj.data.materials.append(mat)

    cam_d = bpy.data.cameras.new("LM_OrthoCam")
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = ortho_scale
    cam_o = bpy.data.objects.new("LM_OrthoCam", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o

    # Render front view (camera at (0, -1.0, z_mid) looking +Y, up = +Z)
    # In this camera: image u in [0,1] maps to x = (u - 0.5) * ortho_scale
    #                 image v in [0,1] maps to z = z_mid + (0.5 - v) * ortho_scale
    cam_o.location = Vector((0.0, -1.0, z_mid))
    cam_o.rotation_euler = (Vector((0.0, 0.0, z_mid)) - cam_o.location).to_track_quat("-Z", "Y").to_euler()
    front_path = os.path.join(out_dir, "lm_front.png")
    scene.render.filepath = front_path
    bpy.ops.render.render(write_still=True)

    # Render left side (+X) and right side (-X) views for ear verification & debug
    cam_o.location = Vector((1.0, 0.0, z_mid))
    cam_o.rotation_euler = (Vector((0.0, 0.0, z_mid)) - cam_o.location).to_track_quat("-Z", "Y").to_euler()
    side_l_path = os.path.join(out_dir, "lm_side_L.png")
    scene.render.filepath = side_l_path
    bpy.ops.render.render(write_still=True)

    cam_o.location = Vector((-1.0, 0.0, z_mid))
    cam_o.rotation_euler = (Vector((0.0, 0.0, z_mid)) - cam_o.location).to_track_quat("-Z", "Y").to_euler()
    side_r_path = os.path.join(out_dir, "lm_side_R.png")
    scene.render.filepath = side_r_path
    bpy.ops.render.render(write_still=True)

    # Cleanup temp Blender objects
    bpy.data.objects.remove(cam_o, do_unlink=True)
    for lo in lights:
        bpy.data.objects.remove(lo, do_unlink=True)
    if tmp_obj is not None:
        bpy.data.objects.remove(tmp_obj, do_unlink=True)

    # Run MediaPipe on front_path
    pts_2d = detect_front_landmarks_2d(front_path, model_path=model_path)
    meta = {
        "ortho_scale": ortho_scale,
        "z_mid": z_mid,
        "front_img": front_path,
        "side_L_img": side_l_path,
        "side_R_img": side_r_path,
        "mediapipe_detected": pts_2d is not None,
    }
    if pts_2d is None:
        return {}, meta

    # Raycast each 2D front landmark onto the 3D surface
    pts_3d: dict[str, list[float]] = {}
    for name, (u, v) in pts_2d.items():
        wx = (u - 0.5) * ortho_scale
        wz = z_mid + (0.5 - v) * ortho_scale
        origin = Vector((wx, -1.0, wz))
        direction = Vector((0.0, 1.0, 0.0))
        loc, _nrm, _idx, _dist = bvh.ray_cast(origin, direction)
        if loc is None:
            # Fallback to nearest surface point to the ray at y=-0.08
            loc, _nrm, _idx, _dist = bvh.find_nearest(Vector((wx, -0.08, wz)))
        pts_3d[name] = [round(float(loc.x), 5), round(float(loc.y), 5), round(float(loc.z), 5)]

    # Refine nose_tip to the true forward-most surface point near MediaPipe nose_tip
    nt = np.array(pts_3d["nose_tip"])
    near_nt = np.where(
        (np.abs(verts[:, 0] - nt[0]) < 0.014)
        & (np.abs(verts[:, 2] - nt[2]) < 0.018)
        & (verts[:, 1] < -0.04)
    )[0]
    if len(near_nt) > 5:
        tip_i = near_nt[int(np.argmin(verts[near_nt, 1]))]
        pts_3d["nose_tip"] = [round(float(c), 5) for c in verts[tip_i]]

    # Guard nose_wing_L / nose_wing_R against slipping off the alar wing onto the back cheek wall:
    # if one wing raycasted > 4 mm behind the other in Y, pull it forward onto the wing surface
    # at the same X/Z (using the forward-most surface point within 4 mm) and symmetrize Y within 3 mm.
    wL = np.array(pts_3d["nose_wing_L"], dtype=np.float64)
    wR = np.array(pts_3d["nose_wing_R"], dtype=np.float64)
    for k, wp in [("nose_wing_L", wL), ("nose_wing_R", wR)]:
        near_w = np.where(
            (np.abs(verts[:, 0] - wp[0]) < 0.005)
            & (np.abs(verts[:, 2] - wp[2]) < 0.005)
            & (verts[:, 1] < 0.0)
        )[0]
        if len(near_w) > 0:
            wi = near_w[int(np.argmin(verts[near_w, 1]))]
            pts_3d[k][1] = round(float(verts[wi, 1]), 5)
    yL, yR = pts_3d["nose_wing_L"][1], pts_3d["nose_wing_R"][1]
    if abs(yL - yR) > 0.004:
        y_fwd = min(yL, yR)
        pts_3d["nose_wing_L"][1] = round(float(0.5 * (yL + y_fwd) if yL > yR else yL), 5)
        pts_3d["nose_wing_R"][1] = round(float(0.5 * (yR + y_fwd) if yR > yL else yR), 5)

    # Find ear_top_L/R and ear_lobe_L/R on the lateral ear protrusions of the 3D surface.
    # Restrict strictly to the ear Z window [mouth_z - 0.008, eye_z + 0.015] so bust shoulders
    # and upper hair/temple bulges are never picked up!
    y_front = float(pts_3d["nose_tip"][1])
    head_verts = verts[verts[:, 2] > float(pts_3d["chin"][2]) - 0.015]
    y_back = float(np.percentile(head_verts[:, 1], 99)) if len(head_verts) > 10 else float(np.percentile(verts[:, 1], 99))
    y_span = max(0.10, y_back - y_front)
    eye_z = 0.5 * (pts_3d["iris_L"][2] + pts_3d["iris_R"][2])
    mouth_z = pts_3d["lip_mid"][2]
    for side, sign in [("L", 1.0), ("R", -1.0)]:
        ear_band = np.where(
            (verts[:, 0] * sign > 0.055)
            & (verts[:, 1] > y_front + 0.36 * y_span)
            & (verts[:, 1] < y_front + 0.72 * y_span)
            & (verts[:, 2] > mouth_z - 0.006)
            & (verts[:, 2] < eye_z + 0.018)
        )[0]
        if len(ear_band) > 10:
            x_abs = verts[ear_band, 0] * sign
            x_max = float(x_abs.max())
            # Lateral ear pinna vertices protrude within 4.5 mm of the ear's lateral peak
            ear_pts = ear_band[x_abs >= x_max - 0.0045]
            if len(ear_pts) < 6:
                ear_pts = ear_band[x_abs >= float(np.percentile(x_abs, 92))]
            top_i = ear_pts[int(np.argmax(verts[ear_pts, 2]))]
            bot_i = ear_pts[int(np.argmin(verts[ear_pts, 2]))]
            pts_3d[f"ear_top_{side}"] = [round(float(c), 5) for c in verts[top_i]]
            pts_3d[f"ear_lobe_{side}"] = [round(float(c), 5) for c in verts[bot_i]]
        else:
            pts_3d[f"ear_top_{side}"] = [round(sign * 0.088, 5), round(y_front + 0.55 * y_span, 5), round(eye_z + 0.010, 5)]
            pts_3d[f"ear_lobe_{side}"] = [round(sign * 0.085, 5), round(y_front + 0.55 * y_span, 5), round(mouth_z + 0.005, 5)]

    # Draw debug overlay on front + side renders for visual inspection
    _draw_debug_overlays(pts_3d, ortho_scale, z_mid, front_path, side_l_path, side_r_path, out_dir)
    return pts_3d, meta


def _draw_debug_overlays(
    pts_3d: dict[str, list[float]],
    ortho_scale: float,
    z_mid: float,
    front_path: str,
    side_l_path: str,
    side_r_path: str,
    out_dir: str,
) -> None:
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        import subprocess
        payload = json.dumps({
            "pts_3d": pts_3d,
            "ortho_scale": ortho_scale,
            "z_mid": z_mid,
            "front_path": front_path,
            "side_l_path": side_l_path,
            "side_r_path": side_r_path,
            "out_dir": out_dir,
        })
        subprocess.run(
            [
                "python3", "-c",
                "import json, sys; sys.path.insert(0, 'pipeline/heads/sal'); "
                "from find_head_landmarks import _draw_debug_overlays; "
                "d = json.loads(sys.argv[1]); _draw_debug_overlays(**d)",
                payload,
            ],
            check=False,
        )
        return

    # Front overlay
    im = Image.open(front_path).convert("RGB")
    W, H = im.size
    dr = ImageDraw.Draw(im)
    front_keys = [k for k in LANDMARK_NAMES if not k.startswith("ear_")]
    for k in front_keys:
        if k not in pts_3d:
            continue
        x, y, z = pts_3d[k]
        px = int(round((x / ortho_scale + 0.5) * W))
        py = int(round((0.5 - (z - z_mid) / ortho_scale) * H))
        color = (255, 40, 40) if "eye" in k or "iris" in k else (40, 220, 40) if "nose" in k else (40, 140, 255)
        dr.ellipse((px - 5, py - 5, px + 5, py + 5), fill=color, outline=(0, 0, 0))
    im.save(os.path.join(out_dir, "lm_front_debug.png"))

    # Side L overlay (+X camera looking -X: u increases as y goes - -> +? Wait: camera at +X looking -X, right is +Y)
    for side, spath, sign in [("L", side_l_path, 1.0), ("R", side_r_path, -1.0)]:
        im = Image.open(spath).convert("RGB")
        W, H = im.size
        dr = ImageDraw.Draw(im)
        for k in [f"ear_top_{side}", f"ear_lobe_{side}", "nose_tip", "chin", "lip_mid"]:
            if k not in pts_3d:
                continue
            x, y, z = pts_3d[k]
            # For +X cam looking -X: screen right is +Y -> u = 0.5 + y/ortho_scale
            # For -X cam looking +X: screen right is -Y -> u = 0.5 - y/ortho_scale
            u = 0.5 + (y * sign) / ortho_scale
            v = 0.5 - (z - z_mid) / ortho_scale
            px, py = int(round(u * W)), int(round(v * H))
            color = (255, 220, 0) if "ear" in k else (40, 220, 40)
            dr.ellipse((px - 6, py - 6, px + 6, py + 6), fill=color, outline=(0, 0, 0))
        im.save(os.path.join(out_dir, f"lm_side_{side}_debug.png"))


def save_landmarks_json(path: str, pts_3d: dict[str, list[float]], meta: dict | None = None) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    payload = {"landmarks_m": {k: pts_3d[k] for k in LANDMARK_NAMES if k in pts_3d}}
    if meta:
        payload["meta"] = meta
    with open(path, "w") as f:
        json.dump(payload, f, indent=2)


def load_landmarks_json(path: str) -> dict[str, list[float]]:
    with open(path) as f:
        data = json.load(f)
    lms = data.get("landmarks_m", data)
    missing = [k for k in LANDMARK_NAMES if k not in lms]
    if missing:
        raise ValueError(f"Landmarks JSON {path} missing keys: {missing}")
    return {k: [float(c) for c in lms[k]] for k in LANDMARK_NAMES}


if __name__ == "__main__":
    # Standalone Blender test runner:
    # blender --background --factory-startup --python find_head_landmarks.py -- <mesh.glb> <out.json> <debug_dir>
    import bpy

    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    if len(argv) < 3:
        print("Usage: blender -b --factory-startup -P find_head_landmarks.py -- <mesh> <out.json> <debug_dir>")
        sys.exit(1)
    mesh_path, out_json, debug_dir = argv[0], argv[1], argv[2]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if mesh_path.lower().endswith(".obj"):
        bpy.ops.wm.obj_import(filepath=mesh_path)
    else:
        bpy.ops.import_scene.gltf(filepath=mesh_path)

    # Join mesh or pick head
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    head_obj = next((o for o in objs if o.name.lower() == "head"), None)
    if head_obj is None:
        head_obj = max(objs, key=lambda o: len(o.data.vertices))
    # Remove cigar if present so MediaPipe sees the full mouth cleanly
    for o in list(objs):
        if "cigar" in o.name.lower():
            bpy.data.objects.remove(o, do_unlink=True)
    # Hide nothing else (eyeballs help MediaPipe!)
    # Include eyeballs in the raycast surface when present so iris_L/R hit the eyeball front
    all_verts = []
    all_faces = []
    v_off = 0
    dg = bpy.context.evaluated_depsgraph_get()
    for o in [o for o in bpy.context.scene.objects if o.type == "MESH" and "cigar" not in o.name.lower()]:
        eo = o.evaluated_get(dg)
        me = eo.to_mesh()
        mw = o.matrix_world
        ov = np.array([(mw @ v.co) for v in me.vertices], dtype=np.float64)
        of = [tuple(vi + v_off for vi in p.vertices) for p in me.polygons]
        all_verts.append(ov)
        all_faces.extend(of)
        v_off += len(ov)
        eo.to_mesh_clear()
    verts = np.vstack(all_verts)
    faces = all_faces

    pts_3d, meta = render_ortho_views_and_raycast(verts, faces, debug_dir, mesh_obj=head_obj)
    print("Detected:", len(pts_3d), "landmarks; mediapipe_detected =", meta["mediapipe_detected"])
    for k in LANDMARK_NAMES:
        if k in pts_3d:
            print(f"  {k:16s}: {pts_3d[k]}")
    if pts_3d:
        save_landmarks_json(out_json, pts_3d, meta)

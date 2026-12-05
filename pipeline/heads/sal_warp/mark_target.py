"""Two-minute landmark marking tool for any unrigged target head mesh.

Workflow:
  1. Render orthographic front & right-side views with a pixel coordinate grid:
       .tools/blender/blender --background --factory-startup \
         --python pipeline/heads/sal_warp/mark_target.py -- \
         --mesh <target.glb|obj|ply> --out /tmp/mark_out \
         [--yaw 0 --pitch 0 --roll 0] --render

  2. Read pixel [u, v] places off front_grid.png and side_grid.png into a tiny JSON:
       {
         "front": {"eye_L": [u, v], "eye_R": [u, v], "nose_tip": [u, v], "chin": [u, v]},
         "side":  {"eye": [u, v], "ear": [u, v]}
       }
     (Optional overrides: "ear_L"/"ear_R" in front, "nose_tip"/"chin" in side,
      "eyeDepthBackMm": 12.0 to place eye centres behind the surface cornea.)

  3. Cast rays onto the mesh surface and write the target landmarks JSON:
       .tools/blender/blender --background --factory-startup \
         --python pipeline/heads/sal_warp/mark_target.py -- \
         --mesh <target.glb|obj|ply> --out /tmp/mark_out \
         --picks /tmp/mark_out/picks.json --out-landmarks /tmp/mark_out/landmarks.json
"""
import argparse
import json
import math
import os
import sys
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from target_surface import load_target_mesh  # noqa: E402


IMG_SIZE = 600


def _parse_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--mesh", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--yaw", type=float, default=0.0, help="Pre-rotation Z deg to face -Y")
    ap.add_argument("--pitch", type=float, default=0.0, help="Pre-rotation X deg")
    ap.add_argument("--roll", type=float, default=0.0, help="Pre-rotation Y deg")
    ap.add_argument("--render", action="store_true")
    ap.add_argument("--picks", default=None)
    ap.add_argument("--out-landmarks", default=None)
    return ap.parse_args(argv)


def _rot_matrix(yaw_deg, pitch_deg, roll_deg):
    e = Euler((math.radians(pitch_deg), math.radians(roll_deg), math.radians(yaw_deg)), "XYZ")
    return np.array(e.to_matrix(), dtype=np.float64)


def _ortho_cameras(V_rot):
    """Build orthographic front (-Y facing) and right-side (+X right profile) camera specs in mm."""
    lo = V_rot.min(axis=0)
    hi = V_rot.max(axis=0)
    center = 0.5 * (lo + hi)
    span = float(np.max(hi - lo))
    ortho_scale = span * 1.18
    dist = span * 2.5

    # Front camera sits at -Y looking +Y: image +u -> +X (viewer right = Sal's left), image +v -> -Z (down)
    front = {
        "origin": (center + np.array([0.0, -dist, 0.0])).tolist(),
        "right": [1.0, 0.0, 0.0],
        "up": [0.0, 0.0, 1.0],
        "forward": [0.0, 1.0, 0.0],
        "orthoScale": ortho_scale,
        "size": IMG_SIZE,
    }
    # Side camera sits at -X looking +X (Sal's right profile; nose points RIGHT in image, matching P1):
    # image +u -> -Y (forward = right in image), image +v -> -Z (down), right x up = [-1, 0, 0] = -forward
    side = {
        "origin": (center + np.array([-dist, 0.0, 0.0])).tolist(),
        "right": [0.0, -1.0, 0.0],
        "up": [0.0, 0.0, 1.0],
        "forward": [1.0, 0.0, 0.0],
        "orthoScale": ortho_scale,
        "size": IMG_SIZE,
    }
    return {"center": center.tolist(), "span": span, "front": front, "side": side}


def _ray_from_uv(cam_spec, u, v):
    s = float(cam_spec["orthoScale"])
    n = float(cam_spec["size"])
    nx = (float(u) + 0.5) / n - 0.5
    ny = 0.5 - (float(v) + 0.5) / n
    orig = np.array(cam_spec["origin"], dtype=np.float64)
    right = np.array(cam_spec["right"], dtype=np.float64)
    up = np.array(cam_spec["up"], dtype=np.float64)
    fwd = np.array(cam_spec["forward"], dtype=np.float64)
    ro = orig + right * (nx * s) + up * (ny * s)
    return ro, fwd


def _uv_from_point(cam_spec, pt):
    s = float(cam_spec["orthoScale"])
    n = float(cam_spec["size"])
    d = np.asarray(pt, dtype=np.float64) - np.array(cam_spec["origin"], dtype=np.float64)
    nx = float(np.dot(d, cam_spec["right"])) / s
    ny = float(np.dot(d, cam_spec["up"])) / s
    u = (nx + 0.5) * n - 0.5
    v = (0.5 - ny) * n - 0.5
    return [round(u, 1), round(v, 1)]


def _cast_ray(bvh, ro, rd):
    loc, _n, _idx, _dist = bvh.ray_cast(Vector(ro.tolist()), Vector(rd.tolist()))
    if loc is None:
        return None
    return np.array([loc.x, loc.y, loc.z], dtype=np.float64)


def _render_ortho_views(V_rot, tris, cams, out_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.cycles.use_denoising = False
    scene.render.resolution_x = IMG_SIZE
    scene.render.resolution_y = IMG_SIZE
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Standard"

    # Light grey world background
    w = bpy.data.worlds.new("W")
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.85, 0.85, 0.85, 1.0)
        bg.inputs[1].default_value = 0.7
    scene.world = w

    # Create neutral matte clay mesh (metres)
    me = bpy.data.meshes.new("target_preview")
    me.from_pydata((V_rot * 0.001).tolist(), [], tris.tolist())
    me.update()
    ob = bpy.data.objects.new("target_preview", me)
    scene.collection.objects.link(ob)
    mat = bpy.data.materials.new("clay_preview")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.76, 0.68, 0.62, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.65
    ob.data.materials.append(mat)

    # Key + fill sun lamps
    for nm, rot, eng in (("key", (0.8, 0.2, -0.6), 2.5), ("fill", (0.6, -0.3, 2.2), 1.0)):
        ld = bpy.data.lights.new(nm, type="SUN")
        ld.energy = eng
        lo = bpy.data.objects.new(nm, ld)
        lo.rotation_euler = rot
        scene.collection.objects.link(lo)

    cam_d = bpy.data.cameras.new("ortho")
    cam_d.type = "ORTHO"
    cam_o = bpy.data.objects.new("ortho", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o

    for name in ("front", "side"):
        cs = cams[name]
        cam_d.ortho_scale = cs["orthoScale"] * 0.001
        cam_o.location = tuple(x * 0.001 for x in cs["origin"])
        right = Vector(cs["right"])
        up = Vector(cs["up"])
        back = -Vector(cs["forward"])
        rot_m = Matrix((
            (right.x, up.x, back.x, 0.0),
            (right.y, up.y, back.y, 0.0),
            (right.z, up.z, back.z, 0.0),
            (0.0, 0.0, 0.0, 1.0),
        ))
        cam_o.rotation_euler = rot_m.to_euler()
        out_png = os.path.join(out_dir, f"{name}.png")
        scene.render.filepath = out_png
        bpy.ops.render.render(write_still=True)

    # Draw pixel coordinate grid on copies using Blender's built-in image buffer + numpy (no PIL needed)
    for name in ("front", "side"):
        src = bpy.data.images.load(os.path.join(out_dir, f"{name}.png"))
        w, h = src.size[0], src.size[1]
        px = np.array(src.pixels[:], dtype=np.float32).reshape(h, w, 4)
        # Blender image row 0 is bottom; flip to top-down (v=0 top) for grid drawing
        arr = px[::-1].copy()
        for p in range(0, IMG_SIZE, 20):
            if p % 100 == 0:
                col = np.array([0.28, 0.48, 0.78, 1.0], dtype=np.float32)
                alpha = 0.65
            else:
                col = np.array([0.55, 0.62, 0.70, 1.0], dtype=np.float32)
                alpha = 0.28
            arr[:, p] = arr[:, p] * (1.0 - alpha) + col * alpha
            arr[p, :] = arr[p, :] * (1.0 - alpha) + col * alpha
        # Draw 5x7 tick marks at every 100px along top and left edges
        for p in range(100, IMG_SIZE, 100):
            arr[0:12, max(0, p - 1):min(w, p + 2)] = [0.15, 0.25, 0.55, 1.0]
            arr[max(0, p - 1):min(h, p + 2), 0:12] = [0.15, 0.25, 0.55, 1.0]
        dst = bpy.data.images.new(f"{name}_grid", width=w, height=h, alpha=False)
        dst.pixels[:] = arr[::-1].ravel().tolist()
        dst.filepath_raw = os.path.join(out_dir, f"{name}_grid.png")
        dst.file_format = "PNG"
        dst.save()
        bpy.data.images.remove(src)
        bpy.data.images.remove(dst)


def _resolve_picks(V_rot, tris, cams, picks, R_pre):
    bvh = BVHTree.FromPolygons([tuple(v) for v in V_rot], [tuple(int(i) for i in f) for f in tris])
    front_c = cams["front"]
    side_c = cams["side"]
    fp = picks.get("front", {})
    sp = picks.get("side", {})
    eye_back_mm = float(picks.get("eyeDepthBackMm", 12.0))

    pts_rot = {}

    # 1. nose_tip and chin: cast from front view (or side if omitted)
    for key in ("nose_tip", "chin"):
        hit = None
        if key in fp:
            ro, rd = _ray_from_uv(front_c, fp[key][0], fp[key][1])
            hit = _cast_ray(bvh, ro, rd)
        if hit is None and key in sp:
            ro, rd = _ray_from_uv(side_c, sp[key][0], sp[key][1])
            hit = _cast_ray(bvh, ro, rd)
        if hit is None:
            raise RuntimeError(f"Ray missed mesh for {key}")
        pts_rot[key] = hit

    # 2. eye_L and eye_R: X & Z from front picks, Y depth from side eye pick (+ eye_back_mm inward)
    #    or from front surface hit + eye_back_mm if side eye pick omitted.
    y_eye_ref = None
    if "eye" in sp:
        ro_s, rd_s = _ray_from_uv(side_c, sp["eye"][0], sp["eye"][1])
        # Orthographic side camera gives Y directly from u even if brow/lid overhangs!
        y_eye_ref = float(ro_s[1]) + eye_back_mm
    for key in ("eye_L", "eye_R"):
        if key not in fp:
            raise RuntimeError(f"Missing front pick for {key}")
        ro, rd = _ray_from_uv(front_c, fp[key][0], fp[key][1])
        hit = _cast_ray(bvh, ro, rd)
        if hit is None:
            raise RuntimeError(f"Front ray missed mesh for {key}")
        if y_eye_ref is not None:
            hit = np.array([ro[0], y_eye_ref, ro[2]], dtype=np.float64)
        else:
            hit = np.array([hit[0], hit[1] + eye_back_mm, hit[2]], dtype=np.float64)
        pts_rot[key] = hit

    # 3. ear_R and ear_L: cast from -X side camera for ear_R, and mirrored +X ray for ear_L
    if "ear" in sp:
        ro_r, rd_r = _ray_from_uv(side_c, sp["ear"][0], sp["ear"][1])
        hit_r = _cast_ray(bvh, ro_r, rd_r)
        if hit_r is None:
            raise RuntimeError("Side ray missed mesh for ear")
        # Mirror ray from +X looking -X at same (Y, Z) for ear_L
        ro_l = np.array([2.0 * cams["center"][0] - ro_r[0], ro_r[1], ro_r[2]], dtype=np.float64)
        rd_l = -rd_r
        hit_l = _cast_ray(bvh, ro_l, rd_l)
        if hit_l is None:
            hit_l = np.array([2.0 * cams["center"][0] - hit_r[0], hit_r[1], hit_r[2]], dtype=np.float64)
        pts_rot["ear_R"] = hit_r
        pts_rot["ear_L"] = hit_l
    else:
        for key in ("ear_L", "ear_R"):
            ro, rd = _ray_from_uv(front_c, fp[key][0], fp[key][1])
            hit = _cast_ray(bvh, ro, rd)
            if hit is None:
                raise RuntimeError(f"Front ray missed mesh for {key}")
            pts_rot[key] = hit

    # Transform back from pre-rotated frame to native target mesh coordinates (mm)
    R_inv = R_pre.T
    pts_native = {k: (v @ R_inv.T).round(3).tolist() for k, v in pts_rot.items()}
    return pts_rot, pts_native


def _draw_verification(out_dir, cams, pts_rot):
    colors = {
        "eye_L": np.array([0.16, 0.86, 0.24, 1.0], dtype=np.float32),
        "eye_R": np.array([0.16, 0.86, 0.24, 1.0], dtype=np.float32),
        "nose_tip": np.array([0.94, 0.24, 0.16, 1.0], dtype=np.float32),
        "ear_L": np.array([0.20, 0.47, 1.00, 1.0], dtype=np.float32),
        "ear_R": np.array([0.20, 0.47, 1.00, 1.0], dtype=np.float32),
        "chin": np.array([0.94, 0.75, 0.08, 1.0], dtype=np.float32),
    }
    for name in ("front", "side"):
        p = os.path.join(out_dir, f"{name}.png")
        if not os.path.exists(p):
            continue
        src = bpy.data.images.load(p)
        w, h = src.size[0], src.size[1]
        arr = np.array(src.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1].copy()
        yy, xx = np.mgrid[0:h, 0:w]
        for k, pt in pts_rot.items():
            u, v = _uv_from_point(cams[name], pt)
            c = colors.get(k, np.array([1.0, 0.0, 1.0, 1.0], dtype=np.float32))
            d2 = (xx - u) ** 2 + (yy - v) ** 2
            arr[d2 <= 42] = [0.05, 0.05, 0.05, 1.0]
            arr[d2 <= 25] = c
        dst = bpy.data.images.new(f"{name}_marked", width=w, height=h, alpha=False)
        dst.pixels[:] = arr[::-1].ravel().tolist()
        dst.filepath_raw = os.path.join(out_dir, f"{name}_marked.png")
        dst.file_format = "PNG"
        dst.save()
        bpy.data.images.remove(src)
        bpy.data.images.remove(dst)


def main():
    args = _parse_args()
    os.makedirs(args.out, exist_ok=True)
    V_raw, tris, _eye_hint = load_target_mesh(args.mesh, smooth_iters=0)
    R_pre = _rot_matrix(args.yaw, args.pitch, args.roll)
    V_rot = V_raw @ R_pre.T

    meta_path = os.path.join(args.out, "camera_meta.json")
    if args.render or not os.path.exists(meta_path):
        cams = _ortho_cameras(V_rot)
        meta = {
            "mesh": os.path.abspath(args.mesh),
            "yaw": args.yaw,
            "pitch": args.pitch,
            "roll": args.roll,
            "cams": cams,
        }
        with open(meta_path, "w") as f:
            json.dump(meta, f, indent=2)
    else:
        meta = json.load(open(meta_path))
        cams = meta["cams"]

    if args.render:
        _render_ortho_views(V_rot, tris, cams, args.out)
        print("MARK_RENDER_DONE", os.path.join(args.out, "front_grid.png"), os.path.join(args.out, "side_grid.png"))

    if args.picks:
        picks = json.load(open(args.picks))
        pts_rot, pts_native = _resolve_picks(V_rot, tris, cams, picks, R_pre)
        out_lm = args.out_landmarks or os.path.join(args.out, "landmarks.json")
        payload = {
            "mesh": os.path.abspath(args.mesh),
            "unitToMm": 1.0,
            "landmarks": pts_native,
            "picks": picks,
        }
        with open(out_lm, "w") as f:
            json.dump(payload, f, indent=2)
        _draw_verification(args.out, cams, pts_rot)
        print("MARK_LANDMARKS_WRITTEN", out_lm, json.dumps(pts_native))


if __name__ == "__main__":
    main()

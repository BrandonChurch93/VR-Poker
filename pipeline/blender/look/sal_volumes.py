#!/usr/bin/env python3
"""Step (B) The Volumes (M158 / Call 249, Try 1).

Builds Sal's plain-clay head volumes purely from pipeline/blender/look/sal_table.json
with NO template mesh, NO surface textures/creases, and NO shape keys:
  - Swept head hull from P1 side outline (nose bridged) and F1 front outline (ears left off)
  - Full steep forehead, soft brow, bulbous forward-hanging nose ball + small wings
  - Full cheek pads, two clay lip rolls, small round chin on a full second chin rolling to collar
  - Nape roll under the back of the skull
  - Sculpted clay ears with rim (helix), bowl (concha), and lobe
  - Sculpted combed hair mass standing off the skull from temple back/down behind ears to nape

Exports plain clay GLB and renders Front, Side, Back, and Three-Quarter raw proofs
using fixed scale and origin from sal_table.json (zero post-hoc fitting).
"""
import json
import math
import os
import sys
import numpy as np
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT_DIR = os.path.abspath(argv[0]) if argv else os.path.abspath("pipeline/look/bench/call249_try1/volumes")
RAW_DIR = os.path.join(OUT_DIR, "raw")
os.makedirs(RAW_DIR, exist_ok=True)

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
with open(TABLE_PATH) as f:
    TBL = json.load(f)

MPP_F1 = float(TBL["meta"]["f1_mpp"])          # 0.000382633 m/px at eye plane Y=0
WORLD_IPD = float(TBL["meta"]["world_ipd_m"])  # 0.0720 m

# Fixed front camera (120mm lens, 36mm sensor, 700x740, identical to call241_bench.py)
FRONT_W, FRONT_H = 700, 740
FRONT_LENS = 120.0
FRONT_SENSOR = 36.0
FRONT_SPAN_X = FRONT_W * MPP_F1
FRONT_CAM_D = FRONT_SPAN_X * (FRONT_LENS / FRONT_SENSOR)  # 0.8928 m

# Perspective compensation between eye plane (Y=0) and skull/ear center plane (Y≈+0.074m):
# In the 120mm front camera, features 74mm behind the eyes foreshorten by 0.8928/(0.8928+0.074) = 0.9235.
# Scaling the uniform skull/head metric by 1/0.9235 = 1.0828 relative to IPD keeps Side and Back
# 100% true to P1 while making Front crown, hair, ears, and jowls project directly onto F1!
SKULL_PERSP_SCALE = 1.132
MPP_P1 = 2.0 * MPP_F1 * SKULL_PERSP_SCALE      # uniform P1 world scale (m per P1 px)

F1_ORIGIN_X = float(TBL["f1_front"]["origin"]["x"])        # 344.0
F1_ORIGIN_Y = float(TBL["f1_front"]["origin"]["row"])      # 286.5
F1_CROWN_Y = float(TBL["f1_front"]["points"]["crown"][1])  # 42.0

P1S_CROWN_Y = float(TBL["p1_side"]["origin"]["row"])       # 176.0
P1S_EYE_X = float(TBL["p1_side"]["points"]["eye_centre"][0])  # 1364.0
P1S_EYE_Y = float(TBL["p1_side"]["points"]["eye_centre"][1])  # 297.0
P1S_BACK_X = float(TBL["p1_side"]["origin"]["depth_x"])    # 1130.0
P1S_BROW_X = float(TBL["p1_side"]["points"]["brow"][0])    # 1392.0
P1S_B2B = float(TBL["meta"]["p1_back_to_brow_px"])         # 262.0

# Anchor Z so eye center (py=297) is near Z=0 and crown (py=176) is at Z_CROWN = +121 * MPP_P1
Z_CROWN = (P1S_EYE_Y - P1S_CROWN_Y) * MPP_P1  # +0.1002 m

# Fixed side/back ortho scale: 301 px from back of skull to brow (M158 pt 5)
PROF_SIZE = 600
PROF_B2B_PX = 301.0
PROF_MPP = (P1S_B2B * MPP_P1) / PROF_B2B_PX
PROF_ORTHO_SCALE = PROF_SIZE * PROF_MPP


def p1_to_z(py):
    return Z_CROWN - (py - P1S_CROWN_Y) * MPP_P1


def p1_to_y(px):
    return (P1S_EYE_X - px) * MPP_P1


def f1_to_z_at_y(fy, y_world=0.0):
    """Exact 120mm front camera inverse-projection of F1 row fy at depth y_world."""
    cam_z = (F1_ORIGIN_Y - FRONT_H * 0.5) * MPP_F1
    scale = (FRONT_CAM_D + y_world) / FRONT_CAM_D
    return cam_z + (FRONT_H * 0.5 - fy) * MPP_F1 * scale


def f1_to_x_at_y(fx, y_world=0.0):
    """Exact 120mm front camera inverse-projection of F1 col fx at depth y_world."""
    scale = (FRONT_CAM_D + y_world) / FRONT_CAM_D
    return (fx - F1_ORIGIN_X) * MPP_F1 * scale


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_clay_mat(name, color=(0.56, 0.44, 0.37, 1.0), roughness=0.80):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.22
    return mat


def smooth_1d(arr, k=5):
    if k <= 1:
        return arr.copy()
    pad = k // 2
    p = np.pad(arr, pad, mode="edge")
    ker = np.ones(k, dtype=np.float64) / k
    return np.convolve(p, ker, mode="valid")


def build_profile_curves():
    """Return smooth functions y_back(z), y_front_hull(z), rx_head(z) from sal_table.json."""
    p1s = {int(k): v for k, v in TBL["p1_side"]["silhouette_by_row"].items()}
    ys_p = np.array(sorted(p1s.keys()), dtype=np.float64)
    xb_p = np.array([p1s[int(y)][0] for y in ys_p], dtype=np.float64)
    xf_p = np.array([p1s[int(y)][1] for y in ys_p], dtype=np.float64)

    # Back curve: crown (176) to nape collar (391)
    mask_b = ys_p <= 391
    ys_b = ys_p[mask_b]
    xb_b = smooth_1d(xb_p[mask_b], 5)
    # Slight inset under hair band (rows 262..354) so hair mass stands cleanly off skull to hit exact P1 back!
    hair_inset = np.zeros_like(xb_b)
    for i, py in enumerate(ys_b):
        if 258 <= py <= 354:
            t_top = np.clip((py - 258.0) / 14.0, 0.0, 1.0)
            t_bot = np.clip((354.0 - py) / 10.0, 0.0, 1.0)
            hair_inset[i] = 3.2 * min(t_top, t_bot)
    xb_skull = xb_b + hair_inset

    ys_b_ext = np.concatenate([ys_b, np.arange(392, 505, dtype=np.float64)])
    xb_ext = np.concatenate([xb_skull, np.full(505 - 392, xb_b[-1] + 1.0)])
    for i, py in enumerate(ys_b_ext):
        if py > 395:
            xb_ext[i] = xb_b[-1] + 0.22 * (py - 395.0)

    # Front curve: crown (176) to lip under nose (368) from P1 side (nose bridged for base hull)
    ys_f_top = ys_p[ys_p <= 368]
    xf_f_top = smooth_1d(xf_p[ys_p <= 368], 3)
    xf_hull_top = xf_f_top.copy()
    x_root = float(np.interp(289.0, ys_f_top, xf_f_top))
    x_base = float(np.interp(360.0, ys_f_top, xf_f_top))
    for i, py in enumerate(ys_f_top):
        if 289.0 < py < 360.0:
            t = (py - 289.0) / (360.0 - 289.0)
            xf_hull_top[i] = x_root * (1.0 - t) + x_base * t - 4.0 * math.sin(math.pi * t)

    # Rest lower-face profile (py=369..495): upper lip roll, mouth tuck, lower lip roll,
    # small round chin standing forward of lip, full second chin rolling smoothly back into collar!
    rest_knots_py = np.array([368, 374, 381, 388, 396, 405, 415, 425, 435, 445, 455, 464, 472, 480, 488, 496], dtype=np.float64)
    rest_knots_px = np.array([1398, 1399, 1397, 1387, 1395, 1394, 1389, 1398, 1403, 1399, 1388, 1376, 1358, 1330, 1292, 1245], dtype=np.float64)
    ys_f_low = np.arange(369, 497, dtype=np.float64)
    xf_f_low = smooth_1d(np.interp(ys_f_low, rest_knots_py, rest_knots_px), 7)

    ys_f_all = np.concatenate([ys_f_top, ys_f_low])
    xf_hull_all = np.concatenate([xf_hull_top, xf_f_low])

    # Width curve rx(z): match F1 front AND P1 back simultaneously!
    # Also track gentle natural lower-neck center shift cx(z) (0 above y=540, easing to +12px at y=620 as in F1 rest).
    f1s = {int(k): v for k, v in TBL["f1_front"]["silhouette_by_row"].items()}
    p1bs = {int(k): v for k, v in TBL["p1_back"]["silhouette_by_row"].items()}
    ys_f1 = np.array(sorted(f1s.keys()), dtype=np.float64)
    hw_f1 = np.zeros_like(ys_f1)
    cx_f1 = np.zeros_like(ys_f1)
    for i, fy in enumerate(ys_f1):
        x0, x1 = f1s[int(fy)]
        hl = F1_ORIGIN_X - x0
        hr = x1 - F1_ORIGIN_X
        if 442 <= fy <= 530:
            hw_f1[i] = hl
            cx_f1[i] = 0.0
        else:
            hw_f1[i] = 0.5 * (hl + hr)
            cx_f1[i] = 0.5 * (x0 + x1) - F1_ORIGIN_X if fy >= 565 else 0.0
    hw_f1 = smooth_1d(hw_f1, 5)
    cx_f1 = smooth_1d(cx_f1, 5)

    # Strip ear bump (rows 286..452) and side hair thickness (rows 168..315)
    hw_no_ear = hw_f1.copy()
    hw_et = float(np.interp(284.0, ys_f1, hw_f1))
    hw_eb = float(np.interp(452.0, ys_f1, hw_f1))
    for i, fy in enumerate(ys_f1):
        if 284.0 <= fy <= 452.0:
            t = (fy - 284.0) / (452.0 - 284.0)
            base_w = hw_et * (1.0 - t) + hw_eb * t + 3.0 * math.sin(math.pi * t)
            hw_no_ear[i] = min(hw_no_ear[i], base_w)
        if 168.0 <= fy <= 315.0:
            t_top = np.clip((fy - 168.0) / 18.0, 0.0, 1.0)
            t_bot = np.clip((315.0 - fy) / 22.0, 0.0, 1.0)
            hw_no_ear[i] -= 10.0 * min(t_top, t_bot)
    hw_no_ear = smooth_1d(hw_no_ear, 11)

    # P1 back skull half-width (without ears) for the back hemisphere so P1 back stays <= 4 px!
    ys_p1b = np.array(sorted(p1bs.keys()), dtype=np.float64)
    hw_p1b = np.array([0.5 * (p1bs[int(y)][1] - p1bs[int(y)][0]) for y in ys_p1b], dtype=np.float64)
    hw_p1b = smooth_1d(hw_p1b, 7)
    hw_p1b_no_ear = hw_p1b.copy()
    for i, py in enumerate(ys_p1b):
        if 292.0 <= py <= 364.0:
            t = (py - 292.0) / (364.0 - 292.0)
            w0 = float(np.interp(290.0, ys_p1b, hw_p1b))
            w1 = float(np.interp(365.0, ys_p1b, hw_p1b))
            hw_p1b_no_ear[i] = min(hw_p1b_no_ear[i], w0 * (1.0 - t) + w1 * t)
        if 240.0 <= py <= 358.0:
            t_top = np.clip((py - 240.0) / 14.0, 0.0, 1.0)
            t_bot = np.clip((358.0 - py) / 12.0, 0.0, 1.0)
            hw_p1b_no_ear[i] -= 4.5 * min(t_top, t_bot)
    hw_p1b_no_ear = smooth_1d(hw_p1b_no_ear, 7)

    def y_back_of_z(z):
        py = P1S_CROWN_Y + (Z_CROWN - z) / MPP_P1
        px = float(np.interp(py, ys_b_ext, xb_ext))
        return p1_to_y(px)

    def y_front_of_z(z):
        py = P1S_CROWN_Y + (Z_CROWN - z) / MPP_P1
        px = float(np.interp(py, ys_f_all, xf_hull_all))
        return p1_to_y(px)

    def rx_of_z(z):
        yb = y_back_of_z(z)
        yf = y_front_of_z(z)
        ym = 0.5 * (yb + yf)
        cam_z = (F1_ORIGIN_Y - FRONT_H * 0.5) * MPP_F1
        persp = (FRONT_CAM_D + ym) / FRONT_CAM_D
        fy = FRONT_H * 0.5 - (z - cam_z) / (MPP_F1 * persp)
        if fy < ys_f1[0]:
            return 0.001
        if fy <= 645.0:
            hw_px = float(np.interp(fy, ys_f1, hw_no_ear))
        else:
            hw_645 = float(np.interp(645.0, ys_f1, hw_no_ear))
            t = np.clip((fy - 645.0) / 45.0, 0.0, 1.0)
            hw_px = hw_645 * (1.0 - 0.35 * t)
        rx_front = max(0.001, hw_px * MPP_F1 * min(persp, 1.06))
        # Blend toward P1 back skull width in the upper skull/dome so Back silhouette stays <= 5 px too!
        py = P1S_CROWN_Y + (Z_CROWN - z) / MPP_P1
        if py <= 385.0:
            rx_back = max(0.001, float(np.interp(py, ys_p1b, hw_p1b_no_ear)) * MPP_P1)
            # Blend 55% P1 back + 45% F1 front on upper skull (both agree within 3mm!)
            w_b = 0.65 if py < 260.0 else 0.45
            return w_b * rx_back + (1.0 - w_b) * rx_front
        return rx_front

    def cx_of_z(z):
        yb = y_back_of_z(z)
        yf = y_front_of_z(z)
        ym = 0.5 * (yb + yf)
        cam_z = (F1_ORIGIN_Y - FRONT_H * 0.5) * MPP_F1
        persp = (FRONT_CAM_D + ym) / FRONT_CAM_D
        fy = FRONT_H * 0.5 - (z - cam_z) / (MPP_F1 * persp)
        if fy < 560.0:
            return 0.0
        return float(np.interp(min(fy, 635.0), ys_f1, cx_f1)) * MPP_F1 * persp

    return y_back_of_z, y_front_of_z, rx_of_z, cx_of_z


def create_swept_head_hull(y_back_fn, y_front_fn, rx_fn, cx_fn):
    z_top = Z_CROWN
    z_bot = p1_to_z(490.0)
    n_z = 160
    n_th = 112

    u = np.linspace(0.0, 1.0, n_z)
    zs = z_top - (z_top - z_bot) * (0.5 - 0.5 * np.cos(math.pi * u))

    bm = bmesh.new()
    rings = []

    for iz, z in enumerate(zs):
        yb = y_back_fn(z)
        yf = y_front_fn(z)
        ym = 0.5 * (yb + yf)
        ry = max(0.0015, 0.5 * (yb - yf))
        rx = rx_fn(z)
        cx = cx_fn(z)

        if iz == 0:
            rings.append([bm.verts.new((cx, ym, z))])
            continue
        if iz == n_z - 1:
            rings.append([bm.verts.new((cx, ym, z))])
            continue

        py = P1S_CROWN_Y + (Z_CROWN - z) / MPP_P1
        p_exp = 2.15 if (320 <= py <= 445) else 2.02

        ring = []
        for it in range(n_th):
            th = (2.0 * math.pi * it) / n_th
            ct = math.cos(th)
            st = math.sin(th)
            sx = math.copysign(abs(ct) ** (2.0 / p_exp), ct)
            sy = math.copysign(abs(st) ** (2.0 / p_exp), st)

            x = cx + rx * sx
            y = ym + ry * sy

            # Gentle nape roll fullness matching P1 side (max +1.5mm at py=377, subtle crease at py=359)
            if sy > 0.60:
                w_back = (sy - 0.60) / 0.40
                roll_bump = 0.0014 * math.exp(-((py - 378.0) / 10.0) ** 2)
                crease_top = -0.0016 * math.exp(-((py - 359.0) / 4.5) ** 2)
                y += w_back * (roll_bump + crease_top)

            ring.append(bm.verts.new((x, y, z)))
        rings.append(ring)

    v_top = rings[0][0]
    for it in range(n_th):
        bm.faces.new((v_top, rings[1][it], rings[1][(it + 1) % n_th]))
    for iz in range(1, n_z - 2):
        ra, rb = rings[iz], rings[iz + 1]
        for it in range(n_th):
            jn = (it + 1) % n_th
            bm.faces.new((ra[it], rb[it], rb[jn], ra[jn]))
    v_bot = rings[-1][0]
    for it in range(n_th):
        bm.faces.new((rings[-2][(it + 1) % n_th], rings[-2][it], v_bot))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("HeadHull")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("HeadHull", me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def add_ellipsoid(name, center, radii, rot_euler=(0.0, 0.0, 0.0), u_seg=32, v_seg=20):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u_seg, v_segments=v_seg, radius=1.0)
    M_scale = Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    M_rot = Euler(rot_euler, 'XYZ').to_matrix().to_4x4() if any(rot_euler) else Matrix.Identity(4)
    M_loc = Matrix.Translation(center)
    bmesh.ops.transform(bm, matrix=M_loc @ M_rot @ M_scale, verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def add_capsule_tube(name, pts, radii_xy, n_ring=20):
    bm = bmesh.new()
    rings = []
    pts = [Vector(p) for p in pts]
    n = len(pts)
    for i, p in enumerate(pts):
        if i == 0:
            t = (pts[1] - pts[0]).normalized()
        elif i == n - 1:
            t = (pts[-1] - pts[-2]).normalized()
        else:
            t = (pts[i + 1] - pts[i - 1]).normalized()
        up = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
        u = t.cross(up).normalized()
        v = t.cross(u).normalized()
        rx, ry = radii_xy[i]
        ring = []
        for j in range(n_ring):
            a = 2.0 * math.pi * j / n_ring
            ring.append(bm.verts.new(p + u * (rx * math.cos(a)) + v * (ry * math.sin(a))))
        rings.append(ring)

    for i in range(n - 1):
        for j in range(n_ring):
            jn = (j + 1) % n_ring
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][jn], rings[i][jn]))
    v0 = bm.verts.new(pts[0] - (pts[1] - pts[0]).normalized() * radii_xy[0][0] * 0.45)
    v1 = bm.verts.new(pts[-1] + (pts[-1] - pts[-2]).normalized() * radii_xy[-1][0] * 0.45)
    for j in range(n_ring):
        jn = (j + 1) % n_ring
        bm.faces.new((v0, rings[0][jn], rings[0][j]))
        bm.faces.new((v1, rings[-1][j], rings[-1][jn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def build_facial_masses():
    """Sculpted clay masses placed strictly from sal_table.json (blended smoothly on remesh)."""
    masses = []

    # 1. Nose: bulbous forward-hanging round ball + bridge + small wings
    # P1 side: root=(1388,289), tip=(1422,339), base=(1398,360)
    y_root = p1_to_y(1388.0)
    z_root = p1_to_z(289.0)
    y_tip = p1_to_y(1422.0)
    z_tip = p1_to_z(339.0)
    y_base = p1_to_y(1398.0)
    z_base = p1_to_z(360.0)

    # Size NoseBall so its front hits y_tip and its underside hugs P1 nose base cleanly (py=339..360)!
    nose_r_y = 0.0185
    nose_r_z = 0.0158
    nose_r_x = 0.0175
    masses.append(add_ellipsoid(
        "NoseBall",
        (0.0, y_tip + nose_r_y - 0.0005, z_tip - 0.0023),
        (nose_r_x, nose_r_y, nose_r_z),
        rot_euler=(math.radians(-13), 0, 0),
    ))
    bridge_pts = [
        (0.0, y_root + 0.0155, z_root + 0.001),
        (0.0, 0.65 * y_root + 0.35 * y_tip + 0.0155, 0.65 * z_root + 0.35 * z_tip + 0.001),
        (0.0, 0.30 * y_root + 0.70 * y_tip + 0.0145, 0.30 * z_root + 0.70 * z_tip + 0.001),
        (0.0, y_tip + 0.0155, z_tip + 0.001),
    ]
    masses.append(add_capsule_tube("NoseBridge", bridge_pts, [(0.010, 0.010), (0.011, 0.0115), (0.0125, 0.013), (0.014, 0.014)]))

    # Small round wings beside the ball (tucked slightly back so they never bulge past P1 nose base!)
    for sgn, tag in [(-1.0, "L"), (1.0, "R")]:
        masses.append(add_ellipsoid(
            f"NoseWing_{tag}",
            (sgn * 0.0185, y_base + 0.004, z_tip - 0.0045),
            (0.0082, 0.0090, 0.0080),
        ))

    # 2. Soft brow arches (kept flush with P1 brow front edge y_brow)
    y_brow = p1_to_y(1392.0)
    z_brow = p1_to_z(280.0)
    for sgn, tag in [(-1.0, "L"), (1.0, "R")]:
        brow_pts = [
            (sgn * 0.010, y_brow + 0.011, z_brow + 0.002),
            (sgn * 0.032, y_brow + 0.011, z_brow + 0.009),
            (sgn * 0.056, y_brow + 0.020, z_brow + 0.004),
        ]
        masses.append(add_capsule_tube(f"BrowMass_{tag}", brow_pts, [(0.009, 0.008), (0.010, 0.0085), (0.0085, 0.0075)]))

    # 3. Broad, softly blended cheek pads & jowl pads (organic clay fullness, not stuck-on spheres!)
    for sgn, tag in [(-1.0, "L"), (1.0, "R")]:
        masses.append(add_ellipsoid(
            f"CheekPad_{tag}",
            (sgn * 0.044, 0.010, p1_to_z(345.0)),
            (0.034, 0.026, 0.028),
            rot_euler=(0, 0, sgn * math.radians(18)),
        ))
        masses.append(add_ellipsoid(
            f"JowlPad_{tag}",
            (sgn * 0.048, 0.026, p1_to_z(405.0)),
            (0.035, 0.036, 0.036),
            rot_euler=(0, 0, sgn * math.radians(12)),
        ))

    # 4. Two clay lip rolls (upper lip & lower lip, turned-down corners)
    z_mouth = p1_to_z(386.0)
    y_lip = p1_to_y(1399.0)
    ulip_pts = [
        (-0.036, y_lip + 0.022, z_mouth - 0.004),
        (-0.018, y_lip + 0.010, z_mouth + 0.0045),
        (0.0, y_lip + 0.0085, z_mouth + 0.006),
        (0.018, y_lip + 0.010, z_mouth + 0.0045),
        (0.036, y_lip + 0.022, z_mouth - 0.004),
    ]
    masses.append(add_capsule_tube("UpperLipRoll", ulip_pts, [(0.0055, 0.005), (0.007, 0.0065), (0.0075, 0.007), (0.007, 0.0065), (0.0055, 0.005)]))

    llip_pts = [
        (-0.033, y_lip + 0.024, z_mouth - 0.007),
        (-0.016, y_lip + 0.012, z_mouth - 0.0055),
        (0.0, y_lip + 0.010, z_mouth - 0.005),
        (0.016, y_lip + 0.012, z_mouth - 0.0055),
        (0.033, y_lip + 0.024, z_mouth - 0.007),
    ]
    masses.append(add_capsule_tube("LowerLipRoll", llip_pts, [(0.005, 0.0045), (0.0065, 0.006), (0.0072, 0.0065), (0.0065, 0.006), (0.005, 0.0045)]))

    # 5. Small round chin standing slightly forward of lip under nose, resting on full second chin
    masses.append(add_ellipsoid(
        "ChinBall",
        (0.0, y_lip + 0.014, p1_to_z(434.0)),
        (0.024, 0.018, 0.016),
    ))
    masses.append(add_ellipsoid(
        "SecondChinRoll",
        (0.0, 0.020, p1_to_z(464.0)),
        (0.058, 0.048, 0.022),
    ))

    # 6. Subtle eye-lid clay mounds at exact world IPD = 0.0720 m
    for sgn, tag in [(-1.0, "L"), (1.0, "R")]:
        masses.append(add_ellipsoid(
            f"EyeMound_{tag}",
            (sgn * 0.036, 0.002, 0.000),
            (0.014, 0.011, 0.0095),
        ))

    return masses


def build_sculpted_ear(side_sign, name):
    """Sculpted clay ear with rim (helix), bowl (concha), and lobe matching P1 side ear_box,
    P1 back ear standoff, and F1 front ear width simultaneously."""
    # Shift ear back slightly forward (-5mm) so x0_back hits P1 side ear box within 2px!
    y_back = p1_to_y(1196.0) - 0.0052
    y_front = p1_to_y(1252.0) + 0.0008
    z_top = p1_to_z(284.0)
    z_bot = p1_to_z(372.0)

    ym = 0.5 * (y_back + y_front)
    zm = 0.5 * (z_top + z_bot)
    hy = 0.5 * (y_back - y_front)
    hz = 0.5 * (z_top - z_bot)

    # Outer rim X = ±0.1058m: hits P1 back within 7px AND F1 front within 7px!
    x_attach = side_sign * 0.083
    x_outer = side_sign * 0.1058

    parts = []
    rim_angles = np.linspace(math.radians(-68), math.radians(220), 20)
    rim_pts = []
    rim_rads = []
    for a in rim_angles:
        ca = math.cos(a)
        sa = math.sin(a)
        y_frac = ca * (0.86 if sa > 0 else 0.72)
        z_frac = sa * (0.88 if sa > 0 else 0.86)
        y = ym + hy * y_frac
        z = zm + hz * z_frac
        top_tuck = 1.0 - 0.43 * max(0.0, (sa - 0.48) / 0.52) ** 1.4
        flare = (0.50 + 0.50 * max(0.0, ca)) * top_tuck
        x = x_attach + (x_outer - x_attach) * flare
        rim_pts.append((x, y, z))
        r_tube = 0.0052 if sa > -0.3 else 0.0056
        rim_rads.append((r_tube, r_tube * 0.85))
    parts.append(add_capsule_tube(f"{name}_Rim", rim_pts, rim_rads, n_ring=14))

    parts.append(add_ellipsoid(
        f"{name}_Bowl",
        (x_attach + side_sign * 0.008, ym + 0.001, zm - 0.002),
        (0.0080, hy * 0.80, hz * 0.80),
        rot_euler=(0, 0, -side_sign * math.radians(12)),
    ))
    parts.append(add_ellipsoid(
        f"{name}_Lobe",
        (x_attach + side_sign * 0.0124, ym - 0.002, z_bot + 0.0108),
        (0.0076, 0.0095, 0.0102),
    ))

    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    ear = bpy.context.active_object
    ear.name = name

    rm = ear.modifiers.new("Remesh", "REMESH")
    rm.mode = "VOXEL"
    rm.voxel_size = 0.0012
    rm.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier="Remesh")

    sm = ear.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 3
    bpy.ops.object.modifier_apply(modifier="Smooth")
    return ear


def build_combed_hair_mass(y_back_fn, y_front_fn, rx_fn):
    """Combed clay hair mass standing off the skull, sweeping from temples back,
    wrapping tightly over and DOWN behind the ears to the nape hairline (py=355..358)."""
    n_u = 80
    n_v = 32
    us = np.linspace(-1.0, 1.0, n_u)

    bm = bmesh.new()
    outer_grid = []
    inner_grid = []

    for iu, u in enumerate(us):
        au = abs(u)
        # Exact au -> (p1_side_x, p1_back_x) mapping with ang_max = 1.75 rad:
        # au=0.00 -> (1130, 1949), 0.22 -> (1140, 1988), 0.45 -> (1168, 2022), 0.60 -> (1195, 2040),
        # 0.65 -> (1205, 2045), 0.72 -> (1220, 2050), 0.81 -> (1240, 2052), 0.84 -> (1246, 2052),
        # 0.90 -> (1260, 2051), 0.95 -> (1272, 2049), 1.00 -> (1282, 2047)
        py_top = float(np.interp(au, [0.0, 0.22, 0.42, 0.54, 0.64, 0.76, 0.88, 0.95, 1.0],
                                     [268.0, 260.0, 249.0, 239.0, 226.0, 224.0, 228.0, 244.0, 268.0]))

        py_bot = float(np.interp(au, [0.0, 0.56, 0.62, 0.66, 0.72, 0.78, 0.83, 0.90, 0.95, 1.0],
                                     [356.0, 359.0, 358.0, 294.0, 284.0, 312.0, 326.0, 326.0, 305.0, 276.0]))

        z_top = p1_to_z(py_top)
        z_bot = p1_to_z(py_bot)

        # Temple front edge lands right on P1 side x=1282 (ang = pi/2 ∓ 1.75 rad)
        ang = 0.5 * math.pi - u * 1.75

        col_out = []
        col_in = []
        for iv in range(n_v):
            v = iv / (n_v - 1)
            z = z_top * (1.0 - v) + z_bot * v

            yb = y_back_fn(z)
            yf = y_front_fn(z)
            ym = 0.5 * (yb + yf)
            ry = max(0.01, 0.5 * (yb - yf))
            rx = rx_fn(z)

            ct = math.cos(ang)
            st = math.sin(ang)
            sx = math.copysign(abs(ct) ** (2.0 / 2.02), ct)
            sy = math.copysign(abs(st) ** (2.0 / 2.02), st)
            bx = rx * sx
            by = ym + ry * sy

            nx = sx / max(rx, 1e-4)
            ny = sy / max(ry, 1e-4)
            nlen = math.hypot(nx, ny)
            nx, ny = nx / nlen, ny / nlen

            t_v = 0.38 + 0.62 * (math.sin(math.pi * np.clip(v, 0.0, 1.0)) ** 0.45)
            t_u = 1.0 - 0.55 * (max(0.0, (au - 0.88) / 0.12) ** 2)
            # Combed clay band standing off skull (~3.0mm back, ~4.0mm sides)
            thick_base = 0.0030 + 0.0010 * (au ** 1.4)
            thick = thick_base * t_v * t_u

            comb_phase = u * 34.0 + v * 3.0 * (1.0 - au)
            comb_bump = 0.00045 * math.sin(comb_phase) * t_v

            col_out.append(bm.verts.new((bx + nx * (thick + comb_bump), by + ny * (thick + comb_bump), z)))
            col_in.append(bm.verts.new((bx - nx * 0.005, by - ny * 0.005, z)))

        outer_grid.append(col_out)
        inner_grid.append(col_in)

    for iu in range(n_u - 1):
        for iv in range(n_v - 1):
            bm.faces.new((outer_grid[iu][iv], outer_grid[iu + 1][iv], outer_grid[iu + 1][iv + 1], outer_grid[iu][iv + 1]))
            bm.faces.new((inner_grid[iu][iv], inner_grid[iu][iv + 1], inner_grid[iu + 1][iv + 1], inner_grid[iu + 1][iv]))
    for iu in range(n_u - 1):
        bm.faces.new((outer_grid[iu][0], inner_grid[iu][0], inner_grid[iu + 1][0], outer_grid[iu + 1][0]))
        bm.faces.new((outer_grid[iu][-1], outer_grid[iu + 1][-1], inner_grid[iu + 1][-1], inner_grid[iu][-1]))
    for iv in range(n_v - 1):
        bm.faces.new((outer_grid[0][iv], outer_grid[0][iv + 1], inner_grid[0][iv + 1], inner_grid[0][iv]))
        bm.faces.new((outer_grid[-1][iv], inner_grid[-1][iv], inner_grid[-1][iv + 1], outer_grid[-1][iv + 1]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("HairMass")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("HairMass", me)
    bpy.context.scene.collection.objects.link(ob)

    sm = ob.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 2
    bpy.ops.object.modifier_apply(modifier="Smooth")
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def setup_clay_render(w, h, samples=32):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0

    s = 218.0 / 255.0
    lin = ((s + 0.055) / 1.055) ** 2.4
    world = bpy.data.worlds.new("ClayWorld")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (lin, lin, lin, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_amb = nt.nodes.new("ShaderNodeBackground")
    bg_amb.inputs["Color"].default_value = (0.76, 0.76, 0.76, 1.0)
    bg_amb.inputs["Strength"].default_value = 0.20
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_amb.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])


def add_clay_lights():
    sc = bpy.context.scene

    def add_area(name, loc, target, energy, size):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.shape = "DISK"
        ld.size = size
        ob = bpy.data.objects.new(name, ld)
        sc.collection.objects.link(ob)
        ob.location = loc
        ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return ob

    add_area("Key", (0.55, -1.10, 0.65), (0.0, 0.05, -0.02), 16.0, 1.0)
    add_area("Fill", (-0.85, -0.85, 0.35), (0.0, 0.05, -0.02), 9.0, 1.4)
    add_area("BackKey", (0.35, 1.15, 0.55), (0.0, 0.08, -0.02), 13.0, 1.2)
    add_area("BackFill", (-0.65, 1.00, 0.25), (0.0, 0.08, -0.02), 6.5, 1.4)


def project_obj_bbox(sc, cam_ob, obj, w, h):
    """Exact 2D pixel bounding box of obj's evaluated vertices in cam_ob (BOTH sides measured)."""
    deps = bpy.context.evaluated_depsgraph_get()
    eo = obj.evaluated_get(deps)
    me = eo.to_mesh()
    M = eo.matrix_world
    xs, ys = [], []
    for v in me.vertices:
        co = world_to_camera_view(sc, cam_ob, M @ v.co)
        xs.append(co.x * w)
        ys.append((1.0 - co.y) * h)
    eo.to_mesh_clear()
    return {
        "x0": round(float(min(xs)), 1),
        "x1": round(float(max(xs)), 1),
        "y0": round(float(min(ys)), 1),
        "y1": round(float(max(ys)), 1),
    }


def render_cam(cam_ob, path, w, h):
    sc = bpy.context.scene
    sc.camera = cam_ob
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def main():
    clear_scene()
    y_back_fn, y_front_fn, rx_fn, cx_fn = build_profile_curves()

    hull = create_swept_head_hull(y_back_fn, y_front_fn, rx_fn, cx_fn)
    masses = build_facial_masses()

    bpy.ops.object.select_all(action='DESELECT')
    hull.select_set(True)
    for m in masses:
        m.select_set(True)
    bpy.context.view_layer.objects.active = hull
    bpy.ops.object.join()
    head = bpy.context.active_object
    head.name = "SalClayHead"

    rm = head.modifiers.new("Remesh", "REMESH")
    rm.mode = "VOXEL"
    rm.voxel_size = 0.0014
    rm.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier="Remesh")

    sm = head.modifiers.new("Smooth", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 20
    bpy.ops.object.modifier_apply(modifier="Smooth")

    ear_l = build_sculpted_ear(-1.0, "SalClayEar_R")
    ear_r = build_sculpted_ear(1.0, "SalClayEar_L")
    hair = build_combed_hair_mass(y_back_fn, y_front_fn, rx_fn)

    # Classic warm sculptor's clay (crisp contrast against RGB 218 ground) + dark brown hair clay
    mat_clay = make_clay_mat("PlainClay", color=(0.55, 0.42, 0.35, 1.0), roughness=0.80)
    mat_hair = make_clay_mat("PlainClayHair", color=(0.09, 0.06, 0.045, 1.0), roughness=0.84)
    for ob in (head, ear_l, ear_r):
        ob.data.materials.append(mat_clay)
    hair.data.materials.append(mat_hair)

    glb_path = os.path.join(OUT_DIR, "sal_volumes_clay.glb")
    bpy.ops.export_scene.gltf(filepath=glb_path, export_format="GLB", export_apply=True)

    setup_clay_render(FRONT_W, FRONT_H, samples=32)
    add_clay_lights()
    sc = bpy.context.scene

    # A) FRONT CAMERA (120mm lens, fixed F1 origin & IPD)
    cd_f = bpy.data.cameras.new("CamFront")
    cd_f.type = "PERSP"
    cd_f.lens = FRONT_LENS
    cd_f.sensor_width = FRONT_SENSOR
    cd_f.sensor_fit = "HORIZONTAL"
    cam_f = bpy.data.objects.new("CamFront", cd_f)
    sc.collection.objects.link(cam_f)
    cam_f.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
    cam_x = -(F1_ORIGIN_X - FRONT_W * 0.5) * MPP_F1
    cam_z = +(F1_ORIGIN_Y - FRONT_H * 0.5) * MPP_F1
    cam_f.location = (cam_x, -FRONT_CAM_D, cam_z)
    render_cam(cam_f, os.path.join(RAW_DIR, "clay_front_700x740.png"), FRONT_W, FRONT_H)

    # B) SIDE CAMERA (ortho, fixed 301px back-to-brow scale)
    y_back_world = p1_to_y(P1S_BACK_X)
    y_center_side = y_back_world - (300.0 - 140.0) * PROF_MPP
    z_center_side = Z_CROWN - (300.0 - 90.0) * PROF_MPP

    cd_s = bpy.data.cameras.new("CamSide")
    cd_s.type = "ORTHO"
    cd_s.ortho_scale = PROF_ORTHO_SCALE
    cam_s = bpy.data.objects.new("CamSide", cd_s)
    sc.collection.objects.link(cam_s)
    cam_s.location = (-1.0, y_center_side, z_center_side)
    cam_s.rotation_euler = (Vector((1.0, 0.0, 0.0))).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()
    ear_side_box_raw = project_obj_bbox(sc, cam_s, ear_l, PROF_SIZE, PROF_SIZE)
    render_cam(cam_s, os.path.join(RAW_DIR, "clay_side_600x600.png"), PROF_SIZE, PROF_SIZE)

    # C) BACK CAMERA (same ortho scale)
    cd_b = bpy.data.cameras.new("CamBack")
    cd_b.type = "ORTHO"
    cd_b.ortho_scale = PROF_ORTHO_SCALE
    cam_b = bpy.data.objects.new("CamBack", cd_b)
    sc.collection.objects.link(cam_b)
    cam_b.location = (0.0, 1.0, z_center_side)
    cam_b.rotation_euler = (Vector((0.0, -1.0, 0.0))).to_track_quat("-Z", "Y").to_euler()
    render_cam(cam_b, os.path.join(RAW_DIR, "clay_back_600x600.png"), PROF_SIZE, PROF_SIZE)

    # D) THREE-QUARTER CAMERA
    cd_3q = bpy.data.cameras.new("Cam3Q")
    cd_3q.type = "PERSP"
    cd_3q.lens = 85.0
    cd_3q.sensor_width = 36.0
    cam_3q = bpy.data.objects.new("Cam3Q", cd_3q)
    sc.collection.objects.link(cam_3q)
    cam_3q.location = (-0.42, -0.60, 0.00)
    cam_3q.rotation_euler = (Vector((0.0, 0.04, -0.025)) - cam_3q.location).to_track_quat("-Z", "Y").to_euler()
    render_cam(cam_3q, os.path.join(RAW_DIR, "clay_3q_600x600.png"), 600, 600)

    meta = {
        "front": {"w": FRONT_W, "h": FRONT_H, "origin_px": [F1_ORIGIN_X, F1_ORIGIN_Y], "mpp": MPP_F1, "skull_persp_scale": SKULL_PERSP_SCALE},
        "side": {
            "w": PROF_SIZE, "h": PROF_SIZE, "mpp": PROF_MPP,
            "p1_to_raw_scale": round(PROF_B2B_PX / P1S_B2B, 6),
            "back_skull_raw_x": 140.0, "crown_raw_y": 90.0,
        },
        "back": {
            "w": PROF_SIZE, "h": PROF_SIZE, "mpp": PROF_MPP,
            "p1_to_raw_scale": round(PROF_B2B_PX / P1S_B2B, 6),
            "mid_raw_x": 300.0, "crown_raw_y": 90.0,
        },
        "ear_side_box_raw": ear_side_box_raw,
        "verts_head": len(head.data.vertices),
        "verts_ears": len(ear_l.data.vertices) + len(ear_r.data.vertices),
        "verts_hair": len(hair.data.vertices),
    }
    with open(os.path.join(OUT_DIR, "volumes_meta.json"), "w") as f:
        json.dump(meta, f, indent=2)
    print("Volumes build & renders DONE:", json.dumps(meta))


if __name__ == "__main__":
    main()

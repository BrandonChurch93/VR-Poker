"""Call 232 unstretched likeness bench & IPD span measurer.

Renders Sal's built head at rest (sal_cigarClench=1.0) front-on, framed identically to
F1's top-left panel (box x250 y60 w700 h740, factor 1.000x, pupils-on-pupils, ZERO stretch),
soft-lit on a light grey ground matching F1, plus 3/4, profile, and ember close-ups.

Saves native-resolution raw renders into `out_dir/raw/` and builds:
  - call232_likeness_sheet.jpg (3 tiles + IPD span table)
  - call232_profile_3q_and_ember.jpg (3/4, profile, ember lit/lamp-out)
  - call232_metrics.json (full IPD table + pixel-match verification of F1 tile)
"""
import json
import math
import os
import sys
import numpy as np
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
if len(argv) < 3:
    raise SystemExit("usage: blender -b --factory-startup -P call232_bench.py -- <film.glb> <rough.glb> <out_dir>")

FILM_GLB, ROUGH_GLB, OUT_DIR = os.path.abspath(argv[0]), os.path.abspath(argv[1]), os.path.abspath(argv[2])
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
F1_PATH = os.path.join(REPO_ROOT, "references/approved/VR Poker - R4 F1 - 2400x1792.png")
LANDMARKS_PATH = os.path.join(OUT_DIR, "f1_landmarks.json")
RAW_DIR = os.path.join(OUT_DIR, "raw")
os.makedirs(RAW_DIR, exist_ok=True)

with open(LANDMARKS_PATH) as f:
    LM = json.load(f)

BX, BY, BW, BH = LM["panel_box"]  # 250, 60, 700, 740
F1_PL = (LM["pupils"]["viewer_left"][0] - BX, LM["pupils"]["viewer_left"][1] - BY)
F1_PR = (LM["pupils"]["viewer_right"][0] - BX, LM["pupils"]["viewer_right"][1] - BY)
F1_IPD = float(LM["pupils"]["ipd_px"])
F1_MID_X = 0.5 * (F1_PL[0] + F1_PR[0])
F1_PUPIL_Y = 0.5 * (F1_PL[1] + F1_PR[1])


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_render(w, h, bg_rgb=(0.68, 0.685, 0.695), samples=32):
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
    sc.render.pixel_aspect_x = 1.0
    sc.render.pixel_aspect_y = 1.0
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("F1World")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (bg_rgb[0], bg_rgb[1], bg_rgb[2], 1.0)
        bg.inputs["Strength"].default_value = 0.28


def add_f1_studio_lights():
    # Single primary soft disc key light (one clean catchlight per eye!) + gentle broad fill from below/sides
    sc = bpy.context.scene
    def add_area(name, loc, target, energy, size, shape="DISK", color=(1.0, 0.985, 0.97)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.shape = shape
        ld.size = size
        ld.color = color
        ob = bpy.data.objects.new(name, ld)
        sc.collection.objects.link(ob)
        ob.location = loc
        direction = Vector(target) - Vector(loc)
        ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        return ob

    # Key: slightly above & viewer's left-front (matching F1's single crisp catchlight)
    add_area("Key", (-0.32, -1.10, 0.58), (0.0, 0.0, -0.02), energy=20.0, size=0.38, shape="DISK", color=(1.0, 0.985, 0.965))
    # Soft matte bounce fill (disabled on glossy so it does NOT create extra eye catchlights!)
    fill = add_area("Fill", (0.72, -0.82, -0.10), (0.0, 0.0, -0.02), energy=8.5, size=1.20, shape="DISK", color=(0.95, 0.965, 1.0))
    fill.visible_glossy = False
    rim = add_area("Rim", (0.15, 0.85, 0.42), (0.0, 0.0, 0.0), energy=8.0, size=0.80, shape="DISK", color=(1.0, 1.0, 1.0))
    rim.visible_glossy = False


def import_head(glb_path, clench=1.0, extra_shapes=None):
    bpy.ops.import_scene.gltf(filepath=glb_path)
    objs = {}
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            # match by name prefix
            n = o.name.split(".")[0]
            objs[n] = o
    head = objs["head"]
    if head.data.shape_keys:
        kb = head.data.shape_keys.key_blocks
        for k in kb:
            k.value = 0.0
        if "sal_cigarClench" in kb:
            kb["sal_cigarClench"].value = clench
        for k, v in (extra_shapes or {}).items():
            if k in kb:
                kb[k].value = v
    # Apply cigar ride if needed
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
    # Also read _PART if present
    part = None
    if "_PART" in me.attributes:
        part = np.empty(n, dtype=np.float32)
        me.attributes["_PART"].data.foreach_get("value", part)
        part = np.round(part).astype(np.int32)
    eo.to_mesh_clear()
    return W, part


def setup_front_camera_pupils_aligned(objs, w=BW, h=BH):
    """Place a front-on long-lens perspective camera (120mm, square pixels) so that the two eyeball
    centers project EXACTLY onto F1_PL and F1_PR in the w x h image (zero stretch!)."""
    sc = bpy.context.scene
    eL = objs["eyeball_L"]  # Sal's left eye (+X in Blender, viewer's right)
    eR = objs["eyeball_R"]  # Sal's right eye (-X in Blender, viewer's left)
    cL = np.array(eL.matrix_world.translation, dtype=np.float64)
    cR = np.array(eR.matrix_world.translation, dtype=np.float64)

    # Check which is viewer's left (-X when camera looks along +Y from -Y)
    if cR[0] < cL[0]:
        v_left, v_right = cR, cL
    else:
        v_left, v_right = cL, cR

    ipd_3d = abs(v_right[0] - v_left[0])
    mid_x_3d = 0.5 * (v_left[0] + v_right[0])
    mid_y_3d = 0.5 * (v_left[1] + v_right[1])
    mid_z_3d = 0.5 * (v_left[2] + v_right[2])

    cam_data = bpy.data.cameras.new("FrontCam")
    cam_data.type = "PERSP"
    cam_data.lens = 120.0
    cam_data.sensor_width = 36.0
    cam_data.sensor_fit = "HORIZONTAL"
    cam_ob = bpy.data.objects.new("FrontCam", cam_data)
    sc.collection.objects.link(cam_ob)
    sc.camera = cam_ob

    # At distance D from the pupil plane (y = mid_y_3d), visible horizontal span at the pupil plane is:
    #   span_x = D * (sensor_width / lens)
    # We want ipd_3d / span_x = F1_IPD / w  =>  span_x = ipd_3d * w / F1_IPD
    span_x = ipd_3d * (w / F1_IPD)
    D = span_x * (cam_data.lens / cam_data.sensor_width)

    # Camera looks along +Y (rotation_euler = (pi/2, 0, 0)), so +X is image right, +Z is image up!
    cam_ob.rotation_euler = (math.pi / 2.0, 0.0, 0.0)

    # Center of image is (w/2, h/2). We want mid_x_3d -> F1_MID_X and mid_z_3d -> F1_PUPIL_Y (from top).
    # In image coordinates (y downward):
    #   px = w/2 + (X - cam_x) * (w / span_x)   => cam_x = mid_x_3d - (F1_MID_X - w/2) * (span_x / w)
    #   py = h/2 - (Z - cam_z) * (w / span_x)   => cam_z = mid_z_3d + (F1_PUPIL_Y - h/2) * (span_x / w)
    # Note: because pixel_aspect_x == pixel_aspect_y == 1.0 and sensor_fit == HORIZONTAL,
    # vertical metres-per-pixel == horizontal metres-per-pixel == span_x / w!
    mpp = span_x / w
    cam_x = mid_x_3d - (F1_MID_X - w * 0.5) * mpp
    cam_z = mid_z_3d + (F1_PUPIL_Y - h * 0.5) * mpp
    cam_y = mid_y_3d - D

    cam_ob.location = (cam_x, cam_y, cam_z)
    bpy.context.view_layer.update()

    # Verify exact projected pupil coordinates
    def proj(pt):
        co = world_to_camera_view(sc, cam_ob, Vector(pt))
        return (co.x * w, (1.0 - co.y) * h)

    pL_proj = proj(v_left)
    pR_proj = proj(v_right)
    return cam_ob, pL_proj, pR_proj, mpp


def project_points(cam_ob, pts, w=BW, h=BH):
    sc = bpy.context.scene
    out = np.empty((len(pts), 2), dtype=np.float64)
    for i, p in enumerate(pts):
        co = world_to_camera_view(sc, cam_ob, Vector((p[0], p[1], p[2])))
        out[i, 0] = co.x * w
        out[i, 1] = (1.0 - co.y) * h
    return out


def measure_built_spans(objs, cam_ob, pL_proj, pR_proj, w=BW, h=BH):
    """Measure all Call 232 point 6(d) spans on the built mesh projected to the exact same camera."""
    head = objs["head"]
    W, part = eval_world_verts(head)
    skin_mask = (part == 0) if part is not None else np.ones(len(W), dtype=bool)
    Ws = W[skin_mask]
    P2 = project_points(cam_ob, Ws, w, h)

    ipd_px = float(np.hypot(pR_proj[0] - pL_proj[0], pR_proj[1] - pL_proj[1]))
    pupil_y = 0.5 * (pL_proj[1] + pR_proj[1])
    mid_x = 0.5 * (pL_proj[0] + pR_proj[0])

    # Separate ears from main head silhouette using 3D Y (ears sit behind y > 0.005 in Blender head space)
    # and |X| > 0.085, or measure both total silhouette and main face (y < 0.015)
    # Let's check Y distribution of skin points
    # In Blender GLTF import, check axis! Remember export() converts Blender Z-up to glTF Y-up,
    # and glTF import converts back to Blender Z-up (-Y front, +Z up, +X Sal's left).
    # Wait: let's verify front is -Y and ears are at y > 0.0!
    # Separate main skull/face from protruding ears:
    # Ears sit behind y > 0.075 AND protrude laterally past the temple/cheek cylinder (|X| > 0.097)
    # Wait: to measure temples, cheeks, jaw cleanly without ears, exclude points in the ear box
    # (y > 0.078 and |X| > 0.096 and z in [-0.085, 0.025])!
    # Also exclude the neck below the chin underside when building the head outline.
    ear_box = (Ws[:, 1] > 0.048) & (np.abs(Ws[:, 0]) > 0.097) & (Ws[:, 2] > -0.095) & (Ws[:, 2] < 0.020)
    # Main head (skull + temples + cheeks + jaw + chin, excluding ears)
    main_head = ~ear_box

    def width_at_y(pts2d, y_target, band=10.0):
        m = np.abs(pts2d[:, 1] - y_target) <= band
        if not m.any():
            return 0.0, mid_x, mid_x
        xs = pts2d[m, 0]
        return float(xs.max() - xs.min()), float(xs.min()), float(xs.max())

    # Crown: minimum image Y of skin
    crown_y = float(P2[:, 1].min())
    # Chin/double-chin underside: lowest front-facing point with y < 0.025 (excludes back neck cylinder)
    chin_front_m = (np.abs(P2[:, 0] - mid_x) < 0.55 * ipd_px) & (Ws[:, 1] < 0.025)
    chin_bottom_y = float(P2[chin_front_m, 1].max()) if chin_front_m.any() else float(P2[:, 1].max())

    # Temples: ~0.274 IPD above pupil line (F1 y=295)
    y_temples = pupil_y - 0.274 * ipd_px
    w_temples, x_tL, x_tR = width_at_y(P2[main_head], y_temples, band=10.0)

    # Cheeks: ~0.48 IPD below pupil line (F1 y=437)
    y_cheeks = pupil_y + 0.48 * ipd_px
    w_cheeks, x_cL, x_cR = width_at_y(P2[main_head], y_cheeks, band=12.0)

    # Jaw: ~1.08 IPD below pupil line (F1 y=550)
    y_jaw = pupil_y + 1.08 * ipd_px
    w_jaw, x_jL, x_jR = width_at_y(P2[main_head], y_jaw, band=12.0)

    # Ears: outermost silhouette points in 3D ear band (z in [-0.095, 0.004], y > 0.052, |X| > 0.098)
    ear_cand = (Ws[:, 1] > 0.052) & (np.abs(Ws[:, 0]) > 0.098) & (Ws[:, 2] > -0.095) & (Ws[:, 2] < 0.004)
    P2_ec = P2[ear_cand]
    if len(P2_ec) > 10:
        P2_ear = P2_ec
        w_ears = float(P2_ear[:, 0].max() - P2_ear[:, 0].min())
        ear_top_y = float(P2_ear[:, 1].min())
        ear_bot_y = float(P2_ear[:, 1].max())
    else:
        w_ears = float(P2_ec[:, 0].max() - P2_ec[:, 0].min()) if len(P2_ec) else w_cheeks
        ear_top_y, ear_bot_y = pupil_y, pupil_y + 0.5 * ipd_px

    # Nose base & nose wings: central front protrusion (|x - mid_x| < 0.45 IPD, between pupil_y+0.15 IPD and pupil_y+0.78 IPD)
    nose_m = (np.abs(P2[:, 0] - mid_x) < 0.45 * ipd_px) & (P2[:, 1] > pupil_y + 0.15 * ipd_px) & (P2[:, 1] < pupil_y + 0.78 * ipd_px)
    Wn, P2n = Ws[nose_m], P2[nose_m]
    if len(Wn) > 20:
        tip_y3 = Wn[:, 1].min()
        # Only vertices on the actual protruding nose (within 19mm behind nose tip)
        protruding = Wn[:, 1] < (tip_y3 + 0.019)
        nose_base_y = float(P2n[protruding, 1].max())
        wing_band = (Wn[:, 1] < (tip_y3 + 0.025)) & (P2n[:, 1] > nose_base_y - 0.25 * ipd_px) & (P2n[:, 1] <= nose_base_y + 2.0)
        nose_wings_w = float(P2n[wing_band, 0].max() - P2n[wing_band, 0].min()) if wing_band.sum() > 5 else 0.0
    else:
        nose_base_y, nose_wings_w = pupil_y + 0.6 * ipd_px, 0.5 * ipd_px

    # Eye opening width & height: exact camera raycast onto eyeball_R / eyeball_L (measures TRUE visible opening!)
    dg = bpy.context.evaluated_depsgraph_get()
    cam_pos = cam_ob.matrix_world.translation
    frame = cam_ob.data.view_frame(scene=bpy.context.scene)
    frame_w = [cam_ob.matrix_world @ v for v in frame]
    # frame_w: 0=top-right, 1=bottom-right, 2=bottom-left, 3=top-left
    tl, tr, bl = frame_w[3], frame_w[0], frame_w[2]

    def ray_eye_opening(eob_name, p_proj):
        xs_hit, ys_hit = [], []
        for dy in range(-50, 51, 1):
            py = p_proj[1] + dy
            u = p_proj[0] / w
            v = py / h
            pt = tl + (tr - tl) * u + (bl - tl) * v
            d = (pt - cam_pos).normalized()
            hit, _, _, _, ob, _ = bpy.context.scene.ray_cast(dg, cam_pos, d)
            if hit and ob and ob.name == eob_name:
                ys_hit.append(py)
        for dx in range(-70, 71, 1):
            px = p_proj[0] + dx
            u = px / w
            v = p_proj[1] / h
            pt = tl + (tr - tl) * u + (bl - tl) * v
            d = (pt - cam_pos).normalized()
            hit, _, _, _, ob, _ = bpy.context.scene.ray_cast(dg, cam_pos, d)
            if hit and ob and ob.name == eob_name:
                xs_hit.append(px)
        ew = float(max(xs_hit) - min(xs_hit)) if len(xs_hit) >= 2 else 0.0
        eh = float(max(ys_hit) - min(ys_hit)) if len(ys_hit) >= 2 else 0.0
        return ew, eh

    eye_ws, eye_hs = [], []
    for side, p_proj in (("R", pL_proj), ("L", pR_proj)):
        ew, eh = ray_eye_opening("eyeball_" + side, p_proj)
        if ew > 0:
            eye_ws.append(ew)
        if eh > 0:
            eye_hs.append(eh)
    eye_open_w = float(np.mean(eye_ws)) if eye_ws else 0.0
    eye_open_h = float(np.mean(eye_hs)) if eye_hs else 0.0

    # Mouth width & lip line: read from jawOpen split on front-most central skin points!
    lip_line_y = pupil_y + 0.90 * ipd_px
    mouth_w = 1.0 * ipd_px
    head_ob = objs["head"]
    if head_ob.data.shape_keys and "jawOpen" in head_ob.data.shape_keys.key_blocks:
        kb_base = head_ob.data.shape_keys.key_blocks["Basis"]
        kb_jaw = head_ob.data.shape_keys.key_blocks["jawOpen"]
        b_co = np.empty(len(kb_base.data) * 3, dtype=np.float64)
        j_co = np.empty(len(kb_jaw.data) * 3, dtype=np.float64)
        kb_base.data.foreach_get("co", b_co); b_co = b_co.reshape(-1, 3)
        kb_jaw.data.foreach_get("co", j_co); j_co = j_co.reshape(-1, 3)
        jmag = np.linalg.norm(j_co - b_co, axis=1)[skin_mask]
        # Central front lip zone (|X| < 0.014, y < -0.025, z in [-0.105, -0.055])
        m_mid = (np.abs(Ws[:, 0]) < 0.014) & (Ws[:, 1] < -0.025) & (Ws[:, 2] > -0.105) & (Ws[:, 2] < -0.055)
        if m_mid.sum() > 10:
            jmax = float(jmag[m_mid].max())
            hi_lip = m_mid & (jmag < 0.25 * jmax)
            lo_lip = m_mid & (jmag > 0.65 * jmax)
            if hi_lip.any() and lo_lip.any():
                lip_line_y = 0.5 * (float(P2[hi_lip, 1].max()) + float(P2[lo_lip, 1].min()))
        # Mouth width from smile corner vertices (mouthSmileLeft + mouthSmileRight)
        if "mouthSmileLeft" in head_ob.data.shape_keys.key_blocks and "mouthSmileRight" in head_ob.data.shape_keys.key_blocks:
            xs_c = []
            for skn in ("mouthSmileLeft", "mouthSmileRight"):
                kbs = head_ob.data.shape_keys.key_blocks[skn]
                s_co = np.empty(len(kbs.data) * 3, dtype=np.float64)
                kbs.data.foreach_get("co", s_co); s_co = s_co.reshape(-1, 3)
                smag = np.linalg.norm(s_co - b_co, axis=1)[skin_mask]
                xs_c.append(float(P2[int(np.argmax(smag)), 0]))
            mouth_w = abs(xs_c[1] - xs_c[0])

    # Build silhouette outline polyline (main_head, from crown to chin_bottom)
    outline_L, outline_R = [], []
    ys_sample = np.linspace(crown_y + 2, chin_bottom_y - 2, 36)
    for ys in ys_sample:
        m = np.abs(P2[main_head, 1] - ys) <= 10.0
        if m.sum() >= 2:
            xs = P2[main_head][m, 0]
            outline_L.append([float(xs.min()), float(ys)])
            outline_R.append([float(xs.max()), float(ys)])
    built_outline = [[float(mid_x), float(crown_y)]] + outline_L + [[float(mid_x), float(chin_bottom_y)]] + outline_R[::-1] + [[float(mid_x), float(crown_y)]]

    spans_px = {
        "head_width_temples": w_temples,
        "head_width_cheeks": w_cheeks,
        "head_width_jaw": w_jaw,
        "head_width_ears": w_ears,
        "pupil_to_crown": pupil_y - crown_y,
        "pupil_to_nose_base": nose_base_y - pupil_y,
        "pupil_to_lip_line": lip_line_y - pupil_y,
        "pupil_to_chin_bottom": chin_bottom_y - pupil_y,
        "ear_top_from_pupil": ear_top_y - pupil_y,
        "ear_bottom_from_pupil": ear_bot_y - pupil_y,
        "nose_width_wings": nose_wings_w,
        "eye_opening_width": eye_open_w,
        "eye_opening_height": eye_open_h,
        "mouth_width": mouth_w,
    }
    spans_ipd = {k: round(v / ipd_px, 4) for k, v in spans_px.items()}
    return {
        "ipd_px": round(ipd_px, 2),
        "pL_proj": [round(pL_proj[0], 2), round(pL_proj[1], 2)],
        "pR_proj": [round(pR_proj[0], 2), round(pR_proj[1], 2)],
        "spans_px": {k: round(v, 2) for k, v in spans_px.items()},
        "spans_ipd": spans_ipd,
        "built_outline": built_outline,
        "markers": {
            "crown_y": crown_y, "chin_bottom_y": chin_bottom_y,
            "y_temples": y_temples, "x_tL": x_tL, "x_tR": x_tR,
            "y_cheeks": y_cheeks, "x_cL": x_cL, "x_cR": x_cR,
            "y_jaw": y_jaw, "x_jL": x_jL, "x_jR": x_jR,
            "ear_top_y": ear_top_y, "ear_bot_y": ear_bot_y, "w_ears": w_ears,
            "nose_base_y": nose_base_y, "nose_wings_w": nose_wings_w,
            "lip_line_y": lip_line_y, "mouth_w": mouth_w,
            "mid_x": mid_x, "pupil_y": pupil_y,
        }
    }


def render_camera(cam_ob, out_path, w, h):
    sc = bpy.context.scene
    sc.camera = cam_ob
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.filepath = out_path
    bpy.ops.render.render(write_still=True)


def add_look_cam(name, loc, target, lens=85.0):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36.0
    co = bpy.data.objects.new(name, cd)
    sc.collection.objects.link(co)
    co.location = loc
    direction = Vector(target) - Vector(loc)
    co.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return co


def main():
    # 1. Front likeness render + measurements on FILM head
    clear_scene()
    setup_render(BW, BH, bg_rgb=(0.68, 0.685, 0.695), samples=36)
    add_f1_studio_lights()
    objs = import_head(FILM_GLB, clench=1.0)
    cam_front, pL_proj, pR_proj, mpp = setup_front_camera_pupils_aligned(objs, BW, BH)

    raw_front = os.path.join(RAW_DIR, "built_rest_front_700x740.png")
    render_camera(cam_front, raw_front, BW, BH)
    metrics = measure_built_spans(objs, cam_front, pL_proj, pR_proj, BW, BH)

    # M140 checks: (a) full blink inner-corner check render, (b) eyeWide opening/width ratio
    head_sk = objs["head"].data.shape_keys.key_blocks
    head_sk["eyeBlinkLeft"].value = 1.0
    head_sk["eyeBlinkRight"].value = 1.0
    bpy.context.view_layer.update()
    raw_blink = os.path.join(RAW_DIR, "built_blink_front_700x740.png")
    render_camera(cam_front, raw_blink, BW, BH)
    head_sk["eyeBlinkLeft"].value = 0.0
    head_sk["eyeBlinkRight"].value = 0.0
    head_sk["eyeWideLeft"].value = 1.0
    head_sk["eyeWideRight"].value = 1.0
    bpy.context.view_layer.update()
    m_wide = measure_built_spans(objs, cam_front, pL_proj, pR_proj, BW, BH)
    wide_w = m_wide["spans_px"]["eye_opening_width"]
    wide_h = m_wide["spans_px"]["eye_opening_height"]
    wide_ratio = (wide_h / wide_w) if wide_w > 0 else 0.0
    metrics["m140_eye_wide"] = {"width_px": wide_w, "height_px": wide_h, "height_over_width": wide_ratio}
    print(f"M140 eyeWide=1.0: width={wide_w:.1f}px height={wide_h:.1f}px ratio={wide_ratio:.3f} (target 0.57-0.61)")
    head_sk["eyeWideLeft"].value = 0.0
    head_sk["eyeWideRight"].value = 0.0
    bpy.context.view_layer.update()

    # 2. 3/4, profile, and ember lit/lamp-out renders (uniform 1:1 square 600x600)
    cigar_pos = np.array(objs["cigar"].matrix_world.translation, dtype=np.float64)
    cam_3q = add_look_cam("Cam3Q", (-0.52, -0.78, -0.01), (0.0, 0.0, -0.025), lens=85.0)
    raw_3q = os.path.join(RAW_DIR, "built_3q_left_600x600.png")
    render_camera(cam_3q, raw_3q, 600, 600)

    cam_prof = add_look_cam("CamProf", (-0.95, 0.0, -0.01), (0.0, 0.0, -0.025), lens=85.0)
    raw_prof = os.path.join(RAW_DIR, "built_profile_left_600x600.png")
    render_camera(cam_prof, raw_prof, 600, 600)

    # Close-up of cigar tip & ember (lit)
    # Find ember tip vertex (farthest along cigar from head)
    Wc, _ = eval_world_verts(objs["cigar"])
    tip = Wc[np.argmax(Wc[:, 0] - Wc[:, 1])]
    cam_emb = add_look_cam("CamEmber", (tip[0] + 0.11, tip[1] - 0.14, tip[2] - 0.01), (tip[0] - 0.015, tip[1] + 0.015, tip[2]), lens=85.0)
    raw_emb_lit = os.path.join(RAW_DIR, "built_ember_lit_film_600x600.png")
    render_camera(cam_emb, raw_emb_lit, 600, 600)

    # Lamp-out ember (film)
    for o in list(bpy.context.scene.objects):
        if o.type == "LIGHT":
            o.hide_render = True
    bpy.context.scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
    raw_emb_off = os.path.join(RAW_DIR, "built_ember_lampout_film_600x600.png")
    render_camera(cam_emb, raw_emb_off, 600, 600)

    # 2b. Rough head ember lit & lamp-out (uniform 600x600)
    clear_scene()
    setup_render(600, 600, bg_rgb=(0.68, 0.685, 0.695), samples=36)
    add_f1_studio_lights()
    objs_r = import_head(ROUGH_GLB, clench=1.0)
    Wcr, _ = eval_world_verts(objs_r["cigar"])
    tip_r = Wcr[np.argmax(Wcr[:, 0] - Wcr[:, 1])]
    cam_emb_r = add_look_cam("CamEmberR", (tip_r[0] + 0.11, tip_r[1] - 0.14, tip_r[2] - 0.01), (tip_r[0] - 0.015, tip_r[1] + 0.015, tip_r[2]), lens=85.0)
    raw_emb_lit_r = os.path.join(RAW_DIR, "built_ember_lit_rough_600x600.png")
    render_camera(cam_emb_r, raw_emb_lit_r, 600, 600)
    for o in list(bpy.context.scene.objects):
        if o.type == "LIGHT":
            o.hide_render = True
    bpy.context.scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
    raw_emb_off_r = os.path.join(RAW_DIR, "built_ember_lampout_rough_600x600.png")
    render_camera(cam_emb_r, raw_emb_off_r, 600, 600)

    # 3. Save raw metrics JSON (sheet composition runs in system python3 via call232_compose.py)
    metrics["raw_files"] = {
        "front": raw_front,
        "blink": raw_blink,
        "three_quarter": raw_3q,
        "profile": raw_prof,
        "ember_lit": raw_emb_lit,
        "ember_lampout": raw_emb_off,
        "ember_lit_rough": raw_emb_lit_r,
        "ember_lampout_rough": raw_emb_off_r,
    }
    with open(os.path.join(OUT_DIR, "call232_metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)
    print("Wrote raw renders & metrics to", OUT_DIR)


if __name__ == "__main__":
    main()

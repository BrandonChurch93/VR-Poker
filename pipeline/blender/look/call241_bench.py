"""M149 (Call 241) Pass 4 unstretched likeness bench — F1-lit RGB 218 backdrop, softened frontal key, raw renders.

Renders Sal's built head at rest (sal_cigarClench=1.0) front-on, framed identically to
F1's top-left panel (box x250 y60 w700 h740, factor 1.000x, pupils-on-pupils, ZERO stretch):
  - Softened key brought toward the front so viewer-left dome (x190..250 y110..170) is within 10 of 68.7
    and viewer-right cheek (x470..520 y370..420) is within 6 of 66.7 (M149 pt 4).
  - Closed-lids tile (eyeBlinkLeft=1, eyeBlinkRight=1) at identical framing for 6x slit verification.
  - Optional (--full) 3/4, full-head profile with margin (M149 pt 7(c)), and film/rough ember lit & lamp-out renders.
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
    raise SystemExit("usage: blender -b --factory-startup -P call241_bench.py -- <film.glb> <rough.glb> <out_dir> [--full] [--front-only]")

FILM_GLB = os.path.abspath(argv[0])
ROUGH_GLB = os.path.abspath(argv[1])
OUT_DIR = os.path.abspath(argv[2])
FULL = "--full" in argv[3:]
FRONT_ONLY = "--front-only" in argv[3:]

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
LANDMARKS_PATH = os.path.join(REPO_ROOT, "pipeline/look/bench/call232_head/f1_landmarks.json")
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


def setup_render(w, h, bg_srgb=218, ambient_strength=0.16, samples=40):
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

    # Exact sRGB -> linear for camera backdrop (RGB 218 -> sRGB 0.8549 -> linear 0.7011)
    s = bg_srgb / 255.0
    lin = s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4

    world = bpy.data.worlds.new("F1World")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (lin, lin, lin, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0

    bg_amb = nt.nodes.new("ShaderNodeBackground")
    bg_amb.inputs["Color"].default_value = (0.76, 0.75, 0.76, 1.0)
    bg_amb.inputs["Strength"].default_value = ambient_strength

    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_amb.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])


def add_f1_soft_frontal_lights():
    """M149 pt 4: softened key brought toward the front so viewer-left dome (190..250, 110..170)
    reads within 10 of 68.7, viewer-right cheek (470..520, 370..420) within 6 of 66.7, and chin near 68.8,
    while keeping a single crisp upper-right catchlight in both eyes."""
    sc = bpy.context.scene

    def add_area(name, loc, target, energy, size, shape="DISK", color=(1.0, 0.988, 0.975)):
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

    # Soft key brought toward front-upper-right (+X slightly, mostly -Y front, +Z above)
    # Keep Key visible_glossy=False so corneas don't get a 1.1m streak, and provide:
    #   1) Catchlight (0.065m crisp disk) for corneas, AND
    #   2) DomeSheen (1.10m glossy-only, Cycles light-linked to `head` only, excluding eyeballs)
    #      restoring Pass 4's glossy bald-dome sheen that Pass 5 lost when it killed key.visible_glossy!
    key = add_area("Key", (0.28, -1.24, 0.52), (0.0, 0.0, -0.02), energy=12.0, size=1.10, shape="DISK", color=(1.0, 0.988, 0.975))
    key.visible_glossy = False
    dome_sheen = add_area("DomeSheen", (-0.22, -1.18, 0.58), (0.0, 0.0, 0.03), energy=22.0, size=1.10, shape="DISK", color=(1.0, 0.988, 0.975))
    dome_sheen.visible_diffuse = False
    dome_sheen.visible_glossy = True
    catch = add_area("Catchlight", (0.38, -1.15, 0.25), (0.0, 0.0, 0.0), energy=52.0, size=0.105, shape="DISK", color=(1.0, 1.0, 1.0))
    catch.visible_diffuse = False
    catch.visible_glossy = True
    # Soft frontal-left fill so viewer-left dome & chin read clearly without dark shadow crush (no glossy catchlight)
    fill = add_area("Fill", (-0.75, -1.05, 0.48), (0.0, 0.0, 0.02), energy=9.2, size=1.65, shape="DISK", color=(0.98, 0.985, 1.0))
    fill.visible_glossy = False
    # Gentle low-front bounce to lift chin/second-chin readability like F1's studio card
    bounce = add_area("Bounce", (0.0, -1.05, -0.62), (0.0, 0.0, -0.06), energy=1.2, size=1.40, shape="DISK", color=(1.0, 0.99, 0.98))
    bounce.visible_glossy = False
    # Gentle top-back rim to separate crown/ears from RGB 218 ground cleanly
    rim = add_area("Rim", (0.15, 0.90, 0.50), (0.0, 0.0, 0.0), energy=2.0, size=0.90, shape="DISK", color=(1.0, 1.0, 1.0))
    rim.visible_glossy = False
    return {"dome_sheen": dome_sheen, "catch": catch}


def link_dome_sheen_to_head_only(lights, objs):
    """Exclude eyeballs from DomeSheen AND restrict Catchlight to eyeballs only so corneas keep one crisp catchlight dot and dome stays unclipped."""
    ds = lights.get("dome_sheen")
    if ds is not None and "head" in objs:
        coll = bpy.data.collections.new("DomeSheenReceivers")
        coll.objects.link(objs["head"])
        if "cigar" in objs:
            coll.objects.link(objs["cigar"])
        ds.light_linking.receiver_collection = coll
    ca = lights.get("catch")
    if ca is not None:
        eye_objs = [o for k, o in objs.items() if k.startswith("eyeball")]
        if eye_objs:
            ecoll = bpy.data.collections.new("CatchlightReceivers")
            for o in eye_objs:
                ecoll.objects.link(o)
            ca.light_linking.receiver_collection = ecoll


def import_head(glb_path, clench=1.0, extra_shapes=None):
    bpy.ops.import_scene.gltf(filepath=glb_path)
    objs = {}
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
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


def setup_front_camera_pupils_aligned(objs, w=BW, h=BH):
    sc = bpy.context.scene
    eL = objs["eyeball_L"]
    eR = objs["eyeball_R"]
    cL = np.array(eL.matrix_world.translation, dtype=np.float64)
    cR = np.array(eR.matrix_world.translation, dtype=np.float64)
    v_left, v_right = (cR, cL) if cR[0] < cL[0] else (cL, cR)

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

    span_x = ipd_3d * (w / F1_IPD)
    D = span_x * (cam_data.lens / cam_data.sensor_width)
    cam_ob.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
    mpp = span_x / w
    cam_x = mid_x_3d - (F1_MID_X - w * 0.5) * mpp
    cam_z = mid_z_3d + (F1_PUPIL_Y - h * 0.5) * mpp
    cam_y = mid_y_3d - D
    cam_ob.location = (cam_x, cam_y, cam_z)
    bpy.context.view_layer.update()

    def proj(pt):
        co = world_to_camera_view(sc, cam_ob, Vector(pt))
        return (co.x * w, (1.0 - co.y) * h)

    return cam_ob, proj(v_left), proj(v_right), mpp


def ray_eye_opening_box(cam_ob, eob_name, p_proj, w=BW, h=BH):
    """Exact camera raycast onto eyeball mesh to locate visible opening pixel bounds (x0, x1, y0, y1)."""
    dg = bpy.context.evaluated_depsgraph_get()
    cam_pos = cam_ob.matrix_world.translation
    frame = cam_ob.data.view_frame(scene=bpy.context.scene)
    frame_w = [cam_ob.matrix_world @ v for v in frame]
    tl, tr, bl = frame_w[3], frame_w[0], frame_w[2]

    xs_hit, ys_hit = [], []
    for dy in range(-32, 33, 1):
        py = p_proj[1] + dy
        v = py / h
        for dx in range(-58, 59, 1):
            px = p_proj[0] + dx
            u = px / w
            pt = tl + (tr - tl) * u + (bl - tl) * v
            d = (pt - cam_pos).normalized()
            hit, _, _, _, ob, _ = bpy.context.scene.ray_cast(dg, cam_pos, d)
            if hit and ob and ob.name == eob_name:
                xs_hit.append(px)
                ys_hit.append(py)
    if len(xs_hit) < 4:
        return None
    x0, x1 = float(min(xs_hit)), float(max(xs_hit))
    y0, y1 = float(min(ys_hit)), float(max(ys_hit))
    return {"x0": round(x0, 1), "x1": round(x1, 1), "y0": round(y0, 1), "y1": round(y1, 1),
            "w": round(x1 - x0 + 1.0, 1), "h": round(y1 - y0 + 1.0, 1)}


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
    clear_scene()
    setup_render(BW, BH, bg_srgb=218, ambient_strength=0.16, samples=44 if FULL else 28)
    lights = add_f1_soft_frontal_lights()
    objs = import_head(FILM_GLB, clench=1.0)
    link_dome_sheen_to_head_only(lights, objs)
    cam_front, pL_proj, pR_proj, mpp = setup_front_camera_pupils_aligned(objs, BW, BH)

    raw_front = os.path.join(RAW_DIR, "built_rest_front_700x740.png")
    render_camera(cam_front, raw_front, BW, BH)

    eye_L_box = ray_eye_opening_box(cam_front, "eyeball_R", pL_proj, BW, BH)  # viewer left = Sal right
    eye_R_box = ray_eye_opening_box(cam_front, "eyeball_L", pR_proj, BW, BH)  # viewer right = Sal left

    raw_files = {"front": raw_front}
    wide_w = wide_h = wide_ratio = 0.0

    if not FRONT_ONLY:
        # Closed-lids render (eyeBlinkLeft=1, eyeBlinkRight=1)
        head_sk = objs["head"].data.shape_keys.key_blocks
        head_sk["eyeBlinkLeft"].value = 1.0
        head_sk["eyeBlinkRight"].value = 1.0
        bpy.context.view_layer.update()
        raw_blink = os.path.join(RAW_DIR, "built_blink_front_700x740.png")
        render_camera(cam_front, raw_blink, BW, BH)
        head_sk["eyeBlinkLeft"].value = 0.0
        head_sk["eyeBlinkRight"].value = 0.0

        # Eye-wide ratio check
        head_sk["eyeWideLeft"].value = 1.0
        head_sk["eyeWideRight"].value = 1.0
        bpy.context.view_layer.update()
        wide_L = ray_eye_opening_box(cam_front, "eyeball_R", pL_proj, BW, BH)
        wide_R = ray_eye_opening_box(cam_front, "eyeball_L", pR_proj, BW, BH)
        wide_w = float(np.mean([b["w"] for b in (wide_L, wide_R) if b]))
        wide_h = float(np.mean([b["h"] for b in (wide_L, wide_R) if b]))
        wide_ratio = wide_h / max(wide_w, 1e-6)
        head_sk["eyeWideLeft"].value = 0.0
        head_sk["eyeWideRight"].value = 0.0
        bpy.context.view_layer.update()
        raw_files["blink"] = raw_blink

    if FULL:
        cam_3q = add_look_cam("Cam3Q", (-0.58, -0.84, -0.01), (0.0, 0.0, -0.025), lens=85.0)
        raw_3q = os.path.join(RAW_DIR, "built_3q_left_600x600.png")
        render_camera(cam_3q, raw_3q, 600, 600)

        # M149 pt 7(c): profile raw with the whole head inside the frame with generous margin!
        cam_prof = add_look_cam("CamProf", (-1.18, 0.04, -0.015), (0.0, 0.04, -0.025), lens=85.0)
        raw_prof = os.path.join(RAW_DIR, "built_profile_left_600x600.png")
        render_camera(cam_prof, raw_prof, 600, 600)

        Wc = eval_world_verts(objs["cigar"])
        tip = Wc[np.argmax(Wc[:, 0] - Wc[:, 1])]
        cam_emb = add_look_cam("CamEmber", (tip[0] + 0.11, tip[1] - 0.14, tip[2] - 0.01),
                               (tip[0] - 0.015, tip[1] + 0.015, tip[2]), lens=85.0)
        raw_emb_lit = os.path.join(RAW_DIR, "built_ember_lit_film_600x600.png")
        render_camera(cam_emb, raw_emb_lit, 600, 600)

        for o in list(bpy.context.scene.objects):
            if o.type == "LIGHT":
                o.hide_render = True
        for n in bpy.context.scene.world.node_tree.nodes:
            if n.type == "BACKGROUND":
                n.inputs["Strength"].default_value = 0.0
        raw_emb_off = os.path.join(RAW_DIR, "built_ember_lampout_film_600x600.png")
        render_camera(cam_emb, raw_emb_off, 600, 600)

        # Rough ember lit & lamp-out
        clear_scene()
        setup_render(600, 600, bg_srgb=218, ambient_strength=0.16, samples=36)
        add_f1_soft_frontal_lights()
        objs_r = import_head(ROUGH_GLB, clench=1.0)
        Wcr = eval_world_verts(objs_r["cigar"])
        tip_r = Wcr[np.argmax(Wcr[:, 0] - Wcr[:, 1])]
        cam_emb_r = add_look_cam("CamEmberR", (tip_r[0] + 0.11, tip_r[1] - 0.14, tip_r[2] - 0.01),
                                 (tip_r[0] - 0.015, tip_r[1] + 0.015, tip_r[2]), lens=85.0)
        raw_emb_lit_r = os.path.join(RAW_DIR, "built_ember_lit_rough_600x600.png")
        render_camera(cam_emb_r, raw_emb_lit_r, 600, 600)
        for o in list(bpy.context.scene.objects):
            if o.type == "LIGHT":
                o.hide_render = True
        for n in bpy.context.scene.world.node_tree.nodes:
            if n.type == "BACKGROUND":
                n.inputs["Strength"].default_value = 0.0
        raw_emb_off_r = os.path.join(RAW_DIR, "built_ember_lampout_rough_600x600.png")
        render_camera(cam_emb_r, raw_emb_off_r, 600, 600)

        raw_files.update({
            "three_quarter": raw_3q,
            "profile": raw_prof,
            "ember_lit": raw_emb_lit,
            "ember_lampout": raw_emb_off,
            "ember_lit_rough": raw_emb_lit_r,
            "ember_lampout_rough": raw_emb_off_r,
        })

    out_meta = {
        "ipd_px": round(float(np.hypot(pR_proj[0] - pL_proj[0], pR_proj[1] - pL_proj[1])), 2),
        "pL_proj": [round(pL_proj[0], 2), round(pL_proj[1], 2)],
        "pR_proj": [round(pR_proj[0], 2), round(pR_proj[1], 2)],
        "ray_eye_L": eye_L_box,
        "ray_eye_R": eye_R_box,
        "eye_wide": {"w": round(wide_w, 1), "h": round(wide_h, 1), "ratio": round(wide_ratio, 3)},
        "raw_files": raw_files,
    }
    with open(os.path.join(OUT_DIR, "call241_render_meta.json"), "w") as f:
        json.dump(out_meta, f, indent=2)
    print(f"Rendered to {OUT_DIR} | eyeL={eye_L_box} eyeR={eye_R_box} | eyeWide={out_meta['eye_wide']}")


if __name__ == "__main__":
    main()

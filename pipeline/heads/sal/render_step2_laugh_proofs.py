"""Pass 19 Step 2 proof renderer: laugh & smile at 16 samples from a clean film GLB.

Renders:
  - laugh_side.png          (side view at w=0.5, w=1.0 no-cigar, w=1.0 cigar, beside P1 at one scale)
  - laugh_front.png         (front view at w=0.5, w=1.0 cigar, w=1.0 no-cigar, beside F1 laugh at one scale)
  - laugh_seat_pulse.png    (seat's-eye camera at LP biggest pulse & +/-2 ticks beside F1 laugh)
  - smile_front.png         (front smileMix at w=0.5, w=1.0 cigar, w=1.0 no-cigar, beside F1 laugh)
  - laugh_3q_strip.png      (3/4 view 0, 0.25, 0.5, 0.75, 1.0 no-cigar & cigar rows)
  - blind_laugh_side_pair.png  (blind pair, no pass number, build side laugh vs P1)
  - blind_laugh_front_pair.png (blind pair, no pass number, build front laugh vs F1 laugh)
  - wip/<sha>_laugh_side_vs_p1.png & wip/<sha>_laugh_front_vs_f1.png

Usage:
  blender --background --factory-startup --python \
    pipeline/heads/sal/render_step2_laugh_proofs.py -- \
    <sal-head.film.glb> <out_dir> [--samples 16] [--sha <short_sha>]
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SAL_JSON = os.path.join(REPO, "pipeline", "blender", "sal", "sal.json")
SHOWCASE_JSON = os.path.join(REPO, "config", "showcase.json")
F1_PATH = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
P1_PATH = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")


def _parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    glb_path = argv[0]
    out_dir = argv[1]
    samples = 16
    sha = "wip"
    for i, a in enumerate(argv[2:]):
        if a == "--samples" and i + 3 < len(argv):
            samples = int(argv[i + 3])
        if a == "--sha" and i + 3 < len(argv):
            sha = argv[i + 3]
    return glb_path, out_dir, samples, sha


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
    scene.view_settings.exposure = -0.15

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.76, 0.76, 0.77, 1.0)
        bg.inputs["Strength"].default_value = 0.42

    def add_area(name, loc, target, energy, size, color=(1.0, 0.98, 0.96)):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = Vector(loc)
        d = Vector(target) - Vector(loc)
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        lo.visible_glossy = False
        return lo

    tgt = (0.0, 0.03, -0.02)
    add_area("Key", (0.55, -0.95, 0.48), tgt, 18.0, 0.85, (1.0, 0.96, 0.92))
    add_area("Fill", (-0.65, -0.80, 0.25), tgt, 7.5, 1.05, (0.94, 0.96, 1.0))
    add_area("Rim", (-0.25, 0.85, 0.55), tgt, 9.0, 0.85, (1.0, 0.99, 0.97))
    add_area("Catch", (-0.24, -0.95, 0.30), tgt, 0.6, 0.06, (1.0, 0.99, 0.98))

    cam_d = bpy.data.cameras.new("Cam")
    cam_o = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam_o)
    scene.camera = cam_o
    return scene, cam_o


def _set_camera(cam_o, loc, tgt, lens=120.0, ortho_scale=None, res=(640, 640)):
    scene = bpy.context.scene
    scene.render.resolution_x = res[0]
    scene.render.resolution_y = res[1]
    cam_o.location = Vector(loc)
    d = Vector(tgt) - Vector(loc)
    cam_o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if ortho_scale is not None:
        cam_o.data.type = "ORTHO"
        cam_o.data.ortho_scale = ortho_scale
    else:
        cam_o.data.type = "PERSP"
        cam_o.data.lens = lens


def _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, weights):
    if head_o.data.shape_keys:
        for kb in head_o.data.shape_keys.key_blocks:
            if kb.name != "Basis":
                kb.value = float(weights.get(kb.name, 0.0))
    if cigar_o is not None:
        dx = dy = dz = 0.0
        for k, wt in weights.items():
            if wt and k in ride_m:
                v = ride_m[k]
                # rideM is glTF Y-up (x, y_up, z_front); Blender is (x, -z_front, y_up)
                dx += wt * v[0]
                dy += wt * (-v[2])
                dz += wt * v[1]
        cigar_o.location = Vector((cigar_rest_loc[0] + dx, cigar_rest_loc[1] + dy, cigar_rest_loc[2] + dz))
    bpy.context.view_layer.update()


def _scale_weights(base, factor, keep_cigar_clench=False):
    out = {}
    for k, v in base.items():
        if keep_cigar_clench and k == "sal_cigarClench":
            out[k] = v
        else:
            out[k] = float(v) * factor
    return out


def _compose_sheets(raw_dir, out_dir, sha):
    from PIL import Image, ImageDraw

    f1 = Image.open(F1_PATH).convert("RGB")
    p1 = Image.open(P1_PATH).convert("RGB")
    # F1 top-right panel (laughing): x in [1200, 2400], y in [0, 896]; crop around head
    f1_laugh = f1.crop((1480, 30, 2140, 730))
    # P1 center profile head: x in [1095, 1495], y in [145, 545]
    p1_side = p1.crop((1095, 145, 1495, 545))

    def load(name):
        return Image.open(os.path.join(raw_dir, name)).convert("RGB")

    def strip(panels, labels, out_path, panel_size=(460, 480)):
        pad = 12
        lh = 28 if labels else 0
        cw = len(panels) * panel_size[0] + (len(panels) + 1) * pad
        ch = panel_size[1] + lh + 2 * pad
        c = Image.new("RGB", (cw, ch), (240, 240, 240))
        d = ImageDraw.Draw(c)
        for i, im in enumerate(panels):
            x = pad + i * (panel_size[0] + pad)
            if labels:
                d.text((x, pad), labels[i], fill=(20, 20, 20))
            c.paste(im.resize(panel_size, Image.Resampling.LANCZOS), (x, pad + lh))
        c.save(out_path)

    # 1. laugh_side.png
    strip(
        [load("side_laugh_050.png"), load("side_laugh_100_nocig.png"), load("side_laugh_100_cig.png"), p1_side],
        ["Side laugh 0.5 (no cigar)", "Side laugh 1.0 (no cigar)", "Side laugh 1.0 (cigar)", "P1 reference"],
        os.path.join(out_dir, "laugh_side.png"),
        panel_size=(420, 420),
    )

    # 2. laugh_front.png
    strip(
        [load("front_laugh_050_cig.png"), load("front_laugh_100_cig.png"), load("front_laugh_100_nocig.png"), f1_laugh],
        ["Front laugh 0.5 (cigar)", "Front laugh 1.0 (cigar)", "Front laugh 1.0 (no cigar)", "F1 laugh reference"],
        os.path.join(out_dir, "laugh_front.png"),
        panel_size=(420, 444),
    )

    # 3. laugh_seat_pulse.png (B356: seat's eye at biggest pulse LP & +/-2 ticks beside F1 laugh)
    strip(
        [load("seat_pulse_m2.png"), load("seat_pulse_m1.png"), load("seat_pulse_0.png"), load("seat_pulse_p1.png"), f1_laugh],
        ["Seat eye -2 ticks (0.65x)", "Seat eye -1 tick (0.85x)", "Seat eye LP peak (u0.51)", "Seat eye +1 tick (0.85x)", "F1 laugh reference"],
        os.path.join(out_dir, "laugh_seat_pulse.png"),
        panel_size=(340, 360),
    )

    # 4. smile_front.png
    strip(
        [load("front_smile_050_cig.png"), load("front_smile_100_cig.png"), load("front_smile_100_nocig.png"), f1_laugh],
        ["Front smile 0.5 (cigar)", "Front smile 1.0 (cigar)", "Front smile 1.0 (no cigar)", "F1 reference"],
        os.path.join(out_dir, "smile_front.png"),
        panel_size=(420, 444),
    )

    # 5. laugh_3q_strip.png (2 rows: no cigar & with cigar, 5 steps 0..1)
    pad = 10
    lh = 24
    pw, ph = 300, 316
    cw = 5 * pw + 6 * pad
    ch = 2 * (ph + lh) + 3 * pad
    c = Image.new("RGB", (cw, ch), (240, 240, 240))
    d = ImageDraw.Draw(c)
    steps = ["000", "025", "050", "075", "100"]
    slabels = ["0.00", "0.25", "0.50", "0.75", "1.00"]
    for row, (tag, rlbl) in enumerate([("nocig", "no cigar"), ("cig", "cigar")]):
        y = pad + row * (ph + lh + pad)
        for i, (st, sl) in enumerate(zip(steps, slabels)):
            x = pad + i * (pw + pad)
            d.text((x, y), f"3/4 laugh {sl} ({rlbl})", fill=(20, 20, 20))
            im = load(f"q3_laugh_{st}_{tag}.png").resize((pw, ph), Image.Resampling.LANCZOS)
            c.paste(im, (x, y + lh))
    c.save(os.path.join(out_dir, "laugh_3q_strip.png"))

    # 6. Blind pairs (no pass number!)
    strip(
        [load("side_laugh_100_nocig.png"), p1_side],
        None,
        os.path.join(out_dir, "blind_laugh_side_pair.png"),
        panel_size=(512, 512),
    )
    strip(
        [load("front_laugh_100_cig.png"), f1_laugh],
        None,
        os.path.join(out_dir, "blind_laugh_front_pair.png"),
        panel_size=(512, 540),
    )

    # 7. WIP heartbeat stills named with commit sha
    wip_dir = os.path.join(out_dir, "wip")
    os.makedirs(wip_dir, exist_ok=True)
    strip(
        [load("side_laugh_100_nocig.png"), p1_side],
        [f"{sha} side laugh (no cigar)", "P1 reference"],
        os.path.join(wip_dir, f"{sha}_laugh_side_vs_p1.png"),
        panel_size=(460, 460),
    )
    strip(
        [load("front_laugh_100_cig.png"), f1_laugh],
        [f"{sha} front laugh (cigar)", "F1 laugh reference"],
        os.path.join(wip_dir, f"{sha}_laugh_front_vs_f1.png"),
        panel_size=(460, 486),
    )


def main():
    glb_path, out_dir, samples, sha = _parse_args()
    os.makedirs(out_dir, exist_ok=True)
    raw_dir = "/tmp/p19_step2_raw"
    os.makedirs(raw_dir, exist_ok=True)

    scene, cam_o = _setup_scene(samples)
    bpy.ops.import_scene.gltf(filepath=glb_path)

    head_o = bpy.data.objects.get("head")
    cigar_o = bpy.data.objects.get("cigar")
    ride_m = {k: list(v) for k, v in cigar_o["rideM"].items()} if (cigar_o and "rideM" in cigar_o) else {}
    cigar_rest_loc = tuple(cigar_o.location) if cigar_o else (0.0, 0.0, 0.0)

    with open(SAL_JSON, "r", encoding="utf-8") as f:
        laugh_w = json.load(f)["presets"]["open laugh"]
    with open(SHOWCASE_JSON, "r", encoding="utf-8") as f:
        smile_w = json.load(f)["faces"]["live"]["smileMix"]
    smile_w_cig = dict(smile_w, sal_cigarClench=1.0)

    # LP biggest pulse from tests/look.lip.test.ts
    lp_peak = {
        "mouthSmileLeft": 0.847, "mouthSmileRight": 0.847, "jawOpen": 0.714,
        "cheekSquintLeft": 0.988, "cheekSquintRight": 0.988, "sal_cigarClench": 1.0,
        "mouthFrownLeft": 0.063, "mouthFrownRight": 0.063, "mouthShrugLower": 0.09,
        "mouthUpperUpLeft": 0.51, "mouthUpperUpRight": 0.51,
    }

    front_loc, front_tgt = (0.0, -0.92, -0.025), (0.0, 0.0, -0.038)
    seat_loc, seat_tgt = (0.04, -0.92, 0.055), (0.0, 0.0, -0.042)  # player's seat eye slightly elevated
    side_loc, side_tgt = (-1.15, 0.04, -0.036), (0.0, 0.04, -0.036)  # right profile facing RIGHT (matches P1)
    q3_loc, q3_tgt = (-0.56, -0.82, -0.015), (0.0, 0.0, -0.040)

    def render(fname):
        scene.render.filepath = os.path.join(raw_dir, fname)
        bpy.ops.render.render(write_still=True)

    # Side laugh views (ortho P1 framing)
    _set_camera(cam_o, side_loc, side_tgt, ortho_scale=0.33, res=(512, 512))
    cigar_o.hide_render = True
    _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, _scale_weights(laugh_w, 0.5))
    render("side_laugh_050.png")
    _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, laugh_w)
    render("side_laugh_100_nocig.png")
    cigar_o.hide_render = False
    render("side_laugh_100_cig.png")

    # Front laugh views
    _set_camera(cam_o, front_loc, front_tgt, lens=120.0, res=(540, 572))
    cigar_o.hide_render = False
    _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, _scale_weights(laugh_w, 0.5, keep_cigar_clench=True))
    render("front_laugh_050_cig.png")
    _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, laugh_w)
    render("front_laugh_100_cig.png")
    cigar_o.hide_render = True
    render("front_laugh_100_nocig.png")

    # Seat-eye pulse views (B356)
    _set_camera(cam_o, seat_loc, seat_tgt, lens=110.0, res=(540, 572))
    cigar_o.hide_render = False
    for fname, fac in [("seat_pulse_m2.png", 0.65), ("seat_pulse_m1.png", 0.85), ("seat_pulse_0.png", 1.0), ("seat_pulse_p1.png", 0.85)]:
        _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, _scale_weights(lp_peak, fac, keep_cigar_clench=True))
        render(fname)

    # Front smile views
    _set_camera(cam_o, front_loc, front_tgt, lens=120.0, res=(540, 572))
    cigar_o.hide_render = False
    _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, _scale_weights(smile_w_cig, 0.5, keep_cigar_clench=True))
    render("front_smile_050_cig.png")
    _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, smile_w_cig)
    render("front_smile_100_cig.png")
    cigar_o.hide_render = True
    _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, smile_w)
    render("front_smile_100_nocig.png")

    # 3/4 strip 0..1 in 5 steps (no cigar & cigar)
    _set_camera(cam_o, q3_loc, q3_tgt, lens=115.0, res=(420, 444))
    for fac, st in [(0.0, "000"), (0.25, "025"), (0.5, "050"), (0.75, "075"), (1.0, "100")]:
        cigar_o.hide_render = True
        _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, _scale_weights(laugh_w, fac))
        render(f"q3_laugh_{st}_nocig.png")
        cigar_o.hide_render = False
        _apply_weights(head_o, cigar_o, cigar_rest_loc, ride_m, _scale_weights(laugh_w, fac, keep_cigar_clench=True))
        render(f"q3_laugh_{st}_cig.png")

    try:
        _compose_sheets(raw_dir, out_dir, sha)
    except ImportError:
        print("PIL unavailable in Blender python; run system python3 to compose sheets from", raw_dir)
    print("DONE Step 2 proofs in", out_dir)


if __name__ == "__main__":
    main()

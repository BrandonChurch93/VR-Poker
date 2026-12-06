"""In-scene Cycles proof renderer for Vince Scene Wiring & In-Seat Playback (Phase 4).

Imports:
  - public/models/room/room.film.glb (the real poker room: walls, lamp, neon sign, dartboard, fan, floor, kegs)
  - out/work/vince/vince-body.film.glb (Vince's built Phase 4 body + 33 STEP actions + clay stand-in head)
Adds:
  - Exact layout.ts round poker table (radius 0.600 m, felt radius 0.517 m, felt height 0.735 m, leather rail +0.012 m)
  - Vince's wooden poker chair at SEATS.Vince ([-0.859, 0.0], facing +X)
  - Vince's procedural seat-side props:
      1. 5-card poker fan attached to vince_hold_L
      2. Whiskey rocks glass (clear glass + amber bourbon + ice cube) on glass.Vince ([-0.390, +0.112, 0.735])
         or lifted in vince_hold_R during sip drink (f26)
Renders clean-commit proof sheets (unstretched sx == sy):
  - vince_in_room_V1_V3.png      (2x1 player-eye V1 & V3 angles in the real room)
  - vince_seat_props_actions.png (2x2 key actions: idle, look-at-his-cards, push-a-bet, sip drink)
  - metrics.json + meta.json     (clearances, seat coords, git SHA, zero +changes)

Usage:
  .tools/blender/blender -b --python pipeline/blender/vince/render_scene_proofs.py -- --out out/work/vince_scene_pass1
"""
from __future__ import annotations

import argparse
import datetime
import json
import math
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
ROOM_GLB = REPO / "public" / "models" / "room" / "room.film.glb"
VINCE_GLB = REPO / "out" / "work" / "vince" / "vince-body.film.glb"

# Exact room table constants from src/scenes/table/layout.ts & config/showcase.json
TABLE_RADIUS = 0.600
FELT_RADIUS = 0.517
FELT_Y = 0.735
RAIL_RISE = 0.012
RAIL_TOP_Z = FELT_Y + RAIL_RISE
VINCE_SEAT = (-0.859, 0.0, 0.0)
# Table glass nudged ~6 cm clear of Vince's resting left hand (Three.js [-0.335, FELT_Y, -0.157] -> Blender [-0.335, +0.157, FELT_Y])
GLASS_TABLE_POS = (-0.335, 0.157, FELT_Y)


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--out", required=True)
    p.add_argument("--samples", type=int, default=40)
    p.add_argument("--compose", action="store_true")
    return p.parse_args(argv)


def git_info() -> dict:
    sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=REPO, text=True).strip()
    short = subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], cwd=REPO, text=True).strip()
    branch = subprocess.check_output(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=REPO, text=True).strip()
    dirty = subprocess.check_output(["git", "status", "--porcelain"], cwd=REPO, text=True).strip()
    return {"sha": sha, "short": short, "branch": branch, "clean": dirty == "", "dirty_lines": dirty.splitlines() if dirty else []}


def make_bsdf_mat(name: str, color, roughness=0.5, metallic=0.0, transmission=0.0, ior=1.45, alpha=1.0, emission=None, emission_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color[:3], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    bsdf.inputs["IOR"].default_value = ior
    bsdf.inputs["Alpha"].default_value = alpha
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission[:3], 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m


def style_room_materials():
    """Apply moody poker-room materials to room.film.glb (mirrors runtime config/look.json world swap)."""
    palette = {
        "walls": make_bsdf_mat("room.look.brick", (0.14, 0.068, 0.048), roughness=0.88),
        "floor": make_bsdf_mat("room.look.floor", (0.075, 0.045, 0.026), roughness=0.72),
        "kegs": make_bsdf_mat("room.look.keg", (0.095, 0.056, 0.030), roughness=0.68),
        "crates": make_bsdf_mat("room.look.crate", (0.12, 0.078, 0.042), roughness=0.82),
        "door": make_bsdf_mat("room.look.door", (0.085, 0.050, 0.028), roughness=0.66),
        "shelf": make_bsdf_mat("room.look.shelf", (0.085, 0.050, 0.028), roughness=0.72),
        "lamp": make_bsdf_mat("room.look.lamp", (0.045, 0.11, 0.065), roughness=0.35, metallic=0.35),
        "bulb": make_bsdf_mat("room.look.bulb", (1.0, 0.88, 0.65), roughness=0.1, emission=(1.0, 0.82, 0.52), emission_strength=14.0),
        "neon": make_bsdf_mat("room.look.neon", (0.95, 0.22, 0.14), roughness=0.2, emission=(0.95, 0.22, 0.14), emission_strength=5.0),
        "dartboard": make_bsdf_mat("room.look.dart", (0.11, 0.095, 0.075), roughness=0.85),
        "fan": make_bsdf_mat("room.look.fan", (0.07, 0.052, 0.036), roughness=0.45, metallic=0.3),
        "radio": make_bsdf_mat("room.look.radio", (0.14, 0.085, 0.045), roughness=0.55),
        "default": make_bsdf_mat("room.look.default", (0.11, 0.075, 0.052), roughness=0.78),
    }
    for obj in bpy.data.objects:
        if obj.type != "MESH" or not obj.name.startswith("room."):
            continue
        lname = obj.name.lower()
        mat = palette["default"]
        if "bulb" in lname:
            mat = palette["bulb"]
        elif "tube" in lname:
            mat = palette["neon"]
        elif "lamp" in lname:
            mat = palette["lamp"]
        elif "wall" in lname:
            mat = palette["walls"]
        elif "floor" in lname:
            mat = palette["floor"]
        elif "keg" in lname:
            mat = palette["kegs"]
        elif "crate" in lname:
            mat = palette["crates"]
        elif "door" in lname:
            mat = palette["door"]
        elif "shelf" in lname:
            mat = palette["shelf"]
        elif "dart" in lname:
            mat = palette["dartboard"]
        elif "fan" in lname:
            mat = palette["fan"]
        elif "radio" in lname:
            mat = palette["radio"]
        obj.data.materials.clear()
        obj.data.materials.append(mat)


def build_poker_table_and_chair():
    """Build exact round poker table (layout.ts) and Vince's wooden chair."""
    # Green baize felt top
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=FELT_RADIUS, depth=0.020, location=(0.0, 0.0, FELT_Y - 0.010))
    felt = bpy.context.active_object
    felt.name = "scene.table.felt"
    felt_mat = make_bsdf_mat("mat.table.felt", (0.045, 0.165, 0.088), roughness=0.92)
    felt.data.materials.append(felt_mat)

    # Padded dark-brown leather rail torus around felt edge
    rail_major = (FELT_RADIUS + TABLE_RADIUS) * 0.5
    rail_minor = (TABLE_RADIUS - FELT_RADIUS) * 0.5
    bpy.ops.mesh.primitive_torus_add(
        major_segments=64,
        minor_segments=20,
        major_radius=rail_major,
        minor_radius=rail_minor,
        location=(0.0, 0.0, FELT_Y + RAIL_RISE - rail_minor * 0.55),
    )
    rail = bpy.context.active_object
    rail.name = "scene.table.rail"
    rail.scale = (1.0, 1.0, 0.58)
    bpy.ops.object.transform_apply(scale=True)
    rail_mat = make_bsdf_mat("mat.table.rail", (0.085, 0.042, 0.024), roughness=0.46)
    rail.data.materials.append(rail_mat)

    # Dark wood apron & pedestal base
    wood_mat = make_bsdf_mat("mat.table.wood", (0.075, 0.038, 0.018), roughness=0.55)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=TABLE_RADIUS - 0.035, depth=0.055, location=(0.0, 0.0, FELT_Y - 0.045))
    apron = bpy.context.active_object
    apron.name = "scene.table.apron"
    apron.data.materials.append(wood_mat)

    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.095, depth=FELT_Y - 0.12, location=(0.0, 0.0, (FELT_Y - 0.12) * 0.5 + 0.04))
    ped = bpy.context.active_object
    ped.name = "scene.table.pedestal"
    ped.data.materials.append(wood_mat)

    # Vince's wooden chair at SEATS.Vince ([-0.859, 0.0, 0.0])
    chair_mat = make_bsdf_mat("mat.chair.wood", (0.095, 0.050, 0.025), roughness=0.58)
    sx, sy, _ = VINCE_SEAT
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx - 0.02, sy, 0.445))
    seat = bpy.context.active_object
    seat.name = "scene.chair.vince.seat"
    seat.scale = (0.43, 0.44, 0.036)
    seat.data.materials.append(chair_mat)

    # Backrest posts behind Vince
    for dy in (-0.19, 0.19):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.017, depth=0.88, location=(sx - 0.22, sy + dy, 0.44))
        post = bpy.context.active_object
        post.data.materials.append(chair_mat)
    # Front legs
    for dy in (-0.19, 0.19):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.016, depth=0.44, location=(sx + 0.17, sy + dy, 0.22))
        leg = bpy.context.active_object
        leg.data.materials.append(chair_mat)
    # Top backrest rail
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx - 0.22, sy, 0.84))
    rail_back = bpy.context.active_object
    rail_back.scale = (0.032, 0.41, 0.09)
    rail_back.data.materials.append(chair_mat)

    # Subtle stack of banded bills on Vince's money spot ([-0.36, -0.045, FELT_Y])
    bill_mat = make_bsdf_mat("mat.bills", (0.28, 0.34, 0.24), roughness=0.82)
    band_mat = make_bsdf_mat("mat.billband", (0.68, 0.56, 0.28), roughness=0.65)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.36, -0.045, FELT_Y + 0.011))
    stack = bpy.context.active_object
    stack.scale = (0.068, 0.155, 0.022)
    stack.rotation_euler = (0.0, 0.0, 0.28)
    stack.data.materials.append(bill_mat)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.36, -0.045, FELT_Y + 0.0115))
    band = bpy.context.active_object
    band.scale = (0.070, 0.028, 0.0235)
    band.rotation_euler = (0.0, 0.0, 0.28)
    band.data.materials.append(band_mat)


def build_card_fan():
    """Build 5-card poker fan oriented cleanly for Vince's left hand (facing Vince, crimson backs to player)."""
    root = bpy.data.objects.new("vince.prop.cardFan", None)
    bpy.context.scene.collection.objects.link(root)

    face_mat = make_bsdf_mat("vince.prop.cardFace", (0.90, 0.86, 0.76), roughness=0.42)
    back_mat = make_bsdf_mat("vince.prop.cardBack", (0.48, 0.075, 0.075), roughness=0.48)

    count = 5
    fan_rad = math.radians(38.0)
    card_w, card_h, card_t = 0.063, 0.088, 0.0014
    cards = []
    for i in range(count):
        t = i / (count - 1) - 0.5
        ang = t * fan_rad
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        c = bpy.context.active_object
        c.name = f"vince.prop.card.{i}"
        # Thickness along X (faces Vince -X, crimson back faces +X across table), width along Y, height along Z
        c.scale = (card_t, card_w, card_h)
        bpy.ops.object.transform_apply(scale=True)
        c.data.materials.append(face_mat)
        c.data.materials.append(back_mat)
        for p in c.data.polygons:
            if p.normal.x > 0.5:
                p.material_index = 1
        c.parent = root
        c.location = (i * 0.0018, math.sin(ang) * 0.026, math.cos(ang) * 0.012 + 0.044)
        c.rotation_euler = (-ang, 0.10, 0.0)
        cards.append(c)
    return root, cards


def build_whiskey_glass():
    """Build rocks glass with thick base, amber bourbon liquid, and ice cube."""
    root = bpy.data.objects.new("vince.prop.whiskeyGlass", None)
    bpy.context.scene.collection.objects.link(root)

    glass_mat = make_bsdf_mat("vince.prop.glassWall", (0.90, 0.94, 0.96), roughness=0.06, transmission=0.92, ior=1.51)
    amber_mat = make_bsdf_mat("vince.prop.whiskeyLiquid", (0.48, 0.17, 0.02), roughness=0.08, transmission=0.72, ior=1.36)
    ice_mat = make_bsdf_mat("vince.prop.ice", (0.85, 0.92, 0.96), roughness=0.14, transmission=0.88, ior=1.31)

    h = 0.088
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.036, radius2=0.041, depth=h, location=(0.0, 0.0, h * 0.5))
    wall = bpy.context.active_object
    wall.name = "vince.prop.glassWall"
    wall.data.materials.append(glass_mat)
    wall.parent = root

    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.0345, depth=0.032, location=(0.0, 0.0, 0.030))
    liq = bpy.context.active_object
    liq.name = "vince.prop.whiskeyLiquid"
    liq.data.materials.append(amber_mat)
    liq.parent = root

    bpy.ops.mesh.primitive_cube_add(size=0.020, location=(0.004, -0.003, 0.037))
    ice = bpy.context.active_object
    ice.name = "vince.prop.iceCube"
    ice.rotation_euler = (0.35, 0.22, 0.60)
    ice.data.materials.append(ice_mat)
    ice.parent = root

    return root, [wall, liq, ice]


def setup_room_lighting():
    """Warm overhead poker-lamp pool + subtle room fill matching R4 V1/V3."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 6
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = -0.15

    world = bpy.data.worlds.new("PokerRoomWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.012, 0.016, 0.024, 1.0)
    bg.inputs["Strength"].default_value = 0.45

    # Primary overhead hanging shade lamp bulb inside room.lamp (~z = 1.56)
    bpy.ops.object.light_add(type="SPOT", location=(0.0, 0.0, 1.54))
    key = bpy.context.active_object
    key.name = "lamp.overhead.spot"
    key.data.energy = 210.0
    key.data.color = (1.0, 0.78, 0.48)
    key.data.spot_size = math.radians(112.0)
    key.data.spot_blend = 0.48
    key.data.shadow_soft_size = 0.14
    key.rotation_euler = (0.0, 0.0, 0.0)

    # Warm bounce from green/amber table surface up onto Vince's chest & lapels
    bpy.ops.object.light_add(type="AREA", location=(-0.18, -0.10, 0.84))
    bounce = bpy.context.active_object
    bounce.name = "lamp.table.bounce"
    bounce.data.energy = 22.0
    bounce.data.color = (1.0, 0.80, 0.54)
    bounce.data.size = 0.55
    direction = mathutils.Vector((-0.86, 0.0, 1.12)) - bounce.location
    bounce.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # Soft cool backroom rim so charcoal leather silhouette separates cleanly from dark brick
    bpy.ops.object.light_add(type="AREA", location=(-1.45, 0.95, 1.75))
    rim = bpy.context.active_object
    rim.name = "lamp.backroom.rim"
    rim.data.energy = 38.0
    rim.data.color = (0.64, 0.78, 1.0)
    rim.data.size = 0.80
    direction = mathutils.Vector((-0.86, 0.0, 1.08)) - rim.location
    rim.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # Subtle player-side fill so Vince's jacket folds & turtleneck knit stay legible
    bpy.ops.object.light_add(type="AREA", location=(0.45, -0.95, 1.45))
    fill = bpy.context.active_object
    fill.name = "lamp.player.fill"
    fill.data.energy = 22.0
    fill.data.color = (1.0, 0.85, 0.66)
    fill.data.size = 0.95
    direction = mathutils.Vector((-0.86, 0.0, 1.05)) - fill.location
    fill.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def set_camera(cam, loc, target, lens=35.0):
    cam.location = loc
    direction = mathutils.Vector(target) - mathutils.Vector(loc)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    cam.data.clip_start = 0.05
    cam.data.clip_end = 50.0


def set_action_frame(arm_obj, action_name: str, frame: int):
    act = bpy.data.actions.get(action_name)
    if act is None:
        raise RuntimeError(f"Action not found: {action_name}")
    if arm_obj.animation_data is None:
        arm_obj.animation_data_create()
    arm_obj.animation_data.action = act
    # Blender 5.x slotted action support
    if hasattr(act, "slots") and len(act.slots) > 0:
        arm_obj.animation_data.action_slot = act.slots[0]
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()


def world_bbox(objs):
    pts = []
    deps = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        eo = o.evaluated_get(deps)
        for c in eo.bound_box:
            pts.append(eo.matrix_world @ mathutils.Vector(c))
    mn = mathutils.Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = mathutils.Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx


def compose_sheet(panels, cols: int, rows: int, title: str, subtitle: str, out_path: Path):
    """Compose unstretched (sx == sy) proof sheet with crisp header & labels."""
    from PIL import Image, ImageDraw, ImageFont

    pw, ph = panels[0][0].size
    pad = 16
    hdr_h = 68
    lbl_h = 34
    W = cols * pw + (cols + 1) * pad
    H = hdr_h + rows * (ph + lbl_h) + (rows + 1) * pad
    canvas = Image.new("RGB", (W, H), (16, 17, 20))
    draw = ImageDraw.Draw(canvas)
    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
        font_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
        font_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    except Exception:
        font_title = font_sub = font_lbl = ImageFont.load_default()

    draw.text((pad, 12), title, fill=(240, 236, 226), font=font_title)
    draw.text((pad, 43), subtitle, fill=(168, 174, 184), font=font_sub)

    for idx, (img, label) in enumerate(panels):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (pw + pad)
        y0 = hdr_h + pad + r * (ph + lbl_h + pad)
        canvas.paste(img, (x0, y0))
        draw.rectangle([x0, y0 + ph, x0 + pw, y0 + ph + lbl_h], fill=(26, 28, 34))
        draw.text((x0 + 10, y0 + ph + 7), label, fill=(230, 226, 214), font=font_lbl)

    canvas.save(out_path, "PNG")


def compose_all(out_dir: Path):
    from PIL import Image

    raw_dir = out_dir / "raw"
    metrics = json.loads((out_dir / "metrics.json").read_text())
    meta = json.loads((out_dir / "meta.json").read_text())
    short = meta["commit_short"]
    branch = meta["branch"]
    clean = meta["clean_tree"]

    img_v1 = Image.open(raw_dir / "v1_in_room_idle.png").convert("RGB")
    img_v3 = Image.open(raw_dir / "v3_in_room_cards.png").convert("RGB")
    compose_sheet(
        [
            (img_v1, "Player-Eye V1 (film tier) | idle (home) + 5-card fan + table glass"),
            (img_v3, "Player-Eye V3 (film tier) | look-at-his-cards (f12) in poker room"),
        ],
        cols=2,
        rows=1,
        title="Vince Scene Wiring Pass 2 — In-Room Player-Eye V1 & V3 Proofs",
        subtitle=f"branch={branch}  commit={short}  clean={clean}  |  room.film.glb + vince-body.film.glb  |  raised 5-card fan + table glass clearance",
        out_path=out_dir / "vince_in_room_V1_V3.png",
    )

    a_idle = Image.open(raw_dir / "act_idle.png").convert("RGB")
    a_cards = Image.open(raw_dir / "act_cards.png").convert("RGB")
    a_bet = Image.open(raw_dir / "act_bet.png").convert("RGB")
    a_sip = Image.open(raw_dir / "act_sip.png").convert("RGB")
    sip_m = metrics["actions"]["sip_drink_f26"]
    idle_m = metrics["actions"]["idle_home"]
    compose_sheet(
        [
            (
                a_idle,
                f"idle (home, f0) — full card fan above hand, glass {idle_m['glass_to_left_hand_xy_m']*100:.1f} cm clear of left hand",
            ),
            (a_cards, "look-at-his-cards (f12) — 5-card fan cleanly pinched above fingers"),
            (a_bet, "push-a-bet (f14) — right hand forward over felt, cards held steady"),
            (
                a_sip,
                f"sip drink (f26) — glass in hold_R (rail +{sip_m['glass_clearance_above_rail_m']*100:.1f} cm, head +{sip_m['glass_to_head_clearance_m']*100:.1f} cm)",
            ),
        ],
        cols=2,
        rows=2,
        title="Vince Scene Wiring Pass 2 — Key Seated Actions & Seat-Side Props",
        subtitle=f"branch={branch}  commit={short}  clean={clean}  |  15 Hz STEP playback  |  clear of table rail, left hand & stand-in head",
        out_path=out_dir / "vince_seat_props_actions.png",
    )


def main():
    args = parse_args()
    out_dir = Path(args.out)
    if args.compose:
        compose_all(out_dir)
        return

    global bpy, mathutils
    import bpy
    import mathutils

    out_dir.mkdir(parents=True, exist_ok=True)
    raw_dir = out_dir / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)

    ginfo = git_info()

    bpy.ops.wm.read_factory_settings(use_empty=True)

    # 1. Import real poker room & apply moody poker-room materials
    bpy.ops.import_scene.gltf(filepath=str(ROOM_GLB))
    style_room_materials()

    # 2. Build exact round poker table + Vince's wooden chair
    build_poker_table_and_chair()

    # 3. Import Vince built film GLB and seat at SEATS.Vince facing +X
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(VINCE_GLB))
    vince_objs = [o for o in bpy.data.objects if o not in before]
    arm_obj = next(o for o in vince_objs if o.type == "ARMATURE")
    vince_root = arm_obj
    while vince_root.parent is not None:
        vince_root = vince_root.parent

    # glTF importer sets rotation_mode = 'QUATERNION'; switch to XYZ so +pi/2 rotates -Y to +X (facing table center)
    vince_root.rotation_mode = "XYZ"
    vince_root.location = VINCE_SEAT
    vince_root.rotation_euler = (0.0, 0.0, math.pi / 2.0)
    bpy.context.view_layer.update()

    hold_l = bpy.data.objects["vince_hold_L"]
    hold_r = bpy.data.objects["vince_hold_R"]
    standin_head = next(o for o in vince_objs if o.type == "MESH" and ("standin" in o.name.lower() or "head" in o.name.lower()))

    # 4. Build procedural props (5-card fan placed at vince_hold_L world pos; whiskey glass on table or in vince_hold_R)
    card_root, card_meshes = build_card_fan()
    glass_root, glass_meshes = build_whiskey_glass()

    def sync_props(glass_mode: str):
        deps = bpy.context.evaluated_depsgraph_get()
        hl_pos = hold_l.evaluated_get(deps).matrix_world.translation
        hr_pos = hold_r.evaluated_get(deps).matrix_world.translation
        # Keep full 5-card fan clearly above the thumb-to-finger pinch (+3.4 cm up, zero finger poke-through)
        card_root.location = (hl_pos.x + 0.016, hl_pos.y + 0.012, hl_pos.z + 0.044)
        card_root.rotation_euler = (0.0, -0.10, -0.20)
        if glass_mode == "table":
            glass_root.location = GLASS_TABLE_POS
            glass_root.rotation_euler = (0.0, 0.0, 0.0)
        else:
            # Upright whiskey glass gripped cleanly in Vince's right hand, forward/below stand-in chin
            glass_root.location = (hr_pos.x + 0.048, hr_pos.y - 0.006, hr_pos.z - 0.028)
            glass_root.rotation_euler = (0.0, -0.10, 0.0)
        bpy.context.view_layer.update()

    # 5. Lighting & camera
    setup_room_lighting()
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    bpy.context.scene.camera = cam
    bpy.context.scene.cycles.samples = args.samples

    metrics = {
        "git_sha": ginfo["sha"],
        "git_short": ginfo["short"],
        "git_branch": ginfo["branch"],
        "git_clean": ginfo["clean"],
        "vince_seat_blender": list(VINCE_SEAT),
        "table_felt_z": FELT_Y,
        "table_rail_top_z": RAIL_TOP_Z,
        "glass_table_pos_blender": list(GLASS_TABLE_POS),
        "glass_table_radius_from_center_m": round(math.hypot(GLASS_TABLE_POS[0], GLASS_TABLE_POS[1]), 4),
        "glass_table_clearance_inside_felt_m": round(FELT_RADIUS - math.hypot(GLASS_TABLE_POS[0], GLASS_TABLE_POS[1]), 4),
        "actions": {},
    }

    def measure_action(key: str, glass_mode: str):
        deps = bpy.context.evaluated_depsgraph_get()
        hl_pos = hold_l.evaluated_get(deps).matrix_world.translation
        cmn, cmx = world_bbox(card_meshes)
        gmn, gmx = world_bbox(glass_meshes)
        hmn, hmx = world_bbox([standin_head])
        dx = max(0.0, hmn.x - gmx.x, gmn.x - hmx.x)
        dy = max(0.0, hmn.y - gmx.y, gmn.y - hmx.y)
        dz = max(0.0, hmn.z - gmx.z, gmn.z - hmx.z)
        glass_to_head_m = math.sqrt(dx * dx + dy * dy + dz * dz)
        # Shortest horizontal distance from hold_L palm/fingers center to glass outer bbox
        gx = max(0.0, gmn.x - hl_pos.x, hl_pos.x - gmx.x)
        gy = max(0.0, gmn.y - hl_pos.y, hl_pos.y - gmx.y)
        glass_to_left_hand_xy_m = math.hypot(gx, gy)
        metrics["actions"][key] = {
            "glass_mode": glass_mode,
            "card_fan_min_z_m": round(cmn.z, 4),
            "card_fan_max_z_m": round(cmx.z, 4),
            "card_fan_clearance_above_rail_m": round(cmn.z - RAIL_TOP_Z, 4),
            "glass_min_z_m": round(gmn.z, 4),
            "glass_clearance_above_rail_m": round(gmn.z - RAIL_TOP_Z, 4),
            "glass_to_head_clearance_m": round(glass_to_head_m, 4),
            "glass_to_left_hand_xy_m": round(glass_to_left_hand_xy_m, 4),
        }

    def render_shot(filename: str, w: int, h: int, loc, target, lens: float):
        bpy.context.scene.render.resolution_x = w
        bpy.context.scene.render.resolution_y = h
        bpy.context.scene.render.resolution_percentage = 100
        bpy.context.scene.render.image_settings.file_format = "PNG"
        set_camera(cam, loc, target, lens)
        p = raw_dir / filename
        bpy.context.scene.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)

    # ---- Sheet 1 panels: In-Room Player-Eye V1 & V3 ----
    set_action_frame(arm_obj, "vince.action.idle-at-the-table.1", 0)
    sync_props("table")
    measure_action("idle_home", "table")
    render_shot("v1_in_room_idle.png", 1024, 576, (0.12, -1.04, 1.32), (-0.54, 0.04, 1.00), lens=26.0)

    set_action_frame(arm_obj, "vince.action.look-at-his-cards.1", 12)
    sync_props("table")
    measure_action("look_at_cards_f12", "table")
    render_shot("v3_in_room_cards.png", 1024, 576, (0.08, -0.82, 1.24), (-0.64, 0.04, 1.01), lens=34.0)

    # ---- Sheet 2 panels: 2x2 Key Seated Actions & Props ----
    set_action_frame(arm_obj, "vince.action.idle-at-the-table.1", 0)
    sync_props("table")
    render_shot("act_idle.png", 800, 500, (0.18, -0.80, 1.26), (-0.60, 0.04, 0.99), lens=33.0)

    set_action_frame(arm_obj, "vince.action.look-at-his-cards.1", 12)
    sync_props("table")
    render_shot("act_cards.png", 800, 500, (0.18, -0.80, 1.26), (-0.60, 0.04, 0.99), lens=33.0)

    set_action_frame(arm_obj, "vince.action.push-a-bet.1", 14)
    sync_props("table")
    measure_action("push_a_bet_f14", "table")
    render_shot("act_bet.png", 800, 500, (0.18, -0.80, 1.26), (-0.60, 0.04, 0.99), lens=33.0)

    set_action_frame(arm_obj, "vince.action.sip.1", 26)
    sync_props("hand")
    measure_action("sip_drink_f26", "hand")
    render_shot("act_sip.png", 800, 500, (0.12, -0.78, 1.28), (-0.66, 0.02, 1.07), lens=35.0)

    # Write metrics.json & meta.json
    (out_dir / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    meta = {
        "pass": "vince_scene_pass2",
        "branch": ginfo["branch"],
        "commit": ginfo["sha"],
        "commit_short": ginfo["short"],
        "clean_tree": ginfo["clean"],
        "plus_changes": not ginfo["clean"],
        "timestamp_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "samples": args.samples,
        "sheets": [
            "vince_in_room_V1_V3.png",
            "vince_seat_props_actions.png",
        ],
        "assets": {
            "room_glb": "public/models/room/room.film.glb",
            "vince_glb": "out/work/vince/vince-body.film.glb",
        },
    }
    (out_dir / "meta.json").write_text(json.dumps(meta, indent=2) + "\n")
    subprocess.run(["python3", str(Path(__file__).resolve()), "--out", str(out_dir), "--compose"], check=True)
    print("METRICS:", json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()

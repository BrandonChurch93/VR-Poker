#!/usr/bin/env python3
"""M150 unchanged-light separation check (committed on branch; zero /tmp/ dependencies).

Renders the built Sal head (skin roughness=0.80, coat=0.0) under the unchanged Pass 2
high-energy directional studio key light so skin-shader changes vs bench-light changes
are measured separately, and writes both the raw PNG and m150_sep.json to <out_dir>/m150_sep/.

Usage:
  .tools/blender/blender --background --factory-startup \
    --python pipeline/blender/look/m150_separation.py -- \
    <sal-head.film.glb> <out_dir>
"""
import json
import os
import sys
import numpy as np
import bpy
from mathutils import Vector


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_cycles(samples=40, bg_srgb=0.855):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0
    bg_lin = ((bg_srgb + 0.055) / 1.055) ** 2.4
    w = bpy.data.worlds.new("W")
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (bg_lin, bg_lin, bg_lin, 1.0)
    bg.inputs["Strength"].default_value = 1.0


def import_head(glb_path, clench=1.0):
    bpy.ops.import_scene.gltf(filepath=glb_path)
    objs = {}
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            objs[o.name.split(".")[0]] = o
    head = objs["head"]
    if head.data.shape_keys:
        kb = head.data.shape_keys.key_blocks
        for k in kb:
            k.value = 0.0
        if "sal_cigarClench" in kb:
            kb["sal_cigarClench"].value = clench
    bpy.context.view_layer.update()
    return objs


def fix_skin_matte(objs):
    """Apply the exact Pass 4/5 matte clay skin shader (roughness=0.80, coat=0.0)."""
    head = objs["head"]
    for mat in head.data.materials:
        if not mat or not mat.use_nodes:
            continue
        nt = mat.node_tree
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        bsdf.inputs["Roughness"].default_value = 0.80
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.0


def setup_unchanged_pass2_lights():
    """Unchanged Pass 2 directional bench rig (high-contrast bright key from viewer-right)."""
    sc = bpy.context.scene
    for o in list(sc.objects):
        if o.type == "LIGHT":
            bpy.data.objects.remove(o, do_unlink=True)

    def add_area(name, loc, target, energy, size, shape="DISK", color=(1.0, 0.985, 0.965)):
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

    add_area("Key_P2", (0.78, -0.92, 0.72), (0.0, 0.0, -0.02), energy=52.0, size=0.62, shape="DISK")
    fill = add_area("Fill_P2", (-0.85, -0.90, 0.25), (0.0, 0.0, 0.0), energy=3.5, size=1.40, shape="DISK", color=(0.95, 0.97, 1.0))
    fill.visible_glossy = False


def set_camera(loc, target, lens=155.0, res=(700, 740)):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new("CamFront")
    cd.lens = lens
    cd.sensor_width = 36.0
    cd.clip_start = 0.01
    cd.clip_end = 50.0
    ob = bpy.data.objects.new("CamFront", cd)
    sc.collection.objects.link(ob)
    ob.location = loc
    direction = Vector(target) - Vector(loc)
    ob.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    sc.camera = ob
    sc.render.resolution_x = res[0]
    sc.render.resolution_y = res[1]
    sc.render.resolution_percentage = 100


def rgb_to_lab_mean(rgb):
    s = rgb.astype(np.float64) / 255.0
    lin = np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
    X = lin[..., 0] * 0.4124564 + lin[..., 1] * 0.3575761 + lin[..., 2] * 0.1804375
    Y = lin[..., 0] * 0.2126729 + lin[..., 1] * 0.7151522 + lin[..., 2] * 0.0721750
    Z = lin[..., 0] * 0.0193339 + lin[..., 1] * 0.1191920 + lin[..., 2] * 0.9503041

    def f(t):
        return np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16.0 / 116.0)

    fx, fy, fz = f(X / 0.95047), f(Y / 1.0), f(Z / 1.08883)
    return [
        round(float((116.0 * fy - 16.0).mean()), 1),
        round(float((500.0 * (fx - fy)).mean()), 1),
        round(float((200.0 * (fy - fz)).mean()), 1),
    ]


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    if len(argv) < 2:
        raise SystemExit("Usage: m150_separation.py -- <sal-head.film.glb> <out_dir>")
    film_glb = os.path.abspath(argv[0])
    out_dir = os.path.abspath(argv[1])
    sep_dir = os.path.join(out_dir, "m150_sep")
    os.makedirs(sep_dir, exist_ok=True)

    clear_scene()
    setup_cycles(samples=40, bg_srgb=0.855)
    objs = import_head(film_glb, clench=1.0)
    fix_skin_matte(objs)
    setup_unchanged_pass2_lights()

    # Exact same front camera as call241_bench.py
    head = objs["head"]
    deps = bpy.context.evaluated_depsgraph_get()
    eo = head.evaluated_get(deps)
    me = eo.to_mesh()
    co = np.empty(len(me.vertices) * 3, dtype=np.float64)
    me.vertices.foreach_get("co", co)
    eo.to_mesh_clear()
    verts = co.reshape(-1, 3)
    mw = np.array(head.matrix_world, dtype=np.float64)
    wverts = verts @ mw[:3, :3].T + mw[:3, 3]
    zc = 0.5 * (float(wverts[:, 2].max()) + float(wverts[:, 2].min()))
    set_camera((0.0, -1.60, zc + 0.003), (0.0, 0.0, zc + 0.003), lens=155.0, res=(700, 740))

    png_path = os.path.join(sep_dir, "m150_sep_unchanged_light_700x740.png")
    bpy.context.scene.render.filepath = png_path
    bpy.ops.render.render(write_still=True)

    img = bpy.data.images.load(png_path)
    w, h = img.size[0], img.size[1]
    px = np.array(img.pixels[:], dtype=np.float64).reshape(h, w, 4)[::-1, :, :3]
    arr = np.clip(np.round(px * 255.0), 0, 255).astype(np.uint8)
    bpy.data.images.remove(img)

    bg = arr[10, 10].astype(np.float64)
    mb = np.linalg.norm(arr.astype(np.float64) - bg, axis=-1) > 8.0
    dome_m = np.zeros_like(mb)
    dome_m[44:200, :] = mb[44:200, :]
    head_m = np.zeros_like(mb)
    head_m[44:560, :] = mb[44:560, :]

    dome_ge250 = int((arr[dome_m].max(axis=-1) >= 250).sum())
    dome_tot = int(dome_m.sum())
    head_ge250 = int((arr[head_m].max(axis=-1) >= 250).sum())
    head_tot = int(head_m.sum())

    res = {
        "label": "M150_pass5_skin_unchanged_light",
        "script": "pipeline/blender/look/m150_separation.py",
        "image": os.path.relpath(png_path, start=os.getcwd()),
        "dome_44_200_ge250_px": dome_ge250,
        "dome_44_200_total_px": dome_tot,
        "dome_44_200_pct": round(100.0 * dome_ge250 / max(1, dome_tot), 3),
        "dome_r_max": int(arr[dome_m, 0].max()) if dome_tot else 0,
        "dome_r_p99": round(float(np.percentile(arr[dome_m, 0], 99)), 1) if dome_tot else 0.0,
        "head_44_560_ge250_px": head_ge250,
        "head_44_560_total_px": head_tot,
        "head_44_560_pct": round(100.0 * head_ge250 / max(1, head_tot), 3),
        "box_vl_dome_190_250_110_170_lab": rgb_to_lab_mean(arr[110:170, 190:250]),
        "box_chin_315_385_575_625_lab": rgb_to_lab_mean(arr[575:625, 315:385]),
        "box_vr_cheek_470_520_370_420_lab": rgb_to_lab_mean(arr[370:420, 470:520]),
    }
    json_path = os.path.join(sep_dir, "m150_sep.json")
    with open(json_path, "w") as f:
        json.dump(res, f, indent=2)
    print(f"Saved M150 separation render -> {png_path} and {json_path}")
    print(json.dumps(res, indent=2))


if __name__ == "__main__":
    main()

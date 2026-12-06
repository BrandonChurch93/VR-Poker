#!/usr/bin/env python3
"""
B1182 (a) COLOUR:
Re-bake Brandon's untouched 4096x4096 basecolor.jpg onto Sal's film and rough
carrier UVs with ZERO hue, value, or saturation shift (Cycles EMIT bake,
Standard view transform, exact sRGB, collar-cut source so shirt/tie never
bleed onto the neck skirt, _PART != 0 mouth-interior/teeth/tongue preserved).
"""
import os
import sys
import math
import bpy
import bmesh
import numpy as np

def nearest_fill_rgb(rgb: np.ndarray, valid: np.ndarray, max_iters: int = 128) -> np.ndarray:
    """Fast pure-NumPy nearest-valid-pixel fill (zero external deps)."""
    out = rgb.copy()
    mask = valid.copy()
    # Jump-flooding / 8-neighbor propagation
    for step in [64, 32, 16, 8, 4, 2, 1, 1, 1, 1]:
        if mask.all():
            break
        for dy, dx in [(-step, 0), (step, 0), (0, -step), (0, step), (-step, -step), (-step, step), (step, -step), (step, step)]:
            shifted_m = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
            # Zero wrapped borders
            if dy > 0: shifted_m[:dy, :] = False
            elif dy < 0: shifted_m[dy:, :] = False
            if dx > 0: shifted_m[:, :dx] = False
            elif dx < 0: shifted_m[:, dx:] = False
            take = (~mask) & shifted_m
            if take.any():
                shifted_c = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
                out[take] = shifted_c[take]
                mask[take] = True
    # Extra 4-neighbor passes to guarantee any residual islands fill cleanly
    for _ in range(max_iters):
        if mask.all():
            break
        changed = False
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            shifted_m = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
            if dy > 0: shifted_m[:1, :] = False
            elif dy < 0: shifted_m[-1:, :] = False
            if dx > 0: shifted_m[:, :1] = False
            elif dx < 0: shifted_m[:, -1:] = False
            take = (~mask) & shifted_m
            if take.any():
                shifted_c = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
                out[take] = shifted_c[take]
                mask[take] = True
                changed = True
        if not changed:
            break
    return out


def dilate_mask(m: np.ndarray, iters: int = 12) -> np.ndarray:
    out = m.copy()
    for _ in range(iters):
        n = out.copy()
        n[1:, :] |= out[:-1, :]
        n[:-1, :] |= out[1:, :]
        n[:, 1:] |= out[:, :-1]
        n[:, :-1] |= out[:, 1:]
        out = n
    return out

REPO = "/home/user/workspace/VR-Poker"
BRANDON_GLB = "/tmp/brandon_sal/sal_head_tripo_d1bfb1bd.glb"
OUT_TMP = "/tmp/brandon_sal/b1182_a"
os.makedirs(OUT_TMP, exist_ok=True)

COLLAR_Z0 = 0.308
COLLAR_SLOPE_Y = 0.42
COLLAR_CURVE_X = 0.35

SCALE_B = 0.535 * 0.94914
LOC_B = (
    0.00062,
    0.113675 * 0.94914 - 0.00747,
    -0.25015 * 0.94914 - 0.01426,
)

TIERS = {
    "film":  {"size": 2048, "quality": 92, "mat": "clay_head",     "img": "sal_mended_albedo_film"},
    "rough": {"size": 1024, "quality": 90, "mat": "clay_head.002", "img": "sal_mended_albedo_rough"},
}


def lin_to_srgb(c: np.ndarray) -> np.ndarray:
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1.0 / 2.4) - 0.055)


def setup_brandon_source() -> bpy.types.Object:
    bpy.ops.import_scene.gltf(filepath=BRANDON_GLB)
    b_obj = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
    b_obj.name = "BRANDON_SRC"

    # Apply any glTF root transform into mesh data before collar cut
    bpy.ops.object.select_all(action="DESELECT")
    b_obj.select_set(True)
    bpy.context.view_layer.objects.active = b_obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Remove shirt/tie/shoulders below collar cut in raw Tripo coords (in memory only)
    bm = bmesh.new()
    bm.from_mesh(b_obj.data)
    bm.verts.ensure_lookup_table()
    to_del = [
        v for v in bm.verts
        if v.co.z < (COLLAR_Z0 + COLLAR_SLOPE_Y * v.co.y + COLLAR_CURVE_X * v.co.x * v.co.x)
    ]
    if to_del:
        bmesh.ops.delete(bm, geom=to_del, context="VERTS")
    bm.to_mesh(b_obj.data)
    bm.free()
    b_obj.data.update()

    # Rigidly align to sal_head_mount space (uniform scale + translation, zero deformation)
    b_obj.scale = (SCALE_B, SCALE_B, SCALE_B)
    b_obj.location = LOC_B
    bpy.context.view_layer.update()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Replace shader with pure Emission(strength=1.0) from untouched basecolor.jpg
    mat = b_obj.data.materials[0]
    nt = mat.node_tree
    base_img = None
    for n in nt.nodes:
        if n.type == "TEX_IMAGE" and n.image and "basecolor" in n.image.name.lower():
            base_img = n.image
            break
    assert base_img is not None, "Could not find Brandon basecolor image"
    base_img.colorspace_settings.name = "sRGB"

    nt.nodes.clear()
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = base_img
    tex.interpolation = "Linear"
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Strength"].default_value = 1.0
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tex.outputs["Color"], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return b_obj


def bake_tier(b_obj: bpy.types.Object, tier: str, cfg: dict) -> None:
    glb_path = os.path.join(REPO, f"public/models/sal/sal-head.{tier}.glb")
    before_objs = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    tier_objs = [o for o in bpy.context.scene.objects if o not in before_objs]
    head = [o for o in tier_objs if o.type == "MESH" and o.name.startswith("head")][0]

    # Save existing albedo image (for _PART != 0 mouth-interior/teeth/tongue preservation)
    old_img = None
    for mat in head.data.materials:
        if mat and mat.use_nodes:
            for n in mat.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image and "albedo" in n.image.name.lower():
                    old_img = n.image
                    break
    assert old_img is not None, f"Could not find old albedo on {tier}"
    sz = cfg["size"]
    old_copy = old_img.copy()
    old_copy.scale(sz, sz)
    old_arr = np.array(old_copy.pixels[:], dtype=np.float32).reshape(sz, sz, 4)[:, :, :3]
    bpy.data.images.remove(old_copy, do_unlink=True)

    # Duplicate head and keep ONLY _PART == 0 faces for baking
    dup_mesh = head.data.copy()
    dup = bpy.data.objects.new(f"BAKE_SKIN_{tier}", dup_mesh)
    dup.matrix_world = head.matrix_world.copy()
    bpy.context.scene.collection.objects.link(dup)

    # Clear shape keys on dup so we bake exact rest positions
    if dup.data.shape_keys:
        dup.shape_key_clear()

    part_attr = dup.data.attributes.get("_PART")
    parts = [part_attr.data[i].value for i in range(len(dup.data.vertices))] if part_attr else [0] * len(dup.data.vertices)
    bm = bmesh.new()
    bm.from_mesh(dup.data)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    # Delete non-skin faces AND faces whose vertices are all below the collar cut tuck (Z < -0.155)
    # Wait: keep all _PART==0 faces for UV mask, but bake hit alpha will naturally show what hits Brandon's head!
    del_faces = [f for f in bm.faces if any(parts[v.index] != 0 for v in f.verts)]
    if del_faces:
        bmesh.ops.delete(bm, geom=del_faces, context="FACES")
    bm.to_mesh(dup.data)
    bm.free()
    dup.data.update()

    # Create fresh float target image for Cycles EMIT bake (RGBA, zero-cleared)
    bake_img = bpy.data.images.new(f"bake_emit_{tier}", width=sz, height=sz, alpha=True, float_buffer=True)
    bake_img.colorspace_settings.name = "Linear Rec.709"

    # Also bake a pure white mask of _PART==0 UV islands so we know every pixel belonging to outer skin
    mask_img = bpy.data.images.new(f"bake_mask_{tier}", width=sz, height=sz, alpha=True, float_buffer=True)

    bake_mat = bpy.data.materials.new(f"BAKE_MAT_{tier}")
    bake_mat.use_nodes = True
    bnt = bake_mat.node_tree
    bnt.nodes.clear()
    tex_node = bnt.nodes.new("ShaderNodeTexImage")
    tex_node.image = bake_img
    bsdf = bnt.nodes.new("ShaderNodeBsdfPrincipled")
    out = bnt.nodes.new("ShaderNodeOutputMaterial")
    bnt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bnt.nodes.active = tex_node

    dup.data.materials.clear()
    dup.data.materials.append(bake_mat)

    # First bake _PART==0 UV island mask (self-bake EMIT white, margin=0)
    tex_node.image = mask_img
    emit_w = bnt.nodes.new("ShaderNodeEmission")
    emit_w.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    bnt.links.new(emit_w.outputs["Emission"], out.inputs["Surface"])

    bpy.ops.object.select_all(action="DESELECT")
    dup.select_set(True)
    bpy.context.view_layer.objects.active = dup
    scene = bpy.context.scene
    scene.render.bake.use_selected_to_active = False
    scene.render.bake.use_clear = True
    scene.render.bake.margin = 0
    bpy.ops.object.bake(type="EMIT")

    # Second bake: selected-to-active EMIT from BRANDON_SRC -> dup
    tex_node.image = bake_img
    bnt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    bpy.ops.object.select_all(action="DESELECT")
    b_obj.select_set(True)
    dup.select_set(True)
    bpy.context.view_layer.objects.active = dup
    scene.render.bake.use_selected_to_active = True
    scene.render.bake.cage_extrusion = 0.045
    scene.render.bake.max_ray_distance = 0.12
    scene.render.bake.use_clear = True
    scene.render.bake.margin = 0
    bpy.ops.object.bake(type="EMIT")

    # Read linear float pixels -> exact sRGB [0..1] (Blender bottom-left origin matches old_arr!)
    pix = np.array(bake_img.pixels[:], dtype=np.float32).reshape(sz, sz, 4)
    mpix = np.array(mask_img.pixels[:], dtype=np.float32).reshape(sz, sz, 4)

    skin_uv = mpix[:, :, 0] > 0.5
    valid_hit = (pix[:, :, 3] > 0.5) & skin_uv & (pix[:, :, :3].sum(axis=2) > 0.01)

    rgb_srgb = lin_to_srgb(pix[:, :, :3]).astype(np.float32)

    # Nearest-valid-pixel fill for any unhit _PART==0 pixels (e.g. lower neck tuck skirt, deep creases)
    # plus 12-pixel UV seam margin outside skin_uv (keeping _PART != 0 mouth interior untouched!)
    filled = nearest_fill_rgb(rgb_srgb, valid_hit)
    dilated_skin = dilate_mask(skin_uv, iters=12)

    final_arr = old_arr.copy()
    final_arr[dilated_skin] = filled[dilated_skin]
    final_arr[valid_hit] = rgb_srgb[valid_hit]

    rgba_out = np.ones((sz, sz, 4), dtype=np.float32)
    rgba_out[:, :, :3] = np.clip(final_arr, 0.0, 1.0)

    out_jpg = os.path.join(OUT_TMP, f"{cfg['img']}.jpg")
    out_img = bpy.data.images.new(cfg["img"], width=sz, height=sz, alpha=False, float_buffer=False)
    out_img.colorspace_settings.name = "sRGB"
    out_img.pixels.foreach_set(rgba_out.ravel())
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = cfg["quality"]
    scene.render.image_settings.color_mode = "RGB"
    out_img.filepath_raw = out_jpg
    out_img.file_format = "JPEG"
    out_img.save_render(filepath=out_jpg, scene=scene)
    bpy.data.images.remove(out_img, do_unlink=True)
    print(f"BAKED {tier}: {sz}x{sz} q={cfg['quality']} -> {os.path.getsize(out_jpg)} B | skin_px={int(skin_uv.sum())} valid_hit={int(valid_hit.sum())} ({100.0*valid_hit.sum()/max(skin_uv.sum(),1):.1f}%)")

    # Clean up temp dup before swapping image into GLB
    bpy.data.objects.remove(dup, do_unlink=True)
    bpy.data.meshes.remove(dup_mesh, do_unlink=True)
    bpy.data.materials.remove(bake_mat, do_unlink=True)
    bpy.data.images.remove(bake_img, do_unlink=True)
    bpy.data.images.remove(mask_img, do_unlink=True)
    for o in tier_objs:
        bpy.data.objects.remove(o, do_unlink=True)

    # Losslessly swap ONLY the albedo image bufferView in the existing GLB (0 geometry/shape edits)
    import json, struct
    with open(glb_path, "rb") as f:
        data = f.read()
    magic, version, _ = struct.unpack("<III", data[:12])
    jlen, _ = struct.unpack("<II", data[12:20])
    g = json.loads(data[20:20 + jlen].decode("utf-8"))
    blen, _ = struct.unpack("<II", data[20 + jlen:28 + jlen])
    bin_buf = bytearray(data[28 + jlen:28 + jlen + blen])

    target_bv = None
    for im in g.get("images", []):
        if im.get("name") == cfg["img"]:
            target_bv = im["bufferView"]
            im["mimeType"] = "image/jpeg"
            break
    assert target_bv is not None, f"Image {cfg['img']} not found in {glb_path}"
    new_bytes = open(out_jpg, "rb").read()
    bvs = sorted([(i, bv.get("byteOffset", 0), bv["byteLength"]) for i, bv in enumerate(g["bufferViews"])], key=lambda x: x[1])
    new_bin = bytearray()
    for idx, off, ln in bvs:
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        new_off = len(new_bin)
        if idx == target_bv:
            new_bin.extend(new_bytes)
            g["bufferViews"][idx]["byteOffset"] = new_off
            g["bufferViews"][idx]["byteLength"] = len(new_bytes)
        else:
            new_bin.extend(bin_buf[off:off + ln])
            g["bufferViews"][idx]["byteOffset"] = new_off
            g["bufferViews"][idx]["byteLength"] = ln
    while len(new_bin) % 4 != 0:
        new_bin.append(0)
    g["buffers"][0]["byteLength"] = len(new_bin)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total_len = 12 + 8 + len(jbytes) + 8 + len(new_bin)
    out = bytearray()
    out.extend(struct.pack("<III", magic, version, total_len))
    out.extend(struct.pack("<II", len(jbytes), 0x4E4F534A))
    out.extend(jbytes)
    out.extend(struct.pack("<II", len(new_bin), 0x004E4942))
    out.extend(new_bin)
    with open(glb_path, "wb") as f:
        f.write(out)
    print(f"EXPORTED {glb_path}: {len(out)} B")


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 1
    scene.cycles.use_denoising = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    b_obj = setup_brandon_source()
    for tier, cfg in TIERS.items():
        bake_tier(b_obj, tier, cfg)


if __name__ == "__main__":
    main()

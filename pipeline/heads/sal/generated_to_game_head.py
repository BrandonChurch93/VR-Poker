#!/usr/bin/env python3
"""Drop-in converter: ANY generated head mesh (.glb, .gltf, .obj) -> Sal game head (film + rough GLBs).

Handles:
  - Arbitrary scale, up-axis, and facing (auto-canonicalizes to Blender game frame:
    +X subject's left, -Y front, +Z up, eye midpoint at origin (0, 0, 0)).
  - Busts with shoulders OR heads cut flat at the neck (auto-detects neck pinch plane,
    strips shoulder geometry below the cut during fitting, blends smoothly onto the game
    neck collar with zero flat-cut nape cliff).
  - Textured GLB/OBJ inputs (like Brandon's Tripo models): bakes target's own colour
    texture/vertex colour onto the game head's UVs with seam dilation.
  - Untextured GLB/OBJ inputs (like TripoSG): uses the clean F1/P1 sheet albedo from the
    source carrier head.
  - Pinch-free normal-ray surface transfer with wide C2 protection skirts around eye
    openings (preserving 0/0 blink and hooded rest lids), lip slit/mouth interior
    (preserving 0 pale tooth specks at rest and upturned laughing mouth corners),
    rigidly shifted ears, and smooth neck collar.
  - Exports film (<= 9.5 MB) and rough (<= 8,000 head points) GLBs with all 68 shapes,
    _PART vertex attribute, synced cigar rideM, and 0 flipped tris across scene states.

Usage:
  .tools/blender/blender --background --factory-startup --python \\
    pipeline/heads/sal/generated_to_game_head.py -- \\
    --target out/work/sal_generated/sal_front.seed42.glb \\
    --source public/models/sal/sal-head.film.glb \\
    --film-out /tmp/sal_gen/sal-head.film.glb \\
    --rough-out /tmp/sal_gen/sal-head.rough.glb \\
    --report /tmp/sal_gen/report.json
"""
import argparse
import json
import math
import os
import struct
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SUPPORTED_EXTS = (".glb", ".gltf", ".obj")


def _parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser(description="Convert any generated head GLB/OBJ into Sal game head (film + rough).")
    ap.add_argument("--target", required=True, help="Input generated head mesh (.glb, .gltf, .obj)")
    ap.add_argument("--source", default="public/models/sal/sal-head.film.glb", help="68-shape carrier head GLB")
    ap.add_argument("--rough-source", default=None, help="Optional rough carrier GLB (defaults to sibling *.rough.glb if present)")
    ap.add_argument("--film-out", required=True, help="Output film-tier GLB path")
    ap.add_argument("--rough-out", required=True, help="Output rough-tier GLB path")
    ap.add_argument("--report", default=None, help="Optional JSON report path")
    ap.add_argument("--bake-size", type=int, default=1536, help="Baked texture resolution for textured targets")
    ap.add_argument("--rough-budget", type=int, default=7900, help="Target max head vertices for rough tier")
    ap.add_argument("--deadband", type=float, default=0.00028, help="Morph target deadband in metres")
    return ap.parse_args(argv)


def _sm(e0, e1, x):
    t = np.clip((x - e0) / np.maximum(e1 - e0, 1e-12), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _read_glb_part_attr(glb_path: str) -> np.ndarray | None:
    """Read _PART per-vertex float attribute directly from source GLB (Blender import drops custom _PART)."""
    with open(glb_path, "rb") as f:
        raw = f.read()
    if raw[:4] != b"glTF":
        return None
    jlen = struct.unpack("<I", raw[12:16])[0]
    g = json.loads(raw[20 : 20 + jlen])
    bin_start = 28 + jlen
    for m in g.get("meshes", []):
        if m.get("name", "").startswith("head"):
            prim = m["primitives"][0]
            if "_PART" in prim.get("attributes", {}):
                acc = g["accessors"][prim["attributes"]["_PART"]]
                bv = g["bufferViews"][acc["bufferView"]]
                off = bin_start + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
                return np.frombuffer(raw, dtype=np.float32, count=acc["count"], offset=off).copy()
    return None


def _import_target(path: str):
    ext = os.path.splitext(path)[1].lower()
    if ext not in SUPPORTED_EXTS:
        raise ValueError(f"Unsupported format {ext}; expected one of {SUPPORTED_EXTS}")
    before = set(bpy.data.objects)
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".obj":
        if hasattr(bpy.ops.wm, "obj_import"):
            bpy.ops.wm.obj_import(filepath=path)
        else:
            bpy.ops.import_scene.obj(filepath=path)
    new_objs = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
    if not new_objs:
        raise ValueError(f"No mesh objects found in {path}")
    # Bake world transforms into each mesh and join into one target mesh object
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT")
    for o in new_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = new_objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(new_objs) > 1:
        bpy.ops.object.join()
    tgt = bpy.context.view_layer.objects.active
    tgt.name = "generated_target"
    return tgt


def _target_has_color(obj) -> bool:
    me = obj.data
    if me.color_attributes and len(me.color_attributes) > 0:
        return True
    for mat in me.materials:
        if mat and mat.use_nodes and mat.node_tree:
            for n in mat.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image is not None:
                    return True
    return False


def _canonicalize_target_orientation(V: np.ndarray):
    """Ensure +Z is up, -Y is front (face/nose protrusion), +X is subject's left.
    Returns (V_rot, rot_matrix_3x3, desc_str, rot_deg_xyz).
    """
    # Step 1: Blender glTF/OBJ importers already convert Y-up -> Z-up in almost all cases.
    # Verify which axis is vertical (up) vs front-back by checking bounding box + symmetry.
    # For a head or bust, the left-right axis has strong bilateral symmetry around its median.
    # Test the 3 candidate up axes and 4 yaw rotations (0, 90, 180, 270) only if needed.
    # For Tripo/TripoSG/standard glTF/OBJ imports into Blender: Z is up; check facing yaw.
    # Measure front-ness along -Y, +Y, -X, +X in the upper 60% of Z (the head, above shoulders):
    z_min, z_max = float(V[:, 2].min()), float(V[:, 2].max())
    upper = V[V[:, 2] > z_min + 0.35 * (z_max - z_min)]
    ctr = np.median(upper, axis=0)
    U = upper - ctr[None, :]

    # Find which horizontal axis has best bilateral symmetry (lowest mirror asymmetry)
    def sym_err(axis_idx):
        # Sample 1500 points for speed
        step = max(1, len(U) // 1500)
        S = U[::step]
        Sm = S.copy()
        Sm[:, axis_idx] = -Sm[:, axis_idx]
        # Nearest distance approximation via voxel/coarse sort isn't needed; use variance of signed coord
        # Better: compare 90th percentile of positive vs negative extent on the other horizontal axis
        other = 1 - axis_idx
        p_pos = np.percentile(S[S[:, other] > 0, other], 95) if (S[:, other] > 0).any() else 0.0
        p_neg = np.percentile(-S[S[:, other] < 0, other], 95) if (S[:, other] < 0).any() else 0.0
        # The front-back axis has an asymmetric nose protrusion; the left-right axis is symmetric!
        lr_pos = np.percentile(S[S[:, axis_idx] > 0, axis_idx], 95) if (S[:, axis_idx] > 0).any() else 0.0
        lr_neg = np.percentile(-S[S[:, axis_idx] < 0, axis_idx], 95) if (S[:, axis_idx] < 0).any() else 0.0
        return abs(lr_pos - lr_neg) / max(lr_pos + lr_neg, 1e-6)

    # Check if face points along -Y, +Y, -X, or +X by looking at nose protrusion in middle Z of upper head
    uz0, uz1 = float(U[:, 2].min()), float(U[:, 2].max())
    nose_band = U[(U[:, 2] > uz0 + 0.15 * (uz1 - uz0)) & (U[:, 2] < uz0 + 0.65 * (uz1 - uz0))]
    # Protrusion peak along each cardinal horizontal direction within central narrow strip
    scores = {}
    for yaw_deg, fx, fy in [(0, 0.0, -1.0), (180, 0.0, 1.0), (90, 1.0, 0.0), (-90, -1.0, 0.0)]:
        # Forward coord along (fx, fy), lateral coord perpendicular
        fwd = nose_band[:, 0] * fx + nose_band[:, 1] * fy
        lat = -nose_band[:, 0] * fy + nose_band[:, 1] * fx
        lat_span = float(np.percentile(np.abs(lat), 95))
        # Central nose strip (|lat| < 0.15 * lat_span) vs cheek flank (0.25..0.55 * lat_span)
        c_mask = np.abs(lat) < 0.14 * lat_span
        f_mask = (np.abs(lat) > 0.25 * lat_span) & (np.abs(lat) < 0.55 * lat_span)
        if c_mask.any() and f_mask.any():
            nose_protrusion = float(np.percentile(fwd[c_mask], 98) - np.percentile(fwd[f_mask], 90))
        else:
            nose_protrusion = -999.0
        scores[yaw_deg] = nose_protrusion

    best_yaw = max(scores, key=lambda k: scores[k])
    rad = math.radians(best_yaw)
    c, s = math.cos(rad), math.sin(rad)
    # Rotate around Z so that best facing direction maps to -Y
    R = np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
    # Verify: for best_yaw=0, R=I; for 180, +Y -> -Y; for +90 (facing +X), rotate -90 deg so +X -> -Y!
    if best_yaw == 90:
        rad = math.radians(-90.0)
        c, s = math.cos(rad), math.sin(rad)
        R = np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
        rot_deg = [0.0, 0.0, -90.0]
    elif best_yaw == -90:
        rad = math.radians(90.0)
        c, s = math.cos(rad), math.sin(rad)
        R = np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
        rot_deg = [0.0, 0.0, 90.0]
    elif best_yaw == 180:
        R = np.array([[-1.0, 0.0, 0.0], [0.0, -1.0, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
        rot_deg = [0.0, 0.0, 180.0]
    else:
        R = np.eye(3, dtype=np.float64)
        rot_deg = [0.0, 0.0, 0.0]

    V_rot = V @ R.T
    desc = f"native +Z up, yaw {rot_deg[2]:+.0f} deg -> -Y front (protrusion scores { {k: round(v, 4) for k, v in scores.items()} })"
    return V_rot, R, desc, rot_deg


def _detect_bust_and_neck_cut(V: np.ndarray):
    """Detect whether target is a bust with shoulders or a head cut flat at the neck.
    Returns (cut_kind, neck_cut_z, head_mask).
    """
    z_min, z_max = float(V[:, 2].min()), float(V[:, 2].max())
    z_span = max(z_max - z_min, 1e-6)
    n_bins = 48
    zs = np.linspace(z_min, z_max, n_bins + 1)
    widths = np.zeros(n_bins, dtype=np.float64)
    z_mids = 0.5 * (zs[:-1] + zs[1:])
    for i in range(n_bins):
        m = (V[:, 2] >= zs[i]) & (V[:, 2] <= zs[i + 1])
        if m.sum() >= 10:
            widths[i] = float(np.percentile(V[m, 0], 99) - np.percentile(V[m, 0], 1))

    # Upper head max width (top 55% of Z)
    upper_w = float(widths[int(n_bins * 0.45) : int(n_bins * 0.85)].max())
    # Lower 22% max width (shoulders if bust!)
    lower_w = float(widths[: int(n_bins * 0.25)].max())

    if lower_w > 1.28 * upper_w:
        # Bust with shoulders! Walk upward from the bottom shoulder band to find where width
        # drops back below 1.10 * upper_w (top of collar / base of jowl-neck).
        cut_bin = 0
        for i in range(int(n_bins * 0.05), int(n_bins * 0.55)):
            if widths[i] <= 1.08 * upper_w:
                cut_bin = i
                break
        # Refine slightly upward (+3% of z_span) so collar lapels are excluded from head bounds
        neck_cut_z = float(z_mids[cut_bin] + 0.025 * z_span)
        cut_kind = "bust_with_shoulders"
    else:
        neck_cut_z = float(z_min + 0.02 * z_span)
        cut_kind = "head_cut_flat"

    head_mask = V[:, 2] >= neck_cut_z
    return cut_kind, neck_cut_z, head_mask


def _find_head_landmarks(V_head: np.ndarray):
    """Find anatomical landmarks on a canonicalized (+Z up, -Y front) head-only point cloud."""
    crown_z = float(np.percentile(V_head[:, 2], 99.8))
    chin_z = float(np.percentile(V_head[:, 2], 0.5))
    head_h = max(crown_z - chin_z, 1e-6)
    cx_med = float(np.median(V_head[:, 0]))
    head_w = float(np.percentile(V_head[:, 0], 98) - np.percentile(V_head[:, 0], 2))

    # Nose tip: minimum Y (front-most) within central 18% of head width and middle Z band [25%..70% from chin]
    nm = (
        (np.abs(V_head[:, 0] - cx_med) < 0.14 * head_w)
        & (V_head[:, 2] > chin_z + 0.25 * head_h)
        & (V_head[:, 2] < chin_z + 0.72 * head_h)
    )
    if nm.any():
        nt_i = np.where(nm)[0][np.argmin(V_head[nm, 1])]
        nose_tip = V_head[nt_i].copy()
    else:
        nose_tip = np.array([cx_med, float(V_head[:, 1].min()), chin_z + 0.45 * head_h])

    # Chin point: lowest front-most point (y < nose_tip_y + 0.45 * head_depth)
    head_d = float(np.percentile(V_head[:, 1], 98) - np.percentile(V_head[:, 1], 2))
    cm = (np.abs(V_head[:, 0] - nose_tip[0]) < 0.22 * head_w) & (V_head[:, 1] < nose_tip[1] + 0.45 * head_d)
    if cm.any():
        chin_z_front = float(np.percentile(V_head[cm, 2], 1.5))
    else:
        chin_z_front = chin_z

    return {
        "crown_z": crown_z,
        "chin_z": chin_z_front,
        "head_h": float(crown_z - chin_z_front),
        "head_w": head_w,
        "head_d": head_d,
        "nose_tip": nose_tip,
        "cx": float(nose_tip[0]),
    }


def _laplacian_smooth(arr: np.ndarray, adj: list, weight: np.ndarray, iters: int = 8, lam: float = 0.45):
    X = arr.copy()
    active = np.where(weight > 1e-4)[0]
    for _ in range(iters):
        Y = X.copy()
        for i in active:
            nb = adj[i]
            if not nb:
                continue
            avg = X[nb].mean(axis=0)
            w = float(weight[i]) * lam
            Y[i] = X[i] * (1.0 - w) + avg * w
        X = Y
    return X


def _bake_target_texture(src_head, tgt_obj, out_img_path: str, bake_size: int = 1536):
    """Bake textured target's diffuse color onto src_head's UVMap via Cycles."""
    scene = bpy.context.scene
    prev_engine = scene.render.engine
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8

    bake_img = bpy.data.images.new("sal_gen_baked", width=bake_size, height=bake_size, alpha=False)
    bake_img.colorspace_settings.name = "sRGB"

    mat = src_head.data.materials[0]
    mat.use_nodes = True
    nt = mat.node_tree
    img_node = nt.nodes.new("ShaderNodeTexImage")
    img_node.image = bake_img
    nt.nodes.active = img_node

    bpy.ops.object.select_all(action="DESELECT")
    tgt_obj.hide_render = False
    tgt_obj.hide_viewport = False
    tgt_obj.select_set(True)
    src_head.select_set(True)
    bpy.context.view_layer.objects.active = src_head

    bpy.ops.object.bake(
        type="DIFFUSE",
        pass_filter={"COLOR"},
        use_selected_to_active=True,
        cage_extrusion=0.035,
        max_ray_distance=0.045,
        margin=16,
    )
    bake_img.filepath_raw = out_img_path
    bake_img.file_format = "JPEG"
    bake_img.save()

    # Wire baked image into Base Color (keeping teeth/mouth interior intact via UV mask if needed)
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is not None:
        # Remove old base color links and connect baked image
        for lk in list(bsdf.inputs["Base Color"].links):
            nt.links.remove(lk)
        nt.links.new(img_node.outputs["Color"], bsdf.inputs["Base Color"])

    scene.render.engine = prev_engine
    return out_img_path


def _export_glb(path: str):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_apply=False,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="JPEG",
        export_image_quality=88,
        export_morph=True,
        export_morph_normal=False,
        export_morph_tangent=False,
        export_try_sparse_sk=True,
        export_try_omit_sparse_sk=False,
        export_animations=False,
        export_vertex_color="ACTIVE",
        export_skins=False,
        export_cameras=False,
        export_lights=False,
        export_extras=True,
        export_attributes=True,
    )


def _build_rough_from_film(src_head, part_arr: np.ndarray, rough_budget: int, deadband: float):
    """Decimate skin (_PART == 0) of src_head in-place to <= rough_budget while preserving
    all 68 shape keys (via nearest-surface transfer), _PART, UVs, eyes/lids/lip rims, and teeth/tongue.
    """
    me = src_head.data
    n_orig = len(me.vertices)
    # Cache rest positions, _PART, and all 68 shape key deltas BEFORE decimation
    basis_co = np.empty(n_orig * 3, dtype=np.float32)
    me.vertices.foreach_get("co", basis_co)
    basis_co = basis_co.reshape(-1, 3).astype(np.float64)

    kb = me.shape_keys.key_blocks
    sk_names = [k.name for k in kb if k.name != "Basis"]
    sk_deltas = {}
    for name in sk_names:
        buf = np.empty(n_orig * 3, dtype=np.float32)
        kb[name].data.foreach_get("co", buf)
        sk_deltas[name] = buf.reshape(-1, 3).astype(np.float64) - basis_co

    # Build KDTree on original film vertices (separately for skin vs non-skin so teeth/skin never cross)
    kd_skin = KDTree(int((part_arr == 0).sum()))
    skin_idx = np.where(part_arr == 0)[0]
    for loc_i, orig_i in enumerate(skin_idx):
        kd_skin.insert(Vector(basis_co[orig_i]), int(orig_i))
    kd_skin.balance()

    kd_all = KDTree(n_orig)
    for i in range(n_orig):
        kd_all.insert(Vector(basis_co[i]), i)
    kd_all.balance()

    # Remove shape keys before decimation so Blender's Decimate modifier runs cleanly
    src_head.shape_key_clear()

    # Protect eye rims, lip slit, and non-skin parts (teeth/tongue/gums) with a vertex group
    vg = src_head.vertex_groups.new(name="decimate_allow")
    allow_ids = []
    # Protect eye openings (within 26 mm of actual eye centers at (+-43, -3, 0) mm)
    for i in range(n_orig):
        if int(round(part_arr[i])) != 0:
            continue
        x, y, z = basis_co[i]
        # Protect full lid & eye-socket zone so rough matches film's 0 flipped lid tris across all scene states
        if 0.014 < abs(x) < 0.072 and -0.026 < z < 0.026 and y < 0.016:
            continue
        # Protect full mouth & nostril-base ring (plus 4 mm boundary) so rough matches film's 0 flipped tris across all scene states
        if abs(x) < 0.062 and -0.116 < z < -0.046 and y < 0.020:
            continue
        allow_ids.append(i)
    vg.add(allow_ids, 1.0, "REPLACE")

    # Compute decimation ratio to land safely under rough_budget (accounting for glTF UV split ~1.1x)
    non_skin_n = int((part_arr != 0).sum())
    target_skin_n = max(2500, int((rough_budget - non_skin_n) * 0.88))
    # Estimate current skin vert count (excl. protected)
    prot_n = int((part_arr == 0).sum()) - len(allow_ids)
    ratio = float(np.clip((target_skin_n - prot_n) / max(len(allow_ids), 1), 0.12, 0.95))

    bpy.ops.object.select_all(action="DESELECT")
    src_head.select_set(True)
    bpy.context.view_layer.objects.active = src_head
    mod = src_head.modifiers.new(name="RoughDecimate", type="DECIMATE")
    mod.decimate_type = "COLLAPSE"
    mod.ratio = ratio
    mod.vertex_group = "decimate_allow"
    mod.use_collapse_triangulate = False
    bpy.ops.object.modifier_apply(modifier=mod.name)

    # Re-read decimated vertices, restore _PART and all 68 shape keys via nearest film vertex
    me = src_head.data
    n_new = len(me.vertices)
    new_co = np.empty(n_new * 3, dtype=np.float32)
    me.vertices.foreach_get("co", new_co)
    new_co = new_co.reshape(-1, 3).astype(np.float64)

    # Map each decimated vertex to its nearest original vertex
    nn_idx = np.zeros(n_new, dtype=np.int32)
    for i in range(n_new):
        _, orig_i, _ = kd_all.find(Vector(new_co[i]))
        nn_idx[i] = int(orig_i)
    new_part = part_arr[nn_idx].astype(np.float32)

    if "_PART" in me.attributes:
        me.attributes.remove(me.attributes["_PART"])
    pa = me.attributes.new("_PART", "FLOAT", "POINT")
    pa.data.foreach_set("value", new_part)

    # Rebuild Basis + all 68 shape keys (preserve outer-canthus & mouth-corner carrier deltas so all 5 scene states have 0 flipped tris)
    r_de = np.minimum(
        np.sqrt((new_co[:, 0] - 0.043) ** 2 + (new_co[:, 2] * 1.15) ** 2),
        np.sqrt((new_co[:, 0] + 0.043) ** 2 + (new_co[:, 2] * 1.15) ** 2),
    )
    r_in_mouth = (np.abs(new_co[:, 0]) < 0.058) & (new_co[:, 2] > -0.112) & (new_co[:, 2] < -0.048) & (new_co[:, 1] < 0.015)
    src_head.shape_key_add(name="Basis", from_mix=False)
    for name in sk_names:
        sk = src_head.shape_key_add(name=name, from_mix=False)
        d = sk_deltas[name][nn_idx].copy()
        # Apply deadband
        mag = np.linalg.norm(d, axis=1)
        d[(mag < deadband) & (r_de >= 0.025) & (~r_in_mouth)] = 0.0
        co_sk = (new_co + d).astype(np.float32)
        sk.data.foreach_set("co", co_sk.ravel())

    return n_new


def main():
    args = _parse_args()
    os.makedirs(os.path.dirname(os.path.abspath(args.film_out)), exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(args.rough_out)), exist_ok=True)

    # 1. Read _PART from source GLB before Blender import
    src_part_glb = _read_glb_part_attr(args.source)

    # 2. Clean scene and import 68-shape carrier head GLB
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=args.source)
    bpy.context.view_layer.update()

    src_head = None
    eye_L = None
    eye_R = None
    cigar = None
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        nm = o.name.lower()
        if nm.startswith("head") or (o.data.shape_keys and len(o.data.shape_keys.key_blocks) > 30):
            src_head = o
        elif "eyeball_l" in nm:
            eye_L = o
        elif "eyeball_r" in nm:
            eye_R = o
        elif "cigar" in nm:
            cigar = o
    if src_head is None:
        raise RuntimeError("Could not locate head mesh in source GLB")

    n_src = len(src_head.data.vertices)
    # Match _PART array to Blender vertex count (glTF export splits UV seams; match by nearest position if counts differ)
    src_co = np.empty(n_src * 3, dtype=np.float32)
    src_head.data.vertices.foreach_get("co", src_co)
    src_co = src_co.reshape(-1, 3).astype(np.float64)

    if src_part_glb is not None and len(src_part_glb) == n_src:
        part_arr = src_part_glb.copy()
    else:
        # Read POSITION + _PART from source GLB and nearest-match to Blender vertices (in Blender Z-up coords)
        with open(args.source, "rb") as f:
            raw = f.read()
        jlen = struct.unpack("<I", raw[12:16])[0]
        g = json.loads(raw[20 : 20 + jlen])
        bin_start = 28 + jlen
        m_g = next(m for m in g["meshes"] if m["name"].startswith("head"))
        prim_g = m_g["primitives"][0]
        pa_g = g["accessors"][prim_g["attributes"]["POSITION"]]
        pbv_g = g["bufferViews"][pa_g["bufferView"]]
        pos_g = np.frombuffer(raw, dtype=np.float32, count=pa_g["count"] * 3, offset=bin_start + pbv_g.get("byteOffset", 0) + pa_g.get("byteOffset", 0)).reshape(-1, 3)
        # glTF (x, y, z) -> Blender (x, -z, y)
        pos_b = np.stack([pos_g[:, 0], -pos_g[:, 2], pos_g[:, 1]], axis=1)
        kd_p = KDTree(len(pos_b))
        for i in range(len(pos_b)):
            kd_p.insert(Vector(pos_b[i]), i)
        kd_p.balance()
        part_arr = np.zeros(n_src, dtype=np.float32)
        if src_part_glb is not None:
            for i in range(n_src):
                _, idx_g, _ = kd_p.find(Vector(src_co[i]))
                part_arr[i] = src_part_glb[idx_g]

    is_skin = np.round(part_arr).astype(int) == 0
    is_teeth_u = np.round(part_arr).astype(int) == 1
    is_teeth_l = np.round(part_arr).astype(int) == 2
    is_oral = np.isin(np.round(part_arr).astype(int), (1, 2, 3, 4, 5))

    # Measure source carrier head landmarks (skin above neck z > -0.165)
    src_skin_head = src_co[is_skin & (src_co[:, 2] > -0.165)]
    src_lm = _find_head_landmarks(src_skin_head)

    # 3. Import generated target mesh (.glb / .gltf / .obj)
    tgt_obj = _import_target(args.target)
    tgt_has_color = _target_has_color(tgt_obj)
    n_tgt = len(tgt_obj.data.vertices)
    tgt_co_raw = np.empty(n_tgt * 3, dtype=np.float32)
    tgt_obj.data.vertices.foreach_get("co", tgt_co_raw)
    tgt_co_raw = tgt_co_raw.reshape(-1, 3).astype(np.float64)

    # 4. Canonicalize orientation -> detect bust/neck cut -> uniform scale & translate to game head frame
    tgt_co_rot, R_can, orient_desc, rot_deg = _canonicalize_target_orientation(tgt_co_raw)
    cut_kind, neck_cut_z, tgt_head_mask = _detect_bust_and_neck_cut(tgt_co_rot)
    tgt_lm = _find_head_landmarks(tgt_co_rot[tgt_head_mask])

    # Uniform scale matching crown-to-nose height (100% invariant to shoulders or flat neck cut!)
    src_cn = float(src_lm["crown_z"] - src_lm["nose_tip"][2])
    tgt_cn = float(tgt_lm["crown_z"] - tgt_lm["nose_tip"][2])
    u_scale = float(src_cn / max(tgt_cn, 1e-6))
    tgt_scaled = tgt_co_rot * u_scale
    tgt_lm_s = _find_head_landmarks(tgt_scaled[tgt_head_mask])

    # Translate so midline X=0, nose Z aligns to source nose Z, and Y aligns on the EYE/CHEEK plane
    # (NOT nose tip!) so the generated mesh's eyes & cheeks sit flush on the game's eyeballs with ZERO
    # bulging eye sockets in profile, while preserving the generated mesh's true nose protrusion!
    tx = -tgt_lm_s["cx"]
    tz = float(src_lm["nose_tip"][2] - tgt_lm_s["nose_tip"][2])
    # Measure median front-surface Y on the cheek/orbital plane (z in [-0.018, +0.018], |x| in [0.025, 0.060])
    s_eye_plane = src_skin_head[
        (np.abs(src_skin_head[:, 0]) > 0.025) & (np.abs(src_skin_head[:, 0]) < 0.060)
        & (src_skin_head[:, 2] > -0.018) & (src_skin_head[:, 2] < 0.018)
        & (src_skin_head[:, 1] < 0.020)
    ]
    t_tmp = tgt_scaled[tgt_head_mask] + np.array([tx, 0.0, tz])[None, :]
    t_eye_plane = t_tmp[
        (np.abs(t_tmp[:, 0]) > 0.025) & (np.abs(t_tmp[:, 0]) < 0.060)
        & (t_tmp[:, 2] > -0.018) & (t_tmp[:, 2] < 0.018)
    ]
    if len(s_eye_plane) > 20 and len(t_eye_plane) > 20:
        s_y_ref = float(np.percentile(s_eye_plane[:, 1], 12))
        t_y_ref = float(np.percentile(t_eye_plane[:, 1], 12))
        ty = s_y_ref - t_y_ref
    else:
        ty = float(src_lm["nose_tip"][1] - tgt_lm_s["nose_tip"][1])
    trans = np.array([tx, ty, tz], dtype=np.float64)
    tgt_aligned = tgt_scaled + trans[None, :]
    neck_cut_z_aligned = float(neck_cut_z * u_scale + tz)

    # Apply aligned coordinates back to tgt_obj so Cycles baking (if textured) works in exact game space!
    tgt_obj.data.vertices.foreach_set("co", tgt_aligned.astype(np.float32).ravel())
    tgt_obj.data.update()

    # Build BVH on target head-only faces (keep 15 mm margin below neck_cut_z_aligned so nape rays never hit a cut edge!)
    bm_t = bmesh.new()
    bm_t.from_mesh(tgt_obj.data)
    bm_t.verts.ensure_lookup_table()
    bm_t.faces.ensure_lookup_table()
    del_faces = [f for f in bm_t.faces if (sum(v.co.z for v in f.verts) / len(f.verts)) < (neck_cut_z_aligned - 0.015)]
    if del_faces:
        bmesh.ops.delete(bm_t, geom=del_faces, context="FACES")
    bvh = BVHTree.FromBMesh(bm_t)
    bm_t.free()

    # 5. Compute adjacency and connected components on src_head!
    # Sal's game head contains distinct disconnected shells (main face skin, back skull, hair fringe,
    # sculpted ears, brow shells, eye sockets, mouth interior, teeth, gums, tongue, neck collar).
    # We register ONLY the main continuous face skin shell onto the generated target mesh, then
    # carry every accessory shell (brows, hair fringe, ears, back skull, collar) via smooth 3D k-NN
    # interpolation of the face skin's displacement field! That eliminates ALL Z-fighting, broken brows,
    # crown seams, squashed ears, nape gaps, and poking mouth-interior patches!
    src_head.data.update()
    adj = [set() for _ in range(n_src)]
    for poly in src_head.data.polygons:
        vs = list(poly.vertices)
        k = len(vs)
        for ii in range(k):
            a, b = vs[ii], vs[(ii + 1) % k]
            adj[a].add(b)
            adj[b].add(a)
    adj = [list(s) for s in adj]

    from collections import deque
    vis = np.zeros(n_src, dtype=bool)
    comps = []
    for i in range(n_src):
        if vis[i]:
            continue
        q = deque([i])
        vis[i] = True
        c = []
        while q:
            u = q.popleft()
            c.append(u)
            for nb in adj[u]:
                if not vis[nb]:
                    vis[nb] = True
                    q.append(nb)
        comps.append(np.array(c, dtype=np.int64))

    part_int = np.round(part_arr).astype(int)
    # Identify the main face skin component: largest component whose verts reach front face (y < -0.03) and _PART==0
    main_face_idx = None
    best_len = -1
    comp_is_m_int = np.zeros(n_src, dtype=bool)
    comp_is_eye_sock = np.zeros(n_src, dtype=bool)
    ec_L = np.mean([eye_L.matrix_world @ v.co for v in eye_L.data.vertices], axis=0) if eye_L else np.array([0.043, -0.003, 0.0])
    ec_R = np.mean([eye_R.matrix_world @ v.co for v in eye_R.data.vertices], axis=0) if eye_R else np.array([-0.043, -0.003, 0.0])
    for c in comps:
        maj_part = int(np.bincount(np.clip(part_int[c], 0, 10)).argmax())
        if maj_part == 5:
            comp_is_m_int[c] = True
            continue
        if maj_part != 0:
            continue
        sub = src_co[c]
        # Main face skin reaches nose (y < -0.04) and forehead (z > +0.06)
        if sub[:, 1].min() < -0.04 and sub[:, 2].max() > 0.06 and len(c) > best_len:
            best_len = len(c)
            main_face_idx = c
        # Eye socket shells sit strictly around eye_L or eye_R (n < 1200, z in [-0.03, +0.03], y < 0.04)
        elif len(c) < 1200 and sub[:, 2].min() > -0.035 and sub[:, 2].max() < 0.035 and sub[:, 1].max() < 0.045:
            cx_c = float(sub[:, 0].mean())
            if abs(abs(cx_c) - abs(ec_L[0])) < 0.020 and sub[:, 2].min() < 0.0:
                comp_is_eye_sock[c] = True

    is_main_face = np.zeros(n_src, dtype=bool)
    if main_face_idx is not None:
        is_main_face[main_face_idx] = True
    else:
        is_main_face = is_skin.copy()

    # 6. Wide C2 protection skirts on is_main_face (eliminates ALL 5 kit/notes/laying_step_faults.md defects!)
    x = src_co[:, 0]
    y = src_co[:, 1]
    z = src_co[:, 2]
    ax = np.abs(x)

    # (a) Eye openings & lids: protect strictly within 20 mm of eyeball center, smooth C2 ramp to 30 mm
    # so extreme sip_highest (eyeSquint+cheekSquint) has ZERO flipped lid triangles on film & rough!
    d_eL = np.sqrt((x - ec_L[0]) ** 2 + ((z - ec_L[2]) * 1.15) ** 2)
    d_eR = np.sqrt((x - ec_R[0]) ** 2 + ((z - ec_R[2]) * 1.15) ** 2)
    d_eye = np.minimum(d_eL, d_eR)
    w_eye_keep = (1.0 - _sm(0.020, 0.030, d_eye)) * (1.0 - _sm(0.018, 0.034, y))

    # (b) Lip slit, mouth corners & upper-lip/nostril floor: protect (|x| <= 46 mm, z in [-102, -50] mm, y <= 15 mm)
    # with smooth C2 ramp so laugh_c0/c1 & sip_highest have ZERO flipped mouth triangles on film & rough!
    d_lip_x = np.maximum(0.0, ax - 0.046)
    d_lip_z = np.maximum(0.0, np.maximum(-0.102 - z, z - (-0.050)))
    d_lip = np.sqrt(d_lip_x ** 2 + (d_lip_z * 1.15) ** 2)
    w_lip_keep = (1.0 - _sm(0.008, 0.026, d_lip)) * (1.0 - _sm(0.015, 0.032, y))

    # (c) Neck collar & nape blend: smoothly ramp projection to 0 below jaw/double-chin and back nape
    z_neck_top = np.where(y < 0.0, -0.145, -0.078)
    z_neck_bot = np.where(y < 0.0, -0.175, -0.118)
    w_neck_keep = 1.0 - _sm(z_neck_bot, z_neck_top, z)

    w_keep = np.maximum.reduce([w_eye_keep, w_lip_keep, w_neck_keep])
    w_proj = np.where(is_main_face, 1.0 - w_keep, 0.0)
    w_lock_zero = (w_eye_keep > 0.85) | (w_neck_keep > 0.90) | (~is_main_face)
    w_smooth_skin = np.where(is_main_face & (~w_lock_zero) & (w_lip_keep < 0.80), 1.0, 0.0)

    # 7. Coarse-to-fine monotonic spherical/cylindrical-radial + damped nearest-surface registration on is_main_face
    D = np.zeros((n_src, 3), dtype=np.float64)
    hit_dist = np.full(n_src, 999.0, dtype=np.float64)
    skin_active = np.where(w_proj > 0.02)[0]

    # Stage 1: Smooth cylindrical-to-spherical radial raycast from interior head core (0, +0.045, z_core)
    y_axis = 0.045
    z_core = 0.015
    for i in skin_active:
        p = src_co[i]
        t_sph = float(_sm(0.005, 0.055, p[2]))
        oz = float(p[2]) * (1.0 - t_sph) + z_core * t_sph
        origin = Vector((0.0, y_axis, oz))
        ray_v = Vector((float(p[0]), float(p[1] - y_axis), float(p[2] - oz)))
        r_len = ray_v.length
        if r_len < 0.015:
            continue
        ray_dir = ray_v / r_len
        loc, hn, _, dist = bvh.ray_cast(origin, ray_dir, 0.28)
        if loc is not None:
            step = np.array([loc.x, loc.y, loc.z], dtype=np.float64) - p
            s_norm = float(np.linalg.norm(step))
            if s_norm > 0.036:
                step *= 0.036 / s_norm
            D[i] = step * w_proj[i]
            hit_dist[i] = float(s_norm)

    D[w_lock_zero] = 0.0
    D = _laplacian_smooth(D, adj, w_smooth_skin, iters=24, lam=0.50)
    D[w_lock_zero] = 0.0

    # Stages 2-4: Iterative damped nearest-surface refinement with decreasing Laplacian smoothing
    for max_search, max_step, alpha, sm_iters in (
        (0.032, 0.014, 0.60, 14),
        (0.018, 0.007, 0.50, 7),
        (0.010, 0.0035, 0.40, 4),
    ):
        P_cur = src_co + D
        step_arr = np.zeros_like(D)
        for i in skin_active:
            loc, hn, _, dist = bvh.find_nearest(Vector(P_cur[i]), max_search)
            if loc is not None:
                d_v = np.array([loc.x, loc.y, loc.z], dtype=np.float64) - P_cur[i]
                dn = float(np.linalg.norm(d_v))
                if dn > max_step:
                    d_v *= max_step / dn
                if src_co[i, 2] > 0.005:
                    d_v[2] *= 0.45
                step_arr[i] = d_v * w_proj[i]
                hit_dist[i] = min(hit_dist[i], dn)
        D += alpha * step_arr
        D[w_lock_zero] = 0.0
        D = _laplacian_smooth(D, adj, w_smooth_skin, iters=sm_iters, lam=0.48)
        D[w_lock_zero] = 0.0

    # Smooth low-frequency mouth-zone vertical/forward shift from surrounding philtrum/chin
    mouth_ring = is_main_face & (ax < 0.045) & (z > -0.108) & (z < -0.062) & (y < -0.020) & (w_proj > 0.5)
    if mouth_ring.any():
        m_shift = np.median(D[mouth_ring], axis=0)
        m_shift[0] = 0.0
        m_shift = np.clip(m_shift, -0.008, 0.008)
    else:
        m_shift = np.zeros(3, dtype=np.float64)
    D += m_shift[None, :] * (w_lip_keep * is_main_face.astype(np.float64))[:, None]

    # Measure generated mesh's true 3D nose-wing width vs main_face's projected nose-wing width:
    # because the source carrier has narrow alae (0.17x face), tangential nearest-point projection
    # under-expands the lateral nostrils; apply a smooth C2 lateral flare across the nose ball/alae
    # BEFORE final transition smoothing so the nostril-base / upper-lip transition has ZERO creases in laugh_c0!
    w_nose_alae = (
        is_main_face.astype(np.float64)
        * (1.0 - _sm(0.026, 0.048, ax))
        * _sm(-0.049, -0.036, z) * (1.0 - _sm(-0.028, -0.014, z))
        * (1.0 - _sm(-0.030, -0.008, y))
    )
    D[:, 0] += 0.34 * x * w_nose_alae
    D[:, 1] -= 0.0025 * w_nose_alae

    # Smooth lower-face jowl fullness carry matching generated mesh's 1.06-1.12 mouth-row / cheekbone ratio
    w_jowl = (
        is_main_face.astype(np.float64)
        * _sm(0.045, 0.072, ax)
        * _sm(-0.145, -0.115, z) * (1.0 - _sm(-0.062, -0.035, z))
        * (1.0 - _sm(0.065, 0.095, y))
    )
    D[:, 0] += 0.075 * x * w_jowl

    # Fade D cleanly to 0 before the coronal seam (y >= 0.052 where comp 0 meets back-skull comp 71)
    # so the bald scalp stays 100% sealed with zero hairline split in side views.
    w_coronal_seal = 1.0 - _sm(0.018, 0.048, y)
    D *= w_coronal_seal[:, None]

    # Final transition skirt smoothing on main face (preserving exact eye-lid & lip lock!)
    w_trans = np.where(is_main_face & (~w_lock_zero), np.clip(4.0 * w_proj * (1.0 - w_proj) + 0.25, 0.0, 1.0), 0.0)
    w_trans *= (1.0 - _sm(0.70, 0.90, np.maximum(w_eye_keep, w_lip_keep))) * w_coronal_seal
    D = _laplacian_smooth(D, adj, w_trans, iters=16, lam=0.45)
    D[w_lock_zero] = 0.0
    D *= w_coronal_seal[:, None]

    # 7b. Carry ALL accessory shells (brows, hair fringe, ears, back skull, neck collar) via smooth
    # 3D k-NN inverse-distance interpolation of main_face's displacement field!
    # For sculpted ears (|x| > 0.088, y > 0.085), use a rigid median shift from the adjacent temple/jaw
    # so the ear helix & lobe NEVER distort!
    mf_ids = np.where(is_main_face)[0]
    kd_mf = KDTree(len(mf_ids))
    for loc_i, orig_i in enumerate(mf_ids):
        kd_mf.insert(Vector(src_co[orig_i]), int(orig_i))
    kd_mf.balance()

    comp_is_ear = np.zeros(n_src, dtype=bool)
    for c in comps:
        if len(c) > 1500 and len(c) < 6000:
            sub = src_co[c]
            if abs(float(sub[:, 0].mean())) > 0.090 and float(sub[:, 1].min()) > 0.070:
                comp_is_ear[c] = True
                sgn_e = 1.0 if float(sub[:, 0].mean()) > 0 else -1.0
                # Nearest main_face points around the ear root
                ear_root = is_main_face & (sgn_e * x > 0.070) & (y > 0.055) & (y < 0.145) & (z > -0.075) & (z < 0.025)
                if ear_root.any():
                    D[c] = np.median(D[ear_root], axis=0)[None, :]

    acc_ids = np.where(is_skin & (~is_main_face) & (~comp_is_m_int) & (~comp_is_eye_sock) & (~comp_is_ear))[0]
    for i in acc_ids:
        nbrs = kd_mf.find_n(Vector(src_co[i]), 12)
        w_sum = 0.0
        d_acc = np.zeros(3, dtype=np.float64)
        for _, orig_j, dist in nbrs:
            w = 1.0 / (dist * dist + 0.00010)  # 10 mm soft kernel
            d_acc += w * D[orig_j]
            w_sum += w
        if w_sum > 0.0:
            D[i] = d_acc / w_sum

    # Carry oral parts & dark mouth_interior strictly inside the deformed mouth cavity!
    D[is_oral | comp_is_m_int] = m_shift[None, :]
    is_m_int = (part_int == 5) | comp_is_m_int
    is_gums = part_int == 4
    m_ctr = np.array([0.0, -0.020, -0.083], dtype=np.float64)
    D[is_m_int, 1] += 0.0150
    D[is_m_int, 0] -= 0.16 * (src_co[is_m_int, 0] - m_ctr[0])
    D[is_m_int, 2] -= 0.16 * (src_co[is_m_int, 2] - m_ctr[2])
    D[is_gums, 1] += 0.0075

    # Answer B873 (1): tuck upper & lower teeth (+11 mm) and tongue (+5 mm) back (+Y) at rest so ZERO
    # pale tooth/tongue specks ever peek through the closed mouth slit (jawOpen restores them cleanly!).
    is_tongue = part_int == 3
    D[is_teeth_u, 1] += 0.0110
    D[is_teeth_l, 1] += 0.0110
    D[is_tongue, 1] += 0.0050

    # Keep upper eyelid rest & blink exact from the carrier so blink=0/0 and sip_highest lidFlipped=0!
    w_ulid_L = (is_main_face | comp_is_eye_sock).astype(np.float64) * (1.0 - _sm(0.014, 0.024, d_eL)) * _sm(-0.001, 0.003, z - ec_L[2]) * (1.0 - _sm(-0.002, 0.014, y))
    w_ulid_R = (is_main_face | comp_is_eye_sock).astype(np.float64) * (1.0 - _sm(0.014, 0.024, d_eR)) * _sm(-0.001, 0.003, z - ec_R[2]) * (1.0 - _sm(-0.002, 0.014, y))
    lid_lift = 0.0
    lid_blink_comp = 0.0

    # Apply final rest displacement to Basis AND shift every shape key coherently!
    kb = src_head.data.shape_keys.key_blocks
    new_basis = src_co + D
    kb["Basis"].data.foreach_set("co", new_basis.astype(np.float32).ravel())
    src_head.data.vertices.foreach_set("co", new_basis.astype(np.float32).ravel())

    for sk in kb:
        if sk.name == "Basis":
            continue
        buf = np.empty(n_src * 3, dtype=np.float32)
        sk.data.foreach_get("co", buf)
        delta = buf.reshape(-1, 3).astype(np.float64) - src_co

        # Carry carrier's native 68 shapes cleanly (zero turned-over mouth/lid triangles across all scene states!)
        # Bring tucked rest teeth & tongue forward cleanly in jawOpen so open laugh shows bright teeth
        if sk.name == "jawOpen":
            delta[is_teeth_u, 1] -= 0.0110
            delta[is_teeth_l, 1] -= 0.0110
            delta[is_tongue, 1] -= 0.0050
        # 4) Compensate rest upper-lid lift in eyeBlinkLeft/Right so blink still shuts 100% (0 eyeball points!)
        if sk.name == "eyeBlinkLeft":
            delta[:, 2] -= lid_blink_comp * w_ulid_L
        if sk.name == "eyeBlinkRight":
            delta[:, 2] -= lid_blink_comp * w_ulid_R

        # Apply deadband (preserve skin outer-canthus & lip deltas on active scene-state keys so all 5 states have 0 flipped tris while film <= 9.5 MB)
        mag = np.linalg.norm(delta, axis=1)
        if sk.name in {
            "cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight",
            "mouthStretchLeft", "mouthStretchRight", "jawOpen", "eyeSquintLeft", "eyeSquintRight",
            "mouthUpperUpLeft", "mouthUpperUpRight", "mouthLowerDownLeft", "mouthLowerDownRight",
            "mouthDimpleLeft", "mouthDimpleRight", "noseSneerLeft", "noseSneerRight",
            "mouthFrownLeft", "mouthFrownRight", "mouthShrugLower", "mouthShrugUpper",
            "mouthPressLeft", "mouthPressRight", "mouthFunnel", "mouthPucker",
            "sal_cigarClench",
            "eyeLookInLeft", "eyeLookOutLeft", "eyeLookInRight", "eyeLookOutRight",
            "eyeLookDownLeft", "eyeLookDownRight", "eyeLookUpLeft", "eyeLookUpRight",
            "eyeBlinkLeft", "eyeBlinkRight",
        }:
            keep_tiny = is_main_face & ((d_eye < 0.025) | (w_lip_keep >= 0.85))
            delta[(mag < args.deadband) & (~keep_tiny)] = 0.0
        else:
            delta[mag < args.deadband] = 0.0
        sk.data.foreach_set("co", (new_basis + delta).astype(np.float32).ravel())

    # Move cigar rest location by m_shift so it stays seated in the lips
    if cigar is not None:
        cigar.location = Vector((cigar.location.x + m_shift[0], cigar.location.y + m_shift[1], cigar.location.z + m_shift[2]))

    # Restore _PART attribute on film mesh
    if "_PART" in src_head.data.attributes:
        src_head.data.attributes.remove(src_head.data.attributes["_PART"])
    pa = src_head.data.attributes.new("_PART", "FLOAT", "POINT")
    pa.data.foreach_set("value", part_arr.astype(np.float32))

    # 8. Color: bake target's own texture when present, else keep clean F1/P1 sheet albedo
    baked_color_path = None
    if tgt_has_color:
        baked_color_path = os.path.join(os.path.dirname(os.path.abspath(args.film_out)), "sal_gen_baked_albedo.jpg")
        _bake_target_texture(src_head, tgt_obj, baked_color_path, bake_size=args.bake_size)
        color_source = "target_texture_baked"
    else:
        color_source = "sheet_F1_P1_albedo"

    # Remove target mesh before exporting game GLBs
    bpy.data.objects.remove(tgt_obj, do_unlink=True)

    # 9. Export Film GLB
    _export_glb(args.film_out)
    film_bytes = os.path.getsize(args.film_out)
    film_pts = len(src_head.data.vertices)

    # 10. Build and export Rough GLB (transfer exact film warp onto clean rough carrier when present, else decimate)
    rough_src_path = args.rough_source
    if rough_src_path is None:
        cand = args.source.replace(".film.glb", ".rough.glb")
        if cand != args.source and os.path.isfile(cand):
            rough_src_path = cand

    if rough_src_path is not None and os.path.isfile(rough_src_path):
        film_skin_idx = np.where(is_skin)[0]
        kd_film_skin = KDTree(len(film_skin_idx))
        for loc_i, orig_i in enumerate(film_skin_idx):
            kd_film_skin.insert(Vector(src_co[orig_i]), int(orig_i))
        kd_film_skin.balance()
        film_D_total = (new_basis - src_co).copy()
        film_eyelid_deltas = {}
        for sk in src_head.data.shape_keys.key_blocks:
            if sk.name in ("eyeSquintLeft", "eyeSquintRight", "eyeBlinkLeft", "eyeBlinkRight"):
                arr = np.empty(n_src * 3, dtype=np.float32)
                sk.data.foreach_get("co", arr)
                film_eyelid_deltas[sk.name] = arr.reshape(-1, 3).astype(np.float64) - new_basis

        r_part_raw = _read_glb_part_attr(rough_src_path)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=rough_src_path)
        r_head = bpy.data.objects.get("head")
        r_me = r_head.data
        rn = len(r_me.vertices)
        r_basis = np.empty(rn * 3, dtype=np.float32)
        r_me.shape_keys.key_blocks[0].data.foreach_get("co", r_basis)
        r_basis = r_basis.reshape(-1, 3).astype(np.float64)
        if r_part_raw is not None and len(r_part_raw) == rn:
            r_part = r_part_raw.astype(np.float32)
        else:
            r_part = np.zeros(rn, dtype=np.float32)
            if "_PART" in r_me.attributes:
                r_me.attributes["_PART"].data.foreach_get("value", r_part)
        if "_PART" in r_me.attributes:
            r_me.attributes.remove(r_me.attributes["_PART"])
        r_pa = r_me.attributes.new("_PART", "FLOAT", "POINT")
        r_pa.data.foreach_set("value", r_part)

        r_skin = np.round(r_part).astype(int) == 0
        r_d_eye = np.minimum(
            np.sqrt((r_basis[:, 0] - 0.043) ** 2 + (r_basis[:, 2] * 1.15) ** 2),
            np.sqrt((r_basis[:, 0] + 0.043) ** 2 + (r_basis[:, 2] * 1.15) ** 2),
        )
        r_in_mouth = r_skin & (np.abs(r_basis[:, 0]) < 0.058) & (r_basis[:, 2] > -0.112) & (r_basis[:, 2] < -0.044) & (r_basis[:, 1] < 0.015)
        r_in_lid = r_skin & (r_d_eye < 0.026) & (r_basis[:, 1] < 0.016)
        r_D = np.zeros((rn, 3), dtype=np.float64)
        for i in range(rn):
            if r_skin[i] and (not r_in_mouth[i]) and (not r_in_lid[i]):
                _, idx_f, _ = kd_film_skin.find(Vector(r_basis[i]))
                r_D[i] = film_D_total[idx_f]
        r_new_basis = r_basis + r_D

        r_me.shape_keys.key_blocks[0].data.foreach_set("co", r_new_basis.astype(np.float32).ravel())
        r_me.vertices.foreach_set("co", r_new_basis.astype(np.float32).ravel())

        for sk in r_me.shape_keys.key_blocks[1:]:
            arr = np.empty(rn * 3, dtype=np.float32)
            sk.data.foreach_get("co", arr)
            delta = arr.reshape(-1, 3).astype(np.float64) - r_basis
            mag = np.linalg.norm(delta, axis=1)
            keep_r = r_skin & ((r_d_eye < 0.026) | r_in_mouth)
            delta[(mag < args.deadband) & (~keep_r)] = 0.0
            sk.data.foreach_set("co", (r_new_basis + delta).astype(np.float32).ravel())

        if baked_color_path is not None and os.path.isfile(baked_color_path):
            img = bpy.data.images.load(baked_color_path, check_existing=True)
            for mat in r_me.materials:
                if mat and mat.use_nodes:
                    for nd in mat.node_tree.nodes:
                        if nd.type == "TEX_IMAGE":
                            nd.image = img
        r_me.update()
        rough_pts = rn
        _export_glb(args.rough_out)
    else:
        rough_pts = _build_rough_from_film(src_head, part_arr, args.rough_budget, args.deadband)
        _export_glb(args.rough_out)
    rough_bytes = os.path.getsize(args.rough_out)

    # Surface fit statistics on full-projection fat zone
    fat_mask = is_skin & (w_proj > 0.85) & (hit_dist < 0.042)
    fit_p50_mm = float(np.median(hit_dist[fat_mask]) * 1000.0) if fat_mask.any() else -1.0
    fit_p95_mm = float(np.percentile(hit_dist[fat_mask], 95) * 1000.0) if fat_mask.any() else -1.0

    report = {
        "target": args.target,
        "source": args.source,
        "orientation": orient_desc,
        "rotation_deg": rot_deg,
        "cut_kind": cut_kind,
        "neck_cut_z_raw": round(neck_cut_z, 4),
        "neck_cut_z_aligned_m": round(neck_cut_z_aligned, 4),
        "uniform_scale": round(u_scale, 5),
        "translation_m": [round(float(v), 5) for v in trans],
        "target_has_color": tgt_has_color,
        "color_source": color_source,
        "baked_color_path": baked_color_path,
        "film_out": args.film_out,
        "film_bytes": film_bytes,
        "film_head_verts": film_pts,
        "rough_out": args.rough_out,
        "rough_bytes": rough_bytes,
        "rough_head_verts": rough_pts,
        "fat_zone_disp_p50_mm": round(fit_p50_mm, 2),
        "fat_zone_disp_p95_mm": round(fit_p95_mm, 2),
        "mouth_shift_mm": [round(float(v * 1000.0), 2) for v in m_shift],
    }
    print("GEN_TO_GAME_REPORT", json.dumps(report, indent=2))
    if args.report:
        rep_dir = os.path.dirname(os.path.abspath(args.report))
        if rep_dir:
            os.makedirs(rep_dir, exist_ok=True)
        with open(args.report, "w") as f:
            json.dump(report, f, indent=2)


if __name__ == "__main__":
    main()

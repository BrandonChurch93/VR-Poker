"""Conform our 68-shape head topology to any delivered head or whole-body mesh.

Preserves our exact vertex count, vertex order, UVs, and all 68 shape key names;
carries every shape key's deltas scaled to the target head's proportions; repositions
eyeballs and cigar; handles head-only or whole-body/bust meshes of any scale, axis,
topology, and single or multiple colour textures; and bakes the target mesh's colour
onto our existing UVs when the target carries material/texture or vertex colour.

What this tool cannot take (rejected with a plain-English message):
  - File formats other than .glb, .gltf, .obj, .ply, .fbx
  - Files with no mesh objects, fewer than 100 vertices, or zero triangle faces (point clouds)
  - Degenerate/flat meshes with near-zero bounding box in any axis
  - Meshes with non-finite (NaN/Inf) vertex coordinates

Usage:
  .tools/blender/blender --background --factory-startup --python \\
    pipeline/heads/sal/wrap_head_to_target.py -- \\
    --source public/models/sal/sal-head.film.glb \\
    --target <delivered_head_or_body.glb> \\
    --out <wrapped_head.glb> \\
    [--rough-out <wrapped_head.rough.glb>] \\
    [--report <report.json>] [--bake-size 1536] [--fallback-color source|clay]
"""
import argparse
import json
import os
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SUPPORTED_EXTS = (".glb", ".gltf", ".obj", ".ply", ".fbx")


def _parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    p = argparse.ArgumentParser(description="Conform our 68-shape head topology to a target head or whole-body mesh.")
    p.add_argument("--source", required=True, help="Our source head .glb (e.g. public/models/sal/sal-head.film.glb)")
    p.add_argument("--target", required=True, help="Target head or whole-body .glb/.gltf/.obj/.ply/.fbx")
    p.add_argument("--out", required=True, help="Output wrapped film .glb path")
    p.add_argument("--rough-out", default=None, help="Optional output wrapped rough LOD .glb path")
    p.add_argument("--report", default=None, help="Optional JSON report path")
    p.add_argument("--bake-size", type=int, default=1536, help="UV albedo bake resolution when target has colour")
    p.add_argument(
        "--fallback-color",
        choices=("source", "clay"),
        default="source",
        help="What to use if target mesh has no colour/material (default: source)",
    )
    return p.parse_args(argv)


def _reject(reason):
    sys.stderr.write(f"WRAP_REJECTED: Cannot take this file: {reason}\n")
    sys.exit(2)


def _import_mesh(path):
    if not os.path.isfile(path):
        _reject(f"file does not exist: {path}")
    ext = os.path.splitext(path)[1].lower()
    if ext not in SUPPORTED_EXTS:
        _reject(f"unsupported format '{ext}'; supported formats are {', '.join(SUPPORTED_EXTS)}")
    before = set(bpy.data.objects)
    try:
        if ext in (".glb", ".gltf"):
            bpy.ops.import_scene.gltf(filepath=path)
        elif ext == ".obj":
            bpy.ops.wm.obj_import(filepath=path)
        elif ext == ".ply":
            bpy.ops.wm.ply_import(filepath=path)
        elif ext == ".fbx":
            bpy.ops.import_scene.fbx(filepath=path)
    except Exception as exc:
        _reject(f"failed to import '{os.path.basename(path)}': {exc}")
    return [o for o in bpy.data.objects if o not in before]


def _world_verts(obj):
    me = obj.data
    n = len(me.vertices)
    co = np.empty(n * 3, dtype=np.float64)
    me.vertices.foreach_get("co", co)
    V = co.reshape(n, 3)
    M = np.array(obj.matrix_world, dtype=np.float64)
    return V @ M[:3, :3].T + M[:3, 3]


def _canonicalize_axes(V):
    """Ensure the target mesh is upright (+Z up) and facing -Y (Blender front).

    Handles arbitrary up-axes (e.g. Y-up OBJ/PLY or rotated Tripo exports) and
    +Y vs -Y front facing by inspecting vertical extent and facial protrusion.
    Returns (V_canon, axis_note).
    """
    spans = V.max(axis=0) - V.min(axis=0)
    # If the mesh is clearly a full body or bust (one axis >= 1.35x the other two),
    # that longest axis is Up (+Z). For a head-only mesh, Blender's glTF importer
    # already converts glTF Y-up to Blender Z-up; only rotate if Y or X is clearly taller.
    axis_note = "native +Z up"
    R = np.eye(3, dtype=np.float64)
    # Only rotate a clearly lying-down full body (longest axis > 2.2x the other two);
    # a broad-shouldered bust naturally has X-span > 1.35x Z-height while already +Z up!
    if spans[1] > 2.2 * max(spans[0], spans[2]):
        # Y-up -> Z-up (rotate +90 deg around X)
        R = np.array([[1.0, 0.0, 0.0], [0.0, 0.0, -1.0], [0.0, 1.0, 0.0]], dtype=np.float64)
        V = V @ R.T
        axis_note = "rotated +Y up -> +Z up"
    elif spans[0] > 2.2 * max(spans[1], spans[2]):
        # X-up -> Z-up (rotate -90 deg around Y)
        R = np.array([[0.0, 0.0, -1.0], [0.0, 1.0, 0.0], [1.0, 0.0, 0.0]], dtype=np.float64)
        V = V @ R.T
        axis_note = "rotated +X up -> +Z up"

    # Check if the head sits at the bottom instead of the top (inverted Z):
    # On a bust/full-body, the top 15% is narrower than the middle 30-60% (shoulders/chest).
    zmin, zmax = float(V[:, 2].min()), float(V[:, 2].max())
    H = zmax - zmin
    top_m = V[:, 2] >= zmax - 0.15 * H
    bot_m = V[:, 2] <= zmin + 0.15 * H
    if np.any(top_m) and np.any(bot_m):
        w_top = float(V[top_m, 0].max() - V[top_m, 0].min())
        w_bot = float(V[bot_m, 0].max() - V[bot_m, 0].min())
        # Only flip if clearly inverted (top > 1.8x bottom on a tall bust where shoulders are at top)
        if H > 1.35 * max(float(V[:, 0].max() - V[:, 0].min()), float(V[:, 1].max() - V[:, 1].min())) and w_top > 1.8 * w_bot:
            R_flip = np.array([[1.0, 0.0, 0.0], [0.0, -1.0, 0.0], [0.0, 0.0, -1.0]], dtype=np.float64)
            V = V @ R_flip.T
            axis_note += "; flipped -Z -> +Z"

    # Check front-facing direction (+Y vs -Y) on the head region:
    # A human face has a sharper central protrusion (nose) at x near 0 than the rounder back of skull.
    zmin, zmax = float(V[:, 2].min()), float(V[:, 2].max())
    H = zmax - zmin
    # Approximate head slice near the top (top 14% for full body, top 70% for head-only)
    spans2 = V.max(axis=0) - V.min(axis=0)
    is_tall = spans2[2] > 2.0 * min(spans2[0], spans2[1])
    z_lo = zmax - (0.14 * H if is_tall else 0.70 * H)
    z_hi = zmax - (0.03 * H if is_tall else 0.20 * H)
    m_mid = (V[:, 2] >= z_lo) & (V[:, 2] <= z_hi)
    if np.any(m_mid):
        Vm = V[m_mid]
        x_c = 0.5 * (float(Vm[:, 0].max()) + float(Vm[:, 0].min()))
        w_x = max(float(Vm[:, 0].max() - Vm[:, 0].min()), 1e-6)
        m_center = np.abs(Vm[:, 0] - x_c) < 0.14 * w_x
        m_flank = (np.abs(Vm[:, 0] - x_c) >= 0.22 * w_x) & (np.abs(Vm[:, 0] - x_c) <= 0.42 * w_x)
        if np.any(m_center) and np.any(m_flank):
            # Nose sticks out further relative to flanks on the front side than the occiput on the back
            neg_y_prot = float(np.percentile(Vm[m_flank, 1], 5) - np.percentile(Vm[m_center, 1], 1))
            pos_y_prot = float(np.percentile(Vm[m_center, 1], 99) - np.percentile(Vm[m_flank, 1], 95))
            if pos_y_prot > neg_y_prot + 0.015 * float(Vm[:, 1].max() - Vm[:, 1].min()):
                R_yaw = np.array([[-1.0, 0.0, 0.0], [0.0, -1.0, 0.0], [0.0, 0.0, 1.0]], dtype=np.float64)
                V = V @ R_yaw.T
                axis_note += "; rotated +Y front -> -Y front"

    return V, axis_note


def _detect_head_bounds(V):
    """Find head-only Z bounds on a head-only mesh, bust, or full-body mesh."""
    zmin, zmax = float(V[:, 2].min()), float(V[:, 2].max())
    H = zmax - zmin
    wx_all = float(V[:, 0].max() - V[:, 0].min())
    wy_all = float(V[:, 1].max() - V[:, 1].min())

    # Dense horizontal slices from bottom to top
    slices = []
    for f in np.linspace(0.04, 0.96, 61):
        z = zmin + f * H
        m = np.abs(V[:, 2] - z) < 0.015 * H
        if np.any(m):
            wx = float(V[m, 0].max() - V[m, 0].min())
            wy = float(V[m, 1].max() - V[m, 1].min())
            slices.append((f, z, wx, wy))

    # Full-body detection: compare top-10% head width against shoulder/chest width below it
    top_w = max((wx for f, z, wx, wy in slices if f >= 0.90), default=wx_all)
    mid_w = max((wx for f, z, wx, wy in slices if 0.50 <= f <= 0.85), default=wx_all)
    low_w = max((wx for f, z, wx, wy in slices if f <= 0.45), default=wx_all)

    # A true full-body mesh is much taller than its overall width/depth (H > 2.2 * max(wx_all, wy_all)),
    # NOT just taller than the narrow top-10% cap of a bald skull!
    is_full_body = (H > 2.2 * max(wx_all, wy_all, 1e-6)) and (mid_w > 1.25 * top_w)
    if is_full_body:
        # Neck constriction sits just below the head in a standing full-body figure (f in 0.78..0.92)
        cand = [(f, z, wx, wy) for f, z, wx, wy in slices if 0.76 <= f <= 0.92]
        _, z_neck, _, _ = min(cand, key=lambda t: t[2])
        has_bust = True
        body_kind = "full_body"
        z_head_bot = z_neck - 0.14 * (zmax - z_neck)
    else:
        upper_w = max((wx for f, z, wx, wy in slices if f >= 0.65), default=wx_all)
        has_bust = low_w > 1.25 * upper_w
        if has_bust:
            cand = [(f, z, wx, wy) for f, z, wx, wy in slices if 0.25 <= f <= 0.68]
            _, z_neck, _, _ = min(cand, key=lambda t: t[2])
            body_kind = "bust"
            z_head_bot = z_neck - 0.14 * (zmax - z_neck)
        else:
            z_neck = zmin + 0.14 * H
            z_head_bot = zmin
            body_kind = "head_only"

    m_head = V[:, 2] >= z_head_bot
    Vh = V[m_head]
    if len(Vh) < 50:
        _reject("could not isolate a head region with enough geometry (>= 50 vertices)")

    # Nose/frontmost point in middle-upper face (above neck, below crown)
    head_h = max(zmax - z_neck, 1e-6)
    m_face = (Vh[:, 2] >= (z_neck + 0.24 * head_h)) & (Vh[:, 2] <= (zmax - 0.16 * head_h))
    Vf = Vh[m_face] if np.any(m_face) else Vh
    x_mid = float(0.5 * (Vf[:, 0].max() + Vf[:, 0].min()))
    w_face = max(float(Vf[:, 0].max() - Vf[:, 0].min()), 1e-6)
    # Restrict nose search to central 30% width so ears/cigar/arms don't hijack nose-tip
    m_central = np.abs(Vf[:, 0] - x_mid) < 0.18 * w_face
    Vc = Vf[m_central] if np.any(m_central) else Vf
    i_nose = int(np.argmin(Vc[:, 1]))
    nose_pt = Vc[i_nose]

    return {
        "body_kind": body_kind,
        "has_bust": has_bust,
        "z_neck": float(z_neck),
        "z_bot": float(z_head_bot),
        "z_top": float(zmax),
        "z_nose": float(nose_pt[2]),
        "y_nose": float(nose_pt[1]),
        "x_nose": float(nose_pt[0]),
        "crown_to_nose": float(zmax - nose_pt[2]),
        "head_h": float(head_h),
        "head_w": float(w_face),
        "head_d": float(Vf[:, 1].max() - Vf[:, 1].min()),
        "x_mid": x_mid,
        "y_front": float(nose_pt[1]),
        "y_back": float(Vf[:, 1].max()),
    }


def _smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / max(edge1 - edge0, 1e-9), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _laplacian_smooth(D, nbrs, mask_idx, iters=6, lam=0.45):
    out = D.copy()
    for _ in range(iters):
        nxt = out.copy()
        for i in mask_idx:
            ns = nbrs[i]
            if ns:
                avg = out[ns].mean(axis=0)
                nxt[i] = (1.0 - lam) * out[i] + lam * avg
        out = nxt
    return out


def _target_has_color(objs):
    for o in objs:
        if o.type != "MESH":
            continue
        if len(o.data.color_attributes) > 0:
            return True
        for mat in o.data.materials:
            if mat and mat.use_nodes:
                for n in mat.node_tree.nodes:
                    if n.type == "TEX_IMAGE" and n.image is not None:
                        return True
                bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                if bsdf is not None:
                    bc = bsdf.inputs["Base Color"]
                    if bc.is_linked:
                        return True
                    col = tuple(bc.default_value[:3])
                    if max(abs(col[0] - 0.8), abs(col[1] - 0.8), abs(col[2] - 0.8)) > 0.02:
                        return True
    return False


def _bake_target_color(src_head, tgt_obj, out_img_path, bake_size=1536):
    """Bake aligned target mesh's diffuse colour (one or many materials/textures) onto src_head's UVs."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8
    scene.cycles.use_denoising = False

    img = bpy.data.images.new("BakedTargetAlbedo", width=bake_size, height=bake_size, alpha=False)
    img.colorspace_settings.name = "sRGB"

    temp_nodes = []
    for mat in src_head.data.materials:
        if mat is None:
            continue
        mat.use_nodes = True
        nt = mat.node_tree
        tn = nt.nodes.new("ShaderNodeTexImage")
        tn.image = img
        for n in nt.nodes:
            n.select = False
        tn.select = True
        nt.nodes.active = tn
        temp_nodes.append((nt, tn))

    bpy.ops.object.select_all(action="DESELECT")
    tgt_obj.hide_viewport = False
    tgt_obj.hide_render = False
    src_head.hide_viewport = False
    src_head.hide_render = False
    tgt_obj.select_set(True)
    src_head.select_set(True)
    bpy.context.view_layer.objects.active = src_head

    scene.render.bake.use_selected_to_active = True
    scene.render.bake.cage_extrusion = 0.025
    scene.render.bake.max_ray_distance = 0.05
    scene.render.bake.use_pass_direct = False
    scene.render.bake.use_pass_indirect = False
    scene.render.bake.use_pass_color = True
    scene.render.bake.margin = 12

    bpy.ops.object.bake(type="DIFFUSE")
    img.filepath_raw = out_img_path
    img.file_format = "JPEG"
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 90
    img.save()

    for nt, tn in temp_nodes:
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf is not None:
            nt.links.new(tn.outputs["Color"], bsdf.inputs["Base Color"])
    img.pack()
    return out_img_path


def _export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_morph=True,
        export_morph_normal=False,
        export_extras=True,
        export_image_format="JPEG",
        export_jpeg_quality=88,
    )


def _export_rough_lod(src_head, rough_out):
    """Export a lighter rough LOD (512 px textures, keeping exact 68 shape key names)."""
    for img in bpy.data.images:
        if img.size[0] > 512 or img.size[1] > 512:
            img.scale(min(512, img.size[0]), min(512, img.size[1]))
            img.pack()
    os.makedirs(os.path.dirname(os.path.abspath(rough_out)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=rough_out,
        export_format="GLB",
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_morph=True,
        export_morph_normal=False,
        export_extras=True,
        export_image_format="JPEG",
        export_jpeg_quality=72,
    )


def main():
    args = _parse_args()
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    # 1. Import source head (ours, with 68 shapes + UVs + eyeballs + cigar)
    src_objs = _import_mesh(args.source)
    src_head = bpy.data.objects.get("head")
    if src_head is None:
        src_head = max((o for o in src_objs if o.type == "MESH"), key=lambda o: len(o.data.vertices))
    eyeball_l = bpy.data.objects.get("eyeball_L")
    eyeball_r = bpy.data.objects.get("eyeball_R")
    cigar_o = bpy.data.objects.get("cigar")

    me_src = src_head.data
    n_verts = len(me_src.vertices)
    V_src = _world_verts(src_head)
    uv_count = len(me_src.uv_layers)
    shape_names = [kb.name for kb in me_src.shape_keys.key_blocks if kb.name != "Basis"] if me_src.shape_keys else []

    M_src = np.array(src_head.matrix_world, dtype=np.float64)
    M_src_inv = np.linalg.inv(M_src)
    R_src = M_src[:3, :3]
    shape_deltas = {}
    if me_src.shape_keys:
        for kb in me_src.shape_keys.key_blocks:
            if kb.name == "Basis":
                continue
            buf = np.empty(n_verts * 3, dtype=np.float64)
            kb.data.foreach_get("co", buf)
            P_w = buf.reshape(n_verts, 3) @ R_src.T + M_src[:3, 3]
            shape_deltas[kb.name] = P_w - V_src

    # Spatially-welded adjacency (keeps UV seams airtight and separates topological shells)
    kd_src = KDTree(n_verts)
    for i in range(n_verts):
        kd_src.insert(tuple(V_src[i]), i)
    kd_src.balance()
    nbr_sets = [set() for _ in range(n_verts)]
    for e in me_src.edges:
        a, b = e.vertices
        nbr_sets[a].add(b)
        nbr_sets[b].add(a)
    for i in range(n_verts):
        for _co, idx, _dist in kd_src.find_range(tuple(V_src[i]), 5e-5):
            if idx != i:
                nbr_sets[i].add(idx)
                nbr_sets[idx].add(i)
    nbrs = [list(s) for s in nbr_sets]

    vis = np.zeros(n_verts, dtype=bool)
    comps = []
    for start in range(n_verts):
        if vis[start]:
            continue
        q = [start]
        vis[start] = True
        comp = []
        while q:
            u = q.pop()
            comp.append(u)
            for v in nbrs[u]:
                if not vis[v]:
                    vis[v] = True
                    q.append(v)
        comps.append(comp)
    largest_comp = max(comps, key=len)
    is_skin = np.zeros(n_verts, dtype=bool)
    is_skin[largest_comp] = True

    x, y, z = V_src[:, 0], V_src[:, 1], V_src[:, 2]
    ax = np.abs(x)
    nrms = np.empty(n_verts * 3, dtype=np.float64)
    me_src.vertices.foreach_get("normal", nrms)
    N_w = nrms.reshape(n_verts, 3) @ R_src.T

    # Source head bounds
    src_skin = V_src[is_skin]
    src_z_top = float(src_skin[:, 2].max())
    i_src_nose = int(np.argmin(src_skin[:, 1]))
    src_nose_pt = src_skin[i_src_nose]
    src_crown_to_nose = float(src_z_top - src_nose_pt[2])
    src_y_front = float(src_nose_pt[1])
    src_y_back = float(src_skin[:, 1].max())
    src_head_w = float(src_skin[:, 0].max() - src_skin[:, 0].min())
    src_head_d = src_y_back - src_y_front

    # 2. Import and validate target mesh
    tgt_objs = _import_mesh(args.target)
    tgt_meshes = [o for o in tgt_objs if o.type == "MESH"]
    if not tgt_meshes:
        _reject("file contains no mesh objects")
    has_color = _target_has_color(tgt_meshes)
    mat_count = sum(len(o.data.materials) for o in tgt_meshes)

    bpy.ops.object.select_all(action="DESELECT")
    for o in tgt_meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = tgt_meshes[0]
    if len(tgt_meshes) > 1:
        bpy.ops.object.join()
    tgt_obj = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    if len(tgt_obj.data.vertices) < 100:
        _reject(f"mesh has only {len(tgt_obj.data.vertices)} vertices (need >= 100)")
    if len(tgt_obj.data.polygons) == 0:
        _reject("mesh has zero faces (point clouds are not supported)")

    V_tgt_raw = _world_verts(tgt_obj)
    if not np.all(np.isfinite(V_tgt_raw)):
        _reject("mesh contains non-finite (NaN or Inf) vertex coordinates")
    raw_spans = V_tgt_raw.max(axis=0) - V_tgt_raw.min(axis=0)
    if float(raw_spans.min()) < 1e-6 * float(raw_spans.max()):
        _reject(f"mesh is flat or degenerate (bounding box spans {raw_spans.tolist()})")

    V_tgt_canon, axis_note = _canonicalize_axes(V_tgt_raw)
    tb = _detect_head_bounds(V_tgt_canon)

    s_uni = src_crown_to_nose / max(tb["crown_to_nose"], 1e-6)
    tx = -tb["x_mid"] * s_uni
    ty = src_y_front - tb["y_nose"] * s_uni
    tz = src_z_top - tb["z_top"] * s_uni

    V_tgt_al = V_tgt_canon * s_uni + np.array([tx, ty, tz], dtype=np.float64)
    tgt_obj.data.vertices.foreach_set("co", V_tgt_al.ravel())
    tgt_obj.data.update()

    # Dynamic neck cut based on aligned target's actual neck constriction
    z_neck_al = tb["z_neck"] * s_uni + tz
    z_cut = z_neck_al - 0.028

    me_t = tgt_obj.data
    me_t.calc_loop_triangles()
    t_verts = [Vector(v) for v in V_tgt_al]
    t_polys = []
    for lt in me_t.loop_triangles:
        i0, i1, i2 = lt.vertices
        if V_tgt_al[i0, 2] >= z_cut and V_tgt_al[i1, 2] >= z_cut and V_tgt_al[i2, 2] >= z_cut:
            t_polys.append((i0, i1, i2))
    if len(t_polys) < 50:
        _reject("isolated head region above neck has fewer than 50 triangles")
    bvh = BVHTree.FromPolygons(t_verts, t_polys)

    # 3. Build smooth wrap masks fixing all 3 Step 5 faults:
    # (A) Eye aperture smoothstep protection (fixes loose lid lines):
    #     0.0 at inner lid margin (d_eye <= 0.78) -> 1.0 at orbital rim (d_eye >= 1.48)
    d_eye_l = np.sqrt(((x - 0.036) / 0.019) ** 2 + ((z - 0.000) / 0.0125) ** 2)
    d_eye_r = np.sqrt(((x + 0.036) / 0.019) ** 2 + ((z - 0.000) / 0.0125) ** 2)
    d_eye = np.minimum(d_eye_l, d_eye_r)
    w_eye_ok = np.where(y < 0.005, _smoothstep(0.78, 1.48, d_eye), 1.0)

    # (B) Mouth slit & inner lip smoothstep protection (fixes mouth torn open):
    #     Lip seam sits near z = -0.0725, |x| < 0.040. Keep inner mouth bag at 0.0 and
    #     fade smoothly across the lip band so upper & lower lips co-move without splitting!
    in_mouth_bag = (
        (ax < 0.052)
        & (z > -0.115)
        & (z < -0.038)
        & (y > -0.025)
        & ((y > -0.008) | (N_w[:, 1] > -0.15))
    )
    d_lip = np.sqrt((ax / 0.044) ** 2 + ((z - (-0.0725)) / 0.014) ** 2)
    w_mouth_ok = np.where(y < 0.005, _smoothstep(0.65, 1.35, d_lip), 1.0)
    w_mouth_ok[in_mouth_bag] = 0.0

    # (C) Dynamic jaw-to-neck smooth fade (fixes jagged jaw-to-neck step):
    #     Fade smoothly to 0.0 well ABOVE z_cut so no vertex ever snaps to the open cut boundary!
    z_fade_lo = max(-0.145, z_cut + 0.012)
    z_fade_hi = z_fade_lo + 0.048
    w_neck_ok = _smoothstep(z_fade_lo, z_fade_hi, z)

    w_wrap = is_skin.astype(np.float64) * w_eye_ok * w_mouth_ok * w_neck_ok

    # 4. Multi-stage Laplacian-regularized surface wrap
    skin_idx = np.where(is_skin)[0]
    P = V_src.copy()

    stages = [
        (0.55, 14, 0.55, 0.040),
        (0.75, 10, 0.45, 0.025),
        (0.85, 6, 0.35, 0.015),
    ]
    for blend, sm_iters, sm_lam, max_step in stages:
        D_step = np.zeros_like(P)
        for i in skin_idx:
            w = w_wrap[i]
            if w <= 0.0:
                continue
            loc, nrm, _, dist = bvh.find_nearest(Vector(P[i]))
            if loc is None:
                continue
            d = np.array((loc.x - P[i, 0], loc.y - P[i, 1], loc.z - P[i, 2]), dtype=np.float64)
            dn = float(np.linalg.norm(d))
            if dn > max_step:
                d *= max_step / dn
            D_step[i] = blend * w * d
        D_step = _laplacian_smooth(D_step, nbrs, skin_idx, iters=sm_iters, lam=sm_lam)
        P[skin_idx] += D_step[skin_idx]

    # 4a. Fault 2 fix: extra Laplacian fairing over the jaw-to-neck transition belt
    jaw_neck_idx = np.where(is_skin & (z < z_fade_hi + 0.012) & (z > -0.175))[0]
    if len(jaw_neck_idx) > 0:
        D_tot = P - V_src
        D_tot = _laplacian_smooth(D_tot, nbrs, jaw_neck_idx, iters=12, lam=0.52)
        P[jaw_neck_idx] = V_src[jaw_neck_idx] + D_tot[jaw_neck_idx]

    # 4b. Fault 1 fix: rest lip-seal preservation (ensure rest mouth slit never tears open!)
    #     Compute the mean displacement of the outer lip frame, then clamp any extra vertical
    #     separation between opposing upper-lip and lower-lip seam bands relative to V_src.
    m_ulip_seam = is_skin & (~in_mouth_bag) & (ax < 0.036) & (z >= -0.073) & (z < -0.062) & (y < -0.014)
    m_llip_seam = is_skin & (~in_mouth_bag) & (ax < 0.036) & (z > -0.084) & (z < -0.073) & (y < -0.014)
    mouth_gap_delta_mm = 0.0
    if np.any(m_ulip_seam) and np.any(m_llip_seam):
        src_u_z = float(np.percentile(V_src[m_ulip_seam, 2], 15))
        src_l_z = float(np.percentile(V_src[m_llip_seam, 2], 85))
        src_gap = src_u_z - src_l_z
        cur_u_z = float(np.percentile(P[m_ulip_seam, 2], 15))
        cur_l_z = float(np.percentile(P[m_llip_seam, 2], 85))
        cur_gap = cur_u_z - cur_l_z
        extra_gap = cur_gap - src_gap
        if extra_gap > 0.0008:
            # Pull upper and lower lip bands gently back together to preserve the closed rest seam
            mid_z_shift = 0.5 * extra_gap
            for mask_lip, sign in ((m_ulip_seam, -1.0), (m_llip_seam, 1.0)):
                w_seal = (1.0 - _smoothstep(0.0, 0.036, ax[mask_lip]))
                P[mask_lip, 2] += sign * mid_z_shift * w_seal
            # Smooth lip-band vertices 4 iterations so no crease forms
            lip_band_idx = np.where(is_skin & (~in_mouth_bag) & (ax < 0.044) & (z > -0.088) & (z < -0.058) & (y < -0.010))[0]
            D_lip = P - V_src
            D_lip = _laplacian_smooth(D_lip, nbrs, lip_band_idx, iters=4, lam=0.40)
            P[lip_band_idx] = V_src[lip_band_idx] + D_lip[lip_band_idx]
        final_gap = float(np.percentile(P[m_ulip_seam, 2], 15) - np.percentile(P[m_llip_seam, 2], 85))
        mouth_gap_delta_mm = (final_gap - src_gap) * 1000.0

    # 4c. Fault 3 fix: carry each eye's inner lid margin rigidly with its orbital surround,
    #     then re-seat eyeball_L and eyeball_R to the exact lid-aperture centroid & depth!
    lid_eye_offsets_mm = []
    for eye_o, sign in ((eyeball_l, 1.0), (eyeball_r, -1.0)):
        if eye_o is None:
            continue
        d_this = np.sqrt(((x - sign * 0.036) / 0.019) ** 2 + ((z - 0.000) / 0.0125) ** 2)
        m_lid_rim = is_skin & (d_this < 0.92) & (y < -0.006)
        m_orb_ring = is_skin & (d_this >= 0.92) & (d_this < 1.55) & (y < 0.002)
        if np.any(m_lid_rim) and np.any(m_orb_ring):
            orb_shift = (P[m_orb_ring] - V_src[m_orb_ring]).mean(axis=0)
            # Blend inner lid rim toward rigid orbital translation so lids stay taut around eyeball
            w_rig = 1.0 - _smoothstep(0.55, 0.92, d_this[m_lid_rim])
            P_rigid = V_src[m_lid_rim] + orb_shift[None, :]
            P[m_lid_rim] = P[m_lid_rim] * (1.0 - w_rig[:, None]) + P_rigid * w_rig[:, None]
            lid_shift = (P[m_lid_rim] - V_src[m_lid_rim]).mean(axis=0)
            eye_o.location = Vector(
                (eye_o.location.x + lid_shift[0], eye_o.location.y + lid_shift[1], eye_o.location.z + lid_shift[2])
            )
            # Measure residual lid-to-orbital deviation
            lid_eye_offsets_mm.append(float(np.linalg.norm(lid_shift - orb_shift) * 1000.0))

    # Carry non-skin shells (oral cavity vs exterior accessories like hair/ears)
    is_oral = np.zeros(n_verts, dtype=bool)
    for comp in comps:
        if comp is largest_comp:
            continue
        c_pts = V_src[comp]
        if (
            float(np.abs(c_pts[:, 0]).max()) < 0.050
            and float(c_pts[:, 2].min()) > -0.115
            and float(c_pts[:, 2].max()) < -0.032
        ):
            is_oral[comp] = True
    is_accessory = (~is_skin) & (~is_oral)

    if np.any(is_accessory):
        kd_skin = KDTree(len(skin_idx))
        for k_i, vi in enumerate(skin_idx):
            kd_skin.insert(tuple(V_src[vi]), k_i)
        kd_skin.balance()
        D_skin = P[skin_idx] - V_src[skin_idx]
        for vi in np.where(is_accessory)[0]:
            hits = kd_skin.find_n(tuple(V_src[vi]), 8)
            wsum = 0.0
            d_acc = np.zeros(3, dtype=np.float64)
            for _co, k_i, dist in hits:
                wt = 1.0 / (dist + 1e-4)
                d_acc += wt * D_skin[k_i]
                wsum += wt
            P[vi] = V_src[vi] + d_acc / max(wsum, 1e-12)

    m_mouth_ring = is_skin & (ax < 0.036) & (z > -0.092) & (z < -0.052) & (y < -0.014)
    mouth_shift = (P[m_mouth_ring] - V_src[m_mouth_ring]).mean(axis=0) if np.any(m_mouth_ring) else np.zeros(3)
    wrap_skin_pre = P[is_skin]
    sx_pre = float((wrap_skin_pre[:, 0].max() - wrap_skin_pre[:, 0].min()) / max(src_head_w, 1e-6))
    if np.any(is_oral):
        oral_c = np.array([0.0, 0.005, -0.072], dtype=np.float64)
        oral_s = min(1.0, sx_pre * 0.94)
        P[is_oral] = oral_c + (V_src[is_oral] - oral_c) * np.array([oral_s, oral_s, 1.0]) + mouth_shift
        m_ulip_front = is_skin & (ax < 0.028) & (z > -0.072) & (z < -0.050) & (y < -0.018)
        if np.any(m_ulip_front):
            lip_front_y = float(np.percentile(P[m_ulip_front, 1], 30))
            oral_front_y = float(P[is_oral, 1].min())
            if oral_front_y < lip_front_y + 0.005:
                push_back = (lip_front_y + 0.005) - oral_front_y
                P[is_oral, 1] += push_back
                mouth_shift[1] += push_back
        m_chin_skin = is_skin & (ax < 0.048) & (z > -0.125) & (z < -0.075) & (y < 0.005)
        if np.any(m_chin_skin):
            chin_y_lim = float(np.percentile(P[m_chin_skin, 1], 65)) + 0.006
            low_oral = is_oral & (P[:, 2] < -0.075) & (P[:, 1] < chin_y_lim)
            P[low_oral, 1] = chin_y_lim

    # Measure final surface conform distance & jaw-to-neck smoothness
    dists_mm = []
    for i in skin_idx:
        if w_wrap[i] >= 0.9:
            loc, _, _, dist = bvh.find_nearest(Vector(P[i]))
            if loc is not None:
                dists_mm.append(dist * 1000.0)
    mean_dist_mm = float(np.mean(dists_mm)) if dists_mm else 0.0
    p95_dist_mm = float(np.percentile(dists_mm, 95)) if dists_mm else 0.0

    # Measure jaw-to-neck Laplacian roughness (mean deviation from neighbor centroid, in mm)
    jn_devs = []
    for i in jaw_neck_idx:
        ns = nbrs[i]
        if ns:
            jn_devs.append(float(np.linalg.norm(P[i] - P[ns].mean(axis=0)) * 1000.0))
    jaw_neck_roughness_mm = float(np.mean(jn_devs)) if jn_devs else 0.0

    # 5. Carry all 68 shape keys scaled to the wrapped head's proportions
    wrap_skin = P[is_skin]
    sx = float((wrap_skin[:, 0].max() - wrap_skin[:, 0].min()) / max(src_head_w, 1e-6))
    sy = float((wrap_skin[:, 1].max() - wrap_skin[:, 1].min()) / max(src_head_d, 1e-6))
    sz = float((wrap_skin[:, 2].max() - wrap_skin[:, 2].min()) / max(src_z_top - float(src_skin[:, 2].min()), 1e-6))
    scale_vec = np.array([sx, sy, sz], dtype=np.float64)

    R_inv = M_src_inv[:3, :3]
    t_inv = M_src_inv[:3, 3]
    P_local = P @ R_inv.T + t_inv
    me_src.vertices.foreach_set("co", P_local.ravel())
    if me_src.shape_keys:
        basis = me_src.shape_keys.key_blocks.get("Basis")
        if basis:
            basis.data.foreach_set("co", P_local.ravel())
        for name in shape_names:
            kb = me_src.shape_keys.key_blocks[name]
            P_k_w = P + shape_deltas[name] * scale_vec[None, :]
            P_k_l = P_k_w @ R_inv.T + t_inv
            kb.data.foreach_set("co", P_k_l.ravel())
    me_src.update()

    if cigar_o is not None:
        cigar_o.location = Vector(
            (cigar_o.location.x + mouth_shift[0], cigar_o.location.y + mouth_shift[1], cigar_o.location.z + mouth_shift[2])
        )
        if "rideM" in cigar_o:
            rm = {k: [v[0] * sx, v[1] * sz, v[2] * sy] for k, v in cigar_o["rideM"].items()}
            cigar_o["rideM"] = rm

    # 6. Bake target colour onto our UVs when target carries colour
    baked_color_path = None
    if has_color:
        baked_color_path = os.path.splitext(args.out)[0] + "_baked_albedo.jpg"
        _bake_target_color(src_head, tgt_obj, baked_color_path, bake_size=args.bake_size)
    elif args.fallback_color == "clay":
        for mat in src_head.data.materials:
            if mat and mat.use_nodes and ("head" in mat.name.lower() or "skin" in mat.name.lower()):
                bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                if bsdf is not None:
                    for lnk in list(bsdf.inputs["Base Color"].links):
                        mat.node_tree.links.remove(lnk)
                    bsdf.inputs["Base Color"].default_value = (0.72, 0.56, 0.46, 1.0)

    bpy.data.objects.remove(tgt_obj, do_unlink=True)
    for o in list(bpy.data.objects):
        if o not in src_objs:
            bpy.data.objects.remove(o, do_unlink=True)

    # 7. Export film GLB and optional rough GLB
    _export_glb(args.out)
    film_bytes = os.path.getsize(args.out)

    rough_bytes = None
    if args.rough_out:
        _export_rough_lod(src_head, args.rough_out)
        rough_bytes = os.path.getsize(args.rough_out)

    rep = {
        "source": args.source,
        "target": args.target,
        "out": args.out,
        "out_bytes": film_bytes,
        "rough_out": args.rough_out,
        "rough_bytes": rough_bytes,
        "point_count": n_verts,
        "uv_layers": uv_count,
        "shape_count": len(shape_names),
        "shape_names_sample": shape_names[:5] + ["..."] + shape_names[-3:],
        "axis_canonicalization": axis_note,
        "target_body_kind": tb["body_kind"],
        "target_has_bust": tb["has_bust"],
        "target_material_count": mat_count,
        "target_uniform_scale": round(s_uni, 5),
        "proportion_scale_xyz": [round(sx, 4), round(sy, 4), round(sz, 4)],
        "surface_dist_mean_mm": round(mean_dist_mm, 2),
        "surface_dist_p95_mm": round(p95_dist_mm, 2),
        "mouth_gap_delta_mm": round(mouth_gap_delta_mm, 2),
        "lid_eye_offset_mm": round(max(lid_eye_offsets_mm), 2) if lid_eye_offsets_mm else 0.0,
        "jaw_neck_roughness_mm": round(jaw_neck_roughness_mm, 2),
        "target_had_color": has_color,
        "baked_color_path": baked_color_path,
        "fallback_color_used": None if has_color else args.fallback_color,
    }
    if args.report:
        os.makedirs(os.path.dirname(os.path.abspath(args.report)), exist_ok=True)
        with open(args.report, "w", encoding="utf-8") as f:
            json.dump(rep, f, indent=2)
    print("WRAP_REPORT", json.dumps(rep))


if __name__ == "__main__":
    main()

"""Pass 19 Step 5: Conform our head's topology + 68 shapes to any target head mesh.

Preserves our exact vertex count, vertex order, UVs, and all 68 shape key names;
carries every shape key's deltas scaled to the target head's proportions; repositions
eyeballs and cigar; and bakes the target mesh's colour onto our existing UVs when
the target carries material/texture or vertex colour.

Usage:
  .tools/blender/blender --background --factory-startup --python \\
    pipeline/heads/sal/wrap_head_to_target.py -- \\
    --source public/models/sal/sal-head.film.glb \\
    --target <target_head.glb> \\
    --out <wrapped_head.glb> \\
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


def _parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    p = argparse.ArgumentParser(description="Conform our 68-shape head topology to a target head mesh.")
    p.add_argument("--source", required=True, help="Our source head .glb (e.g. public/models/sal/sal-head.film.glb)")
    p.add_argument("--target", required=True, help="Target head or bust .glb/.obj/.ply to conform onto")
    p.add_argument("--out", required=True, help="Output wrapped .glb path (keep off public/ for stand-ins)")
    p.add_argument("--report", default=None, help="Optional JSON report path")
    p.add_argument("--bake-size", type=int, default=1536, help="UV albedo bake resolution when target has colour")
    p.add_argument(
        "--fallback-color",
        choices=("source", "clay"),
        default="source",
        help="What to use if target mesh has no colour/material (default: source)",
    )
    return p.parse_args(argv)


def _import_mesh(path):
    before = set(bpy.data.objects)
    ext = os.path.splitext(path)[1].lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=path)
    elif ext == ".ply":
        bpy.ops.wm.ply_import(filepath=path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path)
    else:
        raise ValueError(f"Unsupported mesh extension: {ext}")
    return [o for o in bpy.data.objects if o not in before]


def _world_verts(obj):
    me = obj.data
    n = len(me.vertices)
    co = np.empty(n * 3, dtype=np.float64)
    me.vertices.foreach_get("co", co)
    V = co.reshape(n, 3)
    M = np.array(obj.matrix_world, dtype=np.float64)
    return V @ M[:3, :3].T + M[:3, 3]


def _detect_head_bounds(V):
    """Find head-only Z bounds on either a head-only mesh or a bust/full-body mesh."""
    zmin, zmax = float(V[:, 2].min()), float(V[:, 2].max())
    H = zmax - zmin
    slices = []
    for f in np.linspace(0.05, 0.95, 37):
        z = zmin + f * H
        m = np.abs(V[:, 2] - z) < 0.025 * H
        if np.any(m):
            wx = float(V[m, 0].max() - V[m, 0].min())
            slices.append((f, z, wx))
    upper_w = max(wx for f, z, wx in slices if f >= 0.55)
    lower_w = max(wx for f, z, wx in slices if f <= 0.35)
    has_bust = lower_w > 1.25 * upper_w
    if has_bust:
        # Find narrowest neck slice between lower_w and upper head peak
        cand = [(f, z, wx) for f, z, wx in slices if 0.25 <= f <= 0.65]
        _, z_neck, _ = min(cand, key=lambda t: t[2])
        # Keep head + short neck stub below constriction
        z_head_bot = z_neck - 0.16 * (zmax - z_neck)
    else:
        z_neck = zmin + 0.15 * H
        z_head_bot = zmin
    m_head = V[:, 2] >= z_head_bot
    Vh = V[m_head]
    # Nose/frontmost point in middle-upper face (above neck, below crown)
    m_face = (Vh[:, 2] >= (z_neck + 0.20 * (zmax - z_neck))) & (Vh[:, 2] <= (zmax - 0.15 * (zmax - z_neck)))
    Vf = Vh[m_face] if np.any(m_face) else Vh
    i_nose = int(np.argmin(Vf[:, 1]))
    nose_pt = Vf[i_nose]
    return {
        "has_bust": has_bust,
        "z_neck": float(z_neck),
        "z_bot": float(z_head_bot),
        "z_top": float(zmax),
        "z_nose": float(nose_pt[2]),
        "y_nose": float(nose_pt[1]),
        "x_nose": float(nose_pt[0]),
        "crown_to_nose": float(zmax - nose_pt[2]),
        "head_h": float(zmax - z_neck),
        "head_w": float(Vf[:, 0].max() - Vf[:, 0].min()),
        "head_d": float(Vf[:, 1].max() - Vf[:, 1].min()),
        "x_mid": float(0.5 * (Vf[:, 0].max() + Vf[:, 0].min())),
        "y_front": float(Vf[:, 1].min()),
        "y_back": float(Vf[:, 1].max()),
    }


def _build_adjacency(me, n_verts):
    nbrs = [[] for _ in range(n_verts)]
    for e in me.edges:
        a, b = e.vertices[0], e.vertices[1]
        nbrs[a].append(b)
        nbrs[b].append(a)
    return nbrs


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
                    # Check if non-default flat material colour
                    col = tuple(bc.default_value[:3])
                    if max(abs(col[0] - 0.8), abs(col[1] - 0.8), abs(col[2] - 0.8)) > 0.02:
                        return True
    return False


def _bake_target_color(src_head, tgt_obj, out_img_path, bake_size=1536):
    """Bake aligned target mesh's diffuse colour onto src_head's existing UV map."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8
    scene.cycles.use_denoising = False

    img = bpy.data.images.new("BakedTargetAlbedo", width=bake_size, height=bake_size, alpha=False)
    img.colorspace_settings.name = "sRGB"

    # Temporarily attach an unlinked Image Texture node as active bake target on every material of src_head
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
    img.file_format = "PNG"
    img.save()

    # Wire the baked image into src_head's skin material Base Color
    for nt, tn in temp_nodes:
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if bsdf is not None:
            nt.links.new(tn.outputs["Color"], bsdf.inputs["Base Color"])
    img.pack()
    return out_img_path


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

    # Cache all 68 shape deltas before moving Basis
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

    # Build spatially-welded adjacency (glTF splits vertices along UV seams; welding within 0.05 mm
    # keeps UV seams airtight during Laplacian smoothing and identifies true topological shells).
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

    # Largest spatially-welded connected shell is the outer head/face skin;
    # all other shells (hair cap, ears, teeth, gums, tongue, mouth_interior) are carried
    # by the smooth displacement of their nearest outer-skin vertices so they never z-fight
    # or poke through the wrapped skin.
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

    # Also protect deep inner-mouth lining, eye sockets, and inner lip fold from collapsing onto target
    x, y, z = V_src[:, 0], V_src[:, 1], V_src[:, 2]
    ax = np.abs(x)
    # Eye opening protection mask (keep lid rims following smooth surround rather than snapping into closed eye)
    d_eye_l = np.sqrt(((x - 0.036) / 0.019) ** 2 + ((z - 0.000) / 0.013) ** 2)
    d_eye_r = np.sqrt(((x + 0.036) / 0.019) ** 2 + ((z - 0.000) / 0.013) ** 2)
    in_eye_open = (np.minimum(d_eye_l, d_eye_r) < 1.0) & (y < -0.002)
    # Mouth slit / inner lip cavity / inner mouth bag protection:
    # The inner mouth bag is connected to the inner lip edge (part of shell 0) and sits
    # behind the lips/chin; protect it from projecting forward onto the target chin!
    nrms = np.empty(n_verts * 3, dtype=np.float64)
    me_src.vertices.foreach_get("normal", nrms)
    N_w = nrms.reshape(n_verts, 3) @ R_src.T
    in_mouth_bag = (
        (ax < 0.052)
        & (z > -0.115)
        & (z < -0.038)
        & (y > -0.025)
        & ((y > -0.008) | (N_w[:, 1] > -0.15))
    )
    in_mouth_cavity = ((ax < 0.038) & (z > -0.088) & (z < -0.056) & (y > -0.025) & (y < 0.015)) | in_mouth_bag
    # Lower neck skirt fade so shoulders/collar on a bust never pull the neck cylinder outward
    t_neck = np.clip((z - (-0.155)) / 0.035, 0.0, 1.0)
    w_neck_ok = t_neck * t_neck * (3.0 - 2.0 * t_neck)
    # Outer wrap weight (1 on exterior head/face, faded on eye lids, mouth slit, and lower neck rim)
    w_wrap = is_skin.astype(np.float64) * (0.20 + 0.80 * w_neck_ok)
    w_wrap[in_eye_open] = 0.08
    w_wrap[in_mouth_cavity] = 0.0

    # Source head bounds (crown to nose-tip for landmark-true scale alignment!)
    src_skin = V_src[is_skin]
    src_z_top = float(src_skin[:, 2].max())
    i_src_nose = int(np.argmin(src_skin[:, 1]))
    src_nose_pt = src_skin[i_src_nose]
    src_crown_to_nose = float(src_z_top - src_nose_pt[2])
    src_z_neck = -0.145
    src_y_front = float(src_nose_pt[1])
    src_y_back = float(src_skin[:, 1].max())
    src_head_w = float(src_skin[:, 0].max() - src_skin[:, 0].min())
    src_head_d = src_y_back - src_y_front

    # 2. Import target mesh and align its head region to our source head's frame
    tgt_objs = _import_mesh(args.target)
    tgt_meshes = [o for o in tgt_objs if o.type == "MESH"]
    if not tgt_meshes:
        raise RuntimeError(f"No mesh found in target: {args.target}")
    has_color = _target_has_color(tgt_meshes)

    # Join target meshes into one object for BVH & bake
    bpy.ops.object.select_all(action="DESELECT")
    for o in tgt_meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = tgt_meshes[0]
    if len(tgt_meshes) > 1:
        bpy.ops.object.join()
    tgt_obj = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    V_tgt_raw = _world_verts(tgt_obj)
    tb = _detect_head_bounds(V_tgt_raw)

    # Uniform scale matching target crown-to-nose height to source crown-to-nose height
    # so nose, eyes, brows, and crown align right on top of each other while preserving target proportions!
    s_uni = src_crown_to_nose / max(tb["crown_to_nose"], 1e-6)
    tx = -tb["x_mid"] * s_uni
    ty = src_y_front - tb["y_nose"] * s_uni
    tz = src_z_top - tb["z_top"] * s_uni

    # Apply alignment transform directly to tgt_obj vertices
    V_tgt_al = V_tgt_raw * s_uni + np.array([tx, ty, tz], dtype=np.float64)
    tgt_obj.data.vertices.foreach_set("co", V_tgt_al.ravel())
    tgt_obj.data.update()

    # Build BVHTree on aligned target head triangles (strictly above collar/shoulder cut!)
    me_t = tgt_obj.data
    me_t.calc_loop_triangles()
    t_verts = [Vector(v) for v in V_tgt_al]
    t_polys = []
    z_cut = (tb["z_neck"] * s_uni + tz) - 0.025
    for lt in me_t.loop_triangles:
        i0, i1, i2 = lt.vertices
        if V_tgt_al[i0, 2] >= z_cut and V_tgt_al[i1, 2] >= z_cut and V_tgt_al[i2, 2] >= z_cut:
            t_polys.append((i0, i1, i2))
    bvh = BVHTree.FromPolygons(t_verts, t_polys)

    # 3. Multi-stage Laplacian-regularized surface wrap (keeps exact point order & topology!)
    # Uses the spatially-welded `nbrs` built above so UV seams stay airtight.
    skin_idx = np.where(is_skin)[0]
    P = V_src.copy()

    # Stronger Laplacian regularization keeps lips, nose wings, and eye lids clean and non-folding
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
        # Smooth displacement field over all skin vertices (carrying eye-lid & mouth-slit frames smoothly!)
        D_step = _laplacian_smooth(D_step, nbrs, skin_idx, iters=sm_iters, lam=sm_lam)
        P[skin_idx] += D_step[skin_idx]

    # Carry non-skin shells cleanly:
    # - Internal oral shells (teeth, gums, tongue, mouth_interior) ride inside the wrapped mouth cavity
    # - Exterior accessory shells (hair cap, ears) ride smoothly on their k=8 nearest skin vertices
    #   preserving exact proud thickness with zero z-fighting!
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

    # Measure final surface conform distance on exterior face/skull skin
    dists_mm = []
    for i in skin_idx:
        if w_wrap[i] >= 0.9:
            loc, _, _, dist = bvh.find_nearest(Vector(P[i]))
            if loc is not None:
                dists_mm.append(dist * 1000.0)
    mean_dist_mm = float(np.mean(dists_mm)) if dists_mm else 0.0
    p95_dist_mm = float(np.percentile(dists_mm, 95)) if dists_mm else 0.0

    # Reposition eyeballs to match wrapped eye sockets (keep iris cleanly framed inside open lids!)
    for eye_o, sign in ((eyeball_l, 1.0), (eyeball_r, -1.0)):
        if eye_o is None:
            continue
        m_sock = (
            is_skin
            & (np.abs(V_src[:, 0] - sign * 0.036) < 0.014)
            & (np.abs(V_src[:, 2]) < 0.010)
            & (V_src[:, 1] < -0.012)
        )
        if np.any(m_sock):
            shift = (P[m_sock] - V_src[m_sock]).mean(axis=0)
            eye_o.location = Vector((eye_o.location.x + shift[0], eye_o.location.y + shift[1], eye_o.location.z + shift[2]))

    # 4. Carry all 68 shape keys scaled to the wrapped head's new proportions!
    wrap_skin = P[is_skin]
    sx = float((wrap_skin[:, 0].max() - wrap_skin[:, 0].min()) / max(src_head_w, 1e-6))
    sy = float((wrap_skin[:, 1].max() - wrap_skin[:, 1].min()) / max(src_head_d, 1e-6))
    sz = float((wrap_skin[:, 2].max() - wrap_skin[:, 2].min()) / max(src_z_top - float(src_skin[:, 2].min()), 1e-6))
    scale_vec = np.array([sx, sy, sz], dtype=np.float64)

    # Convert P back to src_head local coordinates and update Basis + all 68 shape keys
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

    # 5. Bake target colour onto our existing UVs when target carries colour
    baked_color_path = None
    if has_color:
        baked_color_path = os.path.splitext(args.out)[0] + "_baked_albedo.png"
        _bake_target_color(src_head, tgt_obj, baked_color_path, bake_size=args.bake_size)
    elif args.fallback_color == "clay":
        # Neutral matte clay colour on skin material if explicitly requested
        for mat in src_head.data.materials:
            if mat and mat.use_nodes and ("head" in mat.name.lower() or "skin" in mat.name.lower()):
                bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                if bsdf is not None:
                    for lnk in list(bsdf.inputs["Base Color"].links):
                        mat.node_tree.links.remove(lnk)
                    bsdf.inputs["Base Color"].default_value = (0.72, 0.56, 0.46, 1.0)

    # Remove target mesh before exporting wrapped head GLB
    bpy.data.objects.remove(tgt_obj, do_unlink=True)
    for o in list(bpy.data.objects):
        if o not in src_objs:
            bpy.data.objects.remove(o, do_unlink=True)

    # 6. Export wrapped GLB with exact point order, UVs, and all 68 shapes
    bpy.ops.export_scene.gltf(
        filepath=args.out,
        export_format="GLB",
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_morph=True,
        export_morph_normal=False,
        export_extras=True,
    )

    rep = {
        "source": args.source,
        "target": args.target,
        "out": args.out,
        "out_bytes": os.path.getsize(args.out),
        "point_count": n_verts,
        "uv_layers": uv_count,
        "shape_count": len(shape_names),
        "shape_names_sample": shape_names[:5] + ["..."] + shape_names[-3:],
        "target_has_bust": tb["has_bust"],
        "target_uniform_scale": round(s_uni, 5),
        "proportion_scale_xyz": [round(sx, 4), round(sy, 4), round(sz, 4)],
        "surface_dist_mean_mm": round(mean_dist_mm, 2),
        "surface_dist_p95_mm": round(p95_dist_mm, 2),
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

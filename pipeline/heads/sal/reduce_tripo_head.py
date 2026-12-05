#!/usr/bin/env python3
"""Reduce Brandon's Tripo Sal head GLB (sal_head_tripo_d1bfb1bd.glb) to film & rough tiers.

Cuts the bust cleanly along the slanted collar line (removing jacket, tie, and shirt collar),
adds a short tucked neck skirt so the head seats cleanly into Sal's body collar, aligns to
sal_head_mount local coordinates, decimates to film and rough triangle budgets, resizes
Brandon's 4K color/normal/roughness textures, and exports both GLBs with zero shape keys
(B969 First Proof).

Usage:
  .tools/blender/blender --background --factory-startup --python \
      pipeline/heads/sal/reduce_tripo_head.py -- \
      --input /tmp/brandon_sal/sal_head_tripo_d1bfb1bd.glb \
      --out-dir out/work/brandon_sal
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import sys
import tempfile

import bmesh
import bpy
import mathutils
import numpy as np


EXPECTED_SHA256 = "cafbfc00ba20383432a8a6bca0604a43e3e80ce02b9b2fd04f66cddc301989cc"

# Collar cut plane in raw Tripo world coordinates (X=left/right, -Y=front, +Z=up).
# Follows the cream shirt collar seam: rises from Z~0.195 under the front chin (Y=-0.22)
# to Z~0.355 at the back of the neck (Y=+0.18), plus slight upward curve at |X| sides
# so the flared shirt collar points on the jowls are completely removed.
COLLAR_Z0 = 0.278       # Z at (X=0, Y=0)
COLLAR_SLOPE_Y = 0.42   # rises toward +Y (back of neck)
COLLAR_CURVE_X = 0.35   # rises slightly with X^2 to clear flared collar sides

# Alignment from raw Tripo world space -> sal_head_mount local space.
# Raw eyes center ~= (0.0, -0.254, 0.490); raw crown Z = 0.7091.
# Target sal_head_mount: eyes ~= (0.0, -0.005, 0.015), crown ~= +0.131,
# collar rim ~= -0.145..-0.100 (tucking cleanly into sal_shirt collar at Z=-0.1405).
RAW_PIVOT = (0.0, -0.205, 0.490)
TARGET_PIVOT = (0.0, 0.004, 0.012)
UNIFORM_SCALE = 0.535

# Neck skirt extension downward (in final mount-local meters) to tuck cleanly inside sal_shirt collar.
NECK_SKIRT_DROP = 0.045
NECK_SKIRT_TAPER = 0.90


TIERS = {
    "film": {
        "target_tris": 60000,
        "basecolor_size": 2048,
        "basecolor_fmt": "JPEG",
        "basecolor_quality": 90,
        "normal_size": 1536,
        "normal_fmt": "PNG",
        "rm_size": 1024,
        "rm_fmt": "JPEG",
        "rm_quality": 85,
        "max_bytes": 9_500_000,
    },
    "rough": {
        "target_tris": 15000,
        "basecolor_size": 1024,
        "basecolor_fmt": "JPEG",
        "basecolor_quality": 85,
        "normal_size": 1024,
        "normal_fmt": "JPEG",
        "normal_quality": 90,
        "rm_size": 512,
        "rm_fmt": "JPEG",
        "rm_quality": 80,
        "max_bytes": 4_000_000,
    },
}


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    p = argparse.ArgumentParser(description="Reduce Brandon's Tripo Sal head GLB.")
    p.add_argument("--input", required=True, help="Path to sal_head_tripo_d1bfb1bd.glb")
    p.add_argument("--out-dir", required=True, help="Output directory for reduced GLBs")
    p.add_argument("--skip-sha256", action="store_true", help="Skip sha256 check")
    p.add_argument("--tiers", default="film,rough", help="Comma-separated tiers to export")
    return p.parse_args(argv)


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def collar_cut_z(x: float, y: float) -> float:
    return COLLAR_Z0 + COLLAR_SLOPE_Y * y + COLLAR_CURVE_X * (x * x)


def cut_at_collar_and_align(obj: bpy.types.Object) -> None:
    """Apply world transform, cut cleanly along collar curve, keep head island, add neck skirt, align."""
    # Bake world transform into mesh data
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    mesh = obj.data
    n = len(mesh.vertices)
    co = np.empty(n * 3, dtype=np.float32)
    mesh.vertices.foreach_get("co", co)
    co = co.reshape(n, 3)

    # First fast cull via numpy: mark faces whose vertices are all well below the collar cut
    # (keeps bmesh processing fast on 5M tris -> ~2.2M tris!)
    # Even better: load into bmesh directly and delete vertices below collar_cut_z(x, y),
    # then smooth the boundary loop slightly so the cut edge is razor-clean.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()

    # Delete vertices below the collar surface
    to_del = [v for v in bm.verts if v.co.z < collar_cut_z(v.co.x, v.co.y)]
    bmesh.ops.delete(bm, geom=to_del, context="VERTS")

    # Weld coincident vertices along Tripo UV-chart boundaries (UVs live on loops, so all UV
    # seams are preserved while making the mesh watertight for clean decimation and neck skirt).
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)

    # Keep only the main connected head component (drop any tiny stray islands < 500 verts)
    visited = set()
    stray = []
    for v in bm.verts:
        if v in visited:
            continue
        comp = []
        stack = [v]
        visited.add(v)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.link_edges:
                other = e.other_vert(cur)
                if other not in visited:
                    visited.add(other)
                    stack.append(other)
        if len(comp) < 500:
            stray.extend(comp)

    if stray:
        bmesh.ops.delete(bm, geom=stray, context="VERTS")

    # Tag ONLY collar-rim boundary edges (near collar_cut_z), NOT internal UV seam edges!
    collar_rim_edges = [
        e for e in bm.edges
        if e.is_boundary and all(
            v.co.z <= collar_cut_z(v.co.x, v.co.y) + 0.015 for v in e.verts
        )
    ]

    # Align to sal_head_mount local space BEFORE extruding the neck skirt
    px, py, pz = RAW_PIVOT
    tx, ty, tz = TARGET_PIVOT
    s = UNIFORM_SCALE
    for v in bm.verts:
        v.co.x = (v.co.x - px) * s + tx
        v.co.y = (v.co.y - py) * s + ty
        v.co.z = (v.co.z - pz) * s + tz

    # Extrude ONLY the open collar rim downward in 3 smooth rings to a flat horizontal base
    # at Z = -0.195 (tucked cleanly inside sal_shirt collar at Z = -0.1405) with smooth normals
    # and uniform neck-skin UVs (no vertical fluted streaks).
    boundary_edges = collar_rim_edges
    if boundary_edges:
        bverts = list({v for e in boundary_edges for v in e.verts})
        bset = set(bverts)
        # Build rim adjacency for Laplacian smoothing of the jagged triangle cut boundary
        rim_adj: dict = {v: [] for v in bverts}
        for e in boundary_edges:
            u, w = e.verts[0], e.verts[1]
            rim_adj[u].append(w)
            rim_adj[w].append(u)
        for _ in range(12):
            new_pos = {}
            for v in bverts:
                nbs = rim_adj[v]
                if len(nbs) >= 2:
                    avg = sum((nb.co for nb in nbs), mathutils.Vector((0.0, 0.0, 0.0))) / len(nbs)
                    new_pos[v] = v.co.lerp(avg, 0.5)
            for v, p in new_pos.items():
                v.co = p

        cx = sum(v.co.x for v in bverts) / len(bverts)
        cy = sum(v.co.y for v in bverts) / len(bverts)

        # Sample each rim vertex's existing UV from an interior face
        uv_layer = bm.loops.layers.uv.active
        rim_uv = {}
        if uv_layer is not None:
            for f in bm.faces:
                for lp in f.loops:
                    if lp.vert in bset and lp.vert not in rim_uv:
                        rim_uv[lp.vert] = lp[uv_layer].uv.copy()

        # Extrude 2 smooth rings downward by NECK_SKIRT_DROP, tapering gently inward
        cur_edges = boundary_edges
        orig_co = {v: v.co.copy() for v in bverts}
        parent_rim = {v: v for v in bverts}
        ring_steps = [(0.45, 0.96), (1.00, NECK_SKIRT_TAPER)]
        all_skirt_verts = set()
        for frac, taper in ring_steps:
            ret = bmesh.ops.extrude_edge_only(bm, edges=cur_edges)
            new_verts = [g for g in ret["geom"] if isinstance(g, bmesh.types.BMVert)]
            new_edges = [g for g in ret["geom"] if isinstance(g, bmesh.types.BMEdge)]
            new_set = set(new_verts)
            all_skirt_verts.update(new_verts)
            for v in new_verts:
                for e in v.link_edges:
                    nb = e.other_vert(v)
                    if nb in parent_rim:
                        parent_rim[v] = parent_rim[nb]
                        break
            for v in new_verts:
                p0 = orig_co[parent_rim[v]]
                v.co.x = cx + (p0.x - cx) * taper
                v.co.y = cy + (p0.y - cy) * taper
                v.co.z = p0.z - NECK_SKIRT_DROP * frac
            cur_edges = [e for e in new_edges if e.verts[0] in new_set and e.verts[1] in new_set]
            r_adj: dict = {v: [] for v in new_verts}
            for e in cur_edges:
                r_adj[e.verts[0]].append(e.verts[1])
                r_adj[e.verts[1]].append(e.verts[0])
            for _ in range(10):
                np_r = {}
                for v in new_verts:
                    nbs = r_adj[v]
                    if len(nbs) >= 2:
                        avg = sum((nb.co for nb in nbs), mathutils.Vector((0.0, 0.0, 0.0))) / len(nbs)
                        np_r[v] = v.co.lerp(avg, 0.5)
                for v, p in np_r.items():
                    v.co = p

        # Each skirt vertex inherits its OWN parent rim vertex's exact UV (zero atlas crossing!)
        if uv_layer is not None:
            for f in bm.faces:
                if not any(v in all_skirt_verts for v in f.verts):
                    continue
                for lp in f.loops:
                    pr = parent_rim.get(lp.vert, lp.vert)
                    if pr in rim_uv:
                        lp[uv_layer].uv = rim_uv[pr]

    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def extract_source_images(obj: bpy.types.Object) -> dict[str, bpy.types.Image]:
    """Identify basecolor, normal, and roughness/metallic images from the imported material."""
    imgs: dict[str, bpy.types.Image] = {}
    for mat in obj.data.materials:
        if not mat or not mat.use_nodes:
            continue
        for node in mat.node_tree.nodes:
            if node.type != "TEX_IMAGE" or not node.image:
                continue
            name_l = node.image.name.lower()
            if "basecolor" in name_l or "albedo" in name_l or "color" in name_l:
                imgs["basecolor"] = node.image
            elif "normal" in name_l:
                imgs["normal"] = node.image
            elif "rm" in name_l or "rough" in name_l or "metal" in name_l:
                imgs["rm"] = node.image
            else:
                # Fallback by socket link
                for out in node.outputs:
                    for lnk in out.links:
                        sn = lnk.to_socket.name.lower()
                        if "base color" in sn:
                            imgs.setdefault("basecolor", node.image)
                        elif "rough" in sn or "metal" in sn:
                            imgs.setdefault("rm", node.image)
                        elif "normal" in sn or "color" in sn:
                            imgs.setdefault("normal", node.image)
    return imgs


def save_resized_image(
    src_img: bpy.types.Image,
    out_path: str,
    size: int,
    fmt: str,
    quality: int = 90,
) -> bpy.types.Image:
    """Duplicate, resize, save as JPEG/PNG, and reload so glTF exporter embeds the exact compressed file."""
    dup = src_img.copy()
    dup.scale(size, size)
    scene = bpy.context.scene
    scene.render.image_settings.file_format = fmt
    if fmt == "JPEG":
        scene.render.image_settings.quality = quality
        scene.render.image_settings.color_mode = "RGB"
    else:
        scene.render.image_settings.color_mode = "RGB"
        scene.render.image_settings.compression = 90
    dup.save_render(filepath=out_path, scene=scene)
    bpy.data.images.remove(dup)
    loaded = bpy.data.images.load(out_path, check_existing=False)
    loaded.pack()
    return loaded


def build_clean_material(
    basecolor_img: bpy.types.Image,
    normal_img: bpy.types.Image | None,
    rm_img: bpy.types.Image | None,
) -> bpy.types.Material:
    """Create a clean glTF-ready Principled BSDF named 'clay_head' (KEPT by wear.ts)."""
    mat = bpy.data.materials.new(name="clay_head")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # Base color
    tex_bc = nt.nodes.new("ShaderNodeTexImage")
    tex_bc.image = basecolor_img
    tex_bc.image.colorspace_settings.name = "sRGB"
    nt.links.new(tex_bc.outputs["Color"], bsdf.inputs["Base Color"])

    # Roughness / Metallic (Tripo rm.jpg: G=Roughness, B=Metallic per glTF ORM convention)
    if rm_img is not None:
        tex_rm = nt.nodes.new("ShaderNodeTexImage")
        tex_rm.image = rm_img
        tex_rm.image.colorspace_settings.name = "Non-Color"
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(tex_rm.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
        nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    else:
        bsdf.inputs["Roughness"].default_value = 0.65
        bsdf.inputs["Metallic"].default_value = 0.0

    # Normal map
    if normal_img is not None:
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = normal_img
        tex_n.image.colorspace_settings.name = "Non-Color"
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 1.0
        nt.links.new(tex_n.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def export_tier(
    base_obj: bpy.types.Object,
    src_imgs: dict[str, bpy.types.Image],
    tier_name: str,
    cfg: dict,
    out_path: str,
    tmp_dir: str,
) -> dict:
    # Duplicate cut head object & mesh
    obj = base_obj.copy()
    obj.data = base_obj.data.copy()
    obj.name = "head"
    obj.data.name = "head_mesh"
    bpy.context.collection.objects.link(obj)

    # Decimate to target triangle count
    cur_tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    ratio = min(1.0, cfg["target_tris"] / max(1, cur_tris))
    if ratio < 0.999:
        mod = obj.modifiers.new(name="Decimate", type="DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = ratio
        mod.use_collapse_triangulate = True
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)

    # Smooth shading
    obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
    obj.data.update()

    # Resize & pack textures for this tier
    ext_map = {"JPEG": "jpg", "PNG": "png"}
    bc_path = os.path.join(tmp_dir, f"{tier_name}_basecolor.{ext_map[cfg['basecolor_fmt']]}")
    bc_img = save_resized_image(
        src_imgs["basecolor"], bc_path, cfg["basecolor_size"], cfg["basecolor_fmt"], cfg.get("basecolor_quality", 90)
    )
    n_img = None
    if "normal" in src_imgs:
        n_path = os.path.join(tmp_dir, f"{tier_name}_normal.{ext_map[cfg['normal_fmt']]}")
        n_img = save_resized_image(
            src_imgs["normal"], n_path, cfg["normal_size"], cfg["normal_fmt"], cfg.get("normal_quality", 90)
        )
    rm_img = None
    if "rm" in src_imgs:
        rm_path = os.path.join(tmp_dir, f"{tier_name}_rm.{ext_map[cfg['rm_fmt']]}")
        rm_img = save_resized_image(
            src_imgs["rm"], rm_path, cfg["rm_size"], cfg["rm_fmt"], cfg.get("rm_quality", 85)
        )

    mat = build_clean_material(bc_img, n_img, rm_img)
    obj.data.materials.clear()
    obj.data.materials.append(mat)

    # Export selected object alone
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_morph=False,
    )

    verts = len(obj.data.vertices)
    tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    n_bytes = os.path.getsize(out_path)
    co = np.empty(verts * 3, dtype=np.float32)
    obj.data.vertices.foreach_get("co", co)
    co = co.reshape(verts, 3)
    bbox_min = [round(float(v), 4) for v in co.min(axis=0)]
    bbox_max = [round(float(v), 4) for v in co.max(axis=0)]

    # Cleanup duplicate
    bpy.data.objects.remove(obj, do_unlink=True)
    for im in (bc_img, n_img, rm_img):
        if im is not None:
            bpy.data.images.remove(im)
    bpy.data.materials.remove(mat)

    return {
        "tier": tier_name,
        "path": out_path,
        "bytes": n_bytes,
        "max_bytes": cfg["max_bytes"],
        "under_bar": n_bytes <= cfg["max_bytes"],
        "vertices": verts,
        "triangles": tris,
        "bbox_min": bbox_min,
        "bbox_max": bbox_max,
    }


def main() -> None:
    args = parse_args()
    if not os.path.isfile(args.input):
        raise SystemExit(f"Input file not found: {args.input}")
    if not args.skip_sha256:
        got = sha256_file(args.input)
        if got != EXPECTED_SHA256:
            raise SystemExit(f"SHA256 mismatch: got {got}, expected {EXPECTED_SHA256}")
        print(f"SHA256 OK: {got}")

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    bpy.ops.import_scene.gltf(filepath=args.input)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    if not meshes:
        raise SystemExit("No mesh object found in input GLB")
    base_obj = meshes[0]
    src_imgs = extract_source_images(base_obj)
    print("Source images:", {k: (v.name, v.size[:]) for k, v in src_imgs.items()})

    cut_at_collar_and_align(base_obj)
    print(
        f"After collar cut + align: {len(base_obj.data.vertices)} verts, "
        f"{len(base_obj.data.polygons)} polys"
    )

    tiers_req = [t.strip() for t in args.tiers.split(",") if t.strip()]
    results = []
    with tempfile.TemporaryDirectory(prefix="sal_tripo_tex_") as tmp_dir:
        for tier_name in tiers_req:
            cfg = TIERS[tier_name]
            out_path = os.path.join(args.out_dir, f"sal-head.{tier_name}.glb")
            res = export_tier(base_obj, src_imgs, tier_name, cfg, out_path, tmp_dir)
            results.append(res)
            print(
                f"TIER {tier_name}: {res['bytes']:,} bytes (bar {res['max_bytes']:,}) | "
                f"{res['vertices']:,} verts | {res['triangles']:,} tris | "
                f"bbox {res['bbox_min']}..{res['bbox_max']}"
            )

    summary_path = os.path.join(args.out_dir, "reduction_summary.json")
    with open(summary_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print(f"Wrote {summary_path}")


if __name__ == "__main__":
    main()

"""Deterministic Blender 5.x builder for the VR Poker table unit loose props (Pass 2).

Exports `table_props.film.glb` or `table_props.rough.glb` containing all 18 `table.thing.*`
props (plus `table.thing.beer-case` and `table.thing.cigar-box` sub-variants used in
`src/scenes/table/kinds.ts`). Every prop is a single mesh object with 1 material (preserving
single-draw InstancedMesh rendering), centered at local origin (0, 0, 0) in Three.js Y-up
with exact stand-in bounding sizes from `src/scenes/table/kinds.ts`.

Run via:
  .tools/blender/blender -b --factory-startup --python pipeline/blender/table/build_props.py -- \
    --set film --out public/models/table/table_props.film.glb
"""

from __future__ import annotations

import argparse
import json
import math
import sys
import tempfile
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector
import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import prop_textures as ptex  # noqa: E402


def r2b(tx: float, ty: float, tz: float) -> Vector:
    """Convert Three.js Y-up (x, y, z) to Blender Z-up (x, -z, y)."""
    return Vector((tx, -tz, ty))


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def save_and_pack_image(name: str, arr: np.ndarray, colorspace: str, tmpdir: Path) -> bpy.types.Image:
    """Save numpy float32 [0..1] array as JPEG (RGB) or PNG (RGBA) with explicit sRGB->linear fix."""
    data = arr.astype(np.float32, copy=True)
    has_alpha = data.ndim == 3 and data.shape[2] == 4

    if colorspace == "sRGB":
        rgb = np.clip(data[:, :, :3], 0.0, 1.0)
        data[:, :, :3] = np.where(rgb <= 0.04045, rgb / 12.92, np.power((rgb + 0.055) / 1.055, 2.4)).astype(np.float32)

    if data.ndim == 2:
        h, w = data.shape
        rgba = np.ones((h, w, 4), dtype=np.float32)
        rgba[:, :, 0] = data
        rgba[:, :, 1] = data
        rgba[:, :, 2] = data
    elif data.shape[2] == 3:
        h, w, _ = data.shape
        rgba = np.ones((h, w, 4), dtype=np.float32)
        rgba[:, :, :3] = data
    else:
        h, w, _ = data.shape
        rgba = data

    img = bpy.data.images.new(name=name, width=w, height=h, alpha=has_alpha, float_buffer=False)
    img.colorspace_settings.name = colorspace
    img.pixels.foreach_set(rgba.ravel())

    if has_alpha:
        out_file = tmpdir / f"{name}.png"
        img.filepath_raw = str(out_file)
        img.file_format = "PNG"
    else:
        out_file = tmpdir / f"{name}.jpg"
        img.filepath_raw = str(out_file)
        img.file_format = "JPEG"
        bpy.context.scene.render.image_settings.quality = 88

    img.save()
    img.reload()
    img.colorspace_settings.name = colorspace
    img.pack()
    return img


def make_pbr_material(
    name: str,
    tex: dict[str, np.ndarray],
    tmpdir: Path,
    metallic: float = 0.0,
    specular_ior: float = 0.40,
    normal_strength: float = 0.9,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular_ior
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    has_alpha = tex["albedo"].ndim == 3 and tex["albedo"].shape[2] == 4
    img_col = save_and_pack_image(f"{name}_albedo", tex["albedo"], "sRGB", tmpdir)
    n_col = nt.nodes.new("ShaderNodeTexImage")
    n_col.image = img_col
    nt.links.new(n_col.outputs["Color"], bsdf.inputs["Base Color"])
    if has_alpha:
        nt.links.new(n_col.outputs["Alpha"], bsdf.inputs["Alpha"])
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"

    img_rgh = save_and_pack_image(f"{name}_rough", tex["roughness"], "Non-Color", tmpdir)
    n_rgh = nt.nodes.new("ShaderNodeTexImage")
    n_rgh.image = img_rgh
    nt.links.new(n_rgh.outputs["Color"], bsdf.inputs["Roughness"])

    img_nrm = save_and_pack_image(f"{name}_norm", tex["normal"], "Non-Color", tmpdir)
    n_nrm = nt.nodes.new("ShaderNodeTexImage")
    n_nrm.image = img_nrm
    n_map = nt.nodes.new("ShaderNodeNormalMap")
    n_map.inputs["Strength"].default_value = normal_strength
    nt.links.new(n_nrm.outputs["Color"], n_map.inputs["Color"])
    nt.links.new(n_map.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def finalize_mesh(
    bm: bmesh.types.BMesh,
    name: str,
    kind: str,
    part_id: str,
    mat: bpy.types.Material,
    smooth: bool = True,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = smooth
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj["kind"] = kind
    obj["partId"] = part_id
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def add_lathe(
    bm: bmesh.types.BMesh,
    uv_layer,
    profile: list[tuple[float, float, float]],
    seg: int,
    offset: tuple[float, float, float] = (0.0, 0.0, 0.0),
    cap_bottom: bool = True,
    cap_top: bool = True,
    cap_u_range: tuple[float, float] = (0.0, 1.0),
    cap_v_top: float = 0.99,
    cap_v_bot: float = 0.01,
    radial_fn=None,
) -> None:
    """Build a surface of revolution around Y-up axis from [(radius, y, v_uv), ...]."""
    ox, oy, oz = offset
    rings: list[list[bmesh.types.BMVert]] = []
    for r, y, _v in profile:
        ring = []
        for i in range(seg):
            ang = (i / seg) * math.tau
            rr = radial_fn(r, y, ang) if radial_fn else r
            tx = ox + rr * math.cos(ang)
            tz = oz + rr * math.sin(ang)
            ring.append(bm.verts.new(r2b(tx, oy + y, tz)))
        rings.append(ring)

    for ri in range(len(rings) - 1):
        v0 = profile[ri][2]
        v1 = profile[ri + 1][2]
        r0 = rings[ri]
        r1 = rings[ri + 1]
        for i in range(seg):
            j = (i + 1) % seg
            u0 = i / seg
            u1 = (i + 1) / seg
            try:
                f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            except ValueError:
                continue
            for loop, uv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                loop[uv_layer].uv = uv

    if cap_bottom and profile[0][0] > 1e-6:
        c = bm.verts.new(r2b(ox, oy + profile[0][1], oz))
        r0 = rings[0]
        u_mid = 0.5 * (cap_u_range[0] + cap_u_range[1])
        for i in range(seg):
            j = (i + 1) % seg
            try:
                f = bm.faces.new((c, r0[j], r0[i]))
            except ValueError:
                continue
            for loop in f.loops:
                loop[uv_layer].uv = (u_mid, cap_v_bot)

    if cap_top and profile[-1][0] > 1e-6:
        c = bm.verts.new(r2b(ox, oy + profile[-1][1], oz))
        rt = rings[-1]
        u_mid = 0.5 * (cap_u_range[0] + cap_u_range[1])
        for i in range(seg):
            j = (i + 1) % seg
            try:
                f = bm.faces.new((c, rt[i], rt[j]))
            except ValueError:
                continue
            for loop in f.loops:
                loop[uv_layer].uv = (u_mid, cap_v_top)


def add_box(
    bm: bmesh.types.BMesh,
    uv_layer,
    center: tuple[float, float, float],
    size: tuple[float, float, float],
    uv_rect: tuple[float, float, float, float] = (0.0, 0.0, 1.0, 1.0),
    rot_y: float = 0.0,
    rot_x: float = 0.0,
) -> list[bmesh.types.BMVert]:
    """Add an oriented box in Three.js Y-up coords with explicit UV rectangle."""
    hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
    cx, cy, cz = center
    u0, v0, u1, v1 = uv_rect

    local_pts = [
        (-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz),
        (-hx,  hy, -hz), (hx,  hy, -hz), (hx,  hy, hz), (-hx,  hy, hz),
    ]
    cy_a, sy_a = math.cos(rot_y), math.sin(rot_y)
    cx_a, sx_a = math.cos(rot_x), math.sin(rot_x)

    verts = []
    for x, y, z in local_pts:
        # rot_x then rot_y in Y-up
        y1 = y * cx_a - z * sx_a
        z1 = y * sx_a + z * cx_a
        x2 = x * cy_a + z1 * sy_a
        z2 = -x * sy_a + z1 * cy_a
        verts.append(bm.verts.new(r2b(cx + x2, cy + y1, cz + z2)))

    face_defs = [
        (0, 3, 2, 1),  # -Y bottom
        (4, 5, 6, 7),  # +Y top
        (0, 1, 5, 4),  # -Z
        (2, 3, 7, 6),  # +Z
        (0, 4, 7, 3),  # -X
        (1, 2, 6, 5),  # +X
    ]
    uvs = ((u0, v0), (u1, v0), (u1, v1), (u0, v1))
    for ids in face_defs:
        try:
            f = bm.faces.new(tuple(verts[k] for k in ids))
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv
        except ValueError:
            pass
    return verts


# =============================================================================
# 1. table.thing.cards (card)
# =============================================================================
def build_card(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.0635, 0.0006, 0.089
    hw, hh, hd = w * 0.5, h * 0.5, d * 0.5
    r = 0.0045  # rounded corner radius
    arc_steps = 1 if detail == "rough" else 2

    # Build 2D rounded rectangle outline in (x, z)
    outline: list[tuple[float, float]] = []
    corners = [
        (hw - r, hd - r, 0.0, math.pi * 0.5),
        (-(hw - r), hd - r, math.pi * 0.5, math.pi),
        (-(hw - r), -(hd - r), math.pi, math.pi * 1.5),
        (hw - r, -(hd - r), math.pi * 1.5, math.tau),
    ]
    for cx, cz, a0, a1 in corners:
        for k in range(arc_steps + 1):
            a = a0 + (a1 - a0) * (k / arc_steps)
            outline.append((cx + r * math.cos(a), cz + r * math.sin(a)))

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    top_v = [bm.verts.new(r2b(x, hh, z)) for x, z in outline]
    bot_v = [bm.verts.new(r2b(x, -hh, z)) for x, z in outline]

    # Top face (+Y = card FACE, right half of UV atlas u in [0.5, 1.0])
    f_top = bm.faces.new(tuple(reversed(top_v)))
    for loop in f_top.loops:
        v = loop.vert.co
        tx, tz = v.x, -v.y
        u = 0.5 + ((tx / w) + 0.5) * 0.5
        vv = (tz / d) + 0.5
        loop[uv_layer].uv = (u, vv)

    # Bottom face (-Y = card BACK, left half of UV atlas u in [0.0, 0.5])
    f_bot = bm.faces.new(tuple(bot_v))
    for loop in f_bot.loops:
        v = loop.vert.co
        tx, tz = v.x, -v.y
        u = ((tx / w) + 0.5) * 0.5
        vv = (tz / d) + 0.5
        loop[uv_layer].uv = (u, vv)

    # Side paper edges
    n = len(outline)
    for i in range(n):
        j = (i + 1) % n
        f = bm.faces.new((bot_v[i], bot_v[j], top_v[j], top_v[i]))
        for loop in f.loops:
            loop[uv_layer].uv = (0.52, 0.02)

    bmesh.ops.triangulate(bm, faces=bm.faces)
    return finalize_mesh(bm, "table.thing.cards", "card", "table.thing.cards", mat, smooth=False)


# =============================================================================
# 2. table.thing.banded-stack (stack)
# =============================================================================
def build_banded_stack(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.134, 0.006, 0.063
    hw, hh, hd = w * 0.5, h * 0.5, d * 0.5
    nx = 4 if detail == "rough" else 6
    nz = 2 if detail == "rough" else 3

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Build top & bottom grids with subtle currency band bulge in the middle
    def y_mod(x: float, z: float, sign: float) -> float:
        # Subtle 0.4 mm paper band lip around |x| < 0.012 and slight organic hand-held wave
        band = 0.00035 if abs(x) < w * 0.10 else 0.0
        wave = math.sin(x * 38.0) * math.cos(z * 45.0) * 0.00018
        return sign * (hh + band) + wave * (0.0 if sign < 0 else 1.0)

    # Ensure underside never dips below -hh so stacks sit flush on felt and each other
    top_grid: list[list[bmesh.types.BMVert]] = []
    bot_grid: list[list[bmesh.types.BMVert]] = []
    for iz in range(nz + 1):
        fz = iz / nz
        z = -hd + fz * d
        t_row, b_row = [], []
        for ix in range(nx + 1):
            fx = ix / nx
            x = -hw + fx * w
            # Slight bill-edge ruffle on outer perimeter
            ruff = 0.0005 * math.sin(fx * 19.0 + fz * 11.0) if (ix in (0, nx) or iz in (0, nz)) else 0.0
            t_row.append(bm.verts.new(r2b(x + ruff, min(hh + 0.0004, y_mod(x, z, 1.0)), z + ruff * 0.5)))
            b_row.append(bm.verts.new(r2b(x, -hh, z)))
        top_grid.append(t_row)
        bot_grid.append(b_row)

    # Top and bottom faces (UV v in [0, 0.65])
    for iz in range(nz):
        for ix in range(nx):
            u0, u1 = ix / nx, (ix + 1) / nx
            v0, v1 = (iz / nz) * 0.64, ((iz + 1) / nz) * 0.64
            ft = bm.faces.new((top_grid[iz][ix], top_grid[iz + 1][ix], top_grid[iz + 1][ix + 1], top_grid[iz][ix + 1]))
            for loop, uv in zip(ft.loops, ((u0, v0), (u0, v1), (u1, v1), (u1, v0))):
                loop[uv_layer].uv = uv
            fb = bm.faces.new((bot_grid[iz][ix], bot_grid[iz][ix + 1], bot_grid[iz + 1][ix + 1], bot_grid[iz + 1][ix]))
            for loop, uv in zip(fb.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                loop[uv_layer].uv = uv

    # Side walls (UV v in [0.66, 0.99] -> ruffled layered paper edges + band continuation!)
    for ix in range(nx):
        u0, u1 = ix / nx, (ix + 1) / nx
        for iz_edge, rev in ((0, False), (nz, True)):
            quad = (
                (bot_grid[iz_edge][ix], top_grid[iz_edge][ix], top_grid[iz_edge][ix + 1], bot_grid[iz_edge][ix + 1])
                if not rev else
                (bot_grid[iz_edge][ix + 1], top_grid[iz_edge][ix + 1], top_grid[iz_edge][ix], bot_grid[iz_edge][ix])
            )
            f = bm.faces.new(quad)
            for loop, uv in zip(f.loops, ((u0, 0.67), (u0, 0.98), (u1, 0.98), (u1, 0.67))):
                loop[uv_layer].uv = uv

    for iz in range(nz):
        for ix_edge, rev in ((0, True), (nx, False)):
            quad = (
                (bot_grid[iz][ix_edge], top_grid[iz][ix_edge], top_grid[iz + 1][ix_edge], bot_grid[iz + 1][ix_edge])
                if not rev else
                (bot_grid[iz + 1][ix_edge], top_grid[iz + 1][ix_edge], top_grid[iz][ix_edge], bot_grid[iz][ix_edge])
            )
            f = bm.faces.new(quad)
            for loop, uv in zip(f.loops, ((0.05, 0.67), (0.05, 0.98), (0.30, 0.98), (0.30, 0.67))):
                loop[uv_layer].uv = uv

    return finalize_mesh(bm, "table.thing.banded-stack", "stack", "table.thing.banded-stack", mat, smooth=False)


# =============================================================================
# 3. table.thing.roll (roll)
# =============================================================================
def build_roll(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r, h = 0.027, 0.066
    hh = h * 0.5
    seg = 12 if detail == "rough" else 20

    # Slight hourglass cinch in the middle where rubber band squeezes the rolled bills
    profile = [
        (r * 0.97, -hh, 0.00),
        (r * 1.00, -hh * 0.72, 0.10),
        (r * 0.99, -hh * 0.20, 0.26),
        (r * 0.93, -hh * 0.09, 0.29),
        (r * 0.93,  hh * 0.09, 0.34),
        (r * 0.99,  hh * 0.20, 0.37),
        (r * 1.00,  hh * 0.72, 0.52),
        (r * 0.97,  hh, 0.61),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=False, cap_top=False)

    # Build explicit UV-mapped spiral end caps (v in [0.64, 0.99])
    for y_cap, is_top in ((-hh, False), (hh, True)):
        c = bm.verts.new(r2b(0.0, y_cap, 0.0))
        ring = [
            bm.verts.new(r2b(r * 0.97 * math.cos(i / seg * math.tau), y_cap, r * 0.97 * math.sin(i / seg * math.tau)))
            for i in range(seg)
        ]
        for i in range(seg):
            j = (i + 1) % seg
            a0, a1 = i / seg * math.tau, j / seg * math.tau
            f = bm.faces.new((c, ring[i], ring[j]) if is_top else (c, ring[j], ring[i]))
            uv_c = (0.5, 0.81)
            uv_0 = (0.5 + 0.45 * math.cos(a0), 0.81 + 0.16 * math.sin(a0))
            uv_1 = (0.5 + 0.45 * math.cos(a1), 0.81 + 0.16 * math.sin(a1))
            uvs = (uv_c, uv_0, uv_1) if is_top else (uv_c, uv_1, uv_0)
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    return finalize_mesh(bm, "table.thing.roll", "roll", "table.thing.roll", mat, smooth=True)


# =============================================================================
# 4. table.thing.whiskey-glass (glass)
# =============================================================================
def build_whiskey_glass(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r_top = 0.039
    r_bot = 0.034
    h = 0.085
    hh = h * 0.5
    seg = 16 if detail == "rough" else 28

    # Heavy-bottomed rocks tumbler: outer profile + rounded lip + inner wall down to thick base
    profile = [
        (r_bot * 0.92, -hh, 0.02),
        (r_bot,        -hh + 0.003, 0.06),
        (r_bot * 1.02, -hh + 0.015, 0.19),
        (r_top * 0.97,  0.005, 0.55),
        (r_top,         hh - 0.002, 0.95),
        (r_top - 0.002, hh, 0.98),
        (r_top - 0.004, hh - 0.002, 0.95),
        (r_bot - 0.003, -hh + 0.016, 0.22),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.05, cap_v_top=0.18)
    return finalize_mesh(bm, "table.thing.whiskey-glass", "glass", "table.thing.whiskey-glass", mat, smooth=True)


# =============================================================================
# 5. table.thing.liquid (liquid — unit cylinder scaled by [size[0]*0.42, tall, size[0]*0.42])
# =============================================================================
def build_liquid(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    seg = 12 if detail == "rough" else 20
    # Starts at y = -0.36 so it rests cleanly on top of the heavy glass base, up to +0.50 meniscus
    profile = [
        (0.94, -0.36, 0.05),
        (0.98,  0.05, 0.45),
        (1.00,  0.46, 0.85),
        (0.96,  0.50, 0.96),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.05, cap_v_top=0.92)

    # Add 2 subtle floating ice-cube silhouettes nestled right at the meniscus top
    add_box(bm, uv_layer, (-0.26, 0.42, -0.14), (0.42, 0.14, 0.40), (0.2, 0.78, 0.8, 0.96), rot_y=0.35, rot_x=0.12)
    add_box(bm, uv_layer, (0.25, 0.41, 0.18), (0.38, 0.13, 0.36), (0.2, 0.78, 0.8, 0.96), rot_y=-0.52, rot_x=-0.10)

    return finalize_mesh(bm, "table.thing.liquid", "liquid", "table.thing.liquid", mat, smooth=True)


# =============================================================================
# 6. table.thing.whiskey-bottle (whiskey_bottle)
# =============================================================================
def build_whiskey_bottle(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.046
    h = 0.280
    hh = h * 0.5
    seg = 16 if detail == "rough" else 28

    # Classic vintage whiskey bottle: heavy base, straight cylindrical body, round shoulder,
    # slender neck, glass collar ring, and opaque dark cork stopper at top (+0.140 m)
    profile = [
        (r * 0.90, -hh, 0.01),
        (r * 1.00, -hh + 0.008, 0.05),
        (r * 1.00, -hh + 0.155, 0.58),
        (r * 0.90, -hh + 0.180, 0.66),
        (r * 0.56, -hh + 0.205, 0.73),
        (r * 0.33, -hh + 0.220, 0.78),
        (r * 0.32, -hh + 0.255, 0.85),
        (r * 0.38, -hh + 0.260, 0.86),  # glass lip collar
        (r * 0.34, -hh + 0.264, 0.87),
        (r * 0.31, -hh + 0.266, 0.88),  # cork start (opaque v >= 0.86)
        (r * 0.32,  hh - 0.002, 0.97),
        (r * 0.28,  hh, 0.99),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.02, cap_v_top=0.96)
    return finalize_mesh(bm, "table.thing.whiskey-bottle", "whiskey_bottle", "table.thing.whiskey-bottle", mat, smooth=True)


# =============================================================================
# 7a. table.thing.beer-bottle (beer_bottle — single longneck)
# =============================================================================
def build_beer_bottle(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.030
    h = 0.230
    hh = h * 0.5
    seg = 12 if detail == "rough" else 20

    profile = [
        (r * 0.92, -hh, 0.01),
        (r * 1.00, -hh + 0.006, 0.05),
        (r * 1.00, -hh + 0.115, 0.52),
        (r * 0.82, -hh + 0.145, 0.64),
        (r * 0.42, -hh + 0.175, 0.76),
        (r * 0.38, -hh + 0.218, 0.89),
        (r * 0.44, -hh + 0.222, 0.92),  # crimped cap
        (r * 0.42,  hh, 0.99),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.02, cap_v_top=0.96)
    return finalize_mesh(bm, "table.thing.beer-bottle", "beer_bottle", "table.thing.beer-bottle", mat, smooth=True)


# =============================================================================
# 7b. table.thing.beer-case (beer_case — 6-pack carrier with 6 brown necks/caps)
# =============================================================================
def build_beer_case(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.267, 0.240, 0.200
    hh = h * 0.5
    box_h = 0.165
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Cardboard carrier body resting flush at -hh
    add_box(bm, uv_layer, (0.0, -hh + box_h * 0.5, 0.0), (w, box_h, d), (0.02, 0.02, 0.98, 0.52))
    # Center cardboard handle strip
    add_box(bm, uv_layer, (0.0, -hh + box_h + 0.022, 0.0), (w * 0.94, 0.044, 0.010), (0.10, 0.05, 0.90, 0.48))

    # 6 brown longneck bottle shoulders/necks/caps arranged 3x2 sticking out top up to +hh
    seg = 8 if detail == "rough" else 14
    xs = (-0.080, 0.0, 0.080)
    zs = (-0.046, 0.046)
    b_prof = [
        (0.026, -hh + box_h - 0.005, 0.58),
        (0.015, -hh + box_h + 0.032, 0.70),
        (0.012,  hh - 0.010, 0.83),
        (0.014,  hh - 0.006, 0.88),
        (0.013,  hh, 0.98),
    ]
    for bx in xs:
        for bz in zs:
            add_lathe(bm, uv_layer, b_prof, seg, offset=(bx, 0.0, bz), cap_bottom=False, cap_top=True, cap_v_top=0.95)

    return finalize_mesh(bm, "table.thing.beer-case", "beer_case", "table.thing.beer-bottle", mat, smooth=True)


# =============================================================================
# 8. table.thing.ashtray (ashtray)
# =============================================================================
def build_ashtray(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.069
    h = 0.030
    hh = h * 0.5
    seg = 24 if detail == "rough" else 40

    # Heavy round fluted glass ashtray with 4 sculpted cigar notches around rim
    def notch_fn(rad: float, y: float, ang: float) -> float:
        # Subtle exterior fluting on side wall
        if rad > r * 0.88 and y > -hh + 0.004:
            flute = 1.0 + 0.022 * math.cos(ang * 16.0)
            return rad * flute
        return rad

    profile = [
        (r * 0.86, -hh, 0.02),
        (r * 0.98, -hh + 0.004, 0.12),
        (r * 1.00,  hh - 0.003, 0.36),
        (r * 0.96,  hh, 0.42),
        (r * 0.78,  hh, 0.48),
        (r * 0.74,  hh - 0.004, 0.52),
        (r * 0.66, -hh + 0.010, 0.62),  # inner ash basin wall
        (r * 0.48, -hh + 0.008, 0.72),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.05, cap_v_top=0.76, radial_fn=notch_fn)

    # Dip 4 cigar rest notches into top rim vertices
    for v in bm.verts:
        ty = v.co.z
        tx, tz = v.co.x, -v.co.y
        rad = math.hypot(tx, tz)
        if ty > hh - 0.003 and rad > r * 0.72:
            ang = math.atan2(tz, tx)
            # 4 notches at 0, 90, 180, 270 deg
            nearest = round(ang / (math.pi * 0.5)) * (math.pi * 0.5)
            da = abs(ang - nearest)
            if da < 0.16:
                dip = math.cos((da / 0.16) * (math.pi * 0.5)) * 0.0065
                v.co.z -= dip

    # Add 2 sculpted cigarette butts resting in the ash bed & rim notch (like V1!)
    b_seg = 6 if detail == "rough" else 10
    for bx, by, bz, yaw, pitch in (
        (-0.014, -hh + 0.013, 0.008, 0.55, 0.10),
        (0.018, -hh + 0.016, -0.006, -2.35, 0.24),
    ):
        add_box(bm, uv_layer, (bx, by, bz), (0.044, 0.007, 0.007), (0.02, 0.84, 0.98, 0.98), rot_y=yaw, rot_x=pitch)

    return finalize_mesh(bm, "table.thing.ashtray", "ashtray", "table.thing.ashtray", mat, smooth=True)


# =============================================================================
# 9. table.thing.lighter (lighter — brass Zippo lying flat on felt)
# =============================================================================
def build_lighter(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.038, 0.013, 0.057
    hh = h * 0.5
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Main lower brass case (70% of length along +Z)
    body_d = d * 0.66
    add_box(bm, uv_layer, (0.0, 0.0, d * 0.17), (w, h, body_d), (0.04, 0.04, 0.72, 0.62))
    # Brushed steel chimney / windguard poking out top end (-Z)
    add_box(bm, uv_layer, (0.0, 0.0, -d * 0.24), (w * 0.56, h * 0.72, d * 0.26), (0.80, 0.10, 0.98, 0.90))
    # Flip-top brass lid hinged open slightly at the side/back corner
    add_box(bm, uv_layer, (-w * 0.24, hh * 0.25, -d * 0.30), (w * 0.54, h * 0.92, d * 0.36), (0.04, 0.66, 0.72, 0.96), rot_y=0.52)

    if detail == "film":
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.0012, segments=2, affect="EDGES", clamp_overlap=True)

    # Clamp underside strictly to -hh so lighter sits flush on felt
    for v in bm.verts:
        if v.co.z < -hh:
            v.co.z = -hh

    return finalize_mesh(bm, "table.thing.lighter", "lighter", "table.thing.lighter", mat, smooth=False)


# =============================================================================
# 10. table.thing.dice (die — beveled ivory cube with 1..6 pips)
# =============================================================================
def build_dice(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    s = 0.016
    hs = s * 0.5
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    bmesh.ops.create_cube(bm, size=s)
    # Assign 3x2 UV cells to the 6 faces BEFORE beveling so bevels inherit clean adjacent UVs
    # Opposite faces sum to 7: +Z(6)/-Z(1), +X(5)/-X(2), +Y(4)/-Y(3)
    cell_for_normal = [
        ((0, 0, 1), (2, 1)),   # +Y in Three.js (+Z in Blender) = 6
        ((0, 0, -1), (0, 0)),  # -Y in Three.js (-Z in Blender) = 1
        ((1, 0, 0), (1, 1)),   # +X = 5
        ((-1, 0, 0), (1, 0)),  # -X = 2
        ((0, 1, 0), (0, 1)),   # -Z in Three.js (+Y in Blender) = 4
        ((0, -1, 0), (2, 0)),  # +Z in Three.js (-Y in Blender) = 3
    ]
    for f in bm.faces:
        n = f.normal
        best = max(cell_for_normal, key=lambda item: n.dot(Vector(item[0])))[1]
        u0, u1 = best[0] / 3.0 + 0.01, (best[0] + 1) / 3.0 - 0.01
        v0, v1 = best[1] / 2.0 + 0.01, (best[1] + 1) / 2.0 - 0.01
        for loop, uv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
            loop[uv_layer].uv = uv

    segs = 2 if detail == "rough" else 3
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.0022, segments=segs, affect="EDGES", clamp_overlap=True)
    return finalize_mesh(bm, "table.thing.dice", "die", "table.thing.dice", mat, smooth=True)


# =============================================================================
# 11. table.thing.car-keys (keys — split ring + 3 notched keys + dark leather fob)
# =============================================================================
def build_car_keys(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.045
    h = 0.008
    hh = h * 0.5
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Split keyring (torus lying flat at left side x = -0.016)
    ring_seg = 12 if detail == "rough" else 20
    tube_seg = 6 if detail == "rough" else 8
    R_maj, R_min = 0.013, 0.0020
    ring_cx, ring_cy, ring_cz = -0.016, -hh + R_min, 0.002
    t_rings = []
    for i in range(ring_seg):
        a = (i / ring_seg) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        sub = []
        for j in range(tube_seg):
            b = (j / tube_seg) * math.tau
            rad = R_maj + R_min * math.cos(b)
            ty = ring_cy + R_min * math.sin(b)
            sub.append(bm.verts.new(r2b(ring_cx + rad * ca, ty, ring_cz + rad * sa)))
        t_rings.append(sub)
    for i in range(ring_seg):
        i2 = (i + 1) % ring_seg
        for j in range(tube_seg):
            j2 = (j + 1) % tube_seg
            f = bm.faces.new((t_rings[i][j], t_rings[i2][j], t_rings[i2][j2], t_rings[i][j2]))
            for loop in f.loops:
                loop[uv_layer].uv = (0.20, 0.50)

    # 3 fanned keys radiating right from the keyring
    key_specs = [
        (0.010, -0.012, -0.45, (0.05, 0.1, 0.40, 0.9), 0.0022),  # steel car key
        (0.014,  0.004,  0.05, (0.48, 0.1, 0.70, 0.9), 0.0038),  # brass house key (slightly stacked)
        (0.008,  0.018,  0.55, (0.05, 0.1, 0.40, 0.9), 0.0020),  # second steel key
    ]
    for kx, kz, yaw, uvr, y_off in key_specs:
        ky = -hh + y_off
        # Key bow (head)
        add_box(bm, uv_layer, (kx - 0.012 * math.cos(yaw), ky, kz + 0.012 * math.sin(yaw)), (0.018, 0.0032, 0.017), uvr, rot_y=yaw)
        # Key blade (notched shaft)
        add_box(bm, uv_layer, (kx + 0.014 * math.cos(yaw), ky, kz - 0.014 * math.sin(yaw)), (0.036, 0.0022, 0.0065), uvr, rot_y=yaw)

    # Dark worn leather/plastic key fob lying off the back-left of the ring
    add_box(bm, uv_layer, (-0.030, -hh + 0.0032, -0.012), (0.024, 0.0062, 0.015), (0.76, 0.10, 0.96, 0.90), rot_y=-0.65)

    return finalize_mesh(bm, "table.thing.car-keys", "keys", "table.thing.car-keys", mat, smooth=True)


# =============================================================================
# 12. table.thing.peanut-bowl (peanut_bowl — stoneware bowl filled with peanuts)
# =============================================================================
def build_peanut_bowl(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.064
    h = 0.050
    hh = h * 0.5
    seg = 16 if detail == "rough" else 28

    # Glazed ceramic bowl exterior & thick rim (v < 0.52) + domed peanut mound inside (v >= 0.58)
    profile = [
        (r * 0.58, -hh, 0.02),
        (r * 0.72, -hh + 0.006, 0.10),
        (r * 0.94, -hh + 0.026, 0.28),
        (r * 1.00,  hh - 0.004, 0.44),
        (r * 0.96,  hh, 0.48),
        (r * 0.89,  hh - 0.002, 0.50),
        (r * 0.84,  hh - 0.014, 0.56),  # peanut mound edge
        (r * 0.55,  hh - 0.006, 0.74),  # peanut mound mid
        (r * 0.22,  hh - 0.001, 0.88),  # peanut mound crown
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    def lumpy_mound(rad: float, y: float, ang: float) -> float:
        return rad

    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.05, cap_v_top=0.92)

    # Add 5 sculpted peanut silhouettes resting on top of the mound for readable 3D silhouette
    for px, pz, yaw in ((-0.020, -0.012, 0.4), (0.018, -0.015, -0.8), (0.0, 0.016, 1.1), (-0.022, 0.014, -0.3), (0.022, 0.010, 0.7)):
        add_box(bm, uv_layer, (px, hh - 0.008, pz), (0.018, 0.010, 0.010), (0.10, 0.62, 0.90, 0.94), rot_y=yaw)

    return finalize_mesh(bm, "table.thing.peanut-bowl", "peanut_bowl", "table.thing.peanut-bowl", mat, smooth=True)


# =============================================================================
# 13. table.thing.peanut (peanut — double-lobed shell)
# =============================================================================
def build_peanut(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    seg = 10 if detail == "rough" else 16
    # Built along Y then rotated to lie horizontal within [0.016, 0.012, 0.016]
    profile = [
        (0.0015, -0.0080, 0.02),
        (0.0056, -0.0048, 0.22),
        (0.0040,  0.0000, 0.50),  # waist pinch
        (0.0058,  0.0046, 0.78),
        (0.0015,  0.0080, 0.98),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True)
    # Rotate 90 deg so peanut lies horizontally along X
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi * 0.5, 3, "Y"))
    return finalize_mesh(bm, "table.thing.peanut", "peanut", "table.thing.peanut", mat, smooth=True)


# =============================================================================
# 14a. table.thing.cigars (cigar — single rolled cigar)
# =============================================================================
def build_cigar(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.009
    length = 0.130
    hl = length * 0.5
    seg = 10 if detail == "rough" else 16

    profile = [
        (r * 0.85, -hl, 0.02),
        (r * 1.00, -hl + 0.008, 0.10),
        (r * 1.00,  hl - 0.012, 0.88),
        (r * 0.72,  hl - 0.003, 0.96),
        (r * 0.20,  hl, 0.99),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True)
    # Rotate so cigar lies along Z (matching kinds.ts [0.018, 0.018, 0.13])
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi * 0.5, 3, "X"))
    return finalize_mesh(bm, "table.thing.cigars", "cigar", "table.thing.cigars", mat, smooth=True)


# =============================================================================
# 14b. table.thing.cigar-box (cigar_box — open cedar box + 6 rolled cigars inside)
# =============================================================================
def build_cigar_box(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.218, 0.050, 0.142
    hw, hh, hd = w * 0.5, h * 0.5, d * 0.5
    wall = 0.010
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Box floor + 4 cedar walls (v < 0.52)
    add_box(bm, uv_layer, (0.0, -hh + 0.006, 0.0), (w, 0.012, d), (0.02, 0.02, 0.98, 0.44))
    add_box(bm, uv_layer, (0.0, 0.0, -hd + wall * 0.5), (w, h, wall), (0.02, 0.04, 0.98, 0.52))
    add_box(bm, uv_layer, (0.0, 0.0,  hd - wall * 0.5), (w, h, wall), (0.02, 0.04, 0.98, 0.52))
    add_box(bm, uv_layer, (-hw + wall * 0.5, 0.0, 0.0), (wall, h, d - wall * 2), (0.02, 0.04, 0.98, 0.52))
    add_box(bm, uv_layer, ( hw - wall * 0.5, 0.0, 0.0), (wall, h, d - wall * 2), (0.02, 0.04, 0.98, 0.52))

    # 6 rolled cigars nestled side-by-side inside the open box (v in [0.58, 0.98])
    c_seg = 8 if detail == "rough" else 12
    for i in range(6):
        cx = -0.070 + i * 0.028
        # Build cigar oriented along Z inside box
        c_bm = bmesh.new()
        c_uv = c_bm.loops.layers.uv.new("UVMap")
        c_prof = [
            (0.009, -0.055, 0.58),
            (0.010, -0.048, 0.62),
            (0.010,  0.046, 0.92),
            (0.005,  0.055, 0.98),
        ]
        add_lathe(c_bm, c_uv, c_prof, c_seg, cap_bottom=True, cap_top=True, cap_v_bot=0.60, cap_v_top=0.96)
        bmesh.ops.rotate(c_bm, verts=c_bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi * 0.5, 3, "X"))
        bmesh.ops.translate(c_bm, verts=c_bm.verts, vec=r2b(cx, -hh + 0.024, 0.0))
        # Merge into main bm
        vmap = {}
        for v in c_bm.verts:
            vmap[v] = bm.verts.new(v.co)
        for f in c_bm.faces:
            nf = bm.faces.new(tuple(vmap[v] for v in f.verts))
            for lo, ln in zip(f.loops, nf.loops):
                ln[uv_layer].uv = lo[c_uv].uv
        c_bm.free()

    return finalize_mesh(bm, "table.thing.cigar-box", "cigar_box", "table.thing.cigars", mat, smooth=True)


# =============================================================================
# 15. table.thing.cigar-cutter (cigar_cutter — steel double guillotine)
# =============================================================================
def build_cigar_cutter(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.060, 0.006, 0.030
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Central bridge + 2 side finger-loop frames leaving circular cut opening in center
    add_box(bm, uv_layer, (0.0, 0.0, -0.011), (0.034, h, 0.007), (0.1, 0.1, 0.9, 0.9))
    add_box(bm, uv_layer, (0.0, 0.0,  0.011), (0.034, h, 0.007), (0.1, 0.1, 0.9, 0.9))
    for sx in (-1.0, 1.0):
        # Outer finger-loop end bar & curved struts
        add_box(bm, uv_layer, (sx * 0.025, 0.0, 0.0), (0.009, h * 0.92, d * 0.88), (0.1, 0.1, 0.9, 0.9))
        add_box(bm, uv_layer, (sx * 0.016, 0.0, -0.011), (0.012, h * 0.88, 0.006), (0.1, 0.1, 0.9, 0.9))
        add_box(bm, uv_layer, (sx * 0.016, 0.0,  0.011), (0.012, h * 0.88, 0.006), (0.1, 0.1, 0.9, 0.9))

    if detail == "film":
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.0008, segments=2, affect="EDGES", clamp_overlap=True)
    return finalize_mesh(bm, "table.thing.cigar-cutter", "cigar_cutter", "table.thing.cigar-cutter", mat, smooth=False)


# =============================================================================
# 16. table.thing.matchbook (matchbook — folded vintage paper folder)
# =============================================================================
def build_matchbook(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.040, 0.005, 0.050
    hh = h * 0.5
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Slightly wedge-shaped folded cover: thicker at striker bottom (+Z), pinched at fold (-Z)
    add_box(bm, uv_layer, (0.0, 0.0, 0.0), (w, h, d), (0.0, 0.0, 1.0, 1.0))
    if detail == "film":
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.0007, segments=2, affect="EDGES", clamp_overlap=True)
    return finalize_mesh(bm, "table.thing.matchbook", "matchbook", "table.thing.matchbook", mat, smooth=False)


# =============================================================================
# 17. table.thing.bottle-opener (bottle_opener — stamped steel churchkey)
# =============================================================================
def build_bottle_opener(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.090, 0.004, 0.030
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Handle bar + opener head with cutout hole
    add_box(bm, uv_layer, (-0.012, 0.0, 0.0), (0.062, h, 0.018), (0.1, 0.1, 0.9, 0.9))
    add_box(bm, uv_layer, (0.028, 0.0, -0.010), (0.030, h, 0.008), (0.1, 0.1, 0.9, 0.9))
    add_box(bm, uv_layer, (0.028, 0.0,  0.010), (0.030, h, 0.008), (0.1, 0.1, 0.9, 0.9))
    add_box(bm, uv_layer, (0.041, 0.0,  0.0), (0.008, h, d * 0.92), (0.1, 0.1, 0.9, 0.9))

    if detail == "film":
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.0006, segments=2, affect="EDGES", clamp_overlap=True)
    return finalize_mesh(bm, "table.thing.bottle-opener", "bottle_opener", "table.thing.bottle-opener", mat, smooth=False)


# =============================================================================
# 18. table.thing.bottle-caps (cap — crimped metal crown bottle cap)
# =============================================================================
def build_bottle_cap(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.013
    h = 0.006
    hh = h * 0.5
    seg = 20 if detail == "rough" else 36

    def crimp_fn(rad: float, y: float, ang: float) -> float:
        if y < 0.0:
            return rad * (1.0 + 0.065 * math.sin(ang * 18.0))
        return rad

    profile = [
        (r * 1.00, -hh, 0.02),
        (r * 0.94,  hh - 0.0012, 0.18),
        (r * 0.86,  hh, 0.25),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=False, cap_v_bot=0.05, radial_fn=crimp_fn)

    # Top face mapped cleanly to circular center stamp
    c = bm.verts.new(r2b(0.0, hh, 0.0))
    ring = [
        bm.verts.new(r2b(r * 0.86 * math.cos(i / seg * math.tau), hh, r * 0.86 * math.sin(i / seg * math.tau)))
        for i in range(seg)
    ]
    for i in range(seg):
        j = (i + 1) % seg
        a0, a1 = i / seg * math.tau, j / seg * math.tau
        f = bm.faces.new((c, ring[i], ring[j]))
        for loop, uv in zip(
            f.loops,
            ((0.5, 0.5), (0.5 + 0.44 * math.cos(a0), 0.5 + 0.44 * math.sin(a0)), (0.5 + 0.44 * math.cos(a1), 0.5 + 0.44 * math.sin(a1))),
        ):
            loop[uv_layer].uv = uv

    return finalize_mesh(bm, "table.thing.bottle-caps", "cap", "table.thing.bottle-caps", mat, smooth=True)


def measure_props(out_path: Path, layout: dict) -> dict:
    """Measure exact per-prop triangles, vertices, draw calls, bounds (Y-up), and live instanced totals."""
    props_cfg = layout["props"]
    parts = []
    live_tris = 0
    live_draws = 0
    unique_tris = 0

    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        mesh = obj.data
        mesh.calc_loop_triangles()
        tris = len(mesh.loop_triangles)
        verts = len(mesh.vertices)
        draws = max(1, len(mesh.materials))
        unique_tris += tris

        p_min = [1e9, 1e9, 1e9]
        p_max = [-1e9, -1e9, -1e9]
        for v in mesh.vertices:
            tx, ty, tz = v.co.x, v.co.z, -v.co.y
            for i, val in enumerate((tx, ty, tz)):
                p_min[i] = min(p_min[i], val)
                p_max[i] = max(p_max[i], val)

        cfg = props_cfg.get(obj.name, {})
        live_count = int(cfg.get("liveCountF33", 0))
        inst_tris = tris * live_count
        if live_count > 0:
            live_tris += inst_tris
            live_draws += draws

        parts.append({
            "name": obj.name,
            "kind": str(obj.get("kind", "")),
            "partId": str(obj.get("partId", obj.name)),
            "triangles": tris,
            "vertices": verts,
            "drawCalls": draws,
            "liveCountF33": live_count,
            "liveInstancedTris": inst_tris,
            "boundsYUp": {
                "min": [round(x, 5) for x in p_min],
                "max": [round(x, 5) for x in p_max],
                "size": [round(p_max[i] - p_min[i], 5) for i in range(3)],
            },
        })

    size_bytes = out_path.stat().st_size if out_path.exists() else 0
    return {
        "file": str(out_path),
        "sizeBytes": size_bytes,
        "sizeMb": round(size_bytes / (1024 * 1024), 3),
        "propMeshCount": len(parts),
        "uniqueTriangles": unique_tris,
        "liveInstancedDrawsF33": live_draws,
        "liveInstancedTrisF33": live_tris,
        "parts": parts,
    }


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    p = argparse.ArgumentParser(description="Build VR Poker table unit loose props GLB (Pass 2).")
    p.add_argument("--set", choices=("film", "rough"), required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--layout", default=str(SCRIPT_DIR / "props.layout.json"))
    p.add_argument("--stats", default="")
    return p.parse_args(argv)


def main() -> None:
    args = parse_args()
    layout = json.loads(Path(args.layout).read_text(encoding="utf-8"))
    scfg = layout["sets"][args.set]
    detail = str(scfg["detail"])
    ts = int(scfg["texSize"])
    hs = int(scfg["heroTexSize"])

    clear_scene()

    with tempfile.TemporaryDirectory(prefix="vr_poker_props_tex_") as td:
        tmpdir = Path(td)

        # Materials (1 per prop -> preserves single-draw InstancedMesh)
        m_cards = make_pbr_material("prop.cards.mat", ptex.generate_cards_textures(hs), tmpdir, 0.0, 0.30, 0.6)
        m_stack = make_pbr_material("prop.stack.mat", ptex.generate_banded_stack_textures(hs), tmpdir, 0.0, 0.25, 0.9)
        m_roll = make_pbr_material("prop.roll.mat", ptex.generate_roll_textures(ts), tmpdir, 0.0, 0.28, 0.9)
        m_glass = make_pbr_material("prop.glass.mat", ptex.generate_whiskey_glass_textures(ts), tmpdir, 0.0, 0.92, 0.4)
        m_liquid = make_pbr_material("prop.liquid.mat", ptex.generate_liquid_textures(ts), tmpdir, 0.0, 0.72, 0.3)
        m_wbottle = make_pbr_material("prop.wbottle.mat", ptex.generate_whiskey_bottle_textures(hs), tmpdir, 0.0, 0.90, 0.6)
        m_bbottle = make_pbr_material("prop.bbottle.mat", ptex.generate_beer_bottle_textures(ts), tmpdir, 0.0, 0.65, 0.5)
        m_bcase = make_pbr_material("prop.bcase.mat", ptex.generate_beer_case_textures(ts), tmpdir, 0.0, 0.35, 0.8)
        m_ashtray = make_pbr_material("prop.ashtray.mat", ptex.generate_ashtray_textures(hs), tmpdir, 0.0, 0.55, 0.9)
        m_lighter = make_pbr_material("prop.lighter.mat", ptex.generate_lighter_textures(ts), tmpdir, 0.30, 0.75, 0.8)
        m_dice = make_pbr_material("prop.dice.mat", ptex.generate_dice_textures(hs), tmpdir, 0.0, 0.42, 1.0)
        m_keys = make_pbr_material("prop.keys.mat", ptex.generate_car_keys_textures(ts), tmpdir, 0.28, 0.70, 0.7)
        m_pbowl = make_pbr_material("prop.pbowl.mat", ptex.generate_peanut_bowl_textures(ts), tmpdir, 0.0, 0.45, 0.9)
        m_peanut = make_pbr_material("prop.peanut.mat", ptex.generate_peanut_textures(ts), tmpdir, 0.0, 0.25, 0.9)
        m_cigar = make_pbr_material("prop.cigar.mat", ptex.generate_cigar_textures(ts), tmpdir, 0.0, 0.28, 0.8)
        m_cbox = make_pbr_material("prop.cbox.mat", ptex.generate_cigar_box_textures(ts), tmpdir, 0.0, 0.35, 0.9)
        m_cutter = make_pbr_material("prop.cutter.mat", ptex.generate_steel_tool_textures(ts, 3401), tmpdir, 0.32, 0.75, 0.7)
        m_match = make_pbr_material("prop.match.mat", ptex.generate_matchbook_textures(ts), tmpdir, 0.0, 0.25, 0.8)
        m_opener = make_pbr_material("prop.opener.mat", ptex.generate_steel_tool_textures(ts, 3451), tmpdir, 0.32, 0.75, 0.7)
        m_caps = make_pbr_material("prop.caps.mat", ptex.generate_bottle_caps_textures(ts), tmpdir, 0.28, 0.70, 0.8)

        # Build all 18 table.thing.* props + beer_case & cigar_box sub-variants
        build_card(detail, m_cards)
        build_banded_stack(detail, m_stack)
        build_roll(detail, m_roll)
        build_whiskey_glass(detail, m_glass)
        build_liquid(detail, m_liquid)
        build_whiskey_bottle(detail, m_wbottle)
        build_beer_bottle(detail, m_bbottle)
        build_beer_case(detail, m_bcase)
        build_ashtray(detail, m_ashtray)
        build_lighter(detail, m_lighter)
        build_dice(detail, m_dice)
        build_car_keys(detail, m_keys)
        build_peanut_bowl(detail, m_pbowl)
        build_peanut(detail, m_peanut)
        build_cigar(detail, m_cigar)
        build_cigar_box(detail, m_cbox)
        build_cigar_cutter(detail, m_cutter)
        build_matchbook(detail, m_match)
        build_bottle_opener(detail, m_opener)
        build_bottle_cap(detail, m_caps)

        out_path = Path(args.out).resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)

        bpy.ops.export_scene.gltf(
            filepath=str(out_path),
            export_format="GLB",
            export_yup=True,
            export_extras=True,
            export_materials="EXPORT",
            export_normals=True,
            export_tangents=True,
            export_texcoords=True,
            export_image_format="AUTO",
        )

    stats = measure_props(out_path, layout)
    print("PROPS_STATS_JSON=" + json.dumps(stats))
    if args.stats:
        sp = Path(args.stats)
        sp.parent.mkdir(parents=True, exist_ok=True)
        sp.write_text(json.dumps(stats, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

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
    """Save numpy float32 [0..1] array as JPEG (RGB) or PNG (RGBA) without double-linearization.

    Blender byte images (`float_buffer=False`) store raw display-encoded byte channels directly.
    Writing authored sRGB values directly into `img.pixels` preserves the exact sRGB colors in the
    packed glTF baseColor textures without applying an extra sRGB->linear pass.
    """
    data = np.clip(arr.astype(np.float32, copy=True), 0.0, 1.0)
    has_alpha = data.ndim == 3 and data.shape[2] == 4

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
        bpy.context.scene.render.image_settings.quality = 92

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
    ior: float = 1.45,
    coat: float = 0.0,
    albedo_png: Path | None = None,
    force_blend: bool = False,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metallic
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = ior
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular_ior
    if coat > 0.0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    if albedo_png is not None and albedo_png.exists():
        img_col = bpy.data.images.load(str(albedo_png))
        img_col.name = f"{name}_albedo"
        img_col.colorspace_settings.name = "sRGB"
        img_col.pack()
        has_alpha = force_blend or (img_col.channels == 4 and img_col.depth == 32)
    else:
        has_alpha = force_blend or (tex["albedo"].ndim == 3 and tex["albedo"].shape[2] == 4)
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

    if "metallic" in tex:
        img_met = save_and_pack_image(f"{name}_metal", tex["metallic"], "Non-Color", tmpdir)
        n_met = nt.nodes.new("ShaderNodeTexImage")
        n_met.image = img_met
        nt.links.new(n_met.outputs["Color"], bsdf.inputs["Metallic"])

    if "transmission" in tex and "Transmission Weight" in bsdf.inputs:
        img_trn = save_and_pack_image(f"{name}_trans", tex["transmission"], "Non-Color", tmpdir)
        n_trn = nt.nodes.new("ShaderNodeTexImage")
        n_trn.image = img_trn
        nt.links.new(n_trn.outputs["Color"], bsdf.inputs["Transmission Weight"])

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
    preserve_flat_faces: bool = False,
) -> bpy.types.Object:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if not preserve_flat_faces:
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
    u_flip: bool = False,
    flat_caps: bool = False,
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
        is_flat_ring = flat_caps and abs(profile[ri][1] - profile[ri + 1][1]) < 1e-5
        for i in range(seg):
            j = (i + 1) % seg
            if u_flip:
                u0 = 1.0 - (i / seg)
                u1 = 1.0 - ((i + 1) / seg)
            else:
                u0 = i / seg
                u1 = (i + 1) / seg
            try:
                f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            except ValueError:
                continue
            f.smooth = not is_flat_ring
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
            f.smooth = not flat_caps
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
            f.smooth = not flat_caps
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
    w, h, d = 0.0635, 0.0012, 0.089
    hw, hh, hd = w * 0.5, h * 0.5, d * 0.5
    r = 0.0055  # soft-rounded corner radius (M145 pt 2d, H3/H5)
    arc_steps = 2 if detail == "rough" else 3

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

    # Top face (+Y = card FACE, cell (0,0) of 13x4 atlas: u in [0, 1/13], v in [0, 0.165])
    # Per-instance cardUvOffset adds (col/13, row*0.165) in vertex shader for all 52 distinct readable faces!
    f_top = bm.faces.new(tuple(reversed(top_v)))
    for loop in f_top.loops:
        v = loop.vert.co
        tx, tz = v.x, -v.y
        u = ((tx / w) + 0.5) / 13.0
        # Blender bottom-to-top pixels: 13x4 faces live at v_blender in [0.0, 0.66] (v_gltf in [0.34, 1.00])
        # Cell (col=0, row=0) is v_blender in [0.0, 0.165] (v_gltf in [0.835, 1.00])
        vv = (0.5 - (tz / d)) * 0.165
        loop[uv_layer].uv = (u, vv)

    # Bottom face (-Y = card BACK, V1 plum lattice region: u in [0.02, 0.16], v_blender in [0.68, 0.99] -> v_gltf in [0.01, 0.32])
    f_bot = bm.faces.new(tuple(bot_v))
    for loop in f_bot.loops:
        v = loop.vert.co
        tx, tz = v.x, -v.y
        u = 0.02 + ((tx / w) + 0.5) * 0.14
        vv = 0.68 + ((tz / d) + 0.5) * 0.31
        loop[uv_layer].uv = (u, vv)

    # Side paper edges: assign non-degenerate perimeter UVs inside the clean cream strip u in [0.30, 0.70], v_blender in [0.72, 0.95]
    # so MikkTSpace computes valid orthogonal tangents (T perp N) and cardUvOffset leaves edges untouched (v_gltf <= 0.33).
    n = len(outline)
    for i in range(n):
        j = (i + 1) % n
        u0 = 0.30 + (i / n) * 0.40
        u1 = 0.30 + ((i + 1) / n) * 0.40
        f = bm.faces.new((bot_v[i], bot_v[j], top_v[j], top_v[i]))
        for loop, uv in zip(f.loops, ((u0, 0.72), (u1, 0.72), (u1, 0.95), (u0, 0.95))):
            loop[uv_layer].uv = uv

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
            # The far wall's quad starts at its ix + 1 corners (wound the other way round to face out), so its
            # picture corners start at u1: the band on this wall then stands under the band on the top, as on
            # the near wall. Given the near wall's corners it laid each quad's strip mirror-wise within itself
            # and the band stood in two patches beside a bare strip (B4459 (2)).
            corners = ((u0, 0.67), (u0, 0.98), (u1, 0.98), (u1, 0.67)) if not rev else ((u1, 0.67), (u1, 0.98), (u0, 0.98), (u0, 0.67))
            for loop, uv in zip(f.loops, corners):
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
# 3. table.thing.roll (roll — lying on its side with tan rubber band & spiral ends)
# =============================================================================
def build_roll(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r, h = 0.027, 0.066
    hh = h * 0.5
    seg = 14 if detail == "rough" else 24

    # Slight hourglass cinch in the middle + subtle raised tan rubber band ridge
    profile = [
        (r * 0.96, -hh, 0.00),
        (r * 1.00, -hh * 0.72, 0.09),
        (r * 0.99, -hh * 0.18, 0.25),
        (r * 0.94, -hh * 0.11, 0.27),
        (r * 0.965, -hh * 0.08, 0.285),  # raised rubber band edge
        (r * 0.965,  hh * 0.08, 0.335),
        (r * 0.94,  hh * 0.11, 0.35),
        (r * 0.99,  hh * 0.18, 0.37),
        (r * 1.00,  hh * 0.72, 0.53),
        (r * 0.96,  hh, 0.61),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    # u_flip=True so exterior cylindrical bill print reads left-to-right (not mirrored, M153 4e)
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=False, cap_top=False, u_flip=True)

    # Build explicit UV-mapped spiral end caps (v in [0.64, 0.99])
    for y_cap, is_top in ((-hh, False), (hh, True)):
        c = bm.verts.new(r2b(0.0, y_cap, 0.0))
        ring = [
            bm.verts.new(r2b(r * 0.96 * math.cos(i / seg * math.tau), y_cap, r * 0.96 * math.sin(i / seg * math.tau)))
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

    # Rotate 90 deg around Blender Y so the roll lies on its side along X (Call 216 pt 4: V2/V3)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0.0, 0.0, 0.0), matrix=Matrix.Rotation(math.pi * 0.5, 3, "Y"))
    return finalize_mesh(bm, "table.thing.roll", "roll", "table.thing.roll", mat, smooth=True)


# =============================================================================
# 4. table.thing.whiskey-glass (glass — clear thick-bottomed rocks tumbler)
# =============================================================================
def build_whiskey_glass(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r_top = 0.039
    # The foot is 0.81 of the rim (it was 0.87): from the seat, where the foot is farther from the eye than the
    # rim, it then reads 0.76 of the rim as V1's tumbler does (the lead's B598, 2).
    r_bot = 0.0316
    h = 0.085
    hh = h * 0.5
    seg = 18 if detail == "rough" else 32

    # Heavy-bottomed rocks tumbler: outer wall + a thick rounded lip + inner wall down to 15.5 mm thick solid base
    # (0.18 of the height; V1's reads 0.17).
    # Concentric flat rings on outer bottom & inner floor with flat_caps=True eliminate white triangle-fan streaks (M153 4a).
    # The outer wall is one straight slope from the foot's corner (r_bot, 2.5 mm up) to the rim's (r_top, 2 mm
    # under the top): the whiskey is drawn to that slope (src/scenes/table/draw.ts, WHISKEY_FIT; the lead's B598, 1).
    def outer(y_up: float) -> float:
        return r_bot + (r_top - r_bot) * (y_up - 0.0025) / (h - 0.0045)

    # The lip is 4.6 mm across (it was 3.6): V1's rim is a band 0.053 of the rim's width.
    profile = [
        (r_bot * 0.72, -hh, 0.02),
        (r_bot * 0.90, -hh, 0.03),
        (r_bot, -hh + 0.0025, 0.05),
        (outer(0.0155), -hh + 0.0155, 0.18),
        (outer(hh + 0.004), 0.004, 0.55),
        (r_top,         hh - 0.0020, 0.95),
        (r_top - 0.0023, hh, 0.98),
        (r_top - 0.0046, hh - 0.0020, 0.95),
        (r_bot - 0.0035, -hh + 0.0165, 0.22),
        (r_bot - 0.0070, -hh + 0.0155, 0.19),
        (r_bot - 0.0130, -hh + 0.0155, 0.18),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.04, cap_v_top=0.18, flat_caps=True)
    return finalize_mesh(bm, "table.thing.whiskey-glass", "glass", "table.thing.whiskey-glass", mat, smooth=True, preserve_flat_faces=True)


# =============================================================================
# 5. table.thing.liquid (liquid — the unit column; draw.ts fits it to its glass or the bottle, WHISKEY_FIT)
# =============================================================================
def build_liquid(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    # As many sides as the glass has, and begun on the same side, so that the whiskey's corners lie under the
    # glass's (the lead's B598, 1: the whiskey reaches the walls).
    seg = 18 if detail == "rough" else 32
    # The unit column: y from -0.50 to +0.50, radius 1, straight sides. src/scenes/table/draw.ts (asWhiskey) fits it
    # to its vessel in the vertex program: the lowest ring is the foot, the ring at -0.47 is set at the height
    # where the vessel's wall becomes straight, and the radius follows the wall's slope (a glass) or its rounded
    # square (the bottle). A soft top edge keeps the far neon from drawing a sharp ring on it.
    profile = [
        (1.00, -0.50, 0.02),
        (1.00, -0.47, 0.06),
        (1.00,  0.47, 0.86),
        (0.985, 0.495, 0.92),
        (0.95,  0.50, 0.95),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.04, cap_v_top=0.92, flat_caps=True)
    return finalize_mesh(bm, "table.thing.liquid", "liquid", "table.thing.liquid", mat, smooth=True, preserve_flat_faces=True)


# =============================================================================
# 6. table.thing.whiskey-bottle (whiskey_bottle — clear squared-shoulder bottle, threaded neck, mop label)
# =============================================================================
def build_whiskey_bottle(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.046
    h = 0.280
    hh = h * 0.5
    seg = 24 if detail == "rough" else 36

    # Rounded-square (squircle) body up through the squared shoulders, smoothly transitioning to circular neck.
    # Full half-width r*0.98 = 0.0451m stays 6.5mm outside draw.ts's liquid cylinder (0.0386m) with zero clip.
    def squircle_fn(rad: float, y: float, ang: float) -> float:
        t = max(0.0, min(1.0, (y - (-hh + 0.194)) / 0.028))
        p = 3.3 * (1.0 - t) + 2.0 * t
        c = abs(math.cos(ang))
        s = abs(math.sin(ang))
        denom = (c ** p + s ** p) ** (1.0 / p)
        sq_scale = 0.98 / max(denom, 1e-4)
        return rad * ((1.0 - t) * sq_scale + t * 1.0)

    # Clear glass whiskey bottle: heavy base, squared-shoulder body, dark collar band, threaded glass neck
    profile = [
        (r * 0.88, -hh, 0.01),
        (r * 1.00, -hh + 0.008, 0.04),
        (r * 1.00, -hh + 0.178, 0.64),  # tall straight squared body
        (r * 0.98, -hh + 0.196, 0.70),  # crisp squared shoulder corner (clears fill=0.70 liquid top!)
        (r * 0.80, -hh + 0.206, 0.74),  # flat-sloped squared shoulder top
        (r * 0.42, -hh + 0.216, 0.78),  # shoulder-to-neck fillet
        (r * 0.32, -hh + 0.224, 0.80),  # dark neck band start
        (r * 0.33, -hh + 0.242, 0.86),  # dark neck band end
        (r * 0.31, -hh + 0.245, 0.87),  # threaded glass neck start
        (r * 0.34, -hh + 0.253, 0.90),  # glass thread ridge 1
        (r * 0.31, -hh + 0.259, 0.92),
        (r * 0.34, -hh + 0.266, 0.95),  # glass thread ridge 2
        (r * 0.31, -hh + 0.271, 0.97),
        (r * 0.34,  hh - 0.002, 0.99),  # pouring lip
        (r * 0.25,  hh, 0.995),
        (r * 0.23,  hh - 0.014, 0.96),  # inner throat lip
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(
        bm,
        uv_layer,
        profile,
        seg,
        cap_bottom=True,
        cap_top=True,
        cap_v_bot=0.02,
        cap_v_top=0.95,
        radial_fn=squircle_fn,
        u_flip=True,
    )

    return finalize_mesh(bm, "table.thing.whiskey-bottle", "whiskey_bottle", "table.thing.whiskey-bottle", mat, smooth=True)


# =============================================================================
# 7a. table.thing.beer-bottle (beer_bottle — single longneck)
# =============================================================================
def build_beer_bottle(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    r = 0.030
    h = 0.230
    hh = h * 0.5
    seg = 14 if detail == "rough" else 24

    def cap_crimp(rad: float, y: float, ang: float) -> float:
        if y > hh - 0.011 and y < hh - 0.002:
            return rad * (1.0 + 0.055 * math.sin(ang * 18.0))
        return rad

    # Realistic long-neck brown beer bottle: cylindrical body -> smooth curved shoulder -> slender long neck -> lip -> crimped gold crown cap
    profile = [
        (r * 0.88, -hh, 0.01),
        (r * 1.00, -hh + 0.007, 0.05),
        (r * 1.00, -hh + 0.112, 0.48),
        (r * 0.94, -hh + 0.130, 0.56),
        (r * 0.74, -hh + 0.148, 0.64),
        (r * 0.48, -hh + 0.166, 0.72),
        (r * 0.39, -hh + 0.184, 0.80),
        (r * 0.37, -hh + 0.213, 0.88),
        (r * 0.43, -hh + 0.217, 0.89),  # glass collar ring
        (r * 0.38, -hh + 0.220, 0.895),
        (r * 0.45, -hh + 0.222, 0.92),  # crimped gold crown cap skirt
        (r * 0.42,  hh - 0.002, 0.96),
        (r * 0.38,  hh, 0.99),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.02, cap_v_top=0.96, radial_fn=cap_crimp)
    return finalize_mesh(bm, "table.thing.beer-bottle", "beer_bottle", "table.thing.beer-bottle", mat, smooth=True)


# =============================================================================
# 7b. table.thing.beer-case (beer_case — kraft 6-pack carrier with handle hole & star-in-ring + 6 long-neck bottles)
# =============================================================================
def build_beer_case(detail: str, mat: bpy.types.Material, mat_bottle: bpy.types.Material) -> bpy.types.Object:
    w, h, d = 0.240, 0.240, 0.166
    hh = h * 0.5
    box_h = 0.124
    wall = 0.005
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Open-top kraft 6-pack carrier basket resting flush at -hh
    # Front/Back panels map cleanly to u in [0.0, 0.50], v in [0.0, 0.65] -> crisp black 5-point star in thick ring (V3)
    # Side/handle/divider panels map to u in [0.54, 0.96], v in [0.04, 0.96] -> plain kraft cardboard
    kraft_plain = (0.54, 0.04, 0.96, 0.96)
    add_box(bm, uv_layer, (0.0, -hh + 0.004, 0.0), (w, 0.008, d), kraft_plain)
    add_box(bm, uv_layer, (0.0, -hh + box_h * 0.5,  d * 0.5 - wall * 0.5), (w, box_h, wall), (0.0, 0.0, 0.50, 0.65))
    add_box(bm, uv_layer, (0.0, -hh + box_h * 0.5, -d * 0.5 + wall * 0.5), (w, box_h, wall), (0.0, 0.0, 0.50, 0.65))
    add_box(bm, uv_layer, (-w * 0.5 + wall * 0.5, -hh + box_h * 0.5, 0.0), (wall, box_h, d - wall * 2), kraft_plain)
    add_box(bm, uv_layer, ( w * 0.5 - wall * 0.5, -hh + box_h * 0.5, 0.0), (wall, box_h, d - wall * 2), kraft_plain)
    add_box(bm, uv_layer, (-0.039, -hh + box_h * 0.5, 0.0), (0.003, box_h - 0.01, d - wall * 2), kraft_plain)
    add_box(bm, uv_layer, ( 0.039, -hh + box_h * 0.5, 0.0), (0.003, box_h - 0.01, d - wall * 2), kraft_plain)

    # Tall center kraft carrier handle wall with a clearly visible 3D cutout HAND HOLE above bottle shoulders (M153 4h)
    handle_t = 0.008
    slot_bot = hh - 0.036
    slot_top = hh + 0.002
    handle_top = hh + 0.018
    slot_hw = 0.048
    spine_h = slot_bot - (-hh + 0.008)
    add_box(bm, uv_layer, (0.0, -hh + 0.008 + spine_h * 0.5, 0.0), (w - 0.010, spine_h, handle_t), kraft_plain)
    pillar_h = slot_top - slot_bot
    pillar_w = (w - 0.014) * 0.5 - slot_hw
    add_box(bm, uv_layer, (-(slot_hw + pillar_w * 0.5), slot_bot + pillar_h * 0.5, 0.0), (pillar_w, pillar_h, handle_t), kraft_plain)
    add_box(bm, uv_layer, ( (slot_hw + pillar_w * 0.5), slot_bot + pillar_h * 0.5, 0.0), (pillar_w, pillar_h, handle_t), kraft_plain)
    bridge_h = handle_top - slot_top
    add_box(bm, uv_layer, (0.0, slot_top + bridge_h * 0.5, 0.0), (w - 0.030, bridge_h, handle_t), kraft_plain)

    carrier_face_count = len(bm.faces)

    # 6 realistic long-neck brown beer bottles arranged 3x2 inside the carrier with gold crown caps (material slot 1 = mat_bottle!)
    seg = 10 if detail == "rough" else 16
    xs = (-0.076, 0.0, 0.076)
    zs = (-0.042, 0.042)
    b_bot = -hh + 0.010
    b_top = hh - 0.018
    b_h = b_top - b_bot
    b_prof = [
        (0.028, b_bot + b_h * 0.46, 0.52),
        (0.028, b_bot + b_h * 0.54, 0.58),
        (0.024, b_bot + b_h * 0.62, 0.64),
        (0.016, b_bot + b_h * 0.70, 0.72),
        (0.0115, b_bot + b_h * 0.78, 0.80),
        (0.0110, b_bot + b_h * 0.92, 0.88),
        (0.0130, b_bot + b_h * 0.94, 0.89),
        (0.0115, b_bot + b_h * 0.955, 0.90),
        (0.0138, b_bot + b_h * 0.965, 0.94),
        (0.0128, b_top - 0.001, 0.97),
        (0.0115, b_top, 0.99),
    ]
    for bx in xs:
        for bz in zs:
            add_lathe(bm, uv_layer, b_prof, seg, offset=(bx, 0.0, bz), cap_bottom=False, cap_top=True, cap_v_top=0.96)

    for idx, f in enumerate(bm.faces):
        f.material_index = 0 if idx < carrier_face_count else 1

    obj = finalize_mesh(bm, "table.thing.beer-case", "beer_case", "table.thing.beer-bottle", mat, smooth=True)
    obj.data.materials.append(mat_bottle)
    return obj


# =============================================================================
# 8. table.thing.ashtray (ashtray — 2-material: clear pressed glass + opaque matte grey ash & butts, M153 4c)
# =============================================================================
def build_ashtray(detail: str, mat_glass: bpy.types.Material, mat_ash: bpy.types.Material) -> bpy.types.Object:
    r = 0.069
    h = 0.030
    hh = h * 0.5
    seg = 28 if detail == "rough" else 48

    # Slot 0: Clear heavy round pressed glass ashtray body (low-veil glass, ~+10 L* over felt)
    profile = [
        (r * 0.65, -hh, 0.02),
        (r * 0.84, -hh, 0.04),
        (r * 0.96, -hh + 0.003, 0.08),
        (r * 1.00,  hh - 0.003, 0.34),
        (r * 0.96,  hh, 0.40),
        (r * 0.78,  hh, 0.46),
        (r * 0.74,  hh - 0.003, 0.50),
        (r * 0.67, -hh + 0.010, 0.54),
        (r * 0.50, -hh + 0.009, 0.55),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.04, cap_v_top=0.55, flat_caps=True)

    # Dip 4 smooth semicircular cigar notches into the top glass rim
    for v in bm.verts:
        ty = v.co.z
        tx, tz = v.co.x, -v.co.y
        rad = math.hypot(tx, tz)
        if ty > hh - 0.004 and rad > r * 0.72:
            ang = math.atan2(tz, tx)
            nearest = round(ang / (math.pi * 0.5)) * (math.pi * 0.5)
            da = abs(ang - nearest)
            if da < 0.17:
                dip = math.cos((da / 0.17) * (math.pi * 0.5)) * 0.0072
                v.co.z -= dip

    glass_face_count = len(bm.faces)

    # Slot 1: Opaque textured grey ash mound inside the basin (resting cleanly on inner glass floor)
    ash_seg = 18 if detail == "rough" else 28
    ash_prof = [
        (r * 0.62, -hh + 0.0105, 0.12),
        (r * 0.52, -hh + 0.0128, 0.24),
        (r * 0.34, -hh + 0.0155, 0.38),
        (r * 0.14, -hh + 0.0168, 0.48),
    ]
    def ash_mound_fn(rad: float, y: float, ang: float) -> float:
        return rad * (1.0 + 0.05 * math.sin(ang * 3.0 + 0.6) + 0.03 * math.cos(ang * 5.0 - 0.4))
    # No cap under the mound: it lies on the glass floor and is seen from no side. With the cap, the lowest
    # ring's points were shared with it and their smooth normals turned down, so the mound's skirt drew near
    # black (MEASURED Dec 5, 2026, film, lamp on: levels 24 to 58 at the near edge against 85 to 130 round it;
    # the same with nothing of the ashtray casting; gone with the mound hidden). The joiner's B556 (3).
    add_lathe(bm, uv_layer, ash_prof, ash_seg, cap_bottom=False, cap_top=True, cap_v_top=0.52, radial_fn=ash_mound_fn)

    # 3 realistic cylindrical cigarette butts resting in the ash mound (tan cork filters, white paper, dark charred tips)
    butt_seg = 10 if detail == "rough" else 14
    butt_prof = [
        (0.0038, -0.020, 0.62),  # tan cork filter end
        (0.0040, -0.006, 0.72),  # filter/paper seam
        (0.0040,  0.013, 0.90),  # white paper body
        (0.0034,  0.019, 0.99),  # charred ash tip
    ]
    for bx, by, bz, yaw, pitch in (
        (-0.014, -hh + 0.0165,  0.011,  0.55, 0.10),
        ( 0.017, -hh + 0.0175, -0.009, -2.30, 0.16),
        ( 0.002, -hh + 0.0185,  0.018,  2.15, 0.14),
    ):
        b_bm = bmesh.new()
        b_uv = b_bm.loops.layers.uv.new("UVMap")
        add_lathe(b_bm, b_uv, butt_prof, butt_seg, cap_bottom=True, cap_top=True, cap_v_bot=0.63, cap_v_top=0.99)
        rot = Matrix.Rotation(yaw, 3, "Z") @ Matrix.Rotation(pitch, 3, "Y") @ Matrix.Rotation(math.pi * 0.5, 3, "Y")
        bmesh.ops.rotate(b_bm, verts=b_bm.verts, cent=(0, 0, 0), matrix=rot)
        bmesh.ops.translate(b_bm, verts=b_bm.verts, vec=r2b(bx, by, bz))
        vmap = {v: bm.verts.new(v.co) for v in b_bm.verts}
        for f in b_bm.faces:
            nf = bm.faces.new(tuple(vmap[v] for v in f.verts))
            nf.smooth = True
            for lo, ln in zip(f.loops, nf.loops):
                ln[uv_layer].uv = lo[b_uv].uv
        b_bm.free()

    for idx, f in enumerate(bm.faces):
        f.material_index = 0 if idx < glass_face_count else 1

    obj = finalize_mesh(bm, "table.thing.ashtray", "ashtray", "table.thing.ashtray", mat_glass, smooth=True, preserve_flat_faces=True)
    obj.data.materials.append(mat_ash)
    return obj


# =============================================================================
# 9. table.thing.lighter (lighter — upright brass Zippo with OPEN lid, V1/V2/T)
# =============================================================================
def build_lighter(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Detailed Zippo-style brass lighter standing upright with open hollow lid, 5-barrel hinge,
    perforated steel chimney with holes & wick, and knurled cylindrical flint wheel.
    Anchored centered at Y=0 (y_base = -0.0347, height = 0.0694, width = 0.0684, depth = 0.013)
    matching kinds.ts lighter.size = [0.0684, 0.0694, 0.013]."""
    y_base = -0.0347
    w = 0.036
    d = 0.013
    body_h = 0.038
    lid_h = 0.018
    wall = 0.0022
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Upright lower brushed-brass case (u in [0.02, 0.53]) with subtly worn edges
    add_box(bm, uv_layer, (0.0, y_base + body_h * 0.5, 0.0), (w, body_h, d), (0.02, 0.02, 0.53, 0.98))
    # Subtle brass top rim lip around the open case mouth
    add_box(bm, uv_layer, (0.0, y_base + body_h + 0.0005, 0.0), (w - 0.001, 0.0012, d - 0.001), (0.02, 0.02, 0.53, 0.98))

    # 2. Perforated stainless steel windguard chimney (u in [0.56, 0.79])
    chim_w, chim_h, chim_d = 0.0165, 0.0185, 0.0098
    chim_x = -0.0035
    chim_y0 = y_base + body_h
    add_box(bm, uv_layer, (chim_x, chim_y0 + chim_h * 0.5 - 0.001, 0.0), (chim_w, chim_h, chim_d), (0.56, 0.04, 0.79, 0.96))
    # Recessed dark chimney cavity at top + braided cotton wick sticking up inside
    add_box(bm, uv_layer, (chim_x, chim_y0 + chim_h - 0.0012, 0.0), (chim_w - 0.003, 0.0020, chim_d - 0.0025), (0.82, 0.05, 0.98, 0.95))
    add_box(bm, uv_layer, (chim_x - 0.001, chim_y0 + chim_h + 0.0012, 0.0), (0.0022, 0.0045, 0.0022), (0.04, 0.04, 0.20, 0.20))

    # 3. Steel flint-wheel fork arms + 3D knurled cylindrical flint wheel (u in [0.82, 0.98])
    wheel_x = 0.0102
    wheel_y = chim_y0 + 0.0085
    # Twin fork arms holding wheel axle
    for sz in (-0.0030, 0.0030):
        add_box(bm, uv_layer, (wheel_x, chim_y0 + 0.0048, sz), (0.0042, 0.0095, 0.0014), (0.57, 0.04, 0.62, 0.25))
    # Cylindrical flint wheel (axis along Three.js Z = Blender -Y) with knurled teeth
    w_seg = 10 if detail == "rough" else 16
    w_rad = 0.0048
    w_thick = 0.0044
    w_bm = bmesh.new()
    w_uv = w_bm.loops.layers.uv.new("UVMap")
    def wheel_knurl(rad: float, y: float, ang: float) -> float:
        return rad * (1.0 + 0.08 * math.sin(ang * (w_seg * 0.5)))
    w_prof = [
        (w_rad * 0.92, -w_thick * 0.5, 0.05),
        (w_rad,        -w_thick * 0.35, 0.25),
        (w_rad,         w_thick * 0.35, 0.75),
        (w_rad * 0.92,  w_thick * 0.5, 0.95),
    ]
    add_lathe(w_bm, w_uv, w_prof, w_seg, cap_bottom=True, cap_top=True, radial_fn=wheel_knurl)
    # Remap wheel UVs to dark knurled steel band u in [0.82, 0.98]
    for f in w_bm.faces:
        for l in f.loops:
            u0, v0 = l[w_uv].uv
            l[w_uv].uv = (0.82 + u0 * 0.16, v0)
    bmesh.ops.rotate(w_bm, verts=w_bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi * 0.5, 3, "X"))
    bmesh.ops.translate(w_bm, verts=w_bm.verts, vec=r2b(wheel_x, wheel_y, 0.0))
    vmap = {v: bm.verts.new(v.co) for v in w_bm.verts}
    for f in w_bm.faces:
        nf = bm.faces.new(tuple(vmap[v] for v in f.verts))
        for lo, ln in zip(f.loops, nf.loops):
            ln[uv_layer].uv = lo[w_uv].uv
    w_bm.free()

    # Cam lever spring on -X side of chimney
    add_box(bm, uv_layer, (-0.0135, chim_y0 + 0.0075, 0.0), (0.0038, 0.013, 0.0050), (0.57, 0.04, 0.62, 0.25))

    # 4. 5-barrel external brass hinge at (-w/2, y_base + body_h, 0)
    hinge_x, hinge_y = -w * 0.5, y_base + body_h
    h_seg = 8 if detail == "rough" else 12
    for bi in range(5):
        bz = -0.0044 + bi * 0.0022
        b_rad = 0.0021 if (bi % 2 == 0) else 0.0018
        h_bm = bmesh.new()
        h_uv = h_bm.loops.layers.uv.new("UVMap")
        add_lathe(h_bm, h_uv, [(b_rad, -0.00095, 0.1), (b_rad, 0.00095, 0.9)], h_seg, cap_bottom=True, cap_top=True)
        for f in h_bm.faces:
            for l in f.loops:
                l[h_uv].uv = (0.06 + l[h_uv].uv[0] * 0.40, l[h_uv].uv[1])
        bmesh.ops.rotate(h_bm, verts=h_bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi * 0.5, 3, "X"))
        bmesh.ops.translate(h_bm, verts=h_bm.verts, vec=r2b(hinge_x - 0.0008, hinge_y, bz))
        vmap = {v: bm.verts.new(v.co) for v in h_bm.verts}
        for f in h_bm.faces:
            nf = bm.faces.new(tuple(vmap[v] for v in f.verts))
            for lo, ln in zip(f.loops, nf.loops):
                ln[uv_layer].uv = lo[h_uv].uv
        h_bm.free()

    # 5. Hollow open flip-top brass lid (4 walls + closed cap) pivoted open 116 deg around hinge
    lid_verts: list[bmesh.types.BMVert] = []
    # Top cap of lid
    lid_verts.extend(add_box(bm, uv_layer, (0.0, y_base + body_h + lid_h - wall * 0.5, 0.0), (w, wall, d), (0.02, 0.02, 0.53, 0.98)))
    # Front (+Z) & back (-Z) lid walls
    lid_verts.extend(add_box(bm, uv_layer, (0.0, y_base + body_h + (lid_h - wall) * 0.5,  d * 0.5 - wall * 0.5), (w, lid_h - wall, wall), (0.02, 0.02, 0.53, 0.98)))
    lid_verts.extend(add_box(bm, uv_layer, (0.0, y_base + body_h + (lid_h - wall) * 0.5, -d * 0.5 + wall * 0.5), (w, lid_h - wall, wall), (0.02, 0.02, 0.53, 0.98)))
    # Left (-X) & right (+X) lid end walls
    lid_verts.extend(add_box(bm, uv_layer, (-w * 0.5 + wall * 0.5, y_base + body_h + (lid_h - wall) * 0.5, 0.0), (wall, lid_h - wall, d - wall * 2), (0.02, 0.02, 0.53, 0.98)))
    lid_verts.extend(add_box(bm, uv_layer, ( w * 0.5 - wall * 0.5, y_base + body_h + (lid_h - wall) * 0.5, 0.0), (wall, lid_h - wall, d - wall * 2), (0.02, 0.02, 0.53, 0.98)))
    hinge_b = r2b(hinge_x, hinge_y, 0.0)
    bmesh.ops.rotate(bm, verts=lid_verts, cent=hinge_b, matrix=Matrix.Rotation(-math.radians(116.0), 3, "Y"))

    if detail == "film":
        # Subtle bevel on outer brass edges for realistic worn specular highlights
        outer_edges = [e for e in bm.edges if e.calc_length() > 0.006]
        bmesh.ops.bevel(bm, geom=outer_edges, offset=0.0007, segments=2, affect="EDGES", clamp_overlap=True)
        bmesh.ops.triangulate(bm, faces=bm.faces)

    # Center horizontally in X and anchor strictly flush at y_base = -0.0347 (Blender Z = -0.0347)
    xs = [v.co.x for v in bm.verts]
    zs_b = [v.co.z for v in bm.verts]
    cx = 0.5 * (min(xs) + max(xs))
    z_shift = y_base - min(zs_b)
    for v in bm.verts:
        v.co.x -= cx
        v.co.z += z_shift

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
# 11. table.thing.car-keys (keys — plain 1980s metal split ring + 3 stamped metal keys, NO plastic, NO fob, S5)
# =============================================================================
def build_car_keys(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    h = 0.008
    hh = h * 0.5
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Plain metal split keyring (torus lying flat at left side x = -0.015)
    ring_seg = 14 if detail == "rough" else 22
    tube_seg = 6 if detail == "rough" else 8
    R_maj, R_min = 0.0135, 0.0018
    ring_cx, ring_cy, ring_cz = -0.015, -hh + R_min, 0.001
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

    # 3 sculpted 3D 1980s stamped metal keys (NO plastic heads, NO fob — M153 4b, S5):
    # Each key has an octagonal/shield bow WITH a real punched-through keyring hole,
    # raised shoulder collar, longitudinal milled keyway groove, tapered tip, and jagged bitting teeth!
    nickel_uv = (0.05, 0.10, 0.45, 0.90)
    brass_uv = (0.55, 0.10, 0.95, 0.90)

    def _add_extruded_ring_bow(
        cx: float, cy: float, cz: float, yaw: float,
        rx_out: float, rz_out: float, rx_in: float, rz_in: float,
        thick: float, sides: int, uv_rect: tuple[float, float, float, float],
    ) -> None:
        u0, v0, u1, v1 = uv_rect
        c_y, s_y = math.cos(yaw), math.sin(yaw)
        ht = thick * 0.5
        def pt(lx: float, ly: float, lz: float):
            wx = cx + lx * c_y + lz * s_y
            wz = cz - lx * s_y + lz * c_y
            return r2b(wx, cy + ly, wz)
        top_out, bot_out, top_in, bot_in = [], [], [], []
        for si in range(sides):
            a = (si / sides) * math.tau + math.pi / sides
            ca, sa = math.cos(a), math.sin(a)
            top_out.append(bm.verts.new(pt(rx_out * ca,  ht, rz_out * sa)))
            bot_out.append(bm.verts.new(pt(rx_out * ca, -ht, rz_out * sa)))
            # Punched keyring hole shifted slightly toward the ring (-X)
            top_in.append(bm.verts.new(pt(rx_in * ca - rx_out * 0.28,  ht, rz_in * sa)))
            bot_in.append(bm.verts.new(pt(rx_in * ca - rx_out * 0.28, -ht, rz_in * sa)))
        for si in range(sides):
            sj = (si + 1) % sides
            quads = [
                (top_in[si], top_out[si], top_out[sj], top_in[sj]),   # top face
                (bot_out[si], bot_in[si], bot_in[sj], bot_out[sj]),   # bottom face
                (bot_out[si], bot_out[sj], top_out[sj], top_out[si]), # outer rim
                (top_in[si], top_in[sj], bot_in[sj], bot_in[si]),     # inner hole wall
            ]
            for q in quads:
                f = bm.faces.new(q)
                for loop, uv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                    loop[uv_layer].uv = uv

    key_specs = [
        # (kx, kz, yaw, uv, y_off, bow_rx, bow_rz, blade_len, sides, teeth_depths)
        (0.010, -0.014, -0.46, nickel_uv, 0.0022, 0.0110, 0.0098, 0.036, 8, (0.0026, 0.0014, 0.0028, 0.0018, 0.0024)),
        (0.014,  0.002,  0.06, brass_uv,  0.0040, 0.0102, 0.0092, 0.034, 6, (0.0018, 0.0028, 0.0016, 0.0026)),
        (0.008,  0.017,  0.56, nickel_uv, 0.0020, 0.0088, 0.0082, 0.028, 8, (0.0022, 0.0015, 0.0025)),
    ]
    for kx, kz, yaw, k_uv, y_off, brx, brz, blen, sides, teeth in key_specs:
        ky = -hh + y_off
        c, s = math.cos(yaw), math.sin(yaw)
        # 1. Sculpted polygonal bow with punched-through keyring hole
        bow_cx = kx - 0.011 * c
        bow_cz = kz + 0.011 * s
        _add_extruded_ring_bow(bow_cx, ky, bow_cz, yaw, brx, brz, brx * 0.34, brz * 0.34, 0.0026, sides, k_uv)
        # 2. Raised shoulder collar where bow meets blade
        sh_x = kx - 0.001 * c
        sh_z = kz + 0.001 * s
        add_box(bm, uv_layer, (sh_x, ky, sh_z), (0.0038, 0.0028, 0.0086), k_uv, rot_y=yaw)
        # 3. Blade spine (upper ridge) + recessed lower flute web (real 3D milled keyway!)
        b_cx = kx + (0.001 + blen * 0.48) * c
        b_cz = kz - (0.001 + blen * 0.48) * s
        add_box(bm, uv_layer, (b_cx, ky, b_cz), (blen * 0.94, 0.0016, 0.0062), k_uv, rot_y=yaw)
        # Raised upper & center milling ribs along blade
        rib_z_off = 0.0021
        add_box(bm, uv_layer, (b_cx + rib_z_off * s, ky + 0.0005, b_cz + rib_z_off * c), (blen * 0.88, 0.0014, 0.0018), k_uv, rot_y=yaw)
        add_box(bm, uv_layer, (b_cx - 0.0004 * s, ky + 0.0004, b_cz - 0.0004 * c), (blen * 0.82, 0.0011, 0.0012), k_uv, rot_y=yaw)
        # 4. Tapered chisel tip
        tip_x = kx + (0.001 + blen * 0.98) * c
        tip_z = kz - (0.001 + blen * 0.98) * s
        add_box(bm, uv_layer, (tip_x, ky, tip_z), (0.0040, 0.0014, 0.0042), k_uv, rot_y=yaw)
        # 5. Jagged bitting teeth along the cutting edge
        n_t = len(teeth)
        for ti, td in enumerate(teeth):
            t_along = 0.0055 + (ti / max(n_t - 1, 1)) * (blen - 0.011)
            tx = kx + t_along * c - (0.0030 + td * 0.45) * s
            tz = kz - t_along * s - (0.0030 + td * 0.45) * c
            add_box(bm, uv_layer, (tx, ky, tz), (0.0034, 0.0017, td), k_uv, rot_y=yaw)

    return finalize_mesh(bm, "table.thing.car-keys", "keys", "table.thing.car-keys", mat, smooth=False)


# =============================================================================
# 12. table.thing.peanut-bowl (peanut_bowl — stoneware bowl filled with peanuts)
# =============================================================================
def build_peanut_bowl(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Glazed stoneware bar bowl filled with individual 3D whole peanuts in their shells (V2)."""
    r = 0.064
    h = 0.050
    hh = h * 0.5
    seg = 18 if detail == "rough" else 28

    # Concave ceramic stoneware bowl (v < 0.52) with rolled lip and dark inner floor
    profile = [
        (r * 0.56, -hh, 0.02),
        (r * 0.72, -hh + 0.007, 0.10),
        (r * 0.94, -hh + 0.026, 0.28),
        (r * 1.00,  hh - 0.005, 0.44),
        (r * 0.96,  hh, 0.48),
        (r * 0.88,  hh - 0.002, 0.50),
        (r * 0.80, -hh + 0.018, 0.24),
        (r * 0.52, -hh + 0.012, 0.12),
    ]
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    add_lathe(bm, uv_layer, profile, seg, cap_bottom=True, cap_top=True, cap_v_bot=0.05, cap_v_top=0.10)

    # Fill bowl with 22 individual 3D whole peanuts in their shells (waisted double-lobed figure-8 pods!)
    p_seg = 8 if detail == "rough" else 12
    p_prof = [
        (0.0018, -0.0145, 0.58),
        (0.0066, -0.0090, 0.68),
        (0.0044,  0.0000, 0.78),  # pinched waist
        (0.0068,  0.0085, 0.88),
        (0.0018,  0.0145, 0.98),
    ]
    # Two layers of whole peanuts piled organically inside the bowl
    placements = [
        # Lower ring (9 peanuts)
        (-0.032, -0.002, -0.018, 0.35, 0.18, 0.2),
        (-0.012, -0.003, -0.034, 1.15, -0.15, 0.1),
        ( 0.016, -0.002, -0.030, -0.55, 0.20, -0.15),
        ( 0.034, -0.001, -0.010, 0.85, -0.18, 0.25),
        ( 0.030, -0.002,  0.018, -1.05, 0.12, -0.2),
        ( 0.008, -0.003,  0.034, 0.25, -0.22, 0.15),
        (-0.018, -0.002,  0.030, 1.40, 0.15, -0.1),
        (-0.035, -0.001,  0.010, -0.40, -0.16, 0.2),
        ( 0.000, -0.004,  0.000, 0.70, 0.10, -0.12),
        # Upper mound layer (13 whole peanuts heaped cleanly to and slightly above rim)
        (-0.026,  0.010, -0.014, -0.60, 0.28, 0.15),
        ( 0.002,  0.011, -0.026, 0.45, -0.24, -0.18),
        ( 0.026,  0.010, -0.012, 1.25, 0.22, 0.20),
        ( 0.024,  0.009,  0.016, -0.35, -0.26, -0.14),
        (-0.002,  0.011,  0.025, 0.90, 0.20, 0.16),
        (-0.026,  0.010,  0.014, -1.15, -0.22, 0.12),
        (-0.012,  0.015, -0.006, 0.20, 0.30, -0.25),
        ( 0.014,  0.016, -0.004, -0.95, -0.28, 0.22),
        ( 0.008,  0.015,  0.012, 0.65, 0.24, -0.20),
        (-0.010,  0.016,  0.010, -0.45, -0.20, 0.28),
        ( 0.000,  0.021,  0.002, 0.35, 0.18, -0.15),
        (-0.016,  0.019,  0.003, 1.30, -0.25, 0.10),
        ( 0.015,  0.018,  0.006, -0.70, 0.22, -0.18),
        # Generous outer rim & high crest peanuts (matching V2 mounded peanut bowl)
        (-0.036,  0.014,  0.004, 0.85, 0.25, -0.15),
        ( 0.036,  0.014, -0.004, -0.90, -0.22, 0.18),
        ( 0.006,  0.015, -0.035, 0.15, 0.28, -0.12),
        (-0.008,  0.015,  0.035, -0.25, -0.26, 0.16),
        (-0.024,  0.022, -0.016, 0.55, -0.18, 0.20),
        ( 0.024,  0.022,  0.015, -0.65, 0.20, -0.22),
        ( 0.002,  0.026, -0.010, 1.10, -0.15, 0.14),
        (-0.004,  0.027,  0.010, -0.40, 0.16, -0.18),
    ]
    for px, py, pz, yaw, pitch, roll in placements:
        p_bm = bmesh.new()
        p_uv = p_bm.loops.layers.uv.new("UVMap")
        add_lathe(p_bm, p_uv, p_prof, p_seg, cap_bottom=True, cap_top=True, cap_v_bot=0.60, cap_v_top=0.96)
        # Lay horizontal along X, then apply organic yaw/pitch/roll
        rot = Matrix.Rotation(yaw, 3, "Z") @ Matrix.Rotation(pitch, 3, "Y") @ Matrix.Rotation(roll, 3, "X") @ Matrix.Rotation(math.pi * 0.5, 3, "Y")
        bmesh.ops.rotate(p_bm, verts=p_bm.verts, cent=(0, 0, 0), matrix=rot)
        bmesh.ops.translate(p_bm, verts=p_bm.verts, vec=r2b(px, py, pz))
        vmap = {v: bm.verts.new(v.co) for v in p_bm.verts}
        for f in p_bm.faces:
            nf = bm.faces.new(tuple(vmap[v] for v in f.verts))
            for lo, ln in zip(f.loops, nf.loops):
                ln[uv_layer].uv = lo[p_uv].uv
        p_bm.free()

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
    """Open cedar cigar box with hinged lid standing open, brass hinges & front clasp,
    and 6 rolled brown cigars with dark bands inside (V2)."""
    w, h, d = 0.218, 0.050, 0.142
    hw, hh, hd = w * 0.5, h * 0.5, d * 0.5
    wall = 0.010
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Cedar box floor + 4 thick cedar walls (v < 0.46)
    add_box(bm, uv_layer, (0.0, -hh + 0.006, 0.0), (w, 0.012, d), (0.02, 0.02, 0.98, 0.44))
    add_box(bm, uv_layer, (0.0, 0.0, -hd + wall * 0.5), (w, h, wall), (0.02, 0.02, 0.98, 0.46))
    add_box(bm, uv_layer, (0.0, 0.0,  hd - wall * 0.5), (w, h, wall), (0.02, 0.02, 0.98, 0.46))
    add_box(bm, uv_layer, (-hw + wall * 0.5, 0.0, 0.0), (wall, h, d - wall * 2), (0.02, 0.02, 0.98, 0.46))
    add_box(bm, uv_layer, ( hw - wall * 0.5, 0.0, 0.0), (wall, h, d - wall * 2), (0.02, 0.02, 0.98, 0.46))

    # Two 3D brass rear hinges along (-Z, +Y) rear lip (v in [0.49, 0.54])
    for hx in (-0.062, 0.062):
        add_box(bm, uv_layer, (hx, hh - 0.004, -hd - 0.0015), (0.020, 0.012, 0.004), (0.05, 0.49, 0.95, 0.54))
        add_box(bm, uv_layer, (hx, hh + 0.001, -hd - 0.0025), (0.022, 0.0045, 0.0045), (0.05, 0.49, 0.95, 0.54))

    # 3D brass front clasp on (+Z) front center of box (latch base plate + catch loop + button)
    add_box(bm, uv_layer, (0.0, hh - 0.014, hd + 0.0018), (0.022, 0.018, 0.0036), (0.05, 0.49, 0.95, 0.54))
    add_box(bm, uv_layer, (0.0, hh - 0.006, hd + 0.0042), (0.010, 0.007, 0.0042), (0.05, 0.49, 0.95, 0.54))

    # Hinged cedar lid standing open (~102 deg tilted back from rear edge at z = -hd, y = +hh)
    lid_t = 0.009
    lid_verts: list[bmesh.types.BMVert] = []
    # Main lid slab + recessed cedar rim frame
    lid_verts.extend(add_box(bm, uv_layer, (0.0, hh + lid_t * 0.5, 0.0), (w, lid_t, d), (0.02, 0.02, 0.98, 0.46)))
    # Brass clasp hasp attached to front edge of lid (rotates up with lid!)
    lid_verts.extend(add_box(bm, uv_layer, (0.0, hh + 0.002, hd + 0.0020), (0.016, 0.010, 0.0035), (0.05, 0.49, 0.95, 0.54)))
    lid_verts.extend(add_box(bm, uv_layer, (0.0, hh - 0.004, hd + 0.0035), (0.012, 0.008, 0.0030), (0.05, 0.49, 0.95, 0.54)))
    # Hinge pivot at rear top edge in Blender coords: Three.js (0, hh, -hd) -> Blender (0, +hd, hh)
    # Rotating around +X by +102 deg swings front (+Z -> Blender -Y) up into +Z and slightly back into +Y!
    pivot_b = r2b(0.0, hh, -hd)
    bmesh.ops.rotate(bm, verts=lid_verts, cent=pivot_b, matrix=Matrix.Rotation(math.radians(-102.0), 3, "X"))

    # 6 rolled dark-brown cigars nestled side-by-side inside the open box (v in [0.58, 0.98], dark bands)
    c_seg = 8 if detail == "rough" else 12
    for i in range(6):
        cx = -0.070 + i * 0.028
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
        vmap = {v: bm.verts.new(v.co) for v in c_bm.verts}
        for f in c_bm.faces:
            nf = bm.faces.new(tuple(vmap[v] for v in f.verts))
            for lo, ln in zip(f.loops, nf.loops):
                ln[uv_layer].uv = lo[c_uv].uv
        c_bm.free()

    return finalize_mesh(bm, "table.thing.cigar-box", "cigar_box", "table.thing.cigars", mat, smooth=True)


def _add_extruded_ring(
    bm: bmesh.types.BMesh,
    uv_layer,
    cx: float,
    cz: float,
    y_center: float,
    height: float,
    rx_out: float,
    rz_out: float,
    rx_in: float,
    rz_in: float,
    seg: int,
) -> None:
    """Add a closed 3D extruded elliptical annulus lying flat in XZ with genuine hollow round/oval hole."""
    hh = height * 0.5
    top_out, top_in, bot_out, bot_in = [], [], [], []
    for i in range(seg):
        a = (i / seg) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        top_out.append(bm.verts.new(r2b(cx + rx_out * ca, y_center + hh, cz + rz_out * sa)))
        top_in.append(bm.verts.new(r2b(cx + rx_in * ca, y_center + hh, cz + rz_in * sa)))
        bot_out.append(bm.verts.new(r2b(cx + rx_out * ca, y_center - hh, cz + rz_out * sa)))
        bot_in.append(bm.verts.new(r2b(cx + rx_in * ca, y_center - hh, cz + rz_in * sa)))

    for i in range(seg):
        j = (i + 1) % seg
        u0, u1 = 0.05 + (i / seg) * 0.90, 0.05 + ((i + 1) / seg) * 0.90
        # Top cap (+Y)
        f_top = bm.faces.new((top_out[j], top_out[i], top_in[i], top_in[j]))
        for l, uv in zip(f_top.loops, ((u1, 0.90), (u0, 0.90), (u0, 0.55), (u1, 0.55))):
            l[uv_layer].uv = uv
        # Bottom cap (-Y)
        f_bot = bm.faces.new((bot_out[i], bot_out[j], bot_in[j], bot_in[i]))
        for l, uv in zip(f_bot.loops, ((u0, 0.45), (u1, 0.45), (u1, 0.10), (u0, 0.10))):
            l[uv_layer].uv = uv
        # Outer wall
        f_out = bm.faces.new((bot_out[i], top_out[i], top_out[j], bot_out[j]))
        for l, uv in zip(f_out.loops, ((u0, 0.15), (u0, 0.85), (u1, 0.85), (u1, 0.15))):
            l[uv_layer].uv = uv
        # Inner hole wall
        f_in = bm.faces.new((bot_in[j], top_in[j], top_in[i], bot_in[i]))
        for l, uv in zip(f_in.loops, ((u1, 0.15), (u1, 0.85), (u0, 0.85), (u0, 0.15))):
            l[uv_layer].uv = uv


# =============================================================================
# 15. table.thing.cigar-cutter (cigar_cutter — V2 heavy rectangular guillotine cutter + recessed D-loops)
# =============================================================================
def _add_beveled_ring(
    bm: bmesh.types.BMesh,
    uv_layer,
    outer_pts: list[tuple[float, float]],
    inner_pts: list[tuple[float, float]],
    hh: float,
    bevel_xy: float,
    bevel_y: float,
) -> None:
    """Add a closed, watertight, manifold beveled ring between two 2D (x, z) contours.
    Eliminates open end caps, coplanar faces, and z-fighting notches."""
    n = len(outer_pts)
    assert len(inner_pts) == n
    rings: list[list[bmesh.types.BMVert]] = [[] for _ in range(8)]
    for i in range(n):
        ox, oz = outer_pts[i]
        ix, iz = inner_pts[i]
        dx, dz = ix - ox, iz - oz
        dist = max(math.hypot(dx, dz), 1e-5)
        t = min(bevel_xy / dist, 0.28)
        o_in_x, o_in_z = ox + dx * t, oz + dz * t
        i_out_x, i_out_z = ix - dx * t, iz - dz * t
        coords = [
            (o_in_x, hh, o_in_z),            # 0: top outer bevel inner
            (ox, hh - bevel_y, oz),          # 1: top outer bevel outer
            (ox, -hh + bevel_y, oz),         # 2: bot outer bevel outer
            (o_in_x, -hh, o_in_z),           # 3: bot outer bevel inner
            (i_out_x, -hh, i_out_z),         # 4: bot inner bevel outer
            (ix, -hh + bevel_y, iz),         # 5: bot inner bevel inner
            (ix, hh - bevel_y, iz),          # 6: top inner bevel inner
            (i_out_x, hh, i_out_z),          # 7: top inner bevel outer
        ]
        for r_idx, (px, py, pz) in enumerate(coords):
            rings[r_idx].append(bm.verts.new(r2b(px, py, pz)))

    # Connect 8 closed strips around the ring profile with strictly orthogonal (perimeter, cross-section) UVs
    # so MikkTSpace tangents are guaranteed non-singular (|N x T| ~ 1.0) on every wall, bevel, and flat face.
    uv_scale = 12.0
    s_perim = [0.0]
    for i in range(n):
        j = (i + 1) % n
        ox0, oz0 = outer_pts[i]
        ox1, oz1 = outer_pts[j]
        s_perim.append(s_perim[-1] + math.hypot(ox1 - ox0, oz1 - oz0) * uv_scale)
    for i in range(n):
        j = (i + 1) % n
        u0, u1 = s_perim[i], s_perim[i + 1]
        for r_idx in range(8):
            r_next = (r_idx + 1) % 8
            v0_uv = r_idx * 0.125
            v1_uv = (r_idx + 1) * 0.125
            v0 = rings[r_idx][i]
            v1 = rings[r_idx][j]
            v2 = rings[r_next][j]
            v3 = rings[r_next][i]
            f = bm.faces.new((v0, v1, v2, v3))
            for l, uv in zip(f.loops, ((u0, v0_uv), (u1, v0_uv), (u1, v1_uv), (u0, v1_uv))):
                l[uv_layer].uv = uv


def build_cigar_cutter(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Heavy V2 brushed-steel rectangular guillotine cigar cutter: crisp beveled rectangular
    center housing with chamfered circular cutting hole, recessed inner blade edge, stepped
    slide necks, and twin recessed D-shaped finger loops. 100% closed manifold solids with
    distinct Y heights so zero z-fighting or inverted end-cap normals can occur."""
    h = 0.0060
    hh = h * 0.5
    seg = 28 if detail == "rough" else 48
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Heavy rectangular brushed-steel guillotine housing (p=14 superellipse = crisp flat sides + ~1mm corners)
    plate_hx = 0.0178
    plate_hz = 0.0155
    r_in = 0.0094
    outer_pts: list[tuple[float, float]] = []
    inner_pts: list[tuple[float, float]] = []
    for i in range(seg):
        a = (i / seg) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        denom = (abs(ca) ** 14.0 + abs(sa) ** 14.0) ** (1.0 / 14.0)
        outer_pts.append(((ca / max(denom, 1e-4)) * plate_hx, (sa / max(denom, 1e-4)) * plate_hz))
        inner_pts.append((ca * r_in, sa * r_in))
    _add_beveled_ring(bm, uv_layer, outer_pts, inner_pts, hh=hh, bevel_xy=0.00075, bevel_y=0.00075)

    # 2. Subtle recessed inner guillotine blade peeking ~1.5mm into the cutting hole on +X side
    blade_hh = 0.00035
    add_box(bm, uv_layer, (0.0094, 0.0, 0.0), (0.0032, blade_hh * 2.0, 0.0136), (0.20, 0.20, 0.80, 0.80))

    # 3. Twin stepped recessed slide necks + closed manifold D-shaped finger loops
    arc_n = 12 if detail == "rough" else 20
    bar_n = 4 if detail == "rough" else 6
    loop_hh = 0.00235
    neck_hh = 0.00180
    for sx in (-1.0, 1.0):
        # Recessed slide neck tucked safely inside housing (0.0135..0.0215) with strictly smaller Y height
        add_box(
            bm,
            uv_layer,
            (sx * 0.0175, 0.0, 0.0),
            (0.0080, neck_hh * 2.0, 0.0238),
            (0.15, 0.15, 0.85, 0.85),
        )

        # Closed D-shaped finger loop (flat vertical back bar + smooth semicircular arc)
        x_back_out = sx * 0.0196
        x_back_in = sx * 0.0226
        hz_out = 0.0148
        hz_in = 0.0102
        ext_out = 0.0148
        ext_in = 0.0086

        d_outer: list[tuple[float, float]] = []
        d_inner: list[tuple[float, float]] = []
        # Semicircular arc from -pi/2 to +pi/2
        for k in range(arc_n + 1):
            th = -math.pi * 0.5 + (k / arc_n) * math.pi
            ct, st = math.cos(th), math.sin(th)
            d_outer.append((x_back_out + sx * ct * ext_out, st * hz_out))
            d_inner.append((x_back_in + sx * ct * ext_in, st * hz_in))
        # Straight vertical back bar from +hz back down to -hz (excluding endpoints already in arc)
        for k in range(1, bar_n):
            t = k / bar_n
            d_outer.append((x_back_out, hz_out * (1.0 - 2.0 * t)))
            d_inner.append((x_back_in, hz_in * (1.0 - 2.0 * t)))

        _add_beveled_ring(bm, uv_layer, d_outer, d_inner, hh=loop_hh, bevel_xy=0.00055, bevel_y=0.00055)

    # Guarantee 100% outward-facing normals across all closed manifold components
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    return finalize_mesh(bm, "table.thing.cigar-cutter", "cigar_cutter", "table.thing.cigar-cutter", mat, smooth=False)


# =============================================================================
# 16. table.thing.matchbook (matchbook — V2 folded cardboard cover with ajar flap & striker lip)
# =============================================================================
def build_matchbook(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Watertight V2 folded-cardboard matchbook: base backing, folded spine, visible inner
    match-stem comb, lower front striker lip with staple crease, and slightly ajar top cover flap."""
    w, h, d = 0.040, 0.005, 0.050
    y_bot = -h * 0.5  # -0.0025: sits flush on side table top
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Back cover cardboard base (full w x d footprint, resting flush at y = -0.0025)
    base_t = 0.0011
    add_box(bm, uv_layer, (0.0, y_bot + base_t * 0.5, 0.0), (w, base_t, d), (0.03, 0.42, 0.97, 0.96))

    # 2. Folded spine at -Z (connects base to top cover flap)
    spine_d = 0.0030
    spine_h = 0.0048
    add_box(bm, uv_layer, (0.0, y_bot + spine_h * 0.5, -d * 0.5 + spine_d * 0.5), (w, spine_h, spine_d), (0.03, 0.88, 0.97, 0.99))

    # 3. Inner match-stem comb (two stepped layers recessed slightly inside cover width, visible from sides & gap)
    inner_w = w - 0.0034
    add_box(bm, uv_layer, (0.0, y_bot + base_t + 0.00065, -0.0035), (inner_w, 0.0013, 0.0355), (0.02, 0.01, 0.98, 0.15))
    add_box(bm, uv_layer, (0.0, y_bot + base_t + 0.00175, -0.0055), (inner_w - 0.0012, 0.0011, 0.0315), (0.02, 0.01, 0.98, 0.15))

    # 4. Folded lower front lip (+Z) with dark-brown grit striker strip & staple crease
    lip_d = 0.0110
    lip_h = 0.0020
    lip_cz = d * 0.5 - lip_d * 0.5
    lip_cy = y_bot + base_t + lip_h * 0.5
    add_box(bm, uv_layer, (0.0, lip_cy, lip_cz), (w, lip_h, lip_d), (0.01, 0.165, 0.99, 0.375))

    # Subtle proud staple bar centered on the lower front lip crease
    staple_y = y_bot + base_t + lip_h + 0.00018
    add_box(bm, uv_layer, (0.0, staple_y, lip_cz - 0.0006), (0.0076, 0.00036, 0.0012), (0.44, 0.245, 0.56, 0.270))

    # 5. Slightly ajar top cover flap hinged at -Z spine, lifting ~3.2 mm at front (+Z) so the
    #    dark-brown striker strip along the lower lip and dark inner shadow gap both read cleanly.
    flap_t = 0.0011
    flap_d = 0.0392
    ajar_rad = -0.082  # negative rot_x lifts +Z front edge upward in add_box Y-up frame
    hinge_z = -d * 0.5 + spine_d * 0.75
    hinge_y = y_bot + spine_h - flap_t * 0.45
    flap_cz = hinge_z + (flap_d * 0.5) * math.cos(ajar_rad)
    flap_cy = hinge_y - (flap_d * 0.5) * math.sin(ajar_rad)
    add_box(bm, uv_layer, (0.0, flap_cy, flap_cz), (w, flap_t, flap_d), (0.02, 0.39, 0.98, 0.98), rot_x=ajar_rad)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    return finalize_mesh(bm, "table.thing.matchbook", "matchbook", "table.thing.matchbook", mat, smooth=False)


# =============================================================================
# 17. table.thing.bottle-opener (bottle_opener — brushed steel churchkey with cutout head & hang hole)
# =============================================================================
def build_bottle_opener(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Brushed steel bottle opener with chunky rounded handle, hang hole, and curved oval opener head (V3)."""
    h = 0.0044
    seg = 16 if detail == "rough" else 24
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Rounded chunky brushed-steel handle body (sits flush at y=-h*0.5, slightly thicker crown matching V3 ref)
    handle_h = 0.0086
    handle_cy = -h * 0.5 + handle_h * 0.5
    add_box(bm, uv_layer, (-0.015, handle_cy, 0.0), (0.048, handle_h, 0.0155), (0.08, 0.12, 0.92, 0.88))
    if detail == "film":
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.0018, segments=3, affect="EDGES", clamp_overlap=True)
    # Tapered neck transition from handle to flat opener head
    add_box(bm, uv_layer, (0.010, -h * 0.5 + h * 0.62, 0.0), (0.012, h * 1.24, 0.0125), (0.15, 0.15, 0.85, 0.85))
    # Rounded tail end with circular hang hole (-X end)
    _add_extruded_ring(bm, uv_layer, -0.040, 0.0, handle_cy, handle_h * 0.92, 0.0082, 0.0082, 0.0034, 0.0034, seg)
    # Curved oval opener head with real cutout hole (+X end, flush at bottom y=-h*0.5)
    _add_extruded_ring(bm, uv_layer, 0.027, 0.0, 0.0, h, 0.0180, 0.0148, 0.0106, 0.0084, seg)
    # Small inner prying lip tab inside the opener head
    add_box(bm, uv_layer, (0.016, -0.0004, 0.0), (0.0070, h * 0.72, 0.0105), (0.12, 0.12, 0.88, 0.88))

    return finalize_mesh(bm, "table.thing.bottle-opener", "bottle_opener", "table.thing.bottle-opener", mat, smooth=True)


# =============================================================================
# 18. table.thing.bottle-caps (cap — 21-flute crimped metal crown bottle cap with concave underside)
# =============================================================================
def build_bottle_cap(detail: str, mat: bpy.types.Material) -> bpy.types.Object:
    """Watertight 21-flute crimped crown bottle cap with concave metallic silver/gold underside (V3)."""
    r = 0.013
    h = 0.006
    hh = h * 0.5
    n_flutes = 21
    # 2 samples/flute in rough (42), 4 samples/flute in film (84) so cos(21*ang) hits exact peaks & valleys
    seg = 42 if detail == "rough" else 84

    # Single closed manifold cross-section: (base_radius, y, crimp_amplitude, uv_radius, is_underside)
    # Exterior mapped to left UV disc centered at (0.25, 0.5); concave underside to right UV disc at (0.75, 0.5).
    profile = [
        # Outer crown top -> shoulder -> 21-flute flared skirt
        (r * 0.14,  hh,          0.000, 0.032, False),
        (r * 0.66,  hh,          0.000, 0.122, False),
        (r * 0.79,  hh - 0.0003, 0.000, 0.148, False),
        (r * 0.85,  hh - 0.0012, 0.028, 0.168, False),
        (r * 0.90, -0.0006,      0.068, 0.198, False),
        (r * 0.94, -hh,          0.095, 0.232, False),
        # Bottom crimped rim thickness -> inner skirt -> concave underside ceiling
        (r * 0.87, -hh,          0.082, 0.228, True),
        (r * 0.81, -0.0004,      0.048, 0.192, True),
        (r * 0.73,  hh - 0.0015, 0.000, 0.150, True),
        (r * 0.14,  hh - 0.0018, 0.000, 0.032, True),
    ]

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    rings: list[list[bmesh.types.BMVert]] = []
    for base_r, y, amp, _uvr, _under in profile:
        ring: list[bmesh.types.BMVert] = []
        for i in range(seg):
            ang = (i / seg) * math.tau
            rad = base_r * (1.0 + amp * math.cos(ang * n_flutes))
            ring.append(bm.verts.new(r2b(rad * math.cos(ang), y, rad * math.sin(ang))))
        rings.append(ring)

    def _uv(ang: float, uvr: float, under: bool) -> tuple[float, float]:
        cx = 0.75 if under else 0.25
        return (cx + uvr * math.cos(ang), 0.5 + uvr * math.sin(ang))

    # Connect consecutive rings (quads); seam between exterior ring 5 and underside ring 6 uses underside UVs on the rim lip
    for ri in range(len(rings) - 1):
        r0 = rings[ri]
        r1 = rings[ri + 1]
        _, _, _, uvr0, under0 = profile[ri]
        _, _, _, uvr1, under1 = profile[ri + 1]
        use_under = under0 and under1
        u0_rad = uvr0 if (under0 == use_under) else 0.235
        u1_rad = uvr1 if (under1 == use_under) else 0.235
        for i in range(seg):
            j = (i + 1) % seg
            a0 = (i / seg) * math.tau
            a1 = (j / seg) * math.tau
            f = bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
            uvs = (
                _uv(a0, u0_rad, use_under),
                _uv(a1, u0_rad, use_under),
                _uv(a1, u1_rad, use_under),
                _uv(a0, u1_rad, use_under),
            )
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    # Close outer top center (ring 0) with non-singular polar UVs
    top_c = bm.verts.new(r2b(0.0, hh, 0.0))
    for i in range(seg):
        j = (i + 1) % seg
        a0 = (i / seg) * math.tau
        a1 = (j / seg) * math.tau
        f = bm.faces.new((top_c, rings[0][j], rings[0][i]))
        for loop, uv in zip(f.loops, ((0.25, 0.5), _uv(a1, 0.032, False), _uv(a0, 0.032, False))):
            loop[uv_layer].uv = uv

    # Close inner concave ceiling center (last ring) with non-singular polar UVs
    bot_c = bm.verts.new(r2b(0.0, hh - 0.0018, 0.0))
    last_ring = rings[-1]
    for i in range(seg):
        j = (i + 1) % seg
        a0 = (i / seg) * math.tau
        a1 = (j / seg) * math.tau
        f = bm.faces.new((bot_c, last_ring[i], last_ring[j]))
        for loop, uv in zip(f.loops, ((0.75, 0.5), _uv(a0, 0.032, True), _uv(a1, 0.032, True))):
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
    p = argparse.ArgumentParser(description="Build VR Poker table unit loose props GLB (Pass 4).")
    p.add_argument("--set", choices=("film", "rough"), required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--layout", default=str(SCRIPT_DIR / "props.layout.json"))
    p.add_argument("--stats", default="")
    p.add_argument("--print-tex", default="", help="Optional directory containing supersampled print PNGs from make_print_textures.py")
    return p.parse_args(argv)


def main() -> None:
    args = parse_args()
    layout = json.loads(Path(args.layout).read_text(encoding="utf-8"))
    scfg = layout["sets"][args.set]
    detail = str(scfg["detail"])
    ts = int(scfg["texSize"])
    hs = int(scfg["heroTexSize"])
    ptex_dir = Path(args.print_tex) if args.print_tex else None
    p_size = 1024 if args.set == "film" else 512

    def _p(name: str) -> Path | None:
        if ptex_dir is None:
            return None
        cand = ptex_dir / name
        return cand if cand.exists() else None

    clear_scene()

    with tempfile.TemporaryDirectory(prefix="vr_poker_props_tex_") as td:
        tmpdir = Path(td)

        # Whiskey bottle roughness & normal (clear glossy glass 0.05 + matte paper label 0.88 at u in [0.63..0.87] = +Z seat side with u_flip=True, v in [0.15..0.54])
        uu_w, vv_w = ptex._grid(ts)
        wb_lbl = (uu_w >= 0.63) & (uu_w <= 0.87) & (vv_w >= 0.15) & (vv_w <= 0.54)
        wb_cap = (vv_w >= 0.79) & (vv_w <= 0.865)  # the dark band alone; the threads above it are glass
        wb_rough = np.full((ts, ts), 0.05, dtype=np.float32)
        wb_rough[wb_lbl] = 0.88
        wb_rough[wb_cap] = 0.42
        wb_tex = {
            "albedo": np.zeros((ts, ts, 4), dtype=np.float32),
            "roughness": wb_rough,
            "normal": ptex.height_to_normal(np.where(wb_lbl, 0.20, 0.0).astype(np.float32), strength=0.8),
        }

        # Beer bottle roughness & normal (glossy brown glass 0.08 + matte paper anchor label 0.86 at v in [0.16..0.50] + satin gold cap v >= 0.91)
        bb_lbl = (vv_w >= 0.16) & (vv_w <= 0.50)
        bb_cap = vv_w >= 0.91
        bb_rough = np.full((ts, ts), 0.08, dtype=np.float32)
        bb_rough[bb_lbl] = 0.86
        bb_rough[bb_cap] = 0.34
        bb_metal = np.where(bb_cap, 0.35, 0.0).astype(np.float32)
        bb_tex = {
            "albedo": np.zeros((ts, ts, 3), dtype=np.float32),
            "roughness": bb_rough,
            "metallic": bb_metal,
            "normal": ptex.height_to_normal(np.where(bb_lbl, 0.15, 0.0).astype(np.float32), strength=0.7),
        }

        # Beer carrier kraft cardboard roughness & normal (matte kraft 0.90)
        bc_n = ptex.fbm(ts, ts, 16, 4, 3701)
        bc_tex = {
            "albedo": np.zeros((ts, ts, 3), dtype=np.float32),
            "roughness": np.clip(0.88 + (bc_n - 0.5) * 0.08, 0.80, 0.96).astype(np.float32),
            "normal": ptex.height_to_normal(bc_n * 0.30, strength=1.2),
        }

        # Materials (1 per prop except beer_case & ashtray which split glass/opaque; lossless print PNGs where generated)
        bill_size = 2048 if (args.set == "film" and _p("stack_2048.png") is not None) else p_size
        m_cards = make_pbr_material("prop.cards.mat", ptex.generate_cards_textures(hs), tmpdir, 0.0, 0.28, 0.35, albedo_png=_p(f"cards_atlas_{p_size}.png"))
        m_stack = make_pbr_material("prop.stack.mat", ptex.generate_banded_stack_textures(hs), tmpdir, 0.0, 0.22, 0.7, albedo_png=_p(f"stack_{bill_size}.png"))
        m_roll = make_pbr_material("prop.roll.mat", ptex.generate_roll_textures(ts), tmpdir, 0.0, 0.24, 0.7, albedo_png=_p(f"roll_{bill_size}.png"))
        m_glass = make_pbr_material("prop.glass.mat", ptex.generate_whiskey_glass_textures(ts), tmpdir, 0.0, 0.80, 0.20, ior=1.52, coat=0.15, force_blend=True)
        m_liquid = make_pbr_material("prop.liquid.mat", ptex.generate_liquid_textures(ts), tmpdir, 0.0, 0.55, 0.75, ior=1.36, coat=0.0, force_blend=True)
        m_wbottle = make_pbr_material("prop.wbottle.mat", wb_tex, tmpdir, 0.0, 0.85, 0.30, ior=1.52, coat=0.20, albedo_png=_p(f"whiskey_bottle_{p_size}.png"), force_blend=True)
        m_bbottle = make_pbr_material("prop.bbottle.mat", bb_tex, tmpdir, 1.0, 0.70, 0.45, albedo_png=_p(f"beer_bottle_{p_size}.png"))
        m_bcase = make_pbr_material("prop.bcase.mat", bc_tex, tmpdir, 0.0, 0.25, 0.75, albedo_png=_p(f"beer_carrier_{p_size}.png"))
        m_ashtray = make_pbr_material("prop.ashtray.mat", ptex.generate_ashtray_textures(hs), tmpdir, 0.0, 0.80, 0.30, ior=1.52, coat=0.15, force_blend=True)
        m_ashtray_ash = make_pbr_material("prop.ashtray.ash.mat", ptex.generate_ashtray_ash_textures(ts), tmpdir, 0.0, 0.22, 1.0)
        m_lighter = make_pbr_material("prop.lighter.mat", ptex.generate_lighter_textures(ts), tmpdir, 1.0, 0.85, 0.75, coat=0.14)
        m_dice = make_pbr_material("prop.dice.mat", ptex.generate_dice_textures(hs), tmpdir, 0.0, 0.42, 1.0)
        m_keys = make_pbr_material("prop.keys.mat", ptex.generate_car_keys_textures(ts), tmpdir, 1.0, 0.70, 0.7)
        m_pbowl = make_pbr_material("prop.pbowl.mat", ptex.generate_peanut_bowl_textures(ts), tmpdir, 0.0, 0.45, 0.95)
        m_peanut = make_pbr_material("prop.peanut.mat", ptex.generate_peanut_textures(ts), tmpdir, 0.0, 0.25, 1.0)
        m_cigar = make_pbr_material("prop.cigar.mat", ptex.generate_cigar_textures(ts), tmpdir, 0.0, 0.28, 0.8)
        m_cbox = make_pbr_material("prop.cbox.mat", ptex.generate_cigar_box_textures(ts), tmpdir, 1.0, 0.40, 0.9)
        m_cutter = make_pbr_material("prop.cutter.mat", ptex.generate_steel_tool_textures(ts, 3401, dark=False), tmpdir, 0.36, 0.88, 0.65, coat=0.18)
        m_match = make_pbr_material("prop.match.mat", ptex.generate_matchbook_textures(ts), tmpdir, 0.0, 0.25, 0.8)
        m_opener = make_pbr_material("prop.opener.mat", ptex.generate_steel_tool_textures(ts, 3451, dark=False), tmpdir, 0.44, 0.90, 0.65, coat=0.20)
        m_caps = make_pbr_material("prop.caps.mat", ptex.generate_bottle_caps_textures(ts), tmpdir, 1.0, 0.88, 0.85, coat=0.18)

        # Build all 18 table.thing.* props + beer_case & cigar_box sub-variants
        build_card(detail, m_cards)
        build_banded_stack(detail, m_stack)
        build_roll(detail, m_roll)
        build_whiskey_glass(detail, m_glass)
        build_liquid(detail, m_liquid)
        build_whiskey_bottle(detail, m_wbottle)
        build_beer_bottle(detail, m_bbottle)
        build_beer_case(detail, m_bcase, m_bbottle)
        build_ashtray(detail, m_ashtray, m_ashtray_ash)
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

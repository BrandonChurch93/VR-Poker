"""Deterministic Blender 5.x builder for the VR Poker table structure & felt (Pass 1).

Exports `table.film.glb` or `table.rough.glb` with exact dimensions matching
`src/scenes/table/layout.ts` (diameter 1.2 m, feltY 0.74 m, railTop 0.752 m)
and repo PBR material conventions so the table receives live L3 lighting cleanly.

Run via:
  .tools/blender/blender -b --factory-startup --python pipeline/blender/table/build_table.py -- \
    --set film --out public/models/table/table.film.glb
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
import tempfile
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
import numpy as np

# Ensure sibling textures.py is importable
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import textures  # noqa: E402


def r2b(tx: float, ty: float, tz: float) -> tuple[float, float, float]:
    """Convert Three.js Y-up room coordinates (x, y, z) to Blender Z-up (x, -z, y)."""
    return (tx, -tz, ty)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def save_and_pack_image(name: str, arr: np.ndarray, colorspace: str, tmpdir: Path) -> bpy.types.Image:
    """Create a Blender Image from a float32 numpy array [0..1], save as PNG, and pack.

    With float_buffer=False, Blender writes img.pixels directly to the 8-bit byte buffer
    without applying an sRGB OETF on save. Pass authored screen-space sRGB [0..1] values
    directly for colorspace='sRGB' so packed baseColor textures match authored sRGB bytes
    without double-linearization.
    """
    data = np.clip(arr.astype(np.float32, copy=False), 0.0, 1.0)

    if data.ndim == 2:
        h, w = data.shape
        rgba = np.ones((h, w, 4), dtype=np.float32)
        rgba[:, :, 0] = data
        rgba[:, :, 1] = data
        rgba[:, :, 2] = data
    else:
        h, w, c = data.shape
        rgba = np.ones((h, w, 4), dtype=np.float32)
        rgba[:, :, :c] = data

    img = bpy.data.images.new(name=name, width=w, height=h, alpha=False, float_buffer=False)
    img.colorspace_settings.name = colorspace
    img.pixels.foreach_set(rgba.ravel())
    out_png = tmpdir / f"{name}.png"
    img.filepath_raw = str(out_png)
    img.file_format = "PNG"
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
    specular_ior: float = 0.5,
    normal_strength: float = 1.0,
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

    # Albedo (sRGB)
    img_col = save_and_pack_image(f"{name}_albedo", tex["albedo"], "sRGB", tmpdir)
    n_col = nt.nodes.new("ShaderNodeTexImage")
    n_col.image = img_col
    nt.links.new(n_col.outputs["Color"], bsdf.inputs["Base Color"])

    # Roughness (Non-Color)
    img_rgh = save_and_pack_image(f"{name}_roughness", tex["roughness"], "Non-Color", tmpdir)
    n_rgh = nt.nodes.new("ShaderNodeTexImage")
    n_rgh.image = img_rgh
    nt.links.new(n_rgh.outputs["Color"], bsdf.inputs["Roughness"])

    # Normal (Non-Color)
    img_nrm = save_and_pack_image(f"{name}_normal", tex["normal"], "Non-Color", tmpdir)
    n_nrm = nt.nodes.new("ShaderNodeTexImage")
    n_nrm.image = img_nrm
    n_map = nt.nodes.new("ShaderNodeNormalMap")
    n_map.inputs["Strength"].default_value = normal_strength
    nt.links.new(n_nrm.outputs["Color"], n_map.inputs["Color"])
    nt.links.new(n_map.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def rail_profile_point(v: float, tcfg: dict) -> tuple[float, float]:
    """Return (radius_m, y_m) along the padded leather rail cross-section for v in [0, 1].

    v = 0.00 -> inner tuck under felt lip (r = feltRadius - 0.002, y = feltY - 0.004)
    v = 0.44 -> top bolster crest (r = 0.558, y = railTopYM = 0.752 exactly)
    v = 0.76 -> outer bolster belly (r = radiusM = 0.600 exactly, y = 0.725)
    v = 1.00 -> lower outer tuck onto wooden rim (r = 0.578, y = railBottomYM = 0.700)
    """
    r_in = float(tcfg["feltRadiusM"])
    r_out = float(tcfg["radiusM"])
    y_felt = float(tcfg["feltYM"])
    y_top = float(tcfg["railTopYM"])
    y_bot = float(tcfg["railBottomYM"])

    # Control polyline smoothed by Catmull-Rom / cubic interpolation
    pts = [
        (r_in - 0.001, y_felt - 0.004),   # 0: tucked slightly below felt edge
        (r_in + 0.001, y_felt + 0.001),   # 1: inner lip rising from felt
        (r_in + 0.011, y_top - 0.0025),   # 2: inner shoulder
        (r_in + 0.028, y_top),            # 3: inner-top crest
        (r_in + 0.048, y_top),            # 4: outer-top crest (holds exact 0.752)
        (r_out - 0.014, y_top - 0.004),   # 5: outer upper shoulder
        (r_out - 0.001, y_top - 0.016),   # 6: upper outer belly
        (r_out,         y_top - 0.027),   # 7: exact outer 0.600 m belly
        (r_out - 0.004, y_bot + 0.013),   # 8: lower outer curve
        (r_out - 0.016, y_bot + 0.003),   # 9: lower tuck curve
        (r_out - 0.024, y_bot),           # 10: seats onto wooden rim
    ]
    n = len(pts) - 1
    s = max(0.0, min(1.0, v)) * n
    i = min(int(math.floor(s)), n - 1)
    t = s - i

    p0 = pts[max(0, i - 1)]
    p1 = pts[i]
    p2 = pts[i + 1]
    p3 = pts[min(n, i + 2)]

    # Catmull-Rom spline with slight tension clamp so crest never overshoots y_top or r_out
    t2 = t * t
    t3 = t2 * t
    r = 0.5 * ((2.0 * p1[0]) + (-p0[0] + p2[0]) * t + (2.0 * p0[0] - 5.0 * p1[0] + 4.0 * p2[0] - p3[0]) * t2 + (-p0[0] + 3.0 * p1[0] - 3.0 * p2[0] + p3[0]) * t3)
    y = 0.5 * ((2.0 * p1[1]) + (-p0[1] + p2[1]) * t + (2.0 * p0[1] - 5.0 * p1[1] + 4.0 * p2[1] - p3[1]) * t2 + (-p0[1] + 3.0 * p1[1] - 3.0 * p2[1] + p3[1]) * t3)

    r = min(r, r_out)
    y = min(y, y_top)
    return (r, y)


def build_felt(layout: dict, scfg: dict, mat: bpy.types.Material) -> bpy.types.Object:
    tcfg = layout["table"]
    felt_r = float(tcfg["feltRadiusM"]) + 0.003  # tucks 3 mm under inner rail lip
    felt_y = float(tcfg["feltYM"])
    extent = float(tcfg["feltRadiusM"]) + 0.008
    seg = int(scfg["radialSegments"])
    rings = int(scfg["feltRings"])

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    center = bm.verts.new(r2b(0.0, felt_y, 0.0))
    ring_verts: list[list[bmesh.types.BMVert]] = []

    for ri in range(1, rings + 1):
        frac = ri / rings
        # Concentric spacing slightly denser near outer tuck & betting line
        rad = felt_r * (frac ** 0.92)
        verts = []
        for si in range(seg):
            ang = (si / seg) * math.tau
            tx = rad * math.cos(ang)
            tz = rad * math.sin(ang)
            # Subtle edge tuck drop on final outer millimeter under rail
            ty = felt_y - (0.0012 if ri == rings else 0.0)
            verts.append(bm.verts.new(r2b(tx, ty, tz)))
        ring_verts.append(verts)

    # Center fan
    for si in range(seg):
        si_next = (si + 1) % seg
        f = bm.faces.new((center, ring_verts[0][si_next], ring_verts[0][si]))
        f.smooth = True

    # Concentric quads
    for ri in range(rings - 1):
        r0 = ring_verts[ri]
        r1 = ring_verts[ri + 1]
        for si in range(seg):
            si_next = (si + 1) % seg
            f = bm.faces.new((r0[si], r0[si_next], r1[si_next], r1[si]))
            f.smooth = True

    # Planar UV matching textures.generate_felt_textures:
    # u = rx / (2*extent) + 0.5, v = 0.5 - rz / (2*extent)
    # Since Blender (bx, by, bz) = (rx, -rz, ry), rz = -by -> v = 0.5 + by / (2*extent)
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            u = co.x / (2.0 * extent) + 0.5
            v = 0.5 + co.y / (2.0 * extent)
            loop[uv_layer].uv = (u, v)

    mesh = bpy.data.meshes.new("table.felt")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.felt", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def build_rail(layout: dict, scfg: dict, mat: bpy.types.Material) -> bpy.types.Object:
    tcfg = layout["table"]
    seg = int(scfg["radialSegments"])
    p_steps = int(scfg["railProfileSteps"])
    r_out = float(tcfg["radiusM"])
    y_top = float(tcfg["railTopYM"])

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # Build grid with seam at si = 0 / si = seg so UVs wrap cleanly [0..1]
    grid: list[list[bmesh.types.BMVert]] = []
    for si in range(seg):
        u = si / seg
        ang = u * math.tau
        ca, sa = math.cos(ang), math.sin(ang)
        col = []
        for pi in range(p_steps + 1):
            v = pi / p_steps
            rad, y = rail_profile_point(v, tcfg)
            # Subtle hand-made stop-motion irregularity (never exceeds railTopYM or radiusM)
            wave = (
                math.sin(ang * 5.0 + 0.7) * 0.00035
                + math.cos(ang * 11.0 - 0.4) * 0.00022
            ) * math.sin(v * math.pi)
            # Subtle radial panel-seam indent every 30 deg (12 panels)
            panel_phase = (u * 12.0) % 1.0
            dist_seam = min(panel_phase, 1.0 - panel_phase)
            seam_dip = -0.00065 * math.exp(-((dist_seam / 0.018) ** 2)) * math.sin(v * math.pi)

            rad_f = min(r_out, rad + wave + seam_dip * 0.6)
            y_f = min(y_top, y + wave * 0.6 + seam_dip)
            col.append(bm.verts.new(r2b(rad_f * ca, y_f, rad_f * sa)))
        grid.append(col)

    for si in range(seg):
        si_next = (si + 1) % seg
        u0 = si / seg
        u1 = (si + 1) / seg
        for pi in range(p_steps):
            v0 = pi / p_steps
            v1 = (pi + 1) / p_steps
            v_a = grid[si][pi]
            v_b = grid[si_next][pi]
            v_c = grid[si_next][pi + 1]
            v_d = grid[si][pi + 1]
            f = bm.faces.new((v_a, v_d, v_c, v_b))
            f.smooth = True
            f.loops[0][uv_layer].uv = (u0, v0)
            f.loops[1][uv_layer].uv = (u0, v1)
            f.loops[2][uv_layer].uv = (u1, v1)
            f.loops[3][uv_layer].uv = (u1, v0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("table.rail")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.rail", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def build_tape_patches(layout: dict, scfg: dict, mat: bpy.types.Material) -> bpy.types.Object:
    """Build crinkled duct-tape repair strips wrapped smoothly over the padded leather rail."""
    tcfg = layout["table"]
    y_top = float(tcfg["railTopYM"])
    r_out = float(tcfg["radiusM"])
    u_steps = 8 if scfg["radialSegments"] >= 100 else 5
    v_steps = 16 if scfg["railProfileSteps"] >= 20 else 9

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for patch in layout["tapePatches"]:
        center_rad = math.radians(float(patch["centerDeg"]))
        width_rad = math.radians(float(patch["widthDeg"]))
        tilt_rad = math.radians(float(patch["tiltDeg"]))
        v_min = float(patch["vMin"])
        v_max = float(patch["vMax"])
        lift = float(patch["liftM"])
        is_silver = patch["style"] == "silver"
        uv_v0 = 0.52 if is_silver else 0.02
        uv_v1 = 0.98 if is_silver else 0.48

        grid: list[list[bmesh.types.BMVert]] = []
        for ui in range(u_steps + 1):
            uf = ui / u_steps
            row = []
            for vi in range(v_steps + 1):
                vf = vi / v_steps
                pv = v_min + (v_max - v_min) * vf
                # Slight diagonal slant as strip wraps over the bolster
                ang = center_rad + (uf - 0.5) * width_rad + (vf - 0.5) * tilt_rad * 0.22
                rad, y = rail_profile_point(pv, tcfg)
                # Compute outward normal of rail profile by finite difference
                rad2, y2 = rail_profile_point(min(1.0, pv + 0.015), tcfg)
                dr, dy = rad2 - rad, y2 - y
                # Outward profile normal in (r, y) is (-dy, dr)
                nlen = max(math.hypot(dr, dy), 1e-6)
                nr, ny = -dy / nlen, dr / nlen
                # Subtle tape crinkle along strip
                crinkle = 0.00022 * math.sin(vf * math.pi * 7.0 + uf * 3.0) * math.sin(uf * math.pi)
                r_f = min(r_out + 0.0018, rad + nr * (lift * 0.65 + crinkle))
                y_f = min(y_top + 0.0008, y + ny * (lift * 0.65 + crinkle))
                row.append(bm.verts.new(r2b(r_f * math.cos(ang), y_f, r_f * math.sin(ang))))
            grid.append(row)

        for ui in range(u_steps):
            for vi in range(v_steps):
                va = grid[ui][vi]
                vb = grid[ui + 1][vi]
                vc = grid[ui + 1][vi + 1]
                vd = grid[ui][vi + 1]
                f = bm.faces.new((va, vd, vc, vb))
                f.smooth = True
                u0, u1 = ui / u_steps, (ui + 1) / u_steps
                vv0 = uv_v0 + (uv_v1 - uv_v0) * (vi / v_steps)
                vv1 = uv_v0 + (uv_v1 - uv_v0) * ((vi + 1) / v_steps)
                f.loops[0][uv_layer].uv = (u0, vv0)
                f.loops[1][uv_layer].uv = (u0, vv1)
                f.loops[2][uv_layer].uv = (u1, vv1)
                f.loops[3][uv_layer].uv = (u1, vv0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("table.rail.tape")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.rail.tape", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def build_betting_line(layout: dict, scfg: dict, mat: bpy.types.Material) -> bpy.types.Object:
    """Build raised 3D stitched thread betting-line arcs (rounded cord arches dipping into felt)."""
    tcfg = layout["table"]
    lcfg = layout["line"]
    felt_y = float(tcfg["feltYM"])
    line_r = float(lcfg["radiusM"])
    half_ang = math.radians(float(lcfg["halfAngleDeg"]))
    # Crisp stitched thread segments (24 per seat, 4.4 mm braided cord arches dipping into felt, kit/02 line 37)
    stitches = 24
    cord_r = 0.0022
    h_arch = 0.0024

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    seat_angles = [0.0, math.pi * 0.5, math.pi, math.pi * 1.5]
    sub_u = 6 if scfg["radialSegments"] >= 100 else 3
    # 5-point semicircular cross-section across cord width
    prof_ang = [0.0, math.pi * 0.25, math.pi * 0.5, math.pi * 0.75, math.pi]

    for center_ang in seat_angles:
        step = (2.0 * half_ang) / stitches
        dash_len = step * 0.52
        for k in range(stitches):
            a_mid = center_ang - half_ang + step * (k + 0.5)
            a0 = a_mid - dash_len * 0.5
            a1 = a_mid + dash_len * 0.5

            rings = []
            for ui in range(sub_u + 1):
                uf = ui / sub_u
                ang = a0 + (a1 - a0) * uf
                # Thread emerges from felt, arches smoothly, dips back into felt
                arch = math.sin(uf * math.pi) ** 0.65
                ca, sa = math.cos(ang), math.sin(ang)
                ring_v = []
                for pa in prof_ang:
                    dr = -math.cos(pa) * cord_r
                    dy = math.sin(pa) * h_arch * arch
                    r_p = line_r + dr
                    ring_v.append(bm.verts.new(r2b(r_p * ca, felt_y - 0.0001 + dy, r_p * sa)))
                rings.append((ring_v, uf))

            for ui in range(sub_u):
                rv0, u0 = rings[ui]
                rv1, u1 = rings[ui + 1]
                for pi in range(len(prof_ang) - 1):
                    v0 = pi / (len(prof_ang) - 1)
                    v1 = (pi + 1) / (len(prof_ang) - 1)
                    f = bm.faces.new((rv0[pi], rv1[pi], rv1[pi + 1], rv0[pi + 1]))
                    f.smooth = True
                    f.loops[0][uv_layer].uv = (u0, v0)
                    f.loops[1][uv_layer].uv = (u1, v0)
                    f.loops[2][uv_layer].uv = (u1, v1)
                    f.loops[3][uv_layer].uv = (u0, v1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("table.the-line")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.the-line", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def _add_lathe_part(
    bm: bmesh.types.BMesh,
    uv_layer,
    profile: list[tuple[float, float]],
    segments: int,
    u_scale: float = 4.0,
    v_scale: float = 2.0,
) -> None:
    """Add a lathe surface around room Y axis from a list of (radius_m, y_m) points."""
    # Cumulative arc length for distortion-free V
    arc = [0.0]
    for i in range(1, len(profile)):
        dr = profile[i][0] - profile[i - 1][0]
        dy = profile[i][1] - profile[i - 1][1]
        arc.append(arc[-1] + math.hypot(dr, dy))

    grid: list[list[bmesh.types.BMVert]] = []
    for si in range(segments):
        ang = (si / segments) * math.tau
        ca, sa = math.cos(ang), math.sin(ang)
        col = []
        for rad, y in profile:
            col.append(bm.verts.new(r2b(rad * ca, y, rad * sa)))
        grid.append(col)

    for si in range(segments):
        si_next = (si + 1) % segments
        u0 = (si / segments) * u_scale
        u1 = ((si + 1) / segments) * u_scale
        for pi in range(len(profile) - 1):
            v0 = arc[pi] * v_scale
            v1 = arc[pi + 1] * v_scale
            f = bm.faces.new((grid[si][pi], grid[si][pi + 1], grid[si_next][pi + 1], grid[si_next][pi]))
            f.smooth = True
            f.loops[0][uv_layer].uv = (u0, v0)
            f.loops[1][uv_layer].uv = (u0, v1)
            f.loops[2][uv_layer].uv = (u1, v1)
            f.loops[3][uv_layer].uv = (u1, v0)


def _add_splayed_foot(
    bm: bmesh.types.BMesh,
    uv_layer,
    angle_rad: float,
    foot_r: float,
    steps: int,
) -> None:
    """Add one curved vintage hardwood pedestal foot extending radially from hub to floor (y=0)."""
    ca, sa = math.cos(angle_rad), math.sin(angle_rad)
    # Tangent perpendicular to radial direction
    tx, tz = -sa, ca

    # Profile along foot length from r = 0.085 (hub) to r = foot_r (tip resting at y = 0.0)
    rings = []
    for i in range(steps + 1):
        t = i / steps
        r = 0.085 + (foot_r - 0.085) * t
        # Graceful S-curve top and underside clearance arch
        y_top = 0.175 * ((1.0 - t) ** 1.35) + 0.042 * (1.0 - t * 0.45)
        y_bot = max(0.0, 0.032 * math.sin(t * math.pi) * (1.0 - t * 0.5))
        if t > 0.86:
            y_bot = 0.0  # flat floor contact pad
        half_w = 0.048 * (1.0 - 0.34 * t)

        # 6-point chamfered rectangular cross-section for beveled hardwood feel
        cham = min(0.008, half_w * 0.25, (y_top - y_bot) * 0.25)
        sec = [
            (-half_w + cham, y_bot),
            (half_w - cham, y_bot),
            (half_w, y_bot + cham),
            (half_w, y_top - cham),
            (half_w - cham, y_top),
            (-half_w + cham, y_top),
            (-half_w, y_top - cham),
            (-half_w, y_bot + cham),
        ]
        ring = []
        for sx, sy in sec:
            px = r * ca + sx * tx
            pz = r * sa + sx * tz
            ring.append(bm.verts.new(r2b(px, sy, pz)))
        rings.append((ring, t))

    n_sec = len(rings[0][0])
    for i in range(steps):
        r0, t0 = rings[i]
        r1, t1 = rings[i + 1]
        for j in range(n_sec):
            jn = (j + 1) % n_sec
            f = bm.faces.new((r0[j], r1[j], r1[jn], r0[jn]))
            f.smooth = False
            f.loops[0][uv_layer].uv = (t0 * 1.5, j / n_sec)
            f.loops[1][uv_layer].uv = (t1 * 1.5, j / n_sec)
            f.loops[2][uv_layer].uv = (t1 * 1.5, (j + 1) / n_sec)
            f.loops[3][uv_layer].uv = (t0 * 1.5, (j + 1) / n_sec)

    # End cap at foot tip
    tip_ring = rings[-1][0]
    f_cap = bm.faces.new(tip_ring)
    f_cap.smooth = False
    for idx, loop in enumerate(f_cap.loops):
        loop[uv_layer].uv = (0.5 + 0.3 * math.cos(idx), 0.5 + 0.3 * math.sin(idx))


def build_wood_structure(layout: dict, scfg: dict, mat: bpy.types.Material) -> bpy.types.Object:
    """Build wooden rim trim, apron skirt, solid underside deck, turned pedestal & 4 splayed feet."""
    tcfg = layout["table"]
    seg = int(scfg["radialSegments"])
    ped_seg = int(scfg["pedestalSegments"])

    rim_top = float(tcfg["rimTopYM"])
    rim_r = float(tcfg["rimOuterRadiusM"])
    rim_bot = float(tcfg["rimBottomYM"])
    apron_r = float(tcfg["apronRadiusM"])
    apron_bot = float(tcfg["apronBottomYM"])
    ped_top = float(tcfg["pedestalTopYM"])
    foot_r = float(tcfg["pedestalFootRadiusM"])

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Stepped wooden rim molding + apron skirt + underside deck
    rim_profile = [
        (0.510, float(tcfg["feltYM"]) - 0.008),  # inner under-felt backing
        (0.562, rim_top),                         # under rail seat
        (rim_r, rim_top - 0.003),                 # outer top rim lip
        (rim_r + 0.003, rim_top - 0.013),         # upper molding bead
        (rim_r - 0.004, rim_top - 0.025),         # recessed cove
        (rim_r - 0.002, rim_bot + 0.010),         # lower molding bead
        (apron_r + 0.012, rim_bot),               # step in to apron
        (apron_r, rim_bot - 0.006),               # apron outer wall top
        (apron_r, apron_bot + 0.005),             # apron outer wall bottom
        (apron_r - 0.006, apron_bot),             # apron bottom bevel
        (0.165, apron_bot),                       # solid underside deck to pedestal collar
        (0.155, ped_top - 0.004),                 # pedestal mounting collar
    ]
    _add_lathe_part(bm, uv_layer, rim_profile, seg, u_scale=6.0, v_scale=2.5)

    # 2. Turned vintage bar-table central pedestal column (y = 0.055 .. ped_top)
    ped_profile = [
        (0.158, ped_top),
        (0.158, ped_top - 0.028),
        (0.132, ped_top - 0.048),
        (0.104, ped_top - 0.075),
        (0.118, 0.495),
        (0.095, 0.455),
        (0.138, 0.360),   # turned central belly
        (0.144, 0.315),
        (0.132, 0.270),
        (0.102, 0.220),
        (0.122, 0.190),   # collar above feet hub
        (0.116, 0.165),
        (0.116, 0.055),
        (0.001, 0.055),   # close underside of hub
    ]
    _add_lathe_part(bm, uv_layer, ped_profile, ped_seg, u_scale=3.0, v_scale=2.5)

    # 3. Four curved splayed wooden feet at 45, 135, 225, 315 deg (between seats so knees clear!)
    foot_steps = 10 if ped_seg >= 40 else 6
    for deg in (45.0, 135.0, 225.0, 315.0):
        _add_splayed_foot(bm, uv_layer, math.radians(deg), foot_r, foot_steps)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("table.table")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.table", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def _add_wood_box(
    bm: bmesh.types.BMesh,
    uv_layer,
    center: tuple[float, float, float],
    size: tuple[float, float, float],
    uv_box: tuple[float, float, float, float] = (0.0, 0.0, 1.0, 1.0),
    yaw_rad: float = 0.0,
) -> None:
    """Add an axis-aligned or Y-rotated box in Three.js Y-up coords with clean UVs."""
    cx, cy, cz = center
    sx, sy, sz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
    u0, v0, u1, v1 = uv_box
    cyaw, syaw = math.cos(yaw_rad), math.sin(yaw_rad)

    def xform(lx: float, ly: float, lz: float) -> tuple[float, float, float]:
        wx = cx + lx * cyaw + lz * syaw
        wy = cy + ly
        wz = cz - lx * syaw + lz * cyaw
        return r2b(wx, wy, wz)

    # 8 shared corners in local Three.js Y-up so every wood box is a watertight manifold
    # (prevents recalc_face_normals from flipping disconnected quads upside-down, M153 4i).
    c = [
        bm.verts.new(xform(-sx, -sy, -sz)),  # 0
        bm.verts.new(xform( sx, -sy, -sz)),  # 1
        bm.verts.new(xform( sx, -sy,  sz)),  # 2
        bm.verts.new(xform(-sx, -sy,  sz)),  # 3
        bm.verts.new(xform(-sx,  sy, -sz)),  # 4
        bm.verts.new(xform( sx,  sy, -sz)),  # 5
        bm.verts.new(xform( sx,  sy,  sz)),  # 6
        bm.verts.new(xform(-sx,  sy,  sz)),  # 7
    ]
    faces = [
        ((4, 7, 6, 5), ((u0, v1), (u0, v0), (u1, v0), (u1, v1))),  # +Y top
        ((0, 1, 2, 3), ((u0, v0), (u1, v0), (u1, v1), (u0, v1))),  # -Y bottom
        ((3, 2, 6, 7), ((u0, v0), (u1, v0), (u1, v1), (u0, v1))),  # +Z front
        ((1, 0, 4, 5), ((u0, v0), (u1, v0), (u1, v1), (u0, v1))),  # -Z back
        ((2, 1, 5, 6), ((u0, v0), (u1, v0), (u1, v1), (u0, v1))),  # +X right
        ((0, 3, 7, 4), ((u0, v0), (u1, v0), (u1, v1), (u0, v1))),  # -X left
    ]
    for idxs, uvs in faces:
        f = bm.faces.new([c[i] for i in idxs])
        f.smooth = False
        for loop, uv in zip(f.loops, uvs):
            loop[uv_layer].uv = uv


def build_side_table(mat: bpy.types.Material) -> bpy.types.Object:
    """Build worn wooden bar side table at exact SIDE_TABLE bounds (x: 0.469..0.925, z: 0.580..1.033, top: 0.740)."""
    x0, x1 = 0.469, 0.925
    z0, z1 = 0.580, 1.033
    top_y = 0.740
    cx, cz = (x0 + x1) * 0.5, (z0 + z1) * 0.5
    w, d = x1 - x0, z1 - z0

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Plank tabletop (4 rustic planks with 2 mm bevel gap, top at exact y = 0.740)
    top_t = 0.030
    n_planks = 4
    plank_d = (d - 0.006) / n_planks
    for pi in range(n_planks):
        pz = z0 + 0.003 + plank_d * (pi + 0.5)
        v0 = pi / n_planks
        v1 = (pi + 1) / n_planks
        _add_wood_box(bm, uv_layer, (cx, top_y - top_t * 0.5, pz), (w, top_t, plank_d - 0.002), (0.0, v0, 1.0, v1))

    # 2. Under-top apron frame (inset 22 mm from edges)
    apron_h = 0.068
    apron_y = top_y - top_t - apron_h * 0.5
    apron_t = 0.022
    inset = 0.026
    _add_wood_box(bm, uv_layer, (cx, apron_y, z0 + inset), (w - inset * 2, apron_h, apron_t), (0.0, 0.0, 0.8, 0.25))
    _add_wood_box(bm, uv_layer, (cx, apron_y, z1 - inset), (w - inset * 2, apron_h, apron_t), (0.0, 0.25, 0.8, 0.50))
    _add_wood_box(bm, uv_layer, (x0 + inset, apron_y, cz), (apron_t, apron_h, d - inset * 2), (0.0, 0.50, 0.8, 0.75))
    _add_wood_box(bm, uv_layer, (x1 - inset, apron_y, cz), (apron_t, apron_h, d - inset * 2), (0.0, 0.75, 0.8, 1.00))

    # 3. Four sturdy square bar-table legs (y = 0.0 .. top_y - top_t)
    leg_h = top_y - top_t
    leg_w = 0.044
    leg_in = 0.042
    for lx in (x0 + leg_in, x1 - leg_in):
        for lz in (z0 + leg_in, z1 - leg_in):
            _add_wood_box(bm, uv_layer, (lx, leg_h * 0.5, lz), (leg_w, leg_h, leg_w), (0.1, 0.0, 0.3, 0.9))

    # 4. Lower stretcher rails (y = 0.16)
    str_y = 0.160
    str_s = 0.026
    _add_wood_box(bm, uv_layer, (cx, str_y, z0 + leg_in), (w - leg_in * 2, str_s, str_s), (0.0, 0.1, 0.8, 0.25))
    _add_wood_box(bm, uv_layer, (cx, str_y, z1 - leg_in), (w - leg_in * 2, str_s, str_s), (0.0, 0.3, 0.8, 0.45))
    _add_wood_box(bm, uv_layer, (x0 + leg_in, str_y, cz), (str_s, str_s, d - leg_in * 2), (0.0, 0.5, 0.8, 0.65))
    _add_wood_box(bm, uv_layer, (x1 - leg_in, str_y, cz), (str_s, str_s, d - leg_in * 2), (0.0, 0.7, 0.8, 0.85))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("table.side-table")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.side-table", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def build_side_crate(mat: bpy.types.Material) -> bpy.types.Object:
    """Build rustic slatted wooden shipping crate at exact CRATE bounds (x: -0.966..-0.432, z: 0.617..1.014, top: 0.450)."""
    x0, x1 = -0.966, -0.432
    z0, z1 = 0.617, 1.014
    top_y = 0.450
    cx, cz = (x0 + x1) * 0.5, (z0 + z1) * 0.5
    w, d = x1 - x0, z1 - z0

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Top planks (4 wide boards across Z, top at exact y = 0.450 matching CRATE.top = SEAT_HEIGHT_M, 100% UP normals)
    plank_t = 0.022
    n_top = 4
    pd = (d - 0.012) / n_top
    for pi in range(n_top):
        pz = z0 + 0.006 + pd * (pi + 0.5)
        u_shift = (pi * 0.17) % 0.45
        _add_wood_box(
            bm, uv_layer,
            (cx, top_y - plank_t * 0.5, pz),
            (w - 0.004, plank_t, pd - 0.005),
            (u_shift, pi / n_top, u_shift + 0.55, (pi + 1) / n_top),
        )

    # 1b. Two low weathered end-cleat rails on outer -X/+X top edges (clear of beer_case & opener, matching V3 crate)
    cleat_w = 0.030
    cleat_h = 0.012
    _add_wood_box(bm, uv_layer, (x0 + cleat_w * 0.5, top_y + cleat_h * 0.5, cz), (cleat_w, cleat_h, d - 0.006), (0.05, 0.05, 0.85, 0.25))
    _add_wood_box(bm, uv_layer, (x1 - cleat_w * 0.5, top_y + cleat_h * 0.5, cz), (cleat_w, cleat_h, d - 0.006), (0.15, 0.72, 0.95, 0.92))

    # 2. Inner recessed core box so gaps between slats show deep dark wood shadow, never void
    core_in = 0.034
    _add_wood_box(bm, uv_layer, (cx, (top_y - plank_t) * 0.5, cz), (w - core_in * 2, top_y - plank_t - 0.01, d - core_in * 2), (0.0, 0.0, 0.4, 0.4))

    # 3. Four proud exterior corner vertical framing posts (flush with outer bounds x0..x1, z0..z1, matching V3 crate)
    post_w = 0.048
    post_h = top_y - plank_t
    for px in (x0 + post_w * 0.5, x1 - post_w * 0.5):
        for pz in (z0 + post_w * 0.5, z1 - post_w * 0.5):
            _add_wood_box(bm, uv_layer, (px, post_h * 0.5, pz), (post_w, post_h, post_w), (0.0, 0.0, 0.22, 0.92))

    # 4. Proud top & bottom horizontal perimeter framing rails on all 4 sides (matching V3 crate rim)
    rail_t = 0.018
    top_rail_h = 0.056
    bot_rail_h = 0.036
    top_rail_y = top_y - plank_t - top_rail_h * 0.5
    bot_rail_y = bot_rail_h * 0.5
    for ry, rh, v0 in ((top_rail_y, top_rail_h, 0.05), (bot_rail_y, bot_rail_h, 0.65)):
        # Front (+Z) & Back (-Z) full-width proud rails
        _add_wood_box(bm, uv_layer, (cx, ry, z1 - rail_t * 0.5), (w, rh, rail_t), (0.0, v0, 1.0, v0 + 0.18))
        _add_wood_box(bm, uv_layer, (cx, ry, z0 + rail_t * 0.5), (w, rh, rail_t), (0.0, v0, 1.0, v0 + 0.18))
        # Left (-X) & Right (+X) proud rails between front/back
        _add_wood_box(bm, uv_layer, (x0 + rail_t * 0.5, ry, cz), (rail_t, rh, d - rail_t * 2), (0.0, v0, 0.85, v0 + 0.18))
        _add_wood_box(bm, uv_layer, (x1 - rail_t * 0.5, ry, cz), (rail_t, rh, d - rail_t * 2), (0.0, v0, 0.85, v0 + 0.18))

    # 5. Recessed horizontal exterior slats (3 rows between top & bottom rails, inset 10mm behind corner posts/rails)
    slat_t = 0.016
    slat_inset = 0.010
    slat_h = 0.098
    ys = [0.092, 0.200, 0.308]
    span_x = w - post_w * 2 + 0.008
    span_z = d - post_w * 2 + 0.008
    for si, sy in enumerate(ys):
        v0 = (0.12 + si * 0.26) % 0.78
        # Front (+Z) & Back (-Z) recessed slats
        _add_wood_box(bm, uv_layer, (cx, sy, z1 - slat_inset - slat_t * 0.5), (span_x, slat_h, slat_t), (0.05, v0, 0.95, v0 + 0.20))
        _add_wood_box(bm, uv_layer, (cx, sy, z0 + slat_inset + slat_t * 0.5), (span_x, slat_h, slat_t), (0.05, v0, 0.95, v0 + 0.20))
        # Left (-X) & Right (+X) recessed slats
        _add_wood_box(bm, uv_layer, (x0 + slat_inset + slat_t * 0.5, sy, cz), (slat_t, slat_h, span_z), (0.05, v0, 0.85, v0 + 0.20))
        _add_wood_box(bm, uv_layer, (x1 - slat_inset - slat_t * 0.5, sy, cz), (slat_t, slat_h, span_z), (0.05, v0, 0.85, v0 + 0.20))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("table.side-crate")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.side-crate", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def build_chairs(mat: bpy.types.Material) -> bpy.types.Object:
    """Build 4 vintage wooden tavern poker chairs at SEATS (merged 1 draw call: table.chairs)."""
    # Exact seat centers and facing vectors from src/scenes/table/layout.ts
    seat_specs = [
        ((0.0, 0.898), (0.0, -1.0)),   # You
        ((0.0, -0.859), (0.0, 1.0)),   # Sal
        ((-0.859, 0.0), (1.0, 0.0)),   # Vince
        ((0.857, 0.0), (-1.0, 0.0)),   # Donnie
    ]
    seat_y = 0.460
    seat_w = 0.43
    seat_d = 0.42
    seat_t = 0.032

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for (sx, sz), (fx, fz) in seat_specs:
        # Local +Z points toward backrest (away from table = -facing)
        yaw = math.atan2(-fx, -fz)
        cyaw, syaw = math.cos(yaw), math.sin(yaw)

        def add_part(lx: float, ly: float, lz: float, pw: float, ph: float, pd: float, uv=(0.0, 0.0, 0.6, 0.6)) -> None:
            wx = sx + lx * cyaw + lz * syaw
            wz = sz - lx * syaw + lz * cyaw
            _add_wood_box(bm, uv_layer, (wx, ly, wz), (pw, ph, pd), uv, yaw_rad=yaw)

        # Seat pan (top at seat_y = 0.460)
        add_part(0.0, seat_y - seat_t * 0.5, 0.0, seat_w, seat_t, seat_d, (0.0, 0.0, 1.0, 1.0))

        # 4 legs (y = 0 .. seat_y - seat_t)
        leg_h = seat_y - seat_t
        leg_s = 0.036
        for lx in (-0.175, 0.175):
            for lz in (-0.170, 0.170):
                add_part(lx, leg_h * 0.5, lz, leg_s, leg_h, leg_s, (0.0, 0.0, 0.25, 0.85))

        # H-stretchers between legs
        add_part(-0.175, 0.145, 0.0, 0.022, 0.024, 0.34, (0.0, 0.2, 0.6, 0.35))
        add_part( 0.175, 0.145, 0.0, 0.022, 0.024, 0.34, (0.0, 0.4, 0.6, 0.55))
        add_part(0.0, 0.145, 0.0, 0.35, 0.024, 0.022, (0.0, 0.6, 0.6, 0.75))

        # Rear backrest stiles (rising from seat to y = 0.885 at rear edge lz = +0.185)
        stile_h = 0.435
        for lx in (-0.175, 0.175):
            add_part(lx, seat_y + stile_h * 0.5 - 0.01, 0.185, 0.036, stile_h, 0.032, (0.0, 0.0, 0.25, 0.9))

        # Top crest rail & middle horizontal slat
        add_part(0.0, 0.865, 0.185, 0.39, 0.062, 0.026, (0.0, 0.1, 0.9, 0.35))
        add_part(0.0, 0.675, 0.185, 0.35, 0.044, 0.022, (0.0, 0.4, 0.9, 0.60))
        # Vertical center splat
        add_part(0.0, 0.710, 0.185, 0.085, 0.32, 0.018, (0.2, 0.0, 0.5, 0.8))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("table.chairs")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("table.chairs", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def measure_scene(out_path: Path) -> dict:
    """Measure exact triangle counts, vertex counts, draw calls, bounding box in Three.js Y-up, and size."""
    total_tris = 0
    total_verts = 0
    parts = []
    min_pt = [1e9, 1e9, 1e9]
    max_pt = [-1e9, -1e9, -1e9]

    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        mesh = obj.data
        mesh.calc_loop_triangles()
        tris = len(mesh.loop_triangles)
        verts = len(mesh.vertices)
        mats = max(1, len(mesh.materials))
        total_tris += tris
        total_verts += verts

        p_min = [1e9, 1e9, 1e9]
        p_max = [-1e9, -1e9, -1e9]
        for v in mesh.vertices:
            # Blender (bx, by, bz) -> Three.js Y-up (bx, bz, -by)
            tx, ty, tz = v.co.x, v.co.z, -v.co.y
            for i, val in enumerate((tx, ty, tz)):
                p_min[i] = min(p_min[i], val)
                p_max[i] = max(p_max[i], val)
                min_pt[i] = min(min_pt[i], val)
                max_pt[i] = max(max_pt[i], val)

        parts.append({
            "name": obj.name,
            "triangles": tris,
            "vertices": verts,
            "drawCalls": mats,
            "boundsYUp": {
                "min": [round(x, 5) for x in p_min],
                "max": [round(x, 5) for x in p_max],
            },
        })

    size_bytes = out_path.stat().st_size if out_path.exists() else 0
    return {
        "file": str(out_path),
        "sizeBytes": size_bytes,
        "sizeMb": round(size_bytes / (1024 * 1024), 3),
        "totalTriangles": total_tris,
        "totalVertices": total_verts,
        "totalDrawCalls": sum(p["drawCalls"] for p in parts),
        "boundsYUp": {
            "min": [round(x, 5) for x in min_pt],
            "max": [round(x, 5) for x in max_pt],
            "diameterXM": round(max_pt[0] - min_pt[0], 5),
            "heightYM": round(max_pt[1] - min_pt[1], 5),
            "diameterZM": round(max_pt[2] - min_pt[2], 5),
        },
        "parts": parts,
    }


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    p = argparse.ArgumentParser(description="Build VR Poker table structure & felt GLB.")
    p.add_argument("--set", choices=("film", "rough"), required=True)
    p.add_argument("--out", required=True, help="Output .glb path")
    p.add_argument("--layout", default=str(SCRIPT_DIR / "table.layout.json"))
    p.add_argument("--stats", default="", help="Optional path to write JSON stats")
    return p.parse_args(argv)


def main() -> None:
    args = parse_args()
    layout = json.loads(Path(args.layout).read_text(encoding="utf-8"))
    scfg = layout["sets"][args.set]
    t_res = scfg["tex"]

    clear_scene()

    with tempfile.TemporaryDirectory(prefix="vr_poker_table_tex_") as td:
        tmpdir = Path(td)

        # Generate deterministic PBR textures
        felt_tex = textures.generate_felt_textures(int(t_res["felt"]), layout)
        rail_tex = textures.generate_rail_textures(int(t_res["railW"]), int(t_res["railH"]), layout)
        tape_tex = textures.generate_tape_textures(int(t_res["tape"]), layout)
        wood_tex = textures.generate_wood_textures(int(t_res["wood"]), layout)
        sidetable_tex = textures.generate_sidetable_wood_textures(int(t_res["wood"]), layout)
        crate_tex = textures.generate_crate_wood_textures(int(t_res["wood"]), layout)
        line_tex = textures.generate_line_textures(int(t_res["line"]), layout)

        # Build Principled BSDF materials matching repo L3 PBR conventions
        m_felt = make_pbr_material("table.felt.mat", felt_tex, tmpdir, metallic=0.0, specular_ior=0.25, normal_strength=0.95)
        m_rail = make_pbr_material("table.rail.mat", rail_tex, tmpdir, metallic=0.0, specular_ior=0.45, normal_strength=1.0)
        m_tape = make_pbr_material("table.rail.tape.mat", tape_tex, tmpdir, metallic=0.14, specular_ior=0.55, normal_strength=0.9)
        m_wood = make_pbr_material("table.table.mat", wood_tex, tmpdir, metallic=0.0, specular_ior=0.40, normal_strength=0.85)
        m_sidetable = make_pbr_material("table.side-table.mat", sidetable_tex, tmpdir, metallic=0.0, specular_ior=0.38, normal_strength=0.9)
        m_crate = make_pbr_material("table.side-crate.mat", crate_tex, tmpdir, metallic=0.0, specular_ior=0.25, normal_strength=0.95)
        m_line = make_pbr_material("table.the-line.mat", line_tex, tmpdir, metallic=0.0, specular_ior=0.20, normal_strength=0.8)

        # Build geometry parts
        build_felt(layout, scfg, m_felt)
        build_rail(layout, scfg, m_rail)
        build_tape_patches(layout, scfg, m_tape)
        build_betting_line(layout, scfg, m_line)
        build_wood_structure(layout, scfg, m_wood)
        build_side_table(m_sidetable)
        build_side_crate(m_crate)
        build_chairs(m_wood)

        out_path = Path(args.out).resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)

        bpy.ops.export_scene.gltf(
            filepath=str(out_path),
            export_format="GLB",
            export_yup=True,
            export_materials="EXPORT",
            export_normals=True,
            export_tangents=True,
            export_texcoords=True,
            export_image_format="JPEG",
            export_image_quality=90,
        )

    stats = measure_scene(out_path)
    print("TABLE_STATS_JSON=" + json.dumps(stats))
    if args.stats:
        sp = Path(args.stats)
        sp.parent.mkdir(parents=True, exist_ok=True)
        sp.write_text(json.dumps(stats, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

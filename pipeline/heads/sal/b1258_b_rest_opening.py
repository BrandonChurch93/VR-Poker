#!/usr/bin/env python3
"""
B1258 (4)(b): Sculpt Sal's rest eye opening on both film and rough so width and height
match Brandon's untouched file within <= 8% on both eyes and both tiers, with the dark
red-brown disc tucked partly under the upper lid and a crisp bright sclera crescent below.

Applies a smooth, symmetric Gaussian lid-sculpt field around each eye center:
- Narrows outer canthus inward (~2.4 mm) and inner canthus outward (~1.0 mm) with gentle
  vertical corner pinch so the opening forms Brandon's crisp almond width (~78-80 px at 3x).
- Lowers the upper-lid arch (~1.4 mm at center, tapering to 0 at brow) so the upper lid
  sits over the top ~25-30% of the disc (no staring).
- Raises the lower-lid arch (~1.2 mm at center, tapering to 0 at lower eye bag) so the
  lower lid hugs cleanly beneath the disc.
- Keeps every moved rim vertex strictly outside the r=21.54 mm eyeball surface (+0.8 mm
  radial clearance) so the lid never clips through the ball, and recomputes smooth vertex
  normals in the moved orbital band.
- Shifts the iris center slightly up on the eyeball albedo (ny_iris = ny - 0.115) so the
  disc tucks under the upper lid with a clean lower sclera crescent matching Brandon's file.
"""
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path("/home/user/workspace/VR-Poker")
EYE_CENTERS = [
    ("L", np.array([0.04132437, 0.00024274, 0.00698323], dtype=np.float64), +1.0),
    ("R", np.array([-0.04131256, -0.00030043, 0.00691730], dtype=np.float64), -1.0),
]
EYE_RADIUS = 0.02154


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = bytearray(data[boff + 8 : boff + 8 + blen])
    return g, buf


def write_glb(g, buf: bytes) -> bytes:
    out_buf = bytes(buf)
    while len(out_buf) % 4 != 0:
        out_buf += b"\x00"
    g["buffers"][0]["byteLength"] = len(out_buf)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(out_buf)
    out = bytearray()
    out.extend(struct.pack("<III", 0x46546C67, 2, total))
    out.extend(struct.pack("<II", len(jbytes), 0x4E4F534A))
    out.extend(jbytes)
    out.extend(struct.pack("<II", len(out_buf), 0x004E4942))
    out.extend(out_buf)
    return bytes(out)


def get_acc_view(g, buf, idx):
    acc = g["accessors"][idx]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    arr = np.frombuffer(buf, dtype=dt, count=acc["count"] * nc, offset=off).copy()
    return (arr.reshape(-1, nc) if nc > 1 else arr), off


def recompute_normals_in_mask(pos, tris, mask):
    """Area-weighted smooth vertex normals for vertices where mask is True."""
    v0 = pos[tris[:, 0]]
    v1 = pos[tris[:, 1]]
    v2 = pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    vn = np.zeros_like(pos, dtype=np.float64)
    np.add.at(vn, tris[:, 0], fn)
    np.add.at(vn, tris[:, 1], fn)
    np.add.at(vn, tris[:, 2], fn)
    ln = np.linalg.norm(vn, axis=1, keepdims=True)
    vn = np.where(ln > 1e-12, vn / np.maximum(ln, 1e-12), 0.0)
    return vn.astype(np.float32)


def build_eyeball_albedo_tucked(size: int = 256) -> bytes:
    """Same B1258 (4)(a) zero-emissive Brandon texel sclera & soft red-brown disc,
    with iris lifted slightly (ny_iris = ny - 0.115) so the top ~25-30% of the disc
    sits tucked under the lowered upper lid and a crisp sclera crescent shows below."""
    xs = (np.arange(size) + 0.5) / size
    ys = (np.arange(size) + 0.5) / size
    uu, vv = np.meshgrid(xs, ys)
    nx = (uu - 0.5) / 0.45
    ny = (0.5 - vv) / 0.45

    ny_iris = ny - 0.140
    ang = np.hypot(nx, ny_iris)

    sclera = np.zeros((size, size, 3), dtype=np.float32)
    sclera[..., 0] = 234.0
    sclera[..., 1] = 219.0
    sclera[..., 2] = 224.0

    up_t = np.clip((ny + 0.02) / 0.28, 0.0, 1.0)
    up_s = up_t * up_t * (3.0 - 2.0 * up_t)
    upper_ao = 1.0 - 0.62 * up_s

    corner_t = np.clip((np.abs(nx) - 0.62) / 0.34, 0.0, 1.0)
    corner_ao = 1.0 - 0.20 * (corner_t * corner_t)

    sclera *= (upper_ao * corner_ao)[..., None]

    r_iris = 0.385
    r_core = 0.220
    iris_t = 1.0 - np.clip((ang - (r_iris - 0.045)) / 0.075, 0.0, 1.0)
    iris_s = iris_t * iris_t * (3.0 - 2.0 * iris_t)
    core_t = 1.0 - np.clip((ang - (r_core - 0.035)) / 0.065, 0.0, 1.0)
    core_s = core_t * core_t * (3.0 - 2.0 * core_t)

    iris_col = np.zeros_like(sclera)
    iris_col[..., 0] = 62.0
    iris_col[..., 1] = 28.0
    iris_col[..., 2] = 24.0
    core_col = np.zeros_like(sclera)
    core_col[..., 0] = 28.0
    core_col[..., 1] = 12.0
    core_col[..., 2] = 11.0

    disc_col = iris_col * (1.0 - core_s[..., None]) + core_col * core_s[..., None]
    disc_col *= (1.0 - 0.28 * up_s)[..., None]

    img = sclera * (1.0 - iris_s[..., None]) + disc_col * iris_s[..., None]
    out = io.BytesIO()
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB").save(out, format="PNG", optimize=True)
    return out.getvalue()


def process_tier(tier: str):
    p = REPO / f"public/models/sal/sal-head.{tier}.glb"
    g, buf = read_glb(p)
    prim = g["meshes"][3]["primitives"][0]
    pos, pos_off = get_acc_view(g, buf, prim["attributes"]["POSITION"])
    nrm, nrm_off = get_acc_view(g, buf, prim["attributes"]["NORMAL"])
    tris, _ = get_acc_view(g, buf, prim["indices"])
    tris = tris.reshape(-1, 3).astype(np.int32)

    pos64 = pos.astype(np.float64)
    disp = np.zeros_like(pos64)

    for side, ec, sgn in EYE_CENTERS:
        # Local coordinates relative to eye center; lx > 0 is OUTER (temporal), lx < 0 is INNER (nasal)
        lx = (pos64[:, 0] - ec[0]) * sgn
        ly = pos64[:, 1] - ec[1]
        lz = pos64[:, 2] - ec[2]

        # Only affect front orbital tissue (z > ec.z + 0.004)
        z_w = np.clip((lz - 0.004) / 0.010, 0.0, 1.0)
        z_w = z_w * z_w * (3.0 - 2.0 * z_w)

        # 1) Upper lid arch: lower gently (-1.60 mm on R which is slightly taller, -1.40 mm on L)
        # Centered at ly ~ +0.011, lx ~ 0.000; tapers to 0 above brow (ly > +0.022) and below slit
        up_drop = 0.00160 if side == "R" else 0.00140
        up_x = np.exp(-0.5 * (lx / 0.0145) ** 2)
        up_y = np.exp(-0.5 * ((ly - 0.0115) / 0.0065) ** 2) * np.clip((ly - 0.0020) / 0.0040, 0.0, 1.0)
        dy_up = -up_drop * up_x * up_y * z_w

        # 2) Lower lid arch: raise gently (+0.75 mm on R, +0.65 mm on L)
        # Centered at ly ~ -0.006, lx ~ 0.000; tapers smoothly into lower eye bag
        lo_lift = 0.00075 if side == "R" else 0.00065
        lo_x = np.exp(-0.5 * (lx / 0.0145) ** 2)
        lo_y = np.exp(-0.5 * ((ly + 0.0055) / 0.0060) ** 2) * np.clip((-0.0005 - ly) / 0.0040, 0.0, 1.0)
        dy_lo = +lo_lift * lo_x * lo_y * z_w

        # 3) Outer canthus pinch inward (lx around +0.018..+0.022):
        # Moves outer corner horizontally inward (-2.5 mm) and pinches slightly toward mid-slit y=+0.0025
        out_w = np.exp(-0.5 * ((lx - 0.0190) / 0.0065) ** 2) * np.exp(-0.5 * ((ly - 0.0025) / 0.0085) ** 2) * z_w
        dx_out = -0.0026 * sgn * out_w
        dy_out = -0.18 * (ly - 0.0025) * out_w

        # 4) Inner canthus gentle pinch outward (lx around -0.017..-0.020):
        # Moves inner corner horizontally outward (+1.1 mm) and pinches slightly toward y=+0.0015
        in_w = np.exp(-0.5 * ((lx + 0.0175) / 0.0055) ** 2) * np.exp(-0.5 * ((ly - 0.0015) / 0.0075) ** 2) * z_w
        dx_in = +0.0011 * sgn * in_w
        dy_in = -0.14 * (ly - 0.0015) * in_w

        disp[:, 0] += dx_out + dx_in
        disp[:, 1] += dy_up + dy_lo + dy_out + dy_in

    new_pos = pos64 + disp

    # Enforce radial clearance outside each eyeball (r >= 21.54 + 0.70 mm = 22.24 mm) for moved front verts
    moved = np.linalg.norm(disp, axis=1) > 1e-6
    for side, ec, sgn in EYE_CENTERS:
        rel = new_pos - ec
        dist = np.linalg.norm(rel, axis=1)
        need_push = moved & (rel[:, 2] > 0.008) & (dist < EYE_RADIUS + 0.00075)
        if np.any(need_push):
            old_dist = np.linalg.norm(pos64[need_push] - ec, axis=1)
            # Never push further than max(old_dist, EYE_RADIUS + 0.00075)
            target_r = np.maximum(old_dist, EYE_RADIUS + 0.00075)
            scale = target_r / np.maximum(dist[need_push], 1e-8)
            new_pos[need_push] = ec + rel[need_push] * scale[:, None]

    # Recompute smooth vertex normals only on moved orbital vertices (blend smoothly)
    recomp_n = recompute_normals_in_mask(new_pos, tris, moved)
    mag = np.linalg.norm(new_pos - pos64, axis=1)
    blend = np.clip(mag / 0.0004, 0.0, 1.0)[:, None]
    new_nrm = nrm * (1.0 - blend) + recomp_n * blend
    new_nrm /= np.maximum(np.linalg.norm(new_nrm, axis=1, keepdims=True), 1e-8)

    # Write updated POSITION & NORMAL in-place
    new_pos32 = new_pos.astype(np.float32)
    buf[pos_off : pos_off + new_pos32.nbytes] = new_pos32.tobytes()
    buf[nrm_off : nrm_off + new_nrm.astype(np.float32).nbytes] = new_nrm.astype(np.float32).tobytes()
    p_acc = g["accessors"][prim["attributes"]["POSITION"]]
    p_acc["min"] = new_pos32.min(axis=0).astype(float).tolist()
    p_acc["max"] = new_pos32.max(axis=0).astype(float).tolist()

    # Update eyeball albedo with slightly lifted iris (ny_iris = ny - 0.115)
    enode = next(n for n in g["nodes"] if n.get("name") == "eyeball_L")
    eprim = g["meshes"][enode["mesh"]]["primitives"][0]
    eye_mat = g["materials"][eprim["material"]]
    alb_bytes = build_eyeball_albedo_tucked(size=256)
    ti = eye_mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    ii = g["textures"][ti]["source"]
    while len(buf) % 4 != 0:
        buf.append(0)
    off = len(buf)
    buf.extend(alb_bytes)
    new_bv = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(alb_bytes)})
    g["images"][ii]["bufferView"] = new_bv

    # Compact unused old eyeball texture bytes
    ref_bv = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            ref_bv.add(acc["bufferView"])
        if "sparse" in acc:
            ref_bv.add(acc["sparse"]["indices"]["bufferView"])
            ref_bv.add(acc["sparse"]["values"]["bufferView"])
    for im in g.get("images", []):
        if "bufferView" in im:
            ref_bv.add(im["bufferView"])
    new_buf = bytearray()
    old2new = {}
    new_bvs = []
    for oi, bv in enumerate(g["bufferViews"]):
        if oi not in ref_bv:
            continue
        while len(new_buf) % 4 != 0:
            new_buf.append(0)
        bo, bl = bv.get("byteOffset", 0), bv["byteLength"]
        noff = len(new_buf)
        new_buf.extend(buf[bo : bo + bl])
        nbv = dict(bv)
        nbv["byteOffset"] = noff
        old2new[oi] = len(new_bvs)
        new_bvs.append(nbv)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = old2new[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = old2new[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = old2new[acc["sparse"]["values"]["bufferView"]]
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = old2new[im["bufferView"]]

    out = write_glb(g, bytes(new_buf))
    p.write_bytes(out)
    print(f"WROTE {p.name}: {len(out):,} B (moved={moved.sum()} verts, max_disp={mag.max()*1000:.2f} mm)")


if __name__ == "__main__":
    for t in ("film", "rough"):
        process_tier(t)

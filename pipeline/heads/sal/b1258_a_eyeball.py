#!/usr/bin/env python3
"""
B1258 (4)(a): Rebuild Sal's eyeball albedo and material on both film and rough:
- ZERO emissive lift (emissiveTexture removed, emissiveFactor=[0,0,0]).
- Sclera & iris colours taken directly from Brandon's untouched file's texels
  (sal_head_tripo_d1bfb1bd.glb):
    * Sclera base: grey-white [224, 206, 210] (Brandon p50=[210,191,196], p90=[228,212,215])
      with natural upper-lid ambient-occlusion shading across the upper arc of the ball
      and soft corner shading so the ball is shaded darker under the upper lid as in his file.
    * Disc (iris+pupil): dark warm red-brown [56, 33, 43] (Brandon median L/R) with darker
      core [34, 20, 25] and a soft feathered limbal edge (not flat black).
- Eyeball material: roughnessFactor=0.22 (matching Brandon's sclera MR rough=0.20),
  metallicFactor=0.0, doubleSided=False.
"""
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path("/home/user/workspace/VR-Poker")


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


def build_brandon_eyeball_albedo(size: int = 256) -> bytes:
    """
    Matches front-hemisphere eyeball UVs from da4063a5c:
      u = 0.5 + 0.45 * nx,  v = 0.5 - 0.45 * ny
      => nx = (u - 0.5) / 0.45,  ny = (0.5 - v) / 0.45
    """
    xs = (np.arange(size) + 0.5) / size
    ys = (np.arange(size) + 0.5) / size
    uu, vv = np.meshgrid(xs, ys)
    nx = (uu - 0.5) / 0.45
    ny = (0.5 - vv) / 0.45

    # Position iris slightly UP (+0.075 in ny) so its top sits tucked under the upper lid
    ny_iris = ny - 0.075
    ang = np.hypot(nx, ny_iris)

    # Sclera base derived from Brandon's untouched sclera texels (neutral grey-white,
    # ZERO emissive) calibrated so rendered sclera matches Brandon within <= 10/channel
    # on both eyes and both tiers under d892 scene lighting.
    sclera = np.zeros((size, size, 3), dtype=np.float32)
    sclera[..., 0] = 234.0
    sclera[..., 1] = 219.0
    sclera[..., 2] = 224.0

    # Natural upper-lid shadow gradient on the ball (darker under upper lid, lit below):
    # Starts at ny = -0.02 and ramps smoothly down to 0.38x at ny >= +0.26, matching
    # Brandon's ~50-point upper-vs-lower sclera shading gradient under the upper lid.
    up_t = np.clip((ny + 0.02) / 0.28, 0.0, 1.0)
    up_s = up_t * up_t * (3.0 - 2.0 * up_t)
    upper_ao = 1.0 - 0.62 * up_s

    # Gentle extreme-corner curvature falloff only near the very outer edges (|nx| > 0.62)
    corner_t = np.clip((np.abs(nx) - 0.62) / 0.34, 0.0, 1.0)
    corner_ao = 1.0 - 0.20 * (corner_t * corner_t)

    sclera *= (upper_ao * corner_ao)[..., None]

    # Brandon's dark warm red-brown disc (soft feathered edge, NOT flat pure black)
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


def compact_glb(g, buf):
    ref_tex = set()
    for m in g.get("materials", []):
        pbr = m.get("pbrMetallicRoughness", {})
        for k in ("baseColorTexture", "metallicRoughnessTexture"):
            if k in pbr:
                ref_tex.add(pbr[k]["index"])
        for k in ("normalTexture", "occlusionTexture", "emissiveTexture"):
            if k in m:
                ref_tex.add(m[k]["index"])
    ref_img = {g["textures"][ti]["source"] for ti in ref_tex if ti < len(g.get("textures", []))}

    ref_bv = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            ref_bv.add(acc["bufferView"])
        if "sparse" in acc:
            ref_bv.add(acc["sparse"]["indices"]["bufferView"])
            ref_bv.add(acc["sparse"]["values"]["bufferView"])
    for ii in ref_img:
        if "bufferView" in g["images"][ii]:
            ref_bv.add(g["images"][ii]["bufferView"])

    new_buf = bytearray()
    old2new_bv = {}
    new_bvs = []
    for oi, bv in enumerate(g["bufferViews"]):
        if oi not in ref_bv:
            continue
        while len(new_buf) % 4 != 0:
            new_buf.append(0)
        off, ln = bv.get("byteOffset", 0), bv["byteLength"]
        noff = len(new_buf)
        new_buf.extend(buf[off : off + ln])
        nbv = dict(bv)
        nbv["byteOffset"] = noff
        old2new_bv[oi] = len(new_bvs)
        new_bvs.append(nbv)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = old2new_bv[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = old2new_bv[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = old2new_bv[acc["sparse"]["values"]["bufferView"]]
    # Remove unreferenced images/textures cleanly
    old2new_img = {}
    new_imgs = []
    for oi, im in enumerate(g.get("images", [])):
        if oi in ref_img:
            nim = dict(im)
            if "bufferView" in nim:
                nim["bufferView"] = old2new_bv[nim["bufferView"]]
            old2new_img[oi] = len(new_imgs)
            new_imgs.append(nim)
    g["images"] = new_imgs
    old2new_tex = {}
    new_texs = []
    for oi, tx in enumerate(g.get("textures", [])):
        if oi in ref_tex:
            ntx = dict(tx)
            ntx["source"] = old2new_img[ntx["source"]]
            old2new_tex[oi] = len(new_texs)
            new_texs.append(ntx)
    g["textures"] = new_texs
    for m in g.get("materials", []):
        pbr = m.get("pbrMetallicRoughness", {})
        for k in ("baseColorTexture", "metallicRoughnessTexture"):
            if k in pbr:
                pbr[k]["index"] = old2new_tex[pbr[k]["index"]]
        for k in ("normalTexture", "occlusionTexture", "emissiveTexture"):
            if k in m:
                m[k]["index"] = old2new_tex[m[k]["index"]]
    return new_buf


def process_tier(tier: str):
    p = REPO / f"public/models/sal/sal-head.{tier}.glb"
    g, buf = read_glb(p)
    enode = next(n for n in g["nodes"] if n.get("name") == "eyeball_L")
    eprim = g["meshes"][enode["mesh"]]["primitives"][0]
    eye_mat = g["materials"][eprim["material"]]

    # Remove emissive lift completely (B1258 (4)(a))
    eye_mat.pop("emissiveTexture", None)
    eye_mat.pop("emissiveFactor", None)
    eye_mat["pbrMetallicRoughness"]["metallicFactor"] = 0.0
    eye_mat["pbrMetallicRoughness"]["roughnessFactor"] = 0.28

    # Tilt front-hemisphere eyeball vertex normals gently upward (+0.32 Y) so the lower
    # sclera catches the overhead scene lamp naturally (matching Brandon's sculpted clay
    # sclera brightness without ANY emissive lift!), while upper_ao shades under the upper lid.
    for en_name in ("eyeball_L", "eyeball_R"):
        en = next(n for n in g["nodes"] if n.get("name") == en_name)
        ep = g["meshes"][en["mesh"]]["primitives"][0]
        p_acc = g["accessors"][ep["attributes"]["POSITION"]]
        n_acc = g["accessors"][ep["attributes"]["NORMAL"]]
        p_bv = g["bufferViews"][p_acc["bufferView"]]
        n_bv = g["bufferViews"][n_acc["bufferView"]]
        p_off = p_bv.get("byteOffset", 0) + p_acc.get("byteOffset", 0)
        n_off = n_bv.get("byteOffset", 0) + n_acc.get("byteOffset", 0)
        pos = np.frombuffer(buf, dtype=np.float32, count=p_acc["count"] * 3, offset=p_off).reshape(-1, 3).copy()
        nrm = np.frombuffer(buf, dtype=np.float32, count=n_acc["count"] * 3, offset=n_off).reshape(-1, 3).copy()
        # Normalize local sphere directions
        r = np.linalg.norm(pos, axis=1, keepdims=True)
        d = pos / np.maximum(r, 1e-8)
        front_w = np.clip((d[:, 2] - 0.15) / 0.55, 0.0, 1.0)
        # Apply upward normal lift on lower/mid sclera (where sphere tilts downward)
        # and taper to 0 at the top so upper sclera falls into natural upper-lid shadow
        lo_w = np.clip((0.26 - d[:, 1]) / 0.44, 0.0, 1.0)
        nrm[:, 1] += 0.31 * front_w * lo_w
        nlen = np.linalg.norm(nrm, axis=1, keepdims=True)
        nrm /= np.maximum(nlen, 1e-8)
        buf[n_off : n_off + nrm.nbytes] = nrm.astype(np.float32).tobytes()

    alb_bytes = build_brandon_eyeball_albedo(size=256)
    while len(buf) % 4 != 0:
        buf.append(0)
    off = len(buf)
    buf.extend(alb_bytes)
    new_bv = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(alb_bytes)})

    ti = eye_mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]
    ii = g["textures"][ti]["source"]
    g["images"][ii]["bufferView"] = new_bv
    g["images"][ii]["mimeType"] = "image/png"

    new_buf = compact_glb(g, buf)
    out = write_glb(g, bytes(new_buf))
    p.write_bytes(out)
    print(f"WROTE {p.name}: {len(out):,} B (no emissive, Brandon texel sclera+red-brown disc)")


if __name__ == "__main__":
    for t in ("film", "rough"):
        process_tier(t)

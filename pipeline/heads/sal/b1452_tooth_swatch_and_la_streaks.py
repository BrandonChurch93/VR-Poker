#!/usr/bin/env python3
"""
B1451 (3)(a) + B1452 (4) + B1442 (6):
1. Paint pale tooth swatch (250, 245, 233) into the old tooth swatch's own texels
   on both sal-head.film.glb and sal-head.rough.glb (0 non-tooth vertices read them),
   with exact flat normal (128, 128, 255) and unchanged old-swatch roughness.
2. Fill the pale streak texels inside film head rows 13341, 13359, 13343, 13361,
   13358, 13342 (left sideburn edge left of L-A) to the local dark hair colour.

Zero geometry, morph, or node changes.
"""
import io
import json
import struct
import numpy as np
from PIL import Image

SWATCH_RGB = (250, 245, 233)
FLAT_NRM = (128, 128, 255)


def load_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    magic, version, length = struct.unpack_from("<III", data, 0)
    assert magic == 0x46546C67 and version == 2
    jlen, jtype = struct.unpack_from("<II", data, 12)
    assert jtype == 0x4E4F534A
    gltf = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    blen, btype = struct.unpack_from("<II", data, 20 + jlen)
    assert btype == 0x004E4942
    blob = bytearray(data[20 + jlen + 8 : 20 + jlen + 8 + blen])
    return gltf, blob


def save_glb(path, gltf, blob):
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    while len(blob) % 4 != 0:
        blob.append(0)
    gltf["buffers"][0]["byteLength"] = len(blob)
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(blob)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jbytes), 0x4E4F534A) + jbytes
    out += struct.pack("<II", len(blob), 0x004E4942) + blob
    with open(path, "wb") as f:
        f.write(out)


def replace_image_in_glb(gltf, blob, img_idx, new_bytes, mime):
    """Append new_bytes to blob and point images[img_idx]'s bufferView to it (or compact)."""
    bv_idx = gltf["images"][img_idx]["bufferView"]
    # Replace in-place by rebuilding bufferViews cleanly so no dead bytes bloat the GLB
    old_bvs = gltf["bufferViews"]
    new_blob = bytearray()
    for i, bv in enumerate(old_bvs):
        while len(new_blob) % 4 != 0:
            new_blob.append(0)
        new_off = len(new_blob)
        if i == bv_idx:
            chunk = new_bytes
        else:
            o = bv.get("byteOffset", 0)
            chunk = bytes(blob[o : o + bv["byteLength"]])
        new_blob += chunk
        bv["byteOffset"] = new_off
        bv["byteLength"] = len(chunk)
    gltf["images"][img_idx]["mimeType"] = mime
    return new_blob


def check_mip_swatch(arr, x0, x1, y0, y1, max_mip=5):
    im = Image.fromarray(arr)
    W, H = im.size
    cx, cy = 0.5 * (x0 + x1) / W, 0.5 * (y0 + y1) / H
    for m in range(max_mip + 1):
        mw, mh = W >> m, H >> m
        mip = np.array(im.resize((mw, mh), Image.BOX))
        px, py = int(cx * mw), int(cy * mh)
        rgb = mip[py, px].tolist()
        max_diff = max(abs(rgb[c] - SWATCH_RGB[c]) for c in range(3))
        print(f"    mip {m} ({mw:4d}x{mh:4d}) center=({px},{py}) RGB={rgb} max_diff={max_diff}")


def process_tier(path, tag, bx0, bx1, by0, by1, nx0, nx1, ny0, ny1, jpeg_q, fix_la_streaks=False):
    gltf, blob = load_glb(path)
    mat = next(m for m in gltf["materials"] if "head" in m.get("name", "").lower())
    bt_img = gltf["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    nt_img = gltf["textures"][mat["normalTexture"]["index"]]["source"]

    # 1. BaseColor
    bv_b = gltf["bufferViews"][gltf["images"][bt_img]["bufferView"]]
    b_raw = bytes(blob[bv_b.get("byteOffset", 0) : bv_b.get("byteOffset", 0) + bv_b["byteLength"]])
    b_im = Image.open(io.BytesIO(b_raw)).convert("RGB")
    b_arr = np.array(b_im)
    print(f"=== {tag} baseColor img[{bt_img}] {b_im.size} (was {len(b_raw)} B) ===")
    # Paint swatch (exact old swatch bounds + 1px safe bleed inside border)
    b_arr[by0 : by1 + 1, bx0 : bx1 + 1] = SWATCH_RGB

    if fix_la_streaks:
        # Film head rows 13341, 13359, 13343, 13361, 13358, 13342 sit in x=[652..668], y=[614..658]
        # Reference dark sideburn hair color from clean dark patch right beside it (x=[644..652], y=[614..658])
        hair_ref = np.median(b_arr[614:658, 644:652], axis=(0, 1)).astype(np.uint8)
        sub = b_arr[614:659, 652:669]
        # Replace any pale streak pixel (R > hair_ref[0] + 12) inside those triangles with hair_ref
        pale = sub[:, :, 0] > int(hair_ref[0]) + 12
        # Keep right-hand skin boundary clean: only darken inside the 6 triangles' UV bounding polygon (x <= 665, or y <= 645)
        yy, xx = np.mgrid[614:659, 652:669]
        # The 6 triangles lie strictly inside x <= 666 and left of the diagonal hair edge
        # From our UV inspection: (661,615)->(666,625)->(666,641)->(660,656)
        in_hair_edge = (xx <= 666) & (xx <= 666 - np.maximum(0, (yy - 641)) * 0.45)
        mask = pale & in_hair_edge
        sub[mask] = hair_ref
        b_arr[614:659, 652:669] = sub
        print(f"  L-A pale streaks darkened: {int(mask.sum())} texels -> hair_ref={hair_ref.tolist()}")

    check_mip_swatch(b_arr, bx0, bx1, by0, by1, max_mip=5)
    buf = io.BytesIO()
    Image.fromarray(b_arr).save(buf, format="JPEG", quality=jpeg_q, optimize=True)
    new_b_bytes = buf.getvalue()
    # Verify decoded JPEG swatch center
    dec_b = np.array(Image.open(io.BytesIO(new_b_bytes)).convert("RGB"))
    cx, cy = (bx0 + bx1) // 2, (by0 + by1) // 2
    print(f"  new baseColor JPEG (q={jpeg_q}): {len(new_b_bytes)} B (delta={len(new_b_bytes)-len(b_raw):+d} B), decoded center RGB={dec_b[cy, cx].tolist()}")
    blob = replace_image_in_glb(gltf, blob, bt_img, new_b_bytes, "image/jpeg")

    # 2. Normal map: set swatch region to exact flat (128, 128, 255)
    bv_n = gltf["bufferViews"][gltf["images"][nt_img]["bufferView"]]
    n_raw = bytes(blob[bv_n.get("byteOffset", 0) : bv_n.get("byteOffset", 0) + bv_n["byteLength"]])
    n_mime = gltf["images"][nt_img].get("mimeType", "image/png")
    n_im = Image.open(io.BytesIO(n_raw)).convert("RGB")
    n_arr = np.array(n_im)
    n_arr[ny0 : ny1 + 1, nx0 : nx1 + 1] = FLAT_NRM
    nbuf = io.BytesIO()
    if "jpeg" in n_mime:
        Image.fromarray(n_arr).save(nbuf, format="JPEG", quality=90, optimize=True)
    else:
        Image.fromarray(n_arr).save(nbuf, format="PNG", optimize=True)
    new_n_bytes = nbuf.getvalue()
    dec_n = np.array(Image.open(io.BytesIO(new_n_bytes)).convert("RGB"))
    ncx, ncy = (nx0 + nx1) // 2, (ny0 + ny1) // 2
    print(f"  new normal ({n_mime}): {len(new_n_bytes)} B (was {len(n_raw)} B, delta={len(new_n_bytes)-len(n_raw):+d} B), decoded center RGB={dec_n[ncy, ncx].tolist()}")
    blob = replace_image_in_glb(gltf, blob, nt_img, new_n_bytes, n_mime)

    save_glb(path, gltf, blob)


def main():
    process_tier(
        "/home/user/workspace/VR-Poker/public/models/sal/sal-head.film.glb",
        "FILM",
        bx0=1812, bx1=1894, by0=1421, by1=1519,
        nx0=906, nx1=947, ny0=710, ny1=759,
        jpeg_q=91,
        fix_la_streaks=True,
    )
    process_tier(
        "/home/user/workspace/VR-Poker/public/models/sal/sal-head.rough.glb",
        "ROUGH",
        bx0=906, bx1=947, by0=946, by1=1011,
        nx0=453, nx1=473, ny0=473, ny1=505,
        jpeg_q=92,
        fix_la_streaks=False,
    )


if __name__ == "__main__":
    main()

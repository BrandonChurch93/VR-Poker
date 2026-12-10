#!/usr/bin/env python3
"""B5917: Merge cigar (506 v / 520 t, clay_cigar_atlas) and cigar_3 (129 v / 224 t, clay_ember)
in public/assets/men/sal-head.rough.glb into one mesh primitive (635 v / 744 t, clay_ember)
under transform node `cigar`:
  1. Index order: cigar_3 indices FIRST (0..671), cigar.001 indices SECOND (672..2231) so
     cigar.001's 1 coplanar ash triangle wins the GL_LEQUAL depth tie identically to ae31794f1.
  2. 1024x512 atlas: cigar_atlas_base (512x256) at (0..511, 0..255) with >=64-texel edge-clamped
     base padding and #000000 emissive; cigar_ember (256x256) at (640..895, 128..383) surrounded
     by a 128-texel pure-#000000 moat in emissiveTexture and >=64-texel edge-clamped base padding.
Film GLB is not touched.
"""
import io
import json
import struct
import subprocess
import sys
from pathlib import Path
import numpy as np
from PIL import Image


def load_glb(raw: bytes):
    magic, ver, length = struct.unpack("<4sII", raw[:12])
    assert magic == b"glTF" and ver == 2
    jlen, jtype = struct.unpack("<II", raw[12:20])
    assert jtype == 0x4E4F534A
    gltf = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
    b_off = 20 + jlen
    blen, btype = struct.unpack("<II", raw[b_off : b_off + 8])
    assert btype == 0x004E4942
    bin_data = raw[b_off + 8 : b_off + 8 + blen]
    return gltf, bin_data


def read_accessor(gltf, bin_data, acc_idx):
    acc = gltf["accessors"][acc_idx]
    bv = gltf["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    ctype = {5120: "i1", 5121: "u1", 5122: "i2", 5123: "u2", 5125: "u4", 5126: "f4"}[acc["componentType"]]
    ncomp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    arr = np.frombuffer(bin_data, dtype=ctype, count=acc["count"] * ncomp, offset=off).copy()
    if ncomp > 1:
        arr = arr.reshape((acc["count"], ncomp))
    return arr, acc


def pack_glb(gltf, bin_bytes: bytes) -> bytes:
    bpad = (4 - (len(bin_bytes) % 4)) % 4
    bin_bytes += b"\x00" * bpad
    gltf["buffers"][0]["byteLength"] = len(bin_bytes)
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    jpad = (4 - (len(jbytes) % 4)) % 4
    jbytes += b" " * jpad
    total = 12 + 8 + len(jbytes) + 8 + len(bin_bytes)
    out = bytearray()
    out += struct.pack("<4sII", b"glTF", 2, total)
    out += struct.pack("<II", len(jbytes), 0x4E4F534A)
    out += jbytes
    out += struct.pack("<II", len(bin_bytes), 0x004E4942)
    out += bin_bytes
    return bytes(out)


def build_glb_bytes(gltf, bin_data, base_atlas_bytes: bytes, base_mime: str, emit_atlas_bytes: bytes, mr_atlas_bytes: bytes, pos_m, nrm_m, uv_m, col_m, idx_m) -> bytes:
    new_bin = bytearray()
    new_bvs = []
    new_accs = []

    def add_bv(raw_bytes: bytes, target=None):
        pad = (4 - (len(new_bin) % 4)) % 4
        if pad:
            new_bin.extend(b"\x00" * pad)
        off = len(new_bin)
        new_bin.extend(raw_bytes)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw_bytes)}
        if target is not None:
            bv["target"] = target
        idx = len(new_bvs)
        new_bvs.append(bv)
        return idx

    def copy_accessor(old_acc_idx: int) -> int:
        old_acc = dict(gltf["accessors"][old_acc_idx])
        if "bufferView" in old_acc:
            old_bv = gltf["bufferViews"][old_acc["bufferView"]]
            off = old_bv.get("byteOffset", 0)
            raw_bv = bin_data[off : off + old_bv["byteLength"]]
            old_acc["bufferView"] = add_bv(raw_bv, old_bv.get("target"))
        if "sparse" in old_acc:
            sp = json.loads(json.dumps(old_acc["sparse"]))
            ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
            ioff = ibv.get("byteOffset", 0)
            sp["indices"]["bufferView"] = add_bv(bin_data[ioff : ioff + ibv["byteLength"]], ibv.get("target"))
            vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
            voff = vbv.get("byteOffset", 0)
            sp["values"]["bufferView"] = add_bv(bin_data[voff : voff + vbv["byteLength"]], vbv.get("target"))
            old_acc["sparse"] = sp
        idx = len(new_accs)
        new_accs.append(old_acc)
        return idx

    def add_accessor(arr: np.ndarray, acc_type: str, comp_type: int, with_minmax=False, target=None) -> int:
        bv_idx = add_bv(arr.tobytes(), target)
        acc = {
            "bufferView": bv_idx,
            "componentType": comp_type,
            "count": int(arr.shape[0]),
            "type": acc_type,
        }
        if with_minmax:
            acc["min"] = [float(x) for x in arr.min(axis=0)]
            acc["max"] = [float(x) for x in arr.max(axis=0)]
        idx = len(new_accs)
        new_accs.append(acc)
        return idx

    def copy_mesh(old_mesh_idx: int, new_mat_idx: int):
        m = json.loads(json.dumps(gltf["meshes"][old_mesh_idx]))
        for prim in m["primitives"]:
            prim["material"] = new_mat_idx
            prim["indices"] = copy_accessor(prim["indices"])
            for k in list(prim["attributes"].keys()):
                prim["attributes"][k] = copy_accessor(prim["attributes"][k])
            if "targets" in prim:
                for tgt in prim["targets"]:
                    for k in list(tgt.keys()):
                        tgt[k] = copy_accessor(tgt[k])
        return m

    merged_cigar_mesh = {
        "name": "cigar_3",
        "primitives": [
            {
                "attributes": {
                    "POSITION": add_accessor(pos_m, "VEC3", 5126, with_minmax=True, target=34962),
                    "NORMAL": add_accessor(nrm_m, "VEC3", 5126, target=34962),
                    "TEXCOORD_0": add_accessor(uv_m, "VEC2", 5126, target=34962),
                    "COLOR_0": add_accessor(col_m, "VEC3", 5126, target=34962),
                },
                "indices": add_accessor(idx_m, "SCALAR", 5123, target=34963),
                "material": 2,
            }
        ],
    }

    mesh_eye_l = copy_mesh(1, 0)
    mesh_eye_r = copy_mesh(2, 0)
    mesh_head = copy_mesh(3, 1)

    def copy_image(old_img_idx: int):
        img = dict(gltf["images"][old_img_idx])
        old_bv = gltf["bufferViews"][img["bufferView"]]
        off = old_bv.get("byteOffset", 0)
        img["bufferView"] = add_bv(bin_data[off : off + old_bv["byteLength"]])
        return img

    new_images = [
        copy_image(1),  # 0: eye_rough
        copy_image(2),  # 1: sal_mended_albedo_rough
        copy_image(5),  # 2: sal_normal_rough
        copy_image(6),  # 3: sal_mr_rough
        {"name": "cigar_merged_base", "mimeType": base_mime, "bufferView": add_bv(base_atlas_bytes)},   # 4
        {"name": "cigar_merged_emit", "mimeType": "image/png", "bufferView": add_bv(emit_atlas_bytes)}, # 5
        {"name": "cigar_merged_mr", "mimeType": "image/png", "bufferView": add_bv(mr_atlas_bytes)},     # 6
    ]

    new_samplers = [
        {"magFilter": 9729, "minFilter": 9987},  # 0: linear mipmap
        {"magFilter": 9728, "minFilter": 9728, "wrapS": 33071, "wrapT": 33071},  # 1: nearest clamp for MR
    ]

    new_textures = [
        {"sampler": 0, "source": 0},  # 0: eye_rough
        {"sampler": 0, "source": 1},  # 1: sal_mended_albedo_rough
        {"sampler": 0, "source": 2},  # 2: sal_normal_rough
        {"sampler": 0, "source": 3},  # 3: sal_mr_rough
        {"sampler": 0, "source": 4},  # 4: cigar_merged_base
        {"sampler": 0, "source": 5},  # 5: cigar_merged_emit
        {"sampler": 1, "source": 6},  # 6: cigar_merged_mr
    ]

    new_materials = [
        {
            "name": "clay_eye_atlas",
            "pbrMetallicRoughness": {
                "baseColorTexture": {"index": 0},
                "metallicFactor": 0.0,
                "roughnessFactor": 0.28,
            },
        },
        {
            "name": "clay_head.002",
            "pbrMetallicRoughness": {
                "baseColorTexture": {"index": 1},
                "metallicFactor": 1.0,
                "roughnessFactor": 1.0,
                "metallicRoughnessTexture": {"index": 3},
            },
            "normalTexture": {"index": 2, "scale": 1.0},
        },
        {
            "name": "clay_ember",
            "emissiveFactor": [1, 1, 1],
            "emissiveTexture": {"index": 5},
            "extensions": {
                "KHR_materials_emissive_strength": {"emissiveStrength": 2.4000000953674316}
            },
            "pbrMetallicRoughness": {
                "baseColorTexture": {"index": 4},
                "metallicFactor": 0.0,
                "roughnessFactor": 1.0,
                "metallicRoughnessTexture": {"index": 6},
            },
        },
    ]

    new_nodes = json.loads(json.dumps(gltf["nodes"]))
    del new_nodes[0]["mesh"]
    new_nodes[4]["mesh"] = 0

    new_gltf = {
        "asset": gltf["asset"],
        "extensionsUsed": gltf.get("extensionsUsed", ["KHR_materials_emissive_strength"]),
        "scene": gltf.get("scene", 0),
        "scenes": gltf["scenes"],
        "nodes": new_nodes,
        "meshes": [merged_cigar_mesh, mesh_eye_l, mesh_eye_r, mesh_head],
        "materials": new_materials,
        "textures": new_textures,
        "samplers": new_samplers,
        "images": new_images,
        "accessors": new_accs,
        "bufferViews": new_bvs,
        "buffers": [{"byteLength": len(new_bin)}],
    }

    return pack_glb(new_gltf, bytes(new_bin)), new_gltf


def main():
    repo = Path(__file__).resolve().parent.parent
    out_path = repo / "public/assets/men/sal-head.rough.glb"
    base_rev = sys.argv[1] if len(sys.argv) > 1 else "ae31794f1"
    raw = subprocess.check_output(
        ["git", "-C", str(repo), "cat-file", "blob", f"{base_rev}:public/assets/men/sal-head.rough.glb"]
    )
    gltf, bin_data = load_glb(raw)

    p0 = gltf["meshes"][0]["primitives"][0]
    p4 = gltf["meshes"][4]["primitives"][0]

    pos0, _ = read_accessor(gltf, bin_data, p0["attributes"]["POSITION"])
    nrm0, _ = read_accessor(gltf, bin_data, p0["attributes"]["NORMAL"])
    uv0, _ = read_accessor(gltf, bin_data, p0["attributes"]["TEXCOORD_0"])
    col0, _ = read_accessor(gltf, bin_data, p0["attributes"]["COLOR_0"])
    idx0, _ = read_accessor(gltf, bin_data, p0["indices"])

    pos4, _ = read_accessor(gltf, bin_data, p4["attributes"]["POSITION"])
    nrm4, _ = read_accessor(gltf, bin_data, p4["attributes"]["NORMAL"])
    uv4, _ = read_accessor(gltf, bin_data, p4["attributes"]["TEXCOORD_0"])
    col4, _ = read_accessor(gltf, bin_data, p4["attributes"]["COLOR_0"])
    idx4, _ = read_accessor(gltf, bin_data, p4["indices"])

    assert pos0.shape == (506, 3) and pos4.shape == (129, 3)
    assert idx0.shape == (1560,) and idx4.shape == (672,)

    # 1024x512 atlas UV mapping:
    #   cigar.001 (512x256) -> x=0..511, y=0..255 => u' = u * 0.5, v' = v * 0.5
    #   cigar_3   (256x256) -> x=640..895, y=128..383 => u' = 0.625 + u * 0.25, v' = 0.25 + v * 0.5
    uv0_new = np.column_stack([uv0[:, 0] * 0.5, uv0[:, 1] * 0.5]).astype(np.float32)
    uv4_new = np.column_stack([0.625 + uv4[:, 0] * 0.25, 0.25 + uv4[:, 1] * 0.5]).astype(np.float32)

    pos_m = np.vstack([pos0, pos4]).astype(np.float32)
    nrm_m = np.vstack([nrm0, nrm4]).astype(np.float32)
    uv_m = np.vstack([uv0_new, uv4_new]).astype(np.float32)
    col_m = np.vstack([col0, col4]).astype(np.float32)

    # CRITICAL B5917 index order: cigar_3 FIRST (0..671), cigar.001 SECOND (672..2231)
    # so cigar.001's 1 coplanar ash triangle wins GL_LEQUAL identically to ae31794f1.
    idx_m = np.concatenate(
        [(idx4.astype(np.uint32) + len(pos0)).astype(np.uint16), idx0.astype(np.uint16)]
    )
    assert pos_m.shape == (635, 3) and idx_m.shape == (2232,)

    def load_img(img_idx):
        bv = gltf["bufferViews"][gltf["images"][img_idx]["bufferView"]]
        off = bv.get("byteOffset", 0)
        return np.array(Image.open(io.BytesIO(bin_data[off : off + bv["byteLength"]])).convert("RGB"), dtype=np.uint8)

    cigar_base = load_img(0)  # (256, 512, 3)
    ember_emit = load_img(3)  # (256, 256, 3)
    ember_base = load_img(4)  # (256, 256, 3)

    # Build 1024x512 baseColorTexture with >=64-texel edge-clamped padding for both regions
    base_arr = np.zeros((512, 1024, 3), dtype=np.uint8)
    # Left region: cigar_atlas_base at (y=0..255, x=0..511)
    base_arr[0:256, 0:512] = cigar_base
    base_arr[256:512, 0:512] = cigar_base[255:256, :]          # replicate bottom row downward
    base_arr[0:256, 512:576] = cigar_base[:, 511:512]          # replicate right col rightward (64 px)
    base_arr[256:512, 512:576] = cigar_base[255:256, 511:512]  # bottom-right corner
    # Right region: cigar_ember_base at (y=128..383, x=640..895)
    base_arr[128:384, 640:896] = ember_base
    base_arr[128:384, 576:640] = ember_base[:, 0:1]            # replicate left col leftward (64 px)
    base_arr[128:384, 896:1024] = ember_base[:, 255:256]       # replicate right col rightward (128 px)
    base_arr[0:128, 576:1024] = base_arr[128:129, 576:1024]    # replicate top row upward (128 px)
    base_arr[384:512, 576:1024] = base_arr[383:384, 576:1024]  # replicate bottom row downward (128 px)

    # Build 1024x512 emissiveTexture (lossless PNG) with 128-texel pure-#000000 moat around ember
    emit_arr = np.zeros((512, 1024, 3), dtype=np.uint8)
    emit_arr[128:384, 640:896] = ember_emit
    buf_emit = io.BytesIO()
    Image.fromarray(emit_arr, mode="RGB").save(buf_emit, format="PNG", optimize=True)
    emit_atlas_bytes = buf_emit.getvalue()

    # Build 4x2 nearest-clamped metallicRoughnessTexture PNG:
    #   left half (u' in [0, 0.5]): G=224 (0.87843 ~= 0.88), right half (u' in [0.5, 1.0]): G=235 (0.92157 ~= 0.92)
    mr_arr = np.zeros((2, 4, 3), dtype=np.uint8)
    mr_arr[:, 0:2, 1] = 224
    mr_arr[:, 2:4, 1] = 235
    buf_mr = io.BytesIO()
    Image.fromarray(mr_arr, mode="RGB").save(buf_mr, format="PNG", optimize=True)
    mr_atlas_bytes = buf_mr.getvalue()

    # Prefer lossless PNG for baseColorTexture if GLB stays <= 3,397,200 B; otherwise JPEG Q100 subsampling=0
    buf_base_png = io.BytesIO()
    Image.fromarray(base_arr, mode="RGB").save(buf_base_png, format="PNG", optimize=True)
    base_png_bytes = buf_base_png.getvalue()

    out_png, new_gltf = build_glb_bytes(
        gltf, bin_data, base_png_bytes, "image/png", emit_atlas_bytes, mr_atlas_bytes, pos_m, nrm_m, uv_m, col_m, idx_m
    )
    if len(out_png) <= 3397200:
        out_bytes = out_png
        base_label = f"PNG {len(base_png_bytes)} B"
    else:
        buf_base_jpg = io.BytesIO()
        Image.fromarray(base_arr, mode="RGB").save(buf_base_jpg, format="JPEG", quality=100, subsampling=0, optimize=True)
        base_jpg_bytes = buf_base_jpg.getvalue()
        out_bytes, new_gltf = build_glb_bytes(
            gltf, bin_data, base_jpg_bytes, "image/jpeg", emit_atlas_bytes, mr_atlas_bytes, pos_m, nrm_m, uv_m, col_m, idx_m
        )
        base_label = f"JPEG-Q100 {len(base_jpg_bytes)} B (PNG would have been {len(out_png)} B)"

    out_path.write_bytes(out_bytes)
    print(f"Wrote {out_path}: {len(out_bytes)} B (delta {len(out_bytes) - len(raw):+d} B vs {base_rev}, limit 3397200 B)")
    print(f"  base_atlas: {base_label}, emit_atlas PNG: {len(emit_atlas_bytes)} B, mr PNG: {len(mr_atlas_bytes)} B")
    print(f"  meshes: {len(new_gltf['meshes'])}, materials: {len(new_gltf['materials'])}, cigar_3 verts={len(pos_m)}, tris={len(idx_m)//3}")


if __name__ == "__main__":
    main()

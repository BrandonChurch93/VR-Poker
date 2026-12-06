#!/usr/bin/env python3
"""B1287 (3) + B1299 (4)(i): Bind hair builder's film ear piece onto sal-head.film.glb.

- Removes the 13,743 head triangles in sal_ears.film.his.npz['goes'] and compacts
  the 6,677 orphaned head vertices.
- Appends the 2,277 ear vertices and 3,892 ear triangles in head-metre space
  (co * s + t), snapping all 118 weld vertices onto their exact head vertices
  (0.000 mm seam gap) and copying head normals & COLOR_0 on the weld seam.
- Propagates all 68 morph target deltas onto the ear vertices (exact copy on
  weld vertices, same-side IDW blend on interior ear vertices) so the ear
  stays welded at laugh peak and all other expressions.
- Packs the 2048x400 ear colour/normal/rough tiles into the bottom 400 rows of
  sal-head.film.glb's existing clay_head textures (zero extra draw calls,
  single head mesh, single clay_head material).
"""
import io
import json
import struct
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image

REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
EAR_DIR = Path("/home/user/.perplexity/attachments/6c7fe497b60d4b37a78143930a089e31")
EAR_NPZ = EAR_DIR / "sal_ears.film.his.npz"
EAR_JSON = EAR_DIR / "sal_ears.film.his.json"

DTYPE_MAP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

HEAD_V_MAX = 1532.0 / 2048.0
EAR_V_MIN = 1536.0 / 2048.0
EAR_V_SCALE = 512.0 / 2048.0


def read_glb_ref(ref: str):
    data = subprocess.check_output(['git', '-C', str(REPO), 'show', f'{ref}:public/models/sal/sal-head.film.glb'])
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = data[boff + 8 : boff + 8 + blen]
    return g, buf


def read_accessor(g, buf, idx):
    acc = g["accessors"][idx]
    nc = NC_MAP[acc["type"]]
    dt = DTYPE_MAP[acc["componentType"]]
    count = acc["count"]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=count * nc, offset=off).copy()
        arr = arr.reshape(count, nc) if nc > 1 else arr
    else:
        arr = np.zeros((count, nc) if nc > 1 else count, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = DTYPE_MAP[sp["indices"]["componentType"]]
        sidx = np.frombuffer(buf, dtype=idt, count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=sc * nc, offset=voff)
        sval = sval.reshape(sc, nc) if nc > 1 else sval
        arr[sidx] = sval
    return arr


def dilate_rgba_to_rgb(rgba_img: Image.Image, bg_rgb, passes: int = 8) -> Image.Image:
    """Fill transparent pixels by iteratively dilating opaque neighbors, then fallback to bg_rgb."""
    arr = np.array(rgba_img.convert("RGBA"), dtype=np.uint8)
    rgb = arr[:, :, :3].copy()
    mask = arr[:, :, 3] > 16
    for _ in range(passes):
        if mask.all():
            break
        new_rgb = rgb.copy()
        new_mask = mask.copy()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            shifted_m = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
            shifted_c = np.roll(np.roll(rgb, dy, axis=0), dx, axis=1)
            fill = (~new_mask) & shifted_m
            new_rgb[fill] = shifted_c[fill]
            new_mask[fill] = True
        rgb = new_rgb
        mask = new_mask
    rgb[~mask] = np.array(bg_rgb, dtype=np.uint8)
    return Image.fromarray(rgb, mode="RGB")


def pack_atlas(head_bytes: bytes, ear_png: Path, target_size: tuple[int, int], bg_rgb, fmt: str, quality: int = 92) -> bytes:
    W, H = target_size
    head_h = int(round(H * 1532.0 / 2048.0))
    ear_y = int(round(H * 1536.0 / 2048.0))
    ear_h = H - ear_y
    head_im = Image.open(io.BytesIO(head_bytes)).convert("RGB").resize((W, head_h), Image.LANCZOS)
    if bg_rgb == (128, 128, 255):
        # Soften old-ear-crevice dark normal patch under left lobe (x=83.8, y=-85.5, z=-93.8 mm; head UV u=0.326..0.348, v=0.710..0.810)
        h_arr = np.array(head_im, dtype=np.float32)
        ux0, ux1 = int(0.326 * W), int(0.348 * W)
        vy0, vy1 = int(0.710 * head_h), int(0.810 * head_h)
        neutral = np.array([128.0, 128.0, 255.0], dtype=np.float32)
        h_arr[vy0:vy1, ux0:ux1] = 0.15 * h_arr[vy0:vy1, ux0:ux1] + 0.85 * neutral
        head_im = Image.fromarray(np.clip(h_arr, 0, 255).astype(np.uint8), mode="RGB")
    ear_im = dilate_rgba_to_rgb(Image.open(ear_png), bg_rgb, passes=10).resize((W, ear_h), Image.LANCZOS)
    out = Image.new("RGB", (W, H), tuple(bg_rgb))
    out.paste(head_im, (0, 0))
    # Fill 4px gutter between head and ear with bottom row of head to prevent bilinear bleed
    if ear_y > head_h:
        strip = head_im.crop((0, head_h - 1, W, head_h)).resize((W, ear_y - head_h), Image.NEAREST)
        out.paste(strip, (0, head_h))
    out.paste(ear_im, (0, ear_y))
    bio = io.BytesIO()
    if fmt == "JPEG":
        out.save(bio, format="JPEG", quality=quality, subsampling=0)
    else:
        out.save(bio, format="PNG", optimize=True)
    return bio.getvalue()


def main():
    g, buf = read_glb_ref('62426590')
    z = np.load(EAR_NPZ)
    meta = json.loads(EAR_JSON.read_text())
    s = float(meta["frame"]["s"])
    t = np.array(meta["frame"]["t"], dtype=np.float64)

    head_mi = [i for i, m in enumerate(g["meshes"]) if m["name"] == "head"][0]
    prim = g["meshes"][head_mi]["primitives"][0]

    h_pos = read_accessor(g, buf, prim["attributes"]["POSITION"]).astype(np.float32)
    h_nrm = read_accessor(g, buf, prim["attributes"]["NORMAL"]).astype(np.float32)
    h_uv = read_accessor(g, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float32)
    h_col = read_accessor(g, buf, prim["attributes"]["COLOR_0"]).astype(np.float32)
    h_part = read_accessor(g, buf, prim["attributes"]["_PART"]).astype(np.float32)
    h_tris = read_accessor(g, buf, prim["indices"]).reshape(-1, 3).astype(np.int32)

    assert len(h_pos) == meta["headFile"]["headMeshPoints"], f"Head verts mismatch: {len(h_pos)}"
    assert len(h_tris) == meta["headFile"]["headMeshTriangles"], f"Head tris mismatch: {len(h_tris)}"

    # 1. Remove goes triangles and compact surviving head vertices
    goes_mask = np.zeros(len(h_tris), dtype=bool)
    goes_mask[z["goes"]] = True
    kept_h_tris = h_tris[~goes_mask]

    used_h = np.zeros(len(h_pos), dtype=bool)
    used_h[kept_h_tris.reshape(-1)] = True
    weld = z["weld"]
    w_mask = weld >= 0
    used_h[weld[w_mask]] = True  # ensure every weld target survives

    kept_old = np.where(used_h)[0]
    old_to_new = np.full(len(h_pos), -1, dtype=np.int32)
    old_to_new[kept_old] = np.arange(len(kept_old), dtype=np.int32)
    kept_h_tris_remapped = old_to_new[kept_h_tris]

    n_head_kept = len(kept_old)
    n_ear = len(z["co"])

    # 2. Build ear vertex attributes in head-metre space
    e_pos = (z["co"] * s + t).astype(np.float32)
    e_pos[w_mask] = h_pos[weld[w_mask]]  # exact 0.000 mm weld

    e_nrm = z["no"].astype(np.float32)
    en_len = np.linalg.norm(e_nrm, axis=1, keepdims=True)
    e_nrm = np.where(en_len > 1e-8, e_nrm / np.maximum(en_len, 1e-8), np.array([[0.0, 0.0, 1.0]], dtype=np.float32))
    e_nrm[w_mask] = h_nrm[weld[w_mask]]

    e_uv = np.empty((n_ear, 2), dtype=np.float32)
    e_uv[:, 0] = z["uv"][:, 0].astype(np.float32)
    e_uv[:, 1] = (EAR_V_MIN + z["uv"][:, 1] * EAR_V_SCALE).astype(np.float32)

    mean_weld_col = h_col[weld[w_mask]].mean(axis=0).astype(np.float32)
    e_col = np.tile(mean_weld_col, (n_ear, 1))
    e_col[w_mask] = h_col[weld[w_mask]]

    mean_weld_part = float(np.median(h_part[weld[w_mask]]))
    e_part = np.full(n_ear, mean_weld_part, dtype=np.float32)
    e_part[w_mask] = h_part[weld[w_mask]]

    # Remap head UVs to top 1644/2048 of atlas
    new_h_uv = h_uv[kept_old].copy()
    new_h_uv[:, 1] = new_h_uv[:, 1] * HEAD_V_MAX

    # Concatenate head + ear
    all_pos = np.vstack([h_pos[kept_old], e_pos])
    all_nrm = np.vstack([h_nrm[kept_old], e_nrm])
    all_uv = np.vstack([new_h_uv, e_uv])
    all_col = np.vstack([h_col[kept_old], e_col])
    all_part = np.concatenate([h_part[kept_old], e_part])
    e_tris_remapped = z["tri"].astype(np.int32) + n_head_kept
    all_tris = np.vstack([kept_h_tris_remapped, e_tris_remapped]).astype(np.uint32)

    print(f"Head: {len(h_pos)} -> {n_head_kept} kept + {n_ear} ear = {len(all_pos)} verts")
    print(f"Tris: {len(h_tris)} - {len(z['goes'])} + {len(z['tri'])} = {len(all_tris)} tris")

    # Precompute same-side IDW weights from weld vertices to non-weld ear vertices for morph propagation
    side = z["side"]
    ear_idw = {}  # ear_idx -> (weld_head_indices, weights)
    for sv in np.unique(side):
        w_idx = np.where((side == sv) & w_mask)[0]
        nw_idx = np.where((side == sv) & (~w_mask))[0]
        if len(w_idx) == 0 or len(nw_idx) == 0:
            continue
        w_coords = e_pos[w_idx]
        nw_coords = e_pos[nw_idx]
        # (N_nw, N_w) squared distances
        d2 = np.sum((nw_coords[:, None, :] - w_coords[None, :, :]) ** 2, axis=2)
        wt = 1.0 / (d2 + 1e-5)
        wt /= wt.sum(axis=1, keepdims=True)
        ear_idw[int(sv)] = (nw_idx, weld[w_idx], wt.astype(np.float32))

    # 3. Pack updated clay_head textures (img[4]=albedo, img[5]=normal, img[6]=mr)
    tex_overrides = {}
    for idx, ear_file, size, bg, fmt in [
        (4, EAR_DIR / "sal_ears.film.colour.png", (2048, 2048), (175, 101, 92), "JPEG"),
        (5, EAR_DIR / "sal_ears.film.normal.png", (1024, 1024), (128, 128, 255), "JPEG"),
        (6, EAR_DIR / "sal_ears.film.rough.png", (512, 512), (255, 155, 0), "PNG"),
    ]:
        bv = g["bufferViews"][g["images"][idx]["bufferView"]]
        raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
        packed = pack_atlas(raw, ear_file, size, bg, fmt, quality=92)
        tex_overrides[idx] = packed
        print(f"Packed img[{idx}] {g['images'][idx].get('name')}: {len(raw):,} -> {len(packed):,} B")

    # 4. Rebuild GLB
    new_bin = bytearray()
    new_bvs = []
    new_accs = [None] * len(g["accessors"])

    def append_bv(raw_bytes: bytes, target=None):
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        off = len(new_bin)
        new_bin.extend(raw_bytes)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw_bytes)}
        if target is not None:
            bv["target"] = target
        idx = len(new_bvs)
        new_bvs.append(bv)
        return idx

    old_bv_to_new = {}
    for i, img in enumerate(g.get("images", [])):
        if i in tex_overrides:
            img["bufferView"] = append_bv(tex_overrides[i])
        elif "bufferView" in img:
            obv = img["bufferView"]
            if obv not in old_bv_to_new:
                bv = g["bufferViews"][obv]
                raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                old_bv_to_new[obv] = append_bv(raw)
            img["bufferView"] = old_bv_to_new[obv]

    head_acc_roles = {prim["indices"]: "INDEX"}
    for k, ai in prim["attributes"].items():
        head_acc_roles[ai] = f"ATTR:{k}"
    for ti, targ in enumerate(prim.get("targets", [])):
        for k, ai in targ.items():
            head_acc_roles[ai] = f"TARGET:{ti}:{k}"

    attr_arrays = {
        "POSITION": (all_pos, "VEC3"),
        "NORMAL": (all_nrm, "VEC3"),
        "TEXCOORD_0": (all_uv, "VEC2"),
        "COLOR_0": (all_col, "VEC3"),
        "_PART": (all_part, "SCALAR"),
    }

    for ai, acc in enumerate(g["accessors"]):
        role = head_acc_roles.get(ai)
        if role == "INDEX":
            flat = all_tris.reshape(-1)
            arr = flat.astype(np.uint16) if len(all_pos) < 65536 else flat.astype(np.uint32)
            ct = 5123 if len(all_pos) < 65536 else 5125
            bvi = append_bv(arr.tobytes(), target=34963)
            new_accs[ai] = {
                "bufferView": bvi,
                "componentType": ct,
                "count": int(len(arr)),
                "type": "SCALAR",
                "min": [int(arr.min())],
                "max": [int(arr.max())],
            }
        elif role and role.startswith("ATTR:"):
            k = role.split(":", 1)[1]
            arr, typ = attr_arrays[k]
            arr = np.ascontiguousarray(arr, dtype=np.float32)
            bvi = append_bv(arr.tobytes(), target=34962)
            na = {"bufferView": bvi, "componentType": 5126, "count": int(len(arr)), "type": typ}
            if k == "POSITION":
                na["min"] = [float(x) for x in arr.min(axis=0)]
                na["max"] = [float(x) for x in arr.max(axis=0)]
            new_accs[ai] = na
        elif role and role.startswith("TARGET:"):
            h_delta = read_accessor(g, buf, ai).astype(np.float32)
            e_delta = np.zeros((n_ear, 3), dtype=np.float32)
            e_delta[w_mask] = h_delta[weld[w_mask]]
            for sv, (nw_idx, w_head_idx, wt) in ear_idw.items():
                w_d = h_delta[w_head_idx]
                if np.any(np.abs(w_d) > 1e-6):
                    e_delta[nw_idx] = wt @ w_d
            comb = np.vstack([h_delta[kept_old], e_delta])
            # Prune tiny noise <= 4.5e-4 to keep file size well under 9.5 MB
            mag = np.linalg.norm(comb, axis=1)
            nz = np.where(mag > 4.5e-4)[0]
            if len(nz) == 0:
                new_accs[ai] = {
                    "componentType": 5126,
                    "count": int(len(comb)),
                    "type": "VEC3",
                    "min": [0.0, 0.0, 0.0],
                    "max": [0.0, 0.0, 0.0],
                }
            elif len(nz) < len(comb) * 0.45:
                idt = np.uint16 if len(comb) < 65536 else np.uint32
                ict = 5123 if len(comb) < 65536 else 5125
                ibvi = append_bv(nz.astype(idt).tobytes())
                vals = np.ascontiguousarray(comb[nz], dtype=np.float32)
                vbvi = append_bv(vals.tobytes())
                new_accs[ai] = {
                    "componentType": 5126,
                    "count": int(len(comb)),
                    "type": "VEC3",
                    "min": [float(x) for x in np.minimum(0.0, vals.min(axis=0))],
                    "max": [float(x) for x in np.maximum(0.0, vals.max(axis=0))],
                    "sparse": {
                        "count": int(len(nz)),
                        "indices": {"bufferView": ibvi, "componentType": ict},
                        "values": {"bufferView": vbvi},
                    },
                }
            else:
                vals = np.ascontiguousarray(comb, dtype=np.float32)
                bvi = append_bv(vals.tobytes())
                new_accs[ai] = {
                    "bufferView": bvi,
                    "componentType": 5126,
                    "count": int(len(comb)),
                    "type": "VEC3",
                    "min": [float(x) for x in vals.min(axis=0)],
                    "max": [float(x) for x in vals.max(axis=0)],
                }
        else:
            na = dict(acc)
            if "bufferView" in acc:
                obv = acc["bufferView"]
                if obv not in old_bv_to_new:
                    bv = g["bufferViews"][obv]
                    raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                    old_bv_to_new[obv] = append_bv(raw, target=bv.get("target"))
                na["bufferView"] = old_bv_to_new[obv]
            if "sparse" in acc:
                sp = dict(acc["sparse"])
                for k in ("indices", "values"):
                    sub = dict(sp[k])
                    obv = sub["bufferView"]
                    if obv not in old_bv_to_new:
                        bv = g["bufferViews"][obv]
                        raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                        old_bv_to_new[obv] = append_bv(raw)
                    sub["bufferView"] = old_bv_to_new[obv]
                    sp[k] = sub
                na["sparse"] = sp
            new_accs[ai] = na

    g["accessors"] = new_accs
    g["bufferViews"] = new_bvs
    while len(new_bin) % 4 != 0:
        new_bin.append(0)
    g["buffers"] = [{"byteLength": len(new_bin)}]

    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total_len = 12 + 8 + len(jbytes) + 8 + len(new_bin)
    out = (
        struct.pack("<III", 0x46546C67, 2, total_len)
        + struct.pack("<II", len(jbytes), 0x4E4F534A)
        + jbytes
        + struct.pack("<II", len(new_bin), 0x004E4942)
        + bytes(new_bin)
    )
    FILM_GLB.write_bytes(out)
    print(f"Wrote {FILM_GLB} ({len(out):,} bytes)")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""B1397 (8)(c) + B1407 (3) row 569:
1. Rough chin & under-nose coarse facets at 6x:
   - Soften the chin and under-nose UV regions of rough's normalTexture (images[5],
     left skin half x < 512 ONLY; Step 2 hair right half x >= 512 is untouched).
   - Transfer smooth vertex NORMALs from film skin to rough chin (y < -83) and
     philtrum (y in [-70, -49], strictly below nostril rim).
2. Dark gap at the mouth corner away from the cigar (viewer-left, x in [-34, -18]):
   - Gently close the 2.6-3.4 mm rest vertical separation on both film and rough
     (upper lip down up to -1.3 mm, lower lip up up to +1.1 mm), compensating jawOpen
     by -delta/0.45 so the laugh opening stays identical.
3. Rough head row 569 (2 px beyond Brandon's outline at lobeR_f34, B1407 (3)):
   - Tuck vertices [3755, 3749, 3747] inward (+x by 0.8 mm).
"""
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree


REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"
PROTECTED_ROUGH = [3778, 3779, 3799, 3806, 3760, 3891, 3734]


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    blen = struct.unpack_from("<I", raw, 20 + jlen)[0]
    bd = bytearray(raw[28 + jlen : 28 + jlen + blen])
    return g, bd


def compact_bin(g: dict, bd: bytearray) -> bytearray:
    used = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for img in g.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])
    old_bvs = g["bufferViews"]
    remap = {}
    new_bvs = []
    new_bd = bytearray()
    for i in sorted(used):
        bv = dict(old_bvs[i])
        off = bv.get("byteOffset", 0)
        length = bv["byteLength"]
        while len(new_bd) % 4:
            new_bd.append(0)
        bv["byteOffset"] = len(new_bd)
        new_bd.extend(bd[off : off + length])
        remap[i] = len(new_bvs)
        new_bvs.append(bv)
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for img in g.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    g["bufferViews"] = new_bvs
    return new_bd


def write_glb(path: Path, g: dict, bd: bytearray):
    bd = compact_bin(g, bd)
    while len(bd) % 4:
        bd.append(0)
    g["buffers"][0]["byteLength"] = len(bd)
    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bd)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(jb), b"JSON"))
        f.write(jb)
        f.write(struct.pack("<I4s", len(bd), b"BIN\x00"))
        f.write(bd)


def read_acc(g: dict, bd: bytearray, idx: int) -> np.ndarray:
    acc = g["accessors"][idx]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        acc["componentType"]
    ]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    shape = (acc["count"], cnt) if cnt > 1 else (acc["count"],)
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(bd, dtype=dt, count=acc["count"] * cnt, offset=off).reshape(shape).copy()
    else:
        arr = np.zeros(shape, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        sidx = np.frombuffer(bd, dtype=idt, count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(bd, dtype=dt, count=sc * cnt, offset=voff).reshape((sc, cnt) if cnt > 1 else (sc,))
        arr[sidx] = sval
    return arr


def write_dense_acc(g: dict, bd: bytearray, acc_idx: int, arr: np.ndarray):
    acc = g["accessors"][acc_idx]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    arr32 = arr.astype(np.float32)
    raw = arr32.tobytes()
    bd[off : off + len(raw)] = raw
    acc["min"] = arr32.min(axis=0).astype(float).tolist()
    acc["max"] = arr32.max(axis=0).astype(float).tolist()


def write_target_pos(g: dict, bd: bytearray, acc_idx: int, arr: np.ndarray):
    acc = g["accessors"][acc_idx]
    arr32 = arr.astype(np.float32)
    if "bufferView" in acc and "sparse" not in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        bd[off : off + len(arr32.tobytes())] = arr32.tobytes()
    else:
        nz = np.where(np.linalg.norm(arr32, axis=1) > 1e-6)[0].astype(np.uint16 if len(arr32) < 65536 else np.uint32)
        vals = arr32[nz]
        while len(bd) % 4:
            bd.append(0)
        ioff = len(bd)
        bd.extend(nz.tobytes())
        while len(bd) % 4:
            bd.append(0)
        voff = len(bd)
        bd.extend(vals.tobytes())
        ibv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": ioff, "byteLength": len(nz.tobytes())})
        vbv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": voff, "byteLength": len(vals.tobytes())})
        acc.pop("bufferView", None)
        acc.pop("byteOffset", None)
        acc["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": ibv, "componentType": 5123 if nz.dtype == np.uint16 else 5125},
            "values": {"bufferView": vbv},
        }
    acc["min"] = arr32.min(axis=0).astype(float).tolist()
    acc["max"] = arr32.max(axis=0).astype(float).tolist()


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def close_non_cigar_corner_gap(g: dict, bd: bytearray, tag: str):
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]
    pos_mm = read_acc(g, bd, prim["attributes"]["POSITION"]) * 1000.0
    part = read_acc(g, bd, prim["attributes"]["_PART"])
    names = hm["extras"]["targetNames"]

    x, y, z = pos_mm[:, 0], pos_mm[:, 1], pos_mm[:, 2]
    w_skin = (part == 0).astype(np.float64)
    # Viewer-left corner away from cigar: x in [-35, -17], centered around x = -26.5
    w_x = smoothstep(-36.0, -30.5, x) * (1.0 - smoothstep(-21.5, -16.5, x))
    w_z = smoothstep(30.0, 38.0, z)

    # Upper lip side (y > -77.5): nudge down up to -1.35 mm to close the 2.6-3.4 mm rest corner notch
    w_up = smoothstep(-77.8, -76.5, y) * (1.0 - smoothstep(-73.5, -67.0, y))
    dy_up = -1.35 * w_skin * w_x * w_z * w_up

    # Lower lip side (y < -77.5): nudge up up to +1.15 mm
    w_lo = smoothstep(-87.0, -81.0, y) * (1.0 - smoothstep(-78.5, -77.2, y))
    dy_lo = +1.15 * w_skin * w_x * w_z * w_lo

    dy_rest = dy_up + dy_lo
    pos_mm[:, 1] += dy_rest
    write_dense_acc(g, bd, prim["attributes"]["POSITION"], pos_mm / 1000.0)

    # Compensate jawOpen by -dy_rest / 0.45 so laugh peak opening stays identical
    jaw_idx = prim["targets"][names.index("jawOpen")]["POSITION"]
    t_jaw = read_acc(g, bd, jaw_idx) * 1000.0
    t_jaw[:, 1] -= dy_rest / 0.45
    write_target_pos(g, bd, jaw_idx, t_jaw / 1000.0)

    moved = int((np.abs(dy_rest) > 0.05).sum())
    print(f"{tag:5s} corner gap closed: {moved} verts nudged (dy min={dy_rest.min():.2f}, max={dy_rest.max():.2f} mm)")


def main():
    # 1. Process film (corner gap only; also read film normals for transfer to rough)
    gf, bf = load_glb(FILM_GLB)
    close_non_cigar_corner_gap(gf, bf, "film")
    write_glb(FILM_GLB, gf, bf)

    # Read updated film skin positions & normals for smooth normal transfer to rough
    gf2, bf2 = load_glb(FILM_GLB)
    hmf = max(gf2["meshes"], key=lambda m: gf2["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    pf = read_acc(gf2, bf2, hmf["primitives"][0]["attributes"]["POSITION"]) * 1000.0
    nf = read_acc(gf2, bf2, hmf["primitives"][0]["attributes"]["NORMAL"])
    skin_f = read_acc(gf2, bf2, hmf["primitives"][0]["attributes"]["_PART"]) == 0
    tree_f = cKDTree(pf[skin_f])
    nf_skin = nf[skin_f]

    # 2. Process rough
    gr, br = load_glb(ROUGH_GLB)
    hmr = max(gr["meshes"], key=lambda m: gr["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    primr = hmr["primitives"][0]
    pos_before = read_acc(gr, br, primr["attributes"]["POSITION"]) * 1000.0
    prot_before = pos_before[PROTECTED_ROUGH].copy()

    # 2a. Close viewer-left corner gap on rough
    close_non_cigar_corner_gap(gr, br, "rough")

    # 2b. Tuck rough head row 569 verts [3755, 3749, 3747] inward (+x by 0.8 mm)
    pr = read_acc(gr, br, primr["attributes"]["POSITION"]) * 1000.0
    idxr = read_acc(gr, br, primr["indices"]).reshape(-1, 3)
    tri569 = idxr[569].tolist()
    assert tri569 == [3755, 3749, 3747], f"Unexpected row 569: {tri569}"
    for v in tri569:
        assert v not in PROTECTED_ROUGH
        pr[v, 0] += 0.8
    assert np.allclose(pr[PROTECTED_ROUGH], prot_before, atol=1e-6), "Protected rough vertex moved!"
    write_dense_acc(gr, br, primr["attributes"]["POSITION"], pr / 1000.0)
    print(f"rough row 569 {tri569} tucked +0.8 mm in x")

    # 2c. Smooth rough chin & philtrum vertex normals from film (strictly below nostril rim y < -49)
    nr = read_acc(gr, br, primr["attributes"]["NORMAL"])
    uv = read_acc(gr, br, primr["attributes"]["TEXCOORD_0"])
    part_r = read_acc(gr, br, primr["attributes"]["_PART"])

    vn_mask = (part_r == 0) & (
        ((np.abs(pr[:, 0]) < 44) & (pr[:, 1] > -132) & (pr[:, 1] < -83) & (pr[:, 2] > 20))
        | ((np.abs(pr[:, 0]) < 22) & (pr[:, 1] > -70) & (pr[:, 1] < -54) & (pr[:, 2] > 38))
    )
    dists, inds = tree_f.query(pr[vn_mask], k=4)
    w = 1.0 / np.maximum(dists, 1e-4)
    w /= w.sum(axis=1, keepdims=True)
    new_n = (nf_skin[inds] * w[:, :, None]).sum(axis=1)
    new_n /= np.maximum(np.linalg.norm(new_n, axis=1, keepdims=True), 1e-9)
    nr[vn_mask] = new_n
    write_dense_acc(gr, br, primr["attributes"]["NORMAL"], nr)
    print(f"rough chin/philtrum smooth NORMAL transferred to {int(vn_mask.sum())} verts")

    # 2d. Soften rough normalTexture (images[5]) on chin & under-nose UV regions ONLY (x < 512; hair x >= 512 untouched!)
    nt_mask = (part_r == 0) & (
        ((np.abs(pr[:, 0]) < 46) & (pr[:, 1] > -138) & (pr[:, 1] < -80) & (pr[:, 2] > 16))
        | ((np.abs(pr[:, 0]) < 28) & (pr[:, 1] > -72) & (pr[:, 1] < -30) & (pr[:, 2] > 30))
    )
    bv_n = gr["bufferViews"][gr["images"][5]["bufferView"]]
    off_n = bv_n.get("byteOffset", 0)
    orig_nrm = np.array(Image.open(io.BytesIO(br[off_n : off_n + bv_n["byteLength"]])).convert("RGB"), dtype=np.float32)
    H, W = orig_nrm.shape[:2]
    right_half_before = orig_nrm[:, W // 2 :, :].copy()

    m_img = Image.new("L", (W, H), 0)
    draw = ImageDraw.Draw(m_img)
    for a, b0, c in idxr[np.any(nt_mask[idxr], axis=1)]:
        pts = [(uv[v, 0] * W, uv[v, 1] * H) for v in (a, b0, c)]
        # Only touch skin half (x < W//2) and skip seam wraps
        if all(p[0] < W // 2 - 2 for p in pts):
            if max(p[0] for p in pts) - min(p[0] for p in pts) < 120 and max(p[1] for p in pts) - min(p[1] for p in pts) < 120:
                draw.polygon(pts, fill=255)
    uv_mask = np.clip(gaussian_filter(np.array(m_img, dtype=np.float32) / 255.0, sigma=3.0), 0.0, 1.0)
    uv_mask[:, W // 2 :] = 0.0  # hard guard: NEVER touch Step 2 hair normal right half

    flat = np.zeros_like(orig_nrm)
    flat[:, :, 0] = 128.0
    flat[:, :, 1] = 128.0
    flat[:, :, 2] = 255.0
    blurred = np.stack([gaussian_filter(orig_nrm[:, :, c], sigma=1.5) for c in range(3)], axis=-1)
    out_nrm = orig_nrm * (1.0 - uv_mask[:, :, None]) + (blurred * 0.15 + flat * 0.85) * uv_mask[:, :, None]
    out_u8 = np.clip(np.round(out_nrm), 0, 255).astype(np.uint8)
    out_u8[:, W // 2 :, :] = right_half_before.astype(np.uint8)  # exact bit-for-bit preserve Step 2 hair half

    buf = io.BytesIO()
    Image.fromarray(out_u8, "RGB").save(buf, format="PNG", optimize=True)
    new_png = buf.getvalue()
    while len(br) % 4:
        br.append(0)
    new_bv_idx = len(gr["bufferViews"])
    gr["bufferViews"].append({"buffer": 0, "byteOffset": len(br), "byteLength": len(new_png)})
    br.extend(new_png)
    gr["images"][5]["bufferView"] = new_bv_idx

    write_glb(ROUGH_GLB, gr, br)
    print(
        f"B1397 (8)(c) written: film={FILM_GLB.stat().st_size:,} B, rough={ROUGH_GLB.stat().st_size:,} B "
        f"| chin/nose uv_mask px={(uv_mask > 0.1).sum()}"
    )


if __name__ == "__main__":
    main()

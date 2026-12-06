#!/usr/bin/env python3
"""B1397 (1) / B1407 (5): Bind hair's builder's widened film L-A ear piece
(sal_ears.film.his.npz, 519,881 B, sha256 dafed1fc...ce608 + 3 tile PNGs)
onto public/models/sal/sal-head.film.glb:
1. Idle head rows 13335, 13336, 13321 (degenerate (v0, v0, v0)).
2. Update ear piece co (movedPoints: 853, 912, 2688), tri (changedRows: 2318, 4676..4679, 4683),
   uv (uvChangedPoints: 1301, 1303, 1304, 2688 -> v_glb = 0.25*v_npz + 0.75), normal (2688),
   and weld point 2688 (head idx 37209) to head point 7070 (copy morph deltas if any).
3. Patch ONLY the changed box (948,332)-(982,374) of the 2048x512 ear tile into the bottom
   quarter of sal_mended_albedo_film (2048x2048), sal_normal_film (1024x1024), and
   sal_mr_film (512x512 green channel).
"""
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image


REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ATT = Path("/home/user/.perplexity/attachments/54bb1e9478024737b8c76b24858cc880")
EAR_VERT_START = 34521
EAR_TRI_START = 46546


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


def acc_slice(g: dict, acc_idx: int):
    acc = g["accessors"][acc_idx]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    cnt = acc["count"]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        acc["componentType"]
    ]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    return off, cnt, nc, dt


def replace_image(g: dict, bd: bytearray, img_idx: int, new_bytes: bytes):
    while len(bd) % 4:
        bd.append(0)
    off = len(bd)
    bd.extend(new_bytes)
    bv_idx = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(new_bytes)})
    g["images"][img_idx]["bufferView"] = bv_idx


def main():
    d = np.load(ATT / "sal_ears.film.his.npz", allow_pickle=True)
    said = json.loads(str(d["said"]))
    s = float(said["frame"]["s"])
    t = np.array(said["frame"]["t"], dtype=np.float64)
    ear_co = (d["co"] * s + t).astype(np.float32)
    ear_no = d["no"].astype(np.float32)
    ear_uv = d["uv"].astype(np.float32)
    ear_tri = d["tri"].astype(np.int64)

    g, bd = load_glb(FILM_GLB)
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]

    pos_off, pos_cnt, _, pos_dt = acc_slice(g, prim["attributes"]["POSITION"])
    nrm_off, nrm_cnt, _, nrm_dt = acc_slice(g, prim["attributes"]["NORMAL"])
    uv_off, uv_cnt, _, uv_dt = acc_slice(g, prim["attributes"]["TEXCOORD_0"])
    idx_off, idx_cnt, _, idx_dt = acc_slice(g, prim["indices"])

    pos = np.frombuffer(bd, dtype=pos_dt, count=pos_cnt * 3, offset=pos_off).reshape(-1, 3).copy()
    nrm = np.frombuffer(bd, dtype=nrm_dt, count=nrm_cnt * 3, offset=nrm_off).reshape(-1, 3).copy()
    uv = np.frombuffer(bd, dtype=uv_dt, count=uv_cnt * 2, offset=uv_off).reshape(-1, 2).copy()
    idx = np.frombuffer(bd, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3).copy()

    # 1. Idle the 3 goesMore head rows (13335, 13336, 13321) matched by position
    goes_rows = [int(r) for r in d["goesMore"].tolist()]
    for r in goes_rows:
        idx[r] = [idx[r, 0], idx[r, 0], idx[r, 0]]

    # 2. Update movedPoints (co), normalChangedPoints (no), uvChangedPoints (uv), changedRows (tri)
    n_ear_v = len(ear_co)
    n_ear_t = len(ear_tri)
    moved_pts = [int(p) for p in d["movedPoints"].tolist()]
    for p in moved_pts:
        pos[EAR_VERT_START + p] = ear_co[p]
    # Enforce exact weld of standsAt [2688, 7070]
    for ear_p, head_p in d["standsAt"].tolist():
        pos[EAR_VERT_START + int(ear_p)] = pos[int(head_p)]
        nrm[EAR_VERT_START + int(ear_p)] = nrm[int(head_p)]
    for p in d["normalChangedPoints"].tolist():
        nrm[EAR_VERT_START + int(p)] = ear_no[int(p)]
    for p in d["uvChangedPoints"].tolist():
        uv[EAR_VERT_START + int(p), 0] = ear_uv[int(p), 0]
        uv[EAR_VERT_START + int(p), 1] = 0.25 * ear_uv[int(p), 1] + 0.75
    for r in d["changedRows"].tolist():
        idx[EAR_TRI_START + int(r)] = (ear_tri[int(r)] + EAR_VERT_START).astype(idx_dt)

    bd[pos_off : pos_off + pos.nbytes] = pos.tobytes()
    bd[nrm_off : nrm_off + nrm.nbytes] = nrm.tobytes()
    bd[uv_off : uv_off + uv.nbytes] = uv.tobytes()
    bd[idx_off : idx_off + idx.nbytes] = idx.tobytes()

    g["accessors"][prim["attributes"]["POSITION"]]["min"] = pos.min(axis=0).astype(float).tolist()
    g["accessors"][prim["attributes"]["POSITION"]]["max"] = pos.max(axis=0).astype(float).tolist()

    # 3. Patch changed box (948,332)-(982,374) of 2048x512 tile into bottom quarter of img[4], img[5], img[6]
    # Box with 2px margin: x0=946, y0=330, x1=984, y1=376
    bx0, by0, bx1, by1 = 946, 330, 984, 376
    col_tile = Image.open(ATT / "sal_ears.film.colour.png").convert("RGB")
    nrm_tile = Image.open(ATT / "sal_ears.film.normal.png").convert("RGB")
    rgh_tile = Image.open(ATT / "sal_ears.film.rough.png").convert("L")

    def read_img(i):
        bv = g["bufferViews"][g["images"][i]["bufferView"]]
        return Image.open(io.BytesIO(bd[bv["byteOffset"] : bv["byteOffset"] + bv["byteLength"]]))

    # img[4]: 2048x2048 albedo JPEG (ear tile is bottom strip y=1536..2048)
    im4 = read_img(4).convert("RGB")
    im4.paste(col_tile.crop((bx0, by0, bx1, by1)), (bx0, 1536 + by0))
    buf4 = io.BytesIO()
    im4.save(buf4, format="JPEG", quality=88, subsampling=0)
    replace_image(g, bd, 4, buf4.getvalue())

    # img[5]: 1024x1024 normal JPEG (ear tile is bottom strip y=768..1024, 0.5x scale)
    im5 = read_img(5).convert("RGB")
    nrm_crop = nrm_tile.crop((bx0, by0, bx1, by1)).resize(((bx1 - bx0) // 2, (by1 - by0) // 2), Image.LANCZOS)
    im5.paste(nrm_crop, (bx0 // 2, 768 + by0 // 2))
    buf5 = io.BytesIO()
    im5.save(buf5, format="JPEG", quality=88, subsampling=0)
    replace_image(g, bd, 5, buf5.getvalue())

    # img[6]: 512x512 MR PNG (ear tile is bottom strip y=384..512, 0.25x scale; G channel = roughness)
    im6 = read_img(6).convert("RGB")
    arr6 = np.array(im6)
    rgh_crop = np.array(rgh_tile.crop((bx0, by0, bx1, by1)).resize(((bx1 - bx0) // 4, (by1 - by0) // 4), Image.LANCZOS))
    ry0, rx0 = 384 + by0 // 4, bx0 // 4
    arr6[ry0 : ry0 + rgh_crop.shape[0], rx0 : rx0 + rgh_crop.shape[1], 1] = rgh_crop
    buf6 = io.BytesIO()
    Image.fromarray(arr6).save(buf6, format="PNG", optimize=True)
    replace_image(g, bd, 6, buf6.getvalue())

    write_glb(FILM_GLB, g, bd)
    sz = FILM_GLB.stat().st_size
    assert sz <= 9_500_000, f"Film GLB exceeded 9.5 MB cap: {sz:,} B"
    print(
        f"B1397 (1) bound widened film L-A ear piece: {sz:,} B | "
        f"idled rows={goes_rows} | moved={moved_pts} | changedRows={d['changedRows'].tolist()}"
    )


if __name__ == "__main__":
    main()

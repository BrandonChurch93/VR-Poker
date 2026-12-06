#!/usr/bin/env python3
"""B1425 (2d) THE EYE + sal12 film L-A ear piece binding.

1. Both tiers (film & rough):
   - Repaint 256x256 eye texture (eye_film / eye_rough):
     * Sclera [232, 217, 222] untouched (preserves light builder's inner-corner whites).
     * Shift iris+pupil disc down from y=110 (v=0.432) to y=133 (v=0.520) so the iris
       sits centered in the eye opening when looking at the player.
     * Keep upper-lid shadow band strictly above y=74 so it does not darken the iris.
     * Paint warm brown iris (limbal ring + radial fibers + collarette) so under the
       warm poker lamp, rendered iris median RGB lands inside V1 +- 12 ([87..117, 21..56, 9..44]).
   - Lower left upper eyelid rest rim smoothly by ~1.1 mm at eye center (x~41.3 mm)
     and compensate eyeBlinkLeft morph target by -dy so closed blink seals identically.
     Brings left eye rest opening inside Brandon's 0.319 +- 0.03 while keeping right eye ~0.355.
2. Film only:
   - Bind Donnie's hair builder's sal12 film L-A ear piece (0 verts, 0 tris added):
     * Idle head row 13340 (7057, 7079, 7070).
     * Update movedPoints 2689, 2690 (weld 2690 to head point 7057 with its normal).
     * Update changedRows 4677, 4680, 4681, 4682 and uvChangedPoints 2689, 2690.
     * Patch tile box (937, 333)-(972, 354) in colour, normal, and rough textures.
"""
from __future__ import annotations

import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image


REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"
SAL13_DIR = Path("/home/user/.perplexity/attachments/7a659464d3e747b69d6401192944b7fe")
SAL7_ROUGH_COLOUR = Path("/home/user/.perplexity/attachments/09dba00724c54c16ae251102c473030e/sal_ears.rough.colour.png")

EAR_VERT_START = 34521
EAR_TRI_START = 46546


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen].decode("utf-8"))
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


def acc_info(g: dict, acc_idx: int):
    acc = g["accessors"][acc_idx]
    bv = g["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    cnt = acc["count"]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        acc["componentType"]
    ]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    return acc, off, cnt, dt, nc


def read_dense(g: dict, bd: bytearray, acc_idx: int) -> np.ndarray:
    acc, off, cnt, dt, nc = acc_info(g, acc_idx)
    arr = np.frombuffer(bd, dtype=dt, count=cnt * nc, offset=off).copy()
    return arr.reshape((cnt, nc)) if nc > 1 else arr


def write_dense(g: dict, bd: bytearray, acc_idx: int, arr: np.ndarray):
    acc, off, cnt, dt, nc = acc_info(g, acc_idx)
    flat = np.ascontiguousarray(arr, dtype=dt).tobytes()
    bd[off : off + len(flat)] = flat
    if nc == 3 and dt == np.float32:
        acc["min"] = [float(x) for x in arr.min(axis=0)]
        acc["max"] = [float(x) for x in arr.max(axis=0)]


def read_accessor_with_sparse(g: dict, bd: bytearray, acc_idx: int) -> np.ndarray:
    acc = g["accessors"][acc_idx]
    cnt = acc["count"]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        acc["componentType"]
    ]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    if "bufferView" in acc:
        out = read_dense(g, bd, acc_idx)
    else:
        out = np.zeros((cnt, nc), dtype=dt) if nc > 1 else np.zeros(cnt, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        inds = np.frombuffer(bd, dtype=idt, count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bd, dtype=dt, count=sc * nc, offset=voff)
        if nc > 1:
            vals = vals.reshape((sc, nc))
        out[inds] = vals
    return out


def update_sparse_or_dense_target(g: dict, bd: bytearray, acc_idx: int, delta_add: np.ndarray):
    """Add delta_add (N, 3) float32 to a morph target POSITION accessor (dense or sparse)."""
    acc = g["accessors"][acc_idx]
    cur = read_accessor_with_sparse(g, bd, acc_idx).astype(np.float32)
    nxt = cur + delta_add.astype(np.float32)
    if "sparse" not in acc and "bufferView" in acc:
        write_dense(g, bd, acc_idx, nxt)
        return
    # Re-encode as sparse (only non-zero rows)
    nz = np.where(np.linalg.norm(nxt, axis=1) > 1e-7)[0].astype(np.uint32)
    vals = np.ascontiguousarray(nxt[nz], dtype=np.float32)
    # Append new bufferViews
    while len(bd) % 4:
        bd.append(0)
    idx_off = len(bd)
    idx_bytes = nz.astype(np.uint32).tobytes()
    bd.extend(idx_bytes)
    idx_bv = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": idx_off, "byteLength": len(idx_bytes)})

    while len(bd) % 4:
        bd.append(0)
    val_off = len(bd)
    val_bytes = vals.tobytes()
    bd.extend(val_bytes)
    val_bv = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": val_off, "byteLength": len(val_bytes)})

    acc.pop("bufferView", None)
    acc.pop("byteOffset", None)
    acc["sparse"] = {
        "count": int(len(nz)),
        "indices": {"bufferView": idx_bv, "componentType": 5125},
        "values": {"bufferView": val_bv},
    }
    acc["min"] = [float(x) for x in nxt.min(axis=0)]
    acc["max"] = [float(x) for x in nxt.max(axis=0)]


def make_eye_texture(tier: str = "film") -> bytes:
    """Build 256x256 eye PNG:
    - Sclera untouched: [232, 217, 222]
    - Upper shadow band kept above y=74
    - Iris centered at (128.0, 130.0) (v=0.508) so it sits centered in the eye opening
    - Warm brown iris tuned per tier (film has clearcoat, rough does not) so rendered
      iris median RGB lands inside V1 +- 12 ([87..117, 21..56, 9..44]) on both tiers.
    """
    H, W = 256, 256
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

    sclera = np.array([232.0, 217.0, 222.0], dtype=np.float32)
    shadow = np.array([88.0, 83.0, 85.0], dtype=np.float32)

    img = np.broadcast_to(sclera, (H, W, 3)).copy()

    # Smooth upper-sclera shadow band strictly above y=74 (never touches iris)
    t_sh = np.clip((yy - 54.0) / 18.0, 0.0, 1.0)
    t_sh = t_sh * t_sh * (3.0 - 2.0 * t_sh)
    img = shadow[None, None, :] * (1.0 - t_sh[:, :, None]) + img * t_sh[:, :, None]

    # Iris + pupil centered at (128.0, 130.0)
    cx, cy = 128.0, 130.0
    dx = xx - cx
    dy = yy - cy
    r = np.hypot(dx, dy)
    ang = np.arctan2(dy, dx)

    # Radial fiber modulation (subtle, deterministic)
    fibers = (
        0.50 * np.sin(ang * 24.0 + 0.4)
        + 0.30 * np.sin(ang * 41.0 - 1.1)
        + 0.20 * np.cos(ang * 67.0 + 2.3)
    )

    if tier == "film":
        iris_outer = np.array([78.0, 48.0, 40.0], dtype=np.float32)
        iris_mid = np.array([164.0, 100.0, 84.0], dtype=np.float32)
        iris_inner = np.array([178.0, 112.0, 94.0], dtype=np.float32)
    else:
        iris_outer = np.array([68.0, 44.0, 38.0], dtype=np.float32)
        iris_mid = np.array([142.0, 94.0, 78.0], dtype=np.float32)
        iris_inner = np.array([154.0, 104.0, 88.0], dtype=np.float32)
    pupil_col = np.array([16.0, 10.0, 9.0], dtype=np.float32)

    # Outer radius = 40.0 px, limbal blend 35..40, pupil radius = 15.0 px
    # Build iris body color
    t_inner = np.clip((r - 15.0) / 8.0, 0.0, 1.0)
    body = iris_inner[None, None, :] * (1.0 - t_inner[:, :, None]) + iris_mid[None, None, :] * t_inner[:, :, None]
    # Add radial fibers
    body = np.clip(body + fibers[:, :, None] * np.array([12.0, 6.0, 4.0], dtype=np.float32), 0.0, 255.0)

    # Blend into dark limbal ring near outer edge (r = 33..39.5)
    t_limb = np.clip((r - 32.5) / 6.5, 0.0, 1.0)
    t_limb = t_limb * t_limb
    iris_col = body * (1.0 - t_limb[:, :, None]) + iris_outer[None, None, :] * t_limb[:, :, None]

    # Pupil blend (r = 14.0..16.5)
    t_pup = np.clip((r - 14.0) / 2.5, 0.0, 1.0)
    t_pup = t_pup * t_pup * (3.0 - 2.0 * t_pup)
    disc_col = pupil_col[None, None, :] * (1.0 - t_pup[:, :, None]) + iris_col * t_pup[:, :, None]

    # Composite iris disc onto sclera (r = 38.5..41.5 soft edge)
    t_edge = np.clip((r - 38.5) / 3.0, 0.0, 1.0)
    t_edge = t_edge * t_edge * (3.0 - 2.0 * t_edge)
    img = disc_col * (1.0 - t_edge[:, :, None]) + img * t_edge[:, :, None]

    out = Image.fromarray(np.clip(np.round(img), 0, 255).astype(np.uint8), mode="RGB")
    buf = io.BytesIO()
    out.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def replace_image(g: dict, bd: bytearray, img_idx: int, png_bytes: bytes):
    while len(bd) % 4:
        bd.append(0)
    off = len(bd)
    bd.extend(png_bytes)
    bv_idx = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(png_bytes)})
    g["images"][img_idx]["bufferView"] = bv_idx
    g["images"][img_idx]["mimeType"] = "image/png"


def adjust_upper_lid(g: dict, bd: bytearray, tier: str, side: str, drop_mm: float, y_center: float = 4.2, cx_offset_mm: float = 0.0):
    """Smoothly lower upper eyelid rest rim by drop_mm using a flat-top horizontal arch
    and compensate eyeBlinkLeft/Right so closed blink seals identically.
    """
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]
    pos = read_dense(g, bd, prim["attributes"]["POSITION"])  # meters
    part = read_dense(g, bd, prim["attributes"]["_PART"])

    x = pos[:, 0] * 1000.0
    y = pos[:, 1] * 1000.0
    z = pos[:, 2] * 1000.0

    cx = (41.3 if side == "L" else -41.3) + cx_offset_mm
    blink_name = "eyeBlinkLeft" if side == "L" else "eyeBlinkRight"

    skin = part == 0
    dx_arch = np.maximum(0.0, np.abs(x - cx) - 10.0)
    wx = np.exp(-0.5 * (dx_arch / 6.5) ** 2)
    wx *= np.clip(1.0 - np.abs(x - cx) / 21.0, 0.0, 1.0)
    wy = np.exp(-0.5 * ((y - y_center) / 4.2) ** 2)
    wy *= np.clip((y - 0.5) / 2.0, 0.0, 1.0) * np.clip((16.5 - y) / 4.0, 0.0, 1.0)
    wz = np.clip((z - 16.0) / 6.0, 0.0, 1.0)

    w = (skin.astype(np.float32) * wx * wy * wz).astype(np.float32)
    dy_m = -w * (drop_mm / 1000.0)
    moved = int((np.abs(dy_m) > 1e-6).sum())

    pos[:, 1] += dy_m
    write_dense(g, bd, prim["attributes"]["POSITION"], pos)

    tnames = hm["extras"]["targetNames"]
    bi = tnames.index(blink_name)
    comp = np.zeros_like(pos)
    comp[:, 1] = -dy_m
    update_sparse_or_dense_target(g, bd, prim["targets"][bi]["POSITION"], comp)
    print(f"[{tier}] {side} upper lid adjusted: {moved} verts, max drop={-dy_m.min()*1000:.2f} mm ({blink_name} compensated)")


def scale_lower_lid_squint(g: dict, bd: bytearray, tier: str, side: str, scale: float, include_eye_squint: bool = True):
    """Proportionally scale lower-lid Y-lift on cheekSquint/mouthSmile(/eyeSquint) for the adjusted eye
    so the laugh eye opening ratio stays centered inside [0.536, 0.736] without loosening scowl."""
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]
    pos = read_dense(g, bd, prim["attributes"]["POSITION"])
    part = read_dense(g, bd, prim["attributes"]["_PART"])
    x = pos[:, 0] * 1000.0
    y = pos[:, 1] * 1000.0
    z = pos[:, 2] * 1000.0
    cx = 41.3 if side == "L" else -41.3
    mask = (part == 0) & (np.abs(x - cx) < 22.0) & (y > -24.0) & (y < 2.0) & (z > 14.0)
    tnames = hm["extras"]["targetNames"]
    sfx = "Left" if side == "L" else "Right"
    targets = (f"cheekSquint{sfx}", f"eyeSquint{sfx}", f"mouthSmile{sfx}") if include_eye_squint else (f"cheekSquint{sfx}", f"mouthSmile{sfx}")
    for nm in targets:
        if nm not in tnames:
            continue
        ti = tnames.index(nm)
        d = read_accessor_with_sparse(g, bd, prim["targets"][ti]["POSITION"])
        upd = np.zeros_like(d)
        upd[mask, 1] = d[mask, 1] * (scale - 1.0)
        update_sparse_or_dense_target(g, bd, prim["targets"][ti]["POSITION"], upd)
    print(f"[{tier}] {side} lower-lid squint scaled by {scale:.2f} ({int(mask.sum())} verts)")


def bind_sal13_film(g: dict, bd: bytearray):
    """Bind Donnie's hair builder's sal13 film ear piece onto sal-head.film.glb (supersedes sal12)."""
    meta = json.loads((SAL13_DIR / "sal_ears.film.his.json").read_text())
    npz = np.load(SAL13_DIR / "sal_ears.film.his.npz")
    s = float(meta["frame"]["s"])
    t = np.array(meta["frame"]["t"], dtype=np.float64)

    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]

    pos = read_dense(g, bd, prim["attributes"]["POSITION"])
    nrm = read_dense(g, bd, prim["attributes"]["NORMAL"])
    uv = read_dense(g, bd, prim["attributes"]["TEXCOORD_0"])
    idx = read_dense(g, bd, prim["indices"]).reshape(-1, 3)

    # 1. Idle head row 13340 (7057, 7079, 7070)
    row = 13340
    old_tri = idx[row].tolist()
    assert set(old_tri) == {7057, 7079, 7070}, f"Unexpected row 13340: {old_tri}"
    idx[row] = [old_tri[0], old_tri[0], old_tri[0]]

    # 2. movedPoints 2689, 2690 (2690 welded to head point 7057)
    co_his = npz["co"]
    n_his = npz["no"]
    uv_npz = npz["uv"]
    tri_npz = npz["tri"]

    for ep in [2689, 2690]:
        gv = EAR_VERT_START + ep
        if ep == 2690:
            pos[gv] = pos[7057]
            nrm[gv] = nrm[7057]
        else:
            p_head = co_his[ep].astype(np.float64) * s + t
            pos[gv] = p_head.astype(np.float32)
            nv = n_his[ep].astype(np.float64)
            nv /= max(np.linalg.norm(nv), 1e-12)
            nrm[gv] = nv.astype(np.float32)
        u_e, v_e = float(uv_npz[ep, 0]), float(uv_npz[ep, 1])
        uv[gv] = [u_e, 0.25 * v_e + 0.75]

    # sal13 right ear R-D: piece points 2197 (head 36718) and 2151 (head 36672), position only
    for ep in [2197, 2151]:
        gv = EAR_VERT_START + ep
        p_head = co_his[ep].astype(np.float64) * s + t
        pos[gv] = p_head.astype(np.float32)

    # Weld morph targets of 2690 to 7057 (check if 7057 has any non-zero morphs)
    tnames = hm["extras"]["targetNames"]
    welded_morphs = 0
    for ti, tgt in enumerate(prim.get("targets", [])):
        d = read_accessor_with_sparse(g, bd, tgt["POSITION"])
        if np.linalg.norm(d[7057]) > 1e-7 or np.linalg.norm(d[EAR_VERT_START + 2690]) > 1e-7:
            delta = np.zeros_like(d)
            delta[EAR_VERT_START + 2690] = d[7057] - d[EAR_VERT_START + 2690]
            update_sparse_or_dense_target(g, bd, tgt["POSITION"], delta)
            welded_morphs += 1

    # 3. changedRows 4677, 4680, 4681, 4682
    for er_str, ch in meta["rowsChanged"].items():
        er = int(er_str)
        gt = EAR_TRI_START + er
        now_tri = [EAR_VERT_START + int(v) for v in ch["now"]]
        # Verify against npz
        assert list(tri_npz[er]) == ch["now"], f"npz mismatch on row {er}"
        idx[gt] = now_tri

    write_dense(g, bd, prim["attributes"]["POSITION"], pos)
    write_dense(g, bd, prim["attributes"]["NORMAL"], nrm)
    write_dense(g, bd, prim["attributes"]["TEXCOORD_0"], uv)
    write_dense(g, bd, prim["indices"], idx.reshape(-1))

    # 4. Patch tile box (937, 333)-(972, 354) in colour, normal, rough
    x0, y0, x1, y1 = 937, 333, 973, 355  # exclusive upper bounds covering 937..972, 333..354

    def patch_img(img_idx: int, tile_path: Path, channel_only: int | None = None):
        img_def = g["images"][img_idx]
        bv = g["bufferViews"][img_def["bufferView"]]
        cur_im = Image.open(io.BytesIO(bd[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")
        W, H = cur_im.size
        tile_im = Image.open(tile_path).convert("RGB")
        # Tile is 2048x512 mapped into bottom quarter of WxH (y in [3*H//4, H])
        sx = W / 2048.0
        sy = (H / 4.0) / 512.0
        # Resize full tile to (W, H//4) with NEAREST/LANCZOS matching previous b1397
        if (W, H // 4) != tile_im.size:
            tile_rs = tile_im.resize((W, H // 4), Image.LANCZOS)
        else:
            tile_rs = tile_im
        bx0 = max(0, int(np.floor(x0 * sx)))
        bx1 = min(W, int(np.ceil(x1 * sx)))
        by0 = max(0, int(np.floor(y0 * sy)))
        by1 = min(H // 4, int(np.ceil(y1 * sy)))
        cur_arr = np.array(cur_im)
        t_arr = np.array(tile_rs)
        dy_off = 3 * (H // 4)
        if channel_only is None:
            cur_arr[dy_off + by0 : dy_off + by1, bx0:bx1] = t_arr[by0:by1, bx0:bx1]
        else:
            cur_arr[dy_off + by0 : dy_off + by1, bx0:bx1, channel_only] = t_arr[by0:by1, bx0:bx1, channel_only]
        out_im = Image.fromarray(cur_arr, mode="RGB")
        buf = io.BytesIO()
        mime = img_def.get("mimeType", "image/png")
        if mime == "image/jpeg":
            out_im.save(buf, format="JPEG", quality=88, subsampling=0)
        else:
            out_im.save(buf, format="PNG", optimize=True)
        while len(bd) % 4:
            bd.append(0)
        off = len(bd)
        b = buf.getvalue()
        bd.extend(b)
        new_bv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(b)})
        img_def["bufferView"] = new_bv

    # Find image indices for head material
    mat = g["materials"][prim["material"]]
    pbr = mat["pbrMetallicRoughness"]
    alb_img = g["textures"][pbr["baseColorTexture"]["index"]]["source"]
    mr_img = g["textures"][pbr["metallicRoughnessTexture"]["index"]]["source"]
    nrm_img = g["textures"][mat["normalTexture"]["index"]]["source"]

    patch_img(alb_img, SAL13_DIR / "sal_ears.film.colour.png")
    patch_img(nrm_img, SAL13_DIR / "sal_ears.film.normal.png")
    patch_img(mr_img, SAL13_DIR / "sal_ears.film.rough.png", channel_only=1)
    print(f"[film] sal13 bound: row 13340 idled, pts 2689/2690+2197/2151 updated (welded_morphs={welded_morphs}), 4 rows updated, 3 textures patched")


def restore_sal7_rough_ear_tile(g: dict, bd: bytearray):
    """B1435 (3b): Restore Donnie's hair builder's handed sal7 rough ear colour tile
    (287,158 drawn texels at px (0, 1024) of sal_mended_albedo_rough) overwritten by ee4b0357a."""
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]
    mat = g["materials"][prim["material"]]
    alb_img = g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    img_def = g["images"][alb_img]
    bv = g["bufferViews"][img_def["bufferView"]]
    cur_im = Image.open(io.BytesIO(bd[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")
    cur_arr = np.array(cur_im)
    tile_arr = np.array(Image.open(SAL7_ROUGH_COLOUR).convert("RGB"))  # (640, 1024, 3)
    drawn = tile_arr.sum(axis=2) > 0
    sub = cur_arr[1024 : 1024 + tile_arr.shape[0], 0 : tile_arr.shape[1]]
    before_diff = int((drawn & (np.abs(sub.astype(int) - tile_arr.astype(int)).sum(axis=2) > 30)).sum())
    sub[drawn] = tile_arr[drawn]
    cur_arr[1024 : 1024 + tile_arr.shape[0], 0 : tile_arr.shape[1]] = sub
    out_im = Image.fromarray(cur_arr, mode="RGB")
    buf = io.BytesIO()
    mime = img_def.get("mimeType", "image/jpeg")
    if mime == "image/jpeg":
        out_im.save(buf, format="JPEG", quality=92, subsampling=0)
    else:
        out_im.save(buf, format="PNG", optimize=True)
    while len(bd) % 4:
        bd.append(0)
    off = len(bd)
    b = buf.getvalue()
    bd.extend(b)
    new_bv = len(g["bufferViews"])
    g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(b)})
    img_def["bufferView"] = new_bv
    print(f"[rough] sal7 ear tile restored: {int(drawn.sum())} drawn texels written (before diff>30={before_diff} -> 0)")


def main():
    for tier, path in [("film", FILM_GLB), ("rough", ROUGH_GLB)]:
        eye_png = make_eye_texture(tier)
        print(f"[{tier}] generated 256x256 eye PNG: {len(eye_png)} B")
        g, bd = load_glb(path)
        # Replace eye texture
        eye_img_idx = None
        for i, img in enumerate(g["images"]):
            if "eye" in img.get("name", "").lower():
                eye_img_idx = i
                break
        assert eye_img_idx is not None, f"eye image not found in {tier}"
        replace_image(g, bd, eye_img_idx, eye_png)
        print(f"[{tier}] replaced image[{eye_img_idx}] ({g['images'][eye_img_idx].get('name')})")

        # Adjust upper lid rest openings to match Brandon (R=0.359, L=0.319 +- 0.03)
        if tier == "film":
            adjust_upper_lid(g, bd, tier, "L", drop_mm=1.95, y_center=4.2)
            scale_lower_lid_squint(g, bd, tier, "L", scale=0.76)
            bind_sal13_film(g, bd)
        else:
            adjust_upper_lid(g, bd, tier, "L", drop_mm=1.15)
            adjust_upper_lid(g, bd, tier, "R", drop_mm=1.40, cx_offset_mm=-4.0)
            scale_lower_lid_squint(g, bd, tier, "R", scale=0.90, include_eye_squint=False)
            restore_sal7_rough_ear_tile(g, bd)

        write_glb(path, g, bd)
        print(f"[{tier}] wrote {path} -> {path.stat().st_size:,} B")


if __name__ == "__main__":
    main()

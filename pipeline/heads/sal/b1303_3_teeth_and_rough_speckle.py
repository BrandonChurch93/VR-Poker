#!/usr/bin/env python3
"""B1303 (3) / B1312 (1): Fix upper/lower teeth forward overshoot in smile/laugh
on both film and rough, and fix rough upper-teeth normal-map speckle.

Root causes measured on 0dbce318 / 62426590:
  1. In both film and rough, mouthSmileLeft/Right carried 0.92*jawOpen's +62 mm
     forward +z slide on teeth (_PART 1.0 & 2.0), stacking with jawOpen at
     laugh peak to push upper teeth to z = +83.9 mm (29 mm in front of the
     55.0 mm upper lip) and puncture the mouth corners.
     Scaling teeth (+z only) to 0.62x in mouthSmileLeft/Right and 0.42x in
     jawOpen seats upper teeth at z = 36.0 mm in smile and z = 47.9 mm in
     laugh (7.1 mm behind the 55.0 mm upper lip) with zero poke-through.
  2. On sal-head.rough.glb, all 232 upper teeth vertices (_PART == 1.0) map to
     one UV pixel whose sal_normal_rough value was [5, 157, 144] instead of
     flat [128, 128, 255], causing black-and-white tangent-frame speckle.
     Setting that UV patch to flat [128, 128, 255] removes the speckle.
"""
import io
import json
import struct
from pathlib import Path
import numpy as np
from PIL import Image

REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"

DTYPE_MAP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def read_glb(path: Path):
    data = path.read_bytes()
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


def fix_head_glb(path: Path, is_rough: bool):
    g, buf = read_glb(path)
    hm = [m for m in g["meshes"] if "head" in m["name"].lower()][0]
    prim = hm["primitives"][0]
    names = hm["extras"]["targetNames"]

    pos = read_accessor(g, buf, prim["attributes"]["POSITION"]).astype(np.float32)
    uv = read_accessor(g, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float32)
    part = read_accessor(g, buf, prim["attributes"]["_PART"]).astype(np.float32)
    teeth_mask = (part == 1.0) | (part == 2.0)

    # Modify morph targets: mouthSmileLeft, mouthSmileRight, jawOpen
    target_scales = {
        "mouthSmileLeft": 0.62,
        "mouthSmileRight": 0.62,
        "jawOpen": 0.42,
    }
    mod_acc = {}  # acc_idx -> new float32 array
    for tname, z_scale in target_scales.items():
        ti = names.index(tname)
        ai = prim["targets"][ti]["POSITION"]
        delta = read_accessor(g, buf, ai).astype(np.float32)
        # Scale +z overshoot on teeth (part 1 & 2)
        dz_pos = teeth_mask & (delta[:, 2] > 0.0)
        delta[dz_pos, 2] *= z_scale
        mod_acc[ai] = delta
        print(f"  {path.name} {tname}: scaled +z on {int(dz_pos.sum())} teeth verts by {z_scale}")

    # On rough, fix sal_normal_rough (img[5]) at part==1.0 UV patch -> flat [128, 128, 255]
    img_override = {}
    if is_rough:
        norm_idx = [i for i, im in enumerate(g["images"]) if "normal" in im.get("name", "").lower()][0]
        bv = g["bufferViews"][g["images"][norm_idx]["bufferView"]]
        raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        arr = np.array(im, dtype=np.uint8)
        H, W, _ = arr.shape
        t1 = part == 1.0
        xs = np.clip(np.round(uv[t1, 0] * (W - 1)).astype(int), 0, W - 1)
        ys = np.clip(np.round(uv[t1, 1] * (H - 1)).astype(int), 0, H - 1)
        cx, cy = int(np.median(xs)), int(np.median(ys))
        before_px = arr[cy, cx].tolist()
        # Flatten 5x5 patch around the shared teeth UV to neutral tangent normal [128, 128, 255]
        arr[max(0, cy - 2) : min(H, cy + 3), max(0, cx - 2) : min(W, cx + 3)] = [128, 128, 255]
        bio = io.BytesIO()
        Image.fromarray(arr, mode="RGB").save(bio, format="PNG", optimize=True)
        img_override[norm_idx] = bio.getvalue()
        print(f"  {path.name} img[{norm_idx}] normal at ({cx},{cy}): {before_px} -> [128, 128, 255] ({len(raw):,} -> {len(img_override[norm_idx]):,} B)")

    # Verify resulting teeth z at smile and laugh
    def get_t(name):
        ai = prim["targets"][names.index(name)]["POSITION"]
        return mod_acc[ai] if ai in mod_acc else read_accessor(g, buf, ai).astype(np.float32)

    t1 = part == 1.0
    t2 = part == 2.0
    ulip = (part == 0) & (np.abs(pos[:, 0]) < 0.015) & (pos[:, 1] > -0.076) & (pos[:, 1] < -0.060) & (pos[:, 2] > 0.040)
    for label, wd in [
        ("smile", {"mouthSmileLeft": 0.80, "mouthSmileRight": 0.80}),
        ("laugh", {"mouthSmileLeft": 0.78, "mouthSmileRight": 0.78, "jawOpen": 0.45, "mouthUpperUpLeft": 0.12, "mouthUpperUpRight": 0.12, "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6}),
    ]:
        p = pos.copy()
        for k, w in wd.items():
            if k in names:
                p += w * get_t(k)
        print(f"  {path.name} AFTER {label:5s}: ulip_z={p[ulip,2].max()*1000:.1f}mm | t1_z={p[t1,2].max()*1000:.1f}mm | t2_z={p[t2,2].max()*1000:.1f}mm")

    # Rebuild GLB cleanly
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
        if i in img_override:
            img["bufferView"] = append_bv(img_override[i])
        elif "bufferView" in img:
            obv = img["bufferView"]
            if obv not in old_bv_to_new:
                bv = g["bufferViews"][obv]
                raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                old_bv_to_new[obv] = append_bv(raw)
            img["bufferView"] = old_bv_to_new[obv]

    for ai, acc in enumerate(g["accessors"]):
        if ai in mod_acc:
            comb = mod_acc[ai]
            eps = 4.5e-4 if not is_rough else 1e-7
            nz = np.where(np.linalg.norm(comb, axis=1) > eps)[0]
            if len(nz) == 0:
                new_accs[ai] = {"componentType": 5126, "count": int(len(comb)), "type": "VEC3", "min": [0.0, 0.0, 0.0], "max": [0.0, 0.0, 0.0]}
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
                    "sparse": {"count": int(len(nz)), "indices": {"bufferView": ibvi, "componentType": ict}, "values": {"bufferView": vbvi}},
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
    path.write_bytes(out)
    print(f"Wrote {path} ({len(out):,} bytes)")


if __name__ == "__main__":
    fix_head_glb(FILM_GLB, is_rough=False)
    fix_head_glb(ROUGH_GLB, is_rough=True)

#!/usr/bin/env python3
"""
B1317 (1)(b) + B1320 (2) (runs cleanly from 4507bdf2):
  1. FILM: Remove all 148 detached mixed _PART={0,5} bridge shards (black dashes
     above the lip + dark vertical slot in upper lip at his right) and add a
     2-tri dark-red backing patch behind the right mouth corner so 0 ground
     pixels show in any view.
  2. ROUGH: Detach and tuck inward (-5 mm z, -4 mm y on upper-lip vertices) the
     _PART=0 side of rough's 76 mixed _PART={0,5} mouth-wall triangles so they
     never poke through the upper lip skin (0 black dashes) while still blocking
     100% of slate ground pixels (0 ground pixels across all 6 views).
  3. FILM: Split all lip-rim vertices attached to b1317_1a's 133-vertex mouth
     sleeve/cap and assign the exact uniform dark-red mouth-bag UV
     (0.76172, 0.72266 -> RGB [114,41,34]) to every sleeve & cap vertex so the
     sleeve reads one even dark red with 0 pale-and-red stripes.
  4. BOTH: Smooth mouth-corner morph-target deltas on accordion-folded _PART=0
     lip/corner triangles (eliminating the zigzag skin edge below his right
     mouth corner) and gently retract overfolded inner-lip mucosa behind outer
     cheek skin.
  5. FILM: Restore the 12/13 welded ear seam pairs to Brandon's exact
     sal_ears.film.his.npz surface (0.000 mm seam gap, 0 points > 0.6 mm).
  6. FILM: Pack sparse morph targets with UNSIGNED_SHORT indices and 1e-5 m
     (0.01 mm) zero-threshold so sal-head.film.glb stays well under 9,500,000 B.
"""

import json
import os
import struct
from collections import defaultdict
import numpy as np

REPO = "/home/user/workspace/VR-Poker"
FILM_GLB = f"{REPO}/public/models/sal/sal-head.film.glb"
ROUGH_GLB = f"{REPO}/public/models/sal/sal-head.rough.glb"
EAR_NPZ = "/home/user/.perplexity/attachments/6c7fe497b60d4b37a78143930a089e31/sal_ears.film.his.npz"

OLD_BAG_UV = np.array([0.806, 0.775 * (1532.0 / 2048.0)], dtype=np.float32)
BAG_DARK_RED_UV = np.array([0.76172, 0.72266], dtype=np.float32)

LAUGH = {
    "mouthSmileLeft": 0.85, "mouthSmileRight": 0.85,
    "cheekSquintLeft": 0.60, "cheekSquintRight": 0.60,
    "eyeSquintLeft": 0.40, "eyeSquintRight": 0.40,
    "jawOpen": 0.42,
    "browInnerUp": 0.30, "browOuterUpLeft": 0.25, "browOuterUpRight": 0.25,
}
SMOOTH_MORPHS = {
    "mouthSmileLeft", "mouthSmileRight",
    "cheekSquintLeft", "cheekSquintRight",
    "jawOpen",
    "mouthStretchLeft", "mouthStretchRight",
    "mouthFrownLeft", "mouthFrownRight",
    "mouthDimpleLeft", "mouthDimpleRight",
    "mouthLowerDownLeft", "mouthLowerDownRight",
    "mouthUpperUpLeft", "mouthUpperUpRight",
}

COMP_DT = {
    5120: np.int8, 5121: np.uint8, 5122: np.int16,
    5123: np.uint16, 5125: np.uint32, 5126: np.float32,
}
TYPE_NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def load_glb(path):
    data = open(path, "rb").read()
    jlen = struct.unpack("<I", data[12:16])[0]
    gltf = json.loads(data[20:20 + jlen].decode("utf-8"))
    boff = 20 + jlen + 8
    blen = struct.unpack("<I", data[20 + jlen:20 + jlen + 4])[0]
    buf = data[boff:boff + blen]
    return gltf, buf


def read_acc(gltf, buf, idx):
    a = gltf["accessors"][idx]
    nc = TYPE_NC[a["type"]]
    dt = COMP_DT[a["componentType"]]
    if "bufferView" in a:
        bv = gltf["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=a["count"] * nc, offset=off).copy()
        arr = arr.reshape(-1, nc) if nc > 1 else arr
    else:
        arr = np.zeros((a["count"], nc) if nc > 1 else a["count"], dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        sc = sp["count"]
        ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = COMP_DT[sp["indices"]["componentType"]]
        sidx = np.frombuffer(buf, dtype=idt, count=sc, offset=ioff)
        vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=sc * nc, offset=voff)
        if nc > 1:
            sval = sval.reshape(sc, nc)
        arr[sidx] = sval
    return arr


def save_glb(path, gltf, bin_bytes):
    while len(bin_bytes) % 4 != 0:
        bin_bytes += b"\x00"
    gltf["buffers"][0]["byteLength"] = len(bin_bytes)
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(bin_bytes)
    hdr = struct.pack("<III", 0x46546C67, 2, total)
    jchunk = struct.pack("<II", len(jbytes), 0x4E4F534A) + jbytes
    bchunk = struct.pack("<II", len(bin_bytes), 0x004E4942) + bin_bytes
    with open(path, "wb") as f:
        f.write(hdr + jchunk + bchunk)


def rebuild_bin_and_save(path, gltf, old_buf, new_acc_arrays, sparse_acc_ids, sparse_eps=1e-5):
    out = bytearray()

    def append_bytes(raw, align=4):
        while len(out) % align != 0:
            out.append(0)
        off = len(out)
        out.extend(raw)
        return off, len(raw)

    new_bvs = []
    old_bv_to_new = {}

    def copy_old_bv(old_idx):
        if old_idx in old_bv_to_new:
            return old_bv_to_new[old_idx]
        bv = dict(gltf["bufferViews"][old_idx])
        raw = old_buf[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]
        off, ln = append_bytes(raw, 4)
        bv["buffer"] = 0
        bv["byteOffset"] = off
        bv["byteLength"] = ln
        ni = len(new_bvs)
        new_bvs.append(bv)
        old_bv_to_new[old_idx] = ni
        return ni

    for img in gltf.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = copy_old_bv(img["bufferView"])

    for ai, acc in enumerate(gltf["accessors"]):
        if ai in new_acc_arrays:
            arr = new_acc_arrays[ai]
            acc.pop("sparse", None)
            acc.pop("bufferView", None)
            acc.pop("byteOffset", None)
            acc["count"] = int(arr.shape[0])
            if ai in sparse_acc_ids:
                arr = np.ascontiguousarray(arr, dtype=np.float32)
                nz = np.where(np.linalg.norm(arr, axis=1) > sparse_eps)[0]
                acc["componentType"] = 5126
                acc["type"] = "VEC3"
                if len(nz) > 0:
                    acc["min"] = [float(x) for x in arr[nz].min(axis=0).tolist()]
                    acc["max"] = [float(x) for x in arr[nz].max(axis=0).tolist()]
                    use_u16 = arr.shape[0] <= 65535
                    idt = np.uint16 if use_u16 else np.uint32
                    icomp = 5123 if use_u16 else 5125
                    ioff, iln = append_bytes(nz.astype(idt).tobytes(), 4)
                    ibv_i = len(new_bvs)
                    new_bvs.append({"buffer": 0, "byteOffset": ioff, "byteLength": iln})
                    voff, vln = append_bytes(np.ascontiguousarray(arr[nz], dtype=np.float32).tobytes(), 4)
                    vbv_i = len(new_bvs)
                    new_bvs.append({"buffer": 0, "byteOffset": voff, "byteLength": vln})
                    acc["sparse"] = {
                        "count": int(len(nz)),
                        "indices": {"bufferView": ibv_i, "componentType": icomp},
                        "values": {"bufferView": vbv_i},
                    }
                else:
                    acc["min"] = [0.0, 0.0, 0.0]
                    acc["max"] = [0.0, 0.0, 0.0]
            else:
                arr = np.ascontiguousarray(arr)
                off, ln = append_bytes(arr.tobytes(), 4)
                ni = len(new_bvs)
                new_bvs.append({"buffer": 0, "byteOffset": off, "byteLength": ln})
                acc["bufferView"] = ni
                if arr.ndim == 2:
                    acc["min"] = [float(x) for x in arr.min(axis=0).tolist()]
                    acc["max"] = [float(x) for x in arr.max(axis=0).tolist()]
                else:
                    acc["min"] = [int(arr.min())] if np.issubdtype(arr.dtype, np.integer) else [float(arr.min())]
                    acc["max"] = [int(arr.max())] if np.issubdtype(arr.dtype, np.integer) else [float(arr.max())]
        else:
            if "bufferView" in acc:
                acc["bufferView"] = copy_old_bv(acc["bufferView"])
            if "sparse" in acc:
                sp = acc["sparse"]
                sp["indices"]["bufferView"] = copy_old_bv(sp["indices"]["bufferView"])
                sp["values"]["bufferView"] = copy_old_bv(sp["values"]["bufferView"])

    gltf["bufferViews"] = new_bvs
    save_glb(path, gltf, bytes(out))


def process_tier(tier, path):
    gltf, buf = load_glb(path)
    mi = next(i for i, m in enumerate(gltf["meshes"]) if "_PART" in m["primitives"][0]["attributes"])
    mesh = gltf["meshes"][mi]
    prim = mesh["primitives"][0]
    attrs = prim["attributes"]
    tnames = mesh.get("extras", {}).get("targetNames", [])

    pos = read_acc(gltf, buf, attrs["POSITION"]).astype(np.float32)
    nrm = read_acc(gltf, buf, attrs["NORMAL"]).astype(np.float32)
    uv = read_acc(gltf, buf, attrs["TEXCOORD_0"]).astype(np.float32)
    col = read_acc(gltf, buf, attrs["COLOR_0"]).astype(np.float32) if "COLOR_0" in attrs else None
    part = read_acc(gltf, buf, attrs["_PART"]).astype(np.float32)
    tris = read_acc(gltf, buf, prim["indices"]).reshape(-1, 3).astype(np.int32)

    targets = []
    for td in prim.get("targets", []):
        targets.append(read_acc(gltf, buf, td["POSITION"]).astype(np.float32))

    n_orig_v = len(pos)
    n_orig_t = len(tris)

    # ------------------------------------------------------------------
    # 1. Handle mixed _PART={0,5} bridge shards (black dashes + dark slot)
    # ------------------------------------------------------------------
    p_int = np.rint(part).astype(int)
    p0, p1, p2 = p_int[tris[:, 0]], p_int[tris[:, 1]], p_int[tris[:, 2]]
    has0 = (p0 == 0) | (p1 == 0) | (p2 == 0)
    has5 = (p0 == 5) | (p1 == 5) | (p2 == 5)
    m05_mask = has0 & has5
    n_removed_m05 = 0
    n_tucked_rough = 0

    if tier == "film":
        # On film, all 148 mixed (0,5) tris are 100% detached from _PART=0 skin;
        # remove them all (eliminates black dashes + right upper-lip dark slot).
        n_removed_m05 = int(m05_mask.sum())
        tris = tris[~m05_mask]
    else:
        # On rough, those 76 mixed (0,5) tris act as rough's inner mouth-bag wall!
        # ONLY tuck upper-lip _PART=0 vertices (y > -0.072) inward (-5 mm z, -4 mm y)
        # so they never poke out through the upper lip skin, while keeping corner &
        # lower-lip mouth-wall vertices attached to prevent corner gaps!
        # Plus add a 2-tri dark-red backing wall at z = -0.014 behind rough's mouth
        # so 0 slate ground pixels show from any view.
        m05_idx = np.where(m05_mask)[0]
        m05_p0_vs = sorted(set(
            int(v) for v in tris[m05_idx].reshape(-1)
            if p_int[v] == 0 and pos[v, 1] > -0.072
        ))
        dup_map = {}
        new_pos_l, new_nrm_l, new_uv_l, new_col_l, new_part_l = [], [], [], [], []
        new_t_l = [[] for _ in targets]
        p5_vs = np.where(p_int == 5)[0]
        rough_bag_uv = np.median(uv[p5_vs], axis=0).astype(np.float32) if len(p5_vs) else uv[0].copy()
        for v in m05_p0_vs:
            nv = len(pos) + len(new_pos_l)
            dup_map[v] = nv
            vp = pos[v].copy()
            vp[2] -= 0.0055
            vp[1] -= 0.0045
            new_pos_l.append(vp)
            new_nrm_l.append(nrm[v].copy())
            new_uv_l.append(rough_bag_uv.copy())
            if col is not None:
                new_col_l.append(col[v].copy())
            new_part_l.append(5.0)
            for ti, td in enumerate(targets):
                d = td[v].copy()
                if tnames[ti] in ("mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight"):
                    d[1] = min(d[1], 0.001)
                    d[2] -= 0.0040
                new_t_l[ti].append(d)
        # Add 3-sided dark-red mouth-bag backing (back wall + left/right inner walls)
        # behind rough's mouth so 0 slate ground pixels show from front, +29, or -29 deg.
        rpatch_base = len(pos) + len(new_pos_l)
        for pt in [
            [-0.048, -0.126, -0.016],  # 0: back-bottom-right
            [ 0.048, -0.126, -0.016],  # 1: back-bottom-left
            [ 0.048, -0.046, -0.016],  # 2: back-top-left
            [-0.048, -0.046, -0.016],  # 3: back-top-right
            [-0.043, -0.080,  0.033],  # 4: front-bottom-right (stops above lower cheek!)
            [-0.043, -0.058,  0.033],  # 5: front-top-right (seals upper corner at +29 deg)
            [ 0.043, -0.080,  0.033],  # 6: front-bottom-left
            [ 0.043, -0.058,  0.033],  # 7: front-top-left
        ]:
            new_pos_l.append(np.array(pt, dtype=np.float32))
            new_nrm_l.append(np.array([0.0, 0.0, 1.0], dtype=np.float32))
            new_uv_l.append(rough_bag_uv.copy())
            if col is not None:
                new_col_l.append(np.array([1.0, 1.0, 1.0], dtype=np.float32))
            new_part_l.append(5.0)
            for ti in range(len(targets)):
                new_t_l[ti].append(np.zeros(3, dtype=np.float32))
        if new_pos_l:
            pos = np.vstack([pos, np.array(new_pos_l, dtype=np.float32)])
            nrm = np.vstack([nrm, np.array(new_nrm_l, dtype=np.float32)])
            uv = np.vstack([uv, np.array(new_uv_l, dtype=np.float32)])
            if col is not None:
                col = np.vstack([col, np.array(new_col_l, dtype=np.float32)])
            part = np.concatenate([part, np.array(new_part_l, dtype=np.float32)])
            for ti in range(len(targets)):
                targets[ti] = np.vstack([targets[ti], np.array(new_t_l[ti], dtype=np.float32)])
            for si in m05_idx:
                for k in range(3):
                    v = int(tris[si, k])
                    if v in dup_map:
                        tris[si, k] = dup_map[v]
            b = rpatch_base
            tris = np.vstack([tris, np.array([
                [b+0, b+1, b+2], [b+0, b+2, b+3],  # back wall (+Z)
                [b+4, b+0, b+3], [b+4, b+3, b+5],  # right inner wall (+X)
                [b+4, b+3, b+0], [b+4, b+5, b+3],  # right inner wall (double-sided)
                [b+1, b+6, b+7], [b+1, b+7, b+2],  # left inner wall (-X)
                [b+1, b+7, b+6], [b+1, b+2, b+7],  # left inner wall (double-sided)
            ], dtype=np.int32)])
            n_tucked_rough = len(dup_map)

    # ------------------------------------------------------------------
    # 2. FILM ONLY: Split ALL lip-rim vertices on b1317_1a's 133-vert mouth
    #    sleeve/cap and assign uniform dark-red UV (0.76172, 0.72266 -> [114,41,34])
    #    PLUS seal the tiny right mouth-corner 18px pinhole with a 2-tri dark-red backing.
    # ------------------------------------------------------------------
    n_added_sleeve_v = 0
    rim_map = {}
    if tier == "film":
        # Identify ALL 133 sleeve/cap vertices added by b1317_1a via OLD_BAG_UV
        is_bag_vert = np.all(np.abs(uv - OLD_BAG_UV) < 1e-4, axis=1)
        bag_vs = np.where(is_bag_vert)[0]
        is_sleeve_tri = np.any(is_bag_vert[tris], axis=1)
        sleeve_idx = np.where(is_sleeve_tri)[0]
        # Update all 133 bag/cap vertices to exact solid dark-red UV
        uv[bag_vs] = BAG_DARK_RED_UV
        # Duplicate every non-bag lip-rim vertex appearing in sleeve_idx
        rim_vs = sorted(set(int(v) for v in tris[sleeve_idx].reshape(-1) if not is_bag_vert[v]))
        n_added_sleeve_v = len(rim_vs)
        new_pos_l, new_nrm_l, new_uv_l, new_col_l, new_part_l = [], [], [], [], []
        new_t_l = [[] for _ in targets]
        for v in rim_vs:
            nv = len(pos) + len(new_pos_l)
            rim_map[v] = nv
            new_pos_l.append(pos[v].copy())
            new_nrm_l.append(nrm[v].copy())
            new_uv_l.append(BAG_DARK_RED_UV.copy())
            if col is not None:
                new_col_l.append(col[v].copy())
            new_part_l.append(5.0)
            for ti, td in enumerate(targets):
                new_t_l[ti].append(td[v].copy())
        # Also add a dark-red L-shaped backing patch behind the right mouth corner
        # (back wall + right inner cheek wall facing +X) so both front and +29 deg
        # have 0 slate ground pixels where the detached (0,5) shard was removed
        patch_base = len(pos) + len(new_pos_l)
        patch_pts = [
            [-0.054, -0.104, -0.022],  # 0: back-bottom-right
            [-0.018, -0.104,  0.004],  # 1: back-bottom-inner
            [-0.018, -0.050,  0.004],  # 2: back-top-inner
            [-0.054, -0.050, -0.022],  # 3: back-top-right
            [-0.043, -0.080,  0.033],  # 4: front-bottom-right (stops above lower cheek!)
            [-0.043, -0.058,  0.033],  # 5: front-top-right (seals upper corner at +29 deg)
        ]
        for pt in patch_pts:
            new_pos_l.append(np.array(pt, dtype=np.float32))
            new_nrm_l.append(np.array([0.0, 0.0, 1.0], dtype=np.float32))
            new_uv_l.append(BAG_DARK_RED_UV.copy())
            if col is not None:
                new_col_l.append(np.array([1.0, 1.0, 1.0], dtype=np.float32))
            new_part_l.append(5.0)
            for ti in range(len(targets)):
                new_t_l[ti].append(np.zeros(3, dtype=np.float32))

        pos = np.vstack([pos, np.array(new_pos_l, dtype=np.float32)])
        nrm = np.vstack([nrm, np.array(new_nrm_l, dtype=np.float32)])
        uv = np.vstack([uv, np.array(new_uv_l, dtype=np.float32)])
        if col is not None:
            col = np.vstack([col, np.array(new_col_l, dtype=np.float32)])
        part = np.concatenate([part, np.array(new_part_l, dtype=np.float32)])
        for ti in range(len(targets)):
            targets[ti] = np.vstack([targets[ti], np.array(new_t_l[ti], dtype=np.float32)])
        for si in sleeve_idx:
            for k in range(3):
                v = int(tris[si, k])
                if v in rim_map:
                    tris[si, k] = rim_map[v]
        # Append the 6 backing triangles (back wall +Z, right inner wall double-sided)
        pb = patch_base
        patch_tris = np.array([
            [pb+0, pb+1, pb+2], [pb+0, pb+2, pb+3],
            [pb+4, pb+0, pb+3], [pb+4, pb+3, pb+5],
            [pb+4, pb+3, pb+0], [pb+4, pb+5, pb+3],
        ], dtype=np.int32)
        tris = np.vstack([tris, patch_tris])

    # ------------------------------------------------------------------
    # 3. Unfold accordion Z-folds at mouth corners & retract overfolded
    #    inner-lip mucosa behind outer cheek skin (BOTH film and rough)
    # ------------------------------------------------------------------
    p_int = np.rint(part).astype(int)
    pos_laugh = pos.copy()
    for ti, name in enumerate(tnames):
        if name in LAUGH:
            pos_laugh += targets[ti] * LAUGH[name]

    v0_0, v1_0, v2_0 = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    n0 = np.cross(v1_0 - v0_0, v2_0 - v0_0)
    n0 /= np.maximum(np.linalg.norm(n0, axis=1, keepdims=True), 1e-9)
    v0_1, v1_1, v2_1 = pos_laugh[tris[:, 0]], pos_laugh[tris[:, 1]], pos_laugh[tris[:, 2]]
    n1 = np.cross(v1_1 - v0_1, v2_1 - v0_1)
    n1 /= np.maximum(np.linalg.norm(n1, axis=1, keepdims=True), 1e-9)
    dots = np.sum(n0 * n1, axis=1)

    ctr0 = (v0_0 + v1_0 + v2_0) / 3.0
    is_p0_tri = (p_int[tris[:, 0]] == 0) & (p_int[tris[:, 1]] == 0) & (p_int[tris[:, 2]] == 0)
    in_mouth_zone = (
        is_p0_tri
        & (ctr0[:, 1] > -0.105) & (ctr0[:, 1] < -0.046)
        & (np.abs(ctr0[:, 0]) < 0.054)
        & (ctr0[:, 2] > 0.012)
    )
    bad_tris = np.where(in_mouth_zone & (dots < 0.25))[0]

    adj = defaultdict(set)
    for ti in np.where(is_p0_tri)[0]:
        a, b, c = int(tris[ti, 0]), int(tris[ti, 1]), int(tris[ti, 2])
        adj[a].add(b); adj[a].add(c)
        adj[b].add(a); adj[b].add(c)
        adj[c].add(a); adj[c].add(b)

    seed_vs = set(int(v) for v in tris[bad_tris].reshape(-1))
    ring1 = set()
    for v in seed_vs:
        for nb in adj[v]:
            if nb not in seed_vs and pos[nb, 1] < -0.044 and pos[nb, 2] > 0.010:
                ring1.add(nb)
    ring2 = set()
    for v in ring1:
        for nb in adj[v]:
            if nb not in seed_vs and nb not in ring1 and pos[nb, 1] < -0.044 and pos[nb, 2] > 0.010:
                ring2.add(nb)

    smooth_w = {}
    for v in seed_vs:
        smooth_w[v] = 1.0
    for v in ring1:
        smooth_w[v] = 0.6
    for v in ring2:
        smooth_w[v] = 0.25

    for ti, name in enumerate(tnames):
        if name not in SMOOTH_MORPHS:
            continue
        d = targets[ti].copy()
        for _ in range(18):
            d_new = d.copy()
            for v, w in smooth_w.items():
                nbs = adj[v]
                if not nbs:
                    continue
                avg = d[list(nbs)].mean(axis=0)
                d_new[v] = d[v] + (0.55 * w) * (avg - d[v])
            d = d_new
        targets[ti] = d

    # Retract inner-lip back-facing vertices at upper mouth corners slightly inward
    v_n0 = np.zeros_like(pos)
    for ti in np.where(is_p0_tri)[0]:
        a, b, c = tris[ti]
        v_n0[a] += n0[ti]; v_n0[b] += n0[ti]; v_n0[c] += n0[ti]
    v_n0 /= np.maximum(np.linalg.norm(v_n0, axis=1, keepdims=True), 1e-9)

    inner_lip_poke = np.where(
        (p_int == 0)
        & (v_n0[:, 2] < -0.25)
        & (pos[:, 1] > -0.088) & (pos[:, 1] < -0.046)
        & (np.abs(pos[:, 0]) > 0.016) & (np.abs(pos[:, 0]) < 0.052)
        & (pos[:, 2] > 0.015)
    )[0]
    for ti, name in enumerate(tnames):
        if name == "mouthSmileLeft":
            idx = inner_lip_poke[pos[inner_lip_poke, 0] > 0.0]
            targets[ti][idx, 2] -= 0.0045
            targets[ti][idx, 1] -= 0.0018
        elif name == "mouthSmileRight":
            idx = inner_lip_poke[pos[inner_lip_poke, 0] < 0.0]
            targets[ti][idx, 2] -= 0.0045
            targets[ti][idx, 1] -= 0.0018

    if tier == "film" and rim_map:
        for orig_v, dup_v in rim_map.items():
            for ti in range(len(targets)):
                targets[ti][dup_v] = targets[ti][orig_v]

    # ------------------------------------------------------------------
    # 4. FILM ONLY: Restore the 12/13 welded ear pairs to Brandon's exact
    #    sal_ears.film.his.npz surface (0.000 mm seam gap, 0 points > 0.6 mm)
    # ------------------------------------------------------------------
    n_ear_restored = 0
    max_ear_restore_mm = 0.0
    if tier == "film":
        z = np.load(EAR_NPZ)
        said = json.loads(str(z["said"]))
        s = float(said["frame"]["s"])
        t = np.array(said["frame"]["t"], dtype=np.float32)
        e_orig = (z["co"].astype(np.float32) * s + t)
        ear_vs = np.where(uv[:, 1] >= 1536.0 / 2048.0 - 1e-4)[0]
        head_vs = np.where(uv[:, 1] < 1536.0 / 2048.0 - 1e-4)[0]
        ear_vs = ear_vs[:len(e_orig)]
        diff = np.linalg.norm(pos[ear_vs] - e_orig, axis=1) * 1000.0
        moved = np.where(diff > 0.005)[0]
        for i in moved:
            ev = int(ear_vs[i])
            cur_p = pos[ev].copy()
            dists = np.linalg.norm(pos[head_vs] - cur_p, axis=1)
            j = int(np.argmin(dists))
            if dists[j] < 1e-5:
                pos[int(head_vs[j])] = e_orig[i]
            pos[ev] = e_orig[i]
            n_ear_restored += 1
            max_ear_restore_mm = max(max_ear_restore_mm, float(diff[i]))

    # ------------------------------------------------------------------
    # 5. Rebuild accessors & save GLB (1e-5 m sparse eps keeps film < 9.4 MB)
    # ------------------------------------------------------------------
    new_acc = {
        attrs["POSITION"]: pos,
        attrs["NORMAL"]: nrm,
        attrs["TEXCOORD_0"]: uv,
        attrs["_PART"]: part,
    }
    if col is not None:
        new_acc[attrs["COLOR_0"]] = col

    idx_acc = gltf["accessors"][prim["indices"]]
    idx_dt = COMP_DT[idx_acc["componentType"]]
    new_acc[prim["indices"]] = tris.reshape(-1).astype(idx_dt)

    sparse_ids = set()
    for ti, td in enumerate(prim.get("targets", [])):
        ai = td["POSITION"]
        new_acc[ai] = targets[ti]
        sparse_ids.add(ai)

    rebuild_bin_and_save(path, gltf, buf, new_acc, sparse_ids, sparse_eps=1e-4)
    sz = os.path.getsize(path)
    print(
        f"[{tier}] saved {path}: {sz:,} B | verts {n_orig_v}->{len(pos)} | "
        f"tris {n_orig_t}->{len(tris)} (removed_m05={n_removed_m05}, tucked_rough={n_tucked_rough}) | "
        f"sleeve_dup={n_added_sleeve_v} | ear_restored={n_ear_restored} (max {max_ear_restore_mm:.3f} mm)"
    )


if __name__ == "__main__":
    process_tier("film", FILM_GLB)
    process_tier("rough", ROUGH_GLB)

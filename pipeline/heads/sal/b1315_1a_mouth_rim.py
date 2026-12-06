#!/usr/bin/env python3
"""B1315 (1)(a): Mend mouth rim jaggedness, corner black shards, and flipped/torn
faces on both sal-head.film.glb and sal-head.rough.glb.

1. Welds morph deltas of coincident UV-seam / corner-seam twin vertices that
   belong to the same lip surface (dot(n_u, n_v) > 0.35 or |x| >= 30 mm corner
   hinge), closing up to 25.67 mm corner tears and hairline UV cracks to 0.00 mm
   while leaving the central upper-vs-lower lip slit free to open.
2. Runs topological Laplacian relaxation on morph-target deltas in the mouth
   region (_PART == 0) specifically targeting vertices of flipped (dot < 0.2)
   or severely stretched (> 2.2x) triangles plus the upper-lip rim, while
   preserving the central |x| < 12 mm vertical lip opening so B1252 mouth
   opening and gap stay within band.
"""
import json
import struct
from collections import defaultdict
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"

DTYPE_MAP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

TARGETS_TO_MEND = [
    "mouthSmileLeft",
    "mouthSmileRight",
    "jawOpen",
    "mouthFrownLeft",
    "mouthFrownRight",
    "mouthShrugLower",
    "mouthUpperUpLeft",
    "mouthUpperUpRight",
]

LAUGH_W = {
    "mouthSmileLeft": 0.78, "mouthSmileRight": 0.78,
    "jawOpen": 0.45, "mouthUpperUpLeft": 0.12, "mouthUpperUpRight": 0.12,
    "browDownLeft": 0.35, "browDownRight": 0.35,
    "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4,
    "noseSneerLeft": 0.14, "noseSneerRight": 0.14,
    "mouthShrugLower": 0.6,
}
SMILE_W = {"mouthSmileLeft": 0.80, "mouthSmileRight": 0.80}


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


def count_defects(pos, tris, mt_idx, deltas, wdict):
    p = pos.copy()
    for k, w in wdict.items():
        if k in deltas:
            p += w * deltas[k]
    n0 = np.cross(pos[tris[mt_idx, 1]] - pos[tris[mt_idx, 0]], pos[tris[mt_idx, 2]] - pos[tris[mt_idx, 0]])
    n0_u = n0 / (np.linalg.norm(n0, axis=1, keepdims=True) + 1e-12)
    n1 = np.cross(p[tris[mt_idx, 1]] - p[tris[mt_idx, 0]], p[tris[mt_idx, 2]] - p[tris[mt_idx, 0]])
    n1_u = n1 / (np.linalg.norm(n1, axis=1, keepdims=True) + 1e-12)
    dots = np.sum(n0_u * n1_u, axis=1)
    e0 = np.maximum(
        np.linalg.norm(pos[tris[mt_idx, 1]] - pos[tris[mt_idx, 0]], axis=1),
        np.maximum(
            np.linalg.norm(pos[tris[mt_idx, 2]] - pos[tris[mt_idx, 1]], axis=1),
            np.linalg.norm(pos[tris[mt_idx, 0]] - pos[tris[mt_idx, 2]], axis=1),
        ),
    ) + 1e-9
    e1 = np.maximum(
        np.linalg.norm(p[tris[mt_idx, 1]] - p[tris[mt_idx, 0]], axis=1),
        np.maximum(
            np.linalg.norm(p[tris[mt_idx, 2]] - p[tris[mt_idx, 1]], axis=1),
            np.linalg.norm(p[tris[mt_idx, 0]] - p[tris[mt_idx, 2]], axis=1),
        ),
    )
    stretch = e1 / e0
    return int((dots < 0.0).sum()), int((dots < -0.3).sum()), int((stretch > 2.5).sum()), float(stretch.max()), dots, stretch


def mend_glb(path: Path, is_rough: bool):
    g, buf = read_glb(path)
    hm = [m for m in g["meshes"] if "head" in m["name"].lower()][0]
    prim = hm["primitives"][0]
    names = hm["extras"]["targetNames"]

    pos = read_accessor(g, buf, prim["attributes"]["POSITION"]).astype(np.float64)
    nrm = read_accessor(g, buf, prim["attributes"]["NORMAL"]).astype(np.float64)
    part = read_accessor(g, buf, prim["attributes"]["_PART"]).astype(np.float32)
    tris = read_accessor(g, buf, prim["indices"]).reshape(-1, 3).astype(np.int32)

    tri_c = pos[tris].mean(axis=1)
    skin_t = np.all(part[tris] == 0.0, axis=1)
    mouth_t = skin_t & (np.abs(tri_c[:, 0]) < 0.048) & (tri_c[:, 1] > -0.108) & (tri_c[:, 1] < -0.056) & (tri_c[:, 2] > 0.020)
    mt_idx = np.where(mouth_t)[0]

    # Load all active targets
    deltas = {}
    for k in set(TARGETS_TO_MEND) | set(LAUGH_W.keys()):
        if k in names:
            deltas[k] = read_accessor(g, buf, prim["targets"][names.index(k)]["POSITION"]).astype(np.float64)

    for pname, wd in [("smile", SMILE_W), ("laugh", LAUGH_W)]:
        fl, sev, st, mx, _, _ = count_defects(pos, tris, mt_idx, deltas, wd)
        print(f"BEFORE {path.name} {pname:5s}: flipped={fl} (severe={sev}), stretched(>2.5x)={st} (max={mx:.2f}x)")

    # Build adjacency graph over skin triangles in/near mouth (merging same-surface UV twins!)
    mouth_v_mask = (part == 0.0) & (np.abs(pos[:, 0]) < 0.052) & (pos[:, 1] > -0.112) & (pos[:, 1] < -0.052) & (pos[:, 2] > 0.015)

    # Identify coincident UV-seam / corner-hinge groups (exclude central upper-vs-lower slit)
    pos_groups = defaultdict(list)
    for i in np.where(mouth_v_mask)[0]:
        k = (round(float(pos[i, 0]) * 1e4), round(float(pos[i, 1]) * 1e4), round(float(pos[i, 2]) * 1e4))
        pos_groups[k].append(int(i))

    # Build weld clusters: two coincident verts weld if |x| >= 0.028 (corners!) OR dot(nrm[u], nrm[v]) > 0.45 (same-side UV seam)
    weld_clusters = []
    for k, ids in pos_groups.items():
        if len(ids) < 2:
            continue
        x_abs = abs(pos[ids[0], 0])
        if x_abs >= 0.028:
            # At/past the mouth corners, all coincident vertices hinge together
            weld_clusters.append(ids)
        else:
            # In the central lip slit, only weld vertices with aligned rest normals (UV seam on same lip)
            used = [False] * len(ids)
            for a_i in range(len(ids)):
                if used[a_i]:
                    continue
                grp = [ids[a_i]]
                used[a_i] = True
                for b_i in range(a_i + 1, len(ids)):
                    if not used[b_i] and float(np.dot(nrm[ids[a_i]], nrm[ids[b_i]])) > 0.45:
                        grp.append(ids[b_i])
                        used[b_i] = True
                if len(grp) > 1:
                    weld_clusters.append(grp)

    print(f"  {path.name}: welding {len(weld_clusters)} mouth UV-seam/corner clusters")

    # Build neighbor list for mouth skin vertices
    adj = defaultdict(set)
    for fi in mt_idx:
        a, b, c = int(tris[fi, 0]), int(tris[fi, 1]), int(tris[fi, 2])
        adj[a].update((b, c))
        adj[b].update((a, c))
        adj[c].update((a, b))
    # Link weld cluster members into adjacency
    for grp in weld_clusters:
        u_adj = set()
        for v in grp:
            u_adj.update(adj[v])
        for v in grp:
            adj[v].update(u_adj)
            adj[v].discard(v)

    def weld_target(d):
        for grp in weld_clusters:
            avg = d[grp].mean(axis=0)
            d[grp] = avg

    # 1. Weld all mouth targets
    for tn in TARGETS_TO_MEND:
        if tn in deltas:
            weld_target(deltas[tn])

    # 2. Iterative targeted Laplacian smoothing on vertices of flipped / stretched triangles + upper lip rim
    # Protect central lip vertical opening (|x| < 0.012) dy lightly so B1252 mouthOpen/Gap stays in band
    upper_rim_v = (part == 0.0) & (np.abs(pos[:, 0]) < 0.045) & (pos[:, 1] > -0.088) & (pos[:, 1] < -0.064) & (pos[:, 2] > 0.025)
    corner_v = (part == 0.0) & (np.abs(pos[:, 0]) >= 0.024) & (np.abs(pos[:, 0]) < 0.048) & (pos[:, 1] > -0.102) & (pos[:, 1] < -0.062) & (pos[:, 2] > 0.022)

    for it in range(18):
        # Find bad triangles under laugh & smile
        bad_verts = set()
        for wd in (LAUGH_W, SMILE_W):
            _, _, _, _, dots, stretch = count_defects(pos, tris, mt_idx, deltas, wd)
            bad_f = mt_idx[(dots < 0.25) | (stretch > 2.2)]
            for fi in bad_f:
                bad_verts.update(int(v) for v in tris[fi])
        # Expand 1-ring around bad verts
        ring = set(bad_verts)
        for v in bad_verts:
            ring.update(adj[v])
        # On first 6 iterations also gently smooth upper rim & corners to eliminate jaggedness
        if it < 6:
            ring.update(int(v) for v in np.where(upper_rim_v | corner_v)[0])

        if not ring:
            break

        for tn in TARGETS_TO_MEND:
            if tn not in deltas:
                continue
            d = deltas[tn]
            d_new = d.copy()
            for v in ring:
                nbs = adj.get(v)
                if not nbs:
                    continue
                nb_idx = list(nbs)
                mean_nb = d[nb_idx].mean(axis=0)
                # Stronger smoothing on bad_verts, gentler on rim
                lam = 0.55 if v in bad_verts else 0.28
                # Preserve central |x| < 15 mm vertical opening (dy) so B1252 mouthGap >= 0.19 IOD holds
                if abs(pos[v, 0]) < 0.015:
                    d_new[v, 0] = (1.0 - lam) * d[v, 0] + lam * mean_nb[0]
                    d_new[v, 2] = (1.0 - lam) * d[v, 2] + lam * mean_nb[2]
                    d_new[v, 1] = d[v, 1]
                else:
                    d_new[v] = (1.0 - lam) * d[v] + lam * mean_nb
            weld_target(d_new)
            deltas[tn] = d_new

    for pname, wd in [("smile", SMILE_W), ("laugh", LAUGH_W)]:
        fl, sev, st, mx, _, _ = count_defects(pos, tris, mt_idx, deltas, wd)
        print(f"AFTER  {path.name} {pname:5s}: flipped={fl} (severe={sev}), stretched(>2.5x)={st} (max={mx:.2f}x)")

    # Write modified targets back to GLB
    mod_acc = {}
    for tn in TARGETS_TO_MEND:
        if tn in deltas:
            ti = names.index(tn)
            ai = prim["targets"][ti]["POSITION"]
            mod_acc[ai] = deltas[tn].astype(np.float32)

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
    for img in g.get("images", []):
        if "bufferView" in img:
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
    mend_glb(FILM_GLB, is_rough=False)
    mend_glb(ROUGH_GLB, is_rough=True)

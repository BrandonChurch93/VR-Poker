#!/usr/bin/env python3
"""
B1372 (4) second step: Pull head's own under-lobe standoff vertices on
public/models/sal/sal-head.rough.glb onto Brandon's skin surface (P.npy, kind==1):

- Right lobe: v=3732 (17.12 mm -> 0.00 mm), v=3737 (4.32 mm -> 0.00 mm),
  v=3738 (6.21 mm -> 0.00 mm), bringing all three corners of triangle
  (3732, 3731, 3759) within 0.30 mm of Brandon's surface (<= 0.6 mm bar).
  Note: the 25.54 mm edge (3731, 3759) itself is a straight chord between two
  welded ear-rim vertices already within 0.30 mm of Brandon's surface; its
  2.05 mm chord sag cannot be split further at 0 extra triangles (14,000 cap).
- Left lobe: welded point v=3778 + its coincident ear vertex glb=6429 (ear_idx 369)
  moved together (10.38 mm -> 0.00 mm, 0.000 mm weld gap), plus immediate under-lobe
  jaw neighbors v=3785 (5.72 mm -> 0.00 mm), v=3784 (11.46 mm -> 0.00 mm), and
  v=3782 (1.15 mm -> 0.00 mm).

Recomputes smooth area-weighted vertex normals for the moved head vertices (leaving
ear vertex 6429's normal synced with its ear face normals) and leaves 0 extra tris,
0 extra verts, 0 extra draws, and all morphs & UVs untouched.
"""
import json
import struct
import numpy as np
from scipy.spatial import cKDTree

GLB_PATH = "/home/user/workspace/VR-Poker/public/models/sal/sal-head.rough.glb"
HIS_P_PATH = "/tmp/brandon_sal/his_sal/P.npy"
HIS_K_PATH = "/tmp/brandon_sal/his_sal/kinds.npy"
META_PATH = "/home/user/.perplexity/attachments/09dba00724c54c16ae251102c473030e/sal_ears.rough.his.json"

RIGHT_MOVE = [3732, 3737, 3738]
LEFT_MOVE = [3778, 3782, 3785]
WELD_PAIRS = [(3778, 6429)]  # (head_v, ear_glb_v)


def main():
    meta = json.load(open(META_PATH))
    s = float(meta["frame"]["s"])
    t = np.array(meta["frame"]["t"], dtype=np.float64)
    P_his = np.load(HIS_P_PATH).astype(np.float64)
    kinds = np.load(HIS_K_PATH)
    P_skin = P_his[kinds == 1] * s + t
    tree_skin = cKDTree(P_skin)

    raw = bytearray(open(GLB_PATH, "rb").read())
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    bin_off = 20 + jlen + 8

    prim = None
    for m in g["meshes"]:
        p = m["primitives"][0]
        if g["accessors"][p["attributes"]["POSITION"]]["count"] > 5000:
            prim = p
            break
    assert prim is not None

    def acc_slice(acc_idx):
        acc = g["accessors"][acc_idx]
        bv = g["bufferViews"][acc["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        cnt = acc["count"]
        dt = {
            5120: np.int8,
            5121: np.uint8,
            5122: np.int16,
            5123: np.uint16,
            5125: np.uint32,
            5126: np.float32,
        }[acc["componentType"]]
        nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
        return off, cnt, nc, dt

    pos_off, pos_cnt, _, pos_dt = acc_slice(prim["attributes"]["POSITION"])
    nrm_off, nrm_cnt, _, nrm_dt = acc_slice(prim["attributes"]["NORMAL"])
    idx_off, idx_cnt, _, idx_dt = acc_slice(prim["indices"])

    pos = np.frombuffer(raw, dtype=pos_dt, count=pos_cnt * 3, offset=pos_off).reshape(-1, 3).copy()
    nrm = np.frombuffer(raw, dtype=nrm_dt, count=nrm_cnt * 3, offset=nrm_off).reshape(-1, 3).copy()
    idx = np.frombuffer(raw, dtype=idx_dt, count=idx_cnt, offset=idx_off).reshape(-1, 3).copy()

    # Verify welded pairs carry identical deltas in every morph target
    all_move = set(RIGHT_MOVE + LEFT_MOVE + [e for _, e in WELD_PAIRS])
    for ti, tgt in enumerate(prim.get("targets", [])):
        acc = g["accessors"][tgt["POSITION"]]
        if "sparse" in acc:
            sp = acc["sparse"]
            ibv = g["bufferViews"][sp["indices"]["bufferView"]]
            ioff = bin_off + ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
            idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
            sidx = np.frombuffer(raw, dtype=idt, count=sp["count"], offset=ioff)
            vbv = g["bufferViews"][sp["values"]["bufferView"]]
            voff = bin_off + vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
            sval = np.frombuffer(raw, dtype=np.float32, count=sp["count"] * 3, offset=voff).reshape(-1, 3)
            smap = {int(k): sval[i] for i, k in enumerate(sidx)}
            for hv, ev in WELD_PAIRS:
                dh = smap.get(hv, np.zeros(3, dtype=np.float32))
                de = smap.get(ev, np.zeros(3, dtype=np.float32))
                assert np.linalg.norm(dh - de) < 1e-4, f"Target {ti} weld delta mismatch ({hv},{ev}): {dh} vs {de}"

    # Report BEFORE & snap each vertex to nearest_skin
    print("[B1372-4 lobes] snapping head vertices to Brandon's skin surface (P_skin):")
    for v in RIGHT_MOVE + LEFT_MOVE:
        p0 = pos[v].astype(np.float64)
        d0, nn = tree_skin.query(p0)
        p1 = P_skin[nn]
        pos[v] = p1.astype(np.float32)
        d1, _ = tree_skin.query(pos[v].astype(np.float64))
        print(f"  v={v}: {d0*1000:.2f} mm -> {d1*1000:.3f} mm | {p0.round(5)} -> {p1.round(5)}")

    # Sync welded ear twins
    for hv, ev in WELD_PAIRS:
        pos[ev] = pos[hv]
        gap = np.linalg.norm(pos[ev] - pos[hv]) * 1000.0
        print(f"  welded pair ({hv}, {ev}): gap={gap:.4f} mm")

    # Recompute smooth area-weighted normals for moved vertices
    p64 = pos.astype(np.float64)
    v0 = p64[idx[:, 0]]
    v1 = p64[idx[:, 1]]
    v2 = p64[idx[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)  # area-weighted face normals
    for v in sorted(all_move):
        mask = (idx[:, 0] == v) | (idx[:, 1] == v) | (idx[:, 2] == v)
        acc_n = fn[mask].sum(axis=0)
        ln = np.linalg.norm(acc_n)
        if ln > 1e-12:
            nrm[v] = (acc_n / ln).astype(np.float32)

    # Check triangle (3732, 3731, 3759) summary
    tri_r = [3732, 3731, 3759]
    ds_v = [tree_skin.query(pos[v].astype(np.float64))[0] * 1000.0 for v in tri_r]
    cen_d = tree_skin.query(pos[tri_r].astype(np.float64).mean(axis=0))[0] * 1000.0
    ts = np.linspace(0, 1, 9)
    e_pts = (1 - ts)[:, None] * pos[3731].astype(np.float64) + ts[:, None] * pos[3759].astype(np.float64)
    e_max = tree_skin.query(e_pts)[0].max() * 1000.0
    print(f"  Right tri (3732,3731,3759) AFTER: verts_mm={[round(x,3) for x in ds_v]}, centroid_mm={cen_d:.2f}, edge(3731-3759)_max_mm={e_max:.2f}")

    # Write in-place
    raw[pos_off : pos_off + pos.nbytes] = pos.tobytes()
    raw[nrm_off : nrm_off + nrm.nbytes] = nrm.tobytes()
    pos_acc = g["accessors"][prim["attributes"]["POSITION"]]
    assert all(pos.min(axis=0)[k] >= pos_acc["min"][k] - 1e-6 for k in range(3))
    assert all(pos.max(axis=0)[k] <= pos_acc["max"][k] + 1e-6 for k in range(3))

    with open(GLB_PATH, "wb") as f:
        f.write(raw)
    print(f"[B1372-4 lobes] wrote {GLB_PATH} ({len(raw):,} B)")


if __name__ == "__main__":
    main()

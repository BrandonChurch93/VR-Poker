#!/usr/bin/env python3
"""B1287 (1) & (4): Thin sal-head.rough.glb under 13,500 tris and <= 8,000 head vertices.

Uses QEM half-edge collapse (u -> v) with:
  - Strict manifold link condition (|N(u) & N(v)| == 2)
  - Strict normal-flip rejection (dot(n_old, n_new) > 0.35)
  - Frozen protected regions on head.001:
      * open boundaries and UV-seam twin vertices
      * nose bridge (B1258 (4)(d))
      * eyes and eyelids (B1252)
      * mouth and lips (B1252)
      * rough ear cut region and weld vertices (B1287 (4))
  - Light QEM decimation on eyeball_L.001, eyeball_R.001 (front iris frozen)
    and cigar.001 (boundaries and UV seams frozen).
  - cigar_3 (clay_ember) kept separate for scene.sal.pbr-and-budget.test.ts compliance.
  - All 68 morph targets, attributes, textures, and material names preserved.
"""
import heapq
import json
import struct
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"
ROUGH_EAR_NPZ = Path("/home/user/.perplexity/attachments/d35660a2981947eb9c599aaf3cf21a2b/sal_ears.rough.his.npz")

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
        stride = bv.get("byteStride", 0)
        if stride and stride != np.dtype(dt).itemsize * nc:
            raw = np.frombuffer(buf, dtype=np.uint8, count=count * stride, offset=off).reshape(count, stride)
            arr = np.frombuffer(raw[:, : np.dtype(dt).itemsize * nc].tobytes(), dtype=dt).copy()
        else:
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


def qem_half_edge_decimate(pos: np.ndarray, tris: np.ndarray, protected: np.ndarray, target_tris: int, max_cost: float = 1e-4):
    """QEM half-edge collapse u -> v where u is NOT protected."""
    n_verts = len(pos)
    pos64 = pos.astype(np.float64)

    # Build vertex quadrics Q (n_verts, 4, 4)
    Q = np.zeros((n_verts, 4, 4), dtype=np.float64)
    p0 = pos64[tris[:, 0]]
    p1 = pos64[tris[:, 1]]
    p2 = pos64[tris[:, 2]]
    n = np.cross(p1 - p0, p2 - p0)
    nlen = np.linalg.norm(n, axis=1, keepdims=True)
    valid = nlen[:, 0] > 1e-12
    n_unit = np.zeros_like(n)
    n_unit[valid] = n[valid] / nlen[valid]
    d = -np.sum(n_unit * p0, axis=1)
    planes = np.concatenate([n_unit, d[:, None]], axis=1)  # (F, 4)
    # Outer product per face
    Kp = planes[:, :, None] * planes[:, None, :]  # (F, 4, 4)
    for k in range(3):
        np.add.at(Q, tris[:, k], Kp)

    # Active faces & adjacency
    faces = [list(map(int, t)) for t in tris]
    face_alive = [True] * len(faces)
    vert_faces = [set() for _ in range(n_verts)]
    vert_neighbors = [set() for _ in range(n_verts)]
    for fi, (a, b, c) in enumerate(faces):
        vert_faces[a].add(fi)
        vert_faces[b].add(fi)
        vert_faces[c].add(fi)
        vert_neighbors[a].update((b, c))
        vert_neighbors[b].update((a, c))
        vert_neighbors[c].update((a, b))

    vert_alive = [True] * n_verts
    vert_ver = [0] * n_verts

    def eval_cost(u, v):
        # Cost of collapsing u -> v (position stays at pos64[v])
        q_sum = Q[u] + Q[v]
        pv = np.array([pos64[v, 0], pos64[v, 1], pos64[v, 2], 1.0])
        qem = float(pv @ q_sum @ pv)
        if qem < 0.0:
            qem = 0.0
        # Slight edge-length penalty to keep triangles regular
        elen2 = float(np.sum((pos64[u] - pos64[v]) ** 2))
        return qem + 1e-4 * elen2

    heap = []
    for u in range(n_verts):
        if protected[u]:
            continue
        for v in vert_neighbors[u]:
            heapq.heappush(heap, (eval_cost(u, v), u, v, 0, 0))

    alive_tris = len(faces)
    collapses = 0

    while alive_tris > target_tris and heap:
        cost, u, v, vu, vv = heapq.heappop(heap)
        if cost > max_cost:
            break
        if not vert_alive[u] or not vert_alive[v]:
            continue
        if protected[u]:
            continue
        if vert_ver[u] != vu or vert_ver[v] != vv:
            continue
        if v not in vert_neighbors[u]:
            continue

        # Manifold link condition: exactly 2 common neighbors
        common = vert_neighbors[u] & vert_neighbors[v]
        if len(common) != 2:
            continue

        # Check normal flip on all faces incident to u that do NOT contain v
        flip = False
        for fi in vert_faces[u]:
            if not face_alive[fi]:
                continue
            a, b, c = faces[fi]
            if v == a or v == b or v == c:
                continue
            # Old normal
            old_n = np.cross(pos64[b] - pos64[a], pos64[c] - pos64[a])
            old_l = np.linalg.norm(old_n)
            if old_l < 1e-14:
                continue
            na = v if a == u else a
            nb = v if b == u else b
            nc = v if c == u else c
            new_n = np.cross(pos64[nb] - pos64[na], pos64[nc] - pos64[na])
            new_l = np.linalg.norm(new_n)
            if new_l < 1e-14:
                flip = True
                break
            if float(np.dot(old_n, new_n)) / (old_l * new_l) < 0.35:
                flip = True
                break
        if flip:
            continue

        # Perform half-edge collapse u -> v
        vert_alive[u] = False
        Q[v] = Q[v] + Q[u]
        vert_ver[v] += 1

        u_faces = list(vert_faces[u])
        u_neighbors = list(vert_neighbors[u])
        for fi in u_faces:
            if not face_alive[fi]:
                continue
            a, b, c = faces[fi]
            if v == a or v == b or v == c:
                face_alive[fi] = False
                alive_tris -= 1
                vert_faces[a].discard(fi)
                vert_faces[b].discard(fi)
                vert_faces[c].discard(fi)
            else:
                if a == u:
                    faces[fi][0] = v
                elif b == u:
                    faces[fi][1] = v
                else:
                    faces[fi][2] = v
                vert_faces[v].add(fi)
        vert_faces[u].clear()

        # Update neighbor sets
        for w in u_neighbors:
            vert_neighbors[w].discard(u)
            if w != v:
                vert_neighbors[w].add(v)
                vert_neighbors[v].add(w)
                vert_ver[w] += 1
        vert_neighbors[u].clear()
        collapses += 1

        # Push updated candidate edges around v
        affected = [v] + list(vert_neighbors[v])
        for x in affected:
            if not vert_alive[x]:
                continue
            vx = vert_ver[x]
            if not protected[x]:
                for y in vert_neighbors[x]:
                    if vert_alive[y]:
                        heapq.heappush(heap, (eval_cost(x, y), x, y, vx, vert_ver[y]))
            for y in vert_neighbors[x]:
                if vert_alive[y] and not protected[y]:
                    heapq.heappush(heap, (eval_cost(y, x), y, x, vert_ver[y], vx))

    # Build compacted vertex index map
    kept_old = np.array([i for i in range(n_verts) if vert_alive[i]], dtype=np.int32)
    old_to_new = np.full(n_verts, -1, dtype=np.int32)
    old_to_new[kept_old] = np.arange(len(kept_old), dtype=np.int32)

    new_tris = []
    for fi, alive in enumerate(face_alive):
        if alive:
            a, b, c = faces[fi]
            na, nb, nc = int(old_to_new[a]), int(old_to_new[b]), int(old_to_new[c])
            if na != nb and nb != nc and nc != na:
                new_tris.append((na, nb, nc))
    new_tris = np.array(new_tris, dtype=np.uint32)
    return kept_old, old_to_new, new_tris, collapses


def boundary_and_seam_mask(pos: np.ndarray, tris: np.ndarray):
    prot = np.zeros(len(pos), dtype=bool)
    ec = Counter()
    for a, b, c in tris:
        for u, v in ((int(a), int(b)), (int(b), int(c)), (int(c), int(a))):
            ec[(min(u, v), max(u, v))] += 1
    for (u, v), cnt in ec.items():
        if cnt != 2:
            prot[u] = True
            prot[v] = True
    pkeys = Counter((round(float(p[0]) * 1e5), round(float(p[1]) * 1e5), round(float(p[2]) * 1e5)) for p in pos)
    for i, p in enumerate(pos):
        if pkeys[(round(float(p[0]) * 1e5), round(float(p[1]) * 1e5), round(float(p[2]) * 1e5))] > 1:
            prot[i] = True
    return prot


def main():
    g, buf = read_glb(ROUGH_GLB)
    npz = np.load(ROUGH_EAR_NPZ)
    rough_weld_pts = sorted(set(int(x) for x in npz["weld"] if x >= 0))

    # Track per-mesh decimation maps: mesh_idx -> (kept_old, old_to_new, new_tris)
    mesh_dec = {}
    total_before = 0
    total_after = 0

    for mi, m in enumerate(g["meshes"]):
        name = m["name"]
        prim = m["primitives"][0]
        pos = read_accessor(g, buf, prim["attributes"]["POSITION"])
        tris = read_accessor(g, buf, prim["indices"]).reshape(-1, 3)
        total_before += len(tris)

        if "head" in name.lower():
            prot = boundary_and_seam_mask(pos, tris)
            # Nose bridge (B1258 (4)(d))
            prot |= (np.abs(pos[:, 0]) < 0.025) & (pos[:, 1] > -0.055) & (pos[:, 1] < 0.025) & (pos[:, 2] > 0.035)
            # Eyes & eyelids (B1252)
            prot |= (np.abs(pos[:, 0]) > 0.012) & (np.abs(pos[:, 0]) < 0.064) & (pos[:, 1] > -0.018) & (pos[:, 1] < 0.028) & (pos[:, 2] > 0.012)
            # Mouth & lips (B1252)
            prot |= (np.abs(pos[:, 0]) < 0.048) & (pos[:, 1] > -0.105) & (pos[:, 1] < -0.055) & (pos[:, 2] > 0.018)
            # Rough ear cut region & weld points (B1287 (4))
            ear_box = (np.abs(pos[:, 0]) > 0.068) & (pos[:, 1] > -0.080) & (pos[:, 1] < 0.040) & (pos[:, 2] > -0.155) & (pos[:, 2] < -0.045)
            prot |= ear_box
            for wp in rough_weld_pts:
                if wp < len(prot):
                    prot[wp] = True
            kept_old, old_to_new, new_tris, cols = qem_half_edge_decimate(pos, tris, prot, target_tris=11200, max_cost=5e-4)
            # Verify all rough ear weld points survived
            survived_weld = sum(1 for wp in rough_weld_pts if old_to_new[wp] >= 0)
            ear_edge_pts = int(ear_box.sum())
            print(f"{name}: {len(pos)}->{len(kept_old)} verts, {len(tris)}->{len(new_tris)} tris (collapses={cols}), rough_weld_survived={survived_weld}/{len(rough_weld_pts)}, ear_box_pts_preserved={ear_edge_pts}")
            mesh_dec[mi] = (kept_old, old_to_new, new_tris)
            total_after += len(new_tris)
        elif "eyeball" in name.lower():
            prot = boundary_and_seam_mask(pos, tris)
            # Freeze front iris hemisphere
            z_med = float(np.median(pos[:, 2]))
            prot |= pos[:, 2] > (z_med + 0.004)
            kept_old, old_to_new, new_tris, cols = qem_half_edge_decimate(pos, tris, prot, target_tris=460, max_cost=1e-3)
            print(f"{name}: {len(pos)}->{len(kept_old)} verts, {len(tris)}->{len(new_tris)} tris (collapses={cols})")
            mesh_dec[mi] = (kept_old, old_to_new, new_tris)
            total_after += len(new_tris)
        elif name == "cigar.001":
            prot = boundary_and_seam_mask(pos, tris)
            kept_old, old_to_new, new_tris, cols = qem_half_edge_decimate(pos, tris, prot, target_tris=520, max_cost=1e-3)
            print(f"{name}: {len(pos)}->{len(kept_old)} verts, {len(tris)}->{len(new_tris)} tris (collapses={cols})")
            mesh_dec[mi] = (kept_old, old_to_new, new_tris)
            total_after += len(new_tris)
        else:
            print(f"{name}: untouched ({len(pos)} verts, {len(tris)} tris)")
            total_after += len(tris)

    print(f"TOTAL rough head: {total_before} -> {total_after} tris (draws={len(g['meshes'])})")

    # Rebuild GLB cleanly: preserve images/other bufferViews, replace decimated mesh accessors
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

    # Copy image bufferViews first
    old_bv_to_new = {}
    for img in g.get("images", []):
        if "bufferView" in img:
            obv = img["bufferView"]
            if obv not in old_bv_to_new:
                bv = g["bufferViews"][obv]
                raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                old_bv_to_new[obv] = append_bv(raw)
            img["bufferView"] = old_bv_to_new[obv]

    # Map each accessor to its owning mesh_idx (if any)
    acc_mesh = {}
    acc_role = {}
    for mi, m in enumerate(g["meshes"]):
        prim = m["primitives"][0]
        acc_mesh[prim["indices"]] = mi
        acc_role[prim["indices"]] = "INDEX"
        for k, ai in prim["attributes"].items():
            acc_mesh[ai] = mi
            acc_role[ai] = f"ATTR:{k}"
        for ti, t in enumerate(prim.get("targets", [])):
            for k, ai in t.items():
                acc_mesh[ai] = mi
                acc_role[ai] = f"TARGET:{ti}:{k}"

    for ai, acc in enumerate(g["accessors"]):
        mi = acc_mesh.get(ai)
        role = acc_role.get(ai)
        if mi in mesh_dec:
            kept_old, old_to_new, new_tris = mesh_dec[mi]
            if role == "INDEX":
                flat = new_tris.reshape(-1)
                if len(kept_old) < 65536:
                    arr = flat.astype(np.uint16)
                    ct = 5123
                else:
                    arr = flat.astype(np.uint32)
                    ct = 5125
                bvi = append_bv(arr.tobytes(), target=34963)
                new_accs[ai] = {
                    "bufferView": bvi,
                    "componentType": ct,
                    "count": int(len(arr)),
                    "type": "SCALAR",
                    "min": [int(arr.min())],
                    "max": [int(arr.max())],
                }
            elif role.startswith("ATTR:"):
                arr = read_accessor(g, buf, ai)[kept_old]
                ct = acc["componentType"]
                dt = DTYPE_MAP[ct]
                arr = np.ascontiguousarray(arr, dtype=dt)
                bvi = append_bv(arr.tobytes(), target=34962)
                na = {
                    "bufferView": bvi,
                    "componentType": ct,
                    "count": int(len(arr)),
                    "type": acc["type"],
                }
                if acc.get("normalized"):
                    na["normalized"] = True
                if role == "ATTR:POSITION":
                    na["min"] = [float(x) for x in arr.min(axis=0)]
                    na["max"] = [float(x) for x in arr.max(axis=0)]
                new_accs[ai] = na
            elif role.startswith("TARGET:"):
                arr = read_accessor(g, buf, ai)[kept_old].astype(np.float32)
                # Store sparse if < 35% non-zero
                nz = np.where(np.any(np.abs(arr) > 1e-7, axis=1))[0]
                if len(nz) == 0:
                    new_accs[ai] = {
                        "componentType": 5126,
                        "count": int(len(arr)),
                        "type": "VEC3",
                        "min": [0.0, 0.0, 0.0],
                        "max": [0.0, 0.0, 0.0],
                    }
                elif len(nz) < len(arr) * 0.45:
                    idt = np.uint16 if len(arr) < 65536 else np.uint32
                    ict = 5123 if len(arr) < 65536 else 5125
                    ibvi = append_bv(nz.astype(idt).tobytes())
                    vals = np.ascontiguousarray(arr[nz], dtype=np.float32)
                    vbvi = append_bv(vals.tobytes())
                    new_accs[ai] = {
                        "componentType": 5126,
                        "count": int(len(arr)),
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
                    vals = np.ascontiguousarray(arr, dtype=np.float32)
                    bvi = append_bv(vals.tobytes())
                    new_accs[ai] = {
                        "bufferView": bvi,
                        "componentType": 5126,
                        "count": int(len(arr)),
                        "type": "VEC3",
                        "min": [float(x) for x in vals.min(axis=0)],
                        "max": [float(x) for x in vals.max(axis=0)],
                    }
        else:
            # Copy untouched accessor cleanly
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
    ROUGH_GLB.write_bytes(out)
    print(f"Wrote {ROUGH_GLB} ({len(out):,} bytes)")


if __name__ == "__main__":
    main()

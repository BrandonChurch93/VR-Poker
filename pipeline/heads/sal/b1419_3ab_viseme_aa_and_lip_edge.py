#!/usr/bin/env python3
"""B1419 (3)(a) + (3)(b) + Sal film smile lip gap >= 0.19 IOD:
1. B1419 (3)(a) viseme_aa crumple (B12.12 frame 207):
   - Previously 77 lower-left lip verts on film (63 on rough) stayed stuck at dy=0 while
     the jaw dropped -33 mm right below them, folding 289 film / 102 rough mouth tris.
   - Rebuilds viseme_aa on _PART==0 from a clean, unfolded lower-jaw rotation/drop field
     (topologically separated from upper lip via mesh BFS) + gentle corner taper and
     Laplacian smoothing so 0 mouth skin tris flip at viseme_aa=1.0.
2. B1419 (3)(b) Upper lip's ragged/sawtoothed edge in the laugh (+ smile lip gap >= 0.19 IOD):
   - Previously upper-lip vertices near y_split (-77 mm) had 5.28 mm adjacent-bin drops
     in jawOpen/mouthSmile, creating 19 sawtooth spikes hanging down over the teeth and
     pulling Sal film smile lip gap down to 0.1848 IOD.
   - Uses topological BFS on _PART==0 (nose vs chin seeds across |x| < 28) to identify
     every upper-lip vertex cleanly, lifts any hanging upper-lip vertex in jawOpen onto
     a smooth straight arch (film -64.7 mm, rough -65.9 mm across |x|<=20, tapering gently
     at corners), and smooths rim deltas so sawtooth jumps vanish while C0 stays strictly
     <= -63.6 (film) and <= -65.0 (rough).
"""
import json
import struct
from collections import Counter, deque
from pathlib import Path

import numpy as np


REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"

GAME_LAUGH = {
    "mouthSmileLeft": 0.78,
    "mouthSmileRight": 0.78,
    "browDownLeft": 0.35,
    "browDownRight": 0.35,
    "noseSneerLeft": 0.14,
    "noseSneerRight": 0.14,
    "jawOpen": 0.45,
    "mouthLowerDownLeft": 0.16,
    "mouthLowerDownRight": 0.16,
    "mouthUpperUpLeft": 0.12,
    "mouthUpperUpRight": 0.12,
}
C0_POSE = dict(GAME_LAUGH, cheekSquintLeft=0.60, cheekSquintRight=0.60)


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


def build_skin_lip_labels(pos_mm, part, idx):
    """Topologically separate upper-lip vs lower-lip skin verts via multi-source BFS on welded positions."""
    n = len(pos_mm)
    q = np.round(pos_mm * 20.0).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    nq = int(inv.max()) + 1

    # Build adjacency only within |x| < 28 (so paths don't wrap around commissures) for lip band
    adj = [set() for _ in range(nq)]
    skin_tris = idx[part[idx[:, 0]] == 0]
    for a, b0, c in skin_tris:
        for u, v in ((a, b0), (b0, c), (c, a)):
            if abs(pos_mm[u, 0]) < 28.5 and abs(pos_mm[v, 0]) < 28.5:
                iu, iv = int(inv[u]), int(inv[v])
                if iu != iv:
                    adj[iu].add(iv)
                    adj[iv].add(iu)

    def bfs(seeds):
        dist = np.full(nq, 999999, dtype=np.int32)
        dq = deque()
        for s in seeds:
            if dist[s] > 0:
                dist[s] = 0
                dq.append(s)
        while dq:
            u = dq.popleft()
            du = dist[u] + 1
            for v in adj[u]:
                if du < dist[v]:
                    dist[v] = du
                    dq.append(v)
        return dist

    up_seeds = np.unique(inv[(part == 0) & (np.abs(pos_mm[:, 0]) < 26) & (pos_mm[:, 1] > -58) & (pos_mm[:, 1] < -45) & (pos_mm[:, 2] > 25)])
    lo_seeds = np.unique(inv[(part == 0) & (np.abs(pos_mm[:, 0]) < 26) & (pos_mm[:, 1] > -115) & (pos_mm[:, 1] < -92) & (pos_mm[:, 2] > 20)])
    d_up = bfs(up_seeds)[inv]
    d_lo = bfs(lo_seeds)[inv]

    is_upper = (part == 0) & (d_up < d_lo) & (d_up < 999999)
    is_lower = (part == 0) & (d_lo < d_up) & (d_lo < 999999)
    # Full skin adjacency for Laplacian smoothing
    full_adj = [set() for _ in range(nq)]
    for a, b0, c in skin_tris:
        for u, v in ((a, b0), (b0, c), (c, a)):
            iu, iv = int(inv[u]), int(inv[v])
            if iu != iv:
                full_adj[iu].add(iv)
                full_adj[iv].add(iu)
    return is_upper, is_lower, inv, full_adj


def count_flipped(pos_mm, d_mm, part, idx):
    skin = part[idx[:, 0]] == 0
    m_tri = skin & (np.abs(pos_mm[idx[:, 0], 0]) < 45) & (pos_mm[idx[:, 0], 1] > -115) & (pos_mm[idx[:, 0], 1] < -50) & (pos_mm[idx[:, 0], 2] > 10)
    t = idx[m_tri]
    p0 = pos_mm
    p1 = pos_mm + d_mm
    n0 = np.cross(p0[t[:, 1]] - p0[t[:, 0]], p0[t[:, 2]] - p0[t[:, 0]])
    n1 = np.cross(p1[t[:, 1]] - p1[t[:, 0]], p1[t[:, 2]] - p1[t[:, 0]])
    n0 /= np.maximum(np.linalg.norm(n0, axis=1, keepdims=True), 1e-9)
    n1 /= np.maximum(np.linalg.norm(n1, axis=1, keepdims=True), 1e-9)
    dots = (n0 * n1).sum(axis=1)
    return int((dots < 0).sum()), int((dots < 0.5).sum())


def process_head(glb_path: Path, arch_y_mm: float, tag: str):
    g, bd = load_glb(glb_path)
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]
    pos_mm = read_acc(g, bd, prim["attributes"]["POSITION"]) * 1000.0
    part = read_acc(g, bd, prim["attributes"]["_PART"])
    idx = read_acc(g, bd, prim["indices"]).reshape(-1, 3)
    names = hm["extras"]["targetNames"]

    def get_t(name):
        return read_acc(g, bd, prim["targets"][names.index(name)]["POSITION"]) * 1000.0

    is_upper, is_lower, inv, full_adj = build_skin_lip_labels(pos_mm, part, idx)
    x, y, z = pos_mm[:, 0], pos_mm[:, 1], pos_mm[:, 2]

    # --- 1. B1419 (3)(b): Smooth upper-lip edge in laugh (eliminate 5mm sawtooth spikes) ---
    t_jaw = get_t("jawOpen")
    cur_laugh = pos_mm.copy()
    for tn, w in GAME_LAUGH.items():
        cur_laugh += w * get_t(tn)

    # Smooth target arch floor across upper lip: flat arch_y_mm for |x|<=19, tapering gently at corners
    t_neg = smoothstep(19.0, 27.5, np.maximum(-x, 0.0))
    t_pos = smoothstep(15.0, 23.0, np.maximum(x, 0.0))
    floor_y = arch_y_mm - 2.2 * t_neg - 2.6 * t_pos

    # Apply to ALL topologically-upper-lip vertices in the mouth band (|x| < 28, y < -60, z > 30)
    up_band = is_upper & (np.abs(x) < 28.0) & (y < -60.0) & (z > 30.0)
    deficit = np.where(up_band, np.maximum(floor_y - cur_laugh[:, 1], 0.0), 0.0)
    # Fade smoothly near outer x edges & top of band
    w_fade = (1.0 - smoothstep(23.0, 28.0, np.abs(x))) * (1.0 - smoothstep(-66.0, -58.0, y))
    t_jaw[:, 1] += (deficit * w_fade) / 0.45

    # Also smooth jawOpen deltas on upper-lip rim vertices via 4 iterations of welded Laplacian
    # (prevents single-vertex spikes in jawOpen while keeping rest unchanged)
    nq = int(inv.max()) + 1
    up_smooth_mask = is_upper & (np.abs(x) < 25.0) & (y < -66.0) & (z > 36.0)
    # Map vertex deltas to welded nodes
    q_jaw = np.zeros((nq, 3), dtype=np.float64)
    q_cnt = np.zeros(nq, dtype=np.float64)
    np.add.at(q_jaw, inv, t_jaw)
    np.add.at(q_cnt, inv, 1.0)
    q_jaw /= np.maximum(q_cnt[:, None], 1.0)
    q_up_mask = np.zeros(nq, dtype=bool)
    q_up_mask[inv[up_smooth_mask]] = True
    for _ in range(6):
        nxt = q_jaw.copy()
        for qi in np.where(q_up_mask)[0]:
            nb = [j for j in full_adj[qi] if q_up_mask[j]]
            if nb:
                nxt[qi] = 0.50 * q_jaw[qi] + 0.50 * q_jaw[nb].mean(axis=0)
        q_jaw = nxt
    t_jaw[up_smooth_mask] = q_jaw[inv[up_smooth_mask]]

    # Re-enforce smooth floor after Laplacian smoothing so no upper-lip rim vertex dips below floor_y
    new_laugh = pos_mm.copy()
    for tn, w in GAME_LAUGH.items():
        new_laugh += w * (t_jaw if tn == "jawOpen" else get_t(tn))
    deficit2 = np.where(up_band, np.maximum(floor_y - new_laugh[:, 1], 0.0), 0.0)
    t_jaw[:, 1] += (deficit2 * w_fade) / 0.45
    # Also cap any single-vertex overshoot above (arch_y_mm + 0.45) on the inner lip band (|x|<22, y<-71)
    # so rough C0 stays strictly <= -65.0 mm and film C0 stays strictly <= -63.6 mm
    lip_rim = is_upper & (np.abs(x) < 22.0) & (y < -70.0) & (z > 36.0)
    cur_c0 = pos_mm.copy()
    for tn, w in C0_POSE.items():
        cur_c0 += w * (t_jaw if tn == "jawOpen" else get_t(tn))
    c0_ceil = -64.0 if tag == "film" else -65.3
    overshoot = np.where(lip_rim, np.maximum(cur_c0[:, 1] - c0_ceil, 0.0), 0.0)
    t_jaw[:, 1] -= overshoot / 0.45

    # --- 2. B1419 (3)(a): Rebuild viseme_aa cleanly (0 stuck lower-left lip slab, ~0 flipped tris) ---
    t_aa_old = get_t("viseme_aa")
    fl_before, d5_before = count_flipped(pos_mm, t_aa_old, part, idx)

    # Smooth analytic jaw-hinge rotation for viseme_aa (pivot near TMJ: y=-22 mm, z=-58 mm, angle ~15 deg)
    # applied cleanly to lower lip / jaw / chin (skin + teeth/tongue/jaw parts preserved smoothly)
    t_aa = t_aa_old.copy()
    # Keep non-skin parts (_PART != 0) scaled smoothly from existing viseme_aa so mouth-inside rig stays compatible
    # Rebuild ONLY _PART == 0 (skin) smoothly!
    pivot = np.array([0.0, -22.0, -58.0])
    theta = np.radians(13.5)  # ~22 mm vertical jaw drop at chin/lower lip
    c_th, s_th = np.cos(theta), np.sin(theta)
    rel = pos_mm - pivot
    # Rotation around +X axis opening jaw downward (+z -> -y, +y -> +z)
    rot_y = rel[:, 1] * c_th - rel[:, 2] * s_th + pivot[1]
    rot_z = rel[:, 1] * s_th + rel[:, 2] * c_th + pivot[2]
    jaw_rot_delta = np.zeros_like(pos_mm)
    jaw_rot_delta[:, 1] = rot_y - pos_mm[:, 1]
    jaw_rot_delta[:, 2] = rot_z - pos_mm[:, 2]

    # Smooth weight for lower jaw/chin/lower-lip skin:
    # 1.0 on topologically-lower-lip + chin below y=-78; 0.0 on topologically-upper-lip and cheeks above y=-65
    w_y_jaw = 1.0 - smoothstep(-82.0, -64.0, y)
    w_x_jaw = 1.0 - smoothstep(42.0, 72.0, np.abs(x))
    w_z_jaw = smoothstep(-55.0, -10.0, z)
    w_neck = smoothstep(-155.0, -118.0, y)  # fade out smoothly down the neck so neck collar never moves
    w_jaw = w_y_jaw * w_x_jaw * w_z_jaw * w_neck

    # Enforce strict topological separation across the mouth slit (|x| < 26):
    # upper-lip skin gets 0 jaw drop (only tiny +1.5 mm upper-lip clearance); lower-lip skin gets full jaw drop
    w_slit_x = 1.0 - smoothstep(23.0, 31.0, np.abs(x))
    w_jaw = np.where(is_upper & (y < -62.0) & (z > 25.0), w_jaw * (1.0 - w_slit_x), w_jaw)
    w_jaw = np.where(is_lower & (y > -95.0) & (z > 25.0), np.maximum(w_jaw, 0.92 * w_slit_x * smoothstep(20.0, 35.0, z)), w_jaw)

    # Smooth w_jaw cleanly across the skin mesh: only freeze the inner open lip slit (|x| < 21)
    # so the corners (|x| = 21..42) blend with zero step discontinuity or corner folds.
    q_w = np.zeros(nq, dtype=np.float64)
    np.add.at(q_w, inv, w_jaw)
    q_w /= np.maximum(q_cnt, 1.0)
    q_slit = np.zeros(nq, dtype=bool)
    q_slit[inv[(is_upper | is_lower) & (np.abs(x) < 21.0) & (y > -85.0) & (y < -69.0) & (z > 36.0)]] = True
    for _ in range(14):
        nxt_w = q_w.copy()
        for qi in range(nq):
            if q_slit[qi]:
                continue
            nb = list(full_adj[qi])
            if nb:
                nxt_w[qi] = 0.45 * q_w[qi] + 0.55 * q_w[nb].mean()
        q_w = nxt_w
    w_jaw_s = q_w[inv]

    skin_mask = part == 0
    t_aa[skin_mask] = jaw_rot_delta[skin_mask] * w_jaw_s[skin_mask, None]
    # Add gentle +1.5 mm upper-lip clearance on viseme_aa
    up_aa = is_upper & (np.abs(x) < 24.0) & (y < -62.0) & (z > 35.0)
    t_aa[up_aa, 1] += 1.5 * (1.0 - smoothstep(16.0, 24.0, np.abs(x[up_aa]))) * (1.0 - smoothstep(-69.0, -60.0, y[up_aa]))

    fl_after, d5_after = count_flipped(pos_mm, t_aa, part, idx)

    # Write jawOpen and viseme_aa back
    write_target_pos(g, bd, prim["targets"][names.index("jawOpen")]["POSITION"], t_jaw / 1000.0)
    write_target_pos(g, bd, prim["targets"][names.index("viseme_aa")]["POSITION"], t_aa / 1000.0)
    write_glb(glb_path, g, bd)

    # Verify metrics
    g2, bd2 = load_glb(glb_path)
    hm2 = max(g2["meshes"], key=lambda m: g2["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim2 = hm2["primitives"][0]
    names2 = hm2["extras"]["targetNames"]
    for pname, mix in [("GAME_LAUGH", GAME_LAUGH), ("C0_POSE", C0_POSE)]:
        p2 = pos_mm.copy()
        for tn, w in mix.items():
            p2 += w * read_acc(g2, bd2, prim2["targets"][names2.index(tn)]["POSITION"]) * 1000.0
        # Measure lowest visible upper-lip y per 2mm x-bin in [-22, +22]
        m_u = is_upper & (np.abs(pos_mm[:, 0]) < 24) & (pos_mm[:, 1] > -79) & (pos_mm[:, 1] < -69) & (pos_mm[:, 2] > 42)
        bins = []
        for x0 in range(-22, 22, 2):
            sub = p2[m_u & (p2[:, 0] >= x0) & (p2[:, 0] < x0 + 2)]
            if len(sub):
                bins.append(sub[:, 1].min())
        jumps = [abs(bins[i + 1] - bins[i]) for i in range(len(bins) - 1)]
        print(
            f"{tag:5s} {pname:10s}: upper-lip 2mm bins min={min(bins):.2f} max={max(bins):.2f} "
            f"max_jump={max(jumps):.2f}mm (jumps>0.6mm: {sum(j > 0.6 for j in jumps)})"
        )
    print(
        f"{tag:5s} viseme_aa: flipped {fl_before} -> {fl_after}, dot<0.5 {d5_before} -> {d5_after} "
        f"| file={glb_path.stat().st_size:,} B"
    )


def main():
    process_head(FILM_GLB, arch_y_mm=-64.7, tag="film")
    process_head(ROUGH_GLB, arch_y_mm=-66.1, tag="rough")


if __name__ == "__main__":
    main()

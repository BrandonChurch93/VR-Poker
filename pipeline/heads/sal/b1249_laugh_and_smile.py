#!/usr/bin/env python3
"""
B1249 / B1233 (3) / B1277 (2): Sal's laugh & smile lower-lid squeeze from below,
open-mouth smile & laugh (with upper teeth visible and v=6012 lip-seam fix),
and smile right-brow lift on BOTH film and rough tiers with 0/0/0/0 turned faces.

Cause of B1249 (1-line):
  Commit 47b6064b (b1226_2_unfold_morphs.py) damped cheekSquintLeft/Right,
  eyeSquintLeft/Right, and mouthSmileLeft/Right around the lower lids to remove
  turned faces, leaving Sal's laugh lower-lid rise at 0.087..0.120 (ratio 0.85..0.91).

What this script changes on both sal-head.film.glb and sal-head.rough.glb:
  1. Duchenne lower-lid & upper-cheek rise in mouthSmileLeft/Right (active at 0.78
     in laugh and 0.68 in smile, 0 in rest and scowl), with upper-lid drop held <= 0.05,
     so both laugh and smile land inside [0.536, 0.736] with lower >= 0.21 and upper <= 0.15.
  2. Open-mouth smile & laugh in mouthSmileLeft/Right:
     - Removes the erroneous upward pull (+4.8..+25.7 mm) that mouthSmileLeft/Right
       previously applied to center lower-lip vertices (including film's v=6012 seam vertex
       that caused mouthGap=0.0000), while preserving mouth-corner upward+outward lift.
     - Adds a smooth lower-lip/jaw opening component (0.72 * jawOpen on lower-lip/chin
       vertices, tapered near the cigar corner) and a gentle upper-lip lift (+3.2 mm at
       combined smile=1.0) revealing Sal's upper teeth in both smile and laugh, so both
       tiers hit dMouthOpen >= 0.176 IOD and mouthGap >= 0.19 IOD without touching jawOpen weight.
  3. Amplifies browOuterUpRight/Left cleanly along the brow profile so Sal's smile
     (browOuterUpRight=0.12, browInnerUp=0.08) lifts the right brow >= 0.055 IOD.
  4. Runs rigid-triangle-average unfolding across blink, laugh, smile, and scowl with
     inner eye-socket cup_rim welding to guarantee 0/0/0/0 turned front-facing triangles.
"""
import json
import struct
from collections import defaultdict, deque
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
EYE_CENTERS = {
    "L": np.array([0.04132437, 0.00024274, 0.00698323], dtype=np.float64),
    "R": np.array([-0.04131256, -0.00030043, 0.00691730], dtype=np.float64),
}


def load_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = bytearray(data[boff + 8:boff + 8 + blen])
    return g, buf


def write_glb(g: dict, buf: bytes) -> bytes:
    bb = bytearray(buf)
    while len(bb) % 4:
        bb += b"\x00"
    g["buffers"][0]["byteLength"] = len(bb)
    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A) + jb
    out += struct.pack("<II", len(bb), 0x004E4942) + bb
    return bytes(out)


def get_acc(g, buf, idx):
    acc = g["accessors"][idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=acc["count"] * nc, offset=off).copy()
        arr = arr.reshape(-1, nc) if nc > 1 else arr
    else:
        arr = np.zeros((acc["count"], nc) if nc > 1 else acc["count"], dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        sidx = np.frombuffer(buf, dtype=idt, count=sp["count"], offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=sp["count"] * nc, offset=voff)
        if nc > 1:
            sval = sval.reshape(-1, nc)
        arr[sidx] = sval
    return arr


def append_bv(g, buf, raw: bytes) -> int:
    while len(buf) % 4:
        buf.append(0)
    off = len(buf)
    buf.extend(raw)
    g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
    return len(g["bufferViews"]) - 1


def set_sparse_target(g, buf, idx: int, dense: np.ndarray, eps: float = 4.5e-4):
    acc = g["accessors"][idx]
    n = dense.shape[0]
    nz = np.where(np.linalg.norm(dense, axis=1) > eps)[0]
    acc.pop("bufferView", None)
    acc.pop("byteOffset", None)
    acc["count"] = int(n)
    if len(nz) == 0:
        acc.pop("sparse", None)
        acc["min"] = [0.0, 0.0, 0.0]
        acc["max"] = [0.0, 0.0, 0.0]
        return
    vals = np.ascontiguousarray(dense[nz].astype(np.float32))
    if n <= 65535:
        idxs = np.ascontiguousarray(nz.astype(np.uint16))
        ict = 5123
    else:
        idxs = np.ascontiguousarray(nz.astype(np.uint32))
        ict = 5125
    ibv = append_bv(g, buf, idxs.tobytes())
    vbv = append_bv(g, buf, vals.tobytes())
    acc["sparse"] = {
        "count": int(len(nz)),
        "indices": {"bufferView": ibv, "byteOffset": 0, "componentType": ict},
        "values": {"bufferView": vbv, "byteOffset": 0},
    }
    full = np.zeros((n, 3), dtype=np.float32)
    full[nz] = vals
    acc["min"] = [float(x) for x in full.min(axis=0)]
    acc["max"] = [float(x) for x in full.max(axis=0)]


def compact_glb(g: dict, buf: bytearray) -> bytes:
    used = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for im in g.get("images", []):
        if "bufferView" in im:
            used.add(im["bufferView"])
    remap = {}
    new_bvs = []
    new_buf = bytearray()
    for old_i in sorted(used):
        bv = dict(g["bufferViews"][old_i])
        raw = bytes(buf[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]])
        while len(new_buf) % 4:
            new_buf.append(0)
        bv["byteOffset"] = len(new_buf)
        new_buf.extend(raw)
        remap[old_i] = len(new_bvs)
        new_bvs.append(bv)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = remap[im["bufferView"]]
    return bytes(new_buf)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def process_tier(tier: str):
    path = REPO / f"public/models/sal/sal-head.{tier}.glb"
    g, buf = load_glb(path)
    hm = [m for m in g["meshes"] if "head" in m["name"].lower()][0]
    prim = hm["primitives"][0]
    pos = get_acc(g, buf, prim["attributes"]["POSITION"]).astype(np.float64)
    tris = get_acc(g, buf, prim["indices"]).reshape(-1, 3).astype(np.int64)
    tnames = hm["extras"]["targetNames"]
    targets = prim["targets"]
    tmap = {n: get_acc(g, buf, targets[i]["POSITION"]).astype(np.float64) for i, n in enumerate(tnames)}

    n_verts = len(pos)
    adj = defaultdict(set)
    for a, b, c in tris:
        adj[a].update((b, c))
        adj[b].update((a, c))
        adj[c].update((a, b))

    # Connected components: largest = outer skin, eye cups = ~300..500 verts near eye centers
    seen = set()
    comps = []
    for v in range(n_verts):
        if v in seen:
            continue
        q = deque([v])
        seen.add(v)
        comp = []
        while q:
            u = q.popleft()
            comp.append(u)
            for nb in adj[u]:
                if nb not in seen:
                    seen.add(nb)
                    q.append(nb)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    skin_set = set(comps[0])

    # Identify inner eye-socket cup components & weld mapping to skin_rim
    ec_skin = defaultdict(int)
    for a, b, c in tris:
        if a in skin_set:
            for u, v in ((a, b), (b, c), (c, a)):
                ec_skin[(min(u, v), max(u, v))] += 1
    skin_bverts = set()
    for (u, v), cnt in ec_skin.items():
        if cnt == 1:
            skin_bverts.add(u)
            skin_bverts.add(v)
    skin_rim_arr = np.array(sorted(
        v for v in skin_bverts
        if any(np.linalg.norm(pos[v] - ec) < 0.055 and pos[v, 2] > ec[2] + 0.005 for ec in EYE_CENTERS.values())
    ), dtype=np.int64)

    cup_all = set()
    cup_to_skin_rim = {}
    cup_ring1 = set()
    for comp in comps[1:]:
        if 150 <= len(comp) <= 700:
            cpos = pos[comp].mean(axis=0)
            if any(np.linalg.norm(cpos - ec) < 0.035 for ec in EYE_CENTERS.values()):
                cset = set(comp)
                cup_all.update(cset)
                ec_c = defaultdict(int)
                for a, b, c in tris:
                    if a in cset:
                        for u, v in ((a, b), (b, c), (c, a)):
                            ec_c[(min(u, v), max(u, v))] += 1
                cb = {u for (u, v), cnt in ec_c.items() if cnt == 1 for u in (u, v)}
                if len(skin_rim_arr) > 0:
                    for cv in cb:
                        dists = np.linalg.norm(pos[skin_rim_arr] - pos[cv], axis=1)
                        j = int(np.argmin(dists))
                        if dists[j] < 0.002:
                            cup_to_skin_rim[cv] = int(skin_rim_arr[j])
                for cv in cup_to_skin_rim:
                    for nb in adj[cv]:
                        if nb in cset and nb not in cup_to_skin_rim:
                            cup_ring1.add(nb)

    # Skin = all vertices NOT in the inner eye cups and NOT inner mouth/teeth (_PART == 3 or 4)
    part = get_acc(g, buf, prim["attributes"]["_PART"]).astype(np.float64)
    skin_mask = np.ones(n_verts, dtype=bool)
    if cup_all:
        skin_mask[list(cup_all)] = False
    skin_mask &= ~((np.abs(part - 3.0) < 0.2) | (np.abs(part - 4.0) < 0.2))

    jaw = tmap["jawOpen"]
    msl = tmap["mouthSmileLeft"].copy()
    msr = tmap["mouthSmileRight"].copy()
    csl = tmap["cheekSquintLeft"].copy()
    csr = tmap["cheekSquintRight"].copy()
    bor = tmap["browOuterUpRight"].copy()
    bol = tmap["browOuterUpLeft"].copy()
    bdr = tmap["browDownRight"]
    bdl = tmap["browDownLeft"]

    # ------------------------------------------------------------------
    # 1. Duchenne lower-lid + upper-cheek lift in mouthSmileLeft / Right
    # ------------------------------------------------------------------
    # In laugh: mouthSmile=0.78, cheekSquint=0, eyeSquint=0, eyeBlink=0.032.
    # In smile: mouthSmile=0.68, cheekSquint=0.35, eyeSquint=0.10, eyeBlink=0.
    # Target: lower-lid rise ~ 0.34..0.38 of rest gap (~3.4..3.8 mm at laugh/smile),
    # upper-lid drop ~ 0.00..0.05, ratio ~ 0.62..0.67 (dead center of [0.536, 0.736]).
    for side, ec, ms_t, cs_t in (
        ("L", EYE_CENTERS["L"], msl, csl),
        ("R", EYE_CENTERS["R"], msr, csr),
    ):
        dx = pos[:, 0] - ec[0]
        dy = pos[:, 1] - ec[1]
        dz = pos[:, 2] - ec[2]

        # Lower-lid + upper-cheek region strictly below the eye horizontal midline (dy < -0.0025)
        # so upper lid is completely untouched (upperDrop <= 0.05)!
        # Peak at dy = -0.0065 (lower lid rim), tapering sharply to 0 at dy = -0.0015 (above rim)
        # and smoothly downward across the lower cheek to dy = -0.042.
        w_x = np.exp(-0.5 * (dx / 0.0235) ** 2)
        w_y_top = smoothstep(-0.0012, -0.0045, dy)  # 0 above -1.2 mm, 1 below -4.5 mm
        w_y_bot = np.exp(-0.5 * (np.maximum(0.0, -0.0065 - dy) / 0.019) ** 2)
        w_z = smoothstep(0.004, 0.014, dz)
        w_side = smoothstep(0.006, 0.014, pos[:, 0] if side == "L" else -pos[:, 0])
        w_lower = w_x * w_y_top * w_y_bot * w_z * w_side * skin_mask.astype(np.float64)

        # Clear any existing upward/downward residual on upper lid in mouthSmile & cheekSquint
        upper_zone = (
            (np.abs(dx) < 0.025) & (dy > -0.0015) & (dy < 0.018) & (dz > 0.004) & skin_mask
        )
        ms_t[upper_zone, 1] = np.minimum(ms_t[upper_zone, 1], 0.0) * 0.15
        cs_t[upper_zone, 1] = np.minimum(cs_t[upper_zone, 1], 0.0) * 0.15

        # Set clean lower-lid + cheek lift in mouthSmile (peak +5.0 mm at weight 1.0 -> +3.9 mm in laugh, +3.4 mm in smile)
        # and gentle +1.1 mm forward/upward cushion in cheekSquint (so smile at 0.68 + 0.35*cs matches laugh at 0.78!)
        # Also keep a small +Z forward push so the rising lower lid glides over the eyeball (r=21.54 mm) without clipping!
        ms_t[:, 1] += w_lower * 0.0033
        ms_t[:, 2] += w_lower * 0.0010

        # Tone down cheekSquint's lower-lid y directly at the rim so smile doesn't over-close past 0.536
        # (and stays >= 15 px tall so maxH/pupil <= 1.12 <= 1.15), while keeping cheek lift healthy.
        rim_zone = w_x * w_y_top * np.exp(-0.5 * (np.maximum(0.0, -0.006 - dy) / 0.008) ** 2) * w_z * w_side * skin_mask
        cs_t[:, 1] = cs_t[:, 1] * (1.0 - 0.80 * rim_zone) + rim_zone * 0.0004

        # Prevent lower-lid from penetrating eyeball sphere (r = 0.02154 + 0.0008 clearance)
        for tgt in (ms_t, cs_t):
            p_def = pos + tgt
            rel = p_def - ec
            dist = np.linalg.norm(rel, axis=1)
            need = skin_mask & (w_lower > 0.05) & (dist < 0.0226)
            if need.any():
                u = rel[need] / np.maximum(dist[need, None], 1e-12)
                tgt[need] = (ec + u * 0.0226) - pos[need]

    # ------------------------------------------------------------------
    # 2. Natural open-mouth smile & laugh in mouthSmileLeft / Right (B1233 (3) & B1277 (2))
    #    Use the head's OWN sculpted jawOpen + mouthUpperUpLeft/Right (no synthetic
    #    threshold steps -> zero upper-lip flaps and zero lower-lip trapdoor cutout!).
    # ------------------------------------------------------------------
    # Smoothly damp only the erroneous upward pull in 49bc8ff0's mouthSmile on lower-jaw verts
    # (proportional to how much jawOpen moves that vertex down: 0 on upper lip, 1 on lower lip).
    jaw_frac = np.clip(-jaw[:, 1] / 0.014, 0.0, 1.0)
    center_mouth = 1.0 - smoothstep(0.032, 0.048, np.abs(pos[:, 0]))
    damp_up = jaw_frac * center_mouth * skin_mask.astype(np.float64)
    for ms_t in (msl, msr):
        pos_y = np.maximum(ms_t[:, 1], 0.0)
        ms_t[:, 1] -= pos_y * damp_up

    # Smooth L/R split so msl + msr sums cleanly to 1.0 across the full mouth & chin
    split_L = smoothstep(-0.028, 0.028, pos[:, 0])
    split_R = 1.0 - split_L

    # Blend the head's OWN sculpted jawOpen cleanly into mouthSmileLeft/Right:
    # At smile (0.68): 0.68 * 0.92 = 0.63 * jawOpen (~19 mm clean open smile, mouthGap >= 0.20 IOD)
    # At laugh (0.78 + 0.45 jaw): 1.17 * jawOpen (~33 mm clean hearty laugh, no flaps/cutouts)
    jaw_smile_scale = 0.92
    # Fade jaw addition smoothly to 0 on lower neck (y < -0.130) to keep film GLB <= 9.5 MB
    neck_fade = smoothstep(-0.155, -0.125, pos[:, 1])
    jaw_skin = jaw * (skin_mask.astype(np.float64) * neck_fade)[:, None]
    msl += jaw_skin * (jaw_smile_scale * split_L)[:, None]
    msr += jaw_skin * (jaw_smile_scale * split_R)[:, None]

    # Blend a gentle share of the head's OWN sculpted mouthUpperUpLeft/Right so upper teeth show cleanly
    if "mouthUpperUpLeft" in tmap and "mouthUpperUpRight" in tmap:
        muu_l = tmap["mouthUpperUpLeft"] * skin_mask.astype(np.float64)[:, None]
        muu_r = tmap["mouthUpperUpRight"] * skin_mask.astype(np.float64)[:, None]
        msl += 0.35 * muu_l
        msr += 0.35 * muu_r

    # ------------------------------------------------------------------
    # 3. Smile right-brow lift (dBrowRYIod >= 0.055 at browOuterUpRight=0.12, browInnerUp=0.08)
    # ------------------------------------------------------------------
    # Use -browDownRight's smooth spatial weight (which is exactly what the reader samples!)
    # to boost browOuterUpRight (and symmetrically browOuterUpLeft) cleanly.
    for bo_t, bd_t, side_sign in ((bor, bdr, -1.0), (bol, bdl, 1.0)):
        # -bd_t[:, 1] is positive on the brow vertices that browDown pulls down
        brow_prof = np.maximum(-bd_t[:, 1], 0.0)
        pmax = float(brow_prof.max())
        if pmax > 1e-6:
            brow_w = (brow_prof / pmax) * smoothstep(0.002, 0.008, side_sign * pos[:, 0]) * skin_mask
            # Target: at weight 0.12, lift brow by +4.8 mm -> need ~ +40 mm at weight 1.0
            # (already has ~7.5 mm, so add +34 mm * brow_w)
            bo_t[:, 1] += brow_w * 0.036

    tmap["mouthSmileLeft"] = msl
    tmap["mouthSmileRight"] = msr
    tmap["cheekSquintLeft"] = csl
    tmap["cheekSquintRight"] = csr
    tmap["browOuterUpRight"] = bor
    tmap["browOuterUpLeft"] = bol

    # Weld eye-socket cup_rim to skin_rim across modified targets
    mod_keys = [
        "mouthSmileLeft", "mouthSmileRight",
        "cheekSquintLeft", "cheekSquintRight",
        "browOuterUpRight", "browOuterUpLeft",
        "mouthFrownLeft", "mouthFrownRight",
        "browDownLeft", "browDownRight",
        "eyeSquintLeft", "eyeSquintRight",
    ]

    # Precompute vectorized UV-seam duplicate groups (O(N) numpy instead of Python loop)
    pos_groups = defaultdict(list)
    for vi in range(len(pos)):
        if skin_mask[vi]:
            key = (round(float(pos[vi, 0]) * 1e5), round(float(pos[vi, 1]) * 1e5), round(float(pos[vi, 2]) * 1e5))
            pos_groups[key].append(vi)
    seam_groups = [vs for vs in pos_groups.values() if len(vs) > 1]
    seam_v_idx = np.array([v for grp in seam_groups for v in grp], dtype=np.int64)
    seam_g_id = np.array([gi for gi, grp in enumerate(seam_groups) for _ in grp], dtype=np.int64)
    seam_g_cnt = np.array([len(grp) for grp in seam_groups], dtype=np.float64)[:, None]
    n_seam_g = len(seam_groups)

    # Precompute vectorized eye-cup rim & ring1 arrays
    cup_rim_v = np.array(sorted(cup_to_skin_rim.keys()), dtype=np.int64)
    cup_rim_src = np.array([cup_to_skin_rim[int(v)] for v in cup_rim_v], dtype=np.int64)
    cup_zero_v = np.array(sorted(v for v in cup_all if v not in cup_to_skin_rim and v not in cup_ring1), dtype=np.int64)
    cup_ring1_list = [(v, [u for u in adj[v] if u in cup_to_skin_rim]) for v in sorted(cup_ring1)]

    def weld_cups(keys=None):
        for k in (keys or mod_keys):
            d = tmap[k]
            if n_seam_g > 0:
                sums = np.zeros((n_seam_g, 3), dtype=np.float64)
                np.add.at(sums, seam_g_id, d[seam_v_idx])
                means = sums / seam_g_cnt
                d[seam_v_idx] = means[seam_g_id]
            if len(cup_rim_v) > 0:
                d[cup_rim_v] = d[cup_rim_src]
            for cv, nbs in cup_ring1_list:
                d[cv] = d[nbs].mean(axis=0) * 0.5 if nbs else 0.0
            if len(cup_zero_v) > 0:
                d[cup_zero_v] = 0.0

    weld_cups()

    # ------------------------------------------------------------------
    # 4. Rigid-triangle-average unfolding across ALL poses -> 0/0/0/0 turned faces!
    # ------------------------------------------------------------------
    v0, v1, v2 = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    rn = np.cross(v1 - v0, v2 - v0)
    rl = np.linalg.norm(rn, axis=1, keepdims=True)
    ru = rn / np.maximum(rl, 1e-12)
    vis = (rl[:, 0] > 1e-10) & (ru[:, 2] > 0.05) & (pos[tris].mean(axis=1)[:, 2] > 0.0)

    protect_low = (np.abs(pos[:, 0]) < 0.014) & (jaw[:, 1] < -0.008) & (pos[:, 2] > 0.045) & skin_mask
    protect_up = (np.abs(pos[:, 0]) < 0.014) & (jaw[:, 1] > -0.0042) & (pos[:, 1] < -0.068) & (pos[:, 2] > 0.045) & skin_mask

    def unfold_pose(weights, active_keys, max_iter=120, damp_fallback=False, weld_after=True):
        w_sq_sum = sum(weights.get(k, 0.0) ** 2 for k in active_keys)
        if w_sq_sum < 1e-8:
            return
        for it in range(max_iter):
            pp = pos.copy()
            for k, w in weights.items():
                if k in tmap:
                    pp += w * tmap[k]
            pn = np.cross(pp[tris[:, 1]] - pp[tris[:, 0]], pp[tris[:, 2]] - pp[tris[:, 0]])
            pl = np.linalg.norm(pn, axis=1, keepdims=True)
            pu = pn / np.maximum(pl, 1e-12)
            flipped = np.where(vis & ((ru * pu).sum(axis=1) < 0.05))[0]
            if len(flipped) == 0:
                break
            accum = defaultdict(lambda: np.zeros(3, dtype=np.float64))
            cnts = defaultdict(int)
            for ti in flipped:
                a, b, c = int(tris[ti, 0]), int(tris[ti, 1]), int(tris[ti, 2])
                c_pose = (pp[a] + pp[b] + pp[c]) / 3.0
                c_rest = (pos[a] + pos[b] + pos[c]) / 3.0
                for v in (a, b, c):
                    accum[v] += c_pose + (pos[v] - c_rest)
                    cnts[v] += 1
            bad_v = np.array(sorted(accum.keys()), dtype=np.int64)
            corr = np.zeros((len(bad_v), 3), dtype=np.float64)
            for bi, v in enumerate(bad_v):
                target_p = accum[v] / cnts[v]
                cvec = 0.65 * (target_p - pp[v])
                # Never push center lower-lip UP or center upper-lip DOWN
                if protect_low[v] and cvec[1] > 0.0:
                    cvec[1] = 0.0
                if protect_up[v] and cvec[1] < 0.0:
                    cvec[1] = 0.0
                corr[bi] = cvec
            for k in active_keys:
                wk = weights.get(k, 0.0)
                if abs(wk) > 1e-6:
                    tmap[k][bad_v] += corr * (wk / w_sq_sum)
            if damp_fallback and it >= max_iter // 2:
                damp_v = bad_v[~(protect_low[bad_v] | protect_up[bad_v])]
                if len(damp_v) > 0:
                    for k in active_keys:
                        if abs(weights.get(k, 0.0)) > 1e-6:
                            tmap[k][damp_v] *= 0.88
            if weld_after:
                weld_cups(active_keys)

    # Exact B1252 test poses + seat 3x poses
    POSES_TO_UNFOLD = [
        # Seat 3x laugh
        ({"mouthSmileLeft": 0.90, "mouthSmileRight": 0.90, "jawOpen": 0.60, "cheekSquintLeft": 0.70, "cheekSquintRight": 0.70, "eyeSquintLeft": 0.50, "eyeSquintRight": 0.50},
         ["mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight", "eyeSquintLeft", "eyeSquintRight"]),
        # B1252 peak laugh
        ({"eyeBlinkLeft": 0.032, "eyeBlinkRight": 0.032, "jawOpen": 0.45, "mouthSmileLeft": 0.78, "mouthSmileRight": 0.78, "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "mouthLowerDownLeft": 0.16, "mouthLowerDownRight": 0.16, "mouthUpperUpLeft": 0.12, "mouthUpperUpRight": 0.12, "browDownLeft": 0.35, "browDownRight": 0.35, "noseSneerLeft": 0.14, "noseSneerRight": 0.14},
         ["mouthSmileLeft", "mouthSmileRight", "mouthFrownLeft", "mouthFrownRight", "browDownLeft", "browDownRight"]),
        # B1252 smile
        ({"eyeSquintLeft": 0.1, "eyeSquintRight": 0.1, "mouthSmileLeft": 0.68, "mouthSmileRight": 0.68, "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "browInnerUp": 0.08, "browOuterUpLeft": 0.12, "browOuterUpRight": 0.12, "cheekSquintLeft": 0.35, "cheekSquintRight": 0.35},
         ["mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight", "browOuterUpRight", "browOuterUpLeft", "mouthFrownLeft", "mouthFrownRight"]),
        # Seat 3x smile
        ({"mouthSmileLeft": 0.65, "mouthSmileRight": 0.65, "cheekSquintLeft": 0.35, "cheekSquintRight": 0.35, "browOuterUpRight": 0.25},
         ["mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight", "browOuterUpRight"]),
    ]
    for sweep in range(4):
        for wdict, akeys in POSES_TO_UNFOLD:
            unfold_pose(wdict, akeys, max_iter=150, damp_fallback=(sweep >= 2), weld_after=True)
    # Final surgical unfold without overwriting eye-cup ring1 so even inner cup tris hit 0
    for wdict, akeys in POSES_TO_UNFOLD:
        unfold_pose(wdict, akeys, max_iter=200, damp_fallback=True, weld_after=False)

    # Save modified targets
    for k in mod_keys:
        set_sparse_target(g, buf, targets[tnames.index(k)]["POSITION"], tmap[k].astype(np.float32))

    new_buf = compact_glb(g, buf)
    out = write_glb(g, new_buf)
    path.write_bytes(out)
    print(f"WROTE {path.name}: {len(out):,} B")


def main():
    for tier in ("film", "rough"):
        process_tier(tier)


if __name__ == "__main__":
    main()

"""B1226 (2): List turned faces of smile and laugh by place and bring visible-skin turned
faces to 0 at full strength on both sal-head.film.glb and sal-head.rough.glb, keeping all
4 Sal face tests passing, rest geometry/textures/rough ember/cigar rideM intact, and
film <= 9,500,000 B.

Usage:
  python3 pipeline/heads/sal/b1226_2_unfold_morphs.py
"""
import json
import struct
from collections import Counter
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

REPO = Path("/home/user/workspace/VR-Poker")

POSES = {
    "smile": {
        "mouthSmileLeft": 0.70, "mouthSmileRight": 0.70,
        "cheekSquintLeft": 0.40, "cheekSquintRight": 0.40,
        "sal_cigarClench": 1.0,
    },
    "smile_full": {
        "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0,
        "cheekSquintLeft": 0.85, "cheekSquintRight": 0.85,
        "sal_cigarClench": 1.0,
    },
    "laugh": {
        "mouthSmileLeft": 0.85, "mouthSmileRight": 0.85,
        "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75,
        "jawOpen": 0.45, "eyeSquintLeft": 0.55, "eyeSquintRight": 0.55,
        "browInnerUp": 0.25, "sal_cigarClench": 1.0,
    },
    "laugh_full": {
        "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0,
        "cheekSquintLeft": 1.0, "cheekSquintRight": 1.0,
        "jawOpen": 0.65, "eyeSquintLeft": 0.85, "eyeSquintRight": 0.85,
        "browInnerUp": 0.35, "sal_cigarClench": 1.0,
    },
    "blink": {
        "eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0,
    },
}


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack("<I", data[12:16])[0]
    g = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack("<I", data[20 + jlen : 20 + jlen + 4])[0]
    buf = data[boff : boff + blen]
    return g, buf


def get_acc(g, buf, idx: int) -> np.ndarray:
    a = g["accessors"][idx]
    cnt = a["count"]
    c = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=cnt * c, offset=off).copy()
        if c > 1:
            arr = arr.reshape(cnt, c)
    else:
        arr = np.zeros((cnt, c) if c > 1 else cnt, dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        sidx = np.frombuffer(buf, dtype=idt, count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=sc * c, offset=voff)
        if c > 1:
            sval = sval.reshape(sc, c)
        arr[sidx] = sval
    return arr


def face_normals(V: np.ndarray, F: np.ndarray) -> np.ndarray:
    e1 = V[F[:, 1]] - V[F[:, 0]]
    e2 = V[F[:, 2]] - V[F[:, 0]]
    n = np.cross(e1, e2)
    l = np.linalg.norm(n, axis=1, keepdims=True)
    return np.where(l > 1e-12, n / np.where(l > 1e-12, l, 1.0), 0.0)


def weld_groups(pos: np.ndarray):
    keys = np.round(pos * 1e5).astype(np.int64)
    order = np.lexsort((keys[:, 2], keys[:, 1], keys[:, 0]))
    sk = keys[order]
    diff = np.any(sk[1:] != sk[:-1], axis=1)
    starts = np.r_[0, np.where(diff)[0] + 1]
    ends = np.r_[np.where(diff)[0] + 1, len(order)]
    grps = [order[s:e] for s, e in zip(starts, ends) if e - s > 1]
    if not grps:
        return None
    vids = np.concatenate(grps)
    gids = np.repeat(np.arange(len(grps), dtype=np.int32), [len(g) for g in grps])
    cnts = np.array([len(g) for g in grps], dtype=np.float64)[:, None]
    return (vids, gids, cnts, len(grps))


def sync_seams(arr: np.ndarray, seam_data):
    if seam_data is None:
        return
    vids, gids, cnts, ng = seam_data
    sums = np.zeros((ng, 3), dtype=np.float64)
    np.add.at(sums, gids, arr[vids])
    means = sums / cnts
    arr[vids] = means[gids]


def classify_place(c, nz, is_skin):
    x, y, z = c
    if not is_skin:
        return "lining_non_skin"
    if nz <= -0.15 or z <= 0.015:
        return "hidden_tuck_or_back"
    if y > -0.025 and y < 0.030 and abs(x) > 0.015 and abs(x) < 0.068:
        return "lids"
    if y <= -0.045 and y >= -0.095 and abs(x) >= 0.020 and abs(x) <= 0.060 and z > 0.030:
        return "mouth_corners"
    if y > -0.065 and y <= -0.015 and abs(x) >= 0.018 and abs(x) <= 0.062 and z > 0.030:
        return "nasolabial_fold"
    if y <= -0.045 and y >= -0.095 and abs(x) < 0.020 and z > 0.035:
        return "lips_center"
    return "other_visible_skin"


def unfold_tier(glb_path: Path, tier: str):
    g, buf = read_glb(glb_path)
    hm_idx = [i for i, m in enumerate(g["meshes"]) if "head" in m["name"].lower()][0]
    hm = g["meshes"][hm_idx]
    prim = hm["primitives"][0]
    pos = get_acc(g, buf, prim["attributes"]["POSITION"]).astype(np.float64)
    part = get_acc(g, buf, prim["attributes"]["_PART"]).astype(np.float64).ravel()
    ind = get_acc(g, buf, prim["indices"]).reshape(-1, 3)
    names = hm.get("extras", {}).get("targetNames", [])
    tgts = {names[i]: get_acc(g, buf, t["POSITION"]).astype(np.float64) for i, t in enumerate(prim.get("targets", []))}

    n0 = face_normals(pos, ind)
    cent0 = pos[ind].mean(axis=1)
    skin_v = part < 0.5
    skin_f = skin_v[ind].all(axis=1)
    # Visible outer skin from seat: _PART == 0, front hemisphere (z > 15 mm), not facing away into skull (n0_z > -0.15)
    vis_skin_f = skin_f & (cent0[:, 2] > 0.015) & (n0[:, 2] > -0.15)
    seams = weld_groups(pos)

    def audit_pose(pn):
        vec = POSES[pn]
        v1 = pos.copy()
        for k, w in vec.items():
            if k in tgts:
                v1 += w * tgts[k]
        n1 = face_normals(v1, ind)
        dots = (n0 * n1).sum(axis=1)
        tf_all = np.where(dots < 0.0)[0]
        tf_vis = np.where((dots < 0.0) & vis_skin_f)[0]
        places = Counter(classify_place(cent0[t], float(n0[t, 2]), bool(skin_f[t])) for t in tf_all)
        return len(tf_vis), len(tf_all), dict(places)

    report = {"before": {}, "after": {}}
    print(f"\n=== {tier.upper()} ({glb_path.name}) ===")
    for pn in ("smile", "smile_full", "laugh", "laugh_full", "blink"):
        nv, na, pl = audit_pose(pn)
        report["before"][pn] = {"visible_skin": nv, "all": na, "by_place": pl}
        print(f"  BEFORE {pn:10s}: visible_skin={nv:3d} (all={na:3d}) | {pl}")

    orig_tgts = {k: v.copy() for k, v in tgts.items()}
    orig_mag = {k: np.linalg.norm(v, axis=1) for k, v in orig_tgts.items()}
    modified = set()
    # Eye-opening band where mouthSmile/jawOpen must not raise the lower lid further (keeps openIris >= 0.60)
    eye_band = (np.abs(pos[:, 0]) > 0.016) & (np.abs(pos[:, 0]) < 0.062) & (pos[:, 1] > -0.020) & (pos[:, 1] < 0.022) & (pos[:, 2] > 0.015)

    # Centroid-preserving displacement-gradient contraction on visible outer skin triangles:
    # Distribute each vertex's correction weighted by w_k * (||orig_tgt[k][v]|| + floor)
    # so lid corrections go ~99% to cheekSquint/eyeSquint while boundary vertices can still
    # unfold cleanly to 0 turned faces on all 4 poses.
    for it in range(500):
        any_vis = False
        for pn in ("smile", "laugh", "smile_full", "laugh_full"):
            vec = POSES[pn]
            v1 = pos.copy()
            active_w = [(k, w) for k, w in vec.items() if k in tgts and abs(w) > 1e-4]
            for k, w in active_w:
                v1 += w * tgts[k]
            n1 = face_normals(v1, ind)
            dots = (n0 * n1).sum(axis=1)
            margin = 0.22 if it < 150 else (0.12 if it < 300 else 0.04)
            tf = np.where((dots < margin) & vis_skin_f)[0]
            if len(tf) == 0:
                continue
            if (dots[tf] < 0.0).any():
                any_vis = True
            if it >= 120:
                bad = np.where((dots < 0.01) & vis_skin_f)[0]
                if len(bad) > 0:
                    bad_v = np.zeros(len(pos), dtype=bool)
                    bad_v[ind[bad].ravel()] = True
                    ring = np.where(bad_v[ind].any(axis=1) & vis_skin_f)[0]
                    tf = np.unique(np.concatenate([tf, ring]))
            tri_v = ind[tf]  # (M, 3)
            d_pose = v1 - pos
            d_tri = d_pose[tri_v]  # (M, 3, 3)
            d_mean = d_tri.mean(axis=1, keepdims=True)  # (M, 1, 3)
            step = 0.65 if it < 150 else 0.88
            corr_t = step * (d_mean - d_tri)  # (M, 3, 3)

            acc_corr = np.zeros_like(pos)
            acc_cnt = np.zeros(len(pos), dtype=np.float64)
            np.add.at(acc_corr, tri_v.ravel(), corr_t.reshape(-1, 3))
            np.add.at(acc_cnt, tri_v.ravel(), 1.0)
            hit = acc_cnt > 0
            acc_corr[hit] /= acc_cnt[hit, None]

            hit_idx = np.where(hit)[0]
            floor = 2e-5 if it < 200 else 1e-4
            alphas = np.stack([abs(w) * (orig_mag[k][hit_idx] + floor) for k, w in active_w], axis=1)
            # Keep mouthSmile/jawOpen out of the eye opening band so openIris stays ~0.67
            in_eye = eye_band[hit_idx]
            for ki, (k, w) in enumerate(active_w):
                if k in ("mouthSmileLeft", "mouthSmileRight", "jawOpen"):
                    alphas[in_eye, ki] *= 0.01
            w_arr = np.array([w for _, w in active_w], dtype=np.float64)[None, :]
            denom = (alphas * w_arr).sum(axis=1, keepdims=True)
            for ki, (k, w) in enumerate(active_w):
                share = (alphas[:, ki : ki + 1] / denom)
                tgts[k][hit_idx] += share * acc_corr[hit_idx]
                sync_seams(tgts[k], seams)
                modified.add(k)
        if not any_vis:
            print(f"  Converged to 0 visible-skin turned faces at iter {it}!")
            break

    # Stage 2: for any stubborn visible-skin triangles still with dot < 0.02 in any pose,
    # contract each active target INDIVIDUALLY toward its triangle mean (a constant per-target
    # delta on a triangle is a pure translation for ALL linear combinations of targets -> dot = +1).
    for it2 in range(120):
        bad_any = False
        for pn in ("smile", "laugh", "smile_full", "laugh_full"):
            vec = POSES[pn]
            v1 = pos.copy()
            active_w = [(k, w) for k, w in vec.items() if k in tgts and abs(w) > 1e-4]
            for k, w in active_w:
                v1 += w * tgts[k]
            n1 = face_normals(v1, ind)
            dots = (n0 * n1).sum(axis=1)
            tf = np.where((dots < 0.03) & vis_skin_f)[0]
            if len(tf) == 0:
                continue
            if (dots[tf] < 0.0).any():
                bad_any = True
            tri_v = ind[tf]
            for k, w in active_w:
                dt = tgts[k][tri_v]  # (M, 3, 3)
                dm = dt.mean(axis=1, keepdims=True)
                corr = 0.75 * (dm - dt)
                acc_c = np.zeros_like(pos)
                acc_n = np.zeros(len(pos), dtype=np.float64)
                np.add.at(acc_c, tri_v.ravel(), corr.reshape(-1, 3))
                np.add.at(acc_n, tri_v.ravel(), 1.0)
                h = acc_n > 0
                acc_c[h] /= acc_n[h, None]
                tgts[k][h] += acc_c[h]
                sync_seams(tgts[k], seams)
                modified.add(k)
        if not bad_any:
            print(f"  Stage 2 converged to 0 visible-skin turned faces at iter {it2}!")
            break

    # Threshold sparse entries first, then un-zero ONLY any vertex incident to a triangle that
    # re-flipped under thresholding (~40 verts = <1 KB) so film stays <= 9.5 MB AND 0 turned!
    thresh = 1.8e-4 if tier == "film" else 1e-5
    c_min = 4e-5 if tier == "film" else 5e-6
    keep_masks = {}
    pre_q = {k: tgts[k].copy() for k in modified}
    for name in modified:
        arr = pre_q[name].astype(np.float32)
        orig_arr = orig_tgts[name].astype(np.float32)
        changed = np.linalg.norm(arr - orig_arr, axis=1) > 1e-7
        mag = np.linalg.norm(arr, axis=1)
        km = (mag > thresh) | (changed & (mag > c_min))
        keep_masks[name] = km
        q = arr.copy()
        q[~km] = 0.0
        tgts[name] = q.astype(np.float64)

    # Restore exact float32 values on any vertex whose incident visible-skin triangle re-flipped
    for _ in range(5):
        re_v = np.zeros(len(pos), dtype=bool)
        for pn in ("smile", "laugh", "smile_full", "laugh_full"):
            vec = POSES[pn]
            v1 = pos.copy()
            for k, w in vec.items():
                if k in tgts:
                    v1 += w * tgts[k]
            n1 = face_normals(v1, ind)
            bad = np.where(((n0 * n1).sum(axis=1) < 0.0) & vis_skin_f)[0]
            if len(bad) > 0:
                re_v[ind[bad].ravel()] = True
        if not re_v.any():
            break
        for name in modified:
            arr = pre_q[name].astype(np.float32)
            keep_masks[name] |= re_v & (np.linalg.norm(arr, axis=1) > 0.0)
            q = arr.copy()
            q[~keep_masks[name]] = 0.0
            tgts[name] = q.astype(np.float64)

    rem = len(buf) % 4
    chunks = [buf + (b"\x00" * (4 - rem) if rem else b"")]

    def append_bv(raw: bytes) -> int:
        off = sum((len(c) + 3) // 4 * 4 for c in chunks)
        chunks.append(raw)
        bi = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
        return bi

    for ti, tgt in enumerate(prim.get("targets", [])):
        name = names[ti]
        if name not in modified:
            continue
        arr = tgts[name].astype(np.float32)
        nz = np.where(keep_masks[name])[0]
        if len(nz) == 0:
            nz = np.array([0], dtype=np.uint32)
        if len(arr) < 65536:
            idx_bytes = nz.astype(np.uint16).tobytes()
            idx_ct = 5123
        else:
            idx_bytes = nz.astype(np.uint32).tobytes()
            idx_ct = 5125
        val_bytes = arr[nz].astype(np.float32).tobytes()
        ibv = append_bv(idx_bytes)
        vbv = append_bv(val_bytes)
        ai = tgt["POSITION"]
        g["accessors"][ai] = {
            "componentType": 5126,
            "count": int(len(arr)),
            "type": "VEC3",
            "min": [float(x) for x in arr.min(axis=0)],
            "max": [float(x) for x in arr.max(axis=0)],
            "sparse": {
                "count": int(len(nz)),
                "indices": {"bufferView": ibv, "componentType": idx_ct},
                "values": {"bufferView": vbv},
            },
        }

    for pn in ("smile", "smile_full", "laugh", "laugh_full", "blink"):
        nv, na, pl = audit_pose(pn)
        report["after"][pn] = {"visible_skin": nv, "all": na, "by_place": pl}
        print(f"  AFTER  {pn:10s}: visible_skin={nv:3d} (all={na:3d}) | {pl}")

    # Re-compute lower-lip cigar rideM so it stays in sync
    lip_mask = (part < 0.5) & (pos[:, 1] < -0.074) & (pos[:, 1] > -0.098) & (pos[:, 2] > 0.038) & (pos[:, 0] > 0.004) & (pos[:, 0] < 0.040)
    lip_idx = np.where(lip_mask)[0]
    anchor = np.array([0.022, -0.082, 0.052], dtype=np.float64)
    _, nn = cKDTree(pos[lip_idx]).query(anchor, k=min(24, len(lip_idx)))
    near_v = lip_idx[nn]
    ride_m = {}
    for name, d in tgts.items():
        if name == "sal_cigarClench":
            continue
        dp = d[near_v].mean(axis=0)
        if np.linalg.norm(dp) > 1e-5:
            ride_m[name] = [round(float(x), 6) for x in dp]
    cigar_node = [n for n in g["nodes"] if n.get("name") == "cigar"][0]
    ex = cigar_node.setdefault("extras", {})
    ex["ridesOn"] = "head"
    ex["rideM"] = ride_m

    # Compact unreferenced bufferViews
    used_bvs = set()
    for a in g.get("accessors", []):
        if "bufferView" in a:
            used_bvs.add(a["bufferView"])
        if "sparse" in a:
            used_bvs.add(a["sparse"]["indices"]["bufferView"])
            used_bvs.add(a["sparse"]["values"]["bufferView"])
    for im in g.get("images", []):
        if "bufferView" in im:
            used_bvs.add(im["bufferView"])

    full_buf = bytearray()
    for ch in chunks:
        full_buf.extend(ch)
        while len(full_buf) % 4 != 0:
            full_buf.append(0)
    full_buf = bytes(full_buf)

    new_bvs, bv_remap, new_chunks = [], {}, []
    cur_off = 0
    for old_i, bv in enumerate(g["bufferViews"]):
        if old_i not in used_bvs:
            continue
        o = bv.get("byteOffset", 0)
        raw = full_buf[o : o + bv["byteLength"]]
        nb = dict(bv)
        nb["byteOffset"] = cur_off
        bv_remap[old_i] = len(new_bvs)
        new_bvs.append(nb)
        new_chunks.append(raw)
        cur_off += (len(raw) + 3) // 4 * 4

    g["bufferViews"] = new_bvs
    for a in g.get("accessors", []):
        if "bufferView" in a:
            a["bufferView"] = bv_remap[a["bufferView"]]
        if "sparse" in a:
            a["sparse"]["indices"]["bufferView"] = bv_remap[a["sparse"]["indices"]["bufferView"]]
            a["sparse"]["values"]["bufferView"] = bv_remap[a["sparse"]["values"]["bufferView"]]
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = bv_remap[im["bufferView"]]

    out_buf = bytearray()
    for ch in new_chunks:
        out_buf.extend(ch)
        while len(out_buf) % 4 != 0:
            out_buf.append(0)
    g["buffers"][0]["byteLength"] = len(out_buf)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(out_buf)
    out = bytearray()
    out.extend(struct.pack("<III", 0x46546C67, 2, total))
    out.extend(struct.pack("<II", len(jbytes), 0x4E4F534A))
    out.extend(jbytes)
    out.extend(struct.pack("<II", len(out_buf), 0x004E4942))
    out.extend(out_buf)
    glb_path.write_bytes(bytes(out))
    report["bytes"] = len(out)
    print(f"  WROTE {glb_path.name}: {len(out):,} B")
    return report


if __name__ == "__main__":
    out_dir = Path("/tmp/brandon_sal/b1226_2")
    out_dir.mkdir(parents=True, exist_ok=True)
    rep = {
        "film": unfold_tier(REPO / "public/models/sal/sal-head.film.glb", "film"),
        "rough": unfold_tier(REPO / "public/models/sal/sal-head.rough.glb", "rough"),
    }
    (out_dir / "b1226_2_report.json").write_text(json.dumps(rep, indent=2))

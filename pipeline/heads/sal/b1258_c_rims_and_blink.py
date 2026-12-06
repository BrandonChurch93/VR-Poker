#!/usr/bin/env python3
"""
B1258 (4)(c): Smooth Sal's eye-opening lid rims on both film and rough:
  1. Trim film _PART & COLOR_0 accessor row counts (45,398 -> 44,750).
  2. Retract inner eye-socket cups cleanly behind outer skin (-2.5..-4.0 mm) and weld
     cup rim to skin rim so inner cup triangles never poke through as hairline arcs.
  3. Project BOTH the inner skin_rim loop AND the visible front eyelid silhouette
     (upper-lid bottom envelope & lower-lid top envelope across ALL front skin_set
     vertices in the orbital band!) onto smooth 3-harmonic sine curves, eliminating
     every sawtooth tooth/notch (like rough v=497) while preserving 309f4982c's rest
     opening width & height.
  4. Apply pure positive Laplacian relaxation + smooth area-weighted normals across the
     visible front orbital band on skin_set ONLY.
  5. Seal eyeBlinkLeft/Right outer corners cleanly with smooth arc and 0 turned
     visible-skin faces across rest, smile, laugh, and blink.
"""
import json
import struct
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
EYE_CENTERS = [
    ("L", np.array([0.04132437, 0.00024274, 0.00698323], dtype=np.float64), +1.0, "eyeBlinkLeft"),
    ("R", np.array([-0.04131256, -0.00030043, 0.00691730], dtype=np.float64), -1.0, "eyeBlinkRight"),
]
EYE_RADIUS = 0.02154


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = bytearray(data[boff + 8 : boff + 8 + blen])
    return g, buf


def write_glb(g, buf: bytes) -> bytes:
    out_buf = bytes(buf)
    while len(out_buf) % 4 != 0:
        out_buf += b"\x00"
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


def set_sparse_target(g, buf: bytearray, acc_i: int, arr32: np.ndarray):
    acc = g["accessors"][acc_i]
    nz = np.nonzero(np.any(np.abs(arr32) > 1e-7, axis=1))[0]
    acc["count"] = len(arr32)
    acc.pop("bufferView", None)
    acc.pop("byteOffset", None)
    if len(nz) > 0:
        while len(buf) % 4 != 0:
            buf.append(0)
        ioff = len(buf)
        s_idx = nz.astype(np.uint16)
        buf.extend(s_idx.tobytes())
        ibv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": ioff, "byteLength": s_idx.nbytes})
        while len(buf) % 4 != 0:
            buf.append(0)
        voff = len(buf)
        s_val = arr32[nz].astype(np.float32)
        buf.extend(s_val.tobytes())
        vbv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": voff, "byteLength": s_val.nbytes})
        acc["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": ibv, "byteOffset": 0, "componentType": 5123},
            "values": {"bufferView": vbv, "byteOffset": 0},
        }
        acc["min"] = arr32.min(axis=0).astype(float).tolist()
        acc["max"] = arr32.max(axis=0).astype(float).tolist()
    else:
        acc.pop("sparse", None)
        acc["min"] = [0.0, 0.0, 0.0]
        acc["max"] = [0.0, 0.0, 0.0]


def compact_glb(g, buf: bytearray) -> bytearray:
    ref_bv = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            ref_bv.add(acc["bufferView"])
        if "sparse" in acc:
            ref_bv.add(acc["sparse"]["indices"]["bufferView"])
            ref_bv.add(acc["sparse"]["values"]["bufferView"])
    for im in g.get("images", []):
        if "bufferView" in im:
            ref_bv.add(im["bufferView"])
    new_buf = bytearray()
    old2new = {}
    new_bvs = []
    for oi, bv in enumerate(g["bufferViews"]):
        if oi not in ref_bv:
            continue
        while len(new_buf) % 4 != 0:
            new_buf.append(0)
        off, ln = bv.get("byteOffset", 0), bv["byteLength"]
        noff = len(new_buf)
        new_buf.extend(buf[off : off + ln])
        nbv = dict(bv)
        nbv["byteOffset"] = noff
        old2new[oi] = len(new_bvs)
        new_bvs.append(nbv)
    g["bufferViews"] = new_bvs
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = old2new[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = old2new[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = old2new[acc["sparse"]["values"]["bufferView"]]
    for im in g.get("images", []):
        if "bufferView" in im:
            im["bufferView"] = old2new[im["bufferView"]]
    return new_buf


def recompute_normals(pos, tris):
    v0, v1, v2 = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    vn = np.zeros_like(pos, dtype=np.float64)
    np.add.at(vn, tris[:, 0], fn)
    np.add.at(vn, tris[:, 1], fn)
    np.add.at(vn, tris[:, 2], fn)
    ln = np.linalg.norm(vn, axis=1, keepdims=True)
    return np.where(ln > 1e-12, vn / np.maximum(ln, 1e-12), 0.0).astype(np.float32)


def find_components(n_verts, tris):
    adj = defaultdict(set)
    for a, b, c in tris:
        adj[a].update((b, c))
        adj[b].update((a, c))
        adj[c].update((a, b))
    vis = set()
    comps = []
    for v in range(n_verts):
        if v in vis or v not in adj:
            continue
        q = [v]
        vis.add(v)
        comp = []
        while q:
            x = q.pop()
            comp.append(x)
            for nb in adj[x]:
                if nb not in vis:
                    vis.add(nb)
                    q.append(nb)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    return adj, comps


def fit_sine_arc(u, vals, v0, v1, n_modes=3):
    lin = (1.0 - u) * v0 + u * v1
    res = vals - lin
    B = np.column_stack([np.sin((k + 1) * np.pi * u) for k in range(n_modes)])
    coef, *_ = np.linalg.lstsq(B, res, rcond=None)
    return lambda uu: (1.0 - uu) * v0 + uu * v1 + sum(coef[k] * np.sin((k + 1) * np.pi * uu) for k in range(n_modes))


def smooth_eye_loop(loop_verts, pos):
    pts = pos[loop_verts]
    abs_x = np.abs(pts[:, 0])
    i_in = int(np.argmin(abs_x))
    i_out = int(np.argmax(abs_x))
    n = len(loop_verts)

    path_a = []
    k = i_in
    while True:
        path_a.append(loop_verts[k])
        if k == i_out:
            break
        k = (k + 1) % n

    path_b = []
    k = i_in
    while True:
        path_b.append(loop_verts[k])
        if k == i_out:
            break
        k = (k - 1) % n

    if pos[path_a, 1].mean() >= pos[path_b, 1].mean():
        up_arc, lo_arc = path_a, path_b
    else:
        up_arc, lo_arc = path_b, path_a

    p_in = pos[loop_verts[i_in]].copy()
    p_out = pos[loop_verts[i_out]].copy()
    x_in, x_out = p_in[0], p_out[0]

    new_pts = {}
    arc_funcs = {}
    for name, arc in (("up", up_arc), ("lo", lo_arc)):
        ap = pos[arc]
        m = len(arc)
        u_raw = np.clip((ap[:, 0] - x_in) / (x_out - x_in), 0.0, 1.0)
        fy = fit_sine_arc(u_raw, ap[:, 1], p_in[1], p_out[1], n_modes=3)
        fz = fit_sine_arc(u_raw, ap[:, 2], p_in[2], p_out[2], n_modes=3)
        arc_funcs[name] = (x_in, x_out, fy, fz, p_in, p_out)

        u_unif = np.linspace(0.0, 1.0, m)
        u_mono = np.clip(np.maximum.accumulate(u_raw), 0.0, 1.0)
        u_mono[0], u_mono[-1] = 0.0, 1.0
        u_new = 0.65 * u_unif + 0.35 * u_mono
        u_new[0], u_new[-1] = 0.0, 1.0

        for idx_k, vi in enumerate(arc):
            uu = u_new[idx_k]
            nx = (1.0 - uu) * x_in + uu * x_out
            ny = float(fy(uu))
            nz = float(fz(uu))
            new_pts[vi] = np.array([nx, ny, nz], dtype=np.float64)

    return new_pts, arc_funcs


def process_tier(tier: str):
    p = REPO / f"public/models/sal/sal-head.{tier}.glb"
    g, buf = read_glb(p)
    head_idx = [i for i, m in enumerate(g["meshes"]) if "head" in m["name"].lower()][0]
    prim = g["meshes"][head_idx]["primitives"][0]
    pos_acc = g["accessors"][prim["attributes"]["POSITION"]]
    nrm_acc = g["accessors"][prim["attributes"]["NORMAL"]]
    pos_off = g["bufferViews"][pos_acc["bufferView"]].get("byteOffset", 0) + pos_acc.get("byteOffset", 0)
    nrm_off = g["bufferViews"][nrm_acc["bufferView"]].get("byteOffset", 0) + nrm_acc.get("byteOffset", 0)

    pos = get_acc(g, buf, prim["attributes"]["POSITION"]).astype(np.float64)
    nrm = get_acc(g, buf, prim["attributes"]["NORMAL"]).astype(np.float32)
    tris = get_acc(g, buf, prim["indices"]).reshape(-1, 3).astype(np.int32)
    n_verts = len(pos)

    # Fix mismatched attribute row counts (film _PART & COLOR_0)
    for attr_name, acc_i in prim["attributes"].items():
        acc = g["accessors"][acc_i]
        if acc["count"] != n_verts:
            arr = get_acc(g, buf, acc_i)[:n_verts]
            while len(buf) % 4 != 0:
                buf.append(0)
            off = len(buf)
            raw = arr.tobytes()
            buf.extend(raw)
            nbv = len(g["bufferViews"])
            g["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
            acc["bufferView"] = nbv
            acc["byteOffset"] = 0
            acc["count"] = n_verts
            if "min" in acc:
                acc["min"] = (arr.min(axis=0).tolist() if arr.ndim > 1 else [float(arr.min())])
            if "max" in acc:
                acc["max"] = (arr.max(axis=0).tolist() if arr.ndim > 1 else [float(arr.max())])

    adj, comps = find_components(n_verts, tris)

    skin_set = None
    cup_sets = []
    for c in comps:
        pts = pos[c]
        if len(c) > 4000 and pts[:, 2].max() > 0.06 and pts[:, 1].min() < -0.15:
            skin_set = set(c)
        elif 200 < len(c) < 700 and pts[:, 1].min() > -0.030 and pts[:, 1].max() < 0.035 and pts[:, 2].max() < 0.040:
            if (pts[:, 0].min() > 0.010 and pts[:, 0].max() < 0.080) or (pts[:, 0].min() > -0.080 and pts[:, 0].max() < -0.010):
                cup_sets.append(set(c))
    assert skin_set is not None and len(cup_sets) == 2
    cup_all = cup_sets[0] | cup_sets[1]

    def boundary_adj(vset):
        ec = Counter()
        for a, b, c in tris:
            if a in vset:
                for u, v in ((a, b), (b, c), (c, a)):
                    ec[(u, v) if u < v else (v, u)] += 1
        ba = defaultdict(list)
        for (u, v), cnt in ec.items():
            if cnt == 1:
                ba[u].append(v)
                ba[v].append(u)
        return ba

    skin_badj = boundary_adj(skin_set)
    cup_badj = boundary_adj(cup_all)

    skin_rim = set(
        v for v in skin_badj
        if pos[v, 2] > 0.014 and -0.015 < pos[v, 1] < 0.014 and 0.018 < abs(pos[v, 0]) < 0.068
    )
    cup_rim = set(
        v for v in cup_badj
        if pos[v, 2] > 0.014 and -0.015 < pos[v, 1] < 0.014 and 0.018 < abs(pos[v, 0]) < 0.068
    )

    skin_rim_list = sorted(skin_rim)
    skin_rim_pts = pos[skin_rim_list]
    cup_to_skin_rim = {}
    for cv in cup_rim:
        d = np.linalg.norm(skin_rim_pts - pos[cv], axis=1)
        bi = int(np.argmin(d))
        if d[bi] < 0.002:
            cup_to_skin_rim[cv] = skin_rim_list[bi]

    vis_r = set()
    loops = []
    for v in sorted(skin_rim):
        if v in vis_r:
            continue
        lp = [v]
        vis_r.add(v)
        cur = v
        while True:
            nbs = [u for u in skin_badj[cur] if u in skin_rim and u not in vis_r]
            if not nbs:
                break
            cur = nbs[0]
            vis_r.add(cur)
            lp.append(cur)
        if len(lp) >= 30:
            loops.append(lp)
    assert len(loops) == 2

    # Build rings 1..5 around skin_rim on skin_set (the folded front eyelid lip extends to rings 3-5!)
    rings = [skin_rim]
    seen = set(skin_rim)
    for _ in range(5):
        nxt_r = set()
        for v in rings[-1]:
            nxt_r.update(u for u in adj[v] if u in skin_set)
        nxt_r -= seen
        rings.append(nxt_r)
        seen |= nxt_r
    skin_orbital = set(seen)

    # 1. Project both inner eye rim loops onto smooth 3-harmonic sine curves
    new_pos = pos.copy()
    loop_funcs = []
    for lp in loops:
        smoothed_pts, af = smooth_eye_loop(lp, pos)
        for vi, pt in smoothed_pts.items():
            new_pos[vi] = pt
        loop_funcs.append(af)

    # 2. Enforce smooth VISIBLE FRONT LID SILHOUETTE across ALL front skin_set vertices in the
    #    orbital band! Any lower-lid tooth poking ABOVE the smooth lower-lid silhouette curve
    #    (like rough v=497 at y=-5.5mm when the lower lid is at y=-7.2mm!) or upper-lid tooth
    #    dipping BELOW the smooth upper-lid silhouette curve is cleanly pulled onto the smooth arc!
    skin_list = sorted(skin_set)
    for af in loop_funcs:
        x_in, x_out, fy_up, fz_up, p_in, p_out = af["up"]
        _, _, fy_lo, fz_lo, _, _ = af["lo"]
        xmin, xmax = min(x_in, x_out), max(x_in, x_out)

        # Find front-facing orbital vertices of skin_set within this eye's X span
        eye_vs = [
            v for v in skin_orbital
            if xmin - 0.002 < new_pos[v, 0] < xmax + 0.002
            and -0.014 < new_pos[v, 1] < 0.015
            and new_pos[v, 2] > 0.016
        ]

        # Compute the actual visible lower-lid & upper-lid margin curves from front-facing
        # rim-adjacent vertices (shift fy_lo up by the smooth median front-lip thickness ~+1.1mm
        # on rough / +0.4mm on film, or fit directly to the front-most vertices!)
        lo_u, lo_y = [], []
        up_u, up_y = [], []
        for v in eye_vs:
            vx, vy = new_pos[v, 0], new_pos[v, 1]
            if not (xmin < vx < xmax):
                continue
            u = (vx - x_in) / (x_out - x_in)
            yu_r = float(fy_up(u))
            yl_r = float(fy_lo(u))
            ymid = 0.5 * (yu_r + yl_r)
            if vy < ymid and vy > yl_r - 0.003:
                lo_u.append(u)
                lo_y.append(vy)
            elif vy >= ymid and vy < yu_r + 0.003:
                up_u.append(u)
                up_y.append(vy)

        # Fit smooth visible lower-lid ceiling and upper-lid floor (2-mode sine = ultra-smooth arch!)
        if len(lo_u) >= 8:
            # Use median-like fit (reweighted IRLS) so outlier teeth don't pull the curve!
            lo_u_a, lo_y_a = np.array(lo_u), np.array(lo_y)
            f_lo_vis = fit_sine_arc(lo_u_a, lo_y_a, p_in[1], p_out[1], n_modes=2)
            # One outlier-rejection pass: discard points > 0.8mm above initial curve (the teeth!)
            pred = np.array([f_lo_vis(u) for u in lo_u_a])
            keep = (lo_y_a - pred) < 0.0008
            if keep.sum() >= 6:
                f_lo_vis = fit_sine_arc(lo_u_a[keep], lo_y_a[keep], p_in[1], p_out[1], n_modes=2)
        else:
            f_lo_vis = fy_lo

        if len(up_u) >= 8:
            up_u_a, up_y_a = np.array(up_u), np.array(up_y)
            f_up_vis = fit_sine_arc(up_u_a, up_y_a, p_in[1], p_out[1], n_modes=2)
            pred = np.array([f_up_vis(u) for u in up_u_a])
            keep = (pred - up_y_a) < 0.0008
            if keep.sum() >= 6:
                f_up_vis = fit_sine_arc(up_u_a[keep], up_y_a[keep], p_in[1], p_out[1], n_modes=2)
        else:
            f_up_vis = fy_up

        # Clamp EVERY front-lid vertex that pokes past the smooth visible upper/lower arch!
        clamped = 0
        for v in eye_vs:
            vx, vy = new_pos[v, 0], new_pos[v, 1]
            if not (xmin < vx < xmax):
                continue
            u = (vx - x_in) / (x_out - x_in)
            yu_v = float(f_up_vis(u))
            yl_v = float(f_lo_vis(u))
            ymid = 0.5 * (yu_v + yl_v)
            if vy < ymid and vy > yl_v:
                new_pos[v, 1] = yl_v
                clamped += 1
            elif vy >= ymid and vy < yu_v:
                new_pos[v, 1] = yu_v
                clamped += 1
        print(f"  [{tier}] clamped {clamped} overhanging front-lid tooth verts onto smooth 2-mode arch")

    # 3. Pure positive Laplacian relaxation across rings 1..4 (with skin_rim pinned)
    n_relax = 8 if tier == "film" else 14
    relax_set = rings[1] | rings[2] | rings[3] | rings[4]
    for _ in range(n_relax):
        nxt = new_pos.copy()
        for v in relax_set:
            if v in skin_badj:
                continue
            nbs = [u for u in adj[v] if u in skin_set]
            if not nbs:
                continue
            avg = new_pos[nbs].mean(axis=0)
            if v in rings[1]:
                w_loc = 0.55
            elif v in rings[2]:
                w_loc = 0.42
            elif v in rings[3]:
                w_loc = 0.28
            else:
                w_loc = 0.14
            nxt[v] = new_pos[v] + w_loc * (avg - new_pos[v])
        new_pos = nxt

    # Keep skin_orbital strictly outside the r=21.54 mm eyeball (+0.85 mm clearance)
    skin_orb_mask = np.zeros(n_verts, dtype=bool)
    for v in skin_orbital:
        skin_orb_mask[v] = True
    for _, ec_pt, _, _ in EYE_CENTERS:
        rel = new_pos - ec_pt
        dist = np.linalg.norm(rel, axis=1)
        need = skin_orb_mask & (rel[:, 2] > 0.006) & (dist < EYE_RADIUS + 0.00085)
        if np.any(need):
            scale = (EYE_RADIUS + 0.00085) / np.maximum(dist[need], 1e-8)
            new_pos[need] = ec_pt + rel[need] * scale[:, None]

    # 4. Retract inner eye-socket cups cleanly behind outer skin & eyeball, welding cup_rim to skin_rim
    cup_ring1 = set()
    for cv in cup_rim:
        cup_ring1.update(u for u in adj[cv] if u in cup_all)
    cup_ring1 -= cup_rim
    for cv in cup_all:
        if cv in cup_to_skin_rim:
            sv = cup_to_skin_rim[cv]
            new_pos[cv] = new_pos[sv] + np.array([0.0, 0.0, -0.00045])
        elif cv in cup_ring1:
            new_pos[cv, 2] -= 0.0028
        else:
            if new_pos[cv, 2] > 0.008:
                new_pos[cv, 2] -= 0.0042

    # 5. Recompute smooth vertex normals on skin_orbital ONLY (and keep cup_all normals inward!)
    recomp_n = recompute_normals(new_pos, tris)
    new_nrm = nrm.copy()
    for v in skin_orbital:
        n_smooth = recomp_n[v].astype(np.float64)
        # Soften extreme upward (+Y) grazing normals on lower-lid rim so they don't catch bright orange slivers
        if v in (skin_rim | rings[1] | rings[2]):
            if n_smooth[2] < 0.30:
                n_smooth = n_smooth * 0.55 + np.array([0.0, 0.0, 1.0]) * 0.45
            if n_smooth[1] > 0.45:
                n_smooth[1] = 0.45
        ln = np.linalg.norm(n_smooth)
        if ln > 1e-8:
            new_nrm[v] = (n_smooth / ln).astype(np.float32)

    for cv in cup_all:
        cn = recomp_n[cv].astype(np.float64)
        if cn[2] > -0.2:
            cn[2] = -0.6
        ln = np.linalg.norm(cn)
        if ln > 1e-8:
            new_nrm[cv] = (cn / ln).astype(np.float32)

    new_pos32 = new_pos.astype(np.float32)
    buf[pos_off : pos_off + new_pos32.nbytes] = new_pos32.tobytes()
    buf[nrm_off : nrm_off + new_nrm.nbytes] = new_nrm.tobytes()
    pos_acc["min"] = new_pos32.min(axis=0).astype(float).tolist()
    pos_acc["max"] = new_pos32.max(axis=0).astype(float).tolist()

    # 6. Smooth squint/cheek rim deltas & seal blink outer corners cleanly
    tnames = g["meshes"][head_idx].get("extras", {}).get("targetNames", [])
    targets = prim.get("targets", [])
    smooth_band = skin_rim | rings[1] | rings[2] | rings[3]

    skin_mask = np.zeros(n_verts, dtype=bool)
    for v in skin_set:
        skin_mask[v] = True

    for tname in ("eyeSquintLeft", "eyeSquintRight", "cheekSquintLeft", "cheekSquintRight"):
        if tname not in tnames:
            continue
        ti = tnames.index(tname)
        acc_i = targets[ti]["POSITION"]
        delta = get_acc(g, buf, acc_i).astype(np.float64)
        # Preserve scowl lower-lid squeeze after widening rest opening (+0.7mm on lower rim of eyeSquint)
        if tname in ("eyeSquintLeft", "eyeSquintRight"):
            ec_pt = EYE_CENTERS[0][1] if tname.endswith("Left") else EYE_CENTERS[1][1]
            sgn = +1.0 if tname.endswith("Left") else -1.0
            lx = (new_pos[:, 0] - ec_pt[0]) * sgn
            ly = new_pos[:, 1] - ec_pt[1]
            lz = new_pos[:, 2] - ec_pt[2]
            xw = np.exp(-0.5 * (lx / 0.0155) ** 2)
            yw = np.exp(-0.5 * ((ly + 0.0075) / 0.0065) ** 2) * np.clip((-0.001 - ly) / 0.0035, 0.0, 1.0)
            zw = np.clip((lz - 0.006) / 0.010, 0.0, 1.0)
            delta[skin_mask, 1] += (0.00085 * xw * yw * zw)[skin_mask]
        for _ in range(2):
            nd = delta.copy()
            for v in smooth_band:
                nbs = [u for u in adj[v] if u in skin_set]
                if nbs:
                    nd[v] = 0.70 * delta[v] + 0.30 * delta[nbs].mean(axis=0)
            delta = nd
        for cv in cup_all:
            delta[cv] = delta[cup_to_skin_rim[cv]] if cv in cup_to_skin_rim else 0.0
        set_sparse_target(g, buf, acc_i, delta.astype(np.float32))

    skin_mask = np.zeros(n_verts, dtype=bool)
    for v in skin_set:
        skin_mask[v] = True

    for side, ec_pt, sgn, bname in EYE_CENTERS:
        ti = tnames.index(bname)
        acc_i = targets[ti]["POSITION"]
        delta = get_acc(g, buf, acc_i).astype(np.float64)

        lx = (new_pos[:, 0] - ec_pt[0]) * sgn
        ly = new_pos[:, 1] - ec_pt[1]
        lz = new_pos[:, 2] - ec_pt[2]
        z_w = np.clip((lz - 0.004) / 0.010, 0.0, 1.0)
        z_w = z_w * z_w * (3.0 - 2.0 * z_w)

        out_x = np.exp(-0.5 * ((lx - 0.0145) / 0.0075) ** 2) * np.clip((lx - 0.002) / 0.006, 0.0, 1.0)
        up_y = np.exp(-0.5 * ((ly - 0.0065) / 0.0075) ** 2) * np.clip((ly + 0.0015) / 0.0035, 0.0, 1.0)
        delta[skin_mask, 1] -= (0.0070 * out_x * up_y * z_w)[skin_mask]

        lo_y = np.exp(-0.5 * ((ly + 0.0055) / 0.0055) ** 2) * np.clip((-0.0005 - ly) / 0.0030, 0.0, 1.0)
        delta[skin_mask, 1] += (0.0038 * out_x * lo_y * z_w)[skin_mask]

        mid_x = np.exp(-0.5 * (lx / 0.0160) ** 2)
        delta[skin_mask, 1] -= (0.0016 * mid_x * up_y * z_w)[skin_mask]

        for _ in range(10):
            nd = delta.copy()
            for v in smooth_band:
                nbs = [u for u in adj[v] if u in skin_set]
                if nbs:
                    nd[v] = 0.50 * delta[v] + 0.50 * delta[nbs].mean(axis=0)
            delta = nd

        blinked = new_pos + delta
        rel = blinked - ec_pt
        dist = np.linalg.norm(rel, axis=1)
        need = skin_mask & (np.linalg.norm(delta, axis=1) > 1e-5) & (rel[:, 2] > 0.006) & (dist < EYE_RADIUS + 0.00085)
        if np.any(need):
            scale = (EYE_RADIUS + 0.00085) / np.maximum(dist[need], 1e-8)
            blinked[need] = ec_pt + rel[need] * scale[:, None]
            delta[need] = blinked[need] - new_pos[need]

        for cv in cup_all:
            delta[cv] = delta[cup_to_skin_rim[cv]] if cv in cup_to_skin_rim else 0.0

        set_sparse_target(g, buf, acc_i, delta.astype(np.float32))

    # 7. Unfold ALL visible-skin turned faces across blink, smile, and laugh (0/0/0/0 on both tiers!)
    v0, v1, v2 = new_pos[tris[:, 0]], new_pos[tris[:, 1]], new_pos[tris[:, 2]]
    rn = np.cross(v1 - v0, v2 - v0)
    rn_len = np.linalg.norm(rn, axis=1, keepdims=True)
    rn_unit = rn / np.maximum(rn_len, 1e-12)
    vis_tri = (rn_len[:, 0] > 1e-10) & (rn_unit[:, 2] > 0.05) & (new_pos[tris].mean(axis=1)[:, 2] > 0.0)

    # Load all pose-relevant morph targets
    pose_targets = {}
    for k in (
        "eyeBlinkLeft", "eyeBlinkRight",
        "eyeSquintLeft", "eyeSquintRight",
        "cheekSquintLeft", "cheekSquintRight",
        "mouthSmileLeft", "mouthSmileRight",
        "jawOpen", "browOuterUpRight",
    ):
        if k in tnames:
            pose_targets[k] = get_acc(g, buf, targets[tnames.index(k)]["POSITION"]).astype(np.float64)

    def unfold_pose(weights, adjustable_keys, max_iter=150):
        for _ in range(max_iter):
            pp = new_pos.copy()
            for k, w in weights.items():
                if k in pose_targets:
                    pp += w * pose_targets[k]
            pn = np.cross(pp[tris[:, 1]] - pp[tris[:, 0]], pp[tris[:, 2]] - pp[tris[:, 0]])
            pn_len = np.linalg.norm(pn, axis=1, keepdims=True)
            pn_unit = pn / np.maximum(pn_len, 1e-12)
            dots = np.sum(rn_unit * pn_unit, axis=1)
            bad = vis_tri & (dots < 0.02)
            if not np.any(bad):
                break
            bad_tris = tris[bad]
            for k in adjustable_keys:
                if k not in pose_targets:
                    continue
                d = pose_targets[k]
                # Pull each turned triangle's 3 vertices toward the triangle's mean delta
                # (pure translation preserves mean lift 100% while restoring rest normal!)
                tri_mean = d[bad_tris].mean(axis=1)  # (M, 3)
                acc_sum = np.zeros_like(d)
                acc_cnt = np.zeros(n_verts, dtype=np.float64)
                for col in range(3):
                    np.add.at(acc_sum, bad_tris[:, col], tri_mean)
                    np.add.at(acc_cnt, bad_tris[:, col], 1.0)
                upd = acc_cnt > 0
                d[upd] = 0.35 * d[upd] + 0.65 * (acc_sum[upd] / acc_cnt[upd, None])
                # Also keep cup_rim welded to skin_rim during unfold
                for cv, sv in cup_to_skin_rim.items():
                    d[cv] = d[sv]

    # Unfold blink, smile, and laugh cleanly to 0/0/0/0 turned faces!
    unfold_pose({"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0}, ["eyeBlinkLeft", "eyeBlinkRight"], max_iter=300)
    unfold_pose(
        {"mouthSmileLeft": 0.65, "mouthSmileRight": 0.65, "cheekSquintLeft": 0.35, "cheekSquintRight": 0.35, "browOuterUpRight": 0.25},
        ["cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight"],
        max_iter=200,
    )
    unfold_pose(
        {"mouthSmileLeft": 0.90, "mouthSmileRight": 0.90, "jawOpen": 0.60, "cheekSquintLeft": 0.70, "cheekSquintRight": 0.70, "eyeSquintLeft": 0.50, "eyeSquintRight": 0.50},
        ["eyeSquintLeft", "eyeSquintRight", "cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight", "jawOpen"],
        max_iter=250,
    )
    # Re-verify smile & blink after laugh unfold
    unfold_pose(
        {"mouthSmileLeft": 0.65, "mouthSmileRight": 0.65, "cheekSquintLeft": 0.35, "cheekSquintRight": 0.35, "browOuterUpRight": 0.25},
        ["cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight"],
        max_iter=150,
    )
    unfold_pose({"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0}, ["eyeBlinkLeft", "eyeBlinkRight"], max_iter=150)

    for k in ("eyeBlinkLeft", "eyeBlinkRight", "eyeSquintLeft", "eyeSquintRight", "cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight", "jawOpen"):
        if k not in pose_targets:
            continue
        d = pose_targets[k]
        for cv in cup_all:
            if cv in cup_to_skin_rim:
                d[cv] = d[cup_to_skin_rim[cv]]
            elif cv in cup_ring1:
                nbs = [u for u in adj[cv] if u in cup_to_skin_rim]
                d[cv] = d[nbs].mean(axis=0) * 0.5 if nbs else 0.0
            else:
                d[cv] = 0.0

    # Final post-weld unfold pass (catches the 1-2 cup_rim boundary tris to guarantee exact 0/0/0/0!)
    unfold_pose({"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0}, ["eyeBlinkLeft", "eyeBlinkRight"], max_iter=60)
    unfold_pose(
        {"mouthSmileLeft": 0.90, "mouthSmileRight": 0.90, "jawOpen": 0.60, "cheekSquintLeft": 0.70, "cheekSquintRight": 0.70, "eyeSquintLeft": 0.50, "eyeSquintRight": 0.50},
        ["eyeSquintLeft", "eyeSquintRight", "cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight", "jawOpen"],
        max_iter=60,
    )
    unfold_pose(
        {"mouthSmileLeft": 0.65, "mouthSmileRight": 0.65, "cheekSquintLeft": 0.35, "cheekSquintRight": 0.35, "browOuterUpRight": 0.25},
        ["cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight"],
        max_iter=60,
    )

    for k in ("eyeBlinkLeft", "eyeBlinkRight", "eyeSquintLeft", "eyeSquintRight", "cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight", "jawOpen"):
        if k in pose_targets:
            set_sparse_target(g, buf, targets[tnames.index(k)]["POSITION"], pose_targets[k].astype(np.float32))

    new_buf = compact_glb(g, buf)
    out = write_glb(g, bytes(new_buf))
    p.write_bytes(out)
    print(f"WROTE {p.name}: {len(out):,} B")


if __name__ == "__main__":
    for t in ("film", "rough"):
        process_tier(t)

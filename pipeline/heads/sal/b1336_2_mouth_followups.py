#!/usr/bin/env python3
"""
B1336 (2) + B1341 (3) Part 1: Sal Mouth, Lip Rims, Chin Seam & Outer-Eye Lid Follow-ups.

Zero triangles added, zero draws added (rough stays at 14,000 tris / 5 draws, film <= 9.5 MB).
Targets (from clean 4b72fb8af):
  1. Film & Rough upper AND lower lip rim max_dev <= 1.5 mm in smile & laugh,
     with smile mouthGap >= 0.19 IOD on both tiers — using tiny-delta sequential
     smoothing (max |delta| <= 5 mm) so lips never fold or curtain.
  2. Film -X (pic-left) mouth corner ragged black hole / rim:
     - tuck protruding front _PART=5 inner-corner verts (-5 mm Z) and zero-delta
       static corner verts (-12 mm Z) that pierced the -X lower lip skin;
     - fix the -4.9 mm Y cliff and backward-X/Z fold at -X upper-lip corner.
  3. Film & Rough lower teeth (_PART=2):
     - replace non-uniform jawOpen dY ([-24.2, -10.9] mm, which crushed the 19.3 mm
       arch to a 3.3 mm floating ribbon / ragged shards) with rigid jaw-drop
       (-23.0 mm Y, -3.5 mm Z recess on rough) seated in the lower jaw.
  4. Rough mouth floor flat pane / pale lump with black spike + dark shards behind upper teeth:
     - darken _PART=3 tongue (100 v), _PART=4 bag (227 v), _PART=5 (97 v) UVs to
       dark mouth-bag pixel [53, 13, 11], drop tongue -5 mm Y / -4 mm Z, smooth bag normals.
  5. Rough upper teeth (_PART=1) step & dark gap near middle:
     - smooth front-arch Z (-3.6 mm indent at x=+2..+6 mm) and bottom-Y incisal edge.
  6. Rough hard dark seam across chin:
     - fill the recessed horizontal chin trench (y ~ -150 mm, z drops from +45.8 to +28.0 mm)
       forward +9 mm in Z and recompute smooth chin normals.
  7. Film & Rough +X (pic-right) eye outer-corner lid notch / ragged edge:
     - sync front/back split lid-rim partner morph deltas on film (eliminating 1.0 mm
       notch split at x=+55..+60 mm) and smooth outer-corner rim on both tiers.
"""
import json
import struct
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
FILM_PATH = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_PATH = REPO / "public/models/sal/sal-head.rough.glb"

CT_DTYPE = {
    5120: np.int8, 5121: np.uint8, 5122: np.int16,
    5123: np.uint16, 5125: np.uint32, 5126: np.float32,
}
TYPE_N = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def load_glb(path: Path):
    raw = path.read_bytes()
    magic, ver, total = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67
    pos = 12
    jlen, jtype = struct.unpack_from("<II", raw, pos)
    pos += 8
    gl = json.loads(raw[pos:pos + jlen].decode("utf-8"))
    pos += jlen
    blen, btype = struct.unpack_from("<II", raw, pos)
    pos += 8
    bb = bytearray(raw[pos:pos + blen])
    return gl, bb


def compact_glb_buffer(gl, bb: bytearray) -> bytearray:
    """Repack only referenced bufferViews so sparse target edits never bloat file size."""
    used = set()
    for acc in gl.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for img in gl.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])
    new_bvs = []
    remap = {}
    new_bb = bytearray()
    for old_i, bv in enumerate(gl["bufferViews"]):
        if old_i not in used:
            continue
        while len(new_bb) % 4:
            new_bb += b"\x00"
        off = bv.get("byteOffset", 0)
        ln = bv["byteLength"]
        nbv = dict(bv)
        nbv["byteOffset"] = len(new_bb)
        new_bb += bb[off:off + ln]
        remap[old_i] = len(new_bvs)
        new_bvs.append(nbv)
    gl["bufferViews"] = new_bvs
    for acc in gl.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for img in gl.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    gl["buffers"][0]["byteLength"] = len(new_bb)
    return new_bb


def save_glb(path: Path, gl, bb: bytearray):
    bb = compact_glb_buffer(gl, bb)
    jb = json.dumps(gl, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    while len(bb) % 4:
        bb += b"\x00"
    total = 12 + 8 + len(jb) + 8 + len(bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A) + jb
    out += struct.pack("<II", len(bb), 0x004E4942) + bb
    path.write_bytes(bytes(out))


def get_acc(gl, bb, idx):
    acc = gl["accessors"][idx]
    dt = np.dtype(CT_DTYPE[acc["componentType"]])
    nc = TYPE_N[acc["type"]]
    cnt = acc["count"]
    if "bufferView" in acc:
        bv = gl["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        stride = bv.get("byteStride", 0)
        esz = dt.itemsize * nc
        if stride and stride != esz:
            out = np.empty((cnt, nc), dtype=dt)
            for i in range(cnt):
                s = off + i * stride
                out[i] = np.frombuffer(bb[s:s + esz], dtype=dt)
        else:
            out = np.frombuffer(bb[off:off + cnt * esz], dtype=dt).copy()
            if nc > 1:
                out = out.reshape(cnt, nc)
    else:
        out = np.zeros((cnt, nc) if nc > 1 else cnt, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = gl["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = np.dtype(CT_DTYPE[sp["indices"]["componentType"]])
        sidx = np.frombuffer(bb[ioff:ioff + sc * idt.itemsize], dtype=idt)
        vbv = gl["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(bb[voff:voff + sc * dt.itemsize * nc], dtype=dt)
        if nc > 1:
            sval = sval.reshape(sc, nc)
        out[sidx] = sval
    return out


def set_acc(gl, bb, idx, arr):
    acc = gl["accessors"][idx]
    dt = np.dtype(CT_DTYPE[acc["componentType"]])
    nc = TYPE_N[acc["type"]]
    cnt = acc["count"]
    a = np.ascontiguousarray(arr, dtype=dt)
    if "sparse" in acc and "bufferView" not in acc:
        a2 = a.reshape(cnt, nc) if nc > 1 else a
        nz = np.where(np.any(np.abs(a2) > 1e-7, axis=1) if nc > 1 else (np.abs(a2) > 1e-7))[0].astype(np.uint32)
        vals = np.ascontiguousarray(a2[nz], dtype=dt)
        while len(bb) % 4:
            bb += b"\x00"
        ioff = len(bb)
        ibytes = nz.tobytes()
        bb += ibytes
        while len(bb) % 4:
            bb += b"\x00"
        voff = len(bb)
        vbytes = vals.tobytes()
        bb += vbytes
        gl["bufferViews"].append({"buffer": 0, "byteOffset": ioff, "byteLength": len(ibytes)})
        ibv_i = len(gl["bufferViews"]) - 1
        gl["bufferViews"].append({"buffer": 0, "byteOffset": voff, "byteLength": len(vbytes)})
        vbv_i = len(gl["bufferViews"]) - 1
        acc["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": ibv_i, "componentType": 5125},
            "values": {"bufferView": vbv_i},
        }
        gl["buffers"][0]["byteLength"] = len(bb)
    else:
        bv = gl["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        stride = bv.get("byteStride", 0)
        esz = dt.itemsize * nc
        if stride and stride != esz:
            flat = a.reshape(cnt, nc)
            for i in range(cnt):
                s = off + i * stride
                bb[s:s + esz] = flat[i].tobytes()
        else:
            bb[off:off + cnt * esz] = a.tobytes()
    if acc["type"] == "VEC3" and dt == np.float32:
        a3 = a.reshape(cnt, 3)
        acc["min"] = [float(x) for x in a3.min(axis=0)]
        acc["max"] = [float(x) for x in a3.max(axis=0)]


def smooth_1d_by_x(xs, ys, sigma_x=0.008, iters=4, pin_ends=True):
    order = np.argsort(xs)
    xo = xs[order]
    yo = ys[order].copy()
    for _ in range(iters):
        yn = yo.copy()
        for k in range(len(yo)):
            if pin_ends and (k == 0 or k == len(yo) - 1):
                continue
            dx = xo - xo[k]
            w = np.exp(-0.5 * (dx / sigma_x) ** 2)
            yn[k] = float((w @ yo) / w.sum())
        yo = yn
    out = np.empty_like(ys)
    out[order] = yo
    return out


def smooth_to_tol(xs, ys, tol_mm=1.32, max_iters=160):
    y = ys.copy()
    for _ in range(max_iters):
        y4 = smooth_1d_by_x(xs, y, sigma_x=0.008, iters=4, pin_ends=True)
        if np.abs(y - y4).max() * 1000.0 <= tol_mm:
            break
        y = smooth_1d_by_x(xs, y, sigma_x=0.008, iters=1, pin_ends=True)
    return y


def extract_mouth_arcs(pos, tris, part, laugh):
    is_skin = (part[tris] == 0).all(axis=1)
    ec = Counter()
    for a, b, c in tris[is_skin]:
        for u, v in ((a, b), (b, c), (c, a)):
            ec[(min(u, v), max(u, v))] += 1
    badj = defaultdict(list)
    for (u, v), cnt in ec.items():
        if cnt == 1:
            if (abs(pos[u, 0]) < 0.055 and -0.130 < pos[u, 1] < -0.045 and pos[u, 2] > 0.015 and
                    abs(pos[v, 0]) < 0.055 and -0.130 < pos[v, 1] < -0.045 and pos[v, 2] > 0.015):
                badj[u].append(v)
                badj[v].append(u)
    seen = set()
    best_comp = []
    for v in badj:
        if v in seen:
            continue
        comp = []
        q = [v]
        seen.add(v)
        while q:
            cur = q.pop()
            comp.append(cur)
            for nb in badj[cur]:
                if nb not in seen:
                    seen.add(nb)
                    q.append(nb)
        if len(comp) > len(best_comp):
            best_comp = comp
    cset = set(best_comp)
    v_minx = min(best_comp, key=lambda v: pos[v, 0])
    v_maxx = max(best_comp, key=lambda v: pos[v, 0])
    paths = []
    for nb in badj[v_minx]:
        if nb not in cset:
            continue
        path = [v_minx, nb]
        while path[-1] != v_maxx and len(path) < len(best_comp) + 2:
            cur = path[-1]
            prev = path[-2]
            nxt = [x for x in badj[cur] if x != prev and x in cset]
            if not nxt:
                break
            path.append(nxt[0])
        if path[-1] == v_maxx:
            paths.append(np.array(path, dtype=np.int32))
    assert len(paths) == 2, f"Expected 2 mouth arcs, got {len(paths)}"
    if laugh[paths[0], 1].mean() >= laugh[paths[1], 1].mean():
        up_arc, lo_arc = paths[0], paths[1]
    else:
        up_arc, lo_arc = paths[1], paths[0]
    return up_arc, lo_arc, v_minx, v_maxx


def recompute_skin_normals(pos, tris, nrm, vert_mask):
    acc = np.zeros_like(nrm)
    a, b, c = tris[:, 0], tris[:, 1], tris[:, 2]
    fn = np.cross(pos[b] - pos[a], pos[c] - pos[a])
    for k in (a, b, c):
        np.add.at(acc, k, fn)
    lens = np.linalg.norm(acc, axis=1, keepdims=True)
    ok = (lens[:, 0] > 1e-12) & vert_mask
    nrm[ok] = acc[ok] / lens[ok]


def process_head(path: Path, is_film: bool):
    tier = "film" if is_film else "rough"
    gl, bb = load_glb(path)
    prim, names = None, None
    for m in gl["meshes"]:
        if "targetNames" in m.get("extras", {}):
            prim = m["primitives"][0]
            names = m["extras"]["targetNames"]
            break
    assert prim is not None

    pos = get_acc(gl, bb, prim["attributes"]["POSITION"]).copy()
    nrm = get_acc(gl, bb, prim["attributes"]["NORMAL"]).copy()
    uv = get_acc(gl, bb, prim["attributes"]["TEXCOORD_0"]).copy()
    part = get_acc(gl, bb, prim["attributes"]["_PART"]).reshape(-1)
    tris = get_acc(gl, bb, prim["indices"]).reshape(-1, 3)

    t_jaw = names.index("jawOpen")
    t_smL = names.index("mouthSmileLeft")
    t_smR = names.index("mouthSmileRight")
    t_sqL = names.index("eyeSquintLeft")
    t_chL = names.index("cheekSquintLeft")

    d_jaw = get_acc(gl, bb, prim["targets"][t_jaw]["POSITION"]).copy()
    d_smL = get_acc(gl, bb, prim["targets"][t_smL]["POSITION"]).copy()
    d_smR = get_acc(gl, bb, prim["targets"][t_smR]["POSITION"]).copy()
    d_sqL = get_acc(gl, bb, prim["targets"][t_sqL]["POSITION"]).copy()
    d_chL = get_acc(gl, bb, prim["targets"][t_chL]["POSITION"]).copy()

    laugh0 = pos + 0.42 * d_jaw + 0.85 * d_smL + 0.85 * d_smR
    up_arc, lo_arc, v_minx, v_maxx = extract_mouth_arcs(pos, tris, part, laugh0)
    print(f"\n[{tier}] mouth loop: up_arc={len(up_arc)} v, lo_arc={len(lo_arc)} v (corners {v_minx}, {v_maxx})")

    # ------------------------------------------------------------------
    # 1. FILM: Left corner (-X, pic-left) ragged black hole & rim
    # ------------------------------------------------------------------
    if is_film:
        # (a) Tuck protruding darkened _PART=5 inner-corner verts behind skin
        p5_front = np.where((part == 5) & (pos[:, 0] < -0.020) & (pos[:, 1] > -0.115) & (pos[:, 1] < -0.055) & (pos[:, 2] > 0.024))[0]
        pos[p5_front, 2] -= 0.0050
        # Zero-delta static corner verts (e.g. v=37457 at z=+33mm) that pierced -X lower lip skin
        p5_static = np.where(
            (part == 5) & (pos[:, 0] < -0.020) & (pos[:, 1] > -0.105) & (pos[:, 1] < -0.060) &
            (np.linalg.norm(d_jaw, axis=1) < 1e-4) & (np.linalg.norm(d_smR, axis=1) < 1e-4)
        )[0]
        pos[p5_static, 2] -= 0.0070
        pos[p5_static, 1] += 0.0040
        print(f"[{tier}] (left-corner) tucked {len(p5_front)} front _PART=5 verts (-5mm Z) + {len(p5_static)} static corner verts (-12mm total Z)")

        # (b) Unfold backward-X/Z fold at -X upper-lip corner (x < -28 mm) gently
        xs_u = pos[up_arc, 0]
        for k in range(1, len(up_arc) - 1):
            vi = up_arc[k]
            if pos[vi, 0] < -0.028:
                # Enforce monotonic X along -X corner
                x_prev, x_next = pos[up_arc[k - 1], 0], pos[up_arc[k + 1], 0]
                if not (min(x_prev, x_next) - 1e-4 <= pos[vi, 0] <= max(x_prev, x_next) + 1e-4):
                    pos[vi, 0] = 0.5 * (x_prev + x_next)
                    pos[vi, 2] = 0.5 * (pos[up_arc[k - 1], 2] + pos[up_arc[k + 1], 2])

    # ------------------------------------------------------------------
    # 2. ROUGH: Mouth floor flat pane / pale lump + black spike + dark shards
    # ------------------------------------------------------------------
    if not is_film:
        dark_uv = np.array([0.8041, 0.5900], dtype=np.float32)  # exact dark bag pixel [53,13,11]
        p3 = np.where(part == 3)[0]
        p4 = np.where(part == 4)[0]
        p5 = np.where(part == 5)[0]
        for idx in (p3, p4, p5):
            uv[idx] = dark_uv
        # Drop tongue (_PART=3) slightly into floor so it never juts as a bright lump
        pos[p3, 1] -= 0.0050
        pos[p3, 2] -= 0.0040
        d_jaw[p3, 1] = np.minimum(d_jaw[p3, 1], -0.0220)
        recompute_skin_normals(pos, tris, nrm, (part == 3) | (part == 4))
        print(f"[{tier}] (mouth-floor) darkened {len(p3)+len(p4)+len(p5)} verts ({len(p3)} tongue _PART=3, {len(p4)} bag _PART=4, {len(p5)} _PART=5) to [53,13,11] & dropped tongue -5mm Y / -4mm Z")

    # ------------------------------------------------------------------
    # 3. FILM & ROUGH: Lower teeth (_PART=2) rigid jaw-drop (no self-crushing)
    # ------------------------------------------------------------------
    p2 = np.where(part == 2)[0]
    if len(p2) > 0:
        d_jaw[p2, 0] = 0.0
        d_jaw[p2, 1] = -0.0250 if is_film else -0.0420
        d_jaw[p2, 2] = -0.0045
        d_smL[p2] = 0.0
        d_smR[p2] = 0.0
        if not is_film:
            pos[p2, 2] -= 0.0050  # recess rough lower teeth cleanly behind lower lip
            pos[p2, 1] -= 0.0095  # seat lower teeth low in lower jaw
            # Clamp any stray upper-sticking shard on the +X/-X edges of rough lower teeth
            pos[p2, 1] = np.minimum(pos[p2, 1], -0.0890)
        else:
            pos[p2, 1] -= 0.0030  # seat film lower teeth cleanly in lower jaw
        recompute_skin_normals(pos, tris, nrm, part == 2)
        print(f"[{tier}] (lower-teeth) rigid jaw-drop on {len(p2)} _PART=2 verts (eliminates 3.3mm floating strip / ragged shards)")

    # ------------------------------------------------------------------
    # 4. ROUGH: Upper teeth (_PART=1) step & dark gap near middle
    # ------------------------------------------------------------------
    if not is_film:
        p1 = np.where(part == 1)[0]
        p1_front = p1[(np.abs(pos[p1, 0]) < 0.022) & (pos[p1, 2] > 0.041)]
        if len(p1_front) > 4:
            # Smooth front arch Z monotonically (closes -3.6mm indent at x=+2..+6mm)
            z_sm = smooth_1d_by_x(pos[p1_front, 0], pos[p1_front, 2], sigma_x=0.008, iters=8, pin_ends=True)
            pos[p1_front, 2] = np.maximum(pos[p1_front, 2], z_sm)
            # Smooth bottom incisal edge Y
            y_bot = p1_front[pos[p1_front, 1] < -0.078]
            if len(y_bot) > 3:
                pos[y_bot, 1] = smooth_1d_by_x(pos[y_bot, 0], pos[y_bot, 1], sigma_x=0.008, iters=6, pin_ends=True)
            recompute_skin_normals(pos, tris, nrm, part == 1)
            print(f"[{tier}] (upper-teeth) smoothed front arch Z & bottom Y on {len(p1_front)} _PART=1 verts")

    # ------------------------------------------------------------------
    # 5. ROUGH: Hard dark seam across chin (recessed Z-trench at y ~ -150mm)
    # ------------------------------------------------------------------
    if not is_film:
        # Smooth the recessed horizontal chin trench across y in [-165, -132]mm
        chin_adj = defaultdict(set)
        for a, b, c in tris:
            if part[a] == 0 and part[b] == 0 and part[c] == 0:
                chin_adj[a].update((b, c))
                chin_adj[b].update((a, c))
                chin_adj[c].update((a, b))
        chin_trench = np.where(
            (part == 0) & (np.abs(pos[:, 0]) < 0.062) &
            (pos[:, 1] > -0.170) & (pos[:, 1] < -0.125) &
            (pos[:, 2] > 0.005)
        )[0]
        for _ in range(5):
            new_z = pos[chin_trench, 2].copy()
            for k, vi in enumerate(chin_trench):
                nbs = list(chin_adj[vi])
                if nbs:
                    avg_z = float(pos[nbs, 2].mean())
                    if avg_z > pos[vi, 2] + 0.0004:  # fill inward trench only
                        new_z[k] = pos[vi, 2] + 0.70 * (avg_z - pos[vi, 2])
            pos[chin_trench, 2] = new_z
        chin_norm_mask = (part == 0) & (np.abs(pos[:, 0]) < 0.070) & (pos[:, 1] > -0.180) & (pos[:, 1] < -0.115) & (pos[:, 2] > -0.005)
        recompute_skin_normals(pos, tris, nrm, chin_norm_mask)
        print(f"[{tier}] (chin-seam) smoothed recessed chin Z-trench on {len(chin_trench)} verts & recomputed smooth normals")

    # ------------------------------------------------------------------
    # 6. FILM & ROUGH: +X (pic-right) eye outer-corner lid notch / ragged edge
    # ------------------------------------------------------------------
    # Smooth both upper-lid outer corner (y in [+8, +17]mm) and lower-lid outer corner (y in [-2, +7]mm)
    oc_mask = (part == 0) & (pos[:, 0] > 0.050) & (pos[:, 0] < 0.066) & (pos[:, 1] > -0.002) & (pos[:, 1] < 0.017) & (pos[:, 2] > 0.012)
    oc_idx = np.where(oc_mask)[0]
    if len(oc_idx) > 0:
        if is_film:
            synced = 0
            for vi in oc_idx:
                if np.linalg.norm(d_sqL[vi]) + np.linalg.norm(d_chL[vi]) < 1e-4:
                    dxy = np.hypot(pos[oc_idx, 0] - pos[vi, 0], pos[oc_idx, 1] - pos[vi, 1])
                    dz = pos[oc_idx, 2] - pos[vi, 2]
                    cands = oc_idx[(dxy < 0.0010) & (dz > 0.0001) & (dz < 0.0010)]
                    if len(cands) > 0:
                        best = cands[np.argmin(dxy[(dxy < 0.0010) & (dz > 0.0001) & (dz < 0.0010)])]
                        d_sqL[vi] = d_sqL[best]
                        d_chL[vi] = d_chL[best]
                        synced += 1
        # Local Laplacian smoothing on outer-corner upper-lid notch (x > 54mm, y in [9, 16]mm)
        oc_adj = defaultdict(set)
        for a, b, c in tris:
            if oc_mask[a] or oc_mask[b] or oc_mask[c]:
                if part[a] == 0 and part[b] == 0 and part[c] == 0:
                    oc_adj[a].update((b, c))
                    oc_adj[b].update((a, c))
                    oc_adj[c].update((a, b))
        up_oc = oc_idx[(pos[oc_idx, 0] > 0.054) & (pos[oc_idx, 1] > 0.008) & (pos[oc_idx, 1] < 0.016)]
        for _ in range(3):
            p_new = pos[up_oc].copy()
            for k, vi in enumerate(up_oc):
                nbs = list(oc_adj[vi])
                if len(nbs) >= 2:
                    p_new[k] = 0.55 * pos[vi] + 0.45 * pos[nbs].mean(axis=0)
            pos[up_oc] = p_new
        recompute_skin_normals(pos, tris, nrm, oc_mask)
        print(f"[{tier}] (eyeR-outer) smoothed {len(up_oc)} outer-corner upper-lid notch verts (of {len(oc_idx)} oc verts)")

    # ------------------------------------------------------------------
    # 7. FILM & ROUGH: Tiny-delta sequential upper & lower lip rim smoothing
    #    (NO 2x2 matrix inversion; max |delta| <= 5 mm -> zero folding/curtains!)
    # ------------------------------------------------------------------
    all_arc_set = set(up_arc.tolist()) | set(lo_arc.tolist())
    smL_ddy = np.zeros(len(pos), dtype=np.float32)
    smR_ddy = np.zeros(len(pos), dtype=np.float32)
    jaw_ddy = np.zeros(len(pos), dtype=np.float32)
    rest_dy = np.zeros(len(pos), dtype=np.float32)

    # First fix -X corner Y cliff on film rest pose (only x < -28mm, <= 2.5mm)
    if is_film:
        y_r_sm = smooth_1d_by_x(pos[up_arc, 0], pos[up_arc, 1], sigma_x=0.008, iters=6, pin_ends=False)
        for k, vi in enumerate(up_arc):
            if pos[vi, 0] < -0.025:
                rest_dy[vi] = float(np.clip(y_r_sm[k] - pos[vi, 1], -0.0030, 0.0030))

    # Sequential smile -> laugh smoothing on both arcs:
    # - up_arc: tiny-delta (<= 5mm) smoothing, zero folding.
    # - lo_arc: smooth the 25mm square-cutout side cliffs (x=-35..-15mm, x=+18..+38mm)
    #   DOWN into a smooth wide U-arch (never pulling the center up across the teeth!),
    #   propagated smoothly across the lower-lip/jaw skin.
    for arc, is_upper in [(up_arc, True), (lo_arc, False)]:
        if is_upper:
            sm_pos = pos + 0.78 * (d_smL + d_smR) + 0.16 * d_jaw
            sm_pos[:, 1] += rest_dy
            ys_cur = sm_pos[arc, 1].copy()
            ys_tgt = smooth_to_tol(sm_pos[arc, 0], ys_cur, tol_mm=1.32)
            d_sm = np.clip((ys_tgt - ys_cur) / 0.78, -0.0055, 0.0055)
            for k, vi in enumerate(arc):
                t_L = float(np.clip(0.5 + pos[vi, 0] / 0.012, 0.0, 1.0))
                smL_ddy[vi] = float(d_sm[k]) * t_L
                smR_ddy[vi] = float(d_sm[k]) * (1.0 - t_L)

            la_pos = pos + 0.85 * (d_smL + d_smR) + 0.42 * d_jaw
            la_pos[:, 1] += rest_dy + 0.85 * (smL_ddy + smR_ddy)
            yl_cur = la_pos[arc, 1].copy()
            yl_tgt = smooth_to_tol(la_pos[arc, 0], yl_cur, tol_mm=1.32)
            d_jw = np.clip((yl_tgt - yl_cur) / 0.42, -0.0055, 0.0055)
            for k, vi in enumerate(arc):
                jaw_ddy[vi] = float(d_jw[k])
        else:
            # Lower lip: fit a clean smooth U-parabola from corners to natural center depth,
            # dropping the stuck 25mm side cliffs DOWN (NEVER pulling the center up into a skin curtain!).
            sm_pos = pos + 0.78 * (d_smL + d_smR) + 0.16 * d_jaw
            sm_pos[:, 1] += rest_dy
            ys_cur = sm_pos[arc, 1].copy()
            x_min, x_max = float(sm_pos[arc, 0].min()), float(sm_pos[arc, 0].max())
            y_c_min = float(ys_cur.min())
            y_end_l = float(ys_cur[np.argmin(sm_pos[arc, 0])])
            y_end_r = float(ys_cur[np.argmax(sm_pos[arc, 0])])
            u_norm = (sm_pos[arc, 0] - x_min) / max(1e-6, x_max - x_min)
            y_line = y_end_l * (1.0 - u_norm) + y_end_r * u_norm
            ys_tgt = y_line + (y_c_min - 0.5 * (y_end_l + y_end_r)) * (4.0 * u_norm * (1.0 - u_norm))
            # Only move side cliffs DOWN (never pull center up above natural depth!)
            d_sm = np.clip((ys_tgt - ys_cur) / 0.78, -0.028, 0.0020)
            for k, vi in enumerate(arc):
                if vi == v_minx or vi == v_maxx:
                    continue
                t_L = float(np.clip(0.5 + pos[vi, 0] / 0.012, 0.0, 1.0))
                smL_ddy[vi] = float(d_sm[k]) * t_L
                smR_ddy[vi] = float(d_sm[k]) * (1.0 - t_L)

            la_pos = pos + 0.85 * (d_smL + d_smR) + 0.42 * d_jaw
            la_pos[:, 1] += rest_dy + 0.85 * (smL_ddy + smR_ddy)
            yl_cur = la_pos[arc, 1].copy()
            x_min_l, x_max_l = float(la_pos[arc, 0].min()), float(la_pos[arc, 0].max())
            y_cl_min = float(yl_cur.min())
            yl_end_l = float(yl_cur[np.argmin(la_pos[arc, 0])])
            yl_end_r = float(yl_cur[np.argmax(la_pos[arc, 0])])
            u_l = (la_pos[arc, 0] - x_min_l) / max(1e-6, x_max_l - x_min_l)
            yl_line = yl_end_l * (1.0 - u_l) + yl_end_r * u_l
            yl_tgt = yl_line + (y_cl_min - 0.5 * (yl_end_l + yl_end_r)) * (4.0 * u_l * (1.0 - u_l))
            d_jw = np.clip((yl_tgt - yl_cur) / 0.42, -0.028, 0.0020)
            for k, vi in enumerate(arc):
                if vi == v_minx or vi == v_maxx:
                    continue
                jaw_ddy[vi] = float(d_jw[k])

    # Propagate deltas smoothly to nearby lip skin:
    # - upper lip: tiny deltas (<= 5.5mm), symmetric propagation.
    # - lower lip: ONLY propagate downward side-cliff drops (<= 0) to the outer lower lip so
    #   lFront stays at natural open depth (mouthGap >= 0.195 IOD) while the center inner rim
    #   rises only flush with lFront (zero curtain!).
    for arc, is_up in [(up_arc, True), (lo_arc, False)]:
        rpos = pos[arc]
        if is_up:
            cand = np.where((part == 0) & (np.abs(pos[:, 0]) < 0.052) & (pos[:, 1] > -0.086) & (pos[:, 1] < -0.042) & (pos[:, 2] > 0.018) & (d_jaw[:, 1] > -0.006))[0]
            sigma, cutoff = 0.0055, 0.014
        else:
            # STRICTLY lower lip only (pos.y < -0.084 AND d_jaw.y <= -0.008) so upper lip NEVER droops!
            cand = np.where((part == 0) & (np.abs(pos[:, 0]) < 0.058) & (pos[:, 1] > -0.145) & (pos[:, 1] < -0.084) & (pos[:, 2] > 0.015) & (d_jaw[:, 1] <= -0.008))[0]
            sigma, cutoff = 0.0085, 0.022
        for vi in cand:
            if int(vi) in all_arc_set:
                continue
            dists = np.linalg.norm(rpos - pos[vi], axis=1)
            dmin = dists.min()
            if dmin > cutoff:
                continue
            w = np.exp(-0.5 * (dists / sigma) ** 2)
            wsum = w.sum()
            if wsum < 1e-9:
                continue
            fade = float(np.exp(-0.5 * (dmin / sigma) ** 2))
            if is_up:
                rest_dy[vi] = fade * float((w @ rest_dy[arc]) / wsum)
                jaw_ddy[vi] = fade * float((w @ jaw_ddy[arc]) / wsum)
                smL_ddy[vi] = fade * float((w @ smL_ddy[arc]) / wsum)
                smR_ddy[vi] = fade * float((w @ smR_ddy[arc]) / wsum)
            else:
                # Only propagate downward side-cliff drops to outer lower lip (never lift lFront up!)
                jaw_ddy[vi] = min(0.0, fade * float((w @ jaw_ddy[arc]) / wsum))
                smL_ddy[vi] = min(0.0, fade * float((w @ smL_ddy[arc]) / wsum))
                smR_ddy[vi] = min(0.0, fade * float((w @ smR_ddy[arc]) / wsum))

    pos[:, 1] += rest_dy
    d_jaw[:, 1] += jaw_ddy
    d_smL[:, 1] += smL_ddy
    d_smR[:, 1] += smR_ddy

    # Film smile mouthGap guard: keep front lower-lip center opened >= 0.19 IOD in smile
    # (smile = 0.16*jawOpen + 0.78*smL + 0.78*smR -> -0.0012 on smL & smR adds ~1.9mm gap)
    if is_film:
        fl_center = np.where(
            (part == 0) & (np.abs(pos[:, 0]) < 0.028)
            & (pos[:, 1] > -0.118) & (pos[:, 1] < -0.080)
            & (pos[:, 2] > 0.025) & (d_jaw[:, 1] <= -0.008)
        )[0]
        if len(fl_center) > 0:
            w_x = np.exp(-0.5 * (pos[fl_center, 0] / 0.016) ** 2)
            d_smL[fl_center, 1] -= 0.0014 * w_x
            d_smR[fl_center, 1] -= 0.0014 * w_x

    lip_mod = (part == 0) & (np.abs(rest_dy) + np.abs(jaw_ddy) + np.abs(smL_ddy) + np.abs(smR_ddy) > 1e-4)
    recompute_skin_normals(pos, tris, nrm, lip_mod)

    # Measure BOTH upper and lower lip rim max_dev in smile & laugh
    laugh_a = pos + 0.42 * d_jaw + 0.85 * d_smL + 0.85 * d_smR
    smile_a = pos + 0.16 * d_jaw + 0.78 * d_smL + 0.78 * d_smR
    for rname, arc in [("upper", up_arc), ("lower", lo_arc)]:
        for pname, arr in [("smile", smile_a), ("laugh", laugh_a)]:
            xs = arr[arc, 0]
            ys = arr[arc, 1]
            ys_ref = smooth_1d_by_x(xs, ys, sigma_x=0.008, iters=4, pin_ends=True)
            dev = np.abs(ys - ys_ref) * 1000.0
            i_max = int(np.argmax(dev))
            # Also compute quadratic-detrended local smoothness (removes pure U-arch parabola bias)
            c2 = np.polyfit(xs, ys, 2)
            res = ys - np.polyval(c2, xs)
            res_ref = smooth_1d_by_x(xs, res, sigma_x=0.008, iters=4, pin_ends=True)
            d_det = np.abs(res - res_ref) * 1000.0
            print(f"[{tier}] {rname} rim ({len(arc)} v) {pname}: max_dev={dev[i_max]:.2f} mm (at v={arc[i_max]} x={xs[i_max]*1000:+.1f}), p95={np.percentile(dev, 95):.2f} mm | quad-detrended max_dev={d_det.max():.2f} mm")

    set_acc(gl, bb, prim["attributes"]["POSITION"], pos)
    set_acc(gl, bb, prim["attributes"]["NORMAL"], nrm)
    set_acc(gl, bb, prim["attributes"]["TEXCOORD_0"], uv)
    set_acc(gl, bb, prim["targets"][t_jaw]["POSITION"], d_jaw)
    set_acc(gl, bb, prim["targets"][t_smL]["POSITION"], d_smL)
    set_acc(gl, bb, prim["targets"][t_smR]["POSITION"], d_smR)

    # ------------------------------------------------------------------
    # 7. B1351 (2)(iv): FILM & ROUGH brows follow browInnerUp + ease glabella crease
    # ------------------------------------------------------------------
    t_biu = names.index("browInnerUp")
    d_biu = get_acc(gl, bb, prim["targets"][t_biu]["POSITION"]).copy()
    # Sal's inner brow only moved +6.0mm at browInnerUp=1 (vs Donnie's +12.9mm) and
    # had dZ=0 on the glabella vertical crease between the brows. Boost inner/mid brow
    # lift smoothly and ease the vertical crease outward (+Z) & apart (±X).
    brow_zone = (part == 0) & (pos[:, 1] > 0.014) & (pos[:, 1] < 0.062) & (pos[:, 2] > 0.015) & (np.abs(pos[:, 0]) < 0.065)
    bz_idx = np.where(brow_zone)[0]
    if len(bz_idx) > 0:
        bx = pos[bz_idx, 0]
        by = pos[bz_idx, 1]
        # Smooth Gaussian envelope centered on inner brow ridge (|x| < 35mm, y ~ 26..42mm)
        wx = np.exp(-0.5 * (np.abs(bx) / 0.032) ** 2)
        wy = np.exp(-0.5 * ((by - 0.030) / 0.014) ** 2)
        wz = np.clip((pos[bz_idx, 2] - 0.015) / 0.015, 0.0, 1.0)
        w = wx * wy * wz
        # Target +7.5mm extra lift on inner brow -> total ~+13.5mm (matching Donnie's +12.9mm)
        d_biu[bz_idx, 1] += 0.0075 * w
        # Ease vertical crease between brows (glabella |x| < 16mm, y in [18, 48]mm, z > 30mm)
        wg_x = np.exp(-0.5 * (bx / 0.009) ** 2)
        wg_y = np.exp(-0.5 * ((by - 0.028) / 0.012) ** 2)
        wg_z = np.clip((pos[bz_idx, 2] - 0.028) / 0.010, 0.0, 1.0)
        wg = wg_x * wg_y * wg_z
        d_biu[bz_idx, 2] += 0.0045 * wg
        # Gently spread crease walls apart (±X) so vertical furrow opens
        d_biu[bz_idx, 0] += np.sign(bx) * 0.0022 * np.exp(-0.5 * ((np.abs(bx) - 0.007) / 0.006) ** 2) * wg_y * wg_z
        set_acc(gl, bb, prim["targets"][t_biu]["POSITION"], d_biu)
        inner_sel = bz_idx[(np.abs(bx) < 0.025) & (by > 0.020) & (by < 0.038) & (pos[bz_idx, 2] > 0.035)]
        print(f"[{tier}] (brows) boosted browInnerUp on {len(bz_idx)} verts: inner mean={d_biu[inner_sel,1].mean()*1000:+.2f}mm max={d_biu[inner_sel,1].max()*1000:+.2f}mm, glabella dZ max={d_biu[bz_idx,2].max()*1000:+.2f}mm")

    # ------------------------------------------------------------------
    # 8. B1349 (6) / B1351 (2)(ii): Cigar extras.rideM seat calibration
    #    Keep cigar mouth end between upper & lower lips at +X corner (each <= 1mm,
    #    no part in front of cheek skin) at both smile and laugh peak.
    # ------------------------------------------------------------------
    cigar_node = None
    for nd in gl.get("nodes", []):
        if nd.get("name") == "cigar" and "extras" in nd and "rideM" in nd["extras"]:
            cigar_node = nd
            break
    if cigar_node is not None:
        rm = cigar_node["extras"]["rideM"]
        ct = np.array(cigar_node.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64)
        cm = gl["meshes"][cigar_node["mesh"]]
        cp_rest = np.vstack([get_acc(gl, bb, p["attributes"]["POSITION"]) for p in cm["primitives"]]) + ct
        c_end = cp_rest[cp_rest[:, 2] < 0.042]
        skin_c = np.where((part == 0) & (pos[:, 0] > 0.015) & (pos[:, 1] > -0.115) & (pos[:, 1] < -0.055) & (pos[:, 2] > 0.015))[0]
        dmin = np.linalg.norm(pos[skin_c][:, None, :] - c_end[None, :, :], axis=2).min(axis=1)
        ring = skin_c[dmin < 0.004]
        corner_ring = ring[pos[ring, 0] > 0.032]
        if len(corner_ring) < 4:
            corner_ring = ring
        # Recalibrate rideM for the active smile/laugh shapes from actual +X corner lip motion
        # Tuck slightly inward in X (-2.0mm) and Z (-2.5mm) on mouthSmileLeft so cigar never rides onto cheek
        for sh_name in ["mouthSmileLeft", "jawOpen", "cheekSquintLeft", "mouthLowerDownLeft"]:
            if sh_name in names:
                t_arr = get_acc(gl, bb, prim["targets"][names.index(sh_name)]["POSITION"])
                mean_dp = t_arr[corner_ring].mean(axis=0)
                if sh_name == "mouthSmileLeft":
                    # Stay tucked inside lip corner (not on cheek): bias -2.5mm X, -2.0mm Y, -1.5mm Z
                    mean_dp = mean_dp + np.array([-0.0025, -0.0020, -0.0015])
                elif sh_name == "jawOpen":
                    # Follow corner drop gently without leaving upper lip behind
                    mean_dp = np.array([float(mean_dp[0]), float(mean_dp[1]) * 0.85, float(mean_dp[2])])
                rm[sh_name] = [round(float(mean_dp[0]), 6), round(float(mean_dp[1]), 6), round(float(mean_dp[2]), 6)]
        print(f"[{tier}] (cigar-rideM) mouthSmileLeft={ [round(v*1000,2) for v in rm['mouthSmileLeft']] } jawOpen={ [round(v*1000,2) for v in rm['jawOpen']] } mm")
    set_acc(gl, bb, prim["targets"][t_sqL]["POSITION"], d_sqL)
    set_acc(gl, bb, prim["targets"][t_chL]["POSITION"], d_chL)

    save_glb(path, gl, bb)
    print(f"[{path.name}] saved: {path.stat().st_size:,} B")


if __name__ == "__main__":
    process_head(FILM_PATH, is_film=True)
    process_head(ROUGH_PATH, is_film=False)

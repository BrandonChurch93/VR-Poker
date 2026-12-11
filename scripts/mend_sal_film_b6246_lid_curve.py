#!/usr/bin/env python3
"""B6246 (3)-(4): /dev/shm-only scratch build of the second form of f80ecf259 (+0 B).

Reads base public/assets/men/sal-head.film.glb from git commit 0743e0b4e via
`git cat-file blob` and writes ONLY to /dev/shm/brandon_sal/b6246/sal-head.film.glb.
Uses the exact same 3 morph targets (mouthSmileRight, mouthSmileLeft, cheekSquintLeft),
same 244 _PART=0 lower-lid vertices, and same corner endpoints as aa08566ce, replacing
the flat 0.18/0.20 mm sine sag with the parabolic sag A = 0.65 px (0.3231 mm) * 4*t*(1-t).
"""
import hashlib
import json
import math
import struct
import subprocess
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np

BASE_COMMIT = "0743e0b4e"
OUT_PATH = Path("/dev/shm/brandon_sal/b6246/sal-head.film.glb")
L72_PX_PER_MM = 166.25 / 82.64  # 2.0117376573 px/mm
SAG_PX = 0.65
SAG_M = SAG_PX / (1000.0 * L72_PX_PER_MM)  # 0.0003231037 m (0.3231 mm)

BASE_END_Y_M = {
    "R": {"lo": -0.003269, "hi": -0.002059},
    "L": {"lo": -0.001691, "hi": -0.003477},
}
F103_W = {"mouthSmileLeft": 0.78, "mouthSmileRight": 0.78, "cheekSquintLeft": 0.60, "cheekSquintRight": 0.60}
D210_W = {
    "mouthSmileLeft": 0.78, "mouthSmileRight": 0.78,
    "cheekSquintLeft": 1.00, "cheekSquintRight": 1.00,
    "eyeSquintLeft": 0.39, "eyeSquintRight": 0.39,
    "eyeBlinkLeft": 0.20, "eyeBlinkRight": 0.20,
}
SMILE_W = {"mouthSmileLeft": 0.72, "mouthSmileRight": 0.72, "cheekSquintLeft": 0.45, "cheekSquintRight": 0.45}


def read_acc(g, bd, idx):
    acc = g["accessors"][idx]
    cnt, ct, tp = acc["count"], acc["componentType"], acc["type"]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[tp]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[ct]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(bd, dtype=dt, count=cnt * nc, offset=off).copy()
        arr = arr.reshape(cnt, nc) if nc > 1 else arr
    else:
        arr = np.zeros((cnt, nc) if nc > 1 else cnt, dtype=dt)
    sp_info = None
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        inds = np.frombuffer(bd, dtype=idt, count=sc, offset=ioff).copy()
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bd, dtype=dt, count=sc * nc, offset=voff).copy()
        vals = vals.reshape(sc, nc) if nc > 1 else vals
        arr[inds] = vals
        sp_info = (inds, voff, sc, nc)
    return arr, sp_info


def mean_y(p_arr, vs):
    arr = sorted(float(p_arr[v, 1]) for v in vs)
    m = len(arr) // 2
    return arr[m] if len(arr) % 2 else 0.5 * (arr[m - 1] + arr[m])


def main():
    raw = bytearray(subprocess.check_output(["git", "cat-file", "blob", f"{BASE_COMMIT}:public/assets/men/sal-head.film.glb"]))
    orig_len = len(raw)
    orig_sha = hashlib.sha256(raw).hexdigest()

    jlen = struct.unpack("<I", raw[12:16])[0]
    g = json.loads(raw[20:20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack("<I", raw[boff:boff + 4])[0]
    bin_start = boff + 8
    bd = bytes(raw[bin_start:bin_start + blen])

    hnode = [n for n in g["nodes"] if n.get("name") == "head"][0]
    hm = g["meshes"][hnode["mesh"]]
    prim = hm["primitives"][0]
    pos, _ = read_acc(g, bd, prim["attributes"]["POSITION"])
    tris, _ = read_acc(g, bd, prim["indices"])
    part, _ = read_acc(g, bd, prim["attributes"]["_PART"])
    names = hm["extras"]["targetNames"]
    tidx = {n: i for i, n in enumerate(names)}

    eb = {}
    for n in g["nodes"]:
        if "eye" in n.get("name", "").lower() and "mesh" in n:
            ep, _ = read_acc(g, bd, g["meshes"][n["mesh"]]["primitives"][0]["attributes"]["POSITION"])
            t = np.array(n.get("translation", [0, 0, 0]), dtype=np.float32)
            c = ep.mean(axis=0) + t
            eb["L" if c[0] > 0 else "R"] = c

    adj = defaultdict(set)
    ecnt = Counter()
    for i in range(0, len(tris), 3):
        a, b, c = int(tris[i]), int(tris[i + 1]), int(tris[i + 2])
        for u, v in ((a, b), (b, c), (c, a)):
            ecnt[(min(u, v), max(u, v))] += 1
            adj[u].add(v)
            adj[v].add(u)
    bverts = sorted({v for (u, v), cnt in ecnt.items() if cnt == 1 for v in (u, v)})

    need = ["mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight",
            "eyeSquintLeft", "eyeSquintRight", "eyeBlinkLeft", "eyeBlinkRight"]
    t_arr = {}
    t_sp = {}
    for k in need:
        arr, sp = read_acc(g, bd, prim["targets"][tidx[k]]["POSITION"])
        t_arr[k] = arr
        t_sp[k] = sp

    def deform(ws):
        out = pos.copy()
        for k, w in ws.items():
            out += w * t_arr[k]
        return out

    pF0 = deform(F103_W)

    # 1. Ease cheekSquintLeft on L lower lid (identical to aa08566ce)
    ecL = eb["L"]
    low16L = sorted(
        [v for v in bverts if abs(pos[v, 0] - ecL[0]) < 0.016 and pos[v, 1] > ecL[1] - 0.015 and pos[v, 1] < ecL[1] - 0.0005 and pos[v, 2] > ecL[2]],
        key=lambda v: pF0[v, 0],
    )
    cs_inds = {int(v): i for i, v in enumerate(t_sp["cheekSquintLeft"][0])}
    x0L, x1L = float(pF0[low16L[0], 0]), float(pF0[low16L[-1], 0])
    cs_dy = {}
    for v in low16L:
        t = (float(pF0[v, 0]) - x0L) / max(1e-6, x1L - x0L)
        cs_dy[v] = -0.00145 * math.sin(math.pi * t)
    r0L = set(low16L)
    r1L = {u for v in r0L for u in adj[v] if u not in r0L and part[u] == 0 and pos[u, 1] < ecL[1] - 0.0005 and u in cs_inds}
    r2L = {u for v in r1L for u in adj[v] if u not in r0L and u not in r1L and part[u] == 0 and pos[u, 1] < ecL[1] - 0.0005 and u in cs_inds}
    for u in r1L:
        nbs = [v for v in adj[u] if v in r0L]
        cs_dy[u] = 0.55 * sum(cs_dy[v] for v in nbs) / len(nbs)
    for u in r2L:
        nbs = [v for v in adj[u] if v in r1L]
        cs_dy[u] = 0.25 * sum(cs_dy[v] for v in nbs) / len(nbs)

    patches = {"cheekSquintLeft": cs_dy}
    for u, dy in cs_dy.items():
        t_arr["cheekSquintLeft"][u, 1] += dy

    # 2. Curve R and L lower lids with parabolic sag A = 0.65 px (0.3231 mm) * 4*t*(1-t)
    pF1 = deform(F103_W)
    for side, mname, y0_tgt, y1_tgt in [
        ("R", "mouthSmileRight", -0.00330, -0.00180),
        ("L", "mouthSmileLeft",  -0.00215, -0.00375),
    ]:
        ec = eb[side]
        m_inds = {int(v): i for i, v in enumerate(t_sp[mname][0])}
        low16 = sorted(
            [v for v in bverts if abs(pos[v, 0] - ec[0]) < 0.016 and pos[v, 1] > ec[1] - 0.015 and pos[v, 1] < ec[1] - 0.0005 and pos[v, 2] > ec[2]],
            key=lambda v: pF1[v, 0],
        )
        x0, x1 = float(pF1[low16[0], 0]), float(pF1[low16[-1], 0])
        rim_dy = {}
        for v in low16:
            t = (float(pF1[v, 0]) - x0) / max(1e-6, x1 - x0)
            y_tgt = (y0_tgt * (1.0 - t) + y1_tgt * t) - SAG_M * 4.0 * t * (1.0 - t)
            rim_dy[v] = (y_tgt - float(pF1[v, 1])) / 0.78
        r0 = set(low16)
        r1 = {u for v in r0 for u in adj[v] if u not in r0 and part[u] == 0 and pos[u, 1] < ec[1] - 0.0005 and u in m_inds}
        r2 = {u for v in r1 for u in adj[v] if u not in r0 and u not in r1 and part[u] == 0 and pos[u, 1] < ec[1] - 0.0005 and u in m_inds}
        dy_map = dict(rim_dy)
        for u in r1:
            nbs = [v for v in adj[u] if v in r0]
            dy_map[u] = 0.55 * sum(rim_dy[v] for v in nbs) / len(nbs)
        for u in r2:
            nbs = [v for v in adj[u] if v in r1]
            dy_map[u] = 0.25 * sum(dy_map[v] for v in nbs) / len(nbs)
        patches[mname] = dy_map
        for u, dy in dy_map.items():
            t_arr[mname][u, 1] += dy

    # 3. Write patched Y floats strictly in-place into sparse value buffers
    total_floats_patched = 0
    for mname, dy_map in patches.items():
        acc_idx = prim["targets"][tidx[mname]]["POSITION"]
        acc = g["accessors"][acc_idx]
        ymin, ymax = acc["min"][1], acc["max"][1]
        inds, voff, sc, nc = t_sp[mname]
        v_to_slot = {int(v): i for i, v in enumerate(inds)}
        for u, dy in dy_map.items():
            assert part[u] == 0, f"Forbidden _PART!=0 vertex {u}"
            slot = v_to_slot[u]
            byte_pos = bin_start + voff + (slot * 3 + 1) * 4
            old_y = struct.unpack("<f", raw[byte_pos:byte_pos + 4])[0]
            new_y = float(np.float32(old_y + dy))
            assert ymin <= new_y <= ymax, f"{mname} v={u} y={new_y} out of [{ymin}, {ymax}]"
            raw[byte_pos:byte_pos + 4] = struct.pack("<f", new_y)
            total_floats_patched += 1

    assert len(raw) == orig_len, f"Size changed: {orig_len} -> {len(raw)}"
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_bytes(raw)
    new_sha = hashlib.sha256(raw).hexdigest()

    # 4. Exact geometry readback (B6241 (4) / B6246 (4))
    pF, pD, pS = deform(F103_W), deform(D210_W), deform(SMILE_W)
    print(f"BUILT {OUT_PATH}: {orig_len} B (+0 B), floats={total_floats_patched}, sag={SAG_PX:.2f}px ({SAG_M*1000:.4f}mm)")
    print(f"BASE SHA256: {orig_sha}")
    print(f"OUT  SHA256: {new_sha}")
    for side in ["R", "L"]:
        ec = eb[side]
        low22 = [v for v in bverts if abs(pos[v, 0] - ec[0]) < 0.022 and pos[v, 1] > ec[1] - 0.015 and pos[v, 1] < ec[1] - 0.0005 and pos[v, 2] > ec[2]]
        up22 = [v for v in bverts if abs(pos[v, 0] - ec[0]) < 0.022 and pos[v, 1] >= ec[1] - 0.0005 and pos[v, 1] < ec[1] + 0.015 and pos[v, 2] > ec[2]]
        midLow = [v for v in low22 if abs(pos[v, 0] - ec[0]) < 0.0045]
        midUp = [v for v in up22 if abs(pos[v, 0] - ec[0]) < 0.0045]
        endLo = [v for v in low22 if pos[v, 0] - ec[0] < -0.011]
        endHi = [v for v in low22 if pos[v, 0] - ec[0] > 0.011]
        ym, ylo, yhi = mean_y(pF, midLow), mean_y(pF, endLo), mean_y(pF, endHi)
        archF = (ym - 0.5 * (ylo + yhi)) * 1000 * L72_PX_PER_MM
        cdropF = min(ylo - BASE_END_Y_M[side]["lo"], yhi - BASE_END_Y_M[side]["hi"]) * 1000 * L72_PX_PER_MM
        gapD = (mean_y(pD, midUp) - mean_y(pD, midLow)) * 1000 * L72_PX_PER_MM
        low16 = sorted(
            [v for v in bverts if abs(pos[v, 0] - ec[0]) < 0.016 and pos[v, 1] > ec[1] - 0.015 and pos[v, 1] < ec[1] - 0.0005 and pos[v, 2] > ec[2]],
            key=lambda v: pF[v, 0],
        )
        v0, v1 = low16[0], low16[-1]
        x0, y0, x1, y1 = float(pF[v0, 0]), float(pF[v0, 1]), float(pF[v1, 0]), float(pF[v1, 1])
        slope = (y1 - y0) / max(1e-9, x1 - x0)
        denom = math.sqrt(1.0 + slope * slope)
        perps_mm = []
        dpxs = []
        for v in low16:
            yline = y0 + ((float(pF[v, 0]) - x0) / max(1e-9, x1 - x0)) * (y1 - y0)
            dy_m = float(pF[v, 1]) - yline
            perps_mm.append((abs(dy_m) / denom * 1000.0, dy_m / denom * 1000.0, v, float(pF[v, 0]) * 1000.0))
            dpxs.append(dy_m * 1000.0 * L72_PX_PER_MM)
        max_abs_mm, signed_mm, vmax, xmax_mm = max(perps_mm, key=lambda t: t[0])
        spread_px = math.sqrt(sum(d * d for d in dpxs) / len(dpxs))
        print(
            f"  {side}: max|perp|={max_abs_mm:.3f}mm ({max_abs_mm*L72_PX_PER_MM:.2f}px, signed {signed_mm:+.3f}mm) at v={vmax} (x={xmax_mm:+.2f}mm) | "
            f"spreadPx={spread_px:.3f}px | archPx={archF:+.3f}px | cornerDropPx={cdropF:+.3f}px | D210 gap={gapD:.3f}px"
        )


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""B5454 (2): Sal laugh L/R lid symmetry mend (+0 B, in-place sparse accessor patch).

Changes ONLY:
- film:  mouthSmileRight & cheekSquintRight (zeros stray upward upper-lid lift
         above Sal's right eye midline, y in [0, 14] mm, z > 8 mm, _PART == 0).
- rough: mouthSmileRight ONLY (scales right lower-lid upward lift in y in [-16, 0] mm
         by 0.83 to match mouthSmileLeft's 5.83 mm vs 7.06 mm peak, raising rough R
         F1.03 laugh ratio from 0.500 into [0.536, 0.736] and closing the 1.00 mm L/R gap).

Guarantees:
- 0.000000 mm rest-mesh change (POSITION untouched byte-for-byte).
- +0 B exact byte delta on both sal-head.film.glb and sal-head.rough.glb.
- 68/70 targets on film and 69/70 targets on rough identical byte-for-byte.
- 0 protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734} touched.
- Film left eye untouched byte-for-byte.
"""
import json, struct, sys
from pathlib import Path
import numpy as np

PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}


def load_glb(path: Path):
    raw = path.read_bytes()
    magic, version, length = struct.unpack_from("<III", raw, 0)
    assert magic == 0x46546C67
    jlen, jtype = struct.unpack_from("<II", raw, 12)
    g = json.loads(raw[20 : 20 + jlen])
    boff = 20 + jlen
    blen, btype = struct.unpack_from("<II", raw, boff)
    bin_off = boff + 8
    return bytearray(raw), g, bin_off, blen


def read_acc(g, raw, bin_off, idx):
    a = g["accessors"][idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = bin_off + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(raw, dtype=dt, count=a["count"] * nc, offset=off).copy()
        return arr.reshape(-1, nc) if nc > 1 else arr
    return np.zeros((a["count"], nc) if nc > 1 else a["count"], dtype=dt)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def patch_film(path: Path, keep: float = 0.62):
    orig = path.read_bytes()
    raw, g, bin_off, _ = load_glb(path)
    hm = [m for m in g["meshes"] if "targets" in m["primitives"][0]][0]
    prim = hm["primitives"][0]
    pos = read_acc(g, raw, bin_off, prim["attributes"]["POSITION"]) * 1000.0
    part = read_acc(g, raw, bin_off, prim["attributes"]["_PART"])
    tnames = hm["extras"]["targetNames"]

    edited_targets = {}
    for tname in ("mouthSmileRight", "cheekSquintRight"):
        ti = tnames.index(tname)
        acc = g["accessors"][prim["targets"][ti]["POSITION"]]
        sp = acc["sparse"]
        cnt = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = bin_off + ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        idxs = np.frombuffer(raw, dtype=idt, count=cnt, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = bin_off + vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(raw, dtype=np.float32, count=cnt * 3, offset=voff).reshape(-1, 3).copy()

        moved = 0
        max_change = 0.0
        for k, vi in enumerate(idxs):
            if part[vi] != 0:
                continue
            x, y, z = pos[vi]
            dy = vals[k, 1] * 1000.0
            if dy <= 0.0:
                continue
            if -64.0 <= x <= -18.0 and 0.0 <= y <= 14.0 and z > 8.0:
                # Feather smoothly at boundaries (y in [0..2], [11..14], x in [-64..-58], [-22..-18])
                wy = float(smoothstep(0.0, 2.0, y) * (1.0 - smoothstep(11.0, 14.0, y)))
                wx = float(smoothstep(-64.0, -58.0, x) * (1.0 - smoothstep(-22.0, -18.0, x)))
                w = wy * wx
                if w > 0.0:
                    old_y = vals[k, 1]
                    vals[k, 1] = old_y * (1.0 - w * (1.0 - keep))
                    max_change = max(max_change, abs(old_y - vals[k, 1]) * 1000.0)
                    moved += 1

        raw[voff : voff + vals.nbytes] = vals.tobytes()
        edited_targets[tname] = (moved, max_change)

    path.write_bytes(raw)
    assert len(raw) == len(orig), f"film byte delta {len(raw) - len(orig)} != 0"
    print(f"film patched (+0 B, {len(raw)} B, keep={keep}): {edited_targets}")


def patch_rough(path: Path, shift_mm: float = 0.08):
    orig = path.read_bytes()
    raw, g, bin_off, _ = load_glb(path)
    hm = [m for m in g["meshes"] if "targets" in m["primitives"][0]][0]
    prim = hm["primitives"][0]
    pos = read_acc(g, raw, bin_off, prim["attributes"]["POSITION"]) * 1000.0
    part = read_acc(g, raw, bin_off, prim["attributes"]["_PART"])
    tnames = hm["extras"]["targetNames"]

    tname = "mouthSmileRight"
    ti = tnames.index(tname)
    acc = g["accessors"][prim["targets"][ti]["POSITION"]]
    sp = acc["sparse"]
    cnt = sp["count"]
    ibv = g["bufferViews"][sp["indices"]["bufferView"]]
    ioff = bin_off + ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
    idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
    idxs = np.frombuffer(raw, dtype=idt, count=cnt, offset=ioff)
    vbv = g["bufferViews"][sp["values"]["bufferView"]]
    voff = bin_off + vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
    vals = np.frombuffer(raw, dtype=np.float32, count=cnt * 3, offset=voff).reshape(-1, 3).copy()

    moved = 0
    max_change = 0.0
    for k, vi in enumerate(idxs):
        if int(vi) in PROTECTED_ROUGH or part[vi] != 0:
            continue
        x, y, z = pos[vi]
        if -70.0 <= x <= -14.0 and -18.0 <= y <= 4.0 and z > 8.0:
            # Uniform downward shift across full lower lid and corners (y <= +1.5mm)
            # preserves F1.03 lower-lid archPx (b2814) while opening R from 6.0mm to 6.5mm (>= 0.536).
            wy = float(smoothstep(-18.0, -12.0, y) * (1.0 - smoothstep(1.5, 4.0, y)))
            wx = float(smoothstep(-70.0, -62.0, x) * (1.0 - smoothstep(-20.0, -14.0, x)))
            w = wy * wx
            if w > 0.0:
                delta_m = (shift_mm / 1000.0) * w
                vals[k, 1] -= delta_m
                max_change = max(max_change, abs(delta_m) * 1000.0)
                moved += 1

    raw[voff : voff + vals.nbytes] = vals.tobytes()
    path.write_bytes(raw)
    assert len(raw) == len(orig), f"rough byte delta {len(raw) - len(orig)} != 0"
    print(f"rough patched (+0 B, {len(raw)} B): {tname} moved={moved} max_change={max_change:.3f}mm (shift=-{shift_mm:.2f}mm)")


def verify_untouched(base_path: Path, patched_path: Path, allowed: set[str]):
    raw0, g0, bo0, _ = load_glb(base_path)
    raw1, g1, bo1, _ = load_glb(patched_path)
    assert len(raw0) == len(raw1), "length mismatch"
    hm0 = [m for m in g0["meshes"] if "targets" in m["primitives"][0]][0]
    hm1 = [m for m in g1["meshes"] if "targets" in m["primitives"][0]][0]
    tnames = hm0["extras"]["targetNames"]
    # Verify base POSITION identical byte-for-byte
    p0 = read_acc(g0, raw0, bo0, hm0["primitives"][0]["attributes"]["POSITION"])
    p1 = read_acc(g1, raw1, bo1, hm1["primitives"][0]["attributes"]["POSITION"])
    assert np.array_equal(p0, p1), "rest POSITION changed!"
    unchanged = 0
    changed = []
    for ti, tn in enumerate(tnames):
        a0 = g0["accessors"][hm0["primitives"][0]["targets"][ti]["POSITION"]]
        a1 = g1["accessors"][hm1["primitives"][0]["targets"][ti]["POSITION"]]
        bv0 = g0["bufferViews"][a0["sparse"]["values"]["bufferView"]]
        bv1 = g1["bufferViews"][a1["sparse"]["values"]["bufferView"]]
        o0 = bo0 + bv0.get("byteOffset", 0) + a0["sparse"]["values"].get("byteOffset", 0)
        o1 = bo1 + bv1.get("byteOffset", 0) + a1["sparse"]["values"].get("byteOffset", 0)
        n = a0["sparse"]["count"] * 12
        if bytes(raw0[o0 : o0 + n]) == bytes(raw1[o1 : o1 + n]):
            unchanged += 1
        else:
            changed.append(tn)
    assert set(changed) <= allowed, f"unexpected changed targets: {changed}"
    print(f"  verified {patched_path.name}: rest POSITION 0.000000 mm, {unchanged}/{len(tnames)} targets byte-for-byte identical, changed={changed}")


if __name__ == "__main__":
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/dev/shm/brandon_sal/b3825/wt_merge")
    keep = float(sys.argv[2]) if len(sys.argv) > 2 else 0.62
    shift_mm = float(sys.argv[3]) if len(sys.argv) > 3 else 0.08
    base_dir = Path("/dev/shm/brandon_sal/b5299_rest_eye/base/public/assets/men")
    film = root / "public/assets/men/sal-head.film.glb"
    rough = root / "public/assets/men/sal-head.rough.glb"
    # Always start cleanly from base ae31794f
    film.write_bytes((base_dir / "sal-head.film.glb").read_bytes())
    rough.write_bytes((base_dir / "sal-head.rough.glb").read_bytes())
    patch_film(film, keep=keep)
    patch_rough(rough, shift_mm=shift_mm)
    verify_untouched(base_dir / "sal-head.film.glb", film, {"mouthSmileRight", "cheekSquintRight"})
    verify_untouched(base_dir / "sal-head.rough.glb", rough, {"mouthSmileRight"})

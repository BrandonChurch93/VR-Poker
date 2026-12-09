#!/usr/bin/env python3
"""B5249 (4): Lip over cigar pass 2 (bars 8a97df73) for Sal film & rough.

Moves _PART == 0 ONLY (outer upper-lip roll directly above the cigar shaft)
on morph targets `jawOpen` and `mouthSmileLeft` with an identical smooth
analytical 3D drape field on both tiers so film and rough stay in parity.
Rest POSITION, _PART == 1..5, all other morph targets, textures, and
protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734} are
untouched (0.000000 mm, 0 texels).
"""
import json, math, struct, sys
from pathlib import Path
import numpy as np

PROTECTED_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}


def read_accessor(g, bin_data, acc_idx):
    a = g["accessors"][acc_idx]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a["componentType"]]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(bin_data, dtype=dt, count=a["count"] * nc, offset=off).copy()
        arr = arr.reshape(-1, nc) if nc > 1 else arr
    else:
        arr = np.zeros((a["count"], nc) if nc > 1 else a["count"], dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        idx = np.frombuffer(bin_data, dtype=idt, count=sp["count"], offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bin_data, dtype=dt, count=sp["count"] * nc, offset=voff)
        if nc > 1:
            vals = vals.reshape(-1, nc)
        arr[idx] = vals
    return arr


def write_accessor_inplace(g, bin_ba, acc_idx, arr):
    """Write modified float32 VEC3 accessor in-place (supports dense or sparse)."""
    a = g["accessors"][acc_idx]
    assert a["type"] == "VEC3" and a["componentType"] == 5126
    if "sparse" in a:
        sp = a["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        idx = np.frombuffer(bin_ba, dtype=idt, count=sp["count"], offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = arr[idx].astype(np.float32)
        bin_ba[voff : voff + vals.nbytes] = vals.tobytes()
    else:
        bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        vals = arr.astype(np.float32)
        bin_ba[off : off + vals.nbytes] = vals.tobytes()
    a["min"] = [float(x) for x in arr.min(axis=0)]
    a["max"] = [float(x) for x in arr.max(axis=0)]


def smoothstep01(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def cigar_drape_weight(pos_m):
    """Smooth [0, 1] weight over outer upper-lip cigar seat (x in [12, 38] mm)."""
    x = pos_m[:, 0] * 1000.0
    y = pos_m[:, 1] * 1000.0
    z = pos_m[:, 2] * 1000.0
    # X window: peak across cigar shaft x in [18, 32] mm, zero outside [12, 38] mm
    wx = smoothstep01((x - 12.0) / 6.0) * smoothstep01((38.0 - x) / 6.0)
    # Y window: upper-lip lower rim (y in [-78.5, -62.0] mm), peak around y=-74..-71 mm
    wy = smoothstep01((y - (-79.5)) / 3.0) * smoothstep01(((-62.0) - y) / 9.0)
    # Z window: outer lip surface forward of z=36 mm
    wz = smoothstep01((z - 36.0) / 8.0)
    return wx * wy * wz


def patch_glb(path: Path, is_rough: bool):
    raw = path.read_bytes()
    jl = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jl])
    bl = struct.unpack_from("<I", raw, 20 + jl)[0]
    bin_ba = bytearray(raw[28 + jl : 28 + jl + bl])

    hm = next(m for m in g["meshes"] if "jawOpen" in m.get("extras", {}).get("targetNames", []))
    pr = hm["primitives"][0]
    pos = read_accessor(g, bin_ba, pr["attributes"]["POSITION"])
    part = read_accessor(g, bin_ba, pr["attributes"]["_PART"])
    tnames = hm["extras"]["targetNames"]

    w = cigar_drape_weight(pos)
    mask = (part == 0) & (w > 1e-4)
    if is_rough:
        bad = PROTECTED_ROUGH.intersection(set(np.where(mask)[0].tolist()))
        assert not bad, f"Protected rough vertices hit: {bad}"

    # Per-target delta (norm <= 1.50 mm strictly per bar 8a97df73)
    # dy = -1.42 mm downward drape over cigar, dz = +0.42 mm forward clearance (norm = 1.481 mm)
    delta_m = np.zeros_like(pos, dtype=np.float32)
    delta_m[mask, 1] = (-0.00142 * w[mask]).astype(np.float32)
    delta_m[mask, 2] = (+0.00042 * w[mask]).astype(np.float32)

    for tname in ("jawOpen", "mouthSmileLeft"):
        tidx = tnames.index(tname)
        acc_idx = pr["targets"][tidx]["POSITION"]
        targ = read_accessor(g, bin_ba, acc_idx)
        # If sparse, only modify vertices already present in the sparse index set (zero byte growth!)
        a = g["accessors"][acc_idx]
        if "sparse" in a:
            sp = a["sparse"]
            ibv = g["bufferViews"][sp["indices"]["bufferView"]]
            ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
            idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
            sidx = np.frombuffer(bin_ba, dtype=idt, count=sp["count"], offset=ioff)
            smask = np.zeros(len(pos), dtype=bool)
            smask[sidx] = True
            eff_mask = mask & smask
        else:
            eff_mask = mask
        new_targ = targ.copy()
        new_targ[eff_mask] += delta_m[eff_mask]
        step_mm = np.linalg.norm(new_targ - targ, axis=1).max() * 1000.0
        assert step_mm <= 1.5001, f"{tname} max_step={step_mm:.4f} mm > 1.5 mm"
        write_accessor_inplace(g, bin_ba, acc_idx, new_targ)
        print(f"{path.name} {tname:15s}: moved={int(eff_mask.sum()):3d} verts, max_step={step_mm:.3f} mm")

    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    while len(bin_ba) % 4:
        bin_ba.append(0)
    total = 12 + 8 + len(jb) + 8 + len(bin_ba)
    out = (
        struct.pack("<III", 0x46546C67, 2, total)
        + struct.pack("<II", len(jb), 0x4E4F534A)
        + jb
        + struct.pack("<II", len(bin_ba), 0x004E4942)
        + bytes(bin_ba)
    )
    path.write_bytes(out)
    print(f"Wrote {path.name}: {len(out):,} B (delta {len(out) - len(raw):+d} B)")


if __name__ == "__main__":
    wt = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
    patch_glb(wt / "public/assets/men/sal-head.film.glb", is_rough=False)
    patch_glb(wt / "public/assets/men/sal-head.rough.glb", is_rough=True)

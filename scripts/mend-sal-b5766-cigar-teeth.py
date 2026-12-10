#!/usr/bin/env python3
"""B5766: Sal cigar bite-end taper, rideM laugh Y clamp, and rest lip-corner pocket.

Edits public/assets/men/sal-head.{film,rough}.glb in place:
  1. Smoothly tapers the inner bite-end of mesh `cigar` (world x < 54 mm) so its
     top surface stays <= -77.8 mm inside the upper-teeth envelope (x <= 40 mm, z <= 41 mm),
     leaving the outer shaft & glowing tip (world x >= 54 mm) moved 0.000 mm.
  2. Reduces cigar node extras.rideM.mouthSmileLeft[1] from +0.013652 to +0.0020 so
     the cigar rides down with the jaw at F1.03 f124 laugh peak instead of lifting
     into the _PART==1 upper teeth.
  3. Sculpts a smooth parted lip-corner pocket on _PART==0 around the cigar entry
     (x in [24..39] mm, y in [-87..-71] mm, z > 37 mm), leaving _PART 1..5 and
     protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734} moved 0.000 mm.
  4. Pads the GLB JSON chunk with spaces to the exact original chunk length so byte
     sizes remain unchanged (rough == 3,397,200 B, film == 5,451,236 B) and 0 draws added.
"""

import json
import math
import struct
from pathlib import Path
import numpy as np

PROTECTED_ROUGH_VERTS = {3778, 3779, 3799, 3806, 3760, 3891, 3734}


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def mend_tier(glb_path: Path, tier: str) -> None:
    raw = bytearray(glb_path.read_bytes())
    orig_len = len(raw)

    jlen = struct.unpack_from("<I", raw, 12)[0]
    jtype = raw[16:20]
    assert jtype == b"JSON", f"unexpected chunk0 type {jtype}"
    gltf = json.loads(raw[20 : 20 + jlen].decode("utf-8"))

    boff = 20 + jlen
    blen = struct.unpack_from("<I", raw, boff)[0]
    btype = raw[boff + 4 : boff + 8]
    assert btype == b"BIN\x00", f"unexpected chunk1 type {btype}"
    bin_start = boff + 8
    bin_view = memoryview(raw)[bin_start : bin_start + blen]

    def acc_slice(acc_idx: int):
        acc = gltf["accessors"][acc_idx]
        bv = gltf["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        nc = 3 if acc["type"] == "VEC3" else 2 if acc["type"] == "VEC2" else 1
        ct = acc["componentType"]
        dt = "<f4" if ct == 5126 else "<u4" if ct == 5125 else "<u2" if ct == 5123 else "<u1"
        arr = np.frombuffer(bin_view, dtype=dt, count=acc["count"] * nc, offset=off)
        return (arr.reshape(-1, nc) if nc > 1 else arr), acc

    # 1. Cigar bite-end taper (world x < 54 mm -> smooth blend; x <= 40 mm -> clenched bite-end)
    cn = next(n for n in gltf["nodes"] if n.get("name") == "cigar")
    T_mm = np.array(cn.get("translation", [0.0, 0.0, 0.0]), dtype=np.float64) * 1e3
    cm = gltf["meshes"][cn["mesh"]]

    cigar_moved = 0
    for prim in cm["primitives"]:
        pos_idx = prim["attributes"]["POSITION"]
        pos, acc = acc_slice(pos_idx)
        for i in range(pos.shape[0]):
            wx = float(pos[i, 0]) * 1e3 + T_mm[0]
            wy = float(pos[i, 1]) * 1e3 + T_mm[1]
            wz = float(pos[i, 2]) * 1e3 + T_mm[2]
            if wx < 54.0:
                # w = 1.0 for wx <= 40.0, smoothly decaying to 0.0 at wx == 54.0
                w = 1.0 - smoothstep(40.0, 54.0, wx)
                # Target clenched bite-end centerline at y_center = -83.2 mm, vertical scale 0.36
                # (orig dy ~26.5 mm -> bite dy ~9.5 mm -> y in [-88.0..-78.4] mm -> >= 2.3 mm below rough upper teeth -76.05 mm)
                y_center = -83.2
                wy_target = y_center + (wy - y_center) * 0.36
                wy_new = wy * (1.0 - w) + wy_target * w
                # Also gently tuck any far-back/high lip-side overhang in Z slightly inward only if needed (keep shaft natural)
                pos[i, 1] = np.float32((wy_new - T_mm[1]) * 1e-3)
                cigar_moved += 1
        # Update accessor min/max
        acc["min"] = [float(pos[:, c].min()) for c in range(3)]
        acc["max"] = [float(pos[:, c].max()) for c in range(3)]

    # 2. Update cigar node extras.rideM.mouthSmileLeft[1] from +0.013652 to +0.002
    ride_m = cn.setdefault("extras", {}).setdefault("rideM", {})
    if "mouthSmileLeft" in ride_m:
        old_msl = list(ride_m["mouthSmileLeft"])
        ride_m["mouthSmileLeft"] = [round(old_msl[0], 6), 0.002, round(old_msl[2], 6)]

    # 3. Sculpt smooth parted lip-corner pocket on _PART == 0 around cigar entry
    hm = next(m for m in gltf["meshes"] if "head" in m.get("name", "").lower())
    hpos, hacc = acc_slice(hm["primitives"][0]["attributes"]["POSITION"])
    hpart, _ = acc_slice(hm["primitives"][0]["attributes"]["_PART"])

    lip_moved = 0
    for i in range(hpos.shape[0]):
        if int(hpart[i]) != 0:
            continue
        if tier == "rough" and i in PROTECTED_ROUGH_VERTS:
            continue
        x = float(hpos[i, 0]) * 1e3
        y = float(hpos[i, 1]) * 1e3
        z = float(hpos[i, 2]) * 1e3
        # Localized smooth Gaussian pocket centered at cigar entry (x=33..39 mm, slit y=-79.2 mm, z > 37.0 mm)
        # Keep lower-lip dip strictly at x >= 35.5 mm so B4149's [+18..+34] mm lower-lip crest bins stay untouched.
        if 24.0 <= x <= 40.5 and -88.0 <= y <= -70.0 and z >= 37.0:
            wz = smoothstep(37.0, 40.5, z)
            dy = 0.0
            dz = 0.0
            if y >= -79.2:
                # Upper lip corner lifts smoothly up around top of bite-end
                wx = math.exp(-0.5 * ((x - 33.5) / 3.6) ** 2)
                wy = math.exp(-0.5 * ((y - (-76.8)) / 3.0) ** 2)
                dy = 1.65 * wx * wz * wy
                dz = 0.55 * wx * wz * wy
            elif x >= 35.5:
                # Lower lip corner dips smoothly down at outer cigar corner (x >= 35.5 mm, outside B4149 +18..+34 bins)
                wx = smoothstep(35.5, 36.8, x) * math.exp(-0.5 * ((x - 37.5) / 2.2) ** 2)
                wy = math.exp(-0.5 * ((y - (-81.6)) / 3.0) ** 2)
                dy = -1.25 * wx * wz * wy
                dz = 0.45 * wx * wz * wy
            if abs(dy) > 1e-4 or abs(dz) > 1e-4:
                hpos[i, 1] = np.float32((y + dy) * 1e-3)
                hpos[i, 2] = np.float32((z + dz) * 1e-3)
                lip_moved += 1

    hacc["min"] = [float(hpos[:, c].min()) for c in range(3)]
    hacc["max"] = [float(hpos[:, c].max()) for c in range(3)]

    # 4. Re-serialize JSON chunk padded with spaces to EXACT original jlen
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    if len(jbytes) > jlen:
        raise RuntimeError(f"{tier}: new JSON ({len(jbytes)} B) exceeds original jlen ({jlen} B)")
    jbytes = jbytes + b" " * (jlen - len(jbytes))
    raw[20 : 20 + jlen] = jbytes
    assert len(raw) == orig_len, f"{tier}: length changed {len(raw)} != {orig_len}"
    glb_path.write_bytes(raw)
    print(f"B5766 {tier}: cigar_verts_tapered={cigar_moved}, lip_pocket_verts={lip_moved}, bytes={len(raw)} (+0 B)")


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    for tier in ("film", "rough"):
        mend_tier(root / "public" / "assets" / "men" / f"sal-head.{tier}.glb", tier)


if __name__ == "__main__":
    main()

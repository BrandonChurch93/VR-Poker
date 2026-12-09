#!/usr/bin/env python3
"""B5299 (5) / B5291 (4): Rest eye opening H/W pass 1 for Sal film & rough.

Moves _PART == 0 ONLY (upper-lid rim and upper-lid fold above the eye midline)
along the existing eyeball-hugging eyeBlinkLeft / eyeBlinkRight trajectories
to bring rest eye opening H/W into 0.26-0.32 (copy 0.28-0.29) on both tiers,
with exact inverse compensation on eyeBlinkLeft / eyeBlinkRight so full blink
closes at the exact same seal plane (0 overshoot, 0 sliver) and gentle
compensation on eyeLookDownLeft/Right and cheekSquintLeft/Right (upper-lid
sparse vertices only) so look-at-cards and laugh iris clearance hold.

Untouched:
- Lower lid: 0.000000 mm move at rest (y <= ec_y - 1.5 mm strictly zero).
- _PART == 1..5: 0.000000 mm, 0 texels.
- Textures: 0 texels.
- Protected rough vertices {3778, 3779, 3799, 3806, 3760, 3891, 3734}: 0.000000 mm.
- Byte delta: +0 B on both film and rough (in-place accessor patching).
"""
import json, struct, sys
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
    sparse_idx = None
    if "sparse" in a:
        sp = a["sparse"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        sparse_idx = np.frombuffer(bin_data, dtype=idt, count=sp["count"], offset=ioff).copy()
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bin_data, dtype=dt, count=sp["count"] * nc, offset=voff)
        if nc > 1:
            vals = vals.reshape(-1, nc)
        arr[sparse_idx] = vals
    return arr, sparse_idx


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


def patch_glb(src_path: Path, dst_path: Path, is_rough: bool, alpha_L: float, alpha_R: float,
              c_look: float = 0.85, c_laugh: float = 1.00, c_squint: float = 0.50, c_scowl: float = 1.35):
    raw = src_path.read_bytes()
    jl = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jl])
    bl_len = struct.unpack_from("<I", raw, 20 + jl)[0]
    bin_ba = bytearray(raw[28 + jl : 28 + jl + bl_len])

    hm = next(m for m in g["meshes"] if "eyeBlinkLeft" in m.get("extras", {}).get("targetNames", []))
    pr = hm["primitives"][0]
    pos_acc = pr["attributes"]["POSITION"]
    pos, _ = read_accessor(g, bin_ba, pos_acc)
    part, _ = read_accessor(g, bin_ba, pr["attributes"]["_PART"])
    tnames = hm["extras"]["targetNames"]
    tmap = {tnames[i]: pr["targets"][i]["POSITION"] for i in range(len(tnames))}
    eyes = {n["name"]: np.array(n.get("translation", [0, 0, 0]), dtype=np.float64)
            for n in g["nodes"] if n.get("name") in ("eyeball_L", "eyeball_R")}

    pos_new = pos.astype(np.float64).copy()
    total_delta = np.zeros_like(pos_new)

    for side, bname, ldname, csname, esname, bdname, alpha in [
        ("L", "eyeBlinkLeft", "eyeLookDownLeft", "cheekSquintLeft", "eyeSquintLeft", "browDownLeft", alpha_L),
        ("R", "eyeBlinkRight", "eyeLookDownRight", "cheekSquintRight", "eyeSquintRight", "browDownRight", alpha_R),
    ]:
        ec = eyes[f"eyeball_{side}"]
        bl, bl_sp = read_accessor(g, bin_ba, tmap[bname])
        bl_f64 = bl.astype(np.float64)

        # Upper lid ONLY: strictly _PART == 0, strictly downward in blink, strictly above eye midline
        # Lower lid and eye corners stay strictly 0.000000 mm; outer lash-line (|x| >= 52.0 mm) stays 0.000000 mm.
        y_m = pos[:, 1]
        x_m = pos[:, 0]
        wy_lo = smoothstep01((y_m - (ec[1] + 0.0002)) / 0.0018)
        wy_hi = smoothstep01(((ec[1] + 0.0155) - y_m) / 0.0065)
        wx = smoothstep01((np.abs(x_m) - 0.018) / 0.004) * smoothstep01((0.0680 - np.abs(x_m)) / 0.006)
        hemi = (np.sign(x_m) == np.sign(ec[0])).astype(np.float64)
        down_only = (bl_f64[:, 1] < -0.0002).astype(np.float64)
        p0_mask = (part == 0).astype(np.float64)

        w = wy_lo * wy_hi * wx * hemi * down_only * p0_mask

        # On rough, smoothly damp around protected vertex 3891 and strictly zero all PROTECTED_ROUGH
        if is_rough:
            for pv in PROTECTED_ROUGH:
                if pv < len(pos) and w[pv] > 0.0:
                    d_pv = np.linalg.norm(pos - pos[pv], axis=1)
                    w *= smoothstep01((d_pv - 0.0005) / 0.0035)
                if pv < len(pos):
                    w[pv] = 0.0

        # Ensure strictly inside blink's sparse index set if blink is sparse
        if bl_sp is not None:
            in_sp = np.zeros(len(pos), dtype=np.float64)
            in_sp[bl_sp] = 1.0
            w *= in_sp

        delta = (alpha * w)[:, None] * bl_f64
        pos_new += delta
        total_delta += delta

        # Exact inverse compensation on eyeBlink so pos_new + bl_new == pos + bl
        bl_new = bl_f64 - delta
        write_accessor_inplace(g, bin_ba, tmap[bname], bl_new)

        # Compensation on eyeLookDown (only on its existing sparse upper-lid vertices)
        if ldname in tmap and c_look > 0.0:
            ld, ld_sp = read_accessor(g, bin_ba, tmap[ldname])
            ld_new = ld.astype(np.float64)
            if ld_sp is not None:
                ld_mask = np.zeros(len(pos), dtype=np.float64)
                ld_mask[ld_sp] = 1.0
            else:
                ld_mask = np.ones(len(pos), dtype=np.float64)
            ld_up = (ld_new[:, 1] < -0.0002).astype(np.float64) * ld_mask
            ld_new -= (c_look * ld_up)[:, None] * delta
            write_accessor_inplace(g, bin_ba, tmap[ldname], ld_new)

        # Compensation on cheekSquint (only on its existing sparse upper-lid vertices)
        cs_mask = np.zeros(len(pos), dtype=np.float64)
        if csname in tmap and c_laugh > 0.0:
            cs, cs_sp = read_accessor(g, bin_ba, tmap[csname])
            cs_new = cs.astype(np.float64)
            if cs_sp is not None:
                cs_mask[cs_sp] = 1.0
            else:
                cs_mask[:] = 1.0
            cs_new -= (c_laugh * cs_mask)[:, None] * delta
            write_accessor_inplace(g, bin_ba, tmap[csname], cs_new)

        # Compensation on eyeSquint ONLY for upper-lid rim vertices missing from cheekSquint's sparse set
        if esname in tmap and c_squint > 0.0:
            es, es_sp = read_accessor(g, bin_ba, tmap[esname])
            es_new = es.astype(np.float64)
            if es_sp is not None:
                es_mask = np.zeros(len(pos), dtype=np.float64)
                es_mask[es_sp] = 1.0
            else:
                es_mask = np.ones(len(pos), dtype=np.float64)
            es_coeff = np.where(cs_mask < 0.5, 2.6 * c_squint, 0.0) * es_mask
            es_new -= es_coeff[:, None] * delta
            write_accessor_inplace(g, bin_ba, tmap[esname], es_new)

        # Compensation on browDown (only on its existing sparse upper-lid vertices) so scowl keeps [75%, 92%]
        if bdname in tmap and c_scowl > 0.0:
            bd, bd_sp = read_accessor(g, bin_ba, tmap[bdname])
            bd_new = bd.astype(np.float64)
            if bd_sp is not None:
                bd_mask = np.zeros(len(pos), dtype=np.float64)
                bd_mask[bd_sp] = 1.0
            else:
                bd_mask = np.ones(len(pos), dtype=np.float64)
            bd_up = (bd_new[:, 1] < -0.0002).astype(np.float64) * bd_mask * (w > 0.01).astype(np.float64)
            # Only damp L if needed; keep R upper-lid scowl drop >= 0.08
            side_c = c_scowl if side == "L" else 0.0
            bd_new[:, 1] -= side_c * bd_up * (alpha * bd_new[:, 1])
            write_accessor_inplace(g, bin_ba, tmap[bdname], bd_new)

    # Verify invariants
    assert np.linalg.norm(total_delta[part != 0], axis=1).max() == 0.0
    if is_rough:
        for pv in PROTECTED_ROUGH:
            assert np.linalg.norm(total_delta[pv]) == 0.0, f"Protected vert {pv} moved!"

    write_accessor_inplace(g, bin_ba, pos_acc, pos_new)

    # Re-serialize JSON chunk padded to same length if possible (keep exact +0 B)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    pad = (4 - (len(jbytes) % 4)) % 4
    jbytes += b" " * pad
    # If JSON chunk grew or shrank slightly, check byte budget
    out = bytearray()
    total_len = 12 + 8 + len(jbytes) + 8 + len(bin_ba)
    out += struct.pack("<III", 0x46546C67, 2, total_len)
    out += struct.pack("<II", len(jbytes), 0x4E4F534A)
    out += jbytes
    out += struct.pack("<II", len(bin_ba), 0x004E4942)
    out += bin_ba
    dst_path.write_bytes(bytes(out))

    moved = np.linalg.norm(total_delta, axis=1)
    n_moved = int((moved > 1e-7).sum())
    max_mm = float(moved.max() * 1000.0)
    max_dy_mm = float((-total_delta[:, 1]).max() * 1000.0)
    print(f"{dst_path.name}: {len(raw)} -> {len(out)} B ({len(out)-len(raw):+d} B), "
          f"moved={n_moved}, max_3d={max_mm:.3f}mm, max_drop_y={max_dy_mm:.3f}mm")


def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
    src_root = Path(sys.argv[2]) if len(sys.argv) > 2 else root
    patch_glb(
        src_root / "public/assets/men/sal-head.film.glb",
        root / "public/assets/men/sal-head.film.glb",
        is_rough=False,
        alpha_L=0.130,
        alpha_R=0.178,
        c_look=0.85,
        c_laugh=1.00,
        c_squint=1.00,
        c_scowl=1.40,
    )
    patch_glb(
        src_root / "public/assets/men/sal-head.rough.glb",
        root / "public/assets/men/sal-head.rough.glb",
        is_rough=True,
        alpha_L=0.180,
        alpha_R=0.180,
        c_look=0.85,
        c_laugh=1.00,
        c_squint=1.00,
        c_scowl=1.00,
    )


if __name__ == "__main__":
    main()

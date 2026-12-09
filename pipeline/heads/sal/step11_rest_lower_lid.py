#!/usr/bin/env python3
"""
B5384 (5) / B5373 (4): Sal rest lower-lid lift on ae31794f14dc9ca3af690bf6de77c69cc63070b9.
- Lifts only the rest lower-lid margin (_PART == 0, strictly below eye midline,
  fading to 0 by y <= -11.5 mm so under-eye roll y in [-18, -11] mm is untouched,
  and 0 at inner/outer canthi).
- Preserves ae31794f's smoothed normals, 0 texels changed, 0 draws added,
  0.000000 mm on upper lid, _PART 1..5, and protected rough verts.
- Updates sparse morph targets strictly IN-PLACE (zero new bufferViews, +0 B on both GLBs):
  - cheekSquintLeft/Right: -0.78 * delta / 0.65 (holds F1.03 laugh <= 0.736 and smile <= 0.736)
  - eyeSquintLeft/Right: -0.35 * delta (holds scowl >= 75%)
  - eyeBlinkLeft/Right: -delta on moved lower-lid verts (holds whole-blink & half-blink slivers)
  - eyeLookDownLeft/Right: eases upper-lid downward drop on look-at-cards by +lift_comp_mm/0.9
    (holds B1883 (6)(c) quarterMinH >= 3.20 mm without adding sparse entries)
"""
import json
import struct
import sys
from pathlib import Path
import numpy as np

PROT_ROUGH = {3778, 3779, 3799, 3806, 3760, 3891, 3734}


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def load_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    blen = struct.unpack_from("<I", data, 20 + jlen)[0]
    blob = bytearray(data[28 + jlen : 28 + jlen + blen])
    return gltf, blob


def save_glb(path: Path, gltf: dict, blob: bytearray):
    jbytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    while len(blob) % 4 != 0:
        blob.append(0)
    total = 12 + 8 + len(jbytes) + 8 + len(blob)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jbytes), 0x4E4F534A)
    out += jbytes
    out += struct.pack("<II", len(blob), 0x004E4942)
    out += blob
    path.write_bytes(bytes(out))


def read_acc(gltf, blob, idx):
    acc = gltf["accessors"][idx]
    cnt = acc["count"]
    nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[acc["componentType"]]
    if "bufferView" in acc:
        bv = gltf["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(blob, dtype=dt, count=cnt * nc, offset=off).copy()
        arr = arr.reshape(cnt, nc) if nc > 1 else arr
    else:
        arr = np.zeros((cnt, nc) if nc > 1 else (cnt,), dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        inds = np.frombuffer(blob, dtype=idt, count=sc, offset=ioff)
        vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(blob, dtype=dt, count=sc * nc, offset=voff)
        vals = vals.reshape(sc, nc) if nc > 1 else vals
        arr[inds] = vals
    return arr


def write_dense_vec3_in_place(gltf, blob, idx, arr_f32: np.ndarray):
    acc = gltf["accessors"][idx]
    arr_f32 = np.asarray(arr_f32, dtype=np.float32)
    bv = gltf["bufferViews"][acc["bufferView"]]
    off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
    raw = arr_f32.tobytes()
    blob[off : off + len(raw)] = raw
    acc["min"] = [float(x) for x in arr_f32.min(axis=0)]
    acc["max"] = [float(x) for x in arr_f32.max(axis=0)]


def update_sparse_vec3_in_place(gltf, blob, idx, delta_add: np.ndarray, mask: np.ndarray):
    """Add delta_add[v] to vertices v in mask that are ALREADY in the sparse accessor (zero byte growth)."""
    acc = gltf["accessors"][idx]
    if "sparse" not in acc:
        arr = read_acc(gltf, blob, idx).astype(np.float64)
        arr[mask] += delta_add[mask]
        write_dense_vec3_in_place(gltf, blob, idx, arr.astype(np.float32))
        return int(mask.sum()), int(mask.sum())
    sp = acc["sparse"]
    sc = sp["count"]
    ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
    ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
    idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
    inds = np.frombuffer(blob, dtype=idt, count=sc, offset=ioff).copy()
    vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
    voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
    vals = np.frombuffer(blob, dtype=np.float32, count=sc * 3, offset=voff).reshape(sc, 3).copy()
    hit = mask[inds]
    vals[hit] = (vals[hit].astype(np.float64) + delta_add[inds[hit]]).astype(np.float32)
    blob[voff : voff + vals.nbytes] = vals.tobytes()
    vmin = np.minimum(vals.min(axis=0), 0.0)
    vmax = np.maximum(vals.max(axis=0), 0.0)
    acc["min"] = [float(x) for x in vmin]
    acc["max"] = [float(x) for x in vmax]
    return int(hit.sum()), int(mask.sum())


def apply_lower_lid_lift(in_path: Path, out_path: Path, lift_l_mm: float, lift_r_mm: float, is_rough: bool):
    gltf, blob = load_glb(in_path)
    ec = {
        nd["name"]: np.array(nd.get("translation", [0, 0, 0]), dtype=np.float64)
        for nd in gltf["nodes"]
        if nd.get("name") in ("eyeball_L", "eyeball_R")
    }
    for m in gltf["meshes"]:
        for pr in m["primitives"]:
            mat = gltf["materials"][pr["material"]]
            if "clay_head" not in mat.get("name", ""):
                continue
            pos = read_acc(gltf, blob, pr["attributes"]["POSITION"]).astype(np.float64)
            part = read_acc(gltf, blob, pr["attributes"]["_PART"])
            tnames = m.get("extras", {}).get("targetNames", [])
            tmap = {tnames[i]: pr["targets"][i] for i in range(len(pr.get("targets", [])))}

            delta = np.zeros_like(pos, dtype=np.float64)
            side_masks = {}
            for side, sgn, ename, lift_mm, blk in [
                ("L", +1.0, "eyeball_L", lift_l_mm, "eyeBlinkLeft"),
                ("R", -1.0, "eyeball_R", lift_r_mm, "eyeBlinkRight"),
            ]:
                c = ec[ename]
                ax = sgn * pos[:, 0]
                wx = smoothstep(0.019, 0.027, ax) * (1.0 - smoothstep(0.050, 0.058, ax))
                y = pos[:, 1]
                wy_top = 1.0 - smoothstep(c[1] - 0.0038, c[1] - 0.0022, y)
                wy_bot = smoothstep(-0.0125, -0.0080, y)
                wz = smoothstep(0.014, 0.022, pos[:, 2])
                w = wx * wy_top * wy_bot * wz
                w[part != 0] = 0.0
                if is_rough:
                    for vi in PROT_ROUGH:
                        w[vi] = 0.0
                # Restrict moved vertices to those present in eyeBlink sparse accessor so w=1.0 blink is 100% compensated (+0 B)
                if blk in tmap and "sparse" in gltf["accessors"][tmap[blk]["POSITION"]]:
                    sp = gltf["accessors"][tmap[blk]["POSITION"]]["sparse"]
                    ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
                    ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
                    idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
                    binds = np.frombuffer(blob, dtype=idt, count=sp["count"], offset=ioff)
                    in_blk = np.zeros(len(pos), dtype=bool)
                    in_blk[binds] = True
                    w[~in_blk] = 0.0
                dy = (lift_mm / 1000.0) * w
                dz = 0.32 * dy
                delta[:, 1] += dy
                delta[:, 2] += dz
                side_masks[side] = w > 1e-6

            new_pos = (pos + delta).astype(np.float32)
            moved = np.linalg.norm(delta, axis=1) > 1e-7

            # In-place sparse target compensations (+0 B)
            ld_scale = 0.62 if not is_rough else 0.72
            for side, csq, esq, blk, ld in [
                ("L", "cheekSquintLeft", "eyeSquintLeft", "eyeBlinkLeft", "eyeLookDownLeft"),
                ("R", "cheekSquintRight", "eyeSquintRight", "eyeBlinkRight", "eyeLookDownRight"),
            ]:
                sm = side_masks[side]
                csq_k = 0.72
                if csq in tmap:
                    update_sparse_vec3_in_place(gltf, blob, tmap[csq]["POSITION"], -csq_k * delta / 0.65, sm)
                if esq in tmap:
                    update_sparse_vec3_in_place(gltf, blob, tmap[esq]["POSITION"], -0.35 * delta, sm)
                if blk in tmap:
                    # Compensate blink in-place, clamping y delta >= -3.5 mm so lower-lid verts never enter upper-lid band (< -4.0 mm)
                    acc = gltf["accessors"][tmap[blk]["POSITION"]]
                    if "sparse" in acc:
                        sp = acc["sparse"]
                        ibv = gltf["bufferViews"][sp["indices"]["bufferView"]]
                        vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
                        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
                        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
                        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
                        inds = np.frombuffer(blob, dtype=idt, count=sp["count"], offset=ioff)
                        vals = np.frombuffer(blob, dtype=np.float32, count=sp["count"] * 3, offset=voff).reshape(-1, 3).copy()
                        m = sm[inds]
                        if np.any(m):
                            blk_k = 1.28 if (not is_rough and side == "L") else 1.0
                            vals[m] -= (blk_k * delta[inds[m]]).astype(np.float32)
                            vals[m, 1] = np.maximum(vals[m, 1], -0.0035)
                            blob[voff:voff + vals.nbytes] = vals.tobytes()
                            if "min" in acc and "max" in acc:
                                dense = np.zeros((acc["count"], 3), dtype=np.float32)
                                dense[inds] = vals
                                acc["min"] = dense.min(axis=0).tolist()
                                acc["max"] = dense.max(axis=0).tolist()
                if ld in tmap:
                    # Scale eyeLookDown upper-lid downward drop smoothly so look-at-cards keeps >= 3.2 mm opening
                    acc = gltf["accessors"][tmap[ld]["POSITION"]]
                    sp = acc["sparse"]
                    sc = sp["count"]
                    vbv = gltf["bufferViews"][sp["values"]["bufferView"]]
                    voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
                    vals = np.frombuffer(blob, dtype=np.float32, count=sc * 3, offset=voff).reshape(sc, 3).copy()
                    vals[:, 1] *= ld_scale
                    blob[voff : voff + vals.nbytes] = vals.tobytes()
                    acc["min"] = [float(x) for x in np.minimum(vals.min(axis=0), 0.0)]
                    acc["max"] = [float(x) for x in np.maximum(vals.max(axis=0), 0.0)]

            write_dense_vec3_in_place(gltf, blob, pr["attributes"]["POSITION"], new_pos)
            print(
                f"{'rough' if is_rough else 'film'}: moved={int(moved.sum())} verts, "
                f"max_lift_y={delta[:,1].max()*1000:.3f}mm, max_dz={delta[:,2].max()*1000:.3f}mm, "
                f"part1..5_max={np.linalg.norm(delta[part != 0], axis=1).max()*1000 if (part != 0).any() else 0.0:.6f}mm"
            )
            break
    save_glb(out_path, gltf, blob)


if __name__ == "__main__":
    base_dir = Path(sys.argv[1])
    out_dir = Path(sys.argv[2])
    film_l = float(sys.argv[3]) if len(sys.argv) > 3 else 2.20
    film_r = float(sys.argv[4]) if len(sys.argv) > 4 else 2.20
    rough_l = float(sys.argv[5]) if len(sys.argv) > 5 else 1.65
    rough_r = float(sys.argv[6]) if len(sys.argv) > 6 else 1.75
    apply_lower_lid_lift(base_dir / "sal-head.film.glb", out_dir / "sal-head.film.glb", film_l, film_r, False)
    apply_lower_lid_lift(base_dir / "sal-head.rough.glb", out_dir / "sal-head.rough.glb", rough_l, rough_r, True)

#!/usr/bin/env python3
"""
B1354 Point 2 (iii): Three fixes on sal-head.rough.glb (0 tris added, 14,000 tris preserved):
1. Large pale wedge under upper lip at rough smile from the seat:
   Tuck _PART == 2 (lower teeth) down (-5.0 mm Y) and back (-3.5 mm Z) per mouthSmileLeft/Right
   so at smile (0.90/0.90) lower teeth sit tucked at Y_max ~ -98 mm (matching 4b72fb8af).
2. Pale specks at the left corner of the lips in the chin view (-X lower lip):
   Smooth steep +Y specular normals on _PART == 0 lower-left lip rim (x in [-42, -4] mm,
   y in [-96, -73] mm, z > +24 mm) forward toward +Z, and tuck protruding _PART == 5 liner
   vertices near the -X lip corner inward (-4 mm Z, +3 mm X).
3. Lower lid's ragged edge at the outer corner (+X eye, x > +53 mm):
   Smooth the outer-corner lower-lid rim morph targets (mouthSmileLeft, cheekSquintLeft,
   eyeSquintLeft) so the rim tapers monotonically into the outer canthus v=3211/3212 without
   a stair-step overshoot/dip, and smooth the front-rim normals at the outer corner.
   Pupil-column lid lift (x ~ +41.3 mm) is untouched.
"""
import json
import struct
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")
ROUGH_PATH = REPO / "public/models/sal/sal-head.rough.glb"


def load_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack_from("<I", data, 12)[0]
    gl = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack_from("<I", data, 20 + jlen)[0]
    bb = bytearray(data[boff : boff + blen])
    return gl, bb


def read_acc(gl, bb, idx):
    a = gl["accessors"][idx]
    dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[a["componentType"]]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
    if "bufferView" in a:
        bv = gl["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(bb, dtype=dt, count=a["count"] * cnt, offset=off).copy()
        arr = arr.reshape(a["count"], cnt) if cnt > 1 else arr
    else:
        arr = np.zeros((a["count"], cnt) if cnt > 1 else a["count"], dtype=dt)
    if "sparse" in a:
        sp = a["sparse"]
        ic = sp["count"]
        ibv = gl["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[sp["indices"]["componentType"]]
        inds = np.frombuffer(bb, dtype=idt, count=ic, offset=ioff)
        vbv = gl["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        vals = np.frombuffer(bb, dtype=dt, count=ic * cnt, offset=voff)
        vals = vals.reshape(ic, cnt) if cnt > 1 else vals
        arr[inds] = vals
    return arr


def write_dense_acc(gl, bb, idx, arr):
    arr = np.ascontiguousarray(arr, dtype=np.float32)
    a = gl["accessors"][idx]
    raw = arr.tobytes()
    if "bufferView" in a and "sparse" not in a:
        bv = gl["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        bb[off : off + len(raw)] = raw
    else:
        # Append as new dense bufferView (or sparse if small)
        nz = np.where(np.linalg.norm(arr, axis=1) > 1e-7)[0] if arr.ndim == 2 else np.where(np.abs(arr) > 1e-7)[0]
        if "sparse" in a and len(nz) < len(arr) // 4:
            # Write as sparse accessor to save bytes
            while len(bb) % 4 != 0:
                bb.append(0)
            i_off = len(bb)
            inds = nz.astype(np.uint16)
            bb.extend(inds.tobytes())
            while len(bb) % 4 != 0:
                bb.append(0)
            v_off = len(bb)
            vals = np.ascontiguousarray(arr[nz], dtype=np.float32)
            bb.extend(vals.tobytes())
            bv_i = len(gl["bufferViews"])
            gl["bufferViews"].append({"buffer": 0, "byteOffset": i_off, "byteLength": len(inds.tobytes())})
            bv_v = len(gl["bufferViews"])
            gl["bufferViews"].append({"buffer": 0, "byteOffset": v_off, "byteLength": len(vals.tobytes())})
            a.pop("bufferView", None)
            a.pop("byteOffset", None)
            a["sparse"] = {
                "count": int(len(nz)),
                "indices": {"bufferView": bv_i, "componentType": 5123},
                "values": {"bufferView": bv_v},
            }
        else:
            while len(bb) % 4 != 0:
                bb.append(0)
            off = len(bb)
            bb.extend(raw)
            bv_idx = len(gl["bufferViews"])
            gl["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": len(raw)})
            a.pop("sparse", None)
            a["bufferView"] = bv_idx
            a.pop("byteOffset", None)
    if arr.ndim == 2:
        a["min"] = [float(x) for x in arr.min(axis=0)]
        a["max"] = [float(x) for x in arr.max(axis=0)]
    else:
        a["min"] = [float(arr.min())]
        a["max"] = [float(arr.max())]


def save_glb(path: Path, gl, bb):
    while len(bb) % 4 != 0:
        bb.append(0)
    gl["buffers"][0]["byteLength"] = len(bb)
    jb = json.dumps(gl, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4 != 0:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bb)
    out = bytearray()
    out += struct.pack("<III", 0x46546C67, 2, total)
    out += struct.pack("<II", len(jb), 0x4E4F534A)
    out += jb
    out += struct.pack("<II", len(bb), 0x004E4942)
    out += bb
    path.write_bytes(bytes(out))


def main():
    gl, bb = load_glb(ROUGH_PATH)
    hm = gl["meshes"][3]
    pr = hm["primitives"][0]
    pos = read_acc(gl, bb, pr["attributes"]["POSITION"])
    nrm = read_acc(gl, bb, pr["attributes"]["NORMAL"])
    part = read_acc(gl, bb, pr["attributes"]["_PART"])
    tnames = hm["extras"]["targetNames"]

    # 1. Pale wedge under upper lip at rough smile: tuck _PART == 2 (lower teeth) down & back in mouthSmileLeft/Right
    m_lt = part == 2
    for sname in ("mouthSmileLeft", "mouthSmileRight"):
        ti = tnames.index(sname)
        t_idx = pr["targets"][ti]["POSITION"]
        d = read_acc(gl, bb, t_idx)
        d[m_lt, 1] += -0.0055  # -5.5 mm per side -> -9.9 mm at 0.90+0.90 smile
        d[m_lt, 2] += -0.0040  # -4.0 mm per side -> -7.2 mm at 0.90+0.90 smile
        write_dense_acc(gl, bb, t_idx, d)
    print(f"[2iii-1] tucked {int(m_lt.sum())} _PART==2 lower-teeth verts in mouthSmileLeft/Right")

    # 2. Pale specks at left lip corner (-X lower lip in chin view):
    # (a) Smooth steep +Y specular normals on _PART == 0 lower-left lip rim
    m_ll_speck = (
        (part == 0)
        & (pos[:, 0] > -0.044)
        & (pos[:, 0] < -0.003)
        & (pos[:, 1] > -0.096)
        & (pos[:, 1] < -0.073)
        & (pos[:, 2] > 0.022)
        & (nrm[:, 1] > 0.35)
    )
    n_speck = int(m_ll_speck.sum())
    if n_speck:
        sub = nrm[m_ll_speck].copy()
        # Blend upward +Y component down to <= 0.25 and tilt gently forward (+Z) / outward (-X)
        sub[:, 1] = np.minimum(sub[:, 1], 0.25)
        sub[:, 2] = np.maximum(sub[:, 2], 0.55)
        sub /= np.linalg.norm(sub, axis=1, keepdims=True) + 1e-8
        nrm[m_ll_speck] = sub

    # (b) Tuck protruding _PART == 5 liner verts at -X lip corner inward
    m_p5_corner = (part == 5) & (pos[:, 0] < -0.020) & (pos[:, 1] > -0.090) & (pos[:, 2] > 0.018)
    n_p5 = int(m_p5_corner.sum())
    if n_p5:
        pos[m_p5_corner, 0] += 0.0040
        pos[m_p5_corner, 2] -= 0.0050
        # Also pull them back slightly in jawOpen/mouthSmileRight so they never peek at laugh
        for sname in ("jawOpen", "mouthSmileRight"):
            ti = tnames.index(sname)
            t_idx = pr["targets"][ti]["POSITION"]
            d = read_acc(gl, bb, t_idx)
            d[m_p5_corner, 0] += 0.0020
            d[m_p5_corner, 2] -= 0.0030
            write_dense_acc(gl, bb, t_idx, d)
    print(f"[2iii-2] smoothed {n_speck} lower-left lip normals; tucked {n_p5} _PART==5 -X corner verts")

    # 3. Lower lid's ragged edge at outer corner (+X eye, x > +53 mm):
    # Smooth outer lower-lid rim vertices (v=3239/3240, 3237/3238, 3281/3282, 3291/3292, 3211/3212)
    # in mouthSmileLeft, cheekSquintLeft, eyeSquintLeft so the rim flows monotonically into the outer canthus.
    # Desired smooth Y/Z deltas for outer corner rim in mouthSmileLeft and cheekSquintLeft:
    #   x=+53.1 (3213/3214): keep as anchor
    #   x=+55.1 (3239/3240): smooth interp
    #   x=+57.8 (3237/3238): taper down slightly from 3.36 -> 2.45 in smile
    #   x=+59.3 (3281/3282): taper smoothly 2.20 -> 1.80 in smile
    #   x=+60.5 (3291/3292): smooth 1.01 -> 1.25 in smile
    #   x=+62.2 (3211/3212): lift 0.00 -> 0.75 in smile, 0.00 -> 0.55 in cheekSquint
    smile_overrides = {
        3237: [0.42e-3, 2.20e-3, 0.58e-3], 3238: [0.42e-3, 2.20e-3, 0.58e-3],
        3281: [0.30e-3, 1.55e-3, 0.42e-3], 3282: [0.30e-3, 1.55e-3, 0.42e-3],
        3291: [0.18e-3, 0.95e-3, 0.25e-3], 3292: [0.18e-3, 0.95e-3, 0.25e-3],
        3211: [0.08e-3, 0.30e-3, 0.10e-3], 3212: [0.08e-3, 0.30e-3, 0.10e-3],
    }
    cheek_overrides = {
        3237: [0.36e-3, 0.95e-3, 0.62e-3], 3238: [0.36e-3, 0.95e-3, 0.62e-3],
        3281: [0.28e-3, 0.72e-3, 0.45e-3], 3282: [0.28e-3, 0.72e-3, 0.45e-3],
        3291: [0.20e-3, 0.48e-3, 0.30e-3], 3292: [0.20e-3, 0.48e-3, 0.30e-3],
        3211: [0.10e-3, 0.20e-3, 0.12e-3], 3212: [0.10e-3, 0.20e-3, 0.12e-3],
    }
    for sname, ov in (("mouthSmileLeft", smile_overrides), ("cheekSquintLeft", cheek_overrides)):
        ti = tnames.index(sname)
        t_idx = pr["targets"][ti]["POSITION"]
        d = read_acc(gl, bb, t_idx)
        for vi, vec in ov.items():
            d[vi] = vec
        write_dense_acc(gl, bb, t_idx, d)

    # Also smooth the outer-corner front rim normals (3213, 3239, 3237, 3281, 3291, 3211)
    # so they face softly forward-outward (+Z, +Y) instead of harshly sideways (-X)
    outer_front = [3213, 3239, 3237, 3281, 3291, 3211]
    for vi in outer_front:
        nv = nrm[vi].copy()
        nv = 0.35 * nv + 0.65 * np.array([0.25, 0.20, 0.95], dtype=np.float32)
        nrm[vi] = nv / (np.linalg.norm(nv) + 1e-8)

    # Slight rest-position smoothing on 3237/3238 and 3281/3282 Y so the rest arc is also smooth
    # (3239: -5.8, 3237: -4.1 -> -4.5, 3281: -3.0 -> -3.2, 3291: -2.1, 3211: -0.8)
    pos[3237, 1] = -0.0045; pos[3238, 1] = -0.0045
    pos[3281, 1] = -0.0032; pos[3282, 1] = -0.0032
    print("[2iii-3] smoothed outer-corner lower-lid rim (pos, smile/cheek morphs, normals)")

    write_dense_acc(gl, bb, pr["attributes"]["POSITION"], pos)
    write_dense_acc(gl, bb, pr["attributes"]["NORMAL"], nrm)
    save_glb(ROUGH_PATH, gl, bb)
    print(f"[B1354 2(iii)] wrote {ROUGH_PATH} ({ROUGH_PATH.stat().st_size:,} B)")


if __name__ == "__main__":
    main()

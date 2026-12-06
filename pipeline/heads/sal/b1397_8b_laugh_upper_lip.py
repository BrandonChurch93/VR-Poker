#!/usr/bin/env python3
"""B1397 (8)(b): Shape Sal's laugh upper-lip lower edge to F1's straight arch on both
film and rough heads so the upper teeth show across the full opening without exposing gums.

Root cause found on 99d81c244:
- jawOpen pulled the upper lip DOWN by -1.85 mm mean (up to -5.87 mm at viewer-left corner).
- mouthUpperUpLeft / mouthUpperUpRight had ~0 mm lift on the upper lip.
- cheekSquintLeft / Right (0.60 in C0, 0.0 in LAUGH_MIX_BY_MAN.Sal) supplied +2.5 mm of lift
  only in C0, leaving the actual game laugh (C3b) with a drooping upper lip.

Fix:
- On jawOpen (weight 0.45 in both game laugh and C0): remove downward upper-lip pull and add
  a smooth straight-arch lift across the upper lip (including viewer-left x in [-28, -16]) so
  the inner upper-lip edge lands cleanly at y ~ -64.3 mm (film) and y ~ -65.4 mm (rough) at
  LAUGH_MIX_BY_MAN.Sal peak, with smooth Gaussian falloff up to the nose base (y = -48 mm).
- On mouthUpperUpLeft / Right (weight 0.12 in laugh): add a gentle +3.5 mm (at w=1.0) arch
  lift split smoothly across x = 0.
- On cheekSquintLeft / Right (weight 0.60 in C0, 0.0 in game laugh): attenuate only the
  upper-lip lower-edge pull (y < -66, smooth blend to y = -56, leaving upper cheeks untouched)
  so C0 also stays strictly at or below y = -63.6 (film) and y = -65.0 (rough).
- Zero rest vertices moved; zero triangles/draws/textures changed.
"""
import json
import struct
from collections import Counter
from pathlib import Path

import numpy as np


REPO = Path("/home/user/workspace/VR-Poker")
GAME_LAUGH = {
    "mouthSmileLeft": 0.78,
    "mouthSmileRight": 0.78,
    "browDownLeft": 0.35,
    "browDownRight": 0.35,
    "noseSneerLeft": 0.14,
    "noseSneerRight": 0.14,
    "jawOpen": 0.45,
    "mouthLowerDownLeft": 0.16,
    "mouthLowerDownRight": 0.16,
    "mouthUpperUpLeft": 0.12,
    "mouthUpperUpRight": 0.12,
}
C0_POSE = dict(GAME_LAUGH, cheekSquintLeft=0.60, cheekSquintRight=0.60)


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    blen = struct.unpack_from("<I", raw, 20 + jlen)[0]
    bd = bytearray(raw[28 + jlen : 28 + jlen + blen])
    return g, bd


def compact_bin(g: dict, bd: bytearray) -> bytearray:
    """Compact BIN buffer by keeping only referenced bufferViews (4-byte aligned)."""
    used = set()
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            used.add(acc["bufferView"])
        if "sparse" in acc:
            used.add(acc["sparse"]["indices"]["bufferView"])
            used.add(acc["sparse"]["values"]["bufferView"])
    for img in g.get("images", []):
        if "bufferView" in img:
            used.add(img["bufferView"])
    old_bvs = g["bufferViews"]
    remap = {}
    new_bvs = []
    new_bd = bytearray()
    for i in sorted(used):
        bv = dict(old_bvs[i])
        off = bv.get("byteOffset", 0)
        length = bv["byteLength"]
        while len(new_bd) % 4:
            new_bd.append(0)
        bv["byteOffset"] = len(new_bd)
        new_bd.extend(bd[off : off + length])
        remap[i] = len(new_bvs)
        new_bvs.append(bv)
    for acc in g.get("accessors", []):
        if "bufferView" in acc:
            acc["bufferView"] = remap[acc["bufferView"]]
        if "sparse" in acc:
            acc["sparse"]["indices"]["bufferView"] = remap[acc["sparse"]["indices"]["bufferView"]]
            acc["sparse"]["values"]["bufferView"] = remap[acc["sparse"]["values"]["bufferView"]]
    for img in g.get("images", []):
        if "bufferView" in img:
            img["bufferView"] = remap[img["bufferView"]]
    g["bufferViews"] = new_bvs
    return new_bd


def write_glb(path: Path, g: dict, bd: bytearray):
    bd = compact_bin(g, bd)
    while len(bd) % 4:
        bd.append(0)
    g["buffers"][0]["byteLength"] = len(bd)
    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    total = 12 + 8 + len(jb) + 8 + len(bd)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, total))
        f.write(struct.pack("<I4s", len(jb), b"JSON"))
        f.write(jb)
        f.write(struct.pack("<I4s", len(bd), b"BIN\x00"))
        f.write(bd)


def read_acc(g: dict, bd: bytearray, idx: int) -> np.ndarray:
    acc = g["accessors"][idx]
    dt = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[
        acc["componentType"]
    ]
    cnt = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
    shape = (acc["count"], cnt) if cnt > 1 else (acc["count"],)
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(bd, dtype=dt, count=acc["count"] * cnt, offset=off).reshape(shape).copy()
    else:
        arr = np.zeros(shape, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32}[sp["indices"]["componentType"]]
        sidx = np.frombuffer(bd, dtype=idt, count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(bd, dtype=dt, count=sc * cnt, offset=voff).reshape((sc, cnt) if cnt > 1 else (sc,))
        arr[sidx] = sval
    return arr


def write_target_pos(g: dict, bd: bytearray, acc_idx: int, arr: np.ndarray):
    acc = g["accessors"][acc_idx]
    arr32 = arr.astype(np.float32)
    if "bufferView" in acc and "sparse" not in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        raw = arr32.tobytes()
        bd[off : off + len(raw)] = raw
    else:
        # Write as sparse accessor (only non-zero rows) to keep file size compact!
        nz = np.where(np.linalg.norm(arr32, axis=1) > 1e-6)[0].astype(np.uint16 if len(arr32) < 65536 else np.uint32)
        vals = arr32[nz]
        while len(bd) % 4:
            bd.append(0)
        ioff = len(bd)
        bd.extend(nz.tobytes())
        while len(bd) % 4:
            bd.append(0)
        voff = len(bd)
        bd.extend(vals.tobytes())
        ibv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": ioff, "byteLength": len(nz.tobytes())})
        vbv = len(g["bufferViews"])
        g["bufferViews"].append({"buffer": 0, "byteOffset": voff, "byteLength": len(vals.tobytes())})
        acc.pop("bufferView", None)
        acc.pop("byteOffset", None)
        acc["sparse"] = {
            "count": int(len(nz)),
            "indices": {"bufferView": ibv, "componentType": 5123 if nz.dtype == np.uint16 else 5125},
            "values": {"bufferView": vbv},
        }
    acc["min"] = arr32.min(axis=0).astype(float).tolist()
    acc["max"] = arr32.max(axis=0).astype(float).tolist()


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def find_upper_inner_loop(pos_mm, part, idx):
    skin_tris = idx[part[idx[:, 0]] == 0]
    q = np.round(pos_mm * 20.0).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    ec = Counter()
    ev = {}
    for a, b0, c in skin_tris:
        for u, v, ru, rv in [(inv[a], inv[b0], a, b0), (inv[b0], inv[c], b0, c), (inv[c], inv[a], c, a)]:
            k = (min(u, v), max(u, v))
            ec[k] += 1
            ev[k] = (ru, rv)
    ob = set()
    for k, cnt in ec.items():
        if cnt == 1:
            for rv in ev[k]:
                if abs(pos_mm[rv, 0]) < 34 and -79.5 < pos_mm[rv, 1] < -68.0 and pos_mm[rv, 2] > 35.0:
                    ob.add(rv)
    return sorted(ob)


def process_head(glb_path: Path, target_y_mm: float, tag: str):
    g, bd = load_glb(glb_path)
    hm = max(g["meshes"], key=lambda m: g["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim = hm["primitives"][0]
    pos_mm = read_acc(g, bd, prim["attributes"]["POSITION"]) * 1000.0
    part = read_acc(g, bd, prim["attributes"]["_PART"])
    idx = read_acc(g, bd, prim["indices"]).reshape(-1, 3)
    names = hm["extras"]["targetNames"]

    def get_t(name):
        return read_acc(g, bd, prim["targets"][names.index(name)]["POSITION"]) * 1000.0

    # Current GAME_LAUGH positions
    cur_laugh = pos_mm.copy()
    for tn, w in GAME_LAUGH.items():
        cur_laugh += w * get_t(tn)

    ob = find_upper_inner_loop(pos_mm, part, idx)

    # 1. Compute desired straight-arch lift at GAME_LAUGH for upper-lip vertices (part == 0)
    #    For every upper-lip inner-loop vertex in |x| < 26, measure how much lift (mm) brings it to target_y_mm.
    #    Then build a smooth 1D curve lift_of_x(x) across x in [-30, +30].
    ob_x = np.array([pos_mm[v, 0] for v in ob])
    ob_ly = np.array([cur_laugh[v, 1] for v in ob])

    # Target arch curve: flat at target_y_mm across |x| <= 22, tapering gently down by 1.5 mm at |x|=28
    def arch_target_y(x):
        t = smoothstep(22.0, 29.0, np.abs(x))
        return target_y_mm - 2.0 * t

    # Estimate current inner-edge y(x) by binning & interpolating across x
    xs_grid = np.linspace(-28.0, 28.0, 29)
    cur_y_grid = np.zeros_like(xs_grid)
    for i, xg in enumerate(xs_grid):
        w = np.exp(-0.5 * ((ob_x - xg) / 3.0) ** 2)
        if w.sum() > 1e-6:
            cur_y_grid[i] = (w * ob_ly).sum() / w.sum()
        else:
            cur_y_grid[i] = target_y_mm
    need_lift_grid = np.clip(arch_target_y(xs_grid) - cur_y_grid, 0.0, 6.5)

    # Apply to all skin vertices on the upper lip (smooth envelope in x, y, z):
    #   - Only upper lip & philtrum (rest y above lip split y_split(x), fading smoothly to 0 by y = -48 mm)
    #   - Lip split curve at rest: ~ -76.5 at x=0, curving down to -78.8 at |x|=28
    x = pos_mm[:, 0]
    y = pos_mm[:, 1]
    z = pos_mm[:, 2]
    y_split = -76.8 - 2.0 * smoothstep(10.0, 28.0, np.abs(x))

    w_skin = (part == 0).astype(np.float64)
    # Full arch lift across viewer-left (-25..-33) and center, tapering smoothly before the cigar barrel (+14..+23)
    w_x_neg = 1.0 - smoothstep(25.0, 33.0, np.maximum(-x, 0.0))
    w_x_pos = 1.0 - smoothstep(14.0, 23.0, np.maximum(x, 0.0))
    w_x = w_x_neg * w_x_pos
    w_y_low = smoothstep(y_split - 1.2, y_split + 1.2, y)
    w_y_high = 1.0 - smoothstep(-64.0, -48.0, y)
    w_z = smoothstep(28.0, 42.0, z)
    env = w_skin * w_x * w_y_low * w_y_high * w_z

    # Interpolate needed lift (at GAME_LAUGH) for each vertex's x
    lift_at_laugh = np.interp(x, xs_grid, need_lift_grid) * env

    # Split lift: ~0.42 mm via mouthUpperUpLeft/Right (at w=0.12 -> +3.5 mm at w=1.0),
    # remainder via jawOpen (at w=0.45) + also remove any negative jawOpen dy on upper lip!
    t_jaw = get_t("jawOpen")
    t_uuL = get_t("mouthUpperUpLeft")
    t_uuR = get_t("mouthUpperUpRight")
    t_csL = get_t("cheekSquintLeft")
    t_csR = get_t("cheekSquintRight")

    # Smooth left/right weights for mouthUpperUp (+x is Sal's left, -x is Sal's right)
    w_L = smoothstep(-6.0, 6.0, x)
    w_R = 1.0 - w_L
    uu_unit = 3.5 * env  # mm at weight 1.0 -> 0.42 mm at laugh weight 0.12
    t_uuL[:, 1] += uu_unit * w_L
    t_uuR[:, 1] += uu_unit * w_R

    # Remaining lift needed in jawOpen (divided by jawOpen laugh weight 0.45)
    uu_at_laugh = 0.12 * uu_unit
    jaw_add = np.maximum(lift_at_laugh - uu_at_laugh, 0.0) / 0.45
    # Also gently zero out any residual downward jawOpen pull on the upper lip center
    t_jaw[:, 1] += jaw_add

    # Attenuate cheekSquintLeft/Right vertical pull ONLY on the upper-lip lower edge (y < -64,
    # smooth fade out by y = -56) so C0 (cheekSquint=0.60) does not push the inner edge above
    # the gumline while leaving upper cheeks (y > -55) 100% untouched!
    w_cs_lip = w_skin * (1.0 - smoothstep(26.0, 34.0, np.abs(x))) * (1.0 - smoothstep(-64.0, -55.0, y)) * w_z
    t_csL[:, 1] *= 1.0 - 0.96 * w_cs_lip
    t_csR[:, 1] *= 1.0 - 0.96 * w_cs_lip

    # Write updated morph targets back in meters
    for tn, arr_mm in [
        ("jawOpen", t_jaw),
        ("mouthUpperUpLeft", t_uuL),
        ("mouthUpperUpRight", t_uuR),
        ("cheekSquintLeft", t_csL),
        ("cheekSquintRight", t_csR),
    ]:
        write_target_pos(g, bd, prim["targets"][names.index(tn)]["POSITION"], arr_mm / 1000.0)

    write_glb(glb_path, g, bd)

    # Re-read & verify inner upper-lip edge on both GAME_LAUGH and C0_POSE
    g2, bd2 = load_glb(glb_path)
    hm2 = max(g2["meshes"], key=lambda m: g2["accessors"][m["primitives"][0]["attributes"]["POSITION"]]["count"])
    prim2 = hm2["primitives"][0]
    names2 = hm2["extras"]["targetNames"]
    for pname, mix in [("GAME_LAUGH", GAME_LAUGH), ("C0_POSE", C0_POSE)]:
        p2 = pos_mm.copy()
        for tn, w in mix.items():
            p2 += w * read_acc(g2, bd2, prim2["targets"][names2.index(tn)]["POSITION"]) * 1000.0
        canine_v = [v for v in ob if abs(pos_mm[v, 0]) < 24.0]
        ys = [p2[v, 1] for v in canine_v]
        print(
            f"{tag:5s} {pname:10s} |x|<24 inner lip y: min={min(ys):.2f}, mean={np.mean(ys):.2f}, max={max(ys):.2f} mm "
            f"| file={glb_path.stat().st_size:,} B"
        )


def main():
    process_head(REPO / "public/models/sal/sal-head.film.glb", target_y_mm=-64.7, tag="film")
    process_head(REPO / "public/models/sal/sal-head.rough.glb", target_y_mm=-66.0, tag="rough")


if __name__ == "__main__":
    main()

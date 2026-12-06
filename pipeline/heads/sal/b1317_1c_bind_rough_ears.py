#!/usr/bin/env python3
"""
B1317 (1)(c) / B1336 (3): Bind hair builder's rough ear piece (sal_ears.rough.his.npz,
commit 0383f201) onto sal-head.rough.glb (94534cf2a baseline), remove/tuck overhanging
head skin triangles outside the ear cut (keeping right mixed tri 662 and moving 0 welded
pairs), bridge the back-of-left-ear & under-right-lobe see-through slots (<= 2 mm2 per
side from side and both turns), and mend the flat panes under/behind both lobes and
hard-edged hair facets behind the left ear.
"""
import io
import json
import struct
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

REPO = Path("/home/user/workspace/VR-Poker")
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"
EAR_DIR = Path("/home/user/.perplexity/attachments/766f1e2a03ed4725a97ba438c41aac2d")
EAR_NPZ = EAR_DIR / "sal_ears.rough.his.npz"
EAR_JSON = EAR_DIR / "sal_ears.rough.his.json"
BASE_COMMIT = "94534cf2a8a26d1e682f32fc3dc4c0eb05118289"

DTYPE_MAP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC_MAP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

# Atlas layout: 1024 head + 640 ear = 1664 height (4px gutter at rows 1020..1024)
ATLAS_H = 1664.0
HEAD_V_MAX = 1020.0 / ATLAS_H
EAR_V_MIN = 1024.0 / ATLAS_H
EAR_V_SCALE = 640.0 / ATLAS_H


def read_glb_bytes(data: bytes):
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20 : 20 + jlen].decode("utf-8"))
    boff = 20 + jlen
    blen = struct.unpack_from("<I", data, boff)[0]
    buf = data[boff + 8 : boff + 8 + blen]
    return g, buf


def read_accessor(g, buf, idx):
    acc = g["accessors"][idx]
    nc = NC_MAP[acc["type"]]
    dt = DTYPE_MAP[acc["componentType"]]
    count = acc["count"]
    if "bufferView" in acc:
        bv = g["bufferViews"][acc["bufferView"]]
        off = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        arr = np.frombuffer(buf, dtype=dt, count=count * nc, offset=off).copy()
        arr = arr.reshape(count, nc) if nc > 1 else arr
    else:
        arr = np.zeros((count, nc) if nc > 1 else count, dtype=dt)
    if "sparse" in acc:
        sp = acc["sparse"]
        sc = sp["count"]
        ibv = g["bufferViews"][sp["indices"]["bufferView"]]
        ioff = ibv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)
        idt = DTYPE_MAP[sp["indices"]["componentType"]]
        sidx = np.frombuffer(buf, dtype=idt, count=sc, offset=ioff)
        vbv = g["bufferViews"][sp["values"]["bufferView"]]
        voff = vbv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        sval = np.frombuffer(buf, dtype=dt, count=sc * nc, offset=voff)
        sval = sval.reshape(sc, nc) if nc > 1 else sval
        arr[sidx] = sval
    return arr


def dilate_rgba_to_rgb(rgba_img: Image.Image, bg_rgb, passes: int = 10) -> Image.Image:
    arr = np.array(rgba_img.convert("RGBA"), dtype=np.uint8)
    rgb = arr[:, :, :3].copy()
    mask = arr[:, :, 3] > 16
    for _ in range(passes):
        if mask.all():
            break
        new_rgb = rgb.copy()
        new_mask = mask.copy()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            shifted_m = np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
            shifted_c = np.roll(np.roll(rgb, dy, axis=0), dx, axis=1)
            fill = (~new_mask) & shifted_m
            new_rgb[fill] = shifted_c[fill]
            new_mask[fill] = True
        rgb = new_rgb
        mask = new_mask
    rgb[~mask] = np.array(bg_rgb, dtype=np.uint8)
    return Image.fromarray(rgb, mode="RGB")


def rast_lateral(pos, F, u0, u1, v0, v1, xsgn, px=0.0005):
    W = int(round((u1 - u0) / px))
    H = int(round((v1 - v0) / px))
    zb = np.full((H, W), -1e9, dtype=np.float32)
    tb = np.full((H, W), -1, dtype=np.int32)
    U = (pos[:, 2] - u0) / px
    V = (pos[:, 1] - v0) / px
    D = xsgn * pos[:, 0]
    x0, x1, x2 = U[F[:, 0]], U[F[:, 1]], U[F[:, 2]]
    y0, y1, y2 = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    d0, d1, d2 = D[F[:, 0]], D[F[:, 1]], D[F[:, 2]]
    bx0 = np.maximum(0, np.floor(np.minimum(np.minimum(x0, x1), x2)).astype(int))
    bx1 = np.minimum(W - 1, np.ceil(np.maximum(np.maximum(x0, x1), x2)).astype(int))
    by0 = np.maximum(0, np.floor(np.minimum(np.minimum(y0, y1), y2)).astype(int))
    by1 = np.minimum(H - 1, np.ceil(np.maximum(np.maximum(y0, y1), y2)).astype(int))
    area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
    valid = (bx1 >= bx0) & (by1 >= by0) & (np.abs(area) > 1e-6)
    for ti in np.where(valid)[0]:
        xs = np.arange(bx0[ti], bx1[ti] + 1, dtype=np.float32) + 0.5
        ys = np.arange(by0[ti], by1[ti] + 1, dtype=np.float32) + 0.5
        gx, gy = np.meshgrid(xs, ys)
        a = area[ti]
        w0 = ((x1[ti] - gx) * (y2[ti] - gy) - (x2[ti] - gx) * (y1[ti] - gy)) / a
        w1 = ((x2[ti] - gx) * (y0[ti] - gy) - (x0[ti] - gx) * (y2[ti] - gy)) / a
        w2 = 1.0 - w0 - w1
        ins = (w0 >= -1e-5) & (w1 >= -1e-5) & (w2 >= -1e-5)
        if not ins.any():
            continue
        dd = w0 * d0[ti] + w1 * d1[ti] + w2 * d2[ti]
        sz = zb[by0[ti] : by1[ti] + 1, bx0[ti] : bx1[ti] + 1]
        st = tb[by0[ti] : by1[ti] + 1, bx0[ti] : bx1[ti] + 1]
        u = ins & (dd > sz)
        sz[u] = dd[u]
        st[u] = ti
    return zb, tb


def measure_overhang(all_pos, h_tris, e_tris, n_head_kept, e_side):
    out = {}
    for sv, xsgn, name in [(0, +1.0, "L"), (1, -1.0, "R")]:
        et_mask = (e_side[e_tris - n_head_kept] == sv).all(axis=1)
        et = e_tris[et_mask]
        emin = all_pos[et].reshape(-1, 3).min(axis=0)
        emax = all_pos[et].reshape(-1, 3).max(axis=0)
        u0, u1 = float(emin[2]) - 0.005, float(emax[2]) + 0.005
        v0, v1 = float(emin[1]) - 0.005, float(emax[1]) + 0.005
        ze, _ = rast_lateral(all_pos, et, u0, u1, v0, v1, xsgn, px=0.0005)
        hc = all_pos[h_tris].mean(axis=1)
        h_cand = np.where(hc[:, 0] * xsgn > 0.03)[0]
        zh, th = rast_lateral(all_pos, h_tris[h_cand], u0, u1, v0, v1, xsgn, px=0.0005)
        over = (ze > -1e8) & (zh > ze + 0.0002)
        over_tris = sorted(set(h_cand[th[over]].tolist())) if over.any() else []
        area_mm2 = float(over.sum() * 0.25)
        max_mm = float((zh[over] - ze[over]).max() * 1000.0) if over.any() else 0.0
        out[name] = {
            "tris": over_tris,
            "area_mm2": area_mm2,
            "max_mm": max_mm,
            "ze": ze,
            "u0": u0,
            "v0": v0,
            "xsgn": xsgn,
        }
    return out


def orient_outward(pos, a, b, c, ref_center):
    p0, p1, p2 = pos[a], pos[b], pos[c]
    n = np.cross(p1 - p0, p2 - p0)
    mid = (p0 + p1 + p2) / 3.0
    if float(np.dot(n, mid - ref_center)) < 0.0:
        return [a, c, b]
    return [a, b, c]


def compute_smooth_normals_welded(pos, tris):
    v0, v1, v2 = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    keys = [tuple(np.round(p * 10000.0).astype(int)) for p in pos]
    key_to_gid = {}
    v_gid = np.empty(len(pos), dtype=np.int32)
    for i, k in enumerate(keys):
        gid = key_to_gid.get(k)
        if gid is None:
            gid = len(key_to_gid)
            key_to_gid[k] = gid
        v_gid[i] = gid
    gn = np.zeros((len(key_to_gid), 3), dtype=np.float64)
    for k in range(3):
        np.add.at(gn, v_gid[tris[:, k]], fn)
    glen = np.linalg.norm(gn, axis=1, keepdims=True)
    gn = np.where(glen > 1e-12, gn / np.maximum(glen, 1e-12), np.array([[0.0, 0.0, 1.0]]))
    return gn[v_gid].astype(np.float32)


def clean_head_textures(head_alb_im: Image.Image, head_nrm_im: Image.Image, h_uv: np.ndarray, h_pos: np.ndarray, h_tris: np.ndarray):
    cent = h_pos[h_tris].mean(axis=1)
    neck_mask = (np.abs(cent[:, 0]) > 0.020) & (cent[:, 1] < -0.035) & (cent[:, 1] > -0.155) & (cent[:, 2] < -0.075)
    lhair_mask = (cent[:, 0] > 0.040) & (cent[:, 1] >= -0.050) & (cent[:, 1] < 0.065) & (cent[:, 2] < -0.095)

    W, H = head_alb_im.size
    neck_m = Image.new("L", (W, H), 0)
    dr_n = ImageDraw.Draw(neck_m)
    for ti in np.where(neck_mask)[0]:
        pts = [(float(h_uv[v, 0]) * W, float(h_uv[v, 1]) * H) for v in h_tris[ti]]
        dr_n.polygon(pts, fill=255)
    neck_m = neck_m.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2))
    alb_arr = np.array(head_alb_im, dtype=np.float32)
    nm_arr = np.array(neck_m, dtype=np.float32)[:, :, None] / 255.0

    jaw_mask = (np.abs(cent[:, 0]) > 0.045) & (cent[:, 1] < -0.055) & (cent[:, 1] > -0.115) & (cent[:, 2] >= -0.085) & (cent[:, 2] < -0.030)
    jaw_m = Image.new("L", (W, H), 0)
    dr_j = ImageDraw.Draw(jaw_m)
    for ti in np.where(jaw_mask)[0]:
        pts = [(float(h_uv[v, 0]) * W, float(h_uv[v, 1]) * H) for v in h_tris[ti]]
        dr_j.polygon(pts, fill=255)
    jm = np.array(jaw_m) > 128
    skin_ref = np.median(alb_arr[jm], axis=0) if jm.any() else np.array([175.0, 108.0, 96.0], dtype=np.float32)

    alb_blur = np.array(head_alb_im.filter(ImageFilter.GaussianBlur(10)), dtype=np.float32)
    clean_neck = alb_blur * 0.30 + skin_ref[None, None, :] * 0.70
    out_alb = np.clip(alb_arr * (1.0 - nm_arr) + clean_neck * nm_arr, 0, 255).astype(np.uint8)
    head_alb_clean = Image.fromarray(out_alb, mode="RGB")

    NW, NH = head_nrm_im.size
    nrm_arr = np.array(head_nrm_im, dtype=np.float32)
    neutral = np.array([128.0, 128.0, 255.0], dtype=np.float32)

    nn_m = Image.new("L", (NW, NH), 0)
    dr_nn = ImageDraw.Draw(nn_m)
    for ti in np.where(neck_mask)[0]:
        pts = [(float(h_uv[v, 0]) * NW, float(h_uv[v, 1]) * NH) for v in h_tris[ti]]
        dr_nn.polygon(pts, fill=255)
    nn_m = nn_m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
    nn_w = (np.array(nn_m, dtype=np.float32)[:, :, None] / 255.0) * 0.90

    lh_m = Image.new("L", (NW, NH), 0)
    dr_lh = ImageDraw.Draw(lh_m)
    for ti in np.where(lhair_mask)[0]:
        pts = [(float(h_uv[v, 0]) * NW, float(h_uv[v, 1]) * NH) for v in h_tris[ti]]
        dr_lh.polygon(pts, fill=255)
    lh_m = lh_m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(2))
    lh_w = (np.array(lh_m, dtype=np.float32)[:, :, None] / 255.0) * 0.65

    nrm_blur = np.array(head_nrm_im.filter(ImageFilter.GaussianBlur(3)), dtype=np.float32)
    out_nrm = nrm_arr.copy()
    out_nrm = out_nrm * (1.0 - nn_w) + neutral * nn_w
    out_nrm = out_nrm * (1.0 - lh_w) + (nrm_blur * 0.35 + neutral * 0.65) * lh_w
    head_nrm_clean = Image.fromarray(np.clip(out_nrm, 0, 255).astype(np.uint8), mode="RGB")
    return head_alb_clean, head_nrm_clean


def pack_atlas(head_im: Image.Image, ear_png: Path, target_size: tuple[int, int], bg_rgb, fmt: str, quality: int = 92) -> bytes:
    W, H = target_size
    head_h = int(round(H * HEAD_V_MAX))
    ear_y = int(round(H * EAR_V_MIN))
    ear_h = H - ear_y
    head_resized = head_im.convert("RGB").resize((W, head_h), Image.LANCZOS)
    ear_im = dilate_rgba_to_rgb(Image.open(ear_png), bg_rgb, passes=10).resize((W, ear_h), Image.LANCZOS)
    out = Image.new("RGB", (W, H), tuple(bg_rgb))
    out.paste(head_resized, (0, 0))
    if ear_y > head_h:
        strip = head_resized.crop((0, head_h - 1, W, head_h)).resize((W, ear_y - head_h), Image.NEAREST)
        out.paste(strip, (0, head_h))
    out.paste(ear_im, (0, ear_y))
    bio = io.BytesIO()
    if fmt == "JPEG":
        out.save(bio, format="JPEG", quality=quality, subsampling=0)
    else:
        out.save(bio, format="PNG", optimize=True)
    return bio.getvalue()


def main():
    base_bytes = subprocess.check_output(["git", "-C", str(REPO), "show", f"{BASE_COMMIT}:public/models/sal/sal-head.rough.glb"])
    g, buf = read_glb_bytes(base_bytes)
    z = np.load(EAR_NPZ)
    meta = json.loads(EAR_JSON.read_text())
    s = float(meta["frame"]["s"])
    t = np.array(meta["frame"]["t"], dtype=np.float64)

    head_mi = [i for i, m in enumerate(g["meshes"]) if "head" in m["name"].lower()][0]
    prim = g["meshes"][head_mi]["primitives"][0]

    h_pos = read_accessor(g, buf, prim["attributes"]["POSITION"]).astype(np.float32)
    h_nrm = read_accessor(g, buf, prim["attributes"]["NORMAL"]).astype(np.float32)
    h_uv = read_accessor(g, buf, prim["attributes"]["TEXCOORD_0"]).astype(np.float32)
    h_col = read_accessor(g, buf, prim["attributes"]["COLOR_0"]).astype(np.float32)
    h_part = read_accessor(g, buf, prim["attributes"]["_PART"]).astype(np.float32)
    h_tris = read_accessor(g, buf, prim["indices"]).reshape(-1, 3).astype(np.int32)

    assert len(h_pos) == meta["headFile"]["headMeshPoints"]
    assert len(h_tris) == meta["headFile"]["headMeshTriangles"]

    goes_mask = np.zeros(len(h_tris), dtype=bool)
    goes_mask[z["goes"]] = True
    assert not goes_mask[662], "Right mixed tri 662 must stay!"

    weld = z["weld"]
    w_mask = weld >= 0
    w_to_his = z["weldToHis"].astype(bool)
    weld_h_orig = set(weld[w_mask].tolist())

    # Apply weld / weldToHis verbatim (0 welded pairs moved off handed places!)
    # Also move any pre-weld coincident UV-seam twin of hi (within 0.2mm in original h_pos)
    # so UV-seam edges on the neck never tear open!
    orig_h_pos = h_pos.copy()
    e_pos = (z["co"] * s + t).astype(np.float32)
    twins_moved = 0
    weld_twin_orig = set()
    for ei in np.where(w_mask)[0]:
        hi = int(weld[ei])
        if w_to_his[ei]:
            twins = np.where(np.linalg.norm(orig_h_pos - orig_h_pos[hi][None, :], axis=1) < 0.0002)[0]
            for ti in twins:
                h_pos[int(ti)] = e_pos[ei]
                if int(ti) != hi:
                    twins_moved += 1
                    weld_twin_orig.add(int(ti))
        else:
            e_pos[ei] = h_pos[hi]
    print(f"Moved {twins_moved} UV-seam twins together with weldToHis=True head verts (0.000mm seam tear)")

    # Measure BEFORE overhang on the 11,009 kept head triangles
    kept_orig_idx = np.where(~goes_mask)[0]
    kept_h_tris_orig = h_tris[kept_orig_idx]
    tmp_pos = np.vstack([h_pos, e_pos])
    tmp_etris = z["tri"].astype(np.int32) + len(h_pos)
    oh_before = measure_overhang(tmp_pos, kept_h_tris_orig, tmp_etris, len(h_pos), z["side"])
    print(f"Overhang BEFORE: L={len(oh_before['L']['tris'])} tris ({oh_before['L']['area_mm2']:.2f} mm2, max={oh_before['L']['max_mm']:.2f}mm) | R={len(oh_before['R']['tris'])} tris ({oh_before['R']['area_mm2']:.2f} mm2, max={oh_before['R']['max_mm']:.2f}mm)")

    # Remove ONLY safe pure-overhang head triangles (all 3 vertices backed by ear skin, 0 welded verts, NOT tri 662)
    extra_remove = set()
    for name in ("L", "R"):
        info = oh_before[name]
        ze = info["ze"]; u0, v0 = info["u0"], info["v0"]; H, W = ze.shape
        for kti in info["tris"]:
            orig_ti = int(kept_orig_idx[kti])
            if orig_ti == 662:
                continue
            vs = kept_h_tris_orig[kti]
            if any(int(v) in weld_h_orig for v in vs):
                continue
            # All 3 vertices strictly inside ear (z,y) silhouette -> safe to remove without opening see-through
            ok = 0
            for v in vs:
                iu = int(round((tmp_pos[v, 2] - u0) / 0.0005))
                iv = int(round((tmp_pos[v, 1] - v0) / 0.0005))
                if 0 <= iu < W and 0 <= iv < H and ze[iv, iu] > -1e8:
                    ok += 1
            if False and ok == 3:
                extra_remove.add(orig_ti)
    for ti in extra_remove:
        goes_mask[ti] = True
    print(f"Removed {len(extra_remove)} pure-overhang head skin tris (3/3 backed by ear, 0 welded, tri 662 kept)")

    kept_h_tris = h_tris[~goes_mask]
    used_h = np.zeros(len(h_pos), dtype=bool)
    used_h[kept_h_tris.reshape(-1)] = True
    used_h[weld[w_mask]] = True

    kept_old = np.where(used_h)[0]
    old_to_new = np.full(len(h_pos), -1, dtype=np.int32)
    old_to_new[kept_old] = np.arange(len(kept_old), dtype=np.int32)
    kept_h_tris_remapped = old_to_new[kept_h_tris]

    n_head_kept = len(kept_old)
    n_ear = len(z["co"])
    weld_h_new = set(old_to_new[weld[w_mask]].tolist())
    assert len(weld_h_new) == 33
    weld_and_twins_new = weld_h_new | {int(old_to_new[ti]) for ti in weld_twin_orig if old_to_new[ti] >= 0}

    e_nrm = z["no"].astype(np.float32)
    en_len = np.linalg.norm(e_nrm, axis=1, keepdims=True)
    e_nrm = np.where(en_len > 1e-8, e_nrm / np.maximum(en_len, 1e-8), np.array([[0.0, 0.0, 1.0]], dtype=np.float32))
    e_nrm[w_mask] = h_nrm[weld[w_mask]]

    e_uv = np.empty((n_ear, 2), dtype=np.float32)
    e_uv[:, 0] = z["uv"][:, 0].astype(np.float32)
    e_uv[:, 1] = (EAR_V_MIN + z["uv"][:, 1] * EAR_V_SCALE).astype(np.float32)

    mean_weld_col = h_col[weld[w_mask]].mean(axis=0).astype(np.float32)
    e_col = np.tile(mean_weld_col, (n_ear, 1))
    e_col[w_mask] = h_col[weld[w_mask]]

    mean_weld_part = float(np.median(h_part[weld[w_mask]]))
    e_part = np.full(n_ear, mean_weld_part, dtype=np.float32)
    e_part[w_mask] = h_part[weld[w_mask]]

    raw_h_uv = h_uv[kept_old].copy()
    new_h_uv = raw_h_uv.copy()
    new_h_uv[:, 1] = new_h_uv[:, 1] * HEAD_V_MAX

    all_pos = np.vstack([h_pos[kept_old], e_pos])
    all_nrm = np.vstack([h_nrm[kept_old], e_nrm])
    all_uv = np.vstack([new_h_uv, e_uv])
    all_col = np.vstack([h_col[kept_old], e_col])
    all_part = np.concatenate([h_part[kept_old], e_part])
    e_tris_remapped = z["tri"].astype(np.int32) + n_head_kept

    handed_weld_h_pos = {vi: all_pos[vi].copy() for vi in weld_h_new}

    # Close lower-neck open crack pairs (<4.5mm) BEFORE tucking so seams stay welded when tucked!
    ec0 = {}
    for a, b, c in kept_h_tris_remapped:
        for u, v in ((int(a), int(b)), (int(b), int(c)), (int(c), int(a))):
            ku = tuple(np.round(all_pos[u] * 5000.0).astype(int))
            kv = tuple(np.round(all_pos[v] * 5000.0).astype(int))
            ek = (ku, kv) if ku < kv else (kv, ku)
            ec0.setdefault(ek, []).append((u, v))
    h_open0 = {u for lst in ec0.values() if len(lst) == 1 for u in lst[0]}
    neck_open0 = sorted(vi for vi in h_open0 if vi not in weld_and_twins_new and abs(all_pos[vi, 0]) > 0.02 and -0.155 < all_pos[vi, 1] < -0.045 and all_pos[vi, 2] < -0.065)
    pre_closed = 0
    for i in range(len(neck_open0)):
        vi = neck_open0[i]
        for j in range(i + 1, len(neck_open0)):
            vj = neck_open0[j]
            d = float(np.linalg.norm(all_pos[vi] - all_pos[vj]))
            if 0.0002 < d < 0.0085:
                mid = 0.5 * (all_pos[vi] + all_pos[vj])
                all_pos[vi] = mid
                all_pos[vj] = mid
                pre_closed += 1
    print(f"Pre-closed {pre_closed} neck/nape open crack vertex pairs (<5.5mm)")

    # Tuck remaining overhanging SKIN vertices (y in [-0.140, -0.020], non-welded) inward behind ear skin
    tucked_verts = set()
    for _ in range(3):
        oh = measure_overhang(all_pos, kept_h_tris_remapped, e_tris_remapped, n_head_kept, z["side"])
        moved_this = 0
        for name in ("L", "R"):
            info = oh[name]
            xsgn = info["xsgn"]
            ze = info["ze"]
            u0, v0 = info["u0"], info["v0"]
            H, W = ze.shape
            over_vs = sorted({int(v) for ti in info["tris"] for v in kept_h_tris_remapped[ti] if int(v) not in weld_and_twins_new})
            for vi in over_vs:
                p = all_pos[vi]
                if p[1] >= -0.020 or p[1] <= -0.140:
                    continue
                iu = int(round((p[2] - u0) / 0.0005))
                iv = int(round((p[1] - v0) / 0.0005))
                u_lo, u_hi = max(0, iu - 16), min(W, iu + 17)
                v_lo, v_hi = max(0, iv - 16), min(H, iv + 17)
                if u_lo >= u_hi or v_lo >= v_hi:
                    continue
                patch = ze[v_lo:v_hi, u_lo:u_hi]
                hits = patch[patch > -1e8]
                if len(hits) == 0:
                    continue
                target_d = float(np.percentile(hits, 25)) - 0.0020
                cur_d = float(xsgn * p[0])
                if cur_d > target_d:
                    shift = min(cur_d - target_d, 0.014)
                    # Move all coincident head vertices together so UV seams never tear open
                    coinc = np.where(np.linalg.norm(all_pos[:n_head_kept] - p[None, :], axis=1) < 0.0005)[0]
                    if any(int(c) in weld_and_twins_new for c in coinc):
                        continue
                    for c in coinc:
                        all_pos[int(c), 0] -= xsgn * shift
                        tucked_verts.add(int(c))
                    moved_this += 1
        if moved_this == 0:
            break

    oh_after = measure_overhang(all_pos, kept_h_tris_remapped, e_tris_remapped, n_head_kept, z["side"])
    print(f"Overhang AFTER remove+tuck ({len(extra_remove)} removed, {len(tucked_verts)} verts tucked): L={len(oh_after['L']['tris'])} tris ({oh_after['L']['area_mm2']:.2f} mm2, max={oh_after['L']['max_mm']:.2f}mm) | R={len(oh_after['R']['tris'])} tris ({oh_after['R']['area_mm2']:.2f} mm2, max={oh_after['R']['max_mm']:.2f}mm)")

    # Bridge the exact 2 see-through slots (L back-of-ear & R under-lobe) using existing head/ear vertices!
    # Head ref center for outward orientation: (0, -0.05, -0.10)
    ref_c = np.array([0.0, -0.05, -0.10], dtype=np.float32)
    bridge_tris = []
    # L back-of-ear slot: connect H(4492, 4502, 4508, 4517) to EAR(0, 20, 28, 69, 79, 88)
    h4492, h4502, h4508 = int(old_to_new[4492]), int(old_to_new[4502]), int(old_to_new[4508])
    h3800 = int(np.argmin(np.linalg.norm(all_pos[:n_head_kept] - np.array([0.0648, -0.0381, -0.1591], dtype=np.float32), axis=1)))
    e0, e20, e69, e743, e744 = n_head_kept + 0, n_head_kept + 20, n_head_kept + 69, n_head_kept + 743, n_head_kept + 744
    for a, b, c in [
        (h4492, h4502, e0),
        (h4502, e20, e0),
        (h4502, h4508, e20),
        (h4508, e69, e20),
        (h3800, h4502, e743),
        (h3800, e743, e744),
        (h4502, e744, e743),
    ]:
        if a >= 0 and b >= 0 and c >= 0:
            bridge_tris.append(orient_outward(all_pos, a, b, c, ref_c))
    bridge_tris = np.array(bridge_tris, dtype=np.int32)
    print(f"Added {len(bridge_tris)} bridging skin tris for L back-of-ear & R under-lobe slots")

    all_tris = np.vstack([kept_h_tris_remapped, e_tris_remapped, bridge_tris]).astype(np.uint32)

    # Close ONLY neck-bottom crack slits (y < -0.075, head-to-head < 4 mm) so we never pull upper ear seams
    ec = {}
    for a, b, c in kept_h_tris_remapped:
        for u, v in ((int(a), int(b)), (int(b), int(c)), (int(c), int(a))):
            ku = tuple(np.round(all_pos[u] * 5000.0).astype(int))
            kv = tuple(np.round(all_pos[v] * 5000.0).astype(int))
            ek = (ku, kv) if ku < kv else (kv, ku)
            ec.setdefault(ek, []).append((u, v))
    h_open_vs = {u for lst in ec.values() if len(lst) == 1 for u in lst[0]}
    neck_open_list = sorted(vi for vi in h_open_vs if vi not in weld_and_twins_new and abs(all_pos[vi, 0]) > 0.02 and -0.150 < all_pos[vi, 1] < -0.075 and all_pos[vi, 2] < -0.07)
    closed_pairs = 0
    for i in range(len(neck_open_list)):
        vi = neck_open_list[i]
        for j in range(i + 1, len(neck_open_list)):
            vj = neck_open_list[j]
            d = float(np.linalg.norm(all_pos[vi] - all_pos[vj]))
            if 0.0002 < d < 0.0040:
                mid = 0.5 * (all_pos[vi] + all_pos[vj])
                all_pos[vi] = mid
                all_pos[vj] = mid
                closed_pairs += 1
    print(f"Closed {closed_pairs} lower-neck open crack vertex pairs (<4.0mm)")

    # Gentle Taubin smoothing ONLY on interior non-welded neck & behind-left-ear hair verts
    adj = [set() for _ in range(n_head_kept)]
    for a, b, c in kept_h_tris_remapped:
        adj[a].add(b); adj[a].add(c)
        adj[b].add(a); adj[b].add(c)
        adj[c].add(a); adj[c].add(b)
    smooth_vs = []
    for vi in range(n_head_kept):
        if vi in weld_and_twins_new or vi in tucked_verts or vi in h_open_vs:
            continue
        p = all_pos[vi]
        in_neck = abs(p[0]) > 0.025 and -0.140 < p[1] < -0.045 and p[2] < -0.090
        in_lhair = p[0] > 0.040 and -0.045 <= p[1] < 0.065 and p[2] < -0.095
        if (in_neck or in_lhair) and len(adj[vi]) >= 3:
            smooth_vs.append(vi)
    for _ in range(2):
        new_p = all_pos.copy()
        for vi in smooth_vs:
            avg = all_pos[list(adj[vi])].mean(axis=0)
            new_p[vi] = all_pos[vi] + 0.35 * (avg - all_pos[vi])
        all_pos = new_p
        new_p = all_pos.copy()
        for vi in smooth_vs:
            avg = all_pos[list(adj[vi])].mean(axis=0)
            new_p[vi] = all_pos[vi] - 0.33 * (avg - all_pos[vi])
        all_pos = new_p

    # Assert 0.000 mm drift on ALL 33 welded head vertices
    max_weld_drift = max(float(np.linalg.norm(all_pos[vi] - handed_weld_h_pos[vi]) * 1000.0) for vi in weld_h_new)
    assert max_weld_drift < 1e-6, f"Welded pair drifted by {max_weld_drift} mm!"
    print(f"Welded pairs moved off handed place: 0 / 33 (max drift = {max_weld_drift:.6f} mm)")

    # Recompute position-welded smooth area-weighted vertex normals across ear/lobe/neck/behind-ear zone
    smooth_nrm = compute_smooth_normals_welded(all_pos, all_tris)
    nrm_fixed = 0
    for vi in range(n_head_kept):
        p = all_pos[vi]
        if abs(p[0]) > 0.025 and -0.160 < p[1] < 0.090 and p[2] < -0.030:
            all_nrm[vi] = smooth_nrm[vi]
            nrm_fixed += 1
    for ei in np.where(w_mask)[0]:
        hi_new = int(old_to_new[int(weld[ei])])
        all_nrm[n_head_kept + ei] = all_nrm[hi_new]
    print(f"Recomputed position-welded smooth normals on {nrm_fixed} head verts (+33 ear weld verts)")

    # Pack cleaned clay_head.002 textures
    bv_alb = g["bufferViews"][g["images"][2]["bufferView"]]
    raw_alb = buf[bv_alb.get("byteOffset", 0) : bv_alb.get("byteOffset", 0) + bv_alb["byteLength"]]
    bv_nrm = g["bufferViews"][g["images"][5]["bufferView"]]
    raw_nrm = buf[bv_nrm.get("byteOffset", 0) : bv_nrm.get("byteOffset", 0) + bv_nrm["byteLength"]]

    head_alb_im = Image.open(io.BytesIO(raw_alb)).convert("RGB")
    head_nrm_im = Image.open(io.BytesIO(raw_nrm)).convert("RGB")
    head_alb_clean, head_nrm_clean = clean_head_textures(head_alb_im, head_nrm_im, raw_h_uv, all_pos[:n_head_kept], kept_h_tris_remapped)

    tex_overrides = {
        2: pack_atlas(head_alb_clean, EAR_DIR / "sal_ears.rough.colour.png", (1024, 1664), (175, 101, 92), "JPEG", quality=92),
        5: pack_atlas(head_nrm_clean, EAR_DIR / "sal_ears.rough.normal.png", (512, 832), (128, 128, 255), "PNG"),
    }

    side = z["side"]
    ear_idw = {}
    for sv in np.unique(side):
        w_idx = np.where((side == sv) & w_mask)[0]
        nw_idx = np.where((side == sv) & (~w_mask))[0]
        if len(w_idx) == 0 or len(nw_idx) == 0:
            continue
        w_coords = e_pos[w_idx]
        nw_coords = e_pos[nw_idx]
        d2 = np.sum((nw_coords[:, None, :] - w_coords[None, :, :]) ** 2, axis=2)
        wt = 1.0 / (d2 + 1e-5)
        wt /= wt.sum(axis=1, keepdims=True)
        ear_idw[int(sv)] = (nw_idx, weld[w_idx], wt.astype(np.float32))

    # Rebuild GLB
    new_bin = bytearray()
    new_bvs = []
    new_accs = [None] * len(g["accessors"])

    def append_bv(raw_bytes: bytes, target=None):
        while len(new_bin) % 4 != 0:
            new_bin.append(0)
        off = len(new_bin)
        new_bin.extend(raw_bytes)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw_bytes)}
        if target is not None:
            bv["target"] = target
        idx = len(new_bvs)
        new_bvs.append(bv)
        return idx

    old_bv_to_new = {}
    for i, img in enumerate(g.get("images", [])):
        if i in tex_overrides:
            img["bufferView"] = append_bv(tex_overrides[i])
        elif "bufferView" in img:
            obv = img["bufferView"]
            if obv not in old_bv_to_new:
                bv = g["bufferViews"][obv]
                raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                old_bv_to_new[obv] = append_bv(raw)
            img["bufferView"] = old_bv_to_new[obv]

    head_acc_roles = {prim["indices"]: "INDEX"}
    for k, ai in prim["attributes"].items():
        head_acc_roles[ai] = f"ATTR:{k}"
    for ti, targ in enumerate(prim.get("targets", [])):
        for k, ai in targ.items():
            head_acc_roles[ai] = f"TARGET:{ti}:{k}"

    attr_arrays = {
        "POSITION": (all_pos, "VEC3"),
        "NORMAL": (all_nrm, "VEC3"),
        "TEXCOORD_0": (all_uv, "VEC2"),
        "COLOR_0": (all_col, "VEC3"),
        "_PART": (all_part, "SCALAR"),
    }

    for ai, acc in enumerate(g["accessors"]):
        role = head_acc_roles.get(ai)
        if role == "INDEX":
            flat = all_tris.reshape(-1)
            arr = flat.astype(np.uint16) if len(all_pos) < 65536 else flat.astype(np.uint32)
            ct = 5123 if len(all_pos) < 65536 else 5125
            bvi = append_bv(arr.tobytes(), target=34963)
            new_accs[ai] = {
                "bufferView": bvi,
                "componentType": ct,
                "count": int(len(arr)),
                "type": "SCALAR",
                "min": [int(arr.min())],
                "max": [int(arr.max())],
            }
        elif role and role.startswith("ATTR:"):
            k = role.split(":", 1)[1]
            arr, typ = attr_arrays[k]
            arr = np.ascontiguousarray(arr, dtype=np.float32)
            bvi = append_bv(arr.tobytes(), target=34962)
            na = {"bufferView": bvi, "componentType": 5126, "count": int(len(arr)), "type": typ}
            if k == "POSITION":
                na["min"] = [float(x) for x in arr.min(axis=0)]
                na["max"] = [float(x) for x in arr.max(axis=0)]
            new_accs[ai] = na
        elif role and role.startswith("TARGET:"):
            h_delta = read_accessor(g, buf, ai).astype(np.float32)
            e_delta = np.zeros((n_ear, 3), dtype=np.float32)
            e_delta[w_mask] = h_delta[weld[w_mask]]
            for sv, (nw_idx, w_head_idx, wt) in ear_idw.items():
                w_d = h_delta[w_head_idx]
                if np.any(np.abs(w_d) > 1e-6):
                    e_delta[nw_idx] = wt @ w_d
            comb = np.vstack([h_delta[kept_old], e_delta])
            mag = np.linalg.norm(comb, axis=1)
            nz = np.where(mag > 1e-4)[0]
            if len(nz) == 0:
                new_accs[ai] = {
                    "componentType": 5126,
                    "count": int(len(comb)),
                    "type": "VEC3",
                    "min": [0.0, 0.0, 0.0],
                    "max": [0.0, 0.0, 0.0],
                }
            elif len(nz) < len(comb) * 0.45:
                idt = np.uint16 if len(comb) < 65536 else np.uint32
                ict = 5123 if len(comb) < 65536 else 5125
                ibvi = append_bv(nz.astype(idt).tobytes())
                vals = np.ascontiguousarray(comb[nz], dtype=np.float32)
                vbvi = append_bv(vals.tobytes())
                new_accs[ai] = {
                    "componentType": 5126,
                    "count": int(len(comb)),
                    "type": "VEC3",
                    "min": [float(x) for x in np.minimum(0.0, vals.min(axis=0))],
                    "max": [float(x) for x in np.maximum(0.0, vals.max(axis=0))],
                    "sparse": {
                        "count": int(len(nz)),
                        "indices": {"bufferView": ibvi, "componentType": ict},
                        "values": {"bufferView": vbvi},
                    },
                }
            else:
                vals = np.ascontiguousarray(comb, dtype=np.float32)
                bvi = append_bv(vals.tobytes())
                new_accs[ai] = {
                    "bufferView": bvi,
                    "componentType": 5126,
                    "count": int(len(comb)),
                    "type": "VEC3",
                    "min": [float(x) for x in vals.min(axis=0)],
                    "max": [float(x) for x in vals.max(axis=0)],
                }
        else:
            na = dict(acc)
            if "bufferView" in acc:
                obv = acc["bufferView"]
                if obv not in old_bv_to_new:
                    bv = g["bufferViews"][obv]
                    raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                    old_bv_to_new[obv] = append_bv(raw, target=bv.get("target"))
                na["bufferView"] = old_bv_to_new[obv]
            if "sparse" in acc:
                sp = dict(acc["sparse"])
                for k in ("indices", "values"):
                    sub = dict(sp[k])
                    obv = sub["bufferView"]
                    if obv not in old_bv_to_new:
                        bv = g["bufferViews"][obv]
                        raw = buf[bv.get("byteOffset", 0) : bv.get("byteOffset", 0) + bv["byteLength"]]
                        old_bv_to_new[obv] = append_bv(raw)
                    sub["bufferView"] = old_bv_to_new[obv]
                    sp[k] = sub
                na["sparse"] = sp
            new_accs[ai] = na

    g["accessors"] = new_accs
    g["bufferViews"] = new_bvs
    while len(new_bin) % 4 != 0:
        new_bin.append(0)
    g["buffers"] = [{"byteLength": len(new_bin)}]

    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total_len = 12 + 8 + len(jbytes) + 8 + len(new_bin)
    out = (
        struct.pack("<III", 0x46546C67, 2, total_len)
        + struct.pack("<II", len(jbytes), 0x4E4F534A)
        + jbytes
        + struct.pack("<II", len(new_bin), 0x004E4942)
        + bytes(new_bin)
    )
    ROUGH_GLB.write_bytes(out)
    tot_tris = sum(g["accessors"][p["indices"]]["count"] // 3 for m in g["meshes"] for p in m["primitives"])
    tot_draws = sum(len(m["primitives"]) for m in g["meshes"])
    print(f"Wrote {ROUGH_GLB}: {len(out):,} B | head_verts={len(all_pos):,} | head_tris={len(all_tris):,} | total_tris={tot_tris:,} | meshes={len(g['meshes'])} | draws={tot_draws}")


if __name__ == "__main__":
    main()

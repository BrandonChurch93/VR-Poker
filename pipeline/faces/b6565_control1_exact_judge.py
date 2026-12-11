#!/usr/bin/env python3
"""B6565 (3) Exact-Judge Control One: all 52 morph weights + exact Three.js world matrices
(headWorld, eyeLWorld, eyeRWorld, camera basis), reader UNTOUCHED at 712d5127b."""
import struct, json, hashlib, math, subprocess
import numpy as np
from PIL import Image
from pathlib import Path

REPO = Path("/dev/shm/b6327_repo")
DRAW = Path("/dev/shm/b6565_exact_judge_draw")

def git_head():
    return subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=str(REPO), text=True).strip()

def load_glb_local(path: Path):
    raw = path.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    off = 12; gltf = None; bin_chunk = None
    while off < len(raw):
        clen, ctype = struct.unpack_from("<II", raw, off)
        data = raw[off+8:off+8+clen]
        if ctype == 0x4E4F534A: gltf = json.loads(data.decode("utf-8"))
        elif ctype == 0x004E4942: bin_chunk = data
        off += 8 + clen
    ct_map = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
    n_map = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
    def read_bv(bv_idx, byte_off, count, comp_type, nc):
        bv = gltf["bufferViews"][bv_idx]; base = bv.get("byteOffset", 0) + byte_off; dt = ct_map[comp_type]
        stride = bv.get("byteStride", 0)
        if stride and stride != nc * np.dtype(dt).itemsize:
            out = np.empty((count, nc), dtype=dt)
            for i in range(count): out[i] = np.frombuffer(bin_chunk, dtype=dt, count=nc, offset=base + i*stride)
            return out
        arr = np.frombuffer(bin_chunk, dtype=dt, count=count*nc, offset=base)
        return arr.reshape((count, nc)) if nc > 1 else arr.copy()
    def get_acc(idx):
        acc = gltf["accessors"][idx]; nc = n_map[acc["type"]]
        if "bufferView" in acc:
            arr = read_bv(acc["bufferView"], acc.get("byteOffset", 0), acc["count"], acc["componentType"], nc).copy()
        else:
            arr = np.zeros((acc["count"], nc) if nc > 1 else (acc["count"],), dtype=ct_map[acc["componentType"]])
        if "sparse" in acc:
            sp = acc["sparse"]; sc = sp["count"]
            inds = read_bv(sp["indices"]["bufferView"], sp["indices"].get("byteOffset", 0), sc, sp["indices"]["componentType"], 1)
            vals = read_bv(sp["values"]["bufferView"], sp["values"].get("byteOffset", 0), sc, acc["componentType"], nc)
            arr[inds] = vals
        return arr
    nodes = gltf.get("nodes", [])
    head_mesh = next(m for m in gltf["meshes"] if m["primitives"][0].get("targets"))
    prim = head_mesh["primitives"][0]
    pos = get_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    tris = get_acc(prim["indices"]).reshape(-1, 3)
    names = head_mesh.get("extras", {}).get("targetNames", [])
    targets = {names[i]: get_acc(t["POSITION"]).astype(np.float64) for i, t in enumerate(prim.get("targets", [])) if i < len(names)}
    def get_eye_local(name):
        n = next(n for n in nodes if n.get("name") == name)
        em = gltf["meshes"][n["mesh"]]["primitives"][0]
        ep = get_acc(em["attributes"]["POSITION"]).astype(np.float64)
        et = get_acc(em["indices"]).reshape(-1, 3)
        return ep, et
    eLv, eLt = get_eye_local("eyeball_L")
    eRv, eRt = get_eye_local("eyeball_R")
    return sha, pos, tris, targets, (eLv, eLt), (eRv, eRt)

def colmajor_to_M(el):
    return np.array(el, dtype=np.float64).reshape((4, 4)).T

def apply_M(verts, M):
    return (verts @ M[:3, :3].T) + M[:3, 3]

def camera_basis(info):
    if info.get("camWorld"):
        M = colmajor_to_M(info["camWorld"])
        pos = M[:3, 3]
        right = M[:3, 0] / np.linalg.norm(M[:3, 0])
        up = M[:3, 1] / np.linalg.norm(M[:3, 1])
        fwd = -M[:3, 2] / np.linalg.norm(M[:3, 2])
        return pos, right, up, fwd
    pos = np.array(info["camPos"], dtype=np.float64)
    tgt = np.array(info["camTarget"], dtype=np.float64)
    up0 = np.array(info["camUp"], dtype=np.float64)
    fwd = tgt - pos; fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, up0); right /= np.linalg.norm(right)
    up = np.cross(right, fwd)
    return pos, right, up, fwd

def raycast_exact_world(head_w, head_t, eye_w, eye_t, info, cx):
    cam, right, up, fwd = camera_basis(info)
    W, H, fov = info["W"], info["H"], info["fov"]
    f_y = (H / 2.0) / math.tan(math.radians(fov) / 2.0)

    # Project eye center to get search y range
    ec = eye_w.mean(axis=0)
    rel = ec - cam
    z_e = float(np.dot(rel, fwd))
    y_e = float(np.dot(rel, up))
    cy_f = H / 2.0 - (y_e / z_e) * f_y

    # Transform vertices into camera space for fast AABB culling around ray column cx
    def to_cam(v):
        d = v - cam
        return np.stack([d @ right, d @ up, d @ fwd], axis=1)

    hc = to_cam(head_w)
    ec_v = to_cam(eye_w)

    # Ray x-slope at column cx
    rx = (cx + 0.5 - W / 2.0) / f_y
    def prep_cam(vc, t, pad_x=0.008):
        v0, v1, v2 = vc[t[:,0]], vc[t[:,1]], vc[t[:,2]]
        # Project x/z bounds
        zmin = np.minimum(np.minimum(v0[:,2], v1[:,2]), v2[:,2])
        okz = zmin > 0.05
        v0, v1, v2 = v0[okz], v1[okz], v2[okz]
        x_at = rx * ((v0[:,2] + v1[:,2] + v2[:,2]) / 3.0)
        xmin = np.minimum(np.minimum(v0[:,0], v1[:,0]), v2[:,0])
        xmax = np.maximum(np.maximum(v0[:,0], v1[:,0]), v2[:,0])
        m = (xmax >= x_at - pad_x) & (xmin <= x_at + pad_x)
        return v0[m], v1[m]-v0[m], v2[m]-v0[m]

    hv0, he1, he2 = prep_cam(hc, head_t, 0.012)
    ev0, ee1, ee2 = prep_cam(ec_v, eye_t, 0.030)

    def min_hit(v0, e1, e2, d):
        if len(v0) == 0: return None
        h = np.cross(d, e2)
        a = np.einsum("ij,ij->i", e1, h)
        ok = np.abs(a) > 1e-12
        f = np.where(ok, 1.0 / np.where(ok, a, 1.0), 0.0)
        s = -v0 # origin is 0 in camera space
        u = f * np.einsum("ij,ij->i", s, h)
        q = np.cross(s, e1)
        v = f * np.einsum("j,ij->i", d, q)
        t = f * np.einsum("ij,ij->i", e2, q)
        hit = ok & (u >= 0.0) & (v >= 0.0) & (u + v <= 1.0) & (t > 0.01)
        return float(t[hit].min()) if np.any(hit) else None

    open_ys = []
    for y in range(max(0, int(cy_f)-45), min(H, int(cy_f)+46)):
        ry = (H / 2.0 - (y + 0.5)) / f_y
        d = np.array([rx, ry, 1.0], dtype=np.float64); d /= np.linalg.norm(d)
        te = min_hit(ev0, ee1, ee2, d)
        if te is None: continue
        th = min_hit(hv0, he1, he2, d)
        if th is None or th > te - 1e-4:
            open_ys.append(y)
    if not open_ys: return 0, -1, -1
    open_ys = np.array(open_ys)
    splits = np.where(np.diff(open_ys) > 1)[0] + 1
    run = max(np.split(open_ys, splits), key=len)
    return len(run), int(run[0]), int(run[-1])

def read_eye_712d(arr, x0, x1, y0, y1):
    roi = arr[y0:y1, x0:x1]
    lum_roi = 0.299*roi[:,:,0] + 0.587*roi[:,:,1] + 0.114*roi[:,:,2]
    flat = np.argsort(lum_roi.ravel())[:25]
    ys, xs = np.unravel_index(flat, lum_roi.shape)
    cx = int(round(np.median(xs))) + x0
    cy = int(round(np.median(ys))) + y0
    skin_patch = arr[min(arr.shape[0]-20, cy+25):min(arr.shape[0]-4, cy+42), max(0, cx-15):min(arr.shape[1], cx+16)]
    skin_r = np.median(skin_patch[:,:,0]); skin_g = np.median(skin_patch[:,:,1]); skin_b = np.median(skin_patch[:,:,2])
    skin_lum = 0.299*skin_r + 0.587*skin_g + 0.114*skin_b
    skin_rb = skin_r - skin_b
    def is_white_px(r, g, b):
        l = 0.299*r + 0.587*g + 0.114*b
        return ((r - b) < 0.50 * skin_rb) and (l >= 0.42 * skin_lum)
    def is_skin_px(r, g, b):
        l = 0.299*r + 0.587*g + 0.114*b
        return (l >= 0.50 * skin_lum) and ((r - b) >= 0.55 * skin_rb)
    def walk(step):
        peak_iris_lum = 0.0; in_iris = False; last_open = cy
        for k in range(45):
            yy = cy + k * step
            if yy < 0 or yy >= arr.shape[0]: break
            r, g, b = arr[yy, cx]
            l = 0.299*r + 0.587*g + 0.114*b
            rb = r - b; rg = r / max(g, 1.0)
            if is_white_px(r, g, b):
                last_open = yy; continue
            if is_skin_px(r, g, b): break
            if ((rb >= 0.58 * skin_rb) and (l >= 0.22 * skin_lum)) or ((rg >= 2.60) and (l >= 30.0) and (rb >= 0.42 * skin_rb)):
                if any(is_skin_px(*arr[yy+a*step, cx]) for a in (1, 2) if 0 <= yy+a*step < arr.shape[0]): break
            if l >= 20.0:
                in_iris = True
                if l > peak_iris_lum: peak_iris_lum = l
            if in_iris and (peak_iris_lum >= 25.0) and (peak_iris_lum - l >= 5.0) and (0 <= yy + step < arr.shape[0]):
                rn, gn, bn = arr[yy + step, cx]
                ln = 0.299*rn + 0.587*gn + 0.114*bn
                if (not is_white_px(rn, gn, bn)) and (not is_skin_px(rn, gn, bn)) and (ln >= l + 4.0):
                    has_skin = False; has_white = False
                    for a in (2, 3):
                        if 0 <= yy + a*step < arr.shape[0]:
                            ra, ga, ba = arr[yy + a*step, cx]
                            if is_white_px(ra, ga, ba): has_white = True; break
                            if is_skin_px(ra, ga, ba): has_skin = True; break
                    if has_skin and not has_white: break
            last_open = yy
        return last_open
    yt = walk(-1); yb = walk(+1)
    return cx, cy, yt, yb, yb - yt + 1

def main():
    meta = json.load(open(DRAW / "meta.json"))
    print("# B6565 (3) Exact-Judge Control One (Reader Untouched at `712d5127b`)\n")
    print(f"tree_commit: `{git_head()}`\n")
    stats = {}
    for man, poses in (("vince", ("rest", "c621")), ("donnie", ("rest", "f133")), ("sal", ("rest", "f103", "d210"))):
        stats[man] = [0, 0]
        for tier in ("film", "rough"):
            glb = REPO / f"public/assets/men/{man}-head.{tier}.glb"
            sha, pos, tris, targets, (eLv, eLt), (eRv, eRt) = load_glb_local(glb)
            print(f"## {man} {tier} (`{glb.name}` sha256: `{sha}`)\n")
            print("| Still | PNG sha256 (12) | Size | View | Non-zero weights (of 52) | Eye | x | Ray (y) | Reader (y) | Diff | Pass |")
            print("|---|---|---|---|---|---|---:|---|---|---:|---|")
            for st in poses:
                fn = f"{man}_{tier}_{st}.png"
                p = DRAW / fn
                psha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
                info = meta[tier][fn]
                W, H = info["W"], info["H"]
                arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
                r_img = read_eye_712d(arr, int(W*0.20), int(W*0.42), int(H*0.38), int(H*0.62))
                l_img = read_eye_712d(arr, int(W*0.58), int(W*0.80), int(H*0.38), int(H*0.62))
                v = pos.copy()
                nz = []
                for k, val in info["weights"].items():
                    if abs(val) > 1e-6:
                        nz.append(f"{k}={val:.3g}")
                        if k in targets: v += val * targets[k]
                w_str = ", ".join(nz) if nz else "all 0"
                hM = colmajor_to_M(info["headWorld"])
                eLM = colmajor_to_M(info["eyeLWorld"])
                eRM = colmajor_to_M(info["eyeRWorld"])
                hw = apply_M(v, hM)
                elw = apply_M(eLv, eLM)
                erw = apply_M(eRv, eRM)
                rayR, rRt, rRb = raycast_exact_world(hw, tris, erw, eRt, info, r_img[0])
                rayL, rLt, rLb = raycast_exact_world(hw, tris, elw, eLt, info, l_img[0])
                for side, img_res, ray_n, ryt, ryb in (("R (VL)", r_img, rayR, rRt, rRb), ("L (VR)", l_img, rayL, rLt, rLb)):
                    diff = img_res[4] - ray_n
                    ok = abs(diff) <= 1
                    stats[man][1] += 1
                    if ok: stats[man][0] += 1
                    print(f"| {fn} | `{psha}` | {W}x{H} | FOV=13.3d exact camWorld | {w_str} | {side} | {img_res[0]} | {ray_n} ({ryt}..{ryb}) | {img_res[4]} ({img_res[2]}..{img_res[3]}) | {diff:+d} | {'PASS' if ok else 'FAIL'} |")
            print()
    print("## Summary (exact judge, reader untouched at `712d5127b`)\n")
    for man, (p, t) in stats.items():
        print(f"- {man}: `{p}/{t}` PASS, **`{t-p}/{t}` FAIL**")

if __name__ == "__main__":
    main()

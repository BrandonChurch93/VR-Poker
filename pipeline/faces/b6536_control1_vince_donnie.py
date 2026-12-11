#!/usr/bin/env python3
"""B6536 (4)(d) Control One on Vince & Donnie copy-size stills first.
Stops and reports immediately if any cell fails |img - ray| > 1 whole px."""
import struct, json, hashlib, math, subprocess, sys
import numpy as np
from PIL import Image
from pathlib import Path

REPO = Path("/dev/shm/b6327_repo")
DRAW = Path("/dev/shm/b6527_copy_size_draw")

def git_head():
    return subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=str(REPO), text=True).strip()

def node_matrix(n):
    M = np.eye(4, dtype=np.float64)
    if "matrix" in n:
        return np.array(n["matrix"], dtype=np.float64).reshape((4,4)).T
    t = n.get("translation", [0,0,0])
    s = n.get("scale", [1,1,1])
    x,y,z,w = n.get("rotation", [0,0,0,1])
    R = np.array([
        [1-2*(y*y+z*z), 2*(x*y-z*w),   2*(x*z+y*w)],
        [2*(x*y+z*w),   1-2*(x*x+z*z), 2*(y*z-x*w)],
        [2*(x*z-y*w),   2*(y*z+x*w),   1-2*(x*x+y*y)],
    ], dtype=np.float64)
    M[:3,:3] = R * np.array(s)[None, :]
    M[:3,3] = t
    return M

def load_glb_exact(path: Path):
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
    parent = {}
    for i, n in enumerate(nodes):
        for c in n.get("children", []): parent[c] = i
    def world_M(idx):
        M = node_matrix(nodes[idx])
        while idx in parent:
            idx = parent[idx]
            M = node_matrix(nodes[idx]) @ M
        return M
    head_idx = next(i for i, n in enumerate(nodes) if "mesh" in n and gltf["meshes"][n["mesh"]]["primitives"][0].get("targets"))
    head_M = world_M(head_idx)
    head_mesh = gltf["meshes"][nodes[head_idx]["mesh"]]
    prim = head_mesh["primitives"][0]
    pos = get_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    tris = get_acc(prim["indices"]).reshape(-1, 3)
    names = head_mesh.get("extras", {}).get("targetNames", [])
    targets = {names[i]: get_acc(t["POSITION"]).astype(np.float64) for i, t in enumerate(prim.get("targets", [])) if i < len(names)}
    def get_eye(name):
        idx = next(i for i, n in enumerate(nodes) if n.get("name") == name)
        M = world_M(idx)
        em = gltf["meshes"][nodes[idx]["mesh"]]["primitives"][0]
        ep = get_acc(em["attributes"]["POSITION"]).astype(np.float64)
        et = get_acc(em["indices"]).reshape(-1, 3)
        ep_w = (ep @ M[:3,:3].T) + M[:3,3]
        return M[:3,3].copy(), ep_w, et
    eL_o, eL_v, eL_t = get_eye("eyeball_L")
    eR_o, eR_v, eR_t = get_eye("eyeball_R")
    return sha, head_M, pos, tris, targets, (eL_o, eL_v, eL_t), (eR_o, eR_v, eR_t)

def raycast_mesh_exact(head_v, head_t, eye_v, eye_t, mid, cx, dist, fov_deg, W, H):
    cam = mid + np.array([0.0, 0.0, dist])
    f_y = (H / 2.0) / math.tan(math.radians(fov_deg) / 2.0)
    ec = eye_v.mean(axis=0)
    rel = ec - cam
    cy_f = H / 2.0 - (rel[1] / (-rel[2])) * f_y
    def prep(v, t, pad=0.015):
        v0, v1, v2 = v[t[:,0]], v[t[:,1]], v[t[:,2]]
        xmin = np.minimum(np.minimum(v0[:,0], v1[:,0]), v2[:,0])
        xmax = np.maximum(np.maximum(v0[:,0], v1[:,0]), v2[:,0])
        ymin = np.minimum(np.minimum(v0[:,1], v1[:,1]), v2[:,1])
        ymax = np.maximum(np.maximum(v0[:,1], v1[:,1]), v2[:,1])
        m = (xmax >= ec[0] - pad) & (xmin <= ec[0] + pad) & (ymax >= ec[1] - 0.03) & (ymin <= ec[1] + 0.03)
        return v0[m], v1[m]-v0[m], v2[m]-v0[m]
    hv0, he1, he2 = prep(head_v, head_t, 0.015)
    ev0, ee1, ee2 = prep(eye_v, eye_t, 0.05)
    def min_hit(v0, e1, e2, d):
        if len(v0) == 0: return None
        h = np.cross(d, e2)
        a = np.einsum("ij,ij->i", e1, h)
        ok = np.abs(a) > 1e-12
        f = np.where(ok, 1.0 / np.where(ok, a, 1.0), 0.0)
        s = cam - v0
        u = f * np.einsum("ij,ij->i", s, h)
        q = np.cross(s, e1)
        v = f * np.einsum("j,ij->i", d, q)
        t = f * np.einsum("ij,ij->i", e2, q)
        hit = ok & (u >= 0.0) & (v >= 0.0) & (u + v <= 1.0) & (t > 0.01)
        return float(t[hit].min()) if np.any(hit) else None
    open_ys = []
    for y in range(int(cy_f)-40, int(cy_f)+41):
        dx = (cx + 0.5 - W / 2.0) / f_y
        dy = (H / 2.0 - (y + 0.5)) / f_y
        d = np.array([dx, dy, -1.0]); d /= np.linalg.norm(d)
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
    print("# B6536 (4)(d) Control One on Vince & Donnie Copy-Size Stills\n")
    print(f"tree_commit: `{git_head()}`\n")
    fails = 0
    total = 0
    for man, poses in (("vince", ("rest", "c621")), ("donnie", ("rest", "f133"))):
        for tier in ("film", "rough"):
            glb = REPO / f"public/assets/men/{man}-head.{tier}.glb"
            sha, hM, pos, tris, targets, (eLo, eLv, eLt), (eRo, eRv, eRt) = load_glb_exact(glb)
            mid = 0.5 * (eLo + eRo)
            iod_m = float(np.linalg.norm(eLo - eRo))
            print(f"## {man} {tier} (`{glb.name}` sha256: `{sha}`)\n")
            print("| Still | PNG sha256 (12) | Size | IOD | View | Weights | Eye | x | Ray (y) | Reader (y) | Diff | Pass (<=1 px) |")
            print("|---|---|---|---:|---|---|---|---:|---|---|---:|---|")
            for st in poses:
                fn = f"{man}_{tier}_{st}.png"
                p = DRAW / fn
                psha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
                info = meta[tier][fn]
                W, H = info["W"], info["H"]
                arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
                r_img = read_eye_712d(arr, int(W*0.22), int(W*0.40), int(H*0.40), int(H*0.60))
                l_img = read_eye_712d(arr, int(W*0.60), int(W*0.78), int(H*0.40), int(H*0.60))
                iod_px = l_img[0] - r_img[0]
                f_y = (H / 2.0) / math.tan(math.radians(13.3) / 2.0)
                dist = iod_m * f_y / max(iod_px, 1.0)
                v = pos.copy()
                for k, val in info["weights"].items():
                    if k in targets: v += val * targets[k]
                v_w = (v @ hM[:3,:3].T) + hM[:3,3]
                rayR, rRt, rRb = raycast_mesh_exact(v_w, tris, eRv, eRt, mid, r_img[0], dist, 13.3, W, H)
                rayL, rLt, rLb = raycast_mesh_exact(v_w, tris, eLv, eLt, mid, l_img[0], dist, 13.3, W, H)
                for side, img_res, ray_n, ryt, ryb in (("R (VL)", r_img, rayR, rRt, rRb), ("L (VR)", l_img, rayL, rLt, rLb)):
                    diff = img_res[4] - ray_n
                    ok = abs(diff) <= 1
                    total += 1
                    if not ok: fails += 1
                    w_str = ", ".join(f"{k}={v:.3g}" for k, v in info["weights"].items() if v != 0) or "all 0"
                    print(f"| {fn} | `{psha}` | {W}x{H} | {iod_px} | FOV=13.3d 0.00d rel head | {w_str} | {side} | {img_res[0]} | {ray_n} ({ryt}..{ryb}) | {img_res[4]} ({img_res[2]}..{img_res[3]}) | {diff:+d} | {'PASS' if ok else 'FAIL'} |")
            print()
    print(f"\n**Control One summary (Vince & Donnie):** `{total - fails}/{total}` PASS, **`{fails}/{total}` FAIL**.")
    if fails > 0:
        print("\n**STOP triggered per B6536 (4)(d):** Control One failed on Vince & Donnie copy-size stills; 3-man comparison against copies NOT run.")
        sys.exit(2)

if __name__ == "__main__":
    main()

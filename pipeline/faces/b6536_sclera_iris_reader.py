#!/usr/bin/env python3
"""B6536 (4)(a)-(b): Second eye-opening reader (WHITE + IRIS alone) and Control One."""
import hashlib, json, math, struct, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

REPO = Path("/dev/shm/b6327_repo")
STILLS = Path("/dev/shm/b6523_sal_2x_draw")


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def load_glb(path: Path):
    raw = path.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    off = 12
    gltf = None
    bin_chunk = None
    while off < len(raw):
        clen, ctype = struct.unpack_from("<II", raw, off)
        data = raw[off + 8 : off + 8 + clen]
        if ctype == 0x4E4F534A:
            gltf = json.loads(data.decode("utf-8"))
        elif ctype == 0x004E4942:
            bin_chunk = data
        off += 8 + clen
    ct_map = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
    n_map = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def read_bv(bv_idx, byte_off, count, comp_type, nc):
        bv = gltf["bufferViews"][bv_idx]
        base = bv.get("byteOffset", 0) + byte_off
        dt = ct_map[comp_type]
        stride = bv.get("byteStride", 0)
        if stride and stride != nc * np.dtype(dt).itemsize:
            out = np.empty((count, nc), dtype=dt)
            for i in range(count):
                out[i] = np.frombuffer(bin_chunk, dtype=dt, count=nc, offset=base + i * stride)
            return out
        arr = np.frombuffer(bin_chunk, dtype=dt, count=count * nc, offset=base)
        return arr.reshape((count, nc)) if nc > 1 else arr.copy()

    def get_acc(idx):
        acc = gltf["accessors"][idx]
        nc = n_map[acc["type"]]
        if "bufferView" in acc:
            arr = read_bv(acc["bufferView"], acc.get("byteOffset", 0), acc["count"], acc["componentType"], nc).copy()
        else:
            arr = np.zeros((acc["count"], nc) if nc > 1 else (acc["count"],), dtype=ct_map[acc["componentType"]])
        if "sparse" in acc:
            sp = acc["sparse"]
            sc = sp["count"]
            inds = read_bv(sp["indices"]["bufferView"], sp["indices"].get("byteOffset", 0), sc, sp["indices"]["componentType"], 1)
            vals = read_bv(sp["values"]["bufferView"], sp["values"].get("byteOffset", 0), sc, acc["componentType"], nc)
            arr[inds] = vals
        return arr

    head_mesh = next(m for m in gltf["meshes"] if m["primitives"][0].get("targets"))
    prim = head_mesh["primitives"][0]
    pos = get_acc(prim["attributes"]["POSITION"]).astype(np.float64)
    tris = get_acc(prim["indices"]).reshape(-1, 3)
    names = head_mesh.get("extras", {}).get("targetNames", [])
    targets = {names[i]: get_acc(t["POSITION"]).astype(np.float64) for i, t in enumerate(prim.get("targets", [])) if i < len(names)}
    nodes = {n.get("name", ""): n for n in gltf.get("nodes", [])}
    eL = np.array(nodes["eyeball_L"]["translation"], dtype=np.float64)
    eR = np.array(nodes["eyeball_R"]["translation"], dtype=np.float64)
    return sha, pos, tris, targets, eL, eR


def raycast_perspective_at_col(verts, tris, e_center, mid, cx, dist=0.5854, fov_deg=13.3, W=640, H=480):
    cam = mid + np.array([0.0, 0.0, dist])
    f_y = (H / 2.0) / math.tan(math.radians(fov_deg) / 2.0)
    rel = e_center - cam
    cy_f = H / 2.0 - (rel[1] / (-rel[2])) * f_y
    v0 = verts[tris[:, 0]]
    v1 = verts[tris[:, 1]]
    v2 = verts[tris[:, 2]]
    xmin = np.minimum(np.minimum(v0[:, 0], v1[:, 0]), v2[:, 0])
    xmax = np.maximum(np.maximum(v0[:, 0], v1[:, 0]), v2[:, 0])
    ymin = np.minimum(np.minimum(v0[:, 1], v1[:, 1]), v2[:, 1])
    ymax = np.maximum(np.maximum(v0[:, 1], v1[:, 1]), v2[:, 1])
    mask = (xmax >= e_center[0] - 0.008) & (xmin <= e_center[0] + 0.008) & (ymax >= e_center[1] - 0.025) & (ymin <= e_center[1] + 0.025)
    t0 = v0[mask]
    t1 = v1[mask]
    t2 = v2[mask]
    e1 = t1 - t0
    e2 = t2 - t0
    r_eye = 0.0125
    open_ys = []
    for y in range(int(cy_f) - 40, int(cy_f) + 41):
        dx = (cx + 0.5 - W / 2.0) / f_y
        dy = (H / 2.0 - (y + 0.5)) / f_y
        d = np.array([dx, dy, -1.0])
        d /= np.linalg.norm(d)
        oc = cam - e_center
        b = np.dot(oc, d)
        c = np.dot(oc, oc) - r_eye * r_eye
        disc = b * b - c
        if disc < 0:
            continue
        t_eye = -b - math.sqrt(disc)
        h = np.cross(d, e2)
        a = np.einsum("ij,ij->i", e1, h)
        ok = np.abs(a) > 1e-12
        f = np.where(ok, 1.0 / np.where(ok, a, 1.0), 0.0)
        s = cam - t0
        u = f * np.einsum("ij,ij->i", s, h)
        q = np.cross(s, e1)
        v = f * np.einsum("j,ij->i", d, q)
        t_tri = f * np.einsum("ij,ij->i", e2, q)
        hit = ok & (u >= 0.0) & (v >= 0.0) & (u + v <= 1.0) & (t_tri > 0.01) & (t_tri < t_eye - 0.0005)
        if not np.any(hit):
            open_ys.append(y)
    if not open_ys:
        return 0, 0, 0
    open_ys = np.array(open_ys)
    splits = np.where(np.diff(open_ys) > 1)[0] + 1
    best = max(np.split(open_ys, splits), key=len)
    return len(best), int(best[0]), int(best[-1])


def read_eye_v2(arr, x0, x1, y0=195, y1=290):
    roi = arr[y0:y1, x0:x1]
    lum_roi = 0.299 * roi[:, :, 0] + 0.587 * roi[:, :, 1] + 0.114 * roi[:, :, 2]
    flat = np.argsort(lum_roi.ravel())[:50]
    ys, xs = np.unravel_index(flat, lum_roi.shape)
    cx = int(round(np.median(xs))) + x0
    cy = int(round(np.median(ys))) + y0
    skin_patch = arr[cy + 30 : cy + 46, cx - 15 : cx + 16]
    skin_r = np.median(skin_patch[:, :, 0])
    skin_g = np.median(skin_patch[:, :, 1])
    skin_b = np.median(skin_patch[:, :, 2])
    skin_lum = 0.299 * skin_r + 0.587 * skin_g + 0.114 * skin_b
    skin_rb = skin_r - skin_b

    def is_white_px(r, g, b):
        l = 0.299 * r + 0.587 * g + 0.114 * b
        return ((r - b) < 0.50 * skin_rb) and (l >= 0.42 * skin_lum)

    def is_skin_px(r, g, b):
        l = 0.299 * r + 0.587 * g + 0.114 * b
        return (l >= 0.50 * skin_lum) and ((r - b) >= 0.55 * skin_rb)

    def walk(step):
        peak_iris_lum = 0.0
        in_iris = False
        last_open = cy
        for k in range(45):
            yy = cy + k * step
            if yy < 0 or yy >= arr.shape[0]:
                break
            r, g, b = arr[yy, cx]
            l = 0.299 * r + 0.587 * g + 0.114 * b
            rb = r - b
            rg = r / max(g, 1.0)
            if is_white_px(r, g, b):
                last_open = yy
                continue
            if is_skin_px(r, g, b):
                break
            if ((rb >= 0.58 * skin_rb) and (l >= 0.22 * skin_lum)) or ((rg >= 2.60) and (l >= 30.0) and (rb >= 0.42 * skin_rb)):
                if any(is_skin_px(*arr[yy + a * step, cx]) for a in (1, 2) if 0 <= yy + a * step < arr.shape[0]):
                    break
            if l >= 20.0:
                in_iris = True
                if l > peak_iris_lum:
                    peak_iris_lum = l
            if in_iris and (peak_iris_lum >= 25.0) and (peak_iris_lum - l >= 5.0) and (0 <= yy + step < arr.shape[0]):
                rn, gn, bn = arr[yy + step, cx]
                ln = 0.299 * rn + 0.587 * gn + 0.114 * bn
                if (not is_white_px(rn, gn, bn)) and (not is_skin_px(rn, gn, bn)) and (ln >= l + 4.0):
                    has_skin = False
                    has_white = False
                    for a in (2, 3):
                        if 0 <= yy + a * step < arr.shape[0]:
                            ra, ga, ba = arr[yy + a * step, cx]
                            if is_white_px(ra, ga, ba):
                                has_white = True
                                break
                            if is_skin_px(ra, ga, ba):
                                has_skin = True
                                break
                    if has_skin and not has_white:
                        break
            last_open = yy
        return last_open

    yt = walk(-1)
    yb = walk(+1)
    return cx, cy, yt, yb, yb - yt + 1


def main():
    commit = subprocess.check_output(["git", "-C", str(REPO), "rev-parse", "--short", "HEAD"], text=True).strip()
    print(f"tree_commit={commit} (0743e0b4 GLBs) view_pitch_rel_head=0.00deg")
    hold = {
        "mouthSmileLeft": 0.78, "mouthSmileRight": 0.78,
        "cheekSquintLeft": 0.60, "cheekSquintRight": 0.60,
        "browOuterUpLeft": 0.52, "browOuterUpRight": 0.11, "browInnerUp": 0.12,
        "noseSneerLeft": 0.14, "noseSneerRight": 0.14, "sal_laughUpperLip": 0.65,
    }
    pose_map = {
        "rest": {"eyeBlinkLeft": 0.0123, "eyeBlinkRight": 0.0123},
        "f103": {**hold, "jawOpen": 0.0634},
        "d210": {**hold, "jawOpen": 0.0907},
    }
    pass_cnt = 0
    total_cnt = 0
    for tier in ["film", "rough"]:
        glb = REPO / f"public/assets/men/sal-head.{tier}.glb"
        sha, pos, tris, targets, eL, eR = load_glb(glb)
        mid = 0.5 * (eL + eR)
        print(f"\nfile=public/assets/men/sal-head.{tier}.glb sha256={sha}")
        for st in ["rest", "f103", "d210"]:
            png = STILLS / f"{tier}_{st}.png"
            print(f"  still={png.name} sha256={sha256_file(png)}")
            arr = np.array(Image.open(png).convert("RGB"), dtype=np.float32)
            r_img = read_eye_v2(arr, 140, 220)
            l_img = read_eye_v2(arr, 420, 500)
            iod_px = l_img[0] - r_img[0]
            v = pos.copy()
            for k, val in pose_map[st].items():
                if k in targets:
                    v += val * targets[k]
            rayL = raycast_perspective_at_col(v, tris, eL, mid, l_img[0])
            rayR = raycast_perspective_at_col(v, tris, eR, mid, r_img[0])
            dL = l_img[4] - rayL[0]
            dR = r_img[4] - rayR[0]
            okL = abs(dL) <= 1
            okR = abs(dR) <= 1
            pass_cnt += int(okL) + int(okR)
            total_cnt += 2
            print(
                f"    {st:4s} IOD={iod_px:3d}px | "
                f"R(vLeft x={r_img[0]}): ray={rayR[0]:2d}px ({rayR[0]*94/iod_px:5.2f}@94) img={r_img[4]:2d}px ({r_img[4]*94/iod_px:5.2f}@94) diff={dR:+2d}px {'OK' if okR else 'FAIL'} | "
                f"L(vRight x={l_img[0]}): ray={rayL[0]:2d}px ({rayL[0]*94/iod_px:5.2f}@94) img={l_img[4]:2d}px ({l_img[4]*94/iod_px:5.2f}@94) diff={dL:+2d}px {'OK' if okL else 'FAIL'}"
            )
    print(f"\nCONTROL_ONE_RESULT={pass_cnt}/{total_cnt} within <= 1 whole px")
    sys.exit(0 if pass_cnt == total_cnt else 1)


if __name__ == "__main__":
    main()

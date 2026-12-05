"""The shut eye's seam, read from the file as a level camera in front of the face sees it. Changes nothing.

  python3 pipeline/heads/donnie/seam_map.py <head.glb> [--pose eyeBlinkLeft=1,eyeBlinkRight=1] [--step 0.1]
        [--out seam.json] [--draw seam.png]

Lines are sent from the front (level, straight back) `step` mm apart over a box round each eye, on the head's own
mesh with the pose played; the eyeballs are left out. For each line: the first surface it meets, which way that
surface faces, and whether it belongs to the upper lid (its three points come DOWN in the pose by more than
0.3 mm), the lower lid (they come UP by more than 0.3 mm) or neither.

  facesAwayFirst   lines whose first surface faces away from the camera: the inside of a lid, or a triangle folded
                   over, drawn in front of the skin. Count, square mm, and where (the brown fleck on the rough tier
                   at 5a317aaf was 63 such lines at 0.15 mm).
  seam             column by column (every `step` mm) the height where the upper lid ends and the lower lid begins.
                   ragged: that line against its own running mean over 3 mm (rms, most, and the columns more than
                   one pixel of the 6 px/mm close picture, 0.17 mm, off it).
  lowerProud       at the seam, how far the lower lid's skin stands in front of the upper lid's: the nearest point
                   of the lower lid within 1 mm under the seam against the upper lid's skin 0.3 mm over it. Plus: the
                   lower lid in front. Median and most over the columns.
  offTheBall       how far the first surface stands in front of the ball along the line, 2 mm over and 2 mm under the
                   seam (median over the columns): the upper lid's and the lower lid's.

x is his left, y minus is the front, z up from the eye line (mm), as everywhere in this folder.
"""
import sys, os, json
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import against_generated as ag  # noqa: E402

R_EYE_FALLBACK = 23.5


def sparse(j, b, i):
    a = j["accessors"][i]
    if "bufferView" in a and "sparse" not in a:
        return ag.acc(j, b, i).astype(float)
    out = np.zeros((a["count"], 3))
    if "sparse" in a:
        sp = a["sparse"]; n = sp["count"]
        iv = j["bufferViews"][sp["indices"]["bufferView"]]
        dt = {5125: "<u4", 5123: "<u2", 5121: "u1"}[sp["indices"]["componentType"]]
        idx = np.frombuffer(b, dt, n, iv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
        vv = j["bufferViews"][sp["values"]["bufferView"]]
        out[idx] = np.frombuffer(b, "<f4", n * 3, vv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(n, 3)
    return out


def load(path, pose):
    """the head's skin (node `head`) at rest and in the pose, in the folder's frame, and its triangles"""
    j, b = ag.glb(path)
    step = np.array(j["nodes"][j["scenes"][0]["nodes"][0]].get("translation", [0, 0, 0]), float)
    rest = ag.meshes(path)
    node = [n for n in j["nodes"] if n.get("name") == "head"][0]
    m = j["meshes"][node["mesh"]]
    names = (m.get("extras") or {}).get("targetNames", [])
    P0, T = rest["head"]
    P = ag.to_frame(P0 - step)
    Q = P.copy()
    pr = m["primitives"][0]
    for n, t in zip(names, pr.get("targets", [])):
        if n in pose and pose[n]:
            Q += pose[n] * (ag.to_frame(P0 - step + sparse(j, b, t["POSITION"])) - P)
    eyes = {}
    for n in j["nodes"]:
        if n.get("name") in ("eyeball_L", "eyeball_R"):
            c = ag.to_frame((np.array(n.get("translation", [0, 0, 0]), float))[None, :])[0]
            eyes[n["name"]] = c
    return P, Q, T, eyes


def first_hits(Q, T, x0, x1, z0, z1, step):
    """for a grid of level lines from the front: y of the first surface, its triangle, -1 where none"""
    xs = np.arange(x0, x1 + 1e-9, step); zs = np.arange(z0, z1 + 1e-9, step)
    Y = np.full((len(zs), len(xs)), np.inf); F = np.full((len(zs), len(xs)), -1, int)
    A = Q[T]
    lo = A.min(1); hi = A.max(1)
    sel = np.where((hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 2] >= z0) & (lo[:, 2] <= z1) & (lo[:, 1] < 12.0))[0]
    for t in sel:
        a, b, c = A[t]
        i0 = max(int(np.ceil((lo[t, 0] - x0) / step)), 0); i1 = min(int(np.floor((hi[t, 0] - x0) / step)), len(xs) - 1)
        k0 = max(int(np.ceil((lo[t, 2] - z0) / step)), 0); k1 = min(int(np.floor((hi[t, 2] - z0) / step)), len(zs) - 1)
        if i1 < i0 or k1 < k0:
            continue
        d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])
        if abs(d) < 1e-12:
            continue
        X, Z = np.meshgrid(xs[i0:i1 + 1], zs[k0:k1 + 1])
        u = ((X - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (Z - a[2])) / d
        v = ((b[0] - a[0]) * (Z - a[2]) - (X - a[0]) * (b[2] - a[2])) / d
        ins = (u >= 0) & (v >= 0) & (u + v <= 1)
        if not ins.any():
            continue
        y = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1])
        sub_y = Y[k0:k1 + 1, i0:i1 + 1]; sub_f = F[k0:k1 + 1, i0:i1 + 1]
        better = ins & (y < sub_y)
        sub_y[better] = y[better]; sub_f[better] = t
    return xs, zs, Y, F


def read_eye(P, Q, T, c, r_eye, step):
    x0, x1, z0, z1 = c[0] - 26.0, c[0] + 26.0, c[2] - 14.0, c[2] + 12.0
    xs, zs, Y, F = first_hits(Q, T, x0, x1, z0, z1, step)
    n = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
    ny = n[:, 1] / np.maximum(np.linalg.norm(n, axis=1), 1e-12)
    dz = (Q[T] - P[T])[:, :, 2]
    kind = np.where(dz.max(1) < -0.3, 1, np.where(dz.min(1) > 0.3, -1, 0))        # 1 upper lid, -1 lower lid
    hit = F >= 0
    away = hit & (ny[np.where(hit, F, 0)] > 0.02)
    K = np.where(hit, kind[np.where(hit, F, 0)], 0)
    # in front of the ball along the line
    rr2 = r_eye ** 2 - (xs[None, :] - c[0]) ** 2 - (zs[:, None] - c[2]) ** 2
    ball_y = np.where(rr2 > 0, c[1] - np.sqrt(np.maximum(rr2, 0)), np.nan)
    seam = np.full(len(xs), np.nan); proud = np.full(len(xs), np.nan); off_up = np.full(len(xs), np.nan); off_lo = np.full(len(xs), np.nan)
    for i in range(len(xs)):
        k_up = np.where(K[:, i] == 1)[0]; k_lo = np.where(K[:, i] == -1)[0]
        if not len(k_up) or not len(k_lo):
            continue
        k = k_lo.max()                                            # the lower lid's top line
        if k + 1 >= len(zs) or not (K[k + 1:, i] == 1).any():
            continue
        seam[i] = zs[k] + step / 2
        ka = k + int(round(0.3 / step))
        kb0 = max(k - int(round(1.0 / step)), 0)
        if ka < len(zs) and K[ka, i] == 1:
            lo_y = Y[kb0:k + 1, i][K[kb0:k + 1, i] == -1]
            proud[i] = Y[ka, i] - lo_y.min()
        k2u = k + int(round(2.0 / step)); k2l = k - int(round(2.0 / step))
        if k2u < len(zs) and hit[k2u, i] and not np.isnan(ball_y[k2u, i]):
            off_up[i] = ball_y[k2u, i] - Y[k2u, i]
        if k2l >= 0 and hit[k2l, i] and not np.isnan(ball_y[k2l, i]):
            off_lo[i] = ball_y[k2l, i] - Y[k2l, i]
    ok = ~np.isnan(seam)
    out = dict(linesApartMm=step)
    aw = np.argwhere(away)
    out["facesAwayFirst"] = dict(lines=int(away.sum()), squareMm=round(float(away.sum()) * step * step, 2))
    if len(aw):
        tris = {}
        for k, i in aw:
            tris.setdefault(int(F[k, i]), []).append((xs[i], zs[k]))
        out["facesAwayFirst"]["byTriangle"] = [dict(triangle=t, lines=len(v), xMm=[round(float(min(p[0] for p in v)), 1), round(float(max(p[0] for p in v)), 1)],
                                                    zMm=[round(float(min(p[1] for p in v)), 1), round(float(max(p[1] for p in v)), 1)])
                                               for t, v in sorted(tris.items(), key=lambda kv: -len(kv[1]))[:8]]
    if ok.sum() > 10:
        xi = xs[ok]; s = seam[ok]
        w = max(int(round(3.0 / step)) | 1, 3)
        pad = np.pad(s, w // 2, mode="edge")
        mean = np.convolve(pad, np.ones(w) / w, mode="valid")
        dev = s - mean
        out["seam"] = dict(columns=int(ok.sum()), fromXMm=round(float(xi.min()), 1), toXMm=round(float(xi.max()), 1),
                           heightMm=dict(lowest=round(float(s.min()), 2), median=round(float(np.median(s)), 2), highest=round(float(s.max()), 2)),
                           ragged=dict(rmsMm=round(float(np.sqrt((dev ** 2).mean())), 3), mostMm=round(float(np.abs(dev).max()), 2),
                                       rmsPxAt6PxPerMm=round(float(np.sqrt((dev ** 2).mean())) * 6, 2), mostPxAt6PxPerMm=round(float(np.abs(dev).max()) * 6, 1),
                                       columnsMoreThanOnePixelOff=int((np.abs(dev) > 1 / 6.0).sum()),
                                       shareOfColumnsMoreThanOnePixelOff=round(float((np.abs(dev) > 1 / 6.0).mean()), 3)))
        pv = proud[~np.isnan(proud)]
        if len(pv):
            out["lowerProud"] = dict(columns=int(len(pv)), medianMm=round(float(np.median(pv)), 2), mostMm=round(float(pv.max()), 2), leastMm=round(float(pv.min()), 2),
                                     columnsLowerInFrontByOver02Mm=int((pv > 0.2).sum()))
        out["offTheBall"] = dict(upperLid2MmOverSeamMedianMm=round(float(np.nanmedian(off_up)), 2) if (~np.isnan(off_up)).any() else None,
                                 lowerLid2MmUnderSeamMedianMm=round(float(np.nanmedian(off_lo)), 2) if (~np.isnan(off_lo)).any() else None)
    return out, (xs, zs, Y, K, away, seam)


def main():
    a = sys.argv[1:]
    path = a[0]
    opt = {a[i][2:]: a[i + 1] for i in range(1, len(a) - 1, 2)}
    pose = {}
    for s in opt.get("pose", "eyeBlinkLeft=1,eyeBlinkRight=1").split(","):
        n, _, v = s.partition("=")
        if n:
            pose[n] = float(v) if v else 1.0
    step = float(opt.get("step", 0.1))
    P, Q, T, eyes = load(path, pose)
    try:
        r_eye = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "donnie.json")))["eye"]["radiusMm"]
    except Exception:
        r_eye = R_EYE_FALLBACK
    res = dict(file=path, pose=pose, eyeRadiusMm=r_eye)
    drawn = []
    for nm in ("eyeball_R", "eyeball_L"):                     # his right eye is the picture's left
        got, raw = read_eye(P, Q, T, eyes[nm], r_eye, step)
        res["his right eye (picture's left)" if nm == "eyeball_R" else "his left eye (picture's right)"] = got
        drawn.append(raw)
    if "draw" in opt:
        from PIL import Image
        ims = []
        for xs, zs, Y, K, away, seam in drawn:
            g = np.clip((Y - np.nanmin(np.where(np.isfinite(Y), Y, np.nan))) / 14.0, 0, 1)
            g = np.where(np.isfinite(Y), 235 - 150 * g, 20)
            rgb = np.stack([g, g, g], -1)
            rgb[K == 1] *= np.array([1.0, 0.93, 0.85]); rgb[K == -1] *= np.array([0.85, 0.93, 1.0])
            rgb[away] = (230, 30, 30)
            ims.append(Image.fromarray(rgb[::-1].astype(np.uint8)).resize((rgb.shape[1] * 2, rgb.shape[0] * 2), Image.NEAREST))
        im = Image.new("RGB", (ims[0].width + ims[1].width + 8, ims[0].height), "white")
        im.paste(ims[0], (0, 0)); im.paste(ims[1], (ims[0].width + 8, 0)); im.save(opt["draw"])
    s = json.dumps(res, indent=1)
    if "out" in opt:
        open(opt["out"], "w").write(s + "\n")
    print("SEAM_MAP", json.dumps(res))


if __name__ == "__main__":
    main()

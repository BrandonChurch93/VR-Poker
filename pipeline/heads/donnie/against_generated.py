"""B491: a generated shape of Donnie's head (image-to-3D from the front picture alone) measured against the sheets and
against the built head. Nothing here changes the head. One projector and one rule for both heads.

  python3 against_generated.py --generated a.glb [b.glb ...] --input model_input.png --front <rest_front pair> \
        --side <rest_side pair> --head public/assets/men/donnie-head.film.glb --out table.json [--pictures dir]

Placing (marked points): the model saw F3's rest tile on white. That picture is found again in the pair's left half
(the tile at 2 px a mm, the point between the pupils at column 300, row 250) by a search over size and place, which
gives every pixel of the model's picture a place in mm in the head's frame; the generated shape's front outline is
laid on the outline of the model's picture (same box), which gives its size and its place across and up. In depth it
is set so that its surface at the point between the pupils lies where the built head's does.
(a) outline against the sheet: the sheet tile's outline points (head only: above `--lowest` mm; from the side the
mouth's region is left out) and, for each, the distance to the nearest outline point of the head as the proof camera
sees it; the share within 2 % of the head's height (crown to chin on the built head).
(b) the built head against the generated surface: for the built head's points in each named region the distance to
the nearest of the points laid on the generated surface (its corners and the middle of each triangle).
"""
import json, struct, sys, os, hashlib, subprocess
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree

HALF = (600, 680); CAM = 6000.0


def glb(path):
    b = open(path, "rb").read()
    n = struct.unpack_from("<I", b, 12)[0]
    j = json.loads(b[20:20 + n]); bin_ = b[28 + n:]
    return j, bin_


def acc(j, bin_, i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]
    dt = {5126: "<f4", 5125: "<u4", 5123: "<u2", 5121: "u1"}[a["componentType"]]
    k = {"SCALAR": 1, "VEC3": 3, "VEC2": 2, "VEC4": 4}[a["type"]]
    off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    step = v.get("byteStride")
    if step and step != np.dtype(dt).itemsize * k:
        raw = np.frombuffer(bin_, np.uint8, a["count"] * step, off).reshape(a["count"], step)[:, :np.dtype(dt).itemsize * k].copy()
        return np.frombuffer(raw.tobytes(), dt).reshape(a["count"], k)
    return np.frombuffer(bin_, dt, a["count"] * k, off).reshape(a["count"], k)


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def meshes(path):
    """every mesh of a file at rest, in the file's own space with its nodes' steps, turns and sizes: name -> (points, triangles)"""
    j, bin_ = glb(path)
    out = {}

    def walk(i, M):
        nd = j["nodes"][i]
        L = np.eye(4)
        if "matrix" in nd:
            L = np.array(nd["matrix"], float).reshape(4, 4).T
        else:
            L[:3, :3] = quat(nd.get("rotation", [0, 0, 0, 1])) @ np.diag(nd.get("scale", [1, 1, 1])); L[:3, 3] = nd.get("translation", [0, 0, 0])
        M = M @ L
        if "mesh" in nd:
            for k, pr in enumerate(j["meshes"][nd["mesh"]]["primitives"]):
                P = acc(j, bin_, pr["attributes"]["POSITION"]).astype(float)
                P = P @ M[:3, :3].T + M[:3, 3]
                T = acc(j, bin_, pr["indices"]).reshape(-1, 3).astype(int)
                out[nd.get("name", "mesh%d" % i) + ("" if k == 0 else ".%d" % k)] = (P, T)
        for c in nd.get("children", []):
            walk(c, M)
    for r in j["scenes"][j.get("scene", 0)]["nodes"]:
        walk(r, np.eye(4))
    return out


def to_frame(P):
    """glTF metres (x, up, forward) -> the head's frame in mm (x his left, y minus = front, z up)"""
    return np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1) * 1000.0


def project(P, view):
    """the proof camera: 6 m off, 2 px a mm at the eyes' plane, then the pair's half (600 x 680)"""
    if view == "front":
        f = CAM / (CAM + P[:, 1])
        return np.stack([300 + 2 * P[:, 0] * f, 250 - 2 * (-45 + (P[:, 2] + 45) * f)], 1)
    f = CAM / (CAM - P[:, 0])                                   # from his left: the picture's right is his back
    k = 680 / 1040.0
    return np.stack([(230 + 2 * (115 + (P[:, 1] - 115) * f)) * k - 1, (440 - 2 * (-40 + (P[:, 2] + 40) * f)) * k], 1)


CAL = {}


def fill(parts, view, size=HALF):
    im = Image.new("L", size, 0); d = ImageDraw.Draw(im)
    for P, T in parts:
        q = project(P, view)
        if view in CAL:
            k, dx, dy = CAL[view]; q = q * k + np.array([dx, dy])
        for t in q[T]:
            d.polygon([tuple(t[0]), tuple(t[1]), tuple(t[2])], fill=255)
    return np.array(im) > 0


def outline(mask):
    return mask & ~ndimage.binary_erosion(mask)


def sheet_mask(half):
    a = np.asarray(half.convert("RGB")).astype(int)
    edge = np.concatenate([a[:8].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
    bg = np.median(edge, 0)
    m = np.abs(a - bg).sum(2) > 45
    m = ndimage.binary_fill_holes(ndimage.binary_opening(m, iterations=1))
    lab, n = ndimage.label(m)
    if n > 1:
        m = lab == (1 + np.argmax(ndimage.sum(m, lab, range(1, n + 1))))
    return m


def main():
    a = sys.argv[1:]
    def opt(k, d=None):
        return a[a.index(k) + 1] if k in a else d
    gens = []
    i = a.index("--generated") + 1
    while i < len(a) and not a[i].startswith("--"):
        gens.append(a[i]); i += 1
    lowest = float(opt("--lowest", -140))
    pics = opt("--pictures")
    front = Image.open(opt("--front")).convert("RGB"); side = Image.open(opt("--side")).convert("RGB")
    tiles = dict(front=front.crop((0, 0) + HALF), side=side.crop((0, 0) + HALF))
    smask = {v: sheet_mask(t) for v, t in tiles.items()}
    # the built head
    jh, _ = glb(opt("--head"))
    step = np.array(jh["nodes"][jh["scenes"][jh.get("scene", 0)]["nodes"][0]].get("translation", [0, 0, 0]), float)   # the file's own step on the mount: taken off, the eyes are the frame's origin
    hm = {n: (to_frame(P - step), T) for n, (P, T) in meshes(opt("--head")).items()}
    skin = hm["head"][0]; hair = np.vstack([hm["hair"][0], hm["fringe"][0]])
    allp = np.vstack([p for p, _ in hm.values()])
    front_y = skin[(np.abs(skin[:, 0]) < 15) & (skin[:, 2] < -110) & (skin[:, 2] > -150)][:, 1].min()
    chin = skin[(np.abs(skin[:, 0]) < 15) & (skin[:, 1] < front_y + 25)][:, 2].min()     # the lowest point of the chin's front (within 25 mm of its foremost point)
    height = allp[:, 2].max() - chin
    tol_mm = 0.02 * height
    # the model's picture in mm
    import cv2
    inp = np.asarray(Image.open(opt("--input")).convert("RGB"))
    g_in = cv2.cvtColor(inp, cv2.COLOR_RGB2GRAY)
    tmpl0 = cv2.cvtColor(np.asarray(tiles["front"])[150:420, 150:450], cv2.COLOR_RGB2GRAY)
    best = (-1, None)
    for s in np.arange(0.5, 2.2, 0.005):
        t = cv2.resize(tmpl0, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LINEAR)
        if t.shape[0] >= g_in.shape[0] or t.shape[1] >= g_in.shape[1]:
            break
        r = cv2.matchTemplate(g_in, t, cv2.TM_CCOEFF_NORMED)
        _, mx, _, loc = cv2.minMaxLoc(r)
        if mx > best[0]:
            best = (mx, (s, loc))
    s_in, (u0, v0) = best[1]
    eye_in = (u0 + (300 - 150) * s_in, v0 + (250 - 150) * s_in)       # the point between the pupils in the model's picture
    px_mm_in = 2 * s_in
    imask = np.abs(inp.astype(int) - 255).sum(2) > 40
    imask = ndimage.binary_fill_holes(imask)
    ys, xs = np.where(imask); ibox = (xs.min(), xs.max() + 1, ys.min(), ys.max() + 1)
    res = dict(placing=dict(modelsPictureFoundInF3sTile=dict(match=round(float(best[0]), 3), pxPerMm=round(px_mm_in, 3), pointBetweenThePupilsPx=[round(float(e), 1) for e in eye_in])),
               headHeightMm=round(float(height), 1), within2PercentMeansMm=round(float(tol_mm), 2), lowestMm=lowest, generated={})
    # where on the built head the surface between the pupils is
    def depth_at(P, T, x, z, r=4.0):
        m = (np.abs(P[:, 0] - x) < r) & (np.abs(P[:, 2] - z) < r)
        return float(P[m, 1].min()) if m.any() else None
    y_built = depth_at(skin, None, 0.0, 0.0)
    placed = {}
    for gp in gens:
        (G, T), = list(meshes(gp).values())[:1]
        ext = G.max(0) - G.min(0)
        # which way it faces: its picture from each of four sides against the model's picture
        cand = []
        for name, right, fwd in (("+z", (1, 0, 0), (0, 0, 1)), ("-z", (-1, 0, 0), (0, 0, -1)), ("+x", (0, 0, -1), (1, 0, 0)), ("-x", (0, 0, 1), (-1, 0, 0))):
            R = np.array(right, float); F = np.array(fwd, float)
            xr = G @ R; up = G[:, 1]; dp = G @ F
            k = (ibox[3] - ibox[2]) / (up.max() - up.min())                    # same height as the model's picture's figure
            u = (xr - (xr.max() + xr.min()) / 2) * k + (ibox[0] + ibox[1]) / 2
            v = ibox[2] + (up.max() - up) * k
            im = Image.new("L", (inp.shape[1], inp.shape[0]), 0); d = ImageDraw.Draw(im)
            q = np.stack([u, v], 1)
            for t in q[T[::3]]:
                d.polygon([tuple(t[0]), tuple(t[1]), tuple(t[2])], fill=255)
            m = ndimage.binary_closing(np.array(im) > 0, iterations=2)
            iou = (m & imask).sum() / float((m | imask).sum())
            cand.append((iou, name, k, u, v, dp))
        # front or back give the same outline: the front is the side whose middle (the nose) stands out furthest at the eyes' height
        cand.sort(key=lambda c: -c[0])
        top = [c for c in cand if c[0] > cand[0][0] - 0.02]
        def nose(c):
            iou, name, k, u, v, dp = c
            m = (np.abs(u - eye_in[0]) < 12 * px_mm_in) & (np.abs(v - (eye_in[1] + 35 * px_mm_in)) < 12 * px_mm_in)
            return dp[m].max() - np.median(dp)
        iou, name, k, u, v, dp = max(top, key=nose)
        mm = k / px_mm_in                                                     # mm for one unit of the generated file
        X = (u - eye_in[0]) / px_mm_in                                        # the pair draws his left at the picture's right (column = 300 + 2x), as the model's picture does
        Z = -(v - eye_in[1]) / px_mm_in
        Y = -dp * mm
        P = np.stack([X, Y, Z], 1)
        yg = depth_at(P, None, 0.0, 0.0)
        P[:, 1] += y_built - yg
        placed[gp] = (P, T, iou)
        res["generated"][os.path.basename(gp)] = dict(sha256=hashlib.sha256(open(gp, "rb").read()).hexdigest(), facing=name, outlineOnTheModelsPictureIoU=round(float(iou), 4), mmForOneUnitOfTheFile=round(float(mm), 2))
    better = max(placed, key=lambda g: placed[g][2])
    res["theBetterTry"] = dict(file=os.path.basename(better), rule="the one whose front outline covers the model's own picture more (IoU)")
    GP, GT, _ = placed[better]
    heads = dict(generated=[(GP, GT)], built=list(hm.values()))
    table = {}
    # the projector is set on the pair's own right half (the proof render of the built head): the built head's outline
    # as projected here is laid on the render's by one size and one step each way, and both heads then go through it
    rmask = {"front": sheet_mask(front.crop((HALF[0] + 12, 0, 2 * HALF[0] + 12, HALF[1]))), "side": sheet_mask(side.crop((HALF[0] + 12, 0, 2 * HALF[0] + 12, HALF[1])))}
    res["projector"] = {}
    for view in ("front", "side"):
        q = np.vstack([project(p, view) for p, _ in heads["built"]])
        ys, xs = np.where(rmask[view])
        # the render's box against the projected box: left, right and top (the lower edge is the cut neck, left out)
        kx = (xs.max() - xs.min()) / (q[:, 0].max() - q[:, 0].min())
        dx = xs.min() - q[:, 0].min() * kx; dy = ys.min() - q[:, 1].min() * kx
        if view == "front":                                   # the hair's top is cut by the front picture's edge: the eyes' row is kept instead
            dy = 250 * (1 - kx)
        CAL[view] = (float(kx), float(dx), float(dy))
        m = fill(heads["built"], view)
        res["projector"][view] = dict(size=round(float(kx), 4), stepPx=[round(float(dx), 1), round(float(dy), 1)], builtOutlineOnItsOwnRenderIoU=round(float((m & rmask[view]).sum() / float((m | rmask[view]).sum())), 4))
    for view in ("front", "side"):
        so = outline(smask[view])
        ys, xs = np.where(so)
        if view == "front":
            x_mm = (xs - 300) / 2.0; z_mm = (250 - ys) / 2.0
            keep = (z_mm > lowest) & (xs > 2) & (xs < HALF[0] - 3) & (ys > 2)
            def region(x, z):
                side_ = "the picture's left" if x < 0 else "the picture's right"
                if z > 85: return "crown"
                if z > 15: return "hair beside the forehead, " + side_
                if z > -55: return "ear and hair beside it, " + side_
                return "below the ear to the jaw (hair's ends), " + side_
        else:
            k = 680 / 1040.0
            y_mm = ((xs + 1) / k - 230) / 2.0; z_mm = (440 - ys / k) / 2.0
            x_mm = y_mm
            keep = (z_mm > lowest) & (xs > 2) & (xs < HALF[0] - 3) & (ys > 2) & ~((y_mm < -40) & (z_mm < -62) & (z_mm > -112))
            def region(y, z):
                if y < 20:
                    if z > 95: return "crown, front half"
                    if z > 28: return "fringe and forehead"
                    if z > -62: return "brow, nose"
                    return "chin and under it"
                if z > 95: return "crown, back half"
                if z > -40: return "back of the head"
                return "nape and the hair's ends"
        ys, xs, x_mm, z_mm = ys[keep], xs[keep], x_mm[keep], z_mm[keep]
        px_mm = 2.0 if view == "front" else 2.0 * 680 / 1040.0
        row = {}
        for hn, parts in heads.items():
            m = fill(parts, view)
            if hn == "built":
                m = ndimage.binary_closing(m, iterations=1)
            dist = ndimage.distance_transform_edt(~outline(m)) / px_mm
            dd = dist[ys, xs]
            sign = np.where(m[ys, xs], 1.0, -1.0)                              # + the head reaches beyond the sheet's outline there
            regs = {}
            for r in sorted(set(region(x, z) for x, z in zip(x_mm, z_mm))):
                sel = np.array([region(x, z) == r for x, z in zip(x_mm, z_mm)])
                regs[r] = dict(points=int(sel.sum()), meanMm=round(float(dd[sel].mean()), 1), worstMm=round(float(dd[sel].max()), 1), meanSignedMm=round(float((dd * sign)[sel].mean()), 1),
                               shareWithin2Percent=round(float((dd[sel] <= tol_mm).mean()), 3))
            worst3 = sorted(regs.items(), key=lambda kv: -kv[1]["meanMm"])[:3]
            row[hn] = dict(outlinePoints=int(len(dd)), shareWithin2Percent=round(float((dd <= tol_mm).mean()), 3), meanMm=round(float(dd.mean()), 2), p95Mm=round(float(np.percentile(dd, 95)), 1),
                           standsOffMost=[dict(place=k_, **v_) for k_, v_ in worst3], byPlace=regs)
            if pics:
                os.makedirs(pics, exist_ok=True)
                o = np.asarray(tiles[view]).copy()
                o[outline(m)] = (255, 0, 0) if hn == "generated" else (0, 90, 255)
                Image.fromarray(o).save(os.path.join(pics, "outline_%s_%s.png" % (view, hn)))
        table[view] = row
    res["a_outlineAgainstTheSheet"] = dict(rule="for each outline point of the sheet's tile (head only), the distance to the nearest outline point of the head as the proof camera sees it; meanSignedMm + = the head reaches beyond the sheet there; from the side the mouth's region (in front, 62 to 112 mm under the eye line) is left out; the side of the generated shape is the model's guess (it never saw P3)", **table)
    # (b) the built head against the generated surface
    tri = GP[GT]; fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-12
    vn = np.zeros_like(GP)
    for c in range(3):
        np.add.at(vn, GT[:, c], fn)
    vn /= np.linalg.norm(vn, axis=1)[:, None] + 1e-12
    pts = np.vstack([GP, tri.mean(1)]); nrm = np.vstack([vn, fn])
    cen = (GP[(np.abs(GP[:, 2]) < 60)].mean(0))
    if ((pts - cen) * nrm).sum(1).mean() < 0:
        nrm = -nrm
    tree = cKDTree(pts)
    fm = fill(heads["built"], "front"); sm = fill(heads["built"], "side")
    dfo = ndimage.distance_transform_edt(~outline(fm)); dso = ndimage.distance_transform_edt(~outline(sm))
    def near_outline(P):
        qf = np.clip(np.rint(project(P, "front") * CAL["front"][0] + CAL["front"][1:]).astype(int), 0, [HALF[0] - 1, HALF[1] - 1]); qs = np.clip(np.rint(project(P, "side") * CAL["side"][0] + CAL["side"][1:]).astype(int), 0, [HALF[0] - 1, HALF[1] - 1])
        return (dfo[qf[:, 1], qf[:, 0]] <= 3) | (dso[qs[:, 1], qs[:, 0]] <= 3)
    both = np.vstack([skin, hair])
    regions = {
        "skull (the hair's surface above the brows, top and back)": hair[hair[:, 2] > 30],
        "the hair's outline (hair points on the built head's front or side outline)": hair[near_outline(hair)],
        "ears (skin beyond 0.9 of the skin's half-width, 60 mm under to 30 mm over the eye line)": skin[(np.abs(skin[:, 0]) > 0.9 * np.abs(skin[:, 0]).max()) & (skin[:, 2] > -60) & (skin[:, 2] < 30)],
        "nape (skin and hair behind the ears, more than 90 mm under the eye line)": both[(both[:, 1] > 95) & (both[:, 2] < -90) & (both[:, 2] > -190)],
        "jaw (skin 100 to 150 mm under the eye line, in front of the ears)": skin[(skin[:, 2] < -100) & (skin[:, 2] > -150) & (skin[:, 1] < 70)],
        "brow ridge (skin 8 to 30 mm over the eye line, within 70 mm of the middle, front)": skin[(skin[:, 2] > 8) & (skin[:, 2] < 30) & (np.abs(skin[:, 0]) < 70) & (skin[:, 1] < 15)],
    }
    b = {}
    for name, Q in regions.items():
        if not len(Q):
            b[name] = dict(points=0); continue
        d, ix = tree.query(Q)
        sg = np.sign(((Q - pts[ix]) * nrm[ix]).sum(1))
        b[name] = dict(points=int(len(Q)), meanMm=round(float(d.mean()), 1), p95Mm=round(float(np.percentile(d, 95)), 1), meanSignedMm=round(float((d * sg).mean()), 1),
                       shareWhereTheBuiltHeadIsOutside=round(float((sg > 0).mean()), 2))
    res["b_builtHeadAgainstTheGeneratedSurface"] = dict(rule="distance from each point of the built head in the region to the nearest of %d points on the generated surface (its corners and the middle of each triangle); meanSignedMm + = the built head lies outside the generated surface" % len(pts), **b)
    # the face's half-width in front of the ears, level by level: the widest point of each surface on each side
    wid = {}
    for z0 in (-20, -40, -60, -80, -100, -120, -140):
        row = {}
        for hn, Q in (("generated", pts), ("built", skin)):
            m = (np.abs(Q[:, 2] - z0) < 4) & (Q[:, 1] < 50)
            row[hn] = [round(float(-Q[m, 0].min()), 1), round(float(Q[m, 0].max()), 1)] if m.any() else None
        row["builtLessGenerated"] = [round(row["built"][0] - row["generated"][0], 1), round(row["built"][1] - row["generated"][1], 1)]
        wid["%d mm" % z0] = row
    res["b_halfWidthOfTheFaceInFrontOfTheEars"] = dict(rule="at each height under the eye line, the widest point (mm from the middle, [his right, his left]) of each surface among its points less than 50 mm behind the eyes; the generated surface is skin and hair in one, so where hair lies in front of the ear it is counted", **wid)
    here = os.path.dirname(os.path.abspath(__file__))
    res["commit"] = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=here, text=True).strip()
    res["changes"] = len([l for l in subprocess.check_output(["git", "status", "--porcelain", "--untracked-files=no"], cwd=here, text=True).splitlines() if l.strip()])
    res["builtHead"] = dict(file=opt("--head"), sha256=hashlib.sha256(open(opt("--head"), "rb").read()).hexdigest())
    res["pairsRead"] = dict(front=os.path.basename(opt("--front")), side=os.path.basename(opt("--side")))
    json.dump(res, open(opt("--out"), "w"), indent=1)
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()

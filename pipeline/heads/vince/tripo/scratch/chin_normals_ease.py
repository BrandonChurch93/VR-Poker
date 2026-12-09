#!/usr/bin/env python3
"""chin_normals_ease.py <pair folder> <folder with page_weights.mjs's laugh.film.json and laugh.rough.json> <cam "fx,fy,fz,ax,ay,az,fov"> <film's box "u0,u1,v0,v1,rampTexels"> <rough's box "u0,u1,v0,v1,rampTexels"> [<out folder> [record json]]
                                                                                   (run from pipeline/heads/vince/tripo)
The chin's ONE next trial (lead's B4793 (3)), print first: the normals' picture (his_normal, the picture inside each
file) eased in a box under the lower lip on the chin. laugh_cut.8dcf2bd1.x_and_trial.print.txt reads the step under the
lower lip at the laugh's close still as that picture's: with the picture laid with no weight the steepest step falls
from 31.7 to 15.5 (film) and from 34.1 to 15.5 (rough) on the chin's turn trial's form, and the pale line's px from 18
and 40 to 0.

WHAT IT CHANGES: texels of his_normal inside the box, in each tier's own picture, and nothing else: no point, place,
stored normal, triangle, shape, UV, colour or other picture. THE BOX is given in texels of the tier's own picture (u
across, v down, both ends counted). THE EASING: a texel goes the share w of its way to the picture's flat texel (the
picture's own most frequent value); w is 1 in the box's middle and falls to 0 toward each of the box's four sides over
the box's own "rampTexels" (the fifth number of each box) by a smooth step (3t^2 - 2t^3), so the box has no edge of
its own; w is the product of the two ways' shares.
FILM's picture is a JPEG (4:4:4, blocks of 8 by 8). It is NOT decoded and encoded anew as a whole (that moves 506,070
texels all over the picture by up to 17 levels): its stored numbers (the blocks' DCT coefficients) are read and written
by jpeglib 1.0.2 (pip; not in this repo: on this machine under /dev/shm/vh/pylib), and only the blocks that hold a
texel with w over 0 get new numbers (from the eased texels, by the file's own tables). So film's box must stand on
whole blocks (u0 and v0 multiples of 8, u1 + 1 and v1 + 1 too), and every texel outside the changed blocks reads back
as it read before: checked here. ROUGH's picture is a PNG: the texels are written as they are.

PRINTED before anything is written, each tier: the picture, its flat texel, the box, the texels with w over 0 and at 1,
their lean from flat before and after; where the box lies on the head (rest, mm under the lower lips' line and across
from the lips' middle, every texel with w over 0 laid by the triangle its middle lies in, and that triangle's part)
and in the laugh's close still (the px whose texel has w over 0: their count and box, read over the whole cut
x 400-880, y 330-690); the bytes of the
picture and of the file before and after, and film's spare against 10,000,000 B. With <out folder> the pair is written
there (fit_head.json copied) and read back: every view of each file but the picture's holds the bytes it held.
With CHIN_EASE_PX=<folder> in the environment the still's px weights (720 by 1280, w of the texel each px of the cut
reads, 0 elsewhere) are written there as w.<tier>.npy, for chin_ease_forecast.py; nothing else is written."""
import hashlib, io, json, os, shutil, struct, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
K = {"share": 1.0, "cut": [400, 330, 880, 690], "filmBound": 10000000}
pair, dumps, CAM = sys.argv[1:4]; BOX = {"film": [int(v) for v in sys.argv[4].split(",")][:4], "rough": [int(v) for v in sys.argv[5].split(",")][:4]}; K["rampTexels"] = {"film": int(sys.argv[4].split(",")[4]), "rough": int(sys.argv[5].split(",")[4])}; out = sys.argv[6] if len(sys.argv) > 6 else None; recp = sys.argv[7] if len(sys.argv) > 7 else None
commit = subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
dirty = subprocess.run(["git", "-C", HERE, "status", "--porcelain"], capture_output=True, text=True).stdout.strip()
blob = lambda b: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest(); pad = lambda n: (n + 3) // 4 * 4
NAMES = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "the mouth's lining", 6: "hair", 7: "brow"}
def front(p, tri, part):
    T = tri[(part[tri] == 0).all(1)]; q = p[T]; ar = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]); return T[ar < 0]
def raster(p, T, UV, x0, x1, y0, y1):
    """at each px centre of the box: the picture's place (uv) on the nearest front triangle of the skin; nan where none"""
    nx, ny = x1 - x0 + 1, y1 - y0 + 1; Z = np.full((ny, nx), np.inf); O = np.full((ny, nx, 2), np.nan); q = p[T]
    for t in np.nonzero((q[:, :, 0].max(1) >= x0) & (q[:, :, 0].min(1) <= x1 + 1) & (q[:, :, 1].max(1) >= y0) & (q[:, :, 1].min(1) <= y1 + 1))[0]:
        a, b, c = q[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(min(a[0], b[0], c[0]) - 0.5)), x0); xb = min(int(np.ceil(max(a[0], b[0], c[0]) - 0.5)), x1); ya = max(int(np.floor(min(a[1], b[1], c[1]) - 0.5)), y0); yb = min(int(np.ceil(max(a[1], b[1], c[1]) - 0.5)), y1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; w2 = 1 - w0 - w1
        z = w0 * a[2] + w1 * b[2] + w2 * c[2]; sub = (slice(ya - y0, yb - y0 + 1), slice(xa - x0, xb - x0 + 1)); m = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (z < Z[sub])
        if m.any(): Z[sub][m] = z[m]; O[sub][m] = (w0[..., None] * UV[T[t][0]] + w1[..., None] * UV[T[t][1]] + w2[..., None] * UV[T[t][2]])[m]
    return O
def lean(I):
    n = I.astype(float) / 127.5 - 1.0; n = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9); return np.degrees(np.arccos(np.clip(n[..., 2], -1, 1)))
def ycc(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; return np.stack([0.299 * r + 0.587 * g + 0.114 * b, -0.168735892 * r - 0.331264108 * g + 0.5 * b + 128, 0.5 * r - 0.418687589 * g - 0.081312411 * b + 128], -1)
def weights(H, Wd, box, R):
    u0, u1, v0, v1 = box; s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); w = np.zeros((H, Wd))
    wu = np.minimum(s((np.arange(u0, u1 + 1) - u0 + 0.5) / R), s((u1 - np.arange(u0, u1 + 1) + 0.5) / R)); wv = np.minimum(s((np.arange(v0, v1 + 1) - v0 + 0.5) / R), s((v1 - np.arange(v0, v1 + 1) + 0.5) / R))
    w[v0:v1 + 1, u0:u1 + 1] = K["share"] * wv[:, None] * wu[None, :]; return w
print("chin_normals_ease.py at %s, %s, headMirrored false; the pair read: %s; the dumps %s; the eye %s; the easing: share %.2f in the middle, a smooth step over %s texels to each side" % (commit, "zero +changes" if not dirty else "+changes", pair, dumps, CAM, K["share"], json.dumps(K["rampTexels"])))
REC = {"what": "the trial pair of chin_normals_ease.py: his_normal eased in a box under the lower lip on the chin, each tier's own picture; nothing else changes", "commit": commit, "changes": "zero +changes" if not dirty else "+changes", "headMirrored": False, "base": pair, "easing": K, "tiers": {}}; NEWFILES = {}
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; pt = A.parts(g); raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    assert json.dumps(G, separators=(",", ":")).encode() == raw[20:20 + jl].rstrip(b" "), "the file's list is not written the way this tool writes it back"
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bvv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[ac["componentType"]]
        st = bvv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bvv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        a = np.stack([np.frombuffer(raw, dt, w, o + k * st) for k in range(ac["count"])]).astype(float)
        return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
    UV = acc(pr["attributes"]["TEXCOORD_0"]); mat = G["materials"][pr.get("material", 0)]; users = [m.get("name") for m in G["materials"] if (m.get("normalTexture") or {}).get("index") == mat["normalTexture"]["index"]]
    im = G["images"][G["textures"][mat["normalTexture"]["index"]]["source"]]; vi = im["bufferView"]; bv = G["bufferViews"][vi]; o0 = b0 + bv.get("byteOffset", 0); pic = raw[o0:o0 + bv["byteLength"]]
    I0 = Image.open(io.BytesIO(pic)); assert I0.mode == "RGB" and I0.format in ("JPEG", "PNG"), (I0.format, I0.mode); NP = np.asarray(I0).copy(); H, Wd = NP.shape[:2]; vals, cnt = np.unique(NP.reshape(-1, 3), axis=0, return_counts=True); FLAT = vals[cnt.argmax()].astype(float)
    box = BOX[tier]; R = K["rampTexels"][tier]; u0, u1, v0, v1 = box; assert 0 <= u0 < u1 < Wd and 0 <= v0 < v1 < H
    if I0.format == "JPEG": assert u0 % 8 == 0 and v0 % 8 == 0 and (u1 + 1) % 8 == 0 and (v1 + 1) % 8 == 0, "film's box must stand on whole blocks of 8"
    wgt = weights(H, Wd, box, R); m = wgt > 0; WANT = NP.copy(); WANT[m] = np.clip(np.rint(NP[m].astype(float) * (1 - wgt[m])[:, None] + FLAT[None, :] * wgt[m][:, None]), 0, 255).astype(np.uint8)
    if I0.format == "PNG":
        buf = io.BytesIO(); Image.fromarray(WANT, "RGB").save(buf, "PNG", optimize=True); newpic = buf.getvalue(); NEW = np.asarray(Image.open(io.BytesIO(newpic)).convert("RGB")); assert (NEW == WANT).all() and (NEW[~m] == NP[~m]).all()
        buf = io.BytesIO(); Image.fromarray(NP, "RGB").save(buf, "PNG", optimize=True); same_way = len(buf.getvalue()); how = "PNG written anew, every texel as asked; the picture as it was, written the same way, would take %d B (it holds %d B in the file)" % (same_way, len(pic)); blocks = None
    else:
        sys.path.insert(0, "/dev/shm/vh/pylib"); import jpeglib; from scipy.fft import dctn
        tmp = "/dev/shm/vh/cn"; os.makedirs(tmp, exist_ok=True); open(tmp + "/in.%s.jpg" % tier, "wb").write(pic); J = jpeglib.read_dct(tmp + "/in.%s.jpg" % tier)
        assert J.Y.shape == (H // 8, Wd // 8, 8, 8) and J.Cb.shape == J.Y.shape and J.Cr.shape == J.Y.shape and list(J.quant_tbl_no) == [0, 1, 1], "not a 4:4:4 picture of whole blocks"
        J.write_dct(tmp + "/same.%s.jpg" % tier); samebytes = open(tmp + "/same.%s.jpg" % tier, "rb").read(); assert (np.asarray(Image.open(io.BytesIO(samebytes))) == NP).all(), "jpeglib does not write the picture back as it read it"
        bm = m.reshape(H // 8, 8, Wd // 8, 8).any(axis=(1, 3)); blocks = int(bm.sum()); Y, Cb, Cr = J.Y.copy(), J.Cb.copy(), J.Cr.copy()
        for br, bc in zip(*np.nonzero(bm)):
            c = ycc(WANT[br * 8:br * 8 + 8, bc * 8:bc * 8 + 8].astype(float)) - 128.0
            for k, (C, q) in enumerate(((Y, J.qt[0]), (Cb, J.qt[1]), (Cr, J.qt[1]))): C[br, bc] = np.rint(dctn(c[..., k], norm="ortho") / q.astype(float)).astype(C.dtype)
        J.Y, J.Cb, J.Cr = Y, Cb, Cr; J.write_dct(tmp + "/out.%s.jpg" % tier); newpic = open(tmp + "/out.%s.jpg" % tier, "rb").read(); NEW = np.asarray(Image.open(io.BytesIO(newpic)).convert("RGB")); bmt = np.repeat(np.repeat(bm, 8, 0), 8, 1)
        assert (NEW[~bmt] == NP[~bmt]).all(), "a texel outside the changed blocks reads back otherwise"
        e = np.abs(NEW.astype(int) - WANT.astype(int)).max(-1); z = bmt & ~m
        how = "JPEG: %d blocks of 8 by 8 hold a texel with w over 0 and get new numbers by the file's own tables; every texel outside them reads back as before (checked); in them the texels read back within %d levels of what was asked (median %.1f)%s; the picture written back by jpeglib with nothing changed takes %d B (it holds %d B in the file: jpeglib's own way of writing the tables, %+d B)" % (
            blocks, int(e[bmt].max()), float(np.median(e[bmt])), ("; the %d texels of those blocks with w 0 read back within %d levels of before" % (int(z.sum()), int(np.abs(NEW.astype(int) - NP.astype(int)).max(-1)[z].max()))) if z.any() else "; no texel of those blocks has w 0", len(samebytes), len(pic), len(samebytes) - len(pic))
    l0 = lean(NP); l1 = lean(NEW); core = wgt >= K["share"] - 1e-9; chg = (NEW != NP).any(-1)
    # where the box lies: the laugh's still and the head at rest
    spec = json.load(open("%s/laugh.%s.json" % (dumps, tier))); Q = A.lay(g, spec["shapes"]); p = A.proj(Q, spec["world"], CAM); T = front(p, tri, part); cx0, cy0, cx1, cy1 = K["cut"]
    O = raster(p, T, UV, cx0, cx1 - 1, cy0, cy1 - 1); ok = ~np.isnan(O[..., 0]); tx = np.clip(np.floor(O[..., 0] * Wd), 0, Wd - 1); ty = np.clip(np.floor(O[..., 1] * H), 0, H - 1); hit = np.zeros(ok.shape, bool); hit[ok] = m[ty[ok].astype(int), tx[ok].astype(int)]; hy, hx = np.nonzero(hit)
    hitc = np.zeros(ok.shape, bool); hitc[ok] = core[ty[ok].astype(int), tx[ok].astype(int)]; seen = np.zeros((H, Wd), bool); seen[ty[hit].astype(int), tx[hit].astype(int)] = True
    tris = tri[(part[tri] == 0).all(1)]; uvt = UV[tris]; ttx = uvt[:, :, 0] * Wd; tty = uvt[:, :, 1] * H; over = (ttx.min(1) <= u1 + 1) & (ttx.max(1) >= u0) & (tty.min(1) <= v1 + 1) & (tty.max(1) >= v0)
    alltx = UV[tri][:, :, 0] * Wd; allty = UV[tri][:, :, 1] * H; overall = (alltx.min(1) <= u1 + 1) & (alltx.max(1) >= u0) & (allty.min(1) <= v1 + 1) & (allty.max(1) >= v0); bypart = {}
    for t in np.nonzero(overall)[0]: k = NAMES.get(int(part[tri[t]].max()), str(int(part[tri[t]].max()))); bypart[k] = bypart.get(k, 0) + 1
    sbh = pt["sb"][tri[overall]].any(1).sum(); lo = P[pt["loLine"]]; midx = float((P[pt["line"]][:, 0].min() + P[pt["line"]][:, 0].max()) / 2)
    # every texel of the box laid on the head at rest by the triangle its middle lies in (any part); -1 where it lies in none
    TID = np.full((v1 - v0 + 1, u1 - u0 + 1), -1); RP = np.full((v1 - v0 + 1, u1 - u0 + 1, 3), np.nan)
    for t in np.nonzero(overall)[0]:
        a_, b_, c_ = np.stack([alltx[t], allty[t]], 1); den = (b_[1] - c_[1]) * (a_[0] - c_[0]) + (c_[0] - b_[0]) * (a_[1] - c_[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(alltx[t].min() - 0.5)), u0); xb = min(int(np.ceil(alltx[t].max() - 0.5)), u1); ya = max(int(np.floor(allty[t].min() - 0.5)), v0); yb = min(int(np.ceil(allty[t].max() - 0.5)), v1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5); w0 = ((b_[1] - c_[1]) * (X - c_[0]) + (c_[0] - b_[0]) * (Y - c_[1])) / den; w1 = ((c_[1] - a_[1]) * (X - c_[0]) + (a_[0] - c_[0]) * (Y - c_[1])) / den; w2 = 1 - w0 - w1
        sub = (slice(ya - v0, yb - v0 + 1), slice(xa - u0, xb - u0 + 1)); mm = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9) & (TID[sub] < 0)
        if mm.any(): TID[sub][mm] = t; RP[sub][mm] = (w0[..., None] * P[tri[t][0]] + w1[..., None] * P[tri[t][1]] + w2[..., None] * P[tri[t][2]])[mm]
    inb = m[v0:v1 + 1, u0:u1 + 1]; got = inb & (TID >= 0); RPs = RP[got]; under = np.array([lo[np.argmin(abs(lo[:, 0] - q_[0])), 1] - q_[1] for q_ in RPs]) * 1000; across = (RPs[:, 0] - midx) * 1000
    tparts = {}
    for k_ in np.unique(part[tri[TID[got]]].max(1)): tparts[NAMES.get(int(k_), str(int(k_)))] = int((part[tri[TID[got]]].max(1) == k_).sum())
    gotsb = int(pt["sb"][tri[TID[got]]].any(1).sum())
    print("== %s ==" % tier)
    print("the file %s: %d B, git blob %s; the picture %s, %s, %d by %d, view %d, %d B; materials that read it: %s; its most frequent texel, taken as flat: %s (%d of %d texels)" % (f, len(raw), blob(raw), im["name"], im["mimeType"], Wd, H, vi, len(pic), users, FLAT.astype(int).tolist(), int(cnt.max()), H * Wd))
    print("the box: u %d to %d, v %d to %d (%d by %d texels); texels with w over 0: %d; with w at %.2f: %d (u %d to %d, v %d to %d)" % (u0, u1, v0, v1, u1 - u0 + 1, v1 - v0 + 1, int(m.sum()), K["share"], int(core.sum()), u0 + R, u1 - R, v0 + R, v1 - R))
    print("   lean from flat, degrees: the box before median %.1f, greatest %.1f; after median %.1f, greatest %.1f; the middle (w at its most) before median %.1f, greatest %.1f; after median %.1f, greatest %.1f" % (np.median(l0[m]), l0[m].max(), np.median(l1[m]), l1[m].max(), np.median(l0[core]), l0[core].max(), np.median(l1[core]), l1[core].max()))
    print("   texels that read otherwise than before: %d of %d (all inside %s); %s" % (int(chg.sum()), H * Wd, "the box" if not chg[~m].any() else "the box's blocks", how))
    print("   on the head at rest: %d of the %d texels with w over 0 lie in a triangle of the file (by part: %s; in a triangle that holds a point of the skin behind the lips: %d), the other %d in none (the picture's margin); those in one stand %.1f to %.1f mm under the lower lips' line (middle half %.1f to %.1f) and %.1f to %.1f mm across from the lips' middle (the + side is the head's +x)" % (int(got.sum()), int(m.sum()), tparts, gotsb, int(m.sum() - got.sum()), under.min(), under.max(), np.percentile(under, 25), np.percentile(under, 75), across.min(), across.max()))
    print("   in the laugh's close still (1280 by 720; the cut x %d-%d y %d-%d, %d px of skin read): px whose texel has w over 0: %d, their box x %d to %d, y %d to %d; px whose texel has w at its most: %d; texels with w over 0 that some px of the cut reads: %d of %d" % (cx0, cx1, cy0, cy1, int(ok.sum()), int(hit.sum()), cx0 + hx.min(), cx0 + hx.max(), cy0 + hy.min(), cy0 + hy.max(), int(hitc.sum()), int((seen & m).sum()), int(m.sum())))
    for X in (500, 540, 588, 620, 650):
        ys = np.nonzero(hit[:, X - cx0])[0]; print("      column x %d: px with w over 0 from y %s" % (X, ("%d to %d" % (cy0 + ys.min(), cy0 + ys.max())) if len(ys) else "none"))
    if os.environ.get("CHIN_EASE_PX"):
        wp = np.zeros((720, 1280)); sub = wp[cy0:cy1, cx0:cx1]; sub[ok] = wgt[ty[ok].astype(int), tx[ok].astype(int)]; os.makedirs(os.environ["CHIN_EASE_PX"], exist_ok=True); np.save("%s/w.%s.npy" % (os.environ["CHIN_EASE_PX"], tier), wp)
    delta = pad(len(newpic)) - pad(bv["byteLength"])
    binl = struct.unpack_from("<I", raw, 20 + jl)[0]; b = raw[b0:b0 + binl]; a0 = bv.get("byteOffset", 0); a1 = a0 + pad(bv["byteLength"]); nb = b[:a0] + newpic + b"\0" * (pad(len(newpic)) - len(newpic)) + b[a1:]; G2 = json.loads(raw[20:20 + jl])
    for v in G2["bufferViews"]:
        if v.get("byteOffset", 0) > a0: v["byteOffset"] = v["byteOffset"] + delta
    G2["bufferViews"][vi]["byteLength"] = len(newpic); G2["buffers"][0]["byteLength"] = G2["buffers"][0]["byteLength"] + delta; js = json.dumps(G2, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); nb += b"\0" * (-len(nb) % 4)
    new = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(nb)) + b"BIN\0" + nb; c0 = 20 + len(js) + 8; same = 0
    for i, (va, vb) in enumerate(zip(G["bufferViews"], G2["bufferViews"])):
        x = raw[b0 + va.get("byteOffset", 0): b0 + va.get("byteOffset", 0) + va["byteLength"]]; y = new[c0 + vb.get("byteOffset", 0): c0 + vb.get("byteOffset", 0) + vb["byteLength"]]
        if i == vi: assert y == newpic
        else: assert x == y, i; same += 1
    if tier == "film": assert len(new) <= K["filmBound"], "film over its bound"
    print("   bytes: the picture %d B before, %d B after (%+d); the file %d B before, %d B after (%+d)%s" % (len(pic), len(newpic), len(newpic) - len(pic), len(raw), len(new), len(new) - len(raw), ("; film's spare against %d B: %d B before, %d B after" % (K["filmBound"], K["filmBound"] - len(raw), K["filmBound"] - len(new))) if tier == "film" else ""))
    print("   the file as it would be written: git blob %s; %d of %d views hold the bytes they held, the picture's view holds the new picture" % (blob(new), same, len(G["bufferViews"])))
    NEWFILES[tier] = new
    REC["tiers"][tier] = {"box": box, "rampTexels": R, "flatTexel": FLAT.astype(int).tolist(), "texelsWithWeight": int(m.sum()), "texelsAtFullWeight": int(core.sum()), "texelsThatReadOtherwise": int(chg.sum()), "blocksChanged": blocks,
                          "leanBoxBeforeAfter": {"median": [round(float(np.median(l0[m])), 2), round(float(np.median(l1[m])), 2)], "greatest": [round(float(l0[m].max()), 2), round(float(l1[m].max()), 2)]},
                          "pictureBytesBeforeAndAfter": [len(pic), len(newpic)], "fileBytesBeforeAndAfter": [len(raw), len(new)], "gitBlobBeforeAndAfter": [blob(raw), blob(new)], "sha256After": hashlib.sha256(new).hexdigest(),
                          "stillPxWithWeight": int(hit.sum()), "stillBoxOfThem": [int(cx0 + hx.min()), int(cy0 + hy.min()), int(cx0 + hx.max()), int(cy0 + hy.max())]}
if out:
    assert not dirty, "the tree has changes"; os.makedirs(out, exist_ok=True)
    for tier in ("film", "rough"): open("%s/vince-head.%s.glb" % (out, tier), "wb").write(NEWFILES[tier])
    if os.path.exists(pair + "/fit_head.json"): shutil.copyfile(pair + "/fit_head.json", out + "/fit_head.json")
    for tier in ("film", "rough"):
        a = LT.load("%s/vince-head.%s.glb" % (pair, tier)); b = LT.load("%s/vince-head.%s.glb" % (out, tier)); assert (a["P"] == b["P"]).all() and (a["tri"] == b["tri"]).all() and (a["part"] == b["part"]).all() and all((a["T"][k] == b["T"][k]).all() for k in a["T"]) and set(a["T"]) == set(b["T"])
        print("written: %s/vince-head.%s.glb, %d B, git blob %s; read back: the points, the triangles, the parts and every shape's rows as the base's" % (out, tier, len(NEWFILES[tier]), blob(NEWFILES[tier])))
    if recp: json.dump(REC, open(recp, "w"), indent=1)

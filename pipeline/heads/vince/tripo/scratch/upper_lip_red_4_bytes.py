#!/usr/bin/env python3
"""STEP ONE of the upper lip's red, fourth form (lead's B5916 (2)): the sum on the skin's colour picture alone for the film
file's bytes against the spare. Bar S1 of scratch/upper_lip_red_4.bars.txt (committed before this tool existed). NO MAKE: the
placed files are read only; the pictures stand in /dev/shm/vh/four and are deleted at the end; the head file with the new
picture is built in memory, its length and git blob read, and it is written nowhere.
The picture's writing is the first writing of the tree's scratch/paint_strip.py (the change's own DCT added to the stored numbers
of the 16 by 16 blocks under an asked texel and rounded by the file's own tables, 4 rounds), by jpeglib 1.0.2; the file is put
together again as paint_strip.py does (views after the picture moved by the padded difference, the list written the same way).
The widest set: every texel (centre inside, plus a gutter of 2 texels where no triangle of the head reads) of a triangle of the
head's skin (_PART 0 on all three corners) that corners a point the second form wrote (upper_lip_red_form2.json at 2f8d002a).
Weight: 'blend' = the triangle's own blend of 1 at such a corner and 0 at another; 'whole' = 1; each times the third form's
fall-off (1 to 23 mm from the middle at rest, straight to 0 at 31 mm) or, in the last row, times nothing.
A texel's G and B become G and B times (255 - depth * weight) / 255; R stays.
Run from the clone: python3 -B upper_lip_red_4_bytes.py"""
import hashlib, io, json, os, shutil, struct, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage
from scipy.fft import dctn
sys.path.insert(0, "/dev/shm/vh/pylib"); import jpeglib
BOUND = 10000000; ROUNDS = 4; GUT = 2; tmp = "/dev/shm/vh/four"; os.makedirs(tmp, exist_ok=True)
sh = lambda *a: subprocess.run(a, capture_output=True, text=True).stdout.strip()
blob = lambda b: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
F2 = json.loads(sh("git", "show", "2f8d002a:pipeline/heads/vince/tripo/scratch/upper_lip_red_form2.json"))
print("upper_lip_red_4_bytes.py | clone at %s, status lines %d | jpeglib %s | rounds %d, gutter %d texels | the bound %d B" % (sh("git", "rev-parse", "HEAD"), len([l for l in sh("git", "status", "--short").splitlines() if l]), jpeglib.__version__, ROUNDS, GUT, BOUND))
pad = lambda n: n + (-n % 4)
ycc = lambda d: np.stack([0.299 * d[..., 0] + 0.587 * d[..., 1] + 0.114 * d[..., 2], -0.168735892 * d[..., 0] - 0.331264108 * d[..., 1] + 0.5 * d[..., 2], 0.5 * d[..., 0] - 0.418687589 * d[..., 1] - 0.081312411 * d[..., 2]], -1)
def raster(T, uv, vals, H, W):
    cov = np.zeros((H, W), bool); out = np.zeros((H, W, vals.shape[1]))
    for t in T:
        a, b, c = uv[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(min(a[0], b[0], c[0]) - 0.5)), 0); xb = min(int(np.ceil(max(a[0], b[0], c[0]) - 0.5)), W - 1); ya = max(int(np.floor(min(a[1], b[1], c[1]) - 0.5)), 0); yb = min(int(np.ceil(max(a[1], b[1], c[1]) - 0.5)), H - 1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; w2 = 1 - w0 - w1
        m = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9)
        if m.any():
            sub = (slice(ya, yb + 1), slice(xa, xb + 1)); cov[sub][m] = True; out[sub][m] = (w0[..., None] * vals[t[0]] + w1[..., None] * vals[t[1]] + w2[..., None] * vals[t[2]])[m]
    return cov, out
for tier in ("film", "rough"):
    f = "public/assets/men/vince-head.%s.glb" % tier; raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    print("== %s | %s, %d B, git blob %s | spare against the bound %d B" % (tier, f, len(raw), blob(raw), BOUND - len(raw)))
    assert json.dumps(G, separators=(",", ":")).encode() == raw[20:20 + jl].rstrip(b" "), "the file's list is not written the way this tool writes it back"
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bvv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[ac["componentType"]]
        assert not bvv.get("byteStride"); o = b0 + bvv.get("byteOffset", 0) + ac.get("byteOffset", 0); a = np.frombuffer(raw, dt, w * ac["count"], o).reshape(ac["count"], w).astype(float)
        return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
    P = acc(pr["attributes"]["POSITION"]) * 1000.0; UV = acc(pr["attributes"]["TEXCOORD_0"]); part = acc(pr["attributes"]["_PART"])[:, 0]; COL = np.rint(acc(pr["attributes"]["COLOR_0"])[:, :3] * 255).astype(int); tri = acc(pr["indices"]).astype(int).reshape(-1, 3)
    mat = G["materials"][pr.get("material", 0)]; ti = mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]; im = G["images"][G["textures"][ti]["source"]]; vi = im["bufferView"]; bv = G["bufferViews"][vi]; o0 = b0 + bv.get("byteOffset", 0); pic = raw[o0:o0 + bv["byteLength"]]
    I0 = Image.open(io.BytesIO(pic)); NP = np.asarray(I0.convert("RGB")).astype(float); H, Wd = NP.shape[:2]
    W2 = sorted({p for g_ in F2[tier]["groups"] for p in g_["points"]}); inW = np.zeros(len(P), bool); inW[W2] = True
    print("   the head: %d points, %d triangles, UV %.3f..%.3f | the picture '%s' %s %s %dx%d, %d B, view %d of %d | the second form's points %d | point 5830's colour %s" % (len(P), len(tri), UV.min(), UV.max(), im.get("name"), im.get("mimeType"), I0.mode, Wd, H, len(pic), vi, len(G["bufferViews"]), len(W2), tuple(COL[5830]) if tier == "film" else "film only"))
    uv = UV * [Wd, H]; hasW = inW[tri].any(1); skin = (part[tri] == 0).all(1); TA = tri[hasW & skin]
    vals = np.stack([inW.astype(float), P[:, 0], np.ones(len(P))], 1); cov, out = raster(TA, uv, vals, H, Wd)
    ys, xs = np.nonzero(cov); bb = (xs.min() - 8, ys.min() - 8, xs.max() + 8, ys.max() + 8); tu = uv[tri]; near = (tu[..., 0].max(1) >= bb[0]) & (tu[..., 0].min(1) <= bb[2]) & (tu[..., 1].max(1) >= bb[1]) & (tu[..., 1].min(1) <= bb[3])
    covall, _ = raster(tri[near], uv, vals[:, :1], H, Wd); dist, (iy, ix) = ndimage.distance_transform_edt(~cov, return_indices=True); gut = (~covall) & (dist <= GUT) & ~cov
    blend = np.where(cov, out[..., 0], 0.0); xmm = np.where(cov, out[..., 1], 0.0); blend[gut] = blend[iy[gut], ix[gut]]; xmm[gut] = xmm[iy[gut], ix[gut]]; inside = cov | gut
    fall = np.clip((31.0 - np.abs(xmm)) / 8.0, 0, 1)
    print("   triangles cornering such a point: %d, of them skin on all corners %d | texels: centre inside %d, gutter %d, box x %d..%d y %d..%d | fall-off 1 on %d, between on %d, 0 on %d | other triangles of the head reading in that box: %d" % (int(hasW.sum()), len(TA), int(cov.sum()), int(gut.sum()), xs.min(), xs.max(), ys.min(), ys.max(), int((inside & (fall >= 1)).sum()), int((inside & (fall > 0) & (fall < 1)).sum()), int((inside & (fall <= 0)).sum()), int(near.sum()) - len(TA)))
    open(tmp + "/in.jpg", "wb").write(pic)
    try:
        J = jpeglib.read_dct(tmp + "/in.jpg"); assert J.Y.shape == (H // 8, Wd // 8, 8, 8) and J.Cb.shape == (H // 16, Wd // 16, 8, 8) and list(J.quant_tbl_no) == [0, 1, 1], "not a 4:2:0 picture of whole blocks: Y %s Cb %s tables %s" % (J.Y.shape, J.Cb.shape, list(J.quant_tbl_no))
    except Exception as e:
        print("   NOT READ by this sum: %s" % e); continue
    J.write_dct(tmp + "/same.jpg"); samebytes = open(tmp + "/same.jpg", "rb").read(); sameshown = bool((np.asarray(Image.open(io.BytesIO(samebytes)).convert("RGB")) == NP).all())
    Y0c, Cb0, Cr0 = J.Y.copy(), J.Cb.copy(), J.Cr.copy(); qY, qC = J.qt[0].astype(float), J.qt[1].astype(float)
    def decoded(Yn, Bn, Rn):
        J.Y, J.Cb, J.Cr = Yn, Bn, Rn; J.write_dct(tmp + "/out.jpg"); b_ = open(tmp + "/out.jpg", "rb").read(); return b_, np.asarray(Image.open(io.BytesIO(b_)).convert("RGB")).astype(float)
    def filed(newpic):
        delta = pad(len(newpic)) - pad(bv["byteLength"]); binl = struct.unpack_from("<I", raw, 20 + jl)[0]; b = raw[b0:b0 + binl]; a0 = bv.get("byteOffset", 0); a1 = a0 + pad(bv["byteLength"]); nb = b[:a0] + newpic + b"\0" * (pad(len(newpic)) - len(newpic)) + b[a1:]; G2 = json.loads(raw[20:20 + jl])
        for v in G2["bufferViews"]:
            if v.get("byteOffset", 0) > a0: v["byteOffset"] = v["byteOffset"] + delta
        G2["bufferViews"][vi]["byteLength"] = len(newpic); G2["buffers"][0]["byteLength"] = G2["buffers"][0]["byteLength"] + delta; js = json.dumps(G2, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); nb += b"\0" * (-len(nb) % 4)
        return b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(nb)) + b"BIN\0" + nb
    back = filed(pic); fs = filed(samebytes)
    print("   put together again with its own picture the file is %s (%d B) | the picture written back by jpeglib with nothing changed: %d B (%+d), shown the same on every texel: %s; the file with that: %d B (%+d), spare %d B" % ("the same bytes" if back == raw else "NOT the same bytes", len(back), len(samebytes), len(samebytes) - len(pic), sameshown, len(fs), len(fs) - len(raw), BOUND - len(fs)))
    def write(Wt, depth):
        asked = Wt > 0; WANT = NP.copy(); WANT[..., 1:] = NP[..., 1:] * ((255.0 - depth * Wt) / 255.0)[..., None]
        mcu = asked.reshape(H // 16, 16, Wd // 16, 16).any(axis=(1, 3)); mcut = np.repeat(np.repeat(mcu, 16, 0), 16, 1); ym = np.repeat(np.repeat(mcu, 2, 0), 2, 1)
        FY = Y0c.astype(float) * qY; FB = Cb0.astype(float) * qC; FR = Cr0.astype(float) * qC; NEW = NP.copy(); newpic = pic
        for rnd in range(ROUNDS):
            lack = np.where(mcut[..., None], WANT - NEW, 0.0); d = ycc(lack); dc = d[..., 1:].reshape(H // 2, 2, Wd // 2, 2, 2).mean(axis=(1, 3))
            for br, bc in zip(*np.nonzero(mcu)):
                for a_, b_ in ((0, 0), (0, 1), (1, 0), (1, 1)): FY[2 * br + a_, 2 * bc + b_] += dctn(d[(2 * br + a_) * 8:(2 * br + a_) * 8 + 8, (2 * bc + b_) * 8:(2 * bc + b_) * 8 + 8, 0], norm="ortho")
                FB[br, bc] += dctn(dc[br * 8:br * 8 + 8, bc * 8:bc * 8 + 8, 0], norm="ortho"); FR[br, bc] += dctn(dc[br * 8:br * 8 + 8, bc * 8:bc * 8 + 8, 1], norm="ortho")
            Yn, Bn, Rn = Y0c.copy(), Cb0.copy(), Cr0.copy(); Yn[ym] = np.rint(FY[ym] / qY).astype(Yn.dtype); Bn[mcu] = np.rint(FB[mcu] / qC).astype(Bn.dtype); Rn[mcu] = np.rint(FR[mcu] / qC).astype(Rn.dtype)
            newpic, NEW = decoded(Yn, Bn, Rn)
        nf = filed(newpic); lip = asked & (Wt >= 0.999)
        return dict(texels=int(asked.sum()), blocks=int(mcu.sum()), pic=len(newpic), file=len(nf), blob=blob(nf), off=float(np.abs(NEW - WANT).max(-1)[asked].mean()), others=float(np.abs(NEW - NP).max(-1)[mcut & ~asked].mean()) if (mcut & ~asked).any() else 0.0,
                    drop=float((NP[..., 1] - NEW[..., 1])[lip].mean()) if lip.any() else 0.0, rchg=float(np.abs(NEW[..., 0] - NP[..., 0])[asked].mean()))
    rows = [("blend x fall-off", blend * fall, 83), ("blend x fall-off", blend * fall, 70), ("blend x fall-off", blend * fall, 57), ("whole x fall-off", inside * fall, 83), ("whole x fall-off", inside * fall, 70), ("whole x fall-off", inside * fall, 57), ("whole, no fall-off", inside * 1.0, 83)]
    for name, Wt, depth in rows:
        r = write(Wt, depth); sp = BOUND - r["file"]
        print("   %-18s depth %d | texels asked %d in %d blocks | the picture %d B -> %d B (%+d) | the file %d B -> %d B (%+d), git blob %s | spare %d B -> %d B%s | asked texels off what was asked %.1f on the mean; G down by %.1f on the mean where the weight is 1; R moved %.1f; other texels of those blocks moved %.1f" % (
            name, depth, r["texels"], r["blocks"], len(pic), r["pic"], r["pic"] - len(pic), len(raw), r["file"], r["file"] - len(raw), r["blob"][:8], BOUND - len(raw), sp, "" if tier == "rough" else (" INSIDE" if sp >= 0 else " OVER"), r["off"], r["drop"], r["rchg"], r["others"]))
shutil.rmtree(tmp); print("the pictures in %s deleted; no head file written" % tmp)

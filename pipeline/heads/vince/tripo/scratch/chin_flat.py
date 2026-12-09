#!/usr/bin/env python3
"""chin_flat.py <pair folder> <work of lip_crest_lit.sh on that pair> <spec json> <x0,x1> [<out folder> [json]]

The chin's line, the trial on rough alone (lead's B4353 (3)(b), B4389 (1)), print first. scratch/chin_texel.py found on
the viewer's right half of the laugh's still (x 545 to 590) a ridge in his_normal, the picture inside the file: over
about three rows of the still its texels lean up to 16 degrees from flat, down the picture's v, at the very rows where
the still's Lum takes its steepest step; on the left half the picture is flat there and the step comes from the form.

The trial lays those texels flat-ward and changes nothing else. The strip is found from the pair's own still and file,
no number of the picture is written here: in each column from x0 to x1 the row r of the steepest climb of Lum under the
lower lip (as chin_texel.py reads it), and for the rows r-1 to r+5 the place in the picture (TEXCOORD_0 of the front
triangle of the skin that holds the px); the four texels nearest each place are the strip's core, closed over one texel.
In the core a texel becomes the flat texel (the picture's own most frequent value); in two rings of one texel each round
it the texel goes 2/3 and 1/3 of the way to flat, so the strip has no edge of its own. No point, no place, no stored
normal, no triangle, no shape and no other picture changes; film is copied as it is.

Printed before anything is written: the strip in the picture (texels, box), the lean of its texels before and after, the
texels under the strip (rows r+6 to r+10 of the still, the flat patch) and how many of them the rings reach, which
triangles of the file lie over a changed texel and of which part, the picture's bytes and the file's bytes before and
after, and the bars the trial is read against. With <out folder> the pair is written there and read back."""
import hashlib, io, json, os, shutil, struct, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
keep = sys.argv; sys.argv = [keep[0], keep[1], keep[2], keep[3], "1,1"]
exec(open(HERE + "/scratch/chin_strip.py").read().split("REC = {}")[0])
pair, work, specf = keep[1], keep[2], keep[3]; XA, XB = (int(v) for v in keep[4].split(",")); out = keep[5] if len(keep) > 5 else None; recp = keep[6] if len(keep) > 6 else None
tier = "rough"; f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; Q = A.lay(g, W); p = A.proj(Q, spec["world"], spec["cam"]); T = front(p, tri, part)
raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
assert json.dumps(G, separators=(",", ":")).encode() == raw[20:20 + jl].rstrip(b" "), "the file's list is not written the way this tool writes it back"
pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
def acc(i):
    ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[ac["componentType"]]
    st = bv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    a = np.stack([np.frombuffer(raw, dt, w, o + k * st) for k in range(ac["count"])]).astype(float)
    return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
UV = acc(pr["attributes"]["TEXCOORD_0"]); mat = G["materials"][pr.get("material", 0)]
users = [m.get("name") for m in G["materials"] if (m.get("normalTexture") or {}).get("index") == mat["normalTexture"]["index"]]
im = G["images"][G["textures"][mat["normalTexture"]["index"]]["source"]]; vi = im["bufferView"]; bv = G["bufferViews"][vi]; o0 = b0 + bv.get("byteOffset", 0); png = raw[o0:o0 + bv["byteLength"]]
I0 = Image.open(io.BytesIO(png)); assert I0.format == "PNG" and I0.mode == "RGB", (I0.format, I0.mode); NP = np.asarray(I0).copy(); H, Wd = NP.shape[:2]
vals, cnt = np.unique(NP.reshape(-1, 3), axis=0, return_counts=True); FLAT = vals[cnt.argmax()].astype(float)
S = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float); L = 0.2126 * S[..., 0] + 0.7152 * S[..., 1] + 0.0722 * S[..., 2]
def place(X, y):
    """the place in the picture of the px (X, y) of the still: the nearest front triangle of the skin that holds it"""
    q = p[T]; m = np.nonzero((q[:, :, 0].min(1) <= X + 0.5) & (q[:, :, 0].max(1) >= X + 0.5) & (q[:, :, 1].max(1) >= y) & (q[:, :, 1].min(1) <= y + 1))[0]; best = None
    for t in m:
        a, b, c = q[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        w0 = ((b[1] - c[1]) * (X + 0.5 - c[0]) + (c[0] - b[0]) * (y + 0.5 - c[1])) / den; w1 = ((c[1] - a[1]) * (X + 0.5 - c[0]) + (a[0] - c[0]) * (y + 0.5 - c[1])) / den; w2 = 1 - w0 - w1
        if min(w0, w1, w2) < -1e-9: continue
        z = w0 * a[2] + w1 * b[2] + w2 * c[2]
        if best is None or z < best[0]: best = (z, np.array([w0, w1, w2]) @ UV[T[t]])
    return None if best is None else best[1]
def four(uv):
    x = min(max(uv[0] * Wd - 0.5, 0), Wd - 1.001); y = min(max(uv[1] * H - 0.5, 0), H - 1.001); return [(int(y) + j, int(x) + i) for j in (0, 1) for i in (0, 1)]
core = np.zeros((H, Wd), bool); under = np.zeros((H, Wd), bool); rs = {}
for X in range(XA, XB + 1):
    d = L[Y0 + 1:Y1 + 1, X] - L[Y0:Y1, X]; r = Y0 + int(d.argmax()); rs[X] = (r, float(d.max()))
    for y in range(r - 1, r + 11):
        uv = place(X, y)
        if uv is None: continue
        for (j, i) in four(uv): (core if y <= r + 5 else under)[j, i] = True
def grow(m):
    n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; return n
def shrink(m): return ~grow(~m)
core = shrink(grow(core)); ring1 = grow(core) & ~core; ring2 = grow(grow(core)) & ~core & ~ring1; under &= ~core
wgt = np.zeros((H, Wd)); wgt[core] = 1.0; wgt[ring1] = 2.0 / 3.0; wgt[ring2] = 1.0 / 3.0
def lean(I):
    n = I.astype(float) / 127.5 - 1.0; n = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9); return np.degrees(np.arccos(np.clip(n[..., 2], -1, 1))), n[..., 1]
NEW = NP.copy(); m = wgt > 0; NEW[m] = np.clip(np.rint(NP[m].astype(float) * (1 - wgt[m])[:, None] + FLAT[None, :] * wgt[m][:, None]), 0, 255).astype(np.uint8)
l0, v0 = lean(NP); l1, v1 = lean(NEW); ys, xs_ = np.nonzero(m)
buf = io.BytesIO(); Image.fromarray(NEW, "RGB").save(buf, "PNG", optimize=True); newpng = buf.getvalue()
assert (np.asarray(Image.open(io.BytesIO(newpng)).convert("RGB")) == NEW).all() and (NEW[~m] == NP[~m]).all()
pad = lambda n: (n + 3) // 4 * 4; delta = pad(len(newpng)) - pad(bv["byteLength"])
# which triangles of the file lie over a changed texel, by part
allt = tri; uvt = UV[allt]; tx = uvt[:, :, 0] * Wd - 0.5; ty = uvt[:, :, 1] * H - 0.5
over = (tx.min(1) <= xs_.max() + 1) & (tx.max(1) >= xs_.min() - 1) & (ty.min(1) <= ys.max() + 1) & (ty.max(1) >= ys.min() - 1)
names = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "the mouth's lining", 6: "hair", 7: "brow"}
bypart = {}
for t in np.nonzero(over)[0]:
    k = names.get(int(part[allt[t]].max()), str(int(part[allt[t]].max()))); bypart[k] = bypart.get(k, 0) + 1
commit = subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
dirty = subprocess.run(["git", "-C", HERE, "status", "--porcelain", "--", ".", ":!__pycache__"], capture_output=True, text=True).stdout.strip()
blob = lambda b: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()
steps = np.array([rs[X][1] for X in sorted(rs)]); rows = np.array([rs[X][0] for X in sorted(rs)])
print("chin_flat.py at %s, %s, headMirrored false; pair %s (rough %s, %d B); the still %s/lit/vince_rough_cam_laugh.png" % (commit, "zero +changes" if not dirty else "+changes", pair, blob(raw), len(raw), work))
print("the picture: %s, %s, %d x %d, view %d, %d B; materials that read it: %s; its most frequent texel, taken as flat: %s (%d of %d texels)" % (im["name"], im["mimeType"], Wd, H, vi, bv["byteLength"], users, FLAT.astype(int).tolist(), int(cnt.max()), H * Wd))
print("the still's columns %d to %d: the row of the steepest climb %d to %d, the step there median %.1f, least %.1f, greatest %.1f Lum" % (XA, XB, rows.min(), rows.max(), np.median(steps), steps.min(), steps.max()))
print("the strip in the picture: core %d texels, first ring %d, second ring %d; box u %d to %d, v %d to %d of %d (texels)" % (core.sum(), ring1.sum(), ring2.sum(), xs_.min(), xs_.max(), ys.min(), ys.max(), H))
for nm, mk in (("core", core), ("first ring", ring1), ("second ring", ring2)):
    print("   %s: lean from flat before median %.1f greatest %.1f deg, its part down the picture's v median %+.2f; after median %.1f greatest %.1f, v part median %+.2f" % (nm, np.median(l0[mk]), l0[mk].max(), np.median(v0[mk]), np.median(l1[mk]), l1[mk].max(), np.median(v1[mk])))
print("   the texels under the strip (rows r+6 to r+10 of the still, outside the core): %d texels, lean median %.1f greatest %.1f deg before; %d of them lie in a ring and change, after median %.1f greatest %.1f" % (under.sum(), np.median(l0[under]), l0[under].max(), (under & m).sum(), np.median(l1[under]), l1[under].max()))
print("   texels changed %d of %d (%d by more than 0 levels); every other texel reads back the same" % (m.sum(), H * Wd, (NEW != NP).any(-1).sum()))
print("   triangles of the file whose box in the picture lies over the changed texels' box: %d, by part %s" % (over.sum(), bypart))
print("bytes: the picture %d B before, %d B after; rough %d B before, %d B after (%+d); film is not touched" % (bv["byteLength"], len(newpng), len(raw), len(raw) + delta, delta))
print("bars, written before the draw (rough, the laugh's still, against pair x drawn alone):")
print("   1. the still's columns %d to %d: the steepest climb's median at most 14.3 Lum (the median of the left half's three columns 500, 515, 530 now: 13.3, 13.3, 16.3) and its greatest at most 16.3; now median %.1f, greatest %.1f" % (XA, XB, np.median(steps), steps.max()))
print("   2. the chin's line row (chin_line_row.py): theSteepestStep at most pair x's 48.4 and theClimbsRowsOverTheWidth at least pair x's 0.0631; the row's own bars (at most 32.0, at least 0.0612) stand as they are and stay red by name if not met")
print("   3. the flat patch under the strip: the longest run of rows under the climb whose Lum stays within 1.0 of the run's first row, in each of the columns 545, 560, 575, 590, no longer than pair x's")
print("   4. the lower lip's row and marks: every number as pair x's (crease px in the readers' box at most 50, the second line at most 73 px, the peak, the half fall); no px of the still outside x %d to %d, y %d to %d differs from pair x's by more than 8 levels" % (XA - 12, XB + 12, rows.min() - 12, rows.max() + 20))
print("   5. by part against pair x: no point, shape, triangle or attribute differs; the pictures inside differ in his_normal alone")
print("   6. the gate: the twelve of pair x and no other")
if out:
    assert not dirty, "the tree has changes"; os.makedirs(out, exist_ok=True); shutil.copyfile("%s/vince-head.film.glb" % pair, "%s/vince-head.film.glb" % out)
    for k in ("fit_head.json",):
        if os.path.exists("%s/%s" % (pair, k)): shutil.copyfile("%s/%s" % (pair, k), "%s/%s" % (out, k))
    binl = struct.unpack_from("<I", raw, 20 + jl)[0]; b = raw[b0:b0 + binl]; a0 = bv.get("byteOffset", 0); a1 = a0 + pad(bv["byteLength"])
    nb = b[:a0] + newpng + b"\0" * (pad(len(newpng)) - len(newpng)) + b[a1:]
    for i, v in enumerate(G["bufferViews"]):
        if v.get("byteOffset", 0) > a0: v["byteOffset"] = v["byteOffset"] + delta
    G["bufferViews"][vi]["byteLength"] = len(newpng); G["buffers"][0]["byteLength"] = G["buffers"][0]["byteLength"] + delta
    js = json.dumps(G, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); nb += b"\0" * (-len(nb) % 4)
    new = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(nb)) + b"BIN\0" + nb
    open("%s/vince-head.rough.glb" % out, "wb").write(new)
    # read back: every view but the picture's holds the bytes it held
    r2 = open("%s/vince-head.rough.glb" % out, "rb").read(); j2 = struct.unpack_from("<I", r2, 12)[0]; G2 = json.loads(r2[20:20 + j2]); c0 = 20 + j2 + 8; G0 = json.loads(raw[20:20 + jl]); same = 0
    for i, (va, vb) in enumerate(zip(G0["bufferViews"], G2["bufferViews"])):
        x = raw[b0 + va.get("byteOffset", 0): b0 + va.get("byteOffset", 0) + va["byteLength"]]; y = r2[c0 + vb.get("byteOffset", 0): c0 + vb.get("byteOffset", 0) + vb["byteLength"]]
        if i == vi: assert y == newpng
        else: assert x == y, i; same += 1
    print("written: %s/vince-head.rough.glb %d B, git blob %s, sha256 %s; %d of %d views hold the bytes they held, the picture's view holds the new picture; film copied, git blob %s" % (out, len(new), blob(new), hashlib.sha256(new).hexdigest(), same, len(G0["bufferViews"]), blob(open("%s/vince-head.film.glb" % out, "rb").read())))
    if recp:
        json.dump({"what": "the trial pair of chin_flat.py: rough's his_normal laid flat-ward in the strip of the chin's line, film copied as it is", "commit": commit, "changes": "zero +changes", "headMirrored": False,
                   "columns": [XA, XB], "strip": {"coreTexels": int(core.sum()), "firstRing": int(ring1.sum()), "secondRing": int(ring2.sum()), "boxUV": [int(xs_.min()), int(xs_.max()), int(ys.min()), int(ys.max())], "flatTexel": FLAT.astype(int).tolist()},
                   "leanBeforeAfter": {"coreMedian": [round(float(np.median(l0[core])), 2), round(float(np.median(l1[core])), 2)], "coreGreatest": [round(float(l0[core].max()), 2), round(float(l1[core].max()), 2)]},
                   "rough": {"bytesBeforeAndAfter": [len(raw), len(new)], "pictureBytesBeforeAndAfter": [bv["byteLength"], len(newpng)], "gitBlobBeforeAndAfter": [blob(raw), blob(new)], "sha256After": hashlib.sha256(new).hexdigest()},
                   "film": {"bytes": os.path.getsize("%s/vince-head.film.glb" % out), "gitBlob": blob(open("%s/vince-head.film.glb" % out, "rb").read()), "sameAsBefore": True}}, open(recp, "w"), indent=1)

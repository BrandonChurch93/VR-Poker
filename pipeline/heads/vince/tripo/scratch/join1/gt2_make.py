# gt2_make.py -- the make of ONE throwaway copy of the film file, step (2) of the lead's B7206; a TRIAL on scratch. Its rule, bars, forecast
# and bound are gt2_words.txt (commit da9a677e), pushed before this file was written. It opens the placed film file for reading only and
# writes ONE file, /dev/shm/join1/gt2/vince-head.film.r95.glb: the gums' and the tongue's points read roughness 95/255 there, by one texel
# of the roughness picture and their TEXCOORD_0; nothing else is changed. The copy is not committed and nothing is placed.
# The film file, 9,989,532 B (spare 10,468 B), is read only; the copy is not of its length and is no film file of record.
# gt2_words_note1.txt (commit 8ee63192), on the lead's B7217, was pushed before this file was pushed: its narrowing of the choice of X
# (3), its bars R6 (the teeth and the lining as placed, by count) and R7 (every channel but roughness's as placed at the new place).
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt2_make.py        (cwd = the clone)
import sys, os, io, time, shutil, signal, hashlib, struct, json, subprocess
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 60; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt2_make.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640: print("NOT RUN: root's free disk or the memory available reads under 1,640 MB."); sys.exit(3)
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
SRC = "public/assets/men/vince-head.film.glb"; OUTD = "/dev/shm/join1/gt2"; OUT = OUTD + "/vince-head.film.r95.glb"; G95 = 95; EPS = 1e-6
sha = lambda b: hashlib.sha256(b).hexdigest()
def stop(why):
    print("STOP, no copy is written: " + why); print("ended in %.1f s. Nothing was written; nothing is placed." % (time.time() - t00)); sys.exit(4)
def parse(raw):
    magic, ver, total = struct.unpack_from("<III", raw, 0); jl, jt = struct.unpack_from("<II", raw, 12); j = json.loads(raw[20:20 + jl]); bl, bt = struct.unpack_from("<II", raw, 20 + jl)
    return j, raw[28 + jl:28 + jl + bl], (magic, ver, total, jl, jt, bl, bt)
def bil(img, uv):
    """img (h,w,3), uv (n,2): the picture read between its texels at each place, the edge's texel held beyond the edge; returns (n,3)"""
    hh, ww = img.shape[:2]; a = img if img.dtype == np.float64 else img.astype(np.float64); tx = uv[:, 0].astype(np.float64) * ww - 0.5; ty = uv[:, 1].astype(np.float64) * hh - 0.5
    x0 = np.floor(tx); y0 = np.floor(ty); fx = (tx - x0)[:, None]; fy = (ty - y0)[:, None]
    xa = np.clip(x0, 0, ww - 1).astype(int); xb = np.clip(x0 + 1, 0, ww - 1).astype(int); ya = np.clip(y0, 0, hh - 1).astype(int); yb = np.clip(y0 + 1, 0, hh - 1).astype(int)
    return (a[ya, xa] * (1 - fx) + a[ya, xb] * fx) * (1 - fy) + (a[yb, xa] * (1 - fx) + a[yb, xb] * fx) * fy
def s3(v, f="%.3f"):
    v = np.asarray(v, float)
    return "none" if v.size == 0 else (f + ", " + f + ", " + f) % (v.min(), float(np.median(v)), v.max())
def walk(a, b, pre, out):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a or k not in b: out.append(pre + k)
            else: walk(a[k], b[k], pre + k + ".", out)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b): out.append(pre + "(length)")
        else:
            for i in range(len(a)): walk(a[i], b[i], pre + str(i) + ".", out)
    elif a != b or type(a) != type(b): out.append(pre[:-1])
raw = open(SRC, "rb").read(); sha0 = sha(raw); j, binb, hd = parse(raw); g = M.load(SRC); h = g["head"]; nd = h["node"]
print("the placed film file: %s | %d B | sha256 %s | header: magic %08x, version %d, length %d; JSON chunk %d B type %08x; BIN chunk %d B type %08x" % ((SRC, len(raw), sha0) + hd))
if len(j["buffers"]) != 1 or any(v.get("buffer", 0) != 0 for v in j["bufferViews"]): stop("the file holds more than one buffer")
pr = j["meshes"][nd["mesh"]]["primitives"][0]; at = pr["attributes"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); n = len(part)
ai = at["TEXCOORD_0"]; a = j["accessors"][ai]; v = j["bufferViews"][a["bufferView"]]; uses = 0
for me in j["meshes"]:
    for p_ in me["primitives"]:
        uses += sum(1 for x in p_["attributes"].values() if x == ai) + sum(1 for t_ in p_.get("targets", []) for x in t_.values() if x == ai) + (1 if p_.get("indices") == ai else 0)
ok_form = a["componentType"] == 5126 and a["type"] == "VEC2" and "sparse" not in a and v.get("byteStride") in (None, 8) and a["count"] == n and uses == 1
uoff = v.get("byteOffset", 0) + a.get("byteOffset", 0)
print("the head: %d points, %d triangles | TEXCOORD_0 is accessor %d in view %d, two 32 bit floats a point, a point after a point, read by this primitive alone: %s | its first byte in the BIN chunk: %d" % (n, len(T), ai, a["bufferView"], "YES" if ok_form else "NO", uoff))
if not ok_form: stop("TEXCOORD_0 is not held as the words say")
UV = np.frombuffer(binb, "<f4", 2 * n, uoff).reshape(n, 2).copy()
hm = pr["material"]; mat = j["materials"][hm]; pbr = mat.get("pbrMetallicRoughness", {}); rf = float(pbr.get("roughnessFactor", 1.0))
def slots(m):
    q = m.get("pbrMetallicRoughness", {}); return [("baseColorTexture", q.get("baseColorTexture")), ("metallicRoughnessTexture", q.get("metallicRoughnessTexture")), ("normalTexture", m.get("normalTexture")), ("occlusionTexture", m.get("occlusionTexture")), ("emissiveTexture", m.get("emissiveTexture"))]
def picture(ti):
    ii = j["textures"][ti["index"]]["source"]; im = j["images"][ii]; bv = j["bufferViews"][im["bufferView"]]; o = bv.get("byteOffset", 0); data = binb[o:o + bv["byteLength"]]; pic = Image.open(io.BytesIO(data))
    return ii, im["bufferView"], data, pic.mode, np.asarray(pic.convert("RGB"))
if pbr.get("metallicRoughnessTexture") is None or pbr.get("baseColorTexture") is None or mat.get("normalTexture") is None: stop("the head's material does not name the three pictures")
if mat.get("occlusionTexture") is not None or mat.get("emissiveTexture") is not None: stop("the head's material names an occlusion or an emissive picture")
print("the pictures the head's material names, each by its unwrapping: %s | an occlusion picture: none named | an emissive picture: none named" % "; ".join("%s by TEXCOORD_%d" % (nm_, ti_.get("texCoord", 0)) for nm_, ti_ in slots(mat) if ti_ is not None))
for nm_, ti_ in slots(mat):
    if ti_ is not None and ti_.get("texCoord", 0) != 0: stop("the head's material reads %s by another unwrapping than TEXCOORD_0" % nm_)
ri, rvi, rdata, rmode, R = picture(pbr["metallicRoughnessTexture"]); ci, cvi, cdata, cmode, C = picture(pbr["baseColorTexture"]); ni, nvi, ndata, nmode, N = picture(mat["normalTexture"])
print("the roughness picture: image %d \"%s\" in view %d | %d B | %d x %d | mode %s | the head's roughnessFactor %.3f" % (ri, j["images"][ri].get("name"), rvi, len(rdata), R.shape[1], R.shape[0], rmode, rf))
print("the base colour picture: image %d in view %d, %d B, %d x %d | the normal picture: image %d in view %d, %d B, %d x %d" % (ci, cvi, len(cdata), C.shape[1], C.shape[0], ni, nvi, len(ndata), N.shape[1], N.shape[0]))
if rmode != "RGB" or R.shape[0] != 512 or R.shape[1] != 512: stop("the roughness picture is not 512 x 512 in three numbers a texel")
other = []
for mi, m in enumerate(j["materials"]):
    for nm_, ti_ in slots(m):
        if ti_ is not None and j["textures"][ti_["index"]]["source"] == ri and not (mi == hm and nm_ == "metallicRoughnessTexture"): other.append("material %d (%s) %s" % (mi, m.get("name"), nm_))
print("who else names the roughness picture: %s" % (", ".join(other) if other else "no material and no other field of the head's"))
if other: stop("the roughness picture is read elsewhere too")
g34 = np.isin(part, (3, 4)); tp = g34[T]; mixed = int((tp.any(1) & ~tp.all(1)).sum())
print("points of part 3 (tongue): %d, of part 4 (gums): %d | triangles that hold a point of them beside a point of another part: %d" % (int((part == 3).sum()), int((part == 4).sum()), mixed))
if mixed: stop("a triangle holds a point of part 3 or 4 beside a point of another part")
keys = [UV[i].tobytes() for i in range(n)]; gset = set(keys[i] for i in np.nonzero(g34)[0]); at_g = np.array([k in gset for k in keys]); px = UV[:, 0].astype(np.float64) * 512; py = UV[:, 1].astype(np.float64) * 512
print("the places the gums' and tongue's points hold now: %d | in the roughness picture's texels: %s" % (len(gset), "; ".join("x %.4f, y %.4f" % (np.frombuffer(k, "<f4")[0] * 512.0, np.frombuffer(k, "<f4")[1] * 512.0) for k in sorted(gset))))
name_of = dict((int(v_), k_) for k_, v_ in nd["extras"]["partNumbers"].items())
print("who holds those places, part by part (points of the part, of them at those places): %s" % "; ".join("%d %s: %d, %d" % (q, name_of.get(q, "no name"), int((part == q).sum()), int((at_g & (part == q)).sum())) for q in sorted(set(int(x) for x in part))))
inner = np.isin(part, (1, 2, 3, 4, 5)); one_place = len(set(keys[i] for i in np.nonzero(inner)[0])) == 1 and bool((px[inner] >= 508).all()) and bool((py[inner] >= 508).all())
tx = np.clip(np.floor(px).astype(int), 0, 511); ty = np.clip(np.floor(py).astype(int), 0, 511); vals = sorted(set(tuple(int(c) for c in R[ty[i], tx[i]]) for i in np.nonzero(g34)[0]))
print("the texel's numbers the gums' and tongue's points read now (nearest texel): %s | roughness read between texels there, least, middle, greatest: %s" % (vals, s3(bil(R, UV[g34])[:, 1] / 255.0 * rf)))
if len(vals) != 1: stop("the gums' and tongue's points read more than one texel value")
val = vals[0]; oth = ~tp.all(1); PX = px[T]; PY = py[T]; bx0 = PX.min(1) - 1; bx1 = PX.max(1) + 1; by0 = PY.min(1) - 1; by1 = PY.max(1) + 1; cand = []; nfree = 0
C = C.astype(np.float64); N = N.astype(np.float64); Cg = bil(C, UV[g34]); Ng = bil(N, UV[g34]); Rg = bil(R, UV[g34])
def eight(mid):
    """the greatest difference, channel by channel, between the read at the place mid and the reads at the gums' and tongue's places now: base colour 3, normal 3, the roughness picture's R and B"""
    return [float(np.abs(Cg - bil(C, mid))[:, c].max()) for c in range(3)] + [float(np.abs(Ng - bil(N, mid))[:, c].max()) for c in range(3)] + [float(np.abs(Rg - bil(R, mid))[:, c].max()) for c in (0, 2)]
print("\"no difference\" below means under %.6f, the arithmetic's own rounding." % EPS)
print("the 16 texels of the corner (x, y: its numbers | points of the file that read it | triangles with a point outside parts 3 and 4 whose grown box covers it | the greatest difference of the eight channels read at its middle):")
for y in range(508, 512):
    row = []
    for x in range(508, 512):
        rd = int(((np.abs(px - (x + 0.5)) < 1) & (np.abs(py - (y + 0.5)) < 1)).sum()); cv = int((oth & (bx0 <= x + 0.5) & (x + 0.5 <= bx1) & (by0 <= y + 0.5) & (y + 0.5 <= by1)).sum()); tv = tuple(int(c) for c in R[y, x])
        d8 = max(eight(np.array([[(x + 0.5) / 512.0, (y + 0.5) / 512.0]], dtype="<f4")))
        row.append("%d, %d: %s | %d | %d | %.6f" % (x, y, tv, rd, cv, d8))
        if tv == val and rd == 0 and cv == 0:
            nfree += 1
            if d8 < EPS: cand.append((x + y, x, y))
    print("    " + "   ".join(row))
print("free by rule (a): %d texels; of them with no difference in the eight channels (the note's narrowing): %d" % (nfree, len(cand)))
if not cand: stop("no texel of the corner is free by the rule (a) with the eight channels as at the gums' place")
_, X, Y = max(cand); newuv = np.array([(X + 0.5) / 512.0, (Y + 0.5) / 512.0], dtype="<f4")
print("X, the texel chosen by rule (a) among %d free: x %d, y %d | its middle as stored: u %.9f, v %.9f" % (len(cand), X, Y, float(newuv[0]), float(newuv[1])))
dc = float(np.abs(bil(C, UV[g34]) - bil(C, newuv[None, :])).max()); dn = float(np.abs(bil(N, UV[g34]) - bil(N, newuv[None, :])).max())
print("read between texels at X's middle against the gums' and tongue's places now, the greatest difference in a channel: the base colour %.3f (at X: %s) | the normal picture %.3f (at X: %s)" % (dc, ", ".join("%.2f" % c for c in bil(C, newuv[None, :])[0]), dn, ", ".join("%.2f" % c for c in bil(N, newuv[None, :])[0])))
e0 = eight(newuv[None, :])
print("the eight channels at X's middle against the gums' and tongue's places now, the greatest difference of each: base colour R %.6f, G %.6f, B %.6f | normal picture R %.6f, G %.6f, B %.6f | the roughness picture's R %.6f, its B (metalness) %.6f" % tuple(e0))
if max(e0) >= EPS or dc > 1 or dn > 1: stop("a channel other than roughness's reads otherwise at X's middle than at the gums' place")
# the copy
U2 = UV.copy(); U2[g34] = newuv; binm = bytearray(binb); binm[uoff:uoff + 8 * n] = U2.astype("<f4").tobytes()
R2 = R.copy(); R2[Y, X, 1] = G95; buf = io.BytesIO(); Image.fromarray(R2).save(buf, format="PNG", optimize=True); png = buf.getvalue()
views = j["bufferViews"]; mo = views[rvi].get("byteOffset", 0); ml = views[rvi]["byteLength"]; end4 = (mo + ml + 3) // 4 * 4; new4 = (len(png) + 3) // 4 * 4; d = new4 - (end4 - mo)
if mo % 4: stop("the roughness picture's view does not begin at a multiple of 4")
for k, w in enumerate(views):
    wo = w.get("byteOffset", 0)
    if k != rvi and not (wo + w["byteLength"] <= mo or wo >= end4): stop("view %d lies across the roughness picture's view" % k)
nb = bytes(binm[:mo]) + png + b"\0" * (new4 - len(png)) + bytes(binm[end4:]); j2 = json.loads(json.dumps(j)); j2["bufferViews"][rvi]["byteLength"] = len(png); moved = 0
for k, w in enumerate(views):
    if k != rvi and w.get("byteOffset", 0) >= end4: j2["bufferViews"][k]["byteOffset"] = w.get("byteOffset", 0) + d; moved += 1
j2["buffers"][0]["byteLength"] = j["buffers"][0]["byteLength"] + d; jt = json.dumps(j2, separators=(",", ":")).encode("utf-8"); jt += b" " * ((4 - len(jt) % 4) % 4)
out = struct.pack("<III", 0x46546C67, 2, 28 + len(jt) + len(nb)) + struct.pack("<II", len(jt), 0x4E4F534A) + jt + struct.pack("<II", len(nb), 0x004E4942) + nb
os.makedirs(OUTD, exist_ok=True)
with open(OUT, "wb") as fh: fh.write(out)
print("the roughness picture stored again: %d B (placed %d B); its view from byte %d; %d views after it move by %d B; the BIN chunk %d B (placed %d B); the JSON chunk %d B (placed %d B)" % (len(png), ml, mo, moved, d, len(nb), len(binb), len(jt), hd[3]))
# read back from the written copy
raw3 = open(OUT, "rb").read(); j3, bin3, hd3 = parse(raw3); diffs = []; walk(j, j3, "", diffs)
allowed = [p_ for p_ in diffs if (p_.startswith("bufferViews.") and p_.split(".")[-1] in ("byteOffset", "byteLength")) or p_ == "buffers.0.byteLength"]
uv_view = a["bufferView"]; eqv = 0; neqv = []
for k, w in enumerate(views):
    if k == rvi: continue
    w3 = j3["bufferViews"][k]; o0 = w.get("byteOffset", 0); o3 = w3.get("byteOffset", 0); b0_ = bytearray(binb[o0:o0 + w["byteLength"]]); b3_ = bytearray(bin3[o3:o3 + w3["byteLength"]])
    if k == uv_view:
        ao = a.get("byteOffset", 0); b0_[ao:ao + 8 * n] = b"\0" * (8 * n)
        if len(b3_) >= ao + 8 * n: b3_[ao:ao + 8 * n] = b"\0" * (8 * n)
    if bytes(b0_) == bytes(b3_): eqv += 1
    else: neqv.append(k)
g2 = M.load(OUT); h2 = g2["head"]
same = bool(np.array_equal(h2["P"], h["P"])) and bool(np.array_equal(h2["T"], h["T"])) and bool(np.array_equal(h2["part"], h["part"])) and h2.get("names") == h.get("names")
r1 = len(diffs) == len(allowed) and not neqv and eqv == len(views) - 1 and same and hd3[0] == hd[0] and hd3[1] == hd[1] and hd3[2] == len(raw3)
print("THE COPY: %s | %d B (the placed file's %d B and %d B more) | sha256 %s" % (OUT, len(raw3), len(raw), len(raw3) - len(raw), sha(raw3)))
print("R1 (JSON fields that differ: %d, of them byteOffset or byteLength of a view or the buffer's byteLength: %d%s | views but the roughness picture's that hold the placed bytes, the head's TEXCOORD_0 left out of its view: %d of %d%s | by the files' own reader points, triangles, parts and shapes' names as placed: %s | the header's length is the file's: %s): %s" % (len(diffs), len(allowed), "" if len(diffs) == len(allowed) else "; others: " + ", ".join(p_ for p_ in diffs if p_ not in allowed), eqv, len(views) - 1, "" if not neqv else "; not: " + ", ".join(str(k) for k in neqv), "YES" if same else "NO", "YES" if hd3[2] == len(raw3) else "NO", "MET" if r1 else "NOT MET"))
v3 = j3["bufferViews"][uv_view]; U3 = np.frombuffer(bin3, "<f4", 2 * n, v3.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(n, 2); U3r = np.asarray(g2["acc"](ai)); ch = (U3 != UV).any(1)
r2 = bool(np.array_equal(ch, g34)) and bool((U3[g34] == newuv).all()) and U3r.shape == U3.shape and bool((U3r == U3).all())
print("R2 (points whose TEXCOORD_0 differs: %d; of parts 3 and 4: %d of %d; of another part: %d | each of parts 3 and 4 holds X's middle: %s | the files' own reader reads the same: %s): %s" % (int(ch.sum()), int((ch & g34).sum()), int(g34.sum()), int((ch & ~g34).sum()), "YES" if bool((U3[g34] == newuv).all()) else "NO", "YES" if U3r.shape == U3.shape and bool((U3r == U3).all()) else "NO", "MET" if r2 else "NOT MET"))
pics_same = 0; pics = 0
for ii, im in enumerate(j["images"]):
    if ii == ri: continue
    pics += 1; w = views[im["bufferView"]]; w3 = j3["bufferViews"][j3["images"][ii]["bufferView"]]
    pics_same += 1 if binb[w.get("byteOffset", 0):w.get("byteOffset", 0) + w["byteLength"]] == bin3[w3.get("byteOffset", 0):w3.get("byteOffset", 0) + w3["byteLength"]] else 0
w3 = j3["bufferViews"][j3["images"][ri]["bufferView"]]; p3 = Image.open(io.BytesIO(bin3[w3.get("byteOffset", 0):w3.get("byteOffset", 0) + w3["byteLength"]])); m3 = p3.mode; R3 = np.asarray(p3.convert("RGB"))
if R3.shape == R.shape:
    dd = (R3 != R); nt = int(dd.any(2).sum()); only = nt == 1 and bool(dd[Y, X, 1]) and not bool(dd[Y, X, 0]) and not bool(dd[Y, X, 2]) and int(R3[Y, X, 1]) == G95
else: nt = -1; only = False
r3 = pics_same == pics and m3 == "RGB" and only
print("R3 (pictures but the roughness picture that hold their placed bytes: %d of %d | the roughness picture decodes to %d x %d, mode %s; texels that differ: %d; the one at X, in G alone, now %s): %s" % (pics_same, pics, R3.shape[1], R3.shape[0], m3, nt, tuple(int(c) for c in R3[Y, X]) if R3.shape == R.shape else "not read", "MET" if r3 else "NOT MET"))
if R3.shape == R.shape:
    ro = bil(R, UV)[:, 1] / 255.0 * rf; rn = bil(R3, U3)[:, 1] / 255.0 * rf; r4 = bool((np.abs(rn[g34] - G95 / 255.0) <= 0.005).all()) and bool(np.array_equal(rn[~g34], ro[~g34]))
    print("R4 (roughness read between texels at each point, least, middle, greatest: part 4 placed %s, the copy %s | part 3 placed %s, the copy %s | every other point of the head as placed to the last digit: %s, the greatest difference %.6f over %d points): %s" % (s3(ro[part == 4]), s3(rn[part == 4]), s3(ro[part == 3]), s3(rn[part == 3]), "YES" if bool(np.array_equal(rn[~g34], ro[~g34])) else "NO", float(np.abs(rn[~g34] - ro[~g34]).max()), int((~g34).sum()), "MET" if r4 else "NOT MET"))
    A0 = np.hstack([bil(C, UV), bil(N, UV), bil(R, UV)]); A3 = np.hstack([bil(C, U3), bil(N, U3), bil(R3, U3)]); rows_same = (A0 == A3).all(1); uv_same = (U3 == UV).all(1); r6 = True; txt = []
    for q in (1, 2, 5):
        mq = part == q; r6 = r6 and bool(uv_same[mq].all()) and bool(rows_same[mq].all())
        txt.append("%d %s: %d points, %d hold their placed TEXCOORD_0, %d read the placed nine numbers" % (q, name_of.get(q, "no name"), int(mq.sum()), int((uv_same & mq).sum()), int((rows_same & mq).sum())))
    print("R6, the note's (c) (the teeth and the lining, read between texels in the copy: base colour 3, normal 3, the roughness picture's R, G and B, to the last digit): %s | of the head's %d points outside parts 3 and 4, %d read the placed nine numbers: %s" % ("; ".join(txt), int((~g34).sum()), int((rows_same & ~g34).sum()), "MET" if r6 else "NOT MET"))
    e8 = [float(np.abs(bil(C, U3[g34]) - Cg)[:, c].max()) for c in range(3)] + [float(np.abs(bil(N, U3[g34]) - Ng)[:, c].max()) for c in range(3)] + [float(np.abs(bil(R3, U3[g34]) - Rg)[:, c].max()) for c in (0, 2)]
    mf = float(pbr.get("metallicFactor", 1.0)); G3 = bil(R3, U3[g34]); r7 = max(e8) < EPS
    print("R7, the note's (b) (the copy's gums' and tongue's points, read between texels at their new place against their placed place, the greatest difference of each channel: base colour R %.6f, G %.6f, B %.6f | normal picture R %.6f, G %.6f, B %.6f | the roughness picture's R %.6f, its B %.6f | no difference in the eight" % tuple(e8) + " | metalness there (factor %.3f times B/255), least, middle, greatest: %s | the roughness picture's G there: %s | the base colour there: %s | the normal picture there: %s): %s" % (mf, s3(G3[:, 2] / 255.0 * mf), s3(G3[:, 1], "%.4f"), ", ".join("%.2f" % c for c in bil(C, U3[g34])[0]), ", ".join("%.2f" % c for c in bil(N, U3[g34])[0]), "MET" if r7 else "NOT MET"))
else: r4 = r6 = r7 = False; print("R4, R6, R7: NOT READ, the picture's size is not the placed one's: NOT MET")
sha1 = sha(open(SRC, "rb").read()); st = subprocess.run(["git", "status", "--short"], capture_output=True, text=True).stdout.count("\n"); r5 = sha1 == sha0 and st == 0
print("R5 (after: the placed film file's sha256 as before: %s; the clone's status lines: %d): %s" % ("YES" if sha1 == sha0 else "NO", st, "MET" if r5 else "NOT MET"))
print("NOT READ by this make: that the page reads the picture's own texel where a triangle's three corners hold one place (by file the sampler's filters are 9729 and 9987).")
print("THE FORECAST, line by line:")
print("    the gums', tongue's, teeth's and lining's points hold one place, in the corner patch: %s" % ("HELD" if one_place else "NOT HELD"))
print("    R1 to R5 MET: %s" % ("HELD" if r1 and r2 and r3 and r4 and r5 else "NOT HELD"))
print("    R6 and R7, the note's, MET: %s%s" % ("HELD" if r6 and r7 else "NOT HELD", "" if r7 else " | THE READBACK DIFFERS IN MORE THAN ROUGHNESS: by the lead's B7217 (b) NO START; a mail."))
print("ended in %.1f s. ONE file was written, %s; it is not committed; nothing is placed." % (time.time() - t00, OUT))

#!/usr/bin/env python3
"""paint99.py (BARS_f99.md beside this file, pushed before this tool): VT99f's ONE build. A copy of the base film file with (a) the red, green, blue bytes of
COLOR_0 on the side rows brought to the nearest edge of the range, (b) the z float of POSITION on the nick rows set back by the least step of the ladder at which
every cell of the two triangles that lies over the tongue's skin stands behindMm or more behind it (the lay's own posed points and camera, the widest speech,
close). Prints the read, the ladder, then (T3) by bytes.   python3 paint99.py <recipe json>"""
import sys, os, json, struct, math, hashlib, numpy as np
rc = json.load(open(sys.argv[1])); src = rc["base"].split()[1]; out = rc["out"]; srows = rc["sideRows"]; nrows = rc["nickRows"]; two = rc["nickTriangles"]; lo = np.array(rc["rangeLeast"]); hi = np.array(rc["rangeGreatest"])
b = open(src, "rb").read(); sha = hashlib.sha256(b).hexdigest(); assert sha.startswith(rc["baseSha256"]), f"the base reads {sha[:8]}"
n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o0 = 20 + n + 8; bn = b[o0:]
mi = [i for i, x in enumerate(j["meshes"]) if x.get("name") == "head"][0]; pr = j["meshes"][mi]["primitives"][0]
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; dt = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]; nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    assert not v.get("byteStride"); off = v.get("byteOffset", 0) + a.get("byteOffset", 0); return np.frombuffer(bn, dt, count=a["count"] * nc, offset=off).reshape(-1, nc), a, off
C, ca, coff = acc(pr["attributes"]["COLOR_0"]); assert ca["componentType"] == 5121 and ca["type"] == "VEC4" and ca.get("normalized"), ca
Pf, pa, poff = acc(pr["attributes"]["POSITION"]); assert pa["componentType"] == 5126 and pa["type"] == "VEC3", pa
print(f"paint99.py: the base {src}: sha256 {sha}, {len(b)} B; COLOR_0 8-bit, 4 a row, at byte {o0 + coff}; POSITION 32-bit float, 3 a row, at byte {o0 + poff}; {len(C)} rows")
# the lay's own posed points and camera (bar4s.py's head, run as it stands, on the base file)
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}; keep = sys.argv
sys.argv = ["bar4s.py", "x", src, "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", "/dev/shm/mi/lit/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns); sys.argv = keep
T = ns["T"]; kind = ns["kind"]; P = ns["P"]; Mw = ns["Mw"]; f, r, u, eye = ns["f"], ns["r"], ns["u"], ns["eye"]; box = (300, 330, 980, 719); S = 4; x0, y0 = box[0], box[1]; Hb, Wb = (box[3] - y0 + 1) * S, (box[2] - x0 + 1) * S
assert sorted(set(T[rc["sideTriangles"]].ravel().tolist())) == sorted(srows) and sorted(set(T[two].ravel().tolist())) == sorted(nrows), "the rows are not the triangles' rows"
assert np.abs(P[nrows] - Pf[nrows]).max() < 0.05, "the posed points are not in the file's unit (metres)"
def raster(Pw, tris):
    v = Pw - eye; Z = v @ f; t = math.tan(math.radians(13.3) / 2); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S; Y = (1 - v @ u / Z / t) / 2 * 720 * S - y0 * S; zb = np.full((Hb, Wb), 1e9)
    for ti in tris:
        A, B, Cc = T[ti]; xs = X[[A, B, Cc]]; ys = Y[[A, B, Cc]]; xa = max(int(np.floor(xs.min())), 0); xb = min(int(np.ceil(xs.max())), Wb - 1); ya = max(int(np.floor(ys.min())), 0); yb = min(int(np.ceil(ys.max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[B] - Y[Cc]) * (X[A] - X[Cc]) + (X[Cc] - X[B]) * (Y[A] - Y[Cc])
        if abs(den) < 1e-12 or den >= 0: continue  # as the lay: a part of the mouth's inside is drawn by its front alone
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[B] - Y[Cc]) * (px - X[Cc]) + (X[Cc] - X[B]) * (py - Y[Cc])) / den; lb = ((Y[Cc] - Y[A]) * (px - X[Cc]) + (X[A] - X[Cc]) * (py - Y[Cc])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[A] + lb / Z[B] + lc / Z[Cc]); ins = (la >= 0) & (lb >= 0) & (lc >= 0); sl = (slice(ya, yb + 1), slice(xa, xb + 1)); m = ins & (z < zb[sl]); zb[sl][m] = z[m]
    return zb
world = lambda Q: Q @ Mw[:3, :3].T + Mw[:3, 3]; zt = raster(world(P), np.where(kind == 5)[0]); z0 = raster(world(P), two); both = (z0 < 1e8) & (zt < 1e8)
print(f"the two triangles {two} (rows {nrows}): cells by their own draw {int((z0 < 1e8).sum())}; of them over the tongue's skin {int(both.sum())}; today the two stand BEFORE the tongue's skin on {int((both & (z0 < zt)).sum())} of those cells (by {((zt - z0)[both & (z0 < zt)] * 1000).max():.3f} mm at most); one mm of the head's own z is {abs(float(f @ Mw[:3, 2])):.3f} mm of depth")
step = None
for d in rc["ladderMm"]:
    P2 = P.copy(); P2[nrows, 2] -= d / 1000.0; z2 = raster(world(P2), two); bo = (z2 < 1e8) & (zt < 1e8); gap = (z2 - zt)[bo] * 1000; ok = bool(bo.any()) and gap.min() >= rc["behindMm"]
    print(f"   the ladder, {d} mm back: cells of the two over the tongue's skin {int(bo.sum())}; the least the two stand behind it {gap.min():.3f} mm ({rc['behindMm']} asked); cells still before it {int((gap < 0).sum())}: {'HOLDS' if ok else 'no'}")
    if ok: step = d; break
if step is None: print("no step on the ladder: NO BUILD"); sys.exit(7)
print(f"THE STEP TAKEN: {step} mm straight back along the head's own z on rows {nrows}")
nb = bytearray(b); allowed = set()
print("part one, the side rows' stored colour before -> after: ", end="")
for i in srows:
    new = np.clip(C[i, :3].astype(int), lo, hi); p = o0 + coff + 4 * i; nb[p:p + 3] = bytes(int(x) for x in new); allowed |= {p, p + 1, p + 2}; print(f"{i} {C[i, :3].tolist()} -> {new.tolist()}", end="; ")
print("\npart two, the nick rows' z in the file (m) before -> after: ", end="")
for i in nrows:
    z = np.float32(np.float32(Pf[i, 2]) - np.float32(step / 1000.0)); p = o0 + poff + 12 * i + 8; nb[p:p + 4] = struct.pack("<f", float(z)); allowed |= {p, p + 1, p + 2, p + 3}; print(f"{i} {Pf[i, 2]:.7f} -> {z:.7f} ({(float(Pf[i, 2]) - float(z)) * 1000:.4f} mm)", end="; ")
    assert pa["min"][2] <= float(z) <= pa["max"][2], "outside POSITION's least..greatest"
print(f"\nPOSITION's least..greatest z as the file's words give them: {pa['min'][2]:.4f}..{pa['max'][2]:.4f}: the new z inside")
os.makedirs(os.path.dirname(out), exist_ok=True); assert not os.path.exists(out), "the out file is there already: one build"
open(out, "wb").write(nb); a = np.frombuffer(b, "u1"); c = np.frombuffer(open(out, "rb").read(), "u1"); d = np.where(a != c)[0] if len(a) == len(c) else None
ok = d is not None and all(int(x) in allowed for x in d)
print(f"the out file {out}: sha256 {hashlib.sha256(bytes(nb)).hexdigest()}, {len(nb)} B")
print(f"(T3) the same length: {'yes' if d is not None else 'NO'}; bytes that differ {len(d) if d is not None else 'n/a'}: colour bytes of the 5 side rows {sum(o0 + coff <= int(x) < o0 + coff + 4 * len(C) for x in d)} (15 at most), z bytes of the 4 nick rows {sum(o0 + poff <= int(x) < o0 + poff + 12 * len(Pf) for x in d)} (16 at most); outside the bytes named {sum(int(x) not in allowed for x in d)}: {'MET' if ok else 'NOT MET'}")
sys.exit(0 if ok else 8)

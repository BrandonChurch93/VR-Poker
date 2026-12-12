#!/usr/bin/env python3
# px5_b6832.py (B6832 (2)), by sum, no page, no draw, no make; WAYS_b6832.md pushed first. For the five px (the four of read K at frame 46 and
# (472, 535) of the seat's own eye at frame 20), at the px's centre and at the four sample places (the page holds 4 samples a px, MEASURED in
# b6697; the four places are r2's own, MADE, not read from the page):
#   - whether the nearest skin face there, of any facing, faces the eye; and the nearest skin face that does;
#   - whether the place lies inside that face (how many px from its outline; how thin the face is) or inside no facing skin face, in which case
#     the nearest facing skin face by outline and its plane's depth carried to the place;
#   - the px's own part there: its nearest facing face, and the named triangle's plane, in mm behind (-) or before (+) the nearest facing skin.
# Then by file: what the head's file says of its materials; which lines of the tip's src under src/faces and src/scenes/vince name side, depth
# write, depth test, alpha test, alpha hash or transparent; and the '#define' lines of b6697's pushed headFragment.glsl for the alpha names.
# The lay is px20_b6803.py's, its lines from `import json, struct` to `cr = lambda` as they stand there. Frame 46: the probe's matrixWorld and
# weights (b6537; MEASURED in B6803 (2) as the page's own). Frame 20: the page's own (frame20_head.json of B6803 (2)).
import json, struct, math, numpy as np
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; W = 1080; MISS = 1.21; GREAT = 5.39
CELLS = [("c2_seat_r20", 504, 545, 3990, 1755, 1744), ("c3_seat_l20", 497, 527, 1535, 68, 1712), ("c3_seat_l20", 502, 562, 2556, 122, 120),
         ("c3_seat_l20", 528, 556, 1559, 1784, 1757), ("c3_seat_l20", 529, 526, 2554, 49, 75), ("c4_draws_seat", 540, 566, 1566, 1790, 1695)]
PN = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
r74 = json.load(open("/dev/shm/mi/b6374/draw/print.json")); pr = json.load(open("/dev/shm/mi/b6537/draw/probe.json"))
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a:
        sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0))
        out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out
d = [x for x in pr["draws"] if x["name"] == "head"][0]; m = [x for x in j["meshes"] if x.get("name") == "head"][0]; p = m["primitives"][0]
R32 = acc(p["attributes"]["POSITION"], 3); R0 = R32.astype(float); TR = acc(p["indices"], 1).ravel().astype(np.int64).reshape(-1, 3); assert len(R0) == d["points"]
M = np.array(d["matrixWorld"], float).reshape(4, 4).T; names = m["extras"]["targetNames"]; MOVE = np.zeros_like(R0); used = 0
for k, tg in enumerate(p["targets"]):
    w = float(d["weights"].get(names[k], 0.0))
    if w != 0: MOVE += acc(tg["POSITION"], 3).astype(float) * w; used += 1
part = np.rint(acc(p["attributes"]["_PART"], 1).ravel()).astype(int)
tp = np.where((part[TR[:, 0]] == part[TR[:, 1]]) & (part[TR[:, 1]] == part[TR[:, 2]]), part[TR[:, 0]], -2); KIND = np.array([PN.get(int(k), "mixed") for k in tp]); SKIN = tp == 0
V = (R0 + MOVE) @ M[:3, :3].T + M[:3, 3]; A, B, C = V[TR[:, 0]], V[TR[:, 1]], V[TR[:, 2]]; NRM = np.cross(B - A, C - A); det = float(np.linalg.det(M[:3, :3])); sgn = 1.0 if det > 0 else -1.0
NEAR = 0.05; RAD = 8.0; TOUCH = 0.71
PARTOF = {(504, 545): 5, (497, 527): 5, (502, 562): 5, (528, 556): 2, (529, 526): 1, (540, 566): 2}
SUB = [("the px's middle", .5, .5), ("place a", .375, .125), ("place b", .875, .375), ("place c", .125, .625), ("place d", .625, .875)]
AIM = np.array(r74["setup"]["aim"], float); T70 = math.tan(math.radians(70) / 2); E1 = B - A; E2 = C - A
def cam(eye): f = AIM - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); return f, r, np.cross(r, f)
def ray(f, r, u, X, Y): return f + r * (T70 * (2 * X / W - 1)) + u * (T70 * (1 - 2 * Y / W))
def hits(eye, d):
    pv = np.cross(d, E2); det = (E1 * pv).sum(1); ok = np.abs(det) > 1e-18; inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
    tv = eye - A; uu = (tv * pv).sum(1) * inv; qv = np.cross(tv, E1); vv = (qv @ d) * inv; s = (E2 * qv).sum(1) * inv
    return ok & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (s > NEAR), s
def proj(eye, f, r, u, X): v = X - eye; z = v @ f; return np.stack([W / 2 * (1 + (v @ r) / (z * T70)), W / 2 * (1 - (v @ u) / (z * T70))], 1), z
def segd(p, a, b): ab = b - a; t = np.clip(((p - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-30), 0, 1); return np.linalg.norm(a + ab * t[:, None] - p, axis=1)
cr = lambda a, b: a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]

# ---- B6832 (2)'s own lines ----
import glob, os, re, subprocess
def say(s): print("px5_b6832.py | " + s)
def plane(eye, dv, t): dn = float(dv @ NRM[t]); return float(((A[t] - eye) @ NRM[t]) / dn) if abs(dn) > 1e-30 else float("nan")
H20 = json.load(open("/dev/shm/mi/b6803/draw2/frame20_head.json")); M46 = M; M20 = np.array(H20["matrixWorld"], float).reshape(4, 4).T
SETS = {46: (M46, d["weights"]), 20: (M20, H20["weights"])}
EYES = {c["key"]: np.array(c["eye"], float) for c in r74["cells"]}
PXS = [("c2_seat_r20", 504, 545, 9462, 5, 46), ("c3_seat_l20", 497, 527, 8765, 5, 46), ("c3_seat_l20", 502, 562, 8772, 5, 46), ("c3_seat_l20", 528, 556, 11358, 2, 46), ("c1_seat", 472, 535, None, 5, 20)]
def setlay(fr):
    global V, A, B, C, NRM, E1, E2, sgn
    Mx, wts = SETS[fr]; mv = np.zeros_like(R0); n = 0
    for k, tg in enumerate(p["targets"]):
        w = float(wts.get(names[k], 0.0))
        if w != 0: mv += acc(tg["POSITION"], 3).astype(float) * w; n += 1
    V = (R0 + mv) @ Mx[:3, :3].T + Mx[:3, 3]; A, B, C = V[TR[:, 0]], V[TR[:, 1]], V[TR[:, 2]]; NRM = np.cross(B - A, C - A); E1 = B - A; E2 = C - A
    sgn = 1.0 if float(np.linalg.det(Mx[:3, :3])) > 0 else -1.0; return n
def outline(eye, f, r, u, t, X, Y):
    q, _ = proj(eye, f, r, u, np.stack([A[t], B[t], C[t]])); pt = np.array([[X, Y]]); dist = float(segd(pt, q, q[[1, 2, 0]]).min())
    side = np.linalg.norm(q - q[[1, 2, 0]], axis=1); area = abs(float((q[1] - q[0])[0] * (q[2] - q[0])[1] - (q[1] - q[0])[1] * (q[2] - q[0])[0])) / 2
    return dist, 2 * area / float(side.max()), float(side.max())
yn = lambda b: "yes" if b else "no"; mmw = lambda x: f"{abs(x):.2f} mm {'behind' if x < 0 else 'before'}"
tot = {"anyfaces": 0, "inside": 0, "n": 0}
for cell, PX, PY, tri, pc, fr in PXS:
    used = setlay(fr); eye = EYES[cell]; f, r, u = cam(eye); F = ((NRM * (eye - A)).sum(1) * sgn) > 0
    say(f"PX ({PX}, {PY}) at {cell.split('_')[0]}, frame {fr} (shapes moved {used}); its part: {PN[pc]}" + (f"; the named triangle {tri} ({KIND[tri]}), facing the eye: {yn(F[tri])}" if tri is not None else "; no named triangle"))
    for nm, sx, sy in SUB:
        X, Y = PX + sx, PY + sy; dv = ray(f, r, u, X, Y); hh, s = hits(eye, dv)
        sk = np.where(hh & SKIN)[0]; skF = np.where(hh & SKIN & F)[0]; pt = np.where(hh & F & (tp == pc))[0]
        t_any = int(sk[np.argmin(s[sk])]) if len(sk) else None; t_fac = int(skF[np.argmin(s[skF])]) if len(skF) else None
        txt = f"  {nm} ({X:.3f}, {Y:.3f}): skin faces the ray crosses {len(sk)}, of them facing the eye {len(skF)}; "
        txt += (f"the nearest skin face of any facing: {t_any} at {s[t_any]:.6f} m, facing the eye: {yn(F[t_any])}; " if t_any is not None else "no skin face of any facing holds the place; ")
        if t_fac is not None:
            dist, thin, longest = outline(eye, f, r, u, t_fac, X, Y); zs = float(s[t_fac])
            txt += f"the nearest facing skin face: {t_fac} at {zs:.6f} m; the place lies INSIDE it, {dist:.3f} px from its outline (the face: least height {thin:.3f} px, longest side {longest:.2f} px); "
        else:
            cand = np.where(SKIN & F)[0]; qa, za = proj(eye, f, r, u, A[cand]); qb, _ = proj(eye, f, r, u, B[cand]); qc, _ = proj(eye, f, r, u, C[cand]); pp = np.array([[X, Y]])
            dd = np.minimum(np.minimum(segd(pp, qa, qb), segd(pp, qb, qc)), segd(pp, qc, qa)); dd = np.where(za > NEAR, dd, np.inf); k = int(np.argmin(dd)); t_n = int(cand[k]); zs = plane(eye, dv, t_n)
            txt += f"the place lies inside NO facing skin face; the nearest by outline: {t_n}, {float(dd[k]):.3f} px away, its plane carried to the place {zs:.6f} m (ONLY ITS PLANE covers the place); "
        if nm == "the px's middle":
            tot["n"] += 1; tot["anyfaces"] += 1 if (t_any is not None and F[t_any]) else 0; tot["inside"] += 1 if t_fac is not None else 0
        if len(pt):
            t_p = int(pt[np.argmin(s[pt])]); txt += f"{PN[pc]} faces facing the eye that hold the place {len(pt)}, the nearest {t_p} at {s[t_p]:.6f} m, {mmw((zs - float(s[t_p])) * 1000)} the skin there; "
        else:
            txt += f"no facing {PN[pc]} face holds the place; "
        if tri is not None:
            zt = plane(eye, dv, tri); txt += f"the named triangle {tri} holds the place: {yn(hh[tri])}; its plane carried there {zt:.6f} m, {mmw((zs - zt) * 1000)} the skin there"
        say(txt)
say(f"AT THE PX'S MIDDLE, of {tot['n']} px: the nearest skin face of any facing faces the eye at {tot['anyfaces']}; the middle lies inside a facing skin face at {tot['inside']}")

# ---- the materials, by file ----
mats = j.get("materials", [])
say(f"the head's file ({GLB.split('/')[-1]}): materials {len(mats)}; meshes {[(x.get('name'), [q.get('material') for q in x['primitives']]) for x in j['meshes']]}")
for i, mt in enumerate(mats):
    pb = mt.get("pbrMetallicRoughness", {})
    say(f"  material {i} '{mt.get('name')}': doubleSided {mt.get('doubleSided', 'not set')}; alphaMode {mt.get('alphaMode', 'not set')}; alphaCutoff {mt.get('alphaCutoff', 'not set')}; baseColorFactor {pb.get('baseColorFactor', 'not set')}; "
        f"baseColorTexture {'set' if 'baseColorTexture' in pb else 'not set'}; extensions {sorted(mt.get('extensions', {})) or 'none'}; keys {sorted(mt)}")
say(f"the mesh head: lists of triangles {len(m['primitives'])}; its material: {p.get('material')} ('{mats[p['material']].get('name') if p.get('material') is not None else None}'); the skin, the lining and the lower teeth are parts of that one list (_PART): "
    f"triangles of skin {int((tp == 0).sum())}, of lining {int((tp == 5).sum())}, of lower teeth {int((tp == 2).sum())}")
say("depth write and depth test are not things a glTF file says; MEASURED on the page at the head's draw at frame 46 (read K, 2 cameras; b6697, 3 cameras; WHY_b6777.md): depthTest true, LEQUAL, depthWrite true, cull BACK, front CCW, BLEND False, alpha to coverage False, samples 4")
# ---- the tip's src, by file (read, not changed) ----
TIP = "0743e0b4e5e8990add0835022de9bcdd1b7c9ec5"; PAT = r"depthWrite|depthTest|alphaTest|alphaHash|transparent|DoubleSide|BackSide|FrontSide|\.side\b"
for path in ("src/faces", "src/scenes/vince"):
    g = subprocess.run(["git", "-C", "/dev/shm/c79", "grep", "-n", "-E", PAT, TIP, "--", path], capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH="1"))
    ls = [l.split(":", 1)[1] for l in g.stdout.splitlines()]; files = {}
    for l in ls: files[l.split(":")[0]] = files.get(l.split(":")[0], 0) + 1
    say(f"the tip's {path}: lines that name side, depth write, depth test, alpha test, alpha hash or transparent: {len(ls)} in {len(files)} file(s): {files}; git's exit {g.returncode}{'; ' + g.stderr.strip()[:200] if g.stderr.strip() else ''}")
    for l in ls[:40]: say("    " + l[:230])
    if len(ls) > 40: say(f"    and {len(ls) - 40} more, not printed")
# ---- the head's fragment program as the page compiled it in b6697 ----
here = os.path.dirname(os.path.abspath(__file__))
def defs(L, nm): return sum(1 for l in L if re.match(r"\s*#define\s+" + nm + r"\b", l))
for g in sorted(glob.glob(os.path.join(here, "..", "b6697", "**", "headFragment.glsl"), recursive=True)):
    L = open(g, encoding="utf-8").read().split("\n")
    say(f"{os.path.relpath(g, os.path.join(here, '..'))} ({len(L)} lines): lines that are '#define NAME' for: " + ", ".join(f"{nm} {defs(L, nm)}" for nm in ("USE_ALPHAHASH", "USE_ALPHATEST", "ALPHA_TO_COVERAGE", "OPAQUE", "DOUBLE_SIDED", "FLIP_SIDED", "USE_TRANSMISSION", "DITHERING")))

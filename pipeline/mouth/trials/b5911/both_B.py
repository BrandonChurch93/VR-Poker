#!/usr/bin/env python3
"""both_B.py (B5911 (3); WORDS_b5911.md pushed first): ONE lay: file B (e46e8164, the joiner's top d3a519d4's film file) at the laugh's peak with the
lay's rule OFF (a triangle that is not skin and is turned from the eye drawn as if turned to it), from E0 alone. bar4s.py's own head and draw, 13.3
degrees, 16 cells a px, the aim (-0.859, 1.23, 0), both102.py's box x 300..980, y 130..719. One exec, one draw; no file changed; keeps
/dev/shm/mi/b5911/both_B.npz for a painting of this lay's own cells."""
import sys, math, hashlib, shutil, numpy as np
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 130, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1; GLB = "/dev/shm/mi/v79/in/vince-head.film.glb"
E0 = np.array([0, 1.25, 0.898])
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
R1 = "        if back and not skinT[ti]: continue\n"; R2 = "        if back:\n"; assert HEAD.count(R1) == 1 and HEAD.count(R2) == 1
OFF = HEAD.replace(KEY, "eye = np.array(EYE_, float);").replace(R1, "").replace(R2, "        if back and skinT[ti]:\n")
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
sha = hashlib.sha256(open(GLB, "rb").read()).hexdigest(); c0 = sha.startswith("e46e8164da9b7d0c"); print(f"both_B.py: file B sha256 {sha[:16]} (e46e8164da9b7d0c): {'MET' if c0 else 'NOT MET'}; root {shutil.disk_usage('/').free // 2**20} MB, shared memory {shutil.disk_usage('/dev/shm').free // 2**20} MB", flush=True)
if not c0: print("both_B.py: a check NOT MET: no lay is made"); sys.exit(0)
n = {"EYE_": E0}; sys.argv = ["bar4s.py", "x", GLB, f"{VH}/page_weights.laugh.film.placed.json", f"{LIT}/shares_cull/laugh.film.placed.npz", "asthestill"]; exec(OFF, n)
T, kind, KN, insideT, seamT = n["T"], n["kind"], n["KN"], n["insideT"], n["seamT"]; got = (len(n["part"]), len(T), int(insideT.sum()), int(seamT.sum()), int((kind == 6).sum())); c1 = got == (28273, 50600, 11515, 148, 4104)
print(f"both_B.py: the head laid: rows, triangles, the mouth's inside, the seam, lining {got} (tri102.out: 28273, 50600, 11515, 148, 4104): {'MET' if c1 else 'NOT MET'}", flush=True)
K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & insideT[tq]; seam = (tid >= 0) & seamT[tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); sthr = seam & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
pc = px(piece); ys, xs = np.where(pc); cutb = bool(len(ys)) and (xs.min() == 0 or xs.max() == W - 1 or ys.min() == 0 or ys.max() == H - 1); print(f"both_B.py: the mouth's inside in the box: {int(pc.sum())} px, x {BOX[0] + xs.min()}..{BOX[0] + xs.max()}, y {BOX[1] + ys.min()}..{BOX[1] + ys.max()}; not cut by the box: {'MET' if not cutb else 'NOT MET'}")
np.savez_compressed("/dev/shm/mi/b5911/both_B.npz", K=K.astype(np.int8), thr=np.packbits(thr), sthr=np.packbits(sthr), shape=np.array(thr.shape), box=np.array(BOX), S=S)
if not (c1 and not cutb): print("both_B.py: a check NOT MET: the read is void; nothing is said from the lay; no second lay"); sys.exit(0)
t = math.tan(math.radians(13.3) / 2); v, Z = n["v"], n["Z"]; X = (v @ n["r"] / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S; Y = (1 - v @ n["u"] / Z / t) / 2 * 720 * S; a, b, c = T[:, 0], T[:, 1], T[:, 2]; backT = ((Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])) >= 0
lin = thr & (K == 6); linb = lin & backT[tq]; ty, tx = np.where(px(thr)); where = lambda m: (lambda yy, xx: f"x {BOX[0] + xx.min()}..{BOX[0] + xx.max()}, y {BOX[1] + yy.min()}..{BOX[1] + yy.max()}" if len(yy) else "nowhere")(*np.where(px(m)))
print(f"both_B.py: the laugh's peak, E0, rule off, file B: THROUGH {int(px(thr).sum())} px, {int(thr.sum())} cells ({where(thr)}); by part, cells: " + (", ".join(f"{KN[q]} {int((K[thr] == q).sum())}" for q in np.unique(K[thr])) if thr.any() else "none"))
print(f"both_B.py: THE COUNT ASKED: px where the LINING comes through the showing skin: {int(px(lin).sum())} px, {int(lin.sum())} cells ({where(lin)}); of those cells, of a triangle turned from the eye (the lining's outer side; the rule on does not draw it) {int(linb.sum())} cells on {int(px(linb).sum())} px; turned to the eye {int((lin & ~backT[tq]).sum())} cells on {int(px(lin & ~backT[tq]).sum())} px")
tt, cnt = np.unique(tid[lin], return_counts=True); o = np.argsort(-cnt)
if len(tt): L = np.linalg.norm(n["Pw"][T[tt]] - n["Pw"][T[tt]][:, [1, 2, 0]], axis=2) * 1000.0; print(f"both_B.py: lining triangles that come through: {len(tt)}; the ten with the most cells: {[(int(tt[k]), int(cnt[k])) for k in o[:10]]}; their sides (mm): least {L.min():.2f}, middle {np.median(L):.2f}, greatest {L.max():.2f}; how far before the skin the lining cells stand (mm): least {((zs - zf)[lin] * 1000).min():.2f}, middle {np.median((zs - zf)[lin] * 1000):.2f}, greatest {((zs - zf)[lin] * 1000).max():.2f}")
print(f"both_B.py: the seam with showing skin behind it (the join; not counted as through): {int(px(sthr).sum())} px, {int(sthr.sum())} cells ({where(sthr)}); PAST BACK {int(px(pb).sum())} px")
print("both_B.py: set beside, from both102.out: the carried VT102f, the same eye, pose, box and rule off: THROUGH 13241 px, 205417 cells")
print("both_B.py: ONE lay, by sum alone; no still, no draw in a browser; nothing built, placed, named or mended; no second lay")

#!/usr/bin/env python3
"""triA.py (b5796/WORDS_triA.md): file A, main's film head (blob fde4464d, sha256 51a5f218), at the laugh's peak from L20, at the line's place. By
files and the lay alone: no draw, no build, no file changed; ONE run. The lay is bar4s.py's own head and draw with one change: a missing
"skinBehindTheLips" note is taken as an empty list (all skin counts as showing skin). Bar (A0): WORDS_triA.md.
Kept for a picture, in shared memory alone: /dev/shm/mi/b5796/triA.npz."""
import sys, json, struct, hashlib, traceback, numpy as np
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 330, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1
VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; FA = "/dev/shm/mi/b5796/main.film.glb"; POSE = f"{VH}/page_weights.laugh.film.placed.json"
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R_ = np.cross(F, [0, 1, 0]); R_ /= np.linalg.norm(R_); L20 = E0 - 0.20 * R_
LINE = (771, 420, 793, 464); PIC = (741, 400, 823, 484); TRI = 43156
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
NOTE = 'behind[h["node"]["extras"]["skinBehindTheLips"]] = True'; assert HEAD.count(NOTE) == 1
HEAD = HEAD.replace(KEY, "eye = np.array(EYE_, float);").replace(NOTE, 'behind[np.array(h["node"]["extras"].get("skinBehindTheLips", []), int)] = True')
def lay(glb):
    n = {"EYE_": L20}; sys.argv = ["bar4s.py", "x", glb, POSE, "none", "asthestill"]; exec(HEAD, n); return n
def px(m): return m.reshape(m.shape[0] // S, S, m.shape[1] // S, S).any(axis=(1, 3))
def cut(m, b): return m[(b[1] - BOX[1]) * S:(b[3] - BOX[1] + 1) * S, (b[0] - BOX[0]) * S:(b[2] - BOX[0] + 1) * S]
def read(n):
    K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; seam = (tid >= 0) & n["seamT"][tq]
    return K, tid, zf, zs, piece & (zs < 1e8) & (zs - zf <= 0.015), seam & (zs < 1e8) & (zs - zf <= 0.015)
def where(m): ys, xs = np.where(px(m)); return f"x {BOX[0] + xs.min()}..{BOX[0] + xs.max()}, y {BOX[1] + ys.min()}..{BOX[1] + ys.max()}" if len(ys) else "nowhere"
for nm, p in (("VT102f", VT), ("file A", FA)): print(f"triA.py: {nm} sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]}")
keep = {}
n = lay(VT); K, tid, zf, zs, thr, sthr = read(n); tris = sorted(set(int(q) for q in tid[thr])); a0 = int(px(thr).sum()) == 31 and int(thr.sum()) == 138 and tris == [TRI]
print(f"triA.py: (A0) VT102f from L20 by this tool: THROUGH on 31 px, 138 cells, all on lining triangle {TRI} ({int(px(thr).sum())} px, {int(thr.sum())} cells, {where(thr)}, triangles {tris}): {'MET' if a0 else 'NOT MET'}")
if not a0: print("triA.py: (A0) NOT MET: nothing else is judged"); sys.exit(0)
rows = [int(q) for q in n["T"][TRI]]; restT = n["R"][rows].copy(); posT = n["Pw"][rows] * 1000.0
# ---- what file A itself carries (the glb's own JSON, read as text)
try:
    b = open(FA, "rb").read(); jl = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + jl]); found = False
    for nd in J.get("nodes", []):
        ex = nd.get("extras") or {}
        if "partNumbers" in ex or "mesh" in nd: print(f"   file A: node '{nd.get('name')}': notes {sorted(ex.keys())}" + (f"; partNumbers {ex['partNumbers']}" if "partNumbers" in ex else "")); found = found or "partNumbers" in ex
    print(f"   file A: a node with the parts' numbers: {'found' if found else 'NOT found'}")
except Exception as e: print(f"   file A: its notes NOT READ: {type(e).__name__}: {e}")
# ---- the lay of file A from L20
try:
    m = lay(FA); KN = m["KN"]; T, kind, part, Rb = m["T"], m["kind"], m["part"], m["R"]; nb = {v: k for k, v in m["num"].items()}
    print(f"   file A: {len(part)} rows, {len(T)} triangles; skin behind the lips by its note: {int(m['behind'].sum())} rows (none: all skin counts as showing skin); the mouth's inside {int(m['insideT'].sum())} triangles, the seam {int(m['seamT'].sum())}; by kind: " + ", ".join(f"{KN[k]} {int((kind == k).sum())}" for k in range(8)))
    K1, tid1, zf1, zs1, thr1, sthr1 = read(m); tl, sl = cut(thr1, LINE), cut(sthr1, LINE); dl = cut((zs1 - zf1) * 1000.0, LINE); tidl = cut(tid1, LINE); Kl = cut(K1, LINE)
    print(f"   from L20, the line's place x {LINE[0]}..{LINE[2]}, y {LINE[1]}..{LINE[3]}: THROUGH on {int(px(tl).sum())} px, {int(tl.sum())} cells" + ("; by part: " + ", ".join(f"{KN[q]} {int((Kl[tl] == q).sum())}" for q in np.unique(Kl[tl])) + f"; before the skin by {dl[tl].min():.2f} to {dl[tl].max():.2f} mm" if tl.any() else "") + f"; the seam with skin behind it on {int(px(sl).sum())} px, {int(sl.sum())} cells" + (f", before the skin by {dl[sl].min():.2f} to {dl[sl].max():.2f} mm" if sl.any() else ""))
    print(f"      what is nearest in the line's place, in cells: " + ", ".join(f"{KN[q] if q >= 0 else 'nothing'} {int((Kl == q).sum())}" for q in np.unique(Kl)))
    for ti in sorted(set(int(q) for q in tidl[tl]), key=lambda q: -int((tl & (tidl == q)).sum()))[:6]:
        mm = tl & (tidl == ti); r = [int(q) for q in T[ti]]; sd = [float(np.linalg.norm(m["Pw"][r[i]] - m["Pw"][r[(i + 1) % 3]]) * 1000) for i in range(3)]
        print(f"      {KN[kind[ti]]} triangle {ti}: {int(mm.sum())} cells; before the skin by {dl[mm].min():.2f} to {dl[mm].max():.2f} mm (middle {float(np.median(dl[mm])):.2f}); sides at the laugh {sd[0]:.1f}, {sd[1]:.1f}, {sd[2]:.1f} mm; rows " + "; ".join(f"{q} ({nb.get(int(part[q]), part[q])}, rest {Rb[q, 0]:+.1f}, {Rb[q, 1]:+.1f}, {Rb[q, 2]:+.1f} mm)" for q in r))
    print(f"   from L20, the whole box (judged by no one: the inner lips' skin counts as showing here): THROUGH on {int(px(thr1).sum())} px, {int(thr1.sum())} cells ({where(thr1)})" + ("; by part: " + ", ".join(f"{KN[q]} {int((K1[thr1] == q).sum())}" for q in np.unique(K1[thr1])) if thr1.any() else "") + f"; the seam with skin behind it on {int(px(sthr1).sum())} px, {int(sthr1.sum())} cells ({where(sthr1)})")
    near = [int(np.argmin(np.linalg.norm(Rb - q, axis=1))) for q in restT]; hold = np.where(np.isin(T, near).all(1))[0] if len(set(near)) == 3 else []
    print("   where triangle 43156's three rows rest, the nearest rows of file A: " + "; ".join(f"row {q} ({nb.get(int(part[q]), part[q])}) {np.linalg.norm(Rb[q] - p):.2f} mm off" for q, p in zip(near, restT)) + f"; one triangle joins the three: {'yes: ' + ', '.join(str(int(q)) + ' (' + KN[kind[q]] + ')' for q in hold) if len(hold) else 'no'}")
    for q in near:
        tq_ = np.where((T == q).any(1))[0]; ks = {}
        for x in tq_: key = "the seam" if m["seamT"][x] else KN[kind[x]]; ks[key] = ks.get(key, 0) + 1
        print(f"      row {q} is held by {len(tq_)} triangles: " + ", ".join(f"{k} {v}" for k, v in sorted(ks.items())))
    Pm = m["Pw"] * 1000.0; lt = np.where(kind == 6)[0]; sd = np.stack([np.linalg.norm(Pm[T[lt, i]] - Pm[T[lt, (i + 1) % 3]], axis=1) for i in range(3)], 1); lg = sd.max(1); ctr = Pm[T[lt]].mean(1); dcen = np.linalg.norm(ctr - posT.mean(0), axis=1)
    print(f"   file A's {len(lt)} lining triangles at the laugh: the longest side's middle value {float(np.median(lg)):.1f} mm, the greatest {lg.max():.1f} mm; with a side of 30 mm or more: {int((lg >= 30).sum())}; of those within 30 mm of triangle 43156's middle: {int(((lg >= 30) & (dcen <= 30)).sum())}; any lining triangle within 30 mm of it: {int((dcen <= 30).sum())}")
    keep["fileA_K"] = cut(K1, PIC).copy(); keep["fileA_thr"] = cut(thr1, PIC).copy(); keep["fileA_sthr"] = cut(sthr1, PIC).copy()
except Exception as e:
    print(f"   file A: NOT READ: {type(e).__name__}: {e}"); traceback.print_exc(limit=2, file=sys.stdout)
np.savez_compressed("/dev/shm/mi/b5796/triA.npz", **keep)
print("triA.py: no bar is put on any file here; the three rows of B5796 (1) stay on the list by name whatever is read")

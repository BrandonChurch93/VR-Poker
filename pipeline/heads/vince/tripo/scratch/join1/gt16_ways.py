# gt16_ways.py -- the ONE read by file granted by the lead's B7434 (5); words, rule, forecast and bound in gt16_words.txt (6569298f),
# pushed before this file existed. On the placed rough: the count of shapes that hold a move for point 1776; each of the laugh's 22
# shapes' share in carrying 1776 across the side 1689 - 1767; then ways (i) and (ii) of laying 1776's move of 0.765 mm, summed IN
# MEMORY at every face of the list: row A, the side 4022 - 4023, 1776's added move, and row B's sum. The functions unit, band, sides,
# cross, ang, lay are gt14_fold.py's own lines (rough_fold_swap.py's of Dec 9), carried letter for letter; least() is gt14_fold.py's
# search with its reach as an argument. No make, no start, no draw; nothing is written to any head file; it writes its print alone.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt16_ways.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json, resource, struct
sys.dont_write_bytecode = True
BOUND = 60; t00 = time.time(); free = shutil.disk_usage("/").free // (1024 * 1024)
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s: no further reading" % BOUND); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt16_ways.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640:
    print("STOP: root or memory under 1,640 MB"); sys.exit(96)
import numpy as np
HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
src = "public/assets/men/vince-head.rough.glb"; specf = "pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json"; W = json.load(open(specf))["shapes"]
ROUGH = "cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f"
TA, TB = 4022, 4023; OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); K = 1776; MM = 1000.0
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def band(g):
    P, part = g["P"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    return inb, pt
def sides(tri, inb, grp):
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(int(k))
    return np.array([v for v in ed.values() if len(v) == 2])
def cross(X, tri): return np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]])
def ang(X, tri, prs): f = unit(cross(X, tri)); return np.degrees(np.arccos(np.clip((f[prs[:, 0]] * f[prs[:, 1]]).sum(1), -1, 1)))
def lay(P, T, w):
    Q = P.copy()
    for k, v in w.items():
        if k in T: Q = Q + v * T[k]
    return Q
raw = open(src, "rb").read(); sh = hashlib.sha256(raw).hexdigest()
print("######## (0) THE FILES: rough %s, %d B, sha256 %s (%s) | the shapes %s, sha256 %s, %d shapes named, of them not zero: %d" % (src, len(raw), sh, "the placed rough" if sh == ROUGH else "NOT the placed rough",
      specf, hashlib.sha256(open(specf, "rb").read()).hexdigest(), len(W), sum(1 for v in W.values() if v)))
if sh != ROUGH:
    print("STOP: the rough file is not the placed one."); sys.exit(5)
g = LT.load(src); P = np.asarray(g["P"], dtype=np.float64); T = g["T"]; tri = g["tri"]; inb, pt = band(g); grp = pt["grp"]
Q = lay(P, T, W); prs = sides(tri, inb, grp); a0 = ang(P, tri, prs); a1 = ang(Q, tri, prs); w = int(a1.argmax())
def tang(X):
    f = unit(cross(X, tri[[TA, TB]])); return float(np.degrees(np.arccos(np.clip((f[0] * f[1]).sum(), -1, 1))))
def across(X):
    e0_, e1_, c_, d2_ = X[1689], X[1767], X[1776], X[1870]; u_ = unit(e1_ - e0_); nB_ = unit(np.cross(e1_ - e0_, d2_ - e0_)); in_ = np.cross(nB_, u_)
    return float((c_ - e0_) @ in_) * MM
def fib(n):
    i = np.arange(n) + 0.5; phi = np.arccos(1 - 2 * i / n); th = np.pi * (1 + 5 ** 0.5) * i
    return np.stack([np.cos(th) * np.sin(phi), np.sin(th) * np.sin(phi), np.cos(phi)], 1)
D = fib(20000); STEP = 0.005
def least(p_, target, far):
    ka = (grp[tri[TA]] == grp[p_]).astype(np.float64); kb = (grp[tri[TB]] == grp[p_]).astype(np.float64); A0 = Q[tri[TA]]; B0 = Q[tri[TB]]
    for s in range(1, int(far / STEP) + 1):
        t = s * STEP / MM; XA = A0[None] + D[:, None, :] * t * ka[None, :, None]; XB = B0[None] + D[:, None, :] * t * kb[None, :, None]
        fa = unit(np.cross(XA[:, 1] - XA[:, 0], XA[:, 2] - XA[:, 0])); fb = unit(np.cross(XB[:, 1] - XB[:, 0], XB[:, 2] - XB[:, 0])); an = np.degrees(np.arccos(np.clip((fa * fb).sum(1), -1, 1)))
        if (an < target).any():
            j = int(an.argmin()); return s * STEP, D[j].copy(), float(an[j]), int((an < target).sum())
    return None
r45 = least(K, 45.0, 2.0)
ok = len(prs) == 32 and int((a0 > 90).sum()) == 0 and int((a1 > 90).sum()) == 1 and ("%.1f" % a1[w]) == "167.0" and sorted(int(x) for x in prs[w]) == [TA, TB] and tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1]
ok2 = r45 is not None and ("%.3f" % r45[0]) == "0.765" and ("%.2f" % r45[2]) == "6.57"; ok3 = ("%.4f" % across(P)) == "-0.4721" and ("%.4f" % across(Q)) == "0.7400"
print("   THE CONTROLS: the band %d points, %d sides; over 90 degrees %d at rest, %d at the fold's laugh; the greatest %.1f (unrounded %.4f) between triangles %d and %d : %s | the least move of 1776 for under 45 degrees: %s : %s | 1776 stands %.4f mm across the shared side at rest and %.4f at the fold's laugh (plus = on 1870's side) : %s"
      % (inb.sum(), len(prs), (a0 > 90).sum(), (a1 > 90).sum(), a1[w], a1[w], prs[w][0], prs[w][1], "HOLDS" if ok else "DOES NOT HOLD", ("%.3f mm, the way (%.3f, %.3f, %.3f), the side then %.2f" % (r45[0], r45[1][0], r45[1][1], r45[1][2], r45[2])) if r45 else "none inside 2 mm", "HOLDS" if ok2 else "DOES NOT HOLD", across(P), across(Q), "HOLDS" if ok3 else "DOES NOT HOLD"))
if not (ok and ok2 and ok3):
    print("   A CONTROL DOES NOT HOLD: the tool stops here"); sys.exit(4)
dv = r45[1] * r45[0] / MM
# ---- (1) the count of shapes that hold a move for 1776
jl = struct.unpack_from("<I", raw, 12)[0]; J = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in J["nodes"] if n.get("name") == "head"][0]; mesh = J["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"]); HOLD = {}; KIND = {}
for nm, t in zip(names, pr["targets"]):
    ac = J["accessors"][t["POSITION"]]; nz = bool(np.abs(T[nm][K]).max() > 0)
    if "sparse" in ac:
        sp = ac["sparse"]; bi = J["bufferViews"][sp["indices"]["bufferView"]]
        ix = np.frombuffer(raw, LT.DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        KIND[nm] = "list"; HOLD[nm] = bool((ix == K).any()) or ("bufferView" in ac and nz)
    else:
        KIND[nm] = "whole"; HOLD[nm] = nz
    if HOLD[nm] != nz: KIND[nm] += ", a row of zeros" if HOLD[nm] else ", NOT in its list yet not zero"
nh = sum(1 for v in HOLD.values() if v)
print("######## (1) THE COUNT (B7434 (7)): the head's draw holds %d points, %d triangles, %d shapes (kept as a short list: %d; kept whole: %d). Shapes that hold a move for point 1776: %d of %d (my Dec 9 forecast: 47 of 68); of them with a move that is not zero: %d" % (len(P), len(tri), len(names), sum(1 for v in KIND.values() if v.startswith("list")), sum(1 for v in KIND.values() if v.startswith("whole")), nh, len(names), sum(1 for nm in names if HOLD[nm] and np.abs(T[nm][K]).max() > 0)))
print("   the shapes that hold NONE for 1776: %s" % ", ".join(nm for nm in names if not HOLD[nm]))
# ---- (2) each of the laugh's shapes
e0, e1, d_ = Q[1689], Q[1767], Q[1870]; uL = unit(e1 - e0); nBL = unit(np.cross(e1 - e0, d_ - e0)); inL = np.cross(nBL, uL); sL = float((Q[K] - e0) @ uL) / float(np.linalg.norm(e1 - e0))
print("######## (2) EACH OF THE LAUGH'S %d SHAPES at its weight (mm). The across way is square to the side 1689 - 1767 in 4023's plane AT THE FOLD'S LAUGH, plus = toward 1870: (%.3f, %.3f, %.3f); 1776 stands at %.4f of the way along the side there." % (len(W), inL[0], inL[1], inL[2], sL))
print("   shape | weight | holds a move for 1776 | 1776's own move | 1776 less the side's place, along the across way | the side's place, along it | 1776 across the side with this shape ALONE laid (rest: %.4f) | with every shape BUT this one (the laugh: %.4f)" % (across(P), across(Q)))
REL = {}; tot = 0.0
for k, wk in W.items():
    if k not in T:
        print("   %s | %.4f | NOT a shape of the file" % (k, wk)); continue
    m = wk * T[k]; place = (1 - sL) * m[1689] + sL * m[1767]; rel = float((m[K] - place) @ inL) * MM; tot += rel
    if wk and HOLD[k]: REL[k] = rel
    print("   %s | %.4f | %s | %.3f | %+.4f | %+.4f | %.4f | %.4f" % (k, wk, "YES" if HOLD[k] else "NO", float(np.linalg.norm(m[K])) * MM, rel, float(place @ inL) * MM, across(P + m), across(Q - m)))
print("   the sum of the fifth column over the shapes: %+.4f mm (1776 goes from %.4f to %.4f across the side, a change of %+.4f; the two need not agree: the side turns)" % (tot, across(P), across(Q), across(Q) - across(P)))
if not REL:
    print("STOP: no shape of the laugh holds a move for 1776"); sys.exit(6)
# ---- (3) the two ways
S = sorted(REL); ss = sum(W[k] ** 2 for k in S); ks = max(REL, key=lambda k: REL[k]); ADD = {"way (i)": {k: dv * W[k] / ss for k in S}, "way (ii)": {ks: dv / W[ks]}}
order = sorted(REL, key=lambda k: -REL[k])
print("######## (3) THE TWO WAYS (in memory; nothing written). The move d: %.3f mm, the way (%.3f, %.3f, %.3f)." % (r45[0], r45[1][0], r45[1][1], r45[1][2]))
print("   WAY (i): %d shapes of the laugh hold a move for 1776; the sum of the squares of their weights %.4f; each takes at row 1776 (mm at weight 1): %s" % (len(S), ss, "; ".join("%s %.3f" % (k, float(np.linalg.norm(ADD["way (i)"][k])) * MM) for k in S)))
print("   WAY (ii), by the rule of gt16_words.txt (the greatest of the fifth column toward 1870): %s (%+.4f; the next: %s) at weight %.4f; it takes at row 1776 %.3f mm at weight 1" % (ks, REL[ks], "; ".join("%s %+.4f" % (k, REL[k]) for k in order[1:4]), W[ks], float(np.linalg.norm(ADD["way (ii)"][ks])) * MM))
# ---- row B's sum
ac = J["accessors"][pr["attributes"]["NORMAL"]]; bv = J["bufferViews"][ac["bufferView"]]
if ac["componentType"] != 5126 or "sparse" in ac or bv.get("byteStride", 12) != 12:
    print("STOP: the stored normals are not laid as three 4-byte floats in a row"); sys.exit(7)
N = np.frombuffer(raw, "<f4", ac["count"] * 3, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, 3).astype(float); bnd = np.nonzero(inb)[0]; i7 = list(bnd).index(K) if K in bnd else -1
def rowB(X):
    f = cross(X, tri); own = np.zeros_like(P)
    for k in range(3): np.add.at(own, grp[tri[:, k]], f)
    return np.degrees(np.arccos(np.clip((unit(N[bnd]) * unit(own[grp[bnd]])).sum(1), -1, 1)))
def rd(X):
    a = ang(X, tri, prs); j = int(a.argmax()); off = rowB(X); o = np.argsort(-off)[:4]
    return dict(a=a, n90=int((a > 90).sum()), g=float(a[j]), t0=int(prs[j][0]), t1=int(prs[j][1]), side=tang(X), ac=across(X), nb=int((off > 20).sum()), gb=float(off.max()), b7=(float(off[i7]) if i7 >= 0 else float("nan")), four="; ".join("%d %.1f" % (bnd[q], off[q]) for q in o))
def say(r): return "sides over 90: %d, the greatest %.1f (%d, %d), the side 4022 - 4023 %.2f, 1776 stands %+.4f mm across | stored normals over 20 off this face's own surface: %d, the greatest %.1f, 1776 reads %.1f" % (r["n90"], r["g"], r["t0"], r["t1"], r["side"], r["ac"], r["nb"], r["gb"], r["b7"])
# ---- (4) the faces of the list
def shapes_of(v):
    if isinstance(v, dict) and isinstance(v.get("shapes"), dict): v = v["shapes"]
    if not isinstance(v, dict): return None
    return {k: float(x) for k, x in v.items() if isinstance(x, (int, float)) and not isinstance(x, bool)}
FACES = [("the fold's laugh (the spec)", dict(W))]
def add_face(name, fn):
    try:
        v = shapes_of(fn())
    except Exception as e:
        v = None; name += " [%s]" % type(e).__name__
    FACES.append((name, v))
PREF = "pipeline/heads/vince/presets.json"
for nm_ in ("rest", "laugh", "scowl", "sideEye"): add_face("presets.json faces." + nm_, lambda nm_=nm_: json.load(open(PREF))["faces"][nm_])
add_face("presets.json more.smile", lambda: json.load(open(PREF))["more"]["smile"])
def gt11():
    ns = {}; exec("".join(open("/dev/shm/join1/gt11_rows.py").read().splitlines(True)[24:28]), ns); return ns
add_face("row 585's shapes (jawOpen 0.50; gt11_rows.py LJ050)", lambda: gt11()["LJ050"]); add_face("the faces' own laugh (gt11_rows.py OWN)", lambda: gt11()["OWN"])
add_face("the page's laugh at tick 60 (/tmp/vh/pw/laugh.film.json)", lambda: json.load(open("/tmp/vh/pw/laugh.film.json")))
add_face("the page's rest still (/tmp/vh/joinrest/L_C_film/restb.film.json)", lambda: json.load(open("/tmp/vh/joinrest/L_C_film/restb.film.json")))
def dec9(tag):
    for ln in open("/tmp/vh/foldpoint/draw/make_rough/weights.jsonl"):
        j_ = json.loads(ln)
        if tag in j_.get("cell", ""): return j_
    raise KeyError(tag)
for tag in ("close_rest", "close_laugh", "close_speak_t14"): add_face("Dec 9's draw, rough %s (weights.jsonl)" % tag, lambda tag=tag: dec9(tag))
print("######## (4) AND (5) AT EACH FACE OF THE LIST: row A's sum (the band's sides), the side 4022 - 4023, 1776's place across the shared side, and row B's sum taken at that face's own surface. (Row B as worded is the line of the fold's laugh.)")
RES = []
for name, v in FACES:
    if v is None:
        print("   %s: NOT READ" % name); continue
    X0 = lay(P, T, v); r0 = rd(X0); line = "   %s | %d shapes not zero (%d of them shapes of the file) | jawOpen %.2f\n      the placed: %s" % (name, sum(1 for x in v.values() if x), sum(1 for k, x in v.items() if x and k in T), v.get("jawOpen", 0.0), say(r0)); rec = {"name": name, "n90": [r0["n90"]], "mm": [], "same": []}
    for wy in ("way (i)", "way (ii)"):
        add = np.zeros(3)
        for k, dk in ADD[wy].items(): add = add + v.get(k, 0.0) * dk
        X1 = X0.copy(); X1[K] = X1[K] + add; r1 = rd(X1); mm_ = float(np.linalg.norm(add)) * MM
        line += "\n      %s: 1776 moved %.3f mm | %s" % (wy, mm_, say(r1)); rec["n90"].append(r1["n90"]); rec["mm"].append(mm_); rec["same"].append(bool(np.array_equal(r1["a"], r0["a"])))
        if name.startswith("the fold's laugh"): rec[wy] = r1; rec["four " + wy] = r1["four"]
    if name.startswith("the fold's laugh"): line += "\n      ROW B AT THE FOLD'S LAUGH, the four greatest: the placed: %s | with d laid: %s" % (r0["four"], rec["four way (i)"])
    print(line); RES.append(rec)
print("######## THE FORECAST (gt16_words.txt, not reworded):")
print("   Q1 (the controls): HELD (above).")
print("   Q2 (47 of 68): %d of %d : %s" % (nh, len(names), "HELD" if nh == 47 and len(names) == 68 else "FELL"))
print("   Q3 (the shape of way (ii) is jawOpen): %s : %s" % (ks, "HELD" if ks == "jawOpen" else "FELL"))
fl = RES[0]; rs = [r for r in RES if r["name"] == "presets.json faces.rest"]
q4a = all(fl[wy]["n90"] == 0 and ("%.1f" % fl[wy]["g"]) == "44.9" and sorted((fl[wy]["t0"], fl[wy]["t1"])) == [1609, 4110] for wy in ("way (i)", "way (ii)"))
print("   Q4 (both ways at the fold's laugh: 0 over 90, the greatest 44.9 between 1609 and 4110; at presets' rest nothing differs): the laugh %s; presets' rest %s : %s" % ("as forecast" if q4a else "NOT as forecast", ("the same sides under both" if all(rs[0]["same"]) else "DIFFERS") if rs else "NOT READ", ("HELD" if q4a and all(rs[0]["same"]) else "FELL") if rs else "NOT JUDGED BY THE TOOL"))
big = [[r for r in RES[1:] if r["mm"][q] > 0.765] for q in (0, 1)]
print("   Q5 (under each way a face other than the fold's laugh moves 1776 by more than 0.765 mm): way (i) %d faces, way (ii) %d faces : %s" % (len(big[0]), len(big[1]), "HELD" if big[0] and big[1] else "FELL"))
up = [r["name"] for r in RES if r["n90"][1] > r["n90"][0] or r["n90"][2] > r["n90"][0]]
print("   Q6 (at no face does the count of sides over 90 rise above the placed's): rises at %d faces%s : %s" % (len(up), (": " + "; ".join(up)) if up else "", "FELL" if up else "HELD"))
print("   faces read: %d of %d" % (len(RES), len(FACES)))
signal.alarm(0)
print("######## ended in %.1f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, memory available %d MB | nothing was written but this print" % (time.time() - t00, BOUND, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]))

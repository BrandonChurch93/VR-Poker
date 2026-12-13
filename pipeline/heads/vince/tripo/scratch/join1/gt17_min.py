# gt17_min.py -- the ONE read by file granted by the lead's B7444 (3); words, rule, forecast and bound in gt17_words.txt (0896ce59),
# pushed before this file existed. On the placed rough: the least more, on jawOpen's entry of point 1776 alone, that brings the side
# between triangles 4022 and 4023 under 90 degrees at every face of the list that carries jawOpen; then, with that amount, row A at
# each of the 13 faces, 1776's added move, and the laugh's rise by tenths. All summed IN MEMORY. The functions unit, band, sides,
# cross, ang, lay, tang, across and the faces of the list are gt16_ways.py's own lines. No make, no start, no draw; nothing is written
# to any head file; it writes its print alone.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt17_min.py        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json, resource
sys.dont_write_bytecode = True
BOUND = 60; t00 = time.time(); free = shutil.disk_usage("/").free // (1024 * 1024)
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s: no further reading" % BOUND); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt17_min.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
print("######## (0) THE FILES: rough %s, %d B, sha256 %s (%s) | the shapes %s, sha256 %s, %d shapes named" % (src, len(raw), sh, "the placed rough" if sh == ROUGH else "NOT the placed rough", specf, hashlib.sha256(open(specf, "rb").read()).hexdigest(), len(W)))
if sh != ROUGH:
    print("STOP: the rough file is not the placed one."); sys.exit(5)
g = LT.load(src); P = np.asarray(g["P"], dtype=np.float64); T = g["T"]; tri = g["tri"]; inb, pt = band(g); grp = pt["grp"]
Q = lay(P, T, W); prs = sides(tri, inb, grp); a0 = ang(P, tri, prs); a1 = ang(Q, tri, prs); w = int(a1.argmax())
def tang(X):
    f = unit(cross(X, tri[[TA, TB]])); return float(np.degrees(np.arccos(np.clip((f[0] * f[1]).sum(), -1, 1))))
def across(X):
    e0_, e1_, c_, d2_ = X[1689], X[1767], X[1776], X[1870]; u_ = unit(e1_ - e0_); nB_ = unit(np.cross(e1_ - e0_, d2_ - e0_)); in_ = np.cross(nB_, u_)
    return float((c_ - e0_) @ in_) * MM
e0, e1, d_ = Q[1689], Q[1767], Q[1870]; uL = unit(e1 - e0); nBL = unit(np.cross(e1 - e0, d_ - e0)); inL = np.cross(nBL, uL); U = -unit(inL)
ok = len(prs) == 32 and int((a0 > 90).sum()) == 0 and int((a1 > 90).sum()) == 1 and ("%.1f" % a1[w]) == "167.0" and sorted(int(x) for x in prs[w]) == [TA, TB] and tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1]
ok3 = ("%.4f" % across(P)) == "-0.4721" and ("%.4f" % across(Q)) == "0.7400"; ok4 = ("%.3f, %.3f, %.3f" % (inL[0], inL[1], inL[2])) == "0.025, -0.998, -0.064"
print("   THE CONTROLS: the band %d points, %d sides; over 90 degrees %d at rest, %d at the fold's laugh; the greatest %.1f (unrounded %.4f) between triangles %d and %d : %s | 1776 stands %.4f mm across the shared side at rest and %.4f at the fold's laugh (plus = on 1870's side) : %s | the across way at the fold's laugh (%.3f, %.3f, %.3f) : %s"
      % (inb.sum(), len(prs), (a0 > 90).sum(), (a1 > 90).sum(), a1[w], a1[w], prs[w][0], prs[w][1], "HOLDS" if ok else "DOES NOT HOLD", across(P), across(Q), "HOLDS" if ok3 else "DOES NOT HOLD", inL[0], inL[1], inL[2], "HOLDS" if ok4 else "DOES NOT HOLD"))
if not (ok and ok3 and ok4):
    print("   A CONTROL DOES NOT HOLD: the tool stops here"); print("   R1 (the controls): FELL"); sys.exit(4)
print("   THE WAY u (the across way turned about, away from 1870; fixed for every face): (%.4f, %.4f, %.4f) | points of the head's draw that stand at 1776's place: %d (1776 alone is moved) | jawOpen's own move of 1776 at weight 1: %.3f mm" % (U[0], U[1], U[2], int((grp == grp[K]).sum()), float(np.linalg.norm(T["jawOpen"][K])) * MM))
# ---- the faces of the list (gt16_ways.py's own lines)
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
READ = [(name, v, lay(P, T, v)) for name, v in FACES if v is not None]
for name, v in FACES:
    if v is None: print("   %s: NOT READ" % name)
CAR = [(name, float(v.get("jawOpen", 0.0)), X0) for name, v, X0 in READ if float(v.get("jawOpen", 0.0)) > 0]
print("######## (1) THE AMOUNT. Faces read: %d of %d; of them carrying jawOpen (weight over 0): %d: %s" % (len(READ), len(FACES), len(CAR), "; ".join("%s %.4f" % (nm, wj) for nm, wj, X0 in CAR)))
STEP = 0.005; REACH = 6.0; NS = int(round(REACH / STEP))
def moved(X0, wj, a, way):
    X = X0.copy(); X[K] = X[K] + wj * a / MM * way; return X
def search(way):
    und = np.zeros((len(CAR), NS + 1), bool)
    for i, (nm, wj, X0) in enumerate(CAR):
        for s in range(1, NS + 1): und[i, s] = tang(moved(X0, wj, s * STEP, way)) < 90.0
    al = und.all(0); own = [int(np.argmax(und[i])) if und[i].any() else 0 for i in range(len(CAR))]; first = int(np.argmax(al)) if al.any() else 0
    top = [next((s for s in range(o + 1, NS + 1) if not und[i, s]), 0) if o else 0 for i, o in enumerate(own)]
    after = next((s for s in range(first + 1, NS + 1) if not al[s]), 0) if first else 0
    return own, top, first, after
own, top, first, after = search(U); AMT = first * STEP
print("   the search: a from %.3f mm by steps of %.3f mm to the reach of %.3f mm, along u" % (STEP, STEP, REACH))
for i, (nm, wj, X0) in enumerate(CAR):
    print("   %s | jawOpen %.4f | the placed: the side 4022 - 4023 %.2f, 1776 stands %+.4f mm across | its own least a: %s | 90 or over again at: %s" % (nm, wj, tang(X0), across(X0), ("%.3f mm (1776 then moved %.3f mm)" % (own[i] * STEP, wj * own[i] * STEP)) if own[i] else "NONE inside the reach", ("a = %.3f mm" % (top[i] * STEP)) if top[i] else ("not inside the reach" if own[i] else "-")))
setter = [CAR[i][0] for i in range(len(CAR)) if own[i] == max(own)] if own and all(own) else []
if first:
    print("   THE AMOUNT: %.3f mm at weight 1 (the least a at which the side reads under 90 at every one of the %d faces) | set by: %s | some face reads 90 or over again at: %s" % (AMT, len(CAR), "; ".join(setter), ("a = %.3f mm" % (after * STEP)) if after else "no a inside the reach"))
else:
    print("   THE AMOUNT: NONE inside the reach of %.3f mm serves every face" % REACH)
def rd(X):
    a = ang(X, tri, prs); j = int(a.argmax()); return dict(a=a, n90=int((a > 90).sum()), g=float(a[j]), t0=int(prs[j][0]), t1=int(prs[j][1]), side=tang(X), ac=across(X))
def say(r): return "sides over 90: %d, the greatest %.1f (%d, %d), the side 4022 - 4023 %.2f, 1776 stands %+.4f mm across" % (r["n90"], r["g"], r["t0"], r["t1"], r["side"], r["ac"])
RES = []; RISE = []
if first:
    print("######## (2) WITH THE AMOUNT %.3f mm, AT EACH FACE: row A (the band's sides), the side 4022 - 4023, 1776's added move, 1776's place across the shared side in that face's own frame" % AMT)
    for name, v, X0 in READ:
        wj = float(v.get("jawOpen", 0.0)); r0 = rd(X0); r1 = rd(moved(X0, wj, AMT, U)); RES.append(dict(name=name, wj=wj, n0=r0["n90"], n1=r1["n90"], same=bool(np.array_equal(r0["a"], r1["a"]))))
        print("   %s | jawOpen %.4f\n      the placed: %s\n      with the amount: 1776 moved %.3f mm | %s%s" % (name, wj, say(r0), wj * AMT, say(r1), " | every side of the band reads as placed" if RES[-1]["same"] else ""))
    OWN = shapes_of(gt11()["OWN"])
    print("######## (3) THE LAUGH'S RISE BY TENTHS (every weight of the faces' own laugh times t; my reckoning of a rise from no shape laid; the page's own blend is NOT READ)")
    for q in range(11):
        t = q / 10.0; v = {k: x * t for k, x in OWN.items()}; X0 = lay(P, T, v); wj = v.get("jawOpen", 0.0); r0 = rd(X0); r1 = rd(moved(X0, wj, AMT, U)); RISE.append(dict(t=t, ac=r1["ac"], n1=r1["n90"]))
        print("   t %.1f | jawOpen %.4f | the placed: %s | with the amount: 1776 moved %.3f mm | %s" % (t, wj, say(r0), wj * AMT, say(r1)))
DW = unit(np.array([-0.052, 0.958, 0.283])); own2, top2, first2, after2 = search(DW)
print("######## (4) BESIDE, no part of the order's sum: the same search along the way of gt16's move d as printed there, (-0.052, 0.958, 0.283) made a unit: %s" % (("the amount %.3f mm at weight 1, set by: %s; 90 or over again at: %s" % (first2 * STEP, "; ".join(CAR[i][0] for i in range(len(CAR)) if own2[i] == max(own2)), ("a = %.3f mm" % (after2 * STEP)) if after2 else "no a inside the reach")) if first2 else "NONE inside the reach"))
print("######## THE FORECAST (gt17_words.txt, not reworded):")
print("   R1 (the controls): HELD (above).")
print("   R2 (seven of the 13 faces carry jawOpen): %d of %d read : %s" % (len(CAR), len(READ), "HELD" if len(CAR) == 7 and len(READ) == 13 else "FELL"))
print("   R3 (an amount inside the reach, from 2.700 to 3.200 mm): %s : %s" % (("%.3f mm" % AMT) if first else "NONE", "HELD" if first and 2.700 - 1e-9 <= AMT <= 3.200 + 1e-9 else "FELL"))
print("   R4 (the face that sets it is Dec 9's close spoken at tick 14): %s : %s" % ("; ".join(setter) if setter else "none", "HELD" if len(setter) == 1 and "close_speak_t14" in setter[0] else "FELL"))
if first:
    bad = [r["name"] for r in RES if r["n1"] > 0]; dif = [r["name"] for r in RES if r["wj"] <= 0 and not r["same"]]; nj = sum(1 for r in RES if r["wj"] <= 0)
    print("   R5 (with the amount row A reads 0 over 90 at every one of the 13 faces): 1 or more at %d faces%s : %s" % (len(bad), (": " + "; ".join(bad)) if bad else "", "FELL" if bad or len(RES) != 13 else "HELD"))
    print("   R6 (at the six faces without jawOpen nothing differs from the placed): faces without jawOpen %d, differing %d%s : %s" % (nj, len(dif), (": " + "; ".join(dif)) if dif else "", "FELL" if dif or nj != 6 else "HELD"))
    plus = [r["t"] for r in RISE if r["ac"] > 0]; far = [r["t"] for r in RISE if r["ac"] < -0.800]; cnt = [r["t"] for r in RISE if r["n1"] > 0]
    print("   R7 (on the rise with the amount: never on 1870's side; never further than 0.800 mm on the other; row A's count 0 at every tenth): on 1870's side at t %s | further than 0.800 mm at t %s | row A's count not 0 at t %s | the least and greatest place across: %+.4f, %+.4f : %s" % (plus or "none", far or "none", cnt or "none", min(r["ac"] for r in RISE), max(r["ac"] for r in RISE), "FELL" if plus or far or cnt else "HELD"))
else:
    print("   R5, R6, R7: NOT SUMMED, there being no amount : FELL")
signal.alarm(0); el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free2 = shutil.disk_usage("/").free // (1024 * 1024)
print("   R8 (exit 0 in 1 to 30 s; peak under 300 MB; root's free MB unchanged): %.1f s, %d MB, root %d MB then %d MB : %s (the exit is the guard's line below)" % (el, pk, free, free2, "HELD" if 1.0 <= el <= 30.0 and pk < 300 and free == free2 else "FELL"))
print("######## ended in %.1f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, memory available %d MB | nothing was written but this print" % (el, BOUND, pk, free2, [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]))

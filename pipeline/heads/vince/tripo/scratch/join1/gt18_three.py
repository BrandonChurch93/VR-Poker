# gt18_three.py -- the ONE read by file granted by the lead's B7455 (2) and B7456; words, forecast and bound in gt18_words.txt
# (f2d8b48c) with its dated note gt18_words_note1.txt (f55a0b5c), both pushed before this file existed. On the placed rough, in one
# process: (a) the pins bar's sha256 today and with the amount; (b) row A at 3.000, 3.500 and 4.000 mm, 2.835 beside, at the 13
# faces; (c) the same at jawOpen laid alone at 0.3843 and 0.4843; (d) with the word "scan" on the command line, the amount stepped
# from 2.835 to 6.000 mm by 0.005 mm at each face that carries jawOpen. All summed IN MEMORY. The functions unit, band, sides, cross,
# ang, lay, tang, across and the faces of the list are gt17_min.py's own lines. No make; nothing written but the print.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt18_three.py scan        (cwd = the clone)
import sys, os, time, shutil, signal, hashlib, json, resource
sys.dont_write_bytecode = True
BOUND = 60; t00 = time.time(); free = shutil.disk_usage("/").free // (1024 * 1024)
mem = [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]
LEFT = []
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s: no further reading%s" % (BOUND, (" | the scan's faces NOT READ: " + "; ".join(LEFT)) if LEFT else "")); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
SCAN = "scan" in sys.argv[1:]
print("gt18_three.py | the bound %d s | the scan %s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, "ON (the word scan is on the command line)" if SCAN else "OFF", free, mem, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640 or mem < 1640:
    print("STOP: root or memory under 1,640 MB"); sys.exit(96)
import numpy as np
HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT, mouth_read as MR
src = "public/assets/men/vince-head.rough.glb"; specf = "pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json"; W = json.load(open(specf))["shapes"]
ROUGH = "cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f"
TA, TB = 4022, 4023; OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); K = 1776; MM = 1000.0; AMT = 2.835; AMTS = (2.835, 3.000, 3.500, 4.000)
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
print("######## (0) THE FILES: rough %s, %d B, sha256 %s (%s) | the shapes %s, %d shapes named" % (src, len(raw), sh, "the placed rough" if sh == ROUGH else "NOT the placed rough", specf, len(W)))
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
def moved(X0, wj, a, way):
    X = X0.copy(); X[K] = X[K] + wj * a / MM * way; return X
# ---- the faces of the list (gt17_min.py's own lines)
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
ALONE = [("jawOpen laid alone at %.4f" % x, {"jawOpen": x}, lay(P, T, {"jawOpen": x})) for x in (0.3843, 0.4843)]
SPK = [(v, X0) for name, v, X0 in READ if "close_speak_t14" in name]
ok = len(prs) == 32 and int((a0 > 90).sum()) == 0 and int((a1 > 90).sum()) == 1 and ("%.1f" % a1[w]) == "167.0" and sorted(int(x) for x in prs[w]) == [TA, TB] and tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1]
ok3 = ("%.4f" % across(P)) == "-0.4721" and ("%.4f" % across(Q)) == "0.7400"; ok4 = ("%.3f, %.3f, %.3f" % (inL[0], inL[1], inL[2])) == "0.025, -0.998, -0.064"
c1 = tang(moved(Q, W["jawOpen"], AMT, U)); c2 = tang(moved(SPK[0][1], SPK[0][0].get("jawOpen", 0.0), AMT, U)) if SPK else float("nan"); ok5 = ("%.2f" % c1) == "31.36" and ("%.2f" % c2) == "89.90"
print("   THE CONTROLS: the band %d points, %d sides; over 90 degrees %d at rest, %d at the fold's laugh; the greatest %.1f between triangles %d and %d : %s | 1776 stands %.4f mm across at rest and %.4f at the fold's laugh : %s | the across way at the fold's laugh (%.3f, %.3f, %.3f) : %s | with the amount %.3f mm the side 4022 - 4023 reads %.2f at the fold's laugh and %.2f at Dec 9's close spoken : %s | faces read %d of %d"
      % (inb.sum(), len(prs), (a0 > 90).sum(), (a1 > 90).sum(), a1[w], prs[w][0], prs[w][1], "HOLDS" if ok else "DOES NOT HOLD", across(P), across(Q), "HOLDS" if ok3 else "DOES NOT HOLD", inL[0], inL[1], inL[2], "HOLDS" if ok4 else "DOES NOT HOLD", AMT, c1, c2, "HOLDS" if ok5 else "DOES NOT HOLD", len(READ), len(FACES)))
if not (ok and ok3 and ok4 and ok5):
    print("   A CONTROL DOES NOT HOLD: the tool stops here"); print("   S1 (the controls): FELL"); sys.exit(4)
# ---- (a) the pins bar's sum
pinsj = json.load(open("pipeline/heads/vince/tripo/shape_pins.json")); pinr = pinsj["rough"]; NPIN = int(pinr["points"]); cut = 12 * NPIN
gm = MR.load(src); h = gm["head"]
def summ(arr):
    b_ = np.ascontiguousarray(arr, "<f4").tobytes(); return hashlib.sha256(b_[:min(len(b_), cut)]).hexdigest()
NOW = {k: summ(gm["acc"](tg["POSITION"])) for k, tg in zip(h["names"], h["targets"])}
alike = [k for k in pinr["shapes"] if NOW.get(k) == pinr["shapes"][k]]; notal = [k for k in pinr["shapes"] if k in NOW and NOW[k] != pinr["shapes"][k]]; gone = [k for k in pinr["shapes"] if k not in NOW]
j0 = np.ascontiguousarray(gm["acc"](h["targets"][h["names"].index("jawOpen")]["POSITION"]), "<f4").reshape(-1, 3).copy(); j1 = j0.copy(); j1[K] = (j0[K].astype(np.float64) + AMT / MM * U).astype("<f4")
bb0 = np.frombuffer(j0.tobytes(), "u1"); bb1 = np.frombuffer(j1.tobytes(), "u1"); dif = np.nonzero(bb0 != bb1)[0]; s1 = summ(j1); pj = pinr["shapes"].get("jawOpen", "")
print("######## (a) THE PINS BAR'S SUM (test row of line 1018, plain branch; shape_pins.py's own sum, cut to 12 bytes times the pin's points)")
print("   the pin shape_pins.json: the pair before %s, the mend names %s, rough points %d, rough shapes %d | the placed rough's head: %d points, %d shapes | jawOpen's moves by mouth_read against lip_teeth_row's, the greatest difference %.3g" % (pinsj["pairBefore"][:8], pinsj["theMendNames"] or "no shape", NPIN, len(pinr["shapes"]), len(h["P"]), len(h["names"]), float(np.abs(j0.astype(np.float64) - np.asarray(T["jawOpen"], dtype=np.float64)).max())))
print("   TODAY: shapes whose sum on the placed rough is the pin's: %d of %d | not the pin's: %s | in the pin and not in the file: %s" % (len(alike), len(pinr["shapes"]), ", ".join(notal) or "none", ", ".join(gone) or "none"))
print("   jawOpen: the pin's sum %s... | today's %s... : %s | with the amount %.3f mm at 1776: %s... : %s the pin's, %s today's | bytes of the entry that differ: %d, of them outside 1776's twelve: %d | 1776's entry (mm) today (%.4f, %.4f, %.4f), with the amount (%.4f, %.4f, %.4f)"
      % (pj[:16], NOW["jawOpen"][:16], "THE PIN'S" if NOW["jawOpen"] == pj else "NOT THE PIN'S", AMT, s1[:16], "IS" if s1 == pj else "NOT", "IS" if s1 == NOW["jawOpen"] else "NOT", len(dif), int(((dif < 12 * K) | (dif >= 12 * K + 12)).sum()), j0[K][0] * MM, j0[K][1] * MM, j0[K][2] * MM, j1[K][0] * MM, j1[K][1] * MM, j1[K][2] * MM))
# ---- (b) and (c)
def rd(X):
    a = ang(X, tri, prs); o = np.argsort(-a)[:3]; return dict(n90=int((a > 90).sum()), g=float(a[o[0]]), t=sorted((int(prs[o[0]][0]), int(prs[o[0]][1]))), three="; ".join("%.1f (%d, %d)" % (a[q], prs[q][0], prs[q][1]) for q in o), side=tang(X), ac=across(X))
def say(r): return "sides over 90: %d | the three greatest: %s | the side 4022 - 4023 %.2f | 1776 stands %+.4f mm across" % (r["n90"], r["three"], r["side"], r["ac"])
RES = {}
def part(title, faces):
    print(title)
    for name, v, X0 in faces:
        wj = float(v.get("jawOpen", 0.0)); r0 = rd(X0); RES[name] = {"wj": wj, "placed": r0}; print("   %s | jawOpen %.4f\n      the placed: %s" % (name, wj, say(r0)))
        for a_ in AMTS:
            r1 = rd(moved(X0, wj, a_, U)); RES[name][a_] = r1; print("      with %.3f mm: 1776 moved %.3f mm | %s" % (a_, wj * a_, say(r1)))
part("######## (b) ROW A AT 3.000, 3.500 AND 4.000 mm, 2.835 beside, AT THE 13 FACES (the band's sides; summed in 8-byte floats)", READ)
part("######## (c) jawOpen LAID ALONE at 0.3843 and at 0.4843: the same reading", ALONE)
# ---- (d) the scan
TURN = {}; scan_s = float("nan")
if SCAN:
    ts = time.time(); tsub = np.unique(prs); pos = {int(t_): i for i, t_ in enumerate(tsub)}; pA = np.array([pos[int(x)] for x in prs[:, 0]]); pB = np.array([pos[int(x)] for x in prs[:, 1]]); trs = tri[tsub]
    def angs(X):
        f = unit(np.cross(X[trs[:, 1]] - X[trs[:, 0]], X[trs[:, 2]] - X[trs[:, 0]])); return np.degrees(np.arccos(np.clip((f[pA] * f[pB]).sum(1), -1, 1)))
    STEP = 0.005; S0 = int(round(AMT / STEP)); S1 = int(round(6.0 / STEP)); SC = [(name, float(v.get("jawOpen", 0.0)), X0) for name, v, X0 in READ + ALONE if float(v.get("jawOpen", 0.0)) > 0]; LEFT.extend(nm for nm, wj, X0 in SC)
    print("######## (d) THE SCAN (B7456 (2)): the amount from %.3f to %.3f mm by %.3f mm (%d steps a face) at the %d faces that carry jawOpen; the quick sum of the band's %d sides against the whole one at the fold's laugh, the greatest difference %.3g degrees" % (S0 * STEP, S1 * STEP, STEP, S1 - S0 + 1, len(SC), len(prs), float(np.abs(angs(Q) - a1).max())))
    for name, wj, X0 in SC:
        base = X0[K].copy(); hit = None; last = None
        for s in range(S0, S1 + 1):
            X0[K] = base + wj * s * STEP / MM * U; a = angs(X0); j = int(a.argmax())
            if a[j] > 90: hit = (s * STEP, float(a[j]), int(prs[j][0]), int(prs[j][1]), int((a > 90).sum()), last); break
            last = (float(a[j]), int(prs[j][0]), int(prs[j][1]))
        X0[K] = base; TURN[name] = hit; LEFT.remove(name)
        if hit is None: print("   %s | jawOpen %.4f | no side of the band reads over 90 at any amount from %.3f to %.3f mm; at %.3f mm the greatest is %.1f (%d, %d), 1776 then moved %.3f mm" % (name, wj, S0 * STEP, S1 * STEP, S1 * STEP, last[0], last[1], last[2], wj * S1 * STEP))
        elif hit[5] is None: print("   %s | jawOpen %.4f | a side reads over 90 ALREADY at %.3f mm: %.1f between triangles %d and %d (sides over 90: %d); stepped no further" % (name, wj, hit[0], hit[1], hit[2], hit[3], hit[4]))
        else: print("   %s | jawOpen %.4f | a side FIRST reads over 90 at %.3f mm: %.1f between triangles %d and %d (sides over 90: %d; 1776 then moved %.3f mm); one step before the greatest was %.1f (%d, %d)" % (name, wj, hit[0], hit[1], hit[2], hit[3], hit[4], wj * hit[0], hit[5][0], hit[5][1], hit[5][2]))
        sys.stdout.flush()
    scan_s = time.time() - ts; print("   the scan's own seconds: %.1f (my forecast: under 10 of the 60) : %s" % (scan_s, "HELD" if scan_s < 10 else "FELL"))
else:
    print("######## (d) THE SCAN: LEFT OUT (the word scan is not on the command line); what row A reads between the amounts named is NOT READ")
print("######## THE FORECAST (gt18_words.txt with gt18_words_note1.txt, not reworded):")
print("   S1 (the controls): HELD (above).")
print("   S2 (the pin holds 68 shapes for rough; today's sum is the pin's for all 68): %d of %d : %s" % (len(alike), len(pinr["shapes"]), "HELD" if len(pinr["shapes"]) == 68 and len(alike) == 68 else "FELL"))
print("   S3 (with the amount jawOpen's sum is neither the pin's nor today's; from 1 to 12 bytes differ): %s : %s" % ("neither" if s1 != pj and s1 != NOW["jawOpen"] else "ONE OF THEM", "HELD" if s1 != pj and s1 != NOW["jawOpen"] and 0 < len(dif) <= 12 else "FELL"))
bad = ["%s at %.3f" % (name, a_) for name, v, X0 in READ for a_ in AMTS[1:] if RES[name][a_]["n90"] > 0]
print("   S4 (at 3.000, 3.500 and 4.000 mm row A reads 0 over 90 at every one of the 13 faces): 1 or more at %d readings%s : %s" % (len(bad), (": " + "; ".join(bad)) if bad else "", "FELL" if bad or len(READ) != 13 else "HELD"))
sp = [RES[name] for name, v, X0 in READ if "close_speak_t14" in name][0]; rng = {3.000: (80, 88), 3.500: (62, 76), 4.000: (50, 66)}
print("   S5 (at Dec 9's close spoken the side 4022 - 4023 reads 80 to 88 at 3.000, 62 to 76 at 3.500, 50 to 66 at 4.000): %s : %s" % ("; ".join("%.2f at %.3f" % (sp[a_]["side"], a_) for a_ in AMTS[1:]), "HELD" if all(rng[a_][0] <= sp[a_]["side"] <= rng[a_][1] for a_ in AMTS[1:]) else "FELL"))
al = [RES[name] for name, v, X0 in ALONE]; s6a = all(r["placed"]["n90"] == 1 and r["placed"]["t"] == [TA, TB] for r in al); s6b = all(r[a_]["n90"] == 0 for r in al for a_ in AMTS)
print("   S6 (jawOpen alone, placed: 1 side over 90 at each weight, the side 4022 - 4023; with each of the four amounts 0 over 90 at both): the placed %s; with the amounts %s : %s" % ("as forecast" if s6a else "NOT as forecast", "0 at every reading" if s6b else "NOT 0 at every reading", "HELD" if s6a and s6b else "FELL"))
if SCAN:
    low = ["%s at %.3f" % (nm, hit[0]) for nm, hit in TURN.items() if hit is not None and hit[0] <= 4.000 + 1e-9]
    print("   S7 (at none of the 9 faces does a side read over 90 at any amount from 2.835 to 4.000 mm): faces scanned %d; turning at or under 4.000: %d%s : %s" % (len(TURN), len(low), (": " + "; ".join(low)) if low else "", "FELL" if low or len(TURN) != 9 else "HELD"))
else:
    print("   S7: NOT READ (the scan did not run)")
signal.alarm(0); el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free2 = shutil.disk_usage("/").free // (1024 * 1024)
print("   S8 (exit 0 in 0.5 to 30 s; peak under 300 MB; root's free MB unchanged): %.2f s, %d MB, root %d MB then %d MB : %s (the exit is the guard's line below)" % (el, pk, free, free2, "HELD" if 0.5 <= el <= 30.0 and pk < 300 and free == free2 else "FELL"))
print("######## ended in %.2f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, memory available %d MB | nothing was written but this print" % (el, BOUND, pk, free2, [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]))

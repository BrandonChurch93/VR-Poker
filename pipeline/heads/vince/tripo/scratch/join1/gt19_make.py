# gt19_make.py -- the ONE make with its ONE read in ONE process granted by the lead's B7465 (4); words, forecast and bound in
# gt19_words.txt (3d2cd722), pushed before this file existed. It writes ONE file, /dev/shm/join1/gt19/vince-head.rough.glb: the placed
# rough with 3.000 mm at weight 1 added to jawOpen's entry of point 1776 alone (12 bytes of the sparse values), and reads it: size,
# row A at the 13 faces, the 68 sums against the pin, the row of line 405 by its own lines, the rows of lines 585 and 719 by
# gt11_rows.py's own lines. The placed file is opened for reading only. The functions unit, band, sides, cross, ang, lay, tang, across
# and the faces of the list are gt18_three.py's own lines. Not committed; nothing placed, named, offered or laid.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt19_make.py        (cwd = the clone)
import sys, os, io, time, shutil, signal, hashlib, json, struct, resource, contextlib
sys.dont_write_bytecode = True
BOUND = 20; t00 = time.time(); mbf = lambda p_: shutil.disk_usage(p_).free // (1024 * 1024); free = mbf("/"); shm0 = mbf("/dev/shm")
memf = lambda: [int(l.split()[1]) // 1024 for l in open("/proc/meminfo") if l.startswith("MemAvailable")][0]; mem = memf()
STAGE = ["before the make"]
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of %d s, %s: what is printed above is all that was read" % (BOUND, STAGE[0]), file=sys.__stdout__); sys.__stdout__.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("gt19_make.py | the bound %d s | at the start root free %d MB, memory available %d MB (no run with either under 1,640 MB), /dev/shm %d MB" % (BOUND, free, mem, shm0))
if free < 1640 or mem < 1640:
    print("STOP: root or memory under 1,640 MB"); sys.exit(96)
OUTD = "/dev/shm/join1/gt19"; COPY = OUTD + "/vince-head.rough.glb"
if os.path.exists(COPY):
    print("NOT RUN: %s is there already; the ONE make is not made twice." % COPY); sys.exit(4)
import numpy as np
HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT, mouth_read as MR
src = "public/assets/men/vince-head.rough.glb"; specf = "pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json"; W = json.load(open(specf))["shapes"]
ROUGH = "cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f"; SIZE = 3539896
TA, TB = 4022, 4023; OLD = ([1689, 1776, 1767], [1689, 1767, 1870]); K = 1776; MM = 1000.0; AMT = 3.000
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
sha = lambda b_: hashlib.sha256(b_).hexdigest()
raw = open(src, "rb").read(); sh = sha(raw)
print("######## (0) THE FILES: rough %s, %d B, sha256 %s (%s) | the shapes %s, %d shapes named" % (src, len(raw), sh, "the placed rough" if sh == ROUGH else "NOT the placed rough", specf, len(W)))
if sh != ROUGH or len(raw) != SIZE:
    print("STOP: the rough file is not the placed one. Nothing is written."); sys.exit(5)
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
# ---- the faces of the list (gt18_three.py's own lines)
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
G11 = "/dev/shm/join1/gt11_rows.py"; G11S = open(G11).read()
def gt11():
    ns = {}; exec("".join(G11S.splitlines(True)[24:28]), ns); return ns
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
SPK = [(v, X0) for name, v, X0 in READ if "close_speak_t14" in name]
ok = len(prs) == 32 and int((a0 > 90).sum()) == 0 and int((a1 > 90).sum()) == 1 and ("%.1f" % a1[w]) == "167.0" and sorted(int(x) for x in prs[w]) == [TA, TB] and tri[TA].tolist() == OLD[0] and tri[TB].tolist() == OLD[1]
ok3 = ("%.4f" % across(P)) == "-0.4721" and ("%.4f" % across(Q)) == "0.7400"; ok4 = ("%.3f, %.3f, %.3f" % (inL[0], inL[1], inL[2])) == "0.025, -0.998, -0.064"
c1 = tang(moved(Q, W["jawOpen"], AMT, U)); c2 = tang(moved(SPK[0][1], SPK[0][0].get("jawOpen", 0.0), AMT, U)) if SPK else float("nan"); ok5 = ("%.2f" % c1) == "26.70" and ("%.2f" % c2) == "84.95"
print("   THE CONTROLS ON THE PLACED FILE: the band %d points, %d sides; over 90 degrees %d at rest, %d at the fold's laugh; the greatest %.1f between triangles %d and %d : %s | 1776 stands %.4f mm across at rest and %.4f at the fold's laugh : %s | the across way at the fold's laugh (%.3f, %.3f, %.3f) : %s | in memory with %.3f mm the side 4022 - 4023 reads %.2f at the fold's laugh and %.2f at Dec 9's close spoken : %s | faces read %d of %d"
      % (inb.sum(), len(prs), (a0 > 90).sum(), (a1 > 90).sum(), a1[w], prs[w][0], prs[w][1], "HOLDS" if ok else "DOES NOT HOLD", across(P), across(Q), "HOLDS" if ok3 else "DOES NOT HOLD", inL[0], inL[1], inL[2], "HOLDS" if ok4 else "DOES NOT HOLD", AMT, c1, c2, "HOLDS" if ok5 else "DOES NOT HOLD", len(READ), len(FACES)))
# ---- the pin today
pinsj = json.load(open("pipeline/heads/vince/tripo/shape_pins.json")); pinr = pinsj["rough"]; NPIN = int(pinr["points"]); cut = 12 * NPIN
def summ(arr):
    b_ = np.ascontiguousarray(arr, "<f4").tobytes(); return hashlib.sha256(b_[:min(len(b_), cut)]).hexdigest()
def sums(path):
    gm_ = MR.load(path); h_ = gm_["head"]; now = {k: summ(gm_["acc"](tg["POSITION"])) for k, tg in zip(h_["names"], h_["targets"])}
    return gm_, now, [k for k in pinr["shapes"] if now.get(k) == pinr["shapes"][k]], [k for k in pinr["shapes"] if k in now and now[k] != pinr["shapes"][k]], [k for k in pinr["shapes"] if k not in now]
gm, NOW, alike, notal, gone = sums(src); h = gm["head"]
j0 = np.ascontiguousarray(gm["acc"](h["targets"][h["names"].index("jawOpen")]["POSITION"]), "<f4").reshape(-1, 3).copy()
okp = len(pinr["shapes"]) == 68 and len(alike) == 68
print("   THE PIN TODAY (shape_pins.json: the pair before %s, the mend names %s, rough points %d, rough shapes %d): shapes whose sum on the placed rough is the pin's: %d of %d : %s" % (pinsj["pairBefore"][:8], pinsj["theMendNames"] or "no shape", NPIN, len(pinr["shapes"]), len(alike), len(pinr["shapes"]), "HOLDS" if okp else "DOES NOT HOLD"))
# ---- the row of line 405, by its own lines (test lines 405 to 456)
LJ = gt11()["LJ050"]
def r405(path):
    gm_ = MR.load(path); h_ = gm_["head"]; P0_ = np.asarray(h_["P"], float); T0_ = np.asarray(h_["T"]).astype(np.int64).reshape(-1, 3); part_ = np.asarray(h_["part"]).astype(int); n_ = len(P0_); names_ = list(h_["names"])
    ex_ = h_["node"].get("extras", {}); sk_ = ex_["partNumbers"]["skin"]; behind = np.zeros(n_, bool); behind[np.asarray(ex_["skinBehindTheLips"], int)] = True
    DA_ = {k_: np.asarray(gm_["acc"](h_["targets"][names_.index(k_)]["POSITION"])).astype(float).reshape(-1, 3) for k_ in list(LJ) + ["jawOpen"] if k_ in names_}
    step = np.linalg.norm(DA_["jawOpen"], axis=1); most = float(step.max()); lower = (part_ == sk_) & (step >= 0.5 * most); fold = lower & behind; shows = lower & ~behind
    D_ = np.zeros((n_, 3))
    for k_, v_ in LJ.items():
        if v_ and k_ in DA_: D_ += float(v_) * DA_[k_]
    Qp = (P0_ + D_).astype(np.float32).astype(float); rim = []
    for c in T0_[fold[T0_].any(1)]:
        for e in range(3):
            if shows[c[e]] and shows[c[(e + 1) % 3]]: rim.append((int(c[e]), int(c[(e + 1) % 3])))
    R = np.array(rim, dtype=np.int64).reshape(-1, 2); xa = Qp[R[:, 0], 0]; xb = Qp[R[:, 1], 0]; ya = Qp[R[:, 0], 1]; yb = Qp[R[:, 1], 1]; xl = np.minimum(xa, xb) - 5e-5; xh = np.maximum(xa, xb) + 5e-5
    flat = np.abs(xb - xa) < 1e-12; den = np.where(flat, 1.0, xb - xa); points = 0; over = 0; highest = -np.inf; hi_at = -1
    for i in np.nonzero(fold & (np.abs(Qp[:, 0]) < 0.036))[0]:
        points += 1; x = Qp[i, 0]; m_ = (x >= xl) & (x <= xh)
        if not m_.any(): continue
        u_ = np.where(flat[m_], 0.0, np.clip((x - xa[m_]) / den[m_], 0, 1)); y = float((ya[m_] + u_ * (yb[m_] - ya[m_])).max()); stands = float(Qp[i, 1]) - y
        if stands > highest: highest = stands; hi_at = int(i)
        if stands > 0.0005: over += 1
    return dict(points=points, rim=len(rim), over=over, highest=highest * MM, hi_at=hi_at, most=most * MM, step=float(step[K]) * MM, lower=bool(lower[K]), fold=bool(fold[K]), shows=bool(shows[K]), rimend=int((R == K).sum()))
def say405(r): return "%d points of the lower lip's fold within 36 mm of the middle, %d rim edges; %d stand over 0.5 mm over the rim, the highest %.2f mm (point %d) | jawOpen's greatest step %.3f mm, 1776's %.3f mm; 1776 is %s the lower lip's skin, %s named behind the lips, an end of %d rim edge(s)" % (
    r["points"], r["rim"], r["over"], r["highest"], r["hi_at"], r["most"], r["step"], "of" if r["lower"] else "NOT of", "is" if r["fold"] else "not", r["rimend"])
R405P = r405(src)
print("######## THE PLACED FILE'S OWN ROWS, read before the make\n   the row of line 405 (my lines after the test's 405 to 456; the test's console line is not in the kept log): %s | the row as worded (over 20 points, 0 over): %s" % (say405(R405P), "holds" if R405P["points"] > 20 and R405P["over"] == 0 else "red"))
# ---- the rows of lines 585 and 719 by gt11_rows.py's own lines, one file a run
OLDF = 'FILES = [("film", "/dev/shm/join1/gt11/vince-head.film.glb"), ("rough", "/dev/shm/join1/gt11/vince-head.rough.glb")]'; OLDA = "signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)"; OLDE = "signal.alarm(0)"
cnt = (G11S.count(OLDF), G11S.count(OLDA), G11S.count(OLDE)); g11blob = hashlib.sha1(b"blob %d\0" % len(G11S.encode()) + G11S.encode()).hexdigest()
def rows11(path):
    s_ = G11S.replace(OLDF, "FILES = [(\"rough\", %r)]" % path).replace(OLDA, "pass").replace(OLDE, "pass"); ns = {"__name__": "gt11_rows_in_gt19"}; buf = io.StringIO(); code = None
    with contextlib.redirect_stdout(buf):
        try: exec(compile(s_, "gt11_rows.py as gt19_make.py runs it", "exec"), ns)
        except SystemExit as e_: code = e_.code
    lines = buf.getvalue().splitlines(); rec = ns.get("REC", {}).get("rough"); oks = ns.get("OKS", {}).get("rough")
    return dict(code=code, lines=len(lines), rec=rec, oks=oks, stop=[l_ for l_ in lines if l_.startswith("STOP") or l_.startswith("NOT RUN")])
N4 = ("rest", "scowl", "sideEye", "smile")
def say585(r): q = r["rec"]["P0"]["585"]; return "the stick stands %+.2f mm clear of the lower jaw's skin at %.1f mm along; the row as worded (-0.3 to +0.5): %s; its control against the kept log of the placed pair: %s" % (q["clear"], q["at"] * 0.5, "holds" if q["holds"] else "red", "HOLDS" if r["oks"]["585"] else "DOES NOT HOLD")
def say719(r): qq = r["rec"]["S0"]["q"]; return "%s | the row as worded: %s; its control against the kept log: %s" % ("; ".join("%s up %.2f lo %.2f past %+.2f at %.1f" % (n_, qq[n_]["um"], qq[n_]["lm"], qq[n_]["clear"], qq[n_]["pa"] * 0.5) for n_ in N4), "holds" if all(qq[n_]["holds"] for n_ in N4) else "red", "HOLDS" if r["oks"]["719"] else "DOES NOT HOLD")
print("   gt11_rows.py (%s, blob %s): the three lines this tool replaces are found %d, %d and %d times (1 each looked for): its two files become ONE file a run, its own alarm is left out (this tool's alarm stands)" % (G11, g11blob, cnt[0], cnt[1], cnt[2]))
RP = rows11(src) if cnt == (1, 1, 1) else dict(code="not run", lines=0, rec=None, oks=None, stop=[])
okr = RP["rec"] is not None and RP["oks"] is not None and RP["code"] is None
if okr: print("   the row of line 585, the placed: %s\n   the row of line 719, the placed: %s\n   gt11_rows.py printed %d lines on the placed file; they carry rows 596, 665, 540 and P2, which are not asked: all %d WITHHELD here, the two rows above said from its own numbers" % (say585(RP), say719(RP), RP["lines"], RP["lines"]))
else: print("   gt11_rows.py's lines did NOT read on the placed file (its exit %s; %d lines; %s)" % (RP["code"], RP["lines"], " | ".join(RP["stop"]) or "no stop line"))
okc = okr and RP["oks"]["585"] and RP["oks"]["719"]
if not (ok and ok3 and ok4 and ok5 and okp and okc and len(READ) == 13):
    print("   A CONTROL DOES NOT HOLD: the tool stops here, BEFORE the make. NOTHING IS WRITTEN."); print("   M1 (the controls): FELL"); sys.exit(4)
# ---- THE MAKE
jlen, jtype = struct.unpack_from("<II", raw, 12); magic, ver, total = struct.unpack_from("<III", raw, 0); J = json.loads(raw[20:20 + jlen]); blen, btype = struct.unpack_from("<II", raw, 20 + jlen); b0 = 28 + jlen
hn = [n for n in J["nodes"] if n.get("name") == "head"]; why = None; voff = -1; at = -1; ai = -1
if magic != 0x46546C67 or jtype != 0x4E4F534A or btype != 0x004E4942 or total != len(raw) or len(hn) != 1: why = "the file's header does not read as a glb of one JSON and one BIN chunk with one head"
else:
    mesh = J["meshes"][hn[0]["mesh"]]; prims = mesh["primitives"]; tn = list(mesh["extras"]["targetNames"]); ai = prims[0]["targets"][tn.index("jawOpen")]["POSITION"]; a = J["accessors"][ai]; sp = a.get("sparse")
    if len(prims) != 1 or a["componentType"] != 5126 or a["type"] != "VEC3" or sp is None or "bufferView" in a or sp["indices"]["componentType"] not in (5123, 5125): why = "jawOpen's accessor is not a float32 VEC3 sparse one without a view of its own"
    else:
        vi = sp["values"]["bufferView"]; ii = sp["indices"]["bufferView"]; bvv = J["bufferViews"][vi]; bvi = J["bufferViews"][ii]
        users = [k_ for k_, x_ in enumerate(J["accessors"]) if k_ != ai and (x_.get("bufferView") in (vi, ii) or (x_.get("sparse") or {}).get("values", {}).get("bufferView") in (vi, ii) or (x_.get("sparse") or {}).get("indices", {}).get("bufferView") in (vi, ii))]
        v0 = bvv.get("byteOffset", 0); v1 = v0 + bvv["byteLength"]; lap = [k_ for k_, x_ in enumerate(J["bufferViews"]) if k_ != vi and x_.get("byteOffset", 0) < v1 and x_.get("byteOffset", 0) + x_["byteLength"] > v0]
        ix = np.frombuffer(raw, "<u2" if sp["indices"]["componentType"] == 5123 else "<u4", sp["count"], b0 + bvi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(np.int64); hit = np.nonzero(ix == K)[0]
        if users or lap: why = "the values' view is used by another accessor (%s) or lies over another view (%s)" % (users, lap)
        elif len(hit) != 1: why = "point 1776 is found %d times among the %d sparse entries" % (len(hit), sp["count"])
        else:
            at = int(hit[0]); voff = b0 + v0 + sp["values"].get("byteOffset", 0) + 12 * at; old = np.frombuffer(raw, "<f4", 3, voff).copy(); new = (old.astype(np.float64) + AMT / MM * U).astype("<f4")
            if not np.array_equal(old, j0[K]): why = "the 12 bytes found are not 1776's entry as mouth_read reads it"
            elif not all(a["min"][c_] <= float(new[c_]) <= a["max"][c_] for c_ in range(3)): why = "the entry with the amount passes the accessor's min or max"
if why is not None:
    print("######## THE MAKE: STOP: %s. NOTHING IS WRITTEN." % why); print("   M2: FELL (no copy)"); sys.exit(6)
out = bytearray(raw); out[voff:voff + 12] = new.tobytes(); out = bytes(out); os.makedirs(OUTD, exist_ok=True); STAGE[0] = "at or after the writing of the copy"
with open(COPY, "wb") as fh: fh.write(out)
raw2 = open(COPY, "rb").read(); dif = np.nonzero(np.frombuffer(raw, np.uint8) != np.frombuffer(raw2, np.uint8))[0] if len(raw2) == len(raw) else np.zeros(0, int); outside = int(((dif < voff) | (dif >= voff + 12)).sum())
print("######## THE MAKE: jawOpen is target %d of the head's one primitive, accessor %d, sparse (%d entries; indices view %d, values view %d); 1776 is entry %d; its 12 bytes lie from byte %d of the file | the amount %.3f mm along (%.3f, %.3f, %.3f) | 1776's entry (mm): placed (%.4f, %.4f, %.4f), made (%.4f, %.4f, %.4f); the accessor's min (%.4f, %.4f, %.4f) and max (%.4f, %.4f, %.4f) mm are not passed; the JSON chunk is not touched"
      % (tn.index("jawOpen"), ai, sp["count"], ii, vi, at, voff, AMT, U[0], U[1], U[2], old[0] * MM, old[1] * MM, old[2] * MM, new[0] * MM, new[1] * MM, new[2] * MM, a["min"][0] * MM, a["min"][1] * MM, a["min"][2] * MM, a["max"][0] * MM, a["max"][1] * MM, a["max"][2] * MM))
m2 = len(raw2) == SIZE and 1 <= len(dif) <= 12 and outside == 0
print("######## (1) WRITTEN %s | %d B (the placed %d B: %s) | sha256 %s | bytes that differ from the placed file: %d, of them outside 1776's twelve: %d" % (COPY, len(raw2), SIZE, "the same size" if len(raw2) == SIZE else "NOT the same size", sha(raw2), len(dif), outside))
# ---- (2) row A on the copy
g2 = LT.load(COPY); P2 = np.asarray(g2["P"], dtype=np.float64); T2 = g2["T"]; inb2, pt2 = band(g2); prs2 = sides(g2["tri"], inb2, pt2["grp"])
m3 = np.array_equal(g2["tri"], tri) and np.array_equal(inb2, inb) and sorted(tuple(sorted(int(x) for x in p_)) for p_ in prs2) == sorted(tuple(sorted(int(x) for x in p_)) for p_ in prs) and np.array_equal(P2, P)
def rd(X):
    a = ang(X, tri, prs); o = np.argsort(-a)[:3]; return dict(n90=int((a > 90).sum()), three="; ".join("%.1f (%d, %d)" % (a[q], prs[q][0], prs[q][1]) for q in o), side=tang(X), ac=across(X))
def say(r): return "sides over 90: %d | the three greatest: %s | the side 4022 - 4023 %.2f | 1776 stands %+.4f mm across" % (r["n90"], r["three"], r["side"], r["ac"])
print("######## (2) ROW A ON THE COPY AT THE 13 FACES | the copy's own band: %d points, %d sides; its points, its sides, its triangles and its rest places are the placed file's: %s" % (inb2.sum(), len(prs2), "YES" if m3 else "NO"))
RES = {}
for name, v, X0 in READ:
    wj = float(v.get("jawOpen", 0.0)); r0 = rd(X0); rm = rd(moved(X0, wj, AMT, U)); rc = rd(lay(P2, T2, v)); RES[name] = (r0, rm, rc)
    print("   %s | jawOpen %.4f\n      the placed: %s\n      in memory with %.3f mm: %s\n      THE COPY: %s | 1776 lies %.4f mm from its place on the placed file" % (name, wj, say(r0), AMT, say(rm), say(rc), float(np.linalg.norm(lay(P2, T2, v)[K] - X0[K])) * MM))
# ---- (3) the pin on the copy
gm2, NOW2, alike2, notal2, gone2 = sums(COPY)
print("######## (3) THE 68 SUMS OF THE COPY AGAINST THE PIN: the pin's: %d of %d | not the pin's: %s | in the pin and not in the copy: %s | jawOpen: the pin's %s..., the copy's %s..." % (len(alike2), len(pinr["shapes"]), ", ".join(notal2) or "none", ", ".join(gone2) or "none", pinr["shapes"].get("jawOpen", "")[:16], NOW2.get("jawOpen", "")[:16]))
# ---- (4) and (5) the rows on the copy
R405C = r405(COPY); RC = rows11(COPY); okrc = RC["rec"] is not None and RC["oks"] is not None and RC["code"] is None
print("######## (4) THE ROW OF LINE 405 ON THE COPY: %s | the row as worded: %s\n      the placed, again: %s" % (say405(R405C), "holds" if R405C["points"] > 20 and R405C["over"] == 0 else "red", say405(R405P)))
if okrc: print("######## (5) THE ROWS OF LINES 585 AND 719 ON THE COPY (gt11_rows.py's own lines; %d lines printed by it, all WITHHELD as above)\n   the row of line 585, THE COPY: %s\n      the placed, again: %s\n   the row of line 719, THE COPY: %s\n      the placed, again: %s" % (RC["lines"], say585(RC), say585(RP), say719(RC), say719(RP)))
else: print("######## (5) THE ROWS OF LINES 585 AND 719 ON THE COPY: NOT READ (gt11_rows.py's exit %s; %d lines; %s)" % (RC["code"], RC["lines"], " | ".join(RC["stop"]) or "no stop line"))
# ---- the forecast
print("######## THE FORECAST (gt19_words.txt, not reworded):")
print("   M1 (the controls on the placed file, the pin today, the placed rows' controls): HELD (above).")
print("   M2 (the copy is %d B; from 1 to 12 bytes differ, none outside 1776's twelve): %d B, %d differ, %d outside : %s" % (SIZE, len(raw2), len(dif), outside, "HELD" if m2 else "FELL"))
print("   M3 (the copy's own band is the placed file's): %s" % ("HELD" if m3 else "FELL"))
bad = ["%s (%d)" % (name, RES[name][2]["n90"]) for name, v, X0 in READ if RES[name][2]["n90"] > 0]
print("   M4 (row A on the copy: 0 sides over 90 at every one of the 13 faces): faces with 1 or more: %d%s : %s" % (len(bad), (": " + "; ".join(bad)) if bad else "", "FELL" if bad or len(READ) != 13 else "HELD"))
want = (("the fold's laugh (the spec)", 26.70), ("presets.json faces.laugh", 31.11), ("row 585's shapes", 61.87), ("close_speak_t14", 84.95)); got5 = []
for key, val in want:
    hitn = [name for name, v, X0 in READ if key in name]; got5.append((key, val, RES[hitn[0]][2]["side"] if len(hitn) == 1 else float("nan")))
print("   M5 (the side 4022 - 4023 on the copy 26.70, 31.11, 61.87 and 84.95, each within 0.03): %s : %s" % ("; ".join("%.2f (%s)" % (x_, k_) for k_, v_, x_ in got5), "HELD" if all(abs(x_ - v_) <= 0.03 for k_, v_, x_ in got5) else "FELL"))
print("   M6 (67 of 68 shapes the pin's; jawOpen alone not): %d of %d; not the pin's: %s : %s" % (len(alike2), len(pinr["shapes"]), ", ".join(notal2) or "none", "HELD" if len(alike2) == 67 and notal2 == ["jawOpen"] and not gone2 else "FELL"))
m7 = R405C["points"] == R405P["points"] and R405C["rim"] == R405P["rim"] and R405C["over"] <= R405P["over"]
print("   M7 (row of line 405: the same count of fold points and rim edges; the count over 0.5 mm on the copy not greater): points %d and %d, rim edges %d and %d, over %d (placed) and %d (the copy) : %s" % (R405P["points"], R405C["points"], R405P["rim"], R405C["rim"], R405P["over"], R405C["over"], "HELD" if m7 else "FELL"))
if okrc:
    c585 = RC["rec"]["P0"]["585"]["clear"]; print("   M8 (row of line 585: the placed control holds; on the copy between -4.00 and -2.40 mm clear): %+.2f : %s" % (c585, "HELD" if -4.00 <= c585 <= -2.40 else "FELL"))
    qp = RP["rec"]["S0"]["q"]; qc = RC["rec"]["S0"]["q"]; d719 = max(max(abs(qc[n_]["um"] - qp[n_]["um"]), abs(qc[n_]["lm"] - qp[n_]["lm"]), abs(qc[n_]["clear"] - qp[n_]["clear"]), abs(qc[n_]["pa"] - qp[n_]["pa"]) * 0.5) for n_ in N4)
    print("   M9 (row of line 719: on the copy the control holds and every number is the placed's to 0.01 mm): the control %s; the greatest difference %.4f mm : %s" % ("HOLDS" if RC["oks"]["719"] else "DOES NOT HOLD", d719, "HELD" if RC["oks"]["719"] and d719 <= 0.01 else "FELL"))
else:
    print("   M8: NOT READ | M9: NOT READ : FELL (the rows' lines did not read on the copy)")
signal.alarm(0); el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free2 = mbf("/"); shm2 = mbf("/dev/shm")
print("   M10 (exit 0 in 1.5 to 16 s; peak under 400 MB; root's free MB unchanged; /dev/shm less by 3 to 4 MB): %.2f s, %d MB, root %d MB then %d MB, /dev/shm %d MB then %d MB : %s (the exit is the guard's line below)" % (el, pk, free, free2, shm0, shm2, "HELD" if 1.5 <= el <= 16.0 and pk < 400 and free == free2 and 3 <= shm0 - shm2 <= 4 else "FELL"))
print("######## ended in %.2f s (the bound %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, memory available %d MB | written: the copy alone, beside this print; not committed; nothing placed, named, offered or laid" % (el, BOUND, pk, free2, memf()))

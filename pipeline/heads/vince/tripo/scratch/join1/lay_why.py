"""lay_why.py [again] -- ONE READ BY FILE (lay_why_words.txt, pushed before this tool existed; the lead's B6919 (1)).
For row 719's four faces (FACES.rest, scowl, sideEye, smile of pipeline/heads/vince/presets.json) and each step of the lay of rows_turn.py's sum A
(the whole stick moved by s along one unit a file, s = 0.0 to 2.0 mm by 0.1; the unit found again here at s = 0): which skin carries the least past
the lips, whether the place of the least is the first place the row reads, how many places lie under one radius and from where the line stays clear.
The standing film and rough files; the row as tests/faces.head.vince.test.ts has it; the stick's lay as rows_turn.py's. CONTROLS first (the kept log
and my table at s = 0; the pushed rows_turn_lay.print.txt at every step). No make, no draw, no page run, no test run. It writes nothing but its
print. Ends itself at its bound of 65 s; with the word "again" 97 s (B6919 (4))."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
AGAIN = len(sys.argv) > 1 and sys.argv[1] == "again"; BOUND = 97 if AGAIN else 65; FORE = 45
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("lay_why.py%s | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" again" if AGAIN else "", BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"; PRE = "pipeline/heads/vince/presets.json"; LAY = "/dev/shm/join1/rows_turn_lay.print.txt"
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
T5 = {"film": -0.69, "rough": -0.71}; STEPS = [round(i * 0.1, 1) for i in range(21)]; NAMES = ("rest", "scowl", "sideEye", "smile")
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
pre = json.load(open(PRE)); FACES = dict(pre["faces"]); FACES.update(pre.get("more", {}))
print("######## (0) THE FILES: %s | presets %s blob %s | the kept log %s blob %s | the lay sum's print %s blob %s" % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), PRE, gb(PRE), LOG, gb(LOG), LAY, gb(LAY)))
L719 = {}
p719 = re.compile(r"faces: Vince's (film|rough) head, (rest|scowl|sideEye|smile): the toothpick .*?its middle line comes within ([0-9.]+) mm of the upper lip's showing skin \(at ([0-9.]+) mm along\) and ([0-9.]+) mm of the lower lip's \(at ([0-9.]+) mm\); radius ([0-9.]+) mm; past the lips it stays (-?[0-9.]+) mm clear of all skin")
for ln in open(LOG):
    m_ = p719.search(ln)
    if m_ and (m_.group(1), m_.group(2)) not in L719: L719[(m_.group(1), m_.group(2))] = tuple(float(m_.group(i_)) for i_ in (3, 4, 5, 6, 8))
PL = {"film": {}, "rough": {}}; seen_s = []; pface = re.compile(r"(rest|scowl|sideEye|smile) up ([0-9.]+) lo ([0-9.]+) past ([-+][0-9.]+) at ([0-9.]+)")
for ln in open(LAY):
    m_ = re.match(r"   s ([0-9.]+) \| 719 ", ln)
    if not m_: continue
    seen_s.append(m_.group(1)); tier_ = "film" if len(seen_s) <= 21 else "rough"
    for f_ in pface.finditer(ln.split(" | 585 ")[0]): PL[tier_][(m_.group(1), f_.group(1))] = (float(f_.group(4)), float(f_.group(5)))
print("   the kept log's lines of row 719 read: %d of 8 | the lay sum's step lines read: %d of 42, its reads of row 719: film %d of 84, rough %d of 84" % (len(L719), len(seen_s), len(PL["film"]), len(PL["rough"])))
if not (len(L719) == 8 and len(seen_s) == 42 and len(PL["film"]) == 84 and len(PL["rough"]) == 84): print("STOP: the lines are not read as wanted."); sys.exit(4)
def tri_q(p, A, B, C):
    ab = B - A; ac = C - A; ap = p - A; d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - B; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - C; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; Q = np.zeros_like(A); done = np.zeros(len(A), bool)
    def put(m, val):
        mm = m & ~done; Q[mm] = val[mm]; done[mm] = True
    with np.errstate(divide="ignore", invalid="ignore"):
        put((d1 <= 0) & (d2 <= 0), A); put((d3 >= 0) & (d4 <= d3), B)
        put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + (d1 / (d1 - d3))[:, None] * ab); put((d6 >= 0) & (d5 <= d6), C)
        put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + (d2 / (d2 - d6))[:, None] * ac)
        put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), B + ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[:, None] * (C - B))
        den = va + vb + vc; put(~done, A + ab * (vb / den)[:, None] + ac * (vc / den)[:, None])
    d = np.linalg.norm(p - Q, axis=1); return np.where(np.isfinite(d), d, np.inf), Q
def pernear(along, P, tris):
    """for each place: the nearest it comes to the triangles (the row's own first sieve: the first corner within 30 mm on each axis), the nearest point and the triangle's place in the list (-1: none)"""
    A = P[tris[:, 0]]; B = P[tris[:, 1]]; C = P[tris[:, 2]]; out = np.full(len(along), np.inf); pts = np.zeros((len(along), 3)); who = np.full(len(along), -1)
    for k, p in enumerate(along):
        ok = np.nonzero((np.abs(A - p) <= 0.03).all(1))[0]
        if len(ok):
            d, Q = tri_q(p, A[ok], B[ok], C[ok]); i = int(np.argmin(d)); out[k] = float(d[i]); pts[k] = Q[i]; who[k] = int(ok[i])
    return out, pts, who
def cut(P, tris, along):
    """the triangles whose first corner lies within 33.5 mm an axis of the stick's places at step 0: every triangle the row's sieve can take at any step (the stick moves 2.0 mm at the most), and no result changed"""
    A = P[tris[:, 0]]; return tris[((A >= along.min(0) - 0.0335) & (A <= along.max(0) + 0.0335)).all(1)]
unit = lambda x: x / np.linalg.norm(x)
TOT = {"reads": 0, "lower": 0, "first": 0, "far": 0.0, "never": 0}; CTL = {}
for tier, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]; ex = h["node"].get("extras", {}); pn = ex["partNumbers"]; sk = pn["skin"]
    behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
    step = np.linalg.norm(DA[names.index("jawOpen")], axis=1); most = float(step.max())
    skinT = T0[(part[T0] == sk).all(1)]; low = (step[skinT] >= 0.5 * most).all(1); up_ = (step[skinT] < 0.5 * most).all(1); shows = (~behind[skinT]).all(1)
    lowerShowing = skinT[low & shows]; upperShowing = skinT[up_ & shows]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    def kind(rows):
        nb = int(behind[rows].sum())
        if nb: return "skin with %d corner%s behind the lips" % (nb, "" if nb == 1 else "s")
        if (step[rows] >= 0.5 * most).all(): return "THE LOWER LIP'S showing skin"
        if (step[rows] < 0.5 * most).all(): return "THE UPPER LIP'S showing skin"
        return "other skin (showing; of neither jaw kind)"
    def posed(face):
        D = np.zeros((N, 3))
        for k_, v in face.items():
            if v and k_ in names: D += float(v) * DA[names.index(k_)]
        return (P0 + D).astype(np.float32).astype(float)
    def stick(face):
        at = rest_at.copy()
        for nm_, mv in ride.items():
            w = float(face.get(nm_, 0) or 0)
            if w: at += w * np.array(mv[:3], float)
        c = math.cos(TURN); s = math.sin(TURN); Q = S0.copy(); Q[:, 0] = c * S0[:, 0] - s * S0[:, 1]; Q[:, 1] = s * S0[:, 0] + c * S0[:, 1]; at = at + OFF; Q = Q + at
        mid = Q.mean(0); V = Q - mid; d = np.array([0.6, -0.3, 0.7])
        for it in range(20):
            nx = ((V @ d)[:, None] * V).sum(0); d = nx / np.linalg.norm(nx)
        t = V @ d; lo = float(t.min()); hi = float(t.max()); off_ = np.linalg.norm(V - t[:, None] * d, axis=1); radius = float(off_.max()); inner = mid + lo * d; outer = mid + hi * d
        if not (abs(inner[0]) <= abs(outer[0])): inner, outer = outer, inner; d = -d
        far = hi - lo; ts = np.arange(0, int(math.floor(far / 0.0005 + 1e-9)) + 1) * 0.0005; along = inner[None] + ts[:, None] * d[None]
        return dict(radius=radius, along=along, length=far)
    C = {}
    for n_ in NAMES:
        P = posed(FACES[n_]); st = stick(FACES[n_]); C[n_] = dict(P=P, st=st, U=cut(P, upperShowing, st["along"]), L=cut(P, lowerShowing, st["along"]), S=cut(P, skinT, st["along"]))
    def read(n_, x, un):
        c = C[n_]; al = c["st"]["along"] if (un is None or x == 0) else c["st"]["along"] + x * 1e-3 * un; rad = c["st"]["radius"]
        dU, qU, wU = pernear(al, c["P"], c["U"]); dL, qL, wL = pernear(al, c["P"], c["L"]); ua = int(np.argmin(dU)); la = int(np.argmin(dL)); frm = max(ua, la) + 8
        dS, qS, wS = pernear(al[frm:], c["P"], c["S"]); k = int(np.argmin(dS)); under = np.nonzero(dS < rad)[0]; run = 0
        while run < len(dS) and dS[run] < rad: run += 1
        never = bool(len(under) and under[-1] == len(dS) - 1); cf = frm + (int(under[-1]) + 1 if len(under) else 0); rows = c["S"][wS[k]]
        return dict(um=float(dU[ua]) * 1000, ua=ua, lm=float(dL[la]) * 1000, la=la, frm=frm, pa=frm + k, least=float(dS[k]) * 1000, clear=(float(dS[k]) - rad) * 1000, q=qS[k], p=al[frm + k], rows=rows, kind=kind(rows),
                    run=run, nunder=len(under), cf=cf, never=never, places=len(al))
    print("######## %s, %s: rows %d, triangles %d | skin triangles %d, of them the lower lip's showing %d, the upper lip's showing %d | the stick %.2f mm long, radius %.2f mm, %d places along"
          % (tier, path, N, len(T0), len(skinT), len(lowerShowing), len(upperShowing), C["rest"]["st"]["length"] * 1000, C["rest"]["st"]["radius"] * 1000, len(C["rest"]["st"]["along"])))
    R0 = {n_: read(n_, 0, None) for n_ in NAMES}; un = unit(np.sum([unit(R0[n_]["p"] - R0[n_]["q"]) for n_ in NAMES], axis=0)); c0 = abs(R0["rest"]["clear"] - T5[tier]) <= 0.01
    for n_ in ("scowl", "sideEye", "smile"):
        q7 = R0[n_]; lg7 = L719[(tier, n_)]; c0 = c0 and abs(q7["um"] - lg7[0]) <= 0.01 and abs(q7["ua"] * 0.5 - lg7[1]) < 0.01 and abs(q7["lm"] - lg7[2]) <= 0.01 and abs(q7["la"] * 0.5 - lg7[3]) < 0.01 and abs(q7["clear"] - lg7[4]) <= 0.01
    print("   THE UNIT of the lay's move, found again at s = 0: (%.3f, %.3f, %.3f) (x his left, y up, z front) | CONTROL at s = 0 against the kept log and my table: %s" % (un[0], un[1], un[2], "HOLDS" if c0 else "DOES NOT HOLD"))
    ALL = []; worst = 0.0; samepl = True
    for x in STEPS:
        for n_ in NAMES:
            r = R0[n_] if x == 0 else read(n_, x, un); pl = PL[tier][("%.1f" % x, n_)]; worst = max(worst, abs(r["clear"] - pl[0])); samepl = samepl and abs(r["pa"] * 0.5 - pl[1]) < 0.01; ALL.append((x, n_, r)); u_ = unit(r["p"] - r["q"])
            print("   s %.1f %s: nearest the upper lip at %.1f mm along (%.2f mm), the lower at %.1f (%.2f mm) | first place read %.1f | the least %.2f mm (%+.2f clear) at %.1f: %s | triangle rows %d/%d/%d: %s | from the skin to the line (%.2f, %.2f, %.2f) | under one radius: %d places in a run from the first, %d in all; one radius clear to the outer end from %s"
                  % (x, n_, r["ua"] * 0.5, r["um"], r["la"] * 0.5, r["lm"], r["frm"] * 0.5, r["least"], r["clear"], r["pa"] * 0.5, "THE FIRST PLACE READ" if r["pa"] == r["frm"] else "%.1f mm PAST the first place read" % ((r["pa"] - r["frm"]) * 0.5),
                     r["rows"][0], r["rows"][1], r["rows"][2], r["kind"], u_[0], u_[1], u_[2], r["run"], r["nunder"], "NO PLACE (under one radius at the outer end)" if r["never"] else "%.1f mm along (%.1f mm past the first place read)" % (r["cf"] * 0.5, (r["cf"] - r["frm"]) * 0.5)))
        sys.stdout.flush()
    c1 = worst <= 0.006 and samepl; CTL[tier] = c0 and c1
    print("   CONTROL at every step against the lay sum's print: the clearance past the lips differs by %.4f mm at the most (bar 0.006), the places %s: %s" % (worst, "the same" if samepl else "NOT the same", "HOLDS" if c1 else "DOES NOT HOLD"))
    if not CTL[tier]: print("   %s: NOT NAMED (a control fell); the lines above are no reading." % tier); continue
    kinds = {}; firsts = 0; far = 0.0; never = 0; byface = {}
    for x, n_, r in ALL:
        kinds[r["kind"]] = kinds.get(r["kind"], 0) + 1; firsts += 1 if r["pa"] == r["frm"] else 0; never += 1 if r["never"] else 0; far = max(far, (r["cf"] - r["frm"]) * 0.5) if not r["never"] else far
        b = byface.setdefault(n_, dict(first=0, low=0, cfmin=1e9, cfmax=-1e9, frmin=1e9, frmax=-1e9)); b["first"] += 1 if r["pa"] == r["frm"] else 0; b["low"] += 1 if r["kind"].startswith("THE LOWER") else 0
        if not r["never"]: b["cfmin"] = min(b["cfmin"], (r["cf"] - r["frm"]) * 0.5); b["cfmax"] = max(b["cfmax"], (r["cf"] - r["frm"]) * 0.5)
        b["frmin"] = min(b["frmin"], r["frm"] * 0.5); b["frmax"] = max(b["frmax"], r["frm"] * 0.5)
    print("   %s, the 84 reads: the skin that carries the least: %s | the place of the least is the first place read in %d of 84 | one radius clear to the outer end from %.1f mm past the first place read at the most; reads that are under one radius at the outer end: %d"
          % (tier, "; ".join("%s %d" % (k_, v_) for k_, v_ in sorted(kinds.items(), key=lambda kv: -kv[1])), firsts, far, never))
    for n_ in NAMES:
        b = byface[n_]; print("      %s (21 steps): the lower lip's showing skin in %d, the first place read in %d | the first place read lies %.1f to %.1f mm along | clear from %.1f to %.1f mm past it" % (n_, b["low"], b["first"], b["frmin"], b["frmax"], b["cfmin"], b["cfmax"]))
    TOT["reads"] += 84; TOT["lower"] += sum(v_ for k_, v_ in kinds.items() if k_.startswith("THE LOWER")); TOT["first"] += firsts; TOT["far"] = max(TOT["far"], far); TOT["never"] += never
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; fr = shutil.disk_usage("/").free // (1024 * 1024); hf = lambda b_: "HELD" if b_ else "FELL"; okc = all(CTL.values()) and len(CTL) == 2
print("######## THE FORECAST (lay_why_words.txt, not reworded): Y1 the controls hold on both files: %s | Y2 in at least 150 of the 168 reads the least is carried by the lower lip's showing skin (%d of %d named): %s | Y3 in at least 150 of the 168 reads the place of the least is the first place read (%d of %d named): %s | Y4 in every read the line stays one radius clear to the outer end from no more than 3.0 mm past the first place read (the most %.1f mm; under one radius at the outer end in %d reads): %s | Y5 under %d s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
      % (hf(okc), TOT["lower"], TOT["reads"], hf(okc and TOT["lower"] >= 150) if okc else "NOT READ (a control fell)", TOT["first"], TOT["reads"], hf(okc and TOT["first"] >= 150) if okc else "NOT READ (a control fell)", TOT["far"], TOT["never"],
         hf(okc and TOT["never"] == 0 and TOT["far"] <= 3.0) if okc else "NOT READ (a control fell)", FORE, el, pk, fr, free, hf(el < FORE and pk < 800 and abs(fr - free) <= 1)))
signal.alarm(0)
print("######## ended in %.1f s (the bound stood at %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, BOUND, pk, fr, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))

"""most_make.py -- ONE MAKE ON SCRATCH (most_make_words.txt, pushed before this tool existed; the lead's B6980 (1)): rows_cut12.py's read
"18 inner cut 5.0 & lay left +3, up +0.75" with the outer end cut 12 mm, at the pair (s 4.50, g -1.50), written as a pair of files
/dev/shm/join1/most/ (OUT below) beside the placed pair. The standing files are READ, never written. Of each file only the node
"toothpick" is changed: its rest place, its rideM's jawOpen, its 60 points and the min and max of their POSITION. Then the made files
are read back and the forecast Q1 to Q6 is printed. stick_of() is rows_cut12.py's stick(), its text copied. Nothing is placed, offered
or laid; no test, no draw. Ends itself at its bound of 60 s. No line is cut."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re, struct, copy
sys.dont_write_bytecode = True
BOUND = 60; MB = 1024 * 1024
free = shutil.disk_usage("/").free // MB; shm0 = shutil.disk_usage("/dev/shm").free // MB; t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was done." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("most_make.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shm0))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
PRE = "pipeline/heads/vince/presets.json"; PRINT = "/dev/shm/join1/rows_cut12.print.txt"; OUT = "/dev/shm/join1/most"; LIMIT = 10000000
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
OWN = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57, "cheekSquintLeft": 0.50, "cheekSquintRight": 0.50,
       "browInnerUp": 0.90, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14}
S_MM = 4.50; G_MM = -1.50; LAY = np.array([3.0, 0.75, 0.0]); INNER = 5.0; OUTER = 12.0; BAR = 0.005
gbb = lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest(); gb = lambda p: gbb(open(p, "rb").read())
unit = lambda v_: v_ / np.linalg.norm(v_)
pu = re.compile(r"   THE LAY'S UNIT \(sum A's, found again\): \((-?[0-9.]+), (-?[0-9.]+), (-?[0-9.]+)\) \| THE RIDE'S UNIT \(sum B's, row 585's own, found again\): \((-?[0-9.]+), (-?[0-9.]+), (-?[0-9.]+)\)")
UN = []
for ln in open(PRINT):
    m_ = pu.match(ln)
    if m_: UN.append((unit(np.array([float(m_.group(i_)) for i_ in (1, 2, 3)])), unit(np.array([float(m_.group(i_)) for i_ in (4, 5, 6)]))))
pre = json.load(open(PRE)); FACES = dict(pre["faces"]); FACES.update(pre.get("more", {}))
print("######## (0) THE FILES: %s | presets %s blob %s | the units' print %s blob %s, lines of the units read: %d of 2"
      % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), PRE, gb(PRE), PRINT, gb(PRINT), len(UN)))
print("   THE READ MADE: the pair (s %.2f, g %.2f), the lay (left %+.2f, up %+.2f, front %+.2f) mm, the inner end cut %.1f mm, the outer end cut %.1f mm" % (S_MM, G_MM, LAY[0], LAY[1], LAY[2], INNER, OUTER))
if len(UN) != 2: print("Q1 NOT HELD: the print's unit lines are not two. STOP: no file written."); sys.exit(4)
POSES = [("laugh's rise %.1f" % (k_ / 10), {n_: float(w_) * k_ / 10 for n_, w_ in OWN.items()}) for k_ in range(11)] + [("FACES.%s" % n_, FACES[n_]) for n_ in ("rest", "scowl", "sideEye", "smile")]
def stick_of(S0, rest_at, ride, face):
    at = rest_at.copy()
    for nm_, mv in ride.items():
        w = float(face.get(nm_, 0) or 0)
        if w: at += w * np.array(mv[:3], float)
    c = math.cos(TURN); s = math.sin(TURN); Q = S0.copy(); Q[:, 0] = c * S0[:, 0] - s * S0[:, 1]; Q[:, 1] = s * S0[:, 0] + c * S0[:, 1]; at = at + OFF; Q = Q + at
    mid = Q.mean(0); V = Q - mid; d = np.array([0.6, -0.3, 0.7])
    for it in range(20):
        nx = ((V @ d)[:, None] * V).sum(0); d = nx / np.linalg.norm(nx)
    t = V @ d; lo = float(t.min()); hi = float(t.max()); off_ = np.linalg.norm(V - t[:, None] * d, axis=1); radius = float(off_.max()); inner = mid + lo * d; outer = mid + hi * d
    innerIsLow = abs(inner[0]) <= abs(outer[0]); near_end = ((t - lo) if innerIsLow else (hi - t)) <= 0.0005; innerRadius = float(off_[near_end].max())
    if not innerIsLow: inner, outer = outer, inner; d = -d
    far = hi - lo
    return dict(inner=inner, outer=outer, dir=d, length=far, radius=radius, innerRadius=innerRadius)
def ride_of(j, nd):
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    return ride
def parts(raw):
    jl = struct.unpack("<I", raw[12:16])[0]; txt = raw[20:20 + jl]; return jl, txt, raw[20 + jl + 8:]
os.makedirs(OUT, exist_ok=True); HELD = {"Q1": True, "Q2": True, "Q3": True, "Q4": True, "Q5": True}; MADE = []
for (tier, path), (unL, unR) in zip(FILES, UN):
    raw = open(path, "rb").read(); jl, txt, bin0 = parts(raw); j = json.loads(txt); j0 = json.loads(txt)
    framed = raw[:4] == b"glTF" and struct.unpack("<I", raw[8:12])[0] == len(raw) and raw[16:20] == b"JSON" and raw[20 + jl + 4:20 + jl + 8] == b"BIN\x00" and struct.unpack("<I", raw[20 + jl:20 + jl + 4])[0] == len(bin0)
    compact = json.dumps(j, separators=(",", ":")).encode() == txt.rstrip(b" ")
    nds = [x_ for x_ in j["nodes"] if x_.get("name") == "toothpick"]
    print("######## %s, %s: %d B, blob %s, sha256 %s | its frame reads as one JSON part and one binary part: %s | its JSON is written compact: %s | nodes named toothpick: %d | the units: lay (%.3f, %.3f, %.3f), ride (%.3f, %.3f, %.3f)"
          % (tier, path, len(raw), gbb(raw), hashlib.sha256(raw).hexdigest(), "YES" if framed else "NO", "YES" if compact else "NO", len(nds), unL[0], unL[1], unL[2], unR[0], unR[1], unR[2]))
    if not (framed and compact and len(nds) == 1): HELD["Q1"] = False; print("   Q1 NOT HELD on %s. STOP: no file written for it." % tier); break
    n = nds[0]; pr = j["meshes"][n["mesh"]]["primitives"][0]; aP = j["accessors"][pr["attributes"]["POSITION"]]; bv = j["bufferViews"][aP["bufferView"]]; off = bv.get("byteOffset", 0) + aP.get("byteOffset", 0)
    ride = ride_of(j, n); plain = aP["count"] == 60 and aP["componentType"] == 5126 and aP["type"] == "VEC3" and "sparse" not in aP and bv.get("byteStride", 12) == 12 and "min" in aP and "max" in aP
    okr = isinstance(ride, dict) and "jawOpen" in ride and len(ride["jawOpen"]) >= 3
    print("   the stick's POSITION: %d points, at byte %d of the binary part, plain floats in a row: %s | rideM found with jawOpen: %s%s | the node's rest place: %s"
          % (aP["count"], off, "YES" if plain else "NO", "YES" if okr else "NO", (" (its entries: %s)" % ", ".join(sorted(ride))) if isinstance(ride, dict) else "", json.dumps(n.get("translation"))))
    if not (plain and okr): HELD["Q1"] = False; print("   Q1 NOT HELD on %s. STOP: no file written for it." % tier); break
    P = np.frombuffer(bin0, "<f4", 180, off).reshape(-1, 3).astype(float); c_ = P - P.mean(0); ax = np.linalg.svd(c_, full_matrices=False)[2][0]; s_ = c_ @ ax; r_ = np.linalg.norm(c_ - np.outer(s_, ax), axis=1)
    if r_[s_ < 0].mean() < r_[s_ > 0].mean(): s_ = -s_
    order = np.argsort(s_); brk = np.nonzero(np.diff(s_[order]) > 2e-4)[0]; rings = np.split(order, brk + 1)
    five = len(rings) == 5 and all(len(q_) == 12 for q_ in rings)
    print("   the stick's rings along its own line: %d, of %s points" % (len(rings), ", ".join(str(len(q_)) for q_ in rings)))
    if not five: HELD["Q1"] = False; print("   Q1 NOT HELD on %s: not five rings of twelve. STOP: no file written for it." % tier); break
    cen = np.array([P[q_].mean(0) for q_ in rings]); o = cen[0]; axv = cen[-1] - cen[0]; L0 = float(np.linalg.norm(axv)); axv = axv / L0
    xs0 = np.array([float(((P[q_] - o) @ axv).mean()) for q_ in rings]); rs0 = np.array([float(np.linalg.norm((P[q_] - o) - np.outer((P[q_] - o) @ axv, axv), axis=1).mean()) for q_ in rings])
    Q = P.copy()
    for k_ in (0, 1): Q[rings[k_]] = Q[rings[k_]] + INNER * 1e-3 * axv
    for k_ in (2, 3, 4): Q[rings[k_]] = Q[rings[k_]] - OUTER * 1e-3 * axv
    xs1 = np.array([float(((Q[q_] - o) @ axv).mean()) for q_ in rings]); rs1 = np.array([float(np.linalg.norm((Q[q_] - o) - np.outer((Q[q_] - o) @ axv, axv), axis=1).mean()) for q_ in rings])
    print("   the rings before, mm along and radius: %s | after: %s | in their order after: %s"
          % ("; ".join("%.2f r %.2f" % (a_ * 1e3, b_ * 1e3) for a_, b_ in zip(xs0, rs0)), "; ".join("%.2f r %.2f" % (a_ * 1e3, b_ * 1e3) for a_, b_ in zip(xs1, rs1)), "YES" if (np.diff(xs1) > 0).all() else "NO"))
    if not (np.diff(xs1) > 0).all(): HELD["Q1"] = False; print("   Q1 NOT HELD on %s: the rings would cross. STOP: no file written for it." % tier); break
    q32 = Q.astype("<f4"); bin1 = bytearray(bin0); bin1[off:off + q32.nbytes] = q32.tobytes()
    tr0 = copy.deepcopy(n.get("translation")); mv0 = copy.deepcopy(ride["jawOpen"]); mn0 = copy.deepcopy(aP["min"]); mx0 = copy.deepcopy(aP["max"])
    trb = list(tr0) if tr0 is not None else [0.0, 0.0, 0.0]
    n["translation"] = [round(float(trb[i_]) + (S_MM * float(unL[i_]) + float(LAY[i_])) * 1e-3, 6) for i_ in range(3)]
    ride["jawOpen"] = [round(float(mv0[i_]) + G_MM * 1e-3 * float(unR[i_]), 6) for i_ in range(3)] + list(mv0[3:])
    aP["min"] = [float(x_) for x_ in q32.min(0)]; aP["max"] = [float(x_) for x_ in q32.max(0)]
    new = json.dumps(j, separators=(",", ":")).encode(); bare = len(new); new += b" " * max(jl - len(new), -len(new) % 4)
    outb = raw[:8] + struct.pack("<I", 12 + 8 + len(new) + 8 + len(bin1)) + struct.pack("<I", len(new)) + b"JSON" + new + struct.pack("<I", len(bin1)) + b"BIN\x00" + bytes(bin1)
    f = os.path.join(OUT, "vince-head.%s.most.glb" % tier); open(f, "wb").write(outb)
    print("   the rest place: %s -> %s | rideM's jawOpen: %s -> %s | POSITION's min %s -> %s, max %s -> %s"
          % (json.dumps(tr0), json.dumps(n["translation"]), json.dumps(mv0), json.dumps(ride["jawOpen"]), json.dumps(mn0), json.dumps(aP["min"]), json.dumps(mx0), json.dumps(aP["max"])))
    # ------------------------------------------------------------ the made file read back
    rb = open(f, "rb").read(); jl1, txt1, binr = parts(rb); j1 = json.loads(txt1); d_b = len(rb) - len(raw)
    q2 = abs(d_b) <= 200 and (len(rb) < LIMIT)
    print("   WRITTEN: %s | %d B (the standing file %d B: %+d B; JSON %d -> %d B, without the spaces at its end %d -> %d) | sha256 %s | blob %s%s"
          % (f, len(rb), len(raw), d_b, jl, jl1, len(txt.rstrip(b" ")), bare, hashlib.sha256(rb).hexdigest(), gbb(rb), (" | against the film's limit of 10,000,000 B: %d B under (a scratch file, no film of record)" % (LIMIT - len(rb))) if tier == "film" else ""))
    if not q2: HELD["Q2"] = False
    a_ = np.frombuffer(bin0, np.uint8); b_ = np.frombuffer(binr, np.uint8); same_len = len(a_) == len(b_); dif = np.nonzero(a_ != b_)[0] if same_len else np.array([], int)
    q3 = same_len and len(dif) > 0 and int(dif.min()) >= off and int(dif.max()) < off + 720
    print("   Q3 on %s: the binary parts are of one length: %s (%d B) | bytes that differ: %d, from byte %s to byte %s; the stick's POSITION holds bytes %d to %d: all inside: %s"
          % (tier, "YES" if same_len else "NO", len(b_), len(dif), int(dif.min()) if len(dif) else "-", int(dif.max()) if len(dif) else "-", off, off + 719, "YES" if q3 else "NO"))
    if not q3: HELD["Q3"] = False
    n1 = [x_ for x_ in j1["nodes"] if x_.get("name") == "toothpick"][0]; a1 = j1["accessors"][j1["meshes"][n1["mesh"]]["primitives"][0]["attributes"]["POSITION"]]; r1 = ride_of(j1, n1)
    three = (n1.get("translation") != tr0, r1["jawOpen"] != mv0, a1["min"] != mn0 or a1["max"] != mx0)
    if tr0 is None: del n1["translation"]
    else: n1["translation"] = tr0
    r1["jawOpen"] = mv0; a1["min"] = mn0; a1["max"] = mx0; q4 = (j1 == j0)
    print("   Q4 on %s: the three places differ from the standing file's (rest place, rideM's jawOpen, POSITION's min or max): %s, %s, %s | with those three set back the JSON equals the standing file's: %s"
          % (tier, "YES" if three[0] else "NO", "YES" if three[1] else "NO", "YES" if three[2] else "NO", "YES" if q4 else "NO"))
    if not (q4 and all(three)): HELD["Q4"] = False
    g0 = M.load(path); g1 = M.load(f); hs = np.array_equal(g0["head"]["P"], g1["head"]["P"]) and np.array_equal(g0["head"]["T"], g1["head"]["T"])
    t0 = g0["toothpick"]; t1 = g1["toothpick"]; A0 = (np.asarray(t0["P"], float), np.array(t0["node"].get("translation", [0, 0, 0]), float), ride_of(g0["json"], t0["node"]) or {})
    A1 = (np.asarray(t1["P"], float), np.array(t1["node"].get("translation", [0, 0, 0]), float), ride_of(g1["json"], t1["node"]) or {})
    worst = [0.0, 0.0, 0.0, 0.0, 0.0]; wp = ["", "", "", "", ""]; lines = []
    for nm_, face in POSES:
        s0 = stick_of(A0[0], A0[1], A0[2], face); s1 = stick_of(A1[0], A1[1], A1[2], face); jaw = float(face.get("jawOpen", 0) or 0)
        sh = (S_MM * unL + jaw * G_MM * unR + LAY) * 1e-3; ein = s0["inner"] + sh + INNER * 1e-3 * s0["dir"]; eout = s0["outer"] + sh - OUTER * 1e-3 * s0["dir"]
        got = [float(np.linalg.norm(s1["inner"] - ein)) * 1e3, float(np.linalg.norm(s1["outer"] - eout)) * 1e3, abs(s1["length"] * 1e3 - 50.0), abs(s1["radius"] * 1e3 - 3.0), abs(s1["innerRadius"] * 1e3 - 1.8)]
        for i_ in range(5):
            if got[i_] >= worst[i_]: worst[i_] = got[i_]; wp[i_] = nm_
        lines.append("      %-17s | jawOpen %.3f | the made stick: inner end (%.3f, %.3f, %.3f) mm, outer end (%.3f, %.3f, %.3f) mm, length %.3f, radius %.3f, inner ring %.3f | from the read's: inner %.4f, outer %.4f mm | the standing stick's length %.3f"
                     % (nm_, jaw, s1["inner"][0] * 1e3, s1["inner"][1] * 1e3, s1["inner"][2] * 1e3, s1["outer"][0] * 1e3, s1["outer"][1] * 1e3, s1["outer"][2] * 1e3, s1["length"] * 1e3, s1["radius"] * 1e3, s1["innerRadius"] * 1e3, got[0], got[1], s0["length"] * 1e3))
    q5 = hs and all(w_ <= BAR for w_ in worst)
    print("   Q5 on %s, 15 poses (bar %.3f mm each): the head's points and triangles read the same on both files: %s | the made stick from the read's stick at the most: inner end %.4f mm (%s), outer end %.4f mm (%s) | its length from 50.00 by %.4f (%s), its radius from 3.00 by %.4f (%s), its inner ring from 1.80 by %.4f (%s): %s"
          % (tier, BAR, "YES" if hs else "NO", worst[0], wp[0], worst[1], wp[1], worst[2], wp[2], worst[3], wp[3], worst[4], wp[4], "HELD" if q5 else "NOT HELD"))
    for l_ in lines: print(l_)
    if not q5: HELD["Q5"] = False
    MADE.append((tier, f, len(rb), hashlib.sha256(rb).hexdigest(), gbb(rb)))
dt = time.time() - t00; peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; free1 = shutil.disk_usage("/").free // MB; shm1 = shutil.disk_usage("/dev/shm").free // MB
if len(MADE) != 2: HELD["Q1"] = False
q6 = dt < 20 and peak < 400 and abs(free1 - free) <= 1 and (shm0 - shm1) < 25
print("######## THE FORECAST (most_make_words.txt, not reworded): Q1 the files read as the tool needs, two files written: %s | Q2 the made files' bytes within 200 B of the standing and the film under 10,000,000 B: %s | Q3 the binary part differs only in the stick's POSITION: %s | Q4 the JSON equals the standing but for the three places: %s | Q5 the made stick stands as the read's at the 15 poses: %s | Q6 under 20 s, peak under 400 MB, 0 MB of root, under 25 MB of /dev/shm (%.1f s, %d MB, root %d MB against %d at the start, /dev/shm %d against %d): %s"
      % ("HELD" if HELD["Q1"] else "NOT HELD", "HELD" if (HELD["Q1"] and HELD["Q2"]) else "NOT HELD", "HELD" if (HELD["Q1"] and HELD["Q3"]) else "NOT HELD", "HELD" if (HELD["Q1"] and HELD["Q4"]) else "NOT HELD", "HELD" if (HELD["Q1"] and HELD["Q5"]) else "NOT HELD", dt, peak, free1, free, shm1, shm0, "HELD" if q6 else "NOT HELD"))
for tier, f, nb, sh_, bl in MADE: print("   THE MADE %s FILE: %s | %d B | sha256 %s | blob %s" % (tier, f, nb, sh_, bl))
print("######## ended in %.1f s (the bound stood at %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | written: the files named above and no other; nothing placed, offered or laid" % (dt, BOUND, peak, free1, shm1))

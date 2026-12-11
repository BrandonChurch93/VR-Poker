# fold2c_formR.py <the pushed list of read C> -- ON PAPER, the ONE further form of the lead's B6325 (4), reckoned by the RULE of
# fold2c_formR_words.txt (pushed first; allowed by the lead's B6339; not changed after the first run). In memory alone: no film, no
# head file, nothing written but the print. It is fold2c_fan.py (9ed08505) with the file of further moves taken out and two parts
# added: solve_form(), which reads the placed film and form C, reckons the rule's moves and lays them on the list; and
# side_by_side(), which prints the placed film, form C and the rule's form one under another for every line read here.
# It carries fold2_three_reads_3.py WHOLE (which stays as pushed) as its read C; every line under "== C." is the RULE'S FORM,
# though the carried words still say C. Moves are read along the head file's own y (the carrier lays y alone).
import sys, os, shutil
sys.dont_write_bytecode = True
LF = os.path.abspath(sys.argv[1])
R3 = "/dev/shm/fold2_sheet/fold2_three_reads_3.py"; src = open(R3).read()
# (the file of further moves of fold2c_fan.py is taken out: the rule alone gives the moves)
free = shutil.disk_usage("/").free // (1024 * 1024)
print("fold2c_formR.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | carried: %s, %d B | the moves: by the rule of fold2c_formR_words.txt alone" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024), R3, len(src)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
A1 = "    rise = np.zeros(len(P0)); rise[RIM] = [RISE[p] for p in RIM]; notmade = []; norow = {}\n"
A2 = "        v = L8[\"off\"](L8[\"still\"]); l8C = (L8[\"said\"](v), float(v.max()))\n"
A3 = "    print(\"      teeth px at the close camera: %s\" % tally(R))\n"
assert src.count(A1) == 1 and src.count(A2) == 1 and src.count(A3) == 1, (src.count(A1), src.count(A2), src.count(A3))
add = "    solve_form(); RIM = sorted(RISE)\n"
src = src.replace(A1, add + A1)
src = src.replace(A2, A2 + "        QC_ = L8[\"posed\"](L8[\"still\"]).copy()\n")
src = src.replace(A3, "    fan_report(QC_); side_by_side(QC_)\n" + A3)
FAN = r'''
def fan_report(QC):
    T = np.asarray(L8["T"]).reshape(-1, 3); grp = np.asarray(L8["grp"]); N = np.asarray(L8["N"], float); band = np.asarray(L8["band"]); btw = L8["between"]; own = L8["own"]; said = L8["said"]
    QT = L8["posed"](L8["still"]); mvy = (QC[:, 1] - QT[:, 1]) * 1000.0; inband = set(int(x) for x in band)
    vT = btw(N[band], own(QT)[grp[band]]); vC = btw(N[band], own(QC)[grp[band]]); kb = {int(band[k]): k for k in range(len(band))}
    print("== THE FAN READ at the laugh's still. Row B (points, median, over 10, over 20, greatest): placed %s | the form %s; greatest unrounded %.4f at point %d | points that the form moves at the laugh: %d (up %d, down %d); their greatest move off the y axis %.6f mm"
          % (said(vT), said(vC), float(vC.max()), int(band[int(np.argmax(vC))]), int((np.abs(mvy) > 1e-6).sum()), int((mvy > 1e-6).sum()), int((mvy < -1e-6).sum()), float(np.abs(QC - QT)[:, [0, 2]].max() * 1000.0)))
    cross = [int(band[k]) for k in range(len(band)) if (vT[k] > 20.0) != (vC[k] > 20.0)]
    print("   band points whose side of 20 degrees differs, placed against the form: %d: %s" % (len(cross), "; ".join("%d %.4f -> %.4f" % (c, vT[kb[c]], vC[kb[c]]) for c in cross) or "none"))
    print("   band points that read WORSE in the form than placed by over 0.05 degrees: %s" % ("; ".join("%d %.4f -> %.4f" % (int(band[k]), vT[k], vC[k]) for k in np.argsort(vT - vC) if vC[k] - vT[k] > 0.05) or "none"))
    ang = lambda n_, S: float(btw(n_[None, :], S[None, :])[0]); watch = [k for k in range(len(band)) if vC[k] > 18.0]
    csum = lambda Q, ts: np.cross(Q[T[ts, 1]] - Q[T[ts, 0]], Q[T[ts, 2]] - Q[T[ts, 0]])
    for i in [5982] + [c for c in cross if c != 5982]:
        g = grp[i]; ts = np.nonzero((grp[T] == g).any(1))[0]; cT, cC = csum(QT, ts), csum(QC, ts); ST, SC = cT.sum(0), cC.sum(0); ring = []; cnt = {}
        for t in ts:
            for c in T[t]:
                if grp[c] != g:
                    cnt[int(grp[c])] = cnt.get(int(grp[c]), 0) + 1
                    if int(c) not in ring: ring.append(int(c))
        print("== POINT %d: its place holds %d point(s); triangles that hold the place: %d; ring places: %d; ringed all round (each ring place in two of the triangles): %s | stored normal (%.4f, %.4f, %.4f) | the sum of the triangles' cross products against it: placed %.4f, the form %.4f degrees (%+.4f)"
              % (i, int((grp == g).sum()), len(ts), len(cnt), all(v_ == 2 for v_ in cnt.values()), N[i][0], N[i][1], N[i][2], ang(N[i], ST), ang(N[i], SC), ang(N[i], SC) - ang(N[i], ST)))
        for n_, t in enumerate(ts):
            oth = [int(c) for c in T[t] if grp[c] != g]; one = ang(N[i], ST - cT[n_] + cC[n_])
            print("   triangle %d: other corners %s | twice its area mm2: placed %.3f, form %.3f | its own normal against the stored normal: placed %.2f, form %.2f degrees | its normal turns %.2f | the point's reading with this ONE triangle in the form's shape, the others as placed: %.4f (%+.4f)"
                  % (int(t), ", ".join("%d (%+.4f mm)" % (c, mvy[c]) for c in oth), np.linalg.norm(cT[n_]) * 1e6, np.linalg.norm(cC[n_]) * 1e6, ang(N[i], cT[n_]), ang(N[i], cC[n_]), ang(cT[n_], cC[n_]), one, one - ang(N[i], ST)))
        for r in ring:
            if abs(mvy[r]) > 1e-6:
                idx = [n_ for n_, t in enumerate(ts) if (grp[T[t]] == grp[r]).any()]; S2 = ST.copy()
                for n_ in idx: S2 = S2 - cT[n_] + cC[n_]
                print("   the %d triangles that hold moved ring point %d (triangles %s), taken together in the form's shape, the others as placed: %.4f (%+.4f of the %+.4f)" % (len(idx), r, ", ".join(str(int(ts[n_])) for n_ in idx), ang(N[i], S2), ang(N[i], S2) - ang(N[i], ST), ang(N[i], SC) - ang(N[i], ST)))
        for r in ring:
            Q2 = QC.copy(); Q2[grp == grp[r], 1] += 1e-4; v2 = btw(N[band], own(Q2)[grp[band]])
            print("   ring point %d: move in the form %+.4f mm | in the band: %s | one of the list's raised: %s | raised 0.1 mm MORE from the form's state, degrees at the band's points that read over 18 on the form (point change; under 0.0005 left out): %s"
                  % (r, mvy[r], ("yes, reads %.4f placed, %.4f form" % (vT[kb[r]], vC[kb[r]])) if r in inband else "no", r in RIM, ", ".join("%d %+.4f" % (int(band[k]), v2[k] - vC[k]) for k in watch if abs(v2[k] - vC[k]) >= 0.0005) or "none"))
FREE_ = [(5981, -0.80, 0.80), (5951, -0.80, 0.80), (5982, -0.80, 0.80), (5983, 0.0, 0.80), (5950, 0.0, 0.80)]
END1_, END2_, TOL_, STEPS_, DAMP_, H_ = 66.33, 19.90, 0.005, 40, 0.8, 0.01
SBS = {}
def solve_form():
    if L8 is None: print("THE RULE IS NOT RECKONED: line 8's port was not carried. Nothing is laid."); sys.exit(4)
    grp = np.asarray(L8["grp"]); N = np.asarray(L8["N"], float); band = np.asarray(L8["band"]); btw = L8["between"]; own = L8["own"]
    keys0 = sorted(RISE); rise0 = np.zeros(len(P0)); rise0[keys0] = [RISE[p] for p in keys0]
    fix0 = np.zeros_like(P0, dtype=np.float32); fix0[:, 1] = (-d_back[inv] + rise0).astype(np.float32)
    QT = L8["posed"](L8["still"]).copy()
    for k in NAMES2: L8["D"][k] = (D8[k] + fix0 / np.float32(0.9)).astype(np.float32)
    QC = L8["posed"](L8["still"]).copy()
    for k in NAMES2: L8["D"][k] = D8[k]
    for ns_ in (SA, SB): ns_["D"]["_fix"] = fix0
    f = wf(page); stC0 = line(f)[1]; hC0 = stands(f)
    for ns_ in (SA, SB): ns_["D"]["_fix"] = np.zeros_like(P0, dtype=np.float32)
    stT = line(dict(page))[1]; hT = stands(wf(page))
    Pw0 = formPw(d_back); Pw0[keys0] = Pw0[keys0] + np.outer(rise0[keys0], UP); bC = c0(boxes(onscreen(Pw0, a["cam"]))); bT = c0(boxes(onscreen(a["Pw"], a["cam"])))
    vT = btw(N[band], own(QT)[grp[band]]); vC = btw(N[band], own(QC)[grp[band]]); kb = {int(band[k]): k for k in range(len(band))}
    SBS.update(QT=QT, QC=QC, stT=stT, stC=stC0, hT=hT, hC=hC0, bT=bT, bC=bC, vT=vT, vC=vC, kb=kb)
    print("== THE RULE (fold2c_formR_words.txt). Before it: the placed film: %s | form C: %s" % (stT, stC0))
    print("   5982 reads %.4f placed, %.4f on form C; 6009 reads %.4f placed, %.4f on form C | the ends: 5982 at %.2f or under, 6009 at %.2f or under, each to %.3f | at most %d steps, damping %.1f, slopes by %.2f mm" % (vT[kb[5982]], vC[kb[5982]], vT[kb[6009]], vC[kb[6009]], END1_, END2_, TOL_, STEPS_, DAMP_, H_))
    rimset = set(int(x) for x in ra) | set(int(x) for x in rb); inband = set(int(x) for x in band); rows = []
    for p, lo, hi in FREE_:
        same = [int(q) for q in np.nonzero(inv == inv[p])[0]]; sameg = [int(q) for q in np.nonzero(grp == grp[p])[0]]; dr = float(d_back[inv[p]]) * 1000.0; why = []
        if p in (5983, 5950): hi = min(hi, dr); why.append("up alone, at most its drop in form C, %.4f mm" % dr)
        if any(q in rimset for q in same): lo = hi = 0.0; why.append("an end of a piece of the rim's row: NOT MOVED")
        if any(q in RISE for q in same): lo = hi = 0.0; why.append("one of the list's raised: NOT MOVED")
        hs = [hC0[q] for q in same if q in hC0]
        if hs: hi = max(0.0, min(hi, (AIM - max(hs)) * 1000.0)); why.append("read by the sum's stands(): %.4f mm over the rim on form C (placed %s); not raised over %.2f mm" % (max(hs) * 1000.0, ", ".join("%.4f" % (hT[q] * 1000.0) for q in same if q in hT) or "not read", AIM * 1000.0))
        lo = min(lo, hi); rows.append([p, lo, hi, same, grp == grp[p]])
        print("   MAY MOVE: point %d: between %+.4f and %+.4f mm | points at its place by the sum %s, by line 8's port %s | its drop in form C %.4f mm | in line 8's band: %s | among the carried form's 98: %s | %s" % (p, lo, hi, same, sameg, dr, ("yes, %.4f placed, %.4f form C" % (vT[kb[p]], vC[kb[p]])) if p in inband else "no", bool(moved[p]), "; ".join(why) or "no further bound"))
    n_ = len(rows); lo_ = np.array([r[1] for r in rows]); hi_ = np.array([r[2] for r in rows]); m = np.zeros(n_); calls = [0]; i1 = np.array([5982]); i2 = np.array([6009])
    def cons(mm):
        Q = QC.copy()
        for k in range(n_):
            if mm[k] != 0.0: Q[rows[k][4], 1] += mm[k] * 1e-3
        o = own(Q); calls[0] += 1
        return np.array([float(btw(N[i1], o[grp[i1]])[0]) - END1_, float(btw(N[i2], o[grp[i2]])[0]) - END2_])
    c = cons(m); steps = 0; reached = bool(c[0] <= TOL_ and c[1] <= TOL_)
    while not reached and steps < STEPS_:
        J = np.zeros((2, n_))
        for k in range(n_):
            if hi_[k] > lo_[k]:
                m2 = m.copy(); m2[k] += H_ if m[k] + H_ <= hi_[k] else -H_
                J[:, k] = (cons(m2) - c) / (m2[k] - m[k])
        bvec = J @ m - c; fixed = hi_ <= lo_; val = np.where(fixed, lo_, 0.0)
        while True:
            u = ~fixed; mn = val.copy()
            if not u.any(): break
            mn[u] = np.linalg.pinv(J[:, u]) @ (bvec - J[:, fixed] @ val[fixed])
            over = np.maximum(mn - hi_, lo_ - mn); over[fixed] = -1.0
            if over.max() <= 1e-12: break
            k = int(np.argmax(over)); fixed[k] = True; val[k] = hi_[k] if mn[k] > hi_[k] else lo_[k]
        m = np.minimum(np.maximum(m + DAMP_ * (mn - m), lo_), hi_); steps += 1; c = cons(m); reached = bool(c[0] <= TOL_ and c[1] <= TOL_)
        print("   step %2d: moves mm %s | 5982 reads %.4f, 6009 reads %.4f | states so far %d" % (steps, ", ".join("%d %+.4f" % (rows[k][0], m[k]) for k in range(n_)), c[0] + END1_, c[1] + END2_, calls[0]))
    if reached:
        m = np.round(m, 4); c = cons(m); reached = bool(c[0] <= TOL_ and c[1] <= TOL_)
        print("   the moves rounded to 0.0001 mm: %s | 5982 reads %.4f, 6009 reads %.4f | both ends still reached: %s" % (", ".join("%d %+.4f" % (rows[k][0], m[k]) for k in range(n_)), c[0] + END1_, c[1] + END2_, reached))
    print("== THE RULE ENDED: both ends reached: %s | steps %d of at most %d | states reckoned through (each a call of the port's own()): %d | 5982 reads %.4f against the end %.2f, 6009 reads %.4f against the end %.2f" % (reached, steps, STEPS_, calls[0], c[0] + END1_, END1_, c[1] + END2_, END2_))
    if not reached: print("THE RULE DOES NOT REACH BOTH ENDS. Nothing is laid, no form is read; the one form of B6325 (4) is spent."); sys.exit(4)
    SBS.update(m=m.copy(), rows=rows, calls=calls[0], steps=steps)
    for k in range(n_):
        print("   RULE MOVE %d %+.4f mm (within %+.4f .. %+.4f) | laid on the points %s%s" % (rows[k][0], m[k], lo_[k], hi_[k], rows[k][3], "" if abs(m[k]) > 1e-9 else " | NOT MOVED"))
        if abs(m[k]) > 1e-9:
            for q in rows[k][3]: RISE[q] = RISE.get(q, 0.0) + m[k] / 1000.0
def side_by_side(QF):
    S = SBS; grp = np.asarray(L8["grp"]); N = np.asarray(L8["N"], float); band = np.asarray(L8["band"]); btw = L8["between"]; own = L8["own"]; said = L8["said"]; kb = S["kb"]
    vF = btw(N[band], own(QF)[grp[band]]); rx = lambda st: re.search(r"fold\s+(\d+) of\s+(\d+) over, highest\s+([-0-9.]+) mm", st)
    three = (("the placed film", S["stT"], S["vT"], S["hT"], S["bT"], S["QT"]), ("form C         ", S["stC"], S["vC"], S["hC"], S["bC"], S["QC"]), ("the rule's form", stC, vF, hC, t1, QF))
    print("== SIDE BY SIDE, one under another: the placed film | form C | the rule's form (form C with the rule's moves laid). Every line read here on paper.")
    for nm, st, v, h, bx, Q in three:
        g = rx(st); print("   THE FOLD, which is P1 (points over 0.5 mm of the 134, highest mm): %s: %s of %s over, highest %s mm" % (nm, g.group(1), g.group(2), g.group(3)))
    for nm, st, v, h, bx, Q in three:
        hi_p = max(h, key=lambda q: h[q]); print("   the heights read by the sum's stands(): %s: %d points; over 0.5 mm: %d; the highest %.4f mm at point %d | the 13: %s" % (nm, len(h), sum(1 for q in h if h[q] > BAR), h[hi_p] * 1000.0, hi_p, ", ".join("%d %.4f" % (i, h[i] * 1000.0) for i in R13)))
    for nm, st, v, h, bx, Q in three:
        print("   LINE 8's row B (points, median, over 10, over 20, greatest): %s: %s; greatest unrounded %.4f at point %d | 5982 reads %.4f | the 26th point 6009 reads %.4f | the points over 20: %s" % (nm, said(v), float(v.max()), int(band[int(np.argmax(v))]), v[kb[5982]], v[kb[6009]], " ".join(str(int(band[k])) for k in np.argsort(-v) if v[k] > 20.0)))
    vT = S["vT"]; vC = S["vC"]
    print("   line 8, band points that read worse on the rule's form than on the placed film by over 0.05 degrees: %s" % ("; ".join("%d %.4f -> %.4f" % (int(band[k]), vT[k], vF[k]) for k in np.argsort(vT - vF) if vF[k] - vT[k] > 0.05) or "none"))
    print("   line 8, band points that read worse on the rule's form than on form C by over 0.05 degrees: %s" % ("; ".join("%d %.4f -> %.4f" % (int(band[k]), vC[k], vF[k]) for k in np.argsort(vC - vF) if vF[k] - vC[k] > 0.05) or "none"))
    for nm, st, v, h, bx, Q in three:
        print("   the sum's own line() whole (the rim row and LINE 10's rows): %s: %s" % (nm, st))
    for nm, st, v, h, bx, Q in three:
        print("   H1's boxes at the close camera (lower-teeth px at the middle; the bar's 1 and 3): %s: box 1 %d, box 2 %d" % (nm, bx[0], bx[1]))
    print("   LINE 16 (one point, 5830, on the placed film's file and on form C's file, both read earlier from files): its rule reads the rest places, the jawOpen shape and the colour; the forms lay moves on the two stretch shapes alone. 5830's move at the laugh against the placed film: form C %.6f mm, the rule's form %.6f mm; 5830 among the rule's points: %s. The rule's form has no file: line 16 on it is NOT READ from a file." % ((S["QC"][5830, 1] - S["QT"][5830, 1]) * 1000.0, (QF[5830, 1] - S["QT"][5830, 1]) * 1000.0, any(5830 in r[3] for r in S["rows"])))
    print("   the rule: states reckoned through %d, steps %d | each point's move: %s | the moves as the laid form shows them at the laugh (y, mm, against form C): %s" % (S["calls"], S["steps"], "; ".join("%d %+.4f mm" % (r[0], S["m"][k]) for k, r in enumerate(S["rows"])), "; ".join("%d %+.4f" % (r[0], (QF[r[0], 1] - S["QC"][r[0], 1]) * 1000.0) for r in S["rows"])))
    print("   points that the rule's form moves against form C at the laugh by over 0.000001 mm: %d | against the placed film: %d (up %d, down %d)" % (int((np.abs(QF - S["QC"]).max(1) > 1e-9).sum()), int((np.abs(QF - S["QT"]).max(1) > 1e-9).sum()), int((QF[:, 1] - S["QT"][:, 1] > 1e-9).sum()), int((QF[:, 1] - S["QT"][:, 1] < -1e-9).sum())))
    gF = rx(stC); n20 = int((vF > 20.0).sum()); n20T = int((vT > 20.0).sum())
    print("== THE TEST OF B6325 (4) ON PAPER, as numbers: the fold on the rule's form: %s of %s over (the test: 0) | line 8's points over 20: %d (the placed film: %d) | line 8's greatest: %.4f (the placed film: %.4f) | H1's boxes %d and %d (form C %d and %d)" % (gF.group(1), gF.group(2), n20, n20T, float(vF.max()), float(vT.max()), t1[0], t1[1], S["bC"][0], S["bC"][1]))
'''
src = FAN + src
sys.argv = [R3, "C", LF]
exec(compile(src, "fold2_three_reads_3.py+fan", "exec"), {"__name__": "__main__", "__file__": R3})

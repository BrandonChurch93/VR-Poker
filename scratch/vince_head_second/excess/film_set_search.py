"""film_set_search.py -- Vince's head, FILM: A SEARCH BY SUM for a set of the second make's 197 painted film points, as rough's search of Report 252
went (line_set_search.print.txt). No make, no draw, no head file written; it rules nothing and was asked by no one (done while the lead rules, to
feed his word on film). Usage: film_set_search.py <the placed film file> <scratch folder> [seconds for the search, 300].
THE MODEL is film_band_sum.py's as it stands (two poses: C, the join's rest, and the bare rest; pictures A: the placed pair's drawn still summed to a
set; B: the second make's drawn still summed to a set; I: between both drawn stills). Picture I has no trial on film.
A POINT'S STATE: OUT (the placed colour), DARK (the second make's colour), LIGHT 0.25 or LIGHT 0.5 (the placed colour times 0.25 or 0.5, rounded), as
rough's search had them. The 34 points that feed px outside the mouth box at the laugh stay OUT in every set, so every set's px are among those of
the 197 less the 34, which read 0 px outside the mouth box at the laugh (film_band_sum.print.txt) and at the smile (film_smile_fit.print.txt).
THE RULE, written here before any number. A set PASSES if, in pictures A and B both, at both poses:
   (m) every row that reads green with the placed pair's film still reads green (the tool prints which they are from the placed stills);
   (g) and beyond that R1 at the join's rest is no less than 0.51 and R2 at the bare rest is no more than 20 (both red with the placed film).
Picture I is printed beside and passes nothing alone. Bars as film_rule_sum.py marks them: R1 by its number rounded to three places (C 0.51, bare
0.583); R2 no more than 20; U1 no more than 4; U2 2.0 to 4.0; U3 no more than 2 with none and a middle of 1.0 or more; U4 a middle of 1.0 and a
greatest of no more than 9.
THE SEARCH: "wrong" is a number that steers and rules nothing: over pictures A and B and both poses, for the rows of (m) and (g): R1 short of its bar
times 100; R2 over 20; for U2 twice the columns short of 15 with 2 px or more, and 1 if red; for U4 the px over 1 in the 15 lowest columns, 1 if fewer
than 14 columns reach 1 px, the greatest over 9; 1 for U1 or U3 red. First the sets by rule; then steps of one point's state (the step that lowers
wrong most) from the three sets of least wrong, then from the best with a few points' states changed by chance (seed 5975), until the seconds end.
THE PRINT: the three sets of least wrong (different sets), each row by row in I, A and B, with its points by number.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T0_ = time.time(); SECS = float(sys.argv[3]) if len(sys.argv) > 3 else 300.0
SB = open("/tmp/vh/film8/film_band_sum.py").read(); buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(SB[SB.index("import sys, os, io, json"):SB.index("agree = True; nw = 0")])
RO = S2[S2.index("def rows_of("):S2.index("def green(")]
for a, b in (('"lo": lo[:28].copy()}', '"lo": lo[:28].copy(), "up": up[:28].copy()}'),):
    assert RO.count(a) == 1, a; RO = RO.replace(a, b)
exec(RO)
def green(r, N):
    return {"R1": round(r["R1"], 3) >= R1BAR[N], "R2": r["R2"] <= 20, "U1": r["U1"] <= 4, "U2": 2.0 <= r["U2"] <= 4.0, "U3": r["U3n"] <= 2 and r["U3m"] >= 1.0, "U4": r["U4m"] == 1.0 and r["U4g"] <= 9}
print("film_set_search.py: film_band_sum.py's model run as it stands (%d lines of its print held back); the placed film file %s, blob %s, %d B; %d s for the search" % (len(buf.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb), SECS))
RAW = np.round(COL[0] * 255.0); SEC = np.round(COL[1] * 255.0); COL = np.concatenate([COL, (np.round(RAW * 0.25) / 255.0)[None], (np.round(RAW * 0.5) / 255.0)[None]]); SN = ["OUT", "DARK", "LIGHT 0.25", "LIGHT 0.5"]; AR = np.arange(NP_)
print("the colours: of the 197 the second make's colour is round(placed x 0.08) at %d; LIGHT 0.25 and LIGHT 0.5 are round(placed x 0.25) and round(placed x 0.5)" % int((np.round(RAW * 0.08) == SEC).all(1).sum()))
PL = {N: rows_of(M[N]["base"]["A"][0], WX0, WY0) for N in M}; SE = {N: rows_of(M[N]["base"]["B"][0], WX0, WY0) for N in M}; NEED = {N: green(PL[N], N) for N in M}; KS = ("R1", "R2", "U1", "U2", "U3", "U4")
MUST = {N: [k for k in KS if NEED[N][k]] for N in M}; GOAL = {"C": ["R1"], "bare": ["R2"]}; assert list(M) == ["C", "bare"] and not NEED["C"]["R1"] and not NEED["bare"]["R2"]
up_ = side == "UPPER"; lo_ = side == "LOWER"; nei_ = side == "neither"; FREE = ~inQ; J = np.nonzero(FREE)[0]; FBm = ~(lo_ & ~own) & ~inQ; assert int(FBm.sum()) == 110 and len(J) == 163


def U_of(N, st): return M[N]["Uf"] + (M[N]["M"] * COL[st, AR][None]).sum(1)
def win(N, pn, U):
    """window() and window_I() of film_band_sum.py, line for line, from the sum U of a set (tried against them below before any use)."""
    d = M[N]
    if pn == "I":
        Wd, l0, U0, _ = d["base"]["A"]; Wf, l1, U1, _ = d["base"]["B"]; den = (U0 - U1).sum(1); ok = np.abs(den) > 1e-9
        t = np.clip(np.where(ok, (U0 - U).sum(1) / np.where(ok, den, 1), 0), 0, 1); Wn = Wd.copy(); Wn[d["ry"], d["rx"]] = np.clip(np.round(enc(l0 + (l1 - l0) * t[:, None])), 0, 255); return Wn
    Wd, lin0, U0, _ = d["base"][pn]; ch = ~np.isclose(U0, U).all(1); ok = U0 > 1e-9; v = Wd[d["ry"], d["rx"]].copy(); new = np.clip(np.round(enc(lin0 * np.where(ok, U / np.where(ok, U0, 1), 1))), 0, 255); v = np.where(ok & ch[:, None], new, v)
    Wn = Wd.copy(); Wn[d["ry"], d["rx"]] = v; return Wn


rng = np.random.default_rng(5975); same = True
for _ in range(3):
    st = np.where(FREE, rng.integers(0, 2, NP_), 0)
    for N in M:
        U = U_of(N, st); same &= np.array_equal(win(N, "I", U), window_I(N, st)) and np.array_equal(win(N, "A", U), window(N, "A", st)) and np.array_equal(win(N, "B", U), window(N, "B", st))
print("the tool's own lines for a picture against film_band_sum.py's on three sets by chance, both poses, pictures I, A and B: %s" % ("EQUAL px for px" if same else "DIFFER"))
if not same: print("THE TOOL STOPS: its pictures are not film_band_sum.py's."); sys.exit(0)


def wrong_of(r, N):
    w = 0.0; g = green(r, N); ks = set(MUST[N] + GOAL[N])
    if "R1" in ks: w += max(0.0, R1BAR[N] - round(r["R1"], 3)) * 100
    if "R2" in ks: w += max(0.0, r["R2"] - 20)
    if "U2" in ks: w += 2.0 * max(0, 15 - int((r["up"] >= 2).sum())) + (0 if g["U2"] else 1)
    if "U4" in ks: s = np.sort(r["lo"]); w += float(np.maximum(s[:15] - 1, 0).sum()) + (1 if s[13] < 1 else 0) + max(0, r["U4g"] - 9)
    for k in ("U1", "U3"):
        if k in ks and not g[k]: w += 1
    return w


def rows3(Us, pics): return {(N, pn): rows_of(win(N, pn, Us[N]), WX0, WY0) for N in M for pn in pics}
def wrongU(Us): rr = rows3(Us, ("A", "B")); return sum(wrong_of(rr[k], k[0]) for k in rr)
def full(st): Us = {N: U_of(N, st) for N in M}; rr = rows3(Us, ("I", "A", "B")); return sum(wrong_of(rr[(N, pn)], N) for N in M for pn in ("A", "B")), rr
def passes(rr, pics): return all(all(green(rr[(N, pn)], N)[k] for k in MUST[N] + GOAL[N]) for N in M for pn in pics)
def counts(st): return "DARK %d, LIGHT 0.25 %d, LIGHT 0.5 %d, OUT %d (the 34 among them) | dark or light by side: UPPER %d of %d, LOWER %d of %d, neither %d of %d | the line's own %d of %d" % (
    int((st == 1).sum()), int((st == 2).sum()), int((st == 3).sum()), int((st == 0).sum()), int((up_ & (st > 0)).sum()), int(up_.sum()), int((lo_ & (st > 0)).sum()), int(lo_.sum()), int((nei_ & (st > 0)).sum()), int(nei_.sum()), int((own & (st > 0)).sum()), int(own.sum()))
def brief(rr): return " ; ".join("%s %s: R1 %.3f R2 %.1f U1 %d U2 %.1f (%d) U3 %d,%.1f U4 %.1f,%d" % (N, pn, rr[(N, pn)]["R1"], rr[(N, pn)]["R2"], rr[(N, pn)]["U1"], rr[(N, pn)]["U2"], int((rr[(N, pn)]["up"] >= 2).sum()), rr[(N, pn)]["U3n"], rr[(N, pn)]["U3m"], rr[(N, pn)]["U4m"], rr[(N, pn)]["U4g"]) for N in M for pn in ("I", "A", "B"))
def mk(dark, l25=None, l50=None):
    s = np.zeros(NP_, int); s[dark & FREE] = 1
    if l25 is not None: s[l25 & FREE] = 2
    if l50 is not None: s[l50 & FREE] = 3
    return s


print("===== THE STILLS AS DRAWN")
for N in M: print("   %-4s the placed pair's film:        %s" % (N, fmt(PL[N], N))); print("   %-4s the second make's film (197): %s" % (N, fmt(SE[N], N)))
print("   (m) rows green with the placed pair's film, which a set must keep: %s; (g) beyond them: C R1 no less than 0.51, bare R2 no more than 20" % "; ".join("%s: %s" % (N, " ".join(MUST[N]) or "none") for N in M))
print("===== CHECKS OF THE SUM (no gate): each end summed from the other end's still")
ALL1 = np.ones(NP_, int); NONE = np.zeros(NP_, int)
for N in M:
    print("   %-4s the placed still summed to the 197 dark (A): %s" % (N, fmt(rows_of(window(N, "A", ALL1), WX0, WY0), N))); print("   %-4s the second make's still summed to no paint (B): %s" % (N, fmt(rows_of(window(N, "B", NONE), WX0, WY0), N)))
F_ = inF & FREE; lno = lo_ & ~own
RULES = [("the 197 less the 34 dark (163)", mk(FREE)), ("FB: the LOWER side that is not the line's own out, the rest dark (110)", mk(FBm)), ("the band of 96 dark", mk(BAND)), ("the line's own and the UPPER side dark, the rest out", mk(own | up_)), ("the line's own alone dark", mk(own)),
         ("the LOWER side that is not the line's own LIGHT 0.5, the rest dark", mk(~lno, l50=lno)), ("the LOWER side that is not the line's own LIGHT 0.25, the rest dark", mk(~lno, l25=lno)),
         ("the line's own dark, every other point LIGHT 0.5", mk(own, l50=~own)), ("the line's own dark, every other point LIGHT 0.25", mk(own, l25=~own)), ("the band dark, F's points LIGHT 0.5", mk(BAND, l50=F_)), ("the band dark, F's points LIGHT 0.25", mk(BAND, l25=F_)),
         ("all 163 LIGHT 0.5", mk(np.zeros(NP_, bool), l50=FREE)), ("all 163 LIGHT 0.25", mk(np.zeros(NP_, bool), l25=FREE)), ("the UPPER side LIGHT 0.5, the rest dark", mk(~up_, l50=up_)), ("the UPPER side that is not the line's own out, the rest dark", mk(~(up_ & ~own)))]
print("===== (1) THE SETS BY RULE (wrong steers the search and rules nothing; the rows: R1, R2, U1, U2 (columns of 2 px or more), U3 none and middle, U4 middle and greatest)"); found = []
for nm, st in RULES:
    w, rr = full(st); found.append((w, nm, st.copy())); print("   wrong %6.1f | passes by A and B: %s; by I: %s | %s | %s" % (w, "YES" if passes(rr, ("A", "B")) else "NO", "YES" if passes(rr, ("I",)) else "NO", nm, counts(st))); print("        " + brief(rr))
tried = 0; npass = 0; DEAD = time.time() + SECS


def descend(st, w):
    global tried
    while time.time() < DEAD and w > 0:
        Us = {N: U_of(N, st) for N in M}; bw, bj, bs = w, -1, -1
        for j in rng.permutation(J):
            for s in range(4):
                if s == st[j]: continue
                w2 = wrongU({N: Us[N] + M[N]["M"][:, j, :] * (COL[s, j] - COL[st[j], j])[None] for N in M}); tried += 1
                if w2 < bw - 1e-9: bw, bj, bs = w2, j, s
            if time.time() > DEAD: break
        if bj < 0: break
        st[bj] = bs; w = bw
    return st, w


print("===== (2) THE SEARCH: steps of one point's state among the 163, the step that lowers wrong most; restarts by chance, seed 5975")
starts = []
for w, nm, st in sorted(found, key=lambda t: t[0]):
    if not any((st == s_[1]).all() for s_ in starts): starts.append((nm, st.copy(), w))
    if len(starts) == 3: break
k = 0
while time.time() < DEAD:
    if k < len(starts): label, st, w = starts[k]
    else:
        src = min(found, key=lambda t: t[0]); st = src[2].copy(); flip = rng.choice(J, size=int(rng.integers(3, 12)), replace=False); st[flip] = rng.integers(0, 4, size=len(flip)); w = full(st)[0]; label = "the best so far with %d points' states changed by chance" % len(flip)
    st, w = descend(st.copy(), w); k += 1; w, rr = full(st); pa = passes(rr, ("A", "B")); npass += pa; found.append((w, "search %d, from: %s" % (k, label), st.copy()))
    print("   search %d from [%s]: wrong %.1f | passes by A and B: %s; by I: %s | %s | sets summed so far %d | %.0f s" % (k, label, w, "YES" if pa else "NO", "YES" if passes(rr, ("I",)) else "NO", counts(st), tried, time.time() - T0_))
    if npass >= 3: break
print("   sets summed in the search: %d; sets it ended on that pass by A and B: %d" % (tried, npass))
uniq = []
for w, nm, st in sorted(found, key=lambda t: (t[0], int((t[2] == 0).sum()))):
    if not any((st == u[2]).all() for u in uniq): uniq.append((w, nm, st))
    if len(uniq) == 3: break
anyp = False
for i, (w, nm, st) in enumerate(uniq):
    w, rr = full(st); pa = passes(rr, ("A", "B")); anyp |= pa
    print("===== SET %d: wrong %.1f | by pictures A and B (the rule): %s | by picture I alone (passes nothing): %s | from: %s" % (i + 1, w, "PASSES" if pa else "DOES NOT PASS", "green" if passes(rr, ("I",)) else "not green", nm)); print("   " + counts(st))
    for s in (1, 2, 3): print("   %s (%d) by number: %s" % (SN[s], int((st == s).sum()), " ".join(str(int(v)) for v in PTS[st == s])))
    print("   OUT beyond the 34 (%d) by number: %s" % (int(((st == 0) & FREE).sum()), " ".join(str(int(v)) for v in PTS[(st == 0) & FREE])))
    for N in M:
        for pn in ("I", "A", "B"):
            r = rr[(N, pn)]; g = green(r, N); red = [k_ for k_ in MUST[N] + GOAL[N] if not g[k_]]
            print("   %-4s %s: %s | upper lip columns of 2 px or more: %d | of the rule's rows red: %s" % (N, pn, fmt(r, N, NEED[N]), int((r["up"] >= 2).sum()), " ".join(red) or "none"))
print("THE SEARCH'S WORD: %s" % ("a set PASSES by pictures A and B at both poses (see above); it rules nothing and makes nothing" if anyp else "NO SET PASSES by pictures A and B; the three nearest stand above"))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))

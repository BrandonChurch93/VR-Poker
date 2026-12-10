#!/usr/bin/env python3
"""read102.py (b5711/BARS_p6.md; B5718 (2)): the reads of trial VT102f against its base, the carried film VT101f 80d6a64d. One step a run, each in its own
process (the older tools' own heads are run as they stand and would tread on each other's names); exit 0 if the step's bar holds, 8 if not.
  lay                      (Q1) the rule (P6) by the lay on the built file: the widest speech close and the laugh's peak close (p6depth.py's count)
  bar4 <bar4s.py's print>  (Q6) THROUGH and PAST BACK, close and seat, on bar4s.py's own print of the built file (both poses in the one print)
  q3 <pose> <fov>          (Q3) one still against VT101f's still of the same view; pose wide or laugh; fov 13.3 or 70
  g1                       (Q4) (G1) of BARS_f101.md on VT101f's own patch, core and ring (fore101.py's lines; read101.py's g1, word for word)
  close                    (Q5) (T1), (T2) and (P7), (T2s) at the widest speech close (read99.py's lay, rules and judge, as close102.py ran them)
  laugh                    (Q5) (L1) at the laugh's peak close (read100.py's lay_of and judge, run as they stand)
  seat <pose>              (Q5) (P3s) on film from the seat (seat100.py's seat, stick and judge, as seat102.py ran them)
With CONTROL=1 in the environment the 'trial' is VT101f itself and its own stills (the tool's control before the build: every step must read the base's own
numbers and 0 px of difference). No build, no draw; no file changed.
ONE MEND, found by the control before the build (control102.first.out): step q3 read its pose and angle from the command's words after pale2.py's head
had put bar4s.py's words in their place; they are now kept at the top (ARGS). The other ten control steps ran to their ends and are not changed.
A SECOND MEND, after the chain (run102.out), found by me in its print and NOT by the control: in steps 'close' and 'laugh' the older tools' heads
(read99.py; facts100.py under read100.py) set a name NEW of their own (VT99f's file) over this tool's NEW, so the "trial's lay" in those two steps was
VT99f's lay, not VT102f's; the stills read were the right ones. The print told it: "cells whose nearest kind differs between the two lays 0" where the
gate and step q3 count hundreds. The control could not tell it: VT99f's lay and VT101f's are the same cell for cell. The mend: the trial's file is kept
under a name no older tool uses (TRIALGLB), and after each head this tool checks that its own names still hold what it set (names_hold(); first called keep(), a name the older heads use themselves, so the first
rerun stopped before any number: reread.first.out). Steps lay, bar4, q3,
g1 and seat did not use the name after such a head and are not changed in what they read; 'close' and 'laugh' are run again on the stills in hand."""
import sys, os, re, math, json, hashlib, numpy as np
ARGS = list(sys.argv); STEP = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); TR = os.path.abspath(f"{HERE}/.."); CONTROL = os.environ.get("CONTROL") == "1"
V101 = "/dev/shm/mi/vt101/VT101f/vince-head.film.glb"; TRIALGLB = V101 if CONTROL else "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; LB, LN = "v101B", ("v101B" if CONTROL else "v102B"); ROWS8 = np.array([23933, 23934, 23939, 23940, 24071, 24072, 24077, 24078])
TAG0 = "THE BASE: film VT101f 80d6a64d"; TAG1 = ("THE CONTROL: VT101f against itself" if CONTROL else "THE TRIAL: film VT102f") + f" {hashlib.sha256(open(TRIALGLB, 'rb').read()).hexdigest()[:8]}"
_KEEP = (TRIALGLB, V101, LB, LN, TAG0, TAG1)
def names_hold(): assert (TRIALGLB, V101, LB, LN, TAG0, TAG1) == _KEEP, "an older tool's head changed one of this tool's names"
def png(lbl, fov, pose): return f"/dev/shm/mi/lit/{lbl}_f{'13' if float(fov) < 20 else '70'}/vince_film_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png"
def end(ok, what): print(f"read102.py {STEP}: {what}: {'MET' if ok else 'NOT MET'}"); sys.exit(0 if ok else 8)
print(f"read102.py {' '.join(ARGS[1:])}{' (CONTROL)' if CONTROL else ''}: {TAG1}; the base VT101f 80d6a64d")
if STEP == "bar4":
    out = open(sys.argv[2]).read(); lines = [l for l in out.split("\n") if re.match(r"\s+(THROUGH:|PAST BACK:|at the seat's own size)", l)]; nums = [int(q) for l in lines for q in re.findall(r"(?:on|area on) (\d+) px", l)]
    for l in out.split("\n"):
        if l.startswith("====") or l in lines: print("   " + l.strip()[:250])
    end(len(lines) == 6 and len(nums) == 8 and not any(nums), f"(Q6) bar 4 on the built file: lines read {len(lines)} of 6, px counts {nums} (all 0 asked)")
if STEP in ("lay", "q3"):
    from scipy import ndimage as ndi
    P2 = f"{TR}/b5700"; src = open(f"{P2}/pale2.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(P2)); exec(src[:src.index("STILLS = (")]); S = 4; names_hold(); CE = np.array([((i + 0.5) / S, (j + 0.5) / S) for j in range(S) for i in range(S)]); E8 = np.ones((3, 3), bool)
    def pose(p):
        n = {}; sys.argv = ["bar4s.py", "x", TRIALGLB, f"{VH}/page_weights.{'laugh' if p == 'laugh' else 'rest'}.film.placed.json", f"{LIT}/shares_cull/{p}.film.fitted.npz"] + (["asthestill"] if p == "laugh" else []); exec(HEAD, n); return n
    def xy(n, fov):
        t = math.tan(math.radians(float(fov) / 2)); globals()["T"] = n["T"]; globals()["Z"] = n["Z"]; return (n["v"] @ n["r"] / n["Z"] / (t * 1280 / 720) + 1) / 2 * 1280, (1 - n["v"] @ n["u"] / n["Z"] / t) / 2 * 720
if STEP == "lay":
    res = []
    for p, nm in (("wide", "the widest speech"), ("laugh", "the laugh's peak")):
        n = pose(p); X, Y = xy(n, 13.3); x0, y0, x1, y1 = 300, 330, 980, 719; tid, zf = lay(X, Y, x0, y0, x1 - x0 + 1, y1 - y0 + 1, CE); K = np.where(tid >= 0, n["kind"][np.where(tid >= 0, tid, 0)], -1); low = (K == 3).any(0); lab, ng = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]
        stray = low & (lab != (1 + int(sz.argmax()) if ng else 0)); res.append(int(stray.sum())); print(f"   (Q1) {nm}, close: px with a cell of the lower teeth {int(low.sum())} in {ng} groups; the row {int(sz.max()) if ng else 0} px; px apart from the row {int(stray.sum())} (0 asked)")
    end(res == [0, 0], f"(Q1) the rule (P6) on film by the lay: {res[0]} px at the widest speech (38 on the base), {res[1]} px at the laugh's peak")
if STEP == "q3":
    from PIL import Image
    p, fov = ARGS[2], ARGS[3]; n = pose(p); X, Y = xy(n, fov); Tt = n["T"]; held = np.where(np.isin(Tt, ROWS8).any(1) & (n["kind"] == 4))[0]; hx, hy = X[Tt[held]], Y[Tt[held]]
    x0, y0, x1, y1 = max(int(np.floor(hx.min())) - 4, 0), max(int(np.floor(hy.min())) - 4, 0), min(int(np.ceil(hx.max())) + 4, 1279), min(int(np.ceil(hy.max())) + 4, 719); al = np.zeros((720, 1280), bool); ncell = 0
    if x1 >= x0 and y1 >= y0:
        tid, zf = lay(X, Y, x0, y0, x1 - x0 + 1, y1 - y0 + 1, CE); cm = np.isin(tid, held); ncell = int(cm.sum()); m = np.zeros((720, 1280), bool); m[y0:y1 + 1, x0:x1 + 1] = cm.any(0); al = ndi.binary_dilation(m, structure=E8, iterations=3)
    f0, f1 = png(LB, fov, p), png(LN, fov, p); W0 = np.asarray(Image.open(f0).convert("RGB")).astype(float); W1 = np.asarray(Image.open(f1).convert("RGB")).astype(float); dif = np.abs(W1 - W0).max(2); dm = dif > 2; el = dm & ~al
    def at(mk): return f" (x {np.where(mk)[1].min()}..{np.where(mk)[1].max()}, y {np.where(mk)[0].min()}..{np.where(mk)[0].max()}; greatest {dif[mk].max():.0f})" if mk.any() else ""
    print(f"   the base's still {f0}: sha256 {hashlib.sha256(open(f0, 'rb').read()).hexdigest()[:16]}; the trial's {f1}: sha256 {hashlib.sha256(open(f1, 'rb').read()).hexdigest()[:16]}")
    print(f"   gums triangles that hold one of the 8 rows: {len(held)}; their box on this still x {x0}..{x1}, y {y0}..{y1}; cells of them nearest by the trial's lay {ncell} ({ncell / 16:.1f} px in area) on {int(al.sum()) and int(m.sum())} px; px within 3 px of such a cell {int(al.sum())}")
    print(f"   px of the 1280 x 720 still that differ at all {int((dif > 0).sum())}; by over 2 of 255 in any byte {int(dm.sum())}{at(dm)}; of those within 3 px of such a cell {int((dm & al).sum())}{at(dm & al)}; ELSEWHERE {int(el.sum())}{at(el)}")
    end(not el.any(), f"(Q3) {p}, {fov} degrees: px that differ by over 2 elsewhere {int(el.sum())} (0 asked); inside {int((dm & al).sum())}")
if STEP == "g1":
    from PIL import Image
    __file__ = f"{TR}/b5675/fore101.py"; FSRC = open(__file__).read(); exec(FSRC[FSRC.index("import sys, os, numpy"):FSRC.index("def r1(")]); RS = open(f"{TR}/b5675/f101/read101.py").read(); exec(RS[RS.index("def g1(F, nm):"):RS.index('print(f"read101.py')]); names_hold()
    def F(lbl): return np.asarray(Image.open(png(lbl, 13.3, "wide")).convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
    b = g1(F(LB), TAG0 + ", its still, the patch, core and ring of VT101f's lay"); t = g1(F(LN), TAG1 + ", its draw, the SAME px"); F1 = F(LN); print(f"   beside: the 5 core px on the trial's draw: " + "; ".join(rgb(c) for c in F1[core]) + f"; the 17 patch px's mean {rgb(F1[patch].mean(0))} (the base's {rgb(F(LB)[patch].mean(0))})")
    end(bool(t), f"(Q4) (G1) on VT101f's own 17 px, 5 core px and ring: the base {'holds' if b else 'fails'}, the trial {'holds' if t else 'fails'}")
if STEP == "close":
    F99 = f"{TR}/b5648/film"; src = open(f"{F99}/read99.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(F99)); keep = sys.argv; exec(src[src.index("import sys, os, numpy"):src.index("mode = sys.argv[1]")]); names_hold()
    K0, tid0, sh0, T, KN = lay2(BASE, "wide"); px8 = p7mask(sh0); out = []
    for tag, glb, lbl in ((TAG0, V101, LB), (TAG1, TRIALGLB, LN)):
        K, tid, sh, _, _ = lay2(glb, "wide"); Fw = still(f"{lbl}_f13"); L = lum(Fw); r = judge(f"{tag}, the lay of that file, its still {lbl}_f13", K, sh, L, px8); g, _ = p3(sh, L); n7, _ = p7(sh, L); out.append((g, r[1], n7, r[2], K, Fw))
    (g0, t20, n70, o0, Ka, Fa), (g1_, t21, n71, o1, Kb, Fb) = out
    print(f"   the two: (T1) the greatest pale group: the base {g0} px, the trial {g1_} px (7 or fewer asked); (T2) the base {'MET' if t20 else 'NOT MET'}, the trial {'MET' if t21 else 'NOT MET'}; (P7) px the base {n70}, the trial {n71} (0 asked); (T2s) px outside: the base {o0}, the trial {o1} (no more than 2 asked; it stays NOT MET by name at 2); cells whose nearest kind differs between the two lays {int((Ka != Kb).sum())}; px of the box that differ between the two stills {int((np.abs(Fa - Fb).max(2)[box[1]:box[3] + 1, box[0]:box[2] + 1] > 0).sum())}")
    end(g1_ <= 7 and bool(t21) and n71 == 0 and o1 <= 2, f"(Q5) the widest speech close: (T1) {g1_} px, (T2) {'MET' if t21 else 'NOT MET'}, (P7) {n71} px, (T2s) {o1} px outside, none worse than the base's {g0}, {'MET' if t20 else 'NOT MET'}, {n70}, {o0}")
if STEP == "laugh":
    F100 = f"{TR}/b5675/f100"; src = open(f"{F100}/read100.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(F100)); sys.argv = ["read100.py", "after"]; exec(src[src.index("import sys, os, json, numpy"):src.index("a0 = lay_of(BASE")]); names_hold()
    a0 = lay_of(V101, f"{LB}_f13"); b1, b2, m0 = judge(f"{TAG0}, the lay of that file, its still {LB}_f13", a0); a1 = lay_of(TRIALGLB, f"{LN}_f13"); t1, t2, m1 = judge(f"{TAG1}, the lay of that file, its draw {LN}_f13", a1)
    print(f"   the two: pale px left (the stick's left out): the base {int(m0.sum())}, the trial {int(m1.sum())}; on the trial alone {int((m1 & ~m0).sum())}; cells whose nearest part differs between the two lays {int((a0.K != a1.K).sum())}; px that differ between the two stills {int((np.abs(a0.W - a1.W).max(2) > 0).sum())}")
    end(bool(t1) and bool(t2), f"(Q5) the laugh's peak close: (L1) the greatest pale group under 30 px: the base {'MET' if b1 else 'NOT MET'}, the trial {'MET' if t1 else 'NOT MET'}; (L2) dark px 0: the base {'MET' if b2 else 'NOT MET'}, the trial {'MET' if t2 else 'NOT MET'}")
if STEP == "seat":
    p = sys.argv[2]; B = f"{TR}/b5675"; s100 = open(f"{B}/seat100.py").read().replace('os.path.dirname(os.path.abspath(__file__))', repr(B)); exec(s100[s100.index("import sys, os, math"):s100.index('print("seat100.py')]); names_hold()
    def seatw(path, d):
        FILES["film"] = path; a = Seat("film", "wide"); bx = a.box; a.F = np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; a.L = a.F @ WL; return a
    if p == "laugh": a96 = seat(V96, "lmB_f70"); st, nrun, mean = stickseat(V96, a96.L.shape, a96.box); print(f"   the stick (seat100.py's own, from today's close still): run {nrun} px, {int(st.sum())} px of the box"); mk = seat
    else: st = None; mk = seatw
    out = []
    for tag, path, d in ((TAG0, V101, f"{LB}_f70"), (TAG1, TRIALGLB, f"{LN}_f70")):
        a = mk(path, d); s = st if st is not None else np.zeros(a.L.shape, bool); m, k = judge(a, a.F, flatS(a, S8), s, f"   {tag}, {d}"); out.append((m, k, a))
    (m0, k0, a0), (m1, k1, a1) = out; n0, n1, alone = int(m0.sum()), int(m1.sum()), int((m1 & ~m0).sum())
    print(f"   the two: pale px the base {n0}, the trial {n1}; pale on both {int((m0 & m1).sum())}; on the trial alone {alone}; on the base alone {int((m0 & ~m1).sum())}; cells whose nearest part differs between the two lays {int((a0.K != a1.K).sum())}; px of the box that differ between the two stills {int((np.abs(a0.F - a1.F).max(2) > 0).sum())}")
    end((n1 <= 7 and alone == 0) if p == "laugh" else n1 == 0, f"(Q5) (P3s) on film from the seat, {'the laugh: 7 or fewer and 0 on the trial alone' if p == 'laugh' else 'the widest speech: 0'}: the trial {n1} ({k1}), on the trial alone {alone}; the base {n0}")
print("read102.py: no such step"); sys.exit(2)

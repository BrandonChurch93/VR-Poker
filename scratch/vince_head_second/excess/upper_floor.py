"""upper_floor.py -- Vince's head: HOW BRIGHT ARE THE PX THAT THE READER COUNTS AS UPPER LIP (bars U1, U2, U3 of upper_lip_red_row.py, line 11 of my NOT
MET table), on stills I hold. A READ BY FILES: no make, no draw, no build, no head file read or written; it rules nothing, HAS NO BAR and moves none;
no row of record is reworded by it. Usage: upper_floor.py   (no argument; run from the clone under ulimit -v 3000000 with python3 -B).
WHY: the reader of record (lips_rest_outline.py) reads a lip by its red number q = 100 (R - G) / (R + G + B) alone; q is a share, so a px of the line's
dark paint (a colour times 0.08) keeps its q. With the fifth make U2 and U3 read MET at the steps and U1 reads 5 to 7 where the placed pair reads 18
to 25. This read asks, of the px themselves, whether the px counted as upper lip are bright px or px near the line's own darkness. For the lower lip
the same question was put on rough in rough_gate_reads.py (part 2, "U4 with a floor"); its floor is taken here as it was written there, turned to the
upper side. WRITTEN BEFORE ANY BRIGHTNESS OF THESE PX WAS READ; what I had read before: the reader's q table of the make's still at C (5:10 PM MT,
Dec 10) and u1_columns.print.txt (q alone, no brightness).
THE RECIPE: the reader's own lines for L (Rec. 709 of the 8 bit values), q, the line's row, the line's px y1 of a column, the skin's q over (the 3 top
rows of the 28), the peak (greatest q of the px 2..8 rows over y1), the threshold (half way) and the height h (0 if the peak stands less than 2.0 over
the skin's q; else 1 plus the px from 2 rows over y1 upward while q is at or over the threshold). CHECK: this tool's h against the reader's printed
"UPPER LIP px" on every still, all 40 columns: EQUAL or the tool stops.
   THE FLOOR of a column = half way between L at y1 and the mean L of the column's 3 skin rows over (the 3 top rows of the 28).
   (a) the px counted by test (2 rows over y1 .. h rows over y1; h - 1 px a column) over the 28 columns free of the stick: how many, how many of them
       stand under the floor; their L as a share of the skin's L (least, middle, greatest); and the same for the 1 px beside the line (counted with
       no test by the reader);
   (b) "with the floor", a count that is no bar: the peak is taken over the px 2..8 rows over y1 that stand AT OR OVER the floor (none such: no read);
       the threshold half way from the skin's q to that peak; height 0 if that peak stands less than 2.0 over the skin's q, else 1 plus the px from 2
       rows over y1 upward while q is at or over the threshold AND L is at or over the floor. Printed beside the reader's own: columns with none of
       the 28 (U1's count), the middle of the 28 (U2's), none and middle of the 11 middle columns (U3's).
THE STILLS (21): the page's seat rest still at 1280 x 720 as drawn earlier and held, at P10, P00, C (the join's rest), P20, B25, B00 and bare: the fifth
make's rough; the placed pair's rough; the placed pair's film. The approved copy is not read here (I hold no copy; no copy is made for this).
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, re, subprocess, hashlib, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; T0 = time.time()
RD = "/tmp/vh/ulrow/lips_rest_outline.py"; LP = "/tmp/vh/linepaint5"; JR = "/tmp/vh/joinrest"; STEPS = ["P10", "P00", "C", "P20", "B25", "B00", "bare"]; X0, YLO, YHI = 624, 363, 369
def made(s): return LP + ("/B_rough" if s == "bare" else "/J_%s_rough" % s) + "/vince_rough_seat_rest.png"
def prough(s): return ("/tmp/vh/normals/draw1_rough_placed" if s == "bare" else JR + "/L_%s_rough" % s) + "/vince_rough_seat_rest.png"
def pfilm(s): return ("/tmp/vh/lower4/drawB" if s == "bare" else JR + "/L_%s_film" % s) + "/vince_film_seat_rest.png"
KINDS = [("the fifth make's rough", "rough", made), ("the placed pair's rough", "rough", prough), ("the placed pair's film", "film", pfilm)]
print("upper_floor.py: the reader %s, sha256 %s, %d B" % (RD, hashlib.sha256(open(RD, "rb").read()).hexdigest(), os.path.getsize(RD)))
def med(v): return float(np.median(v)) if len(v) else float("nan")
def read(p):
    A = np.asarray(Image.open(p).convert("RGB")).astype(float); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
    S = A.sum(2); Q = np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0)
    mid = list(range(X0 + 13, X0 + 24)); rows = list(range(YLO, YHI + 1)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13
    h0 = []; h1 = []; tested = []; beside = []
    for x in range(X0, X0 + 40):
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]
        skin = float(np.mean([Q[y, x] for y in range(ya, ya + 3)])); Lskin = float(np.mean([L[y, x] for y in range(ya, ya + 3)])); floor = (L[y1, x] + Lskin) / 2.0
        ys = [y1 - k for k in range(2, 9) if ya <= y1 - k <= yb]; peak = max(Q[y, x] for y in ys); thr = skin + (peak - skin) / 2; h = 0
        if peak - skin >= 2.0:
            h = 1; k = 2
            while ya <= y1 - k <= yb and Q[y1 - k, x] >= thr: h += 1; k += 1
        h0.append(h)
        if h >= 1 and x < X0 + 28:
            beside.append((L[y1 - 1, x] < floor, L[y1 - 1, x] / max(Lskin, 1e-9)))
            for k in range(2, h + 1): tested.append((L[y1 - k, x] < floor, L[y1 - k, x] / max(Lskin, 1e-9)))
        ysf = [y for y in ys if L[y, x] >= floor]; hf = 0
        if ysf:
            pf = max(Q[y, x] for y in ysf); tf = skin + (pf - skin) / 2
            if pf - skin >= 2.0:
                hf = 1; k = 2
                while ya <= y1 - k <= yb and Q[y1 - k, x] >= tf and L[y1 - k, x] >= floor: hf += 1; k += 1
        h1.append(hf)
    return row, np.array(h0), np.array(h1), tested, beside
def shares(v): s = [b for _, b in v]; return "%d px, under the floor %d; L as a share of the skin's: least %.2f, middle %.2f, greatest %.2f" % (len(v), sum(1 for a, _ in v if a), min(s), med(s), max(s)) if v else "0 px"
def cnt(h): return "none of the 28: %2d | middle of the 28: %.1f | the 11 middle: none %2d, middle %.1f" % (int((h[:28] == 0).sum()), med(h[:28]), int((h[13:24] == 0).sum()), med(h[13:24]))
tab = {}
for kn, tier, fn in KINDS:
    print("===== %s" % kn)
    for s in STEPS:
        p = fn(s); assert "references/approved" not in p and os.path.isfile(p), p
        out = subprocess.run([sys.executable, "-B", RD, p, tier, str(X0), str(YLO), str(YHI)], capture_output=True, text=True, check=True).stdout
        c = [l for l in out.splitlines() if l.startswith("  UPPER LIP px")]; assert len(c) == 1; rd = [int(v) for v in re.findall(r"-?\d+", c[0])]
        row, h0, h1, tested, beside = read(p); same = rd == [int(v) for v in h0]
        print("   %-4s %s | sha256 %s | the line's row y %d | this tool's heights against the reader's printed UPPER LIP px, 40 columns: %s" % (s, p, hashlib.sha256(open(p, "rb").read()).hexdigest()[:12], row, "EQUAL" if same else "DIFFER"))
        if not same: print("THE TOOL STOPS: its heights are not the reader's."); sys.exit(0)
        print("        (a) the px counted by test, the 28 columns: %s" % shares(tested))
        print("            the 1 px beside the line, the columns with a read: %s" % shares(beside))
        print("        (b) the reader's own  | %s | x 624..651: %s" % (cnt(h0), " ".join("%d" % v for v in h0[:28])))
        print("            with the floor    | %s | x 624..651: %s" % (cnt(h1), " ".join("%d" % v for v in h1[:28])))
        tab[(kn, s)] = (h0, h1, tested)
print("===== SIDE BY SIDE (no bar; the reader's own | with the floor): columns with none of the 28, the middle of the 28, none of the 11 middle; and the px counted by test that stand under the floor, of how many")
for kn, _, _ in KINDS:
    for s in STEPS:
        h0, h1, t = tab[(kn, s)]
        print("   %-23s %-4s | none %2d | %2d ; middle %.1f | %.1f ; middle 11 none %2d | %2d ; under the floor %3d of %3d" % (kn, s, int((h0[:28] == 0).sum()), int((h1[:28] == 0).sum()), med(h0[:28]), med(h1[:28]), int((h0[13:24] == 0).sum()), int((h1[13:24] == 0).sum()), sum(1 for a, _ in t if a), len(t)))
print("ended after %.0f s; peak memory %d MB (this tool's own; the reader runs as a child under the same cap)" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))

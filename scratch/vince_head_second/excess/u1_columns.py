"""u1_columns.py -- Vince's head: WHICH COLUMNS READ NO UPPER LIP (bar U1 of upper_lip_red_row.py, line 11 of my NOT MET table), column by column,
on stills I hold. A READ BY FILES: no make, no draw, no build, no head file read or written; it rules nothing, has no bar and moves none.
Usage: u1_columns.py   (no argument; run from the clone under ulimit -v 3000000 with python3 -B).
WHY: rough U1 stays NOT MET by name with the fifth make at all seven rests (5 to 7 columns with none against no more than 4) and is carried beside
every count of that make (the lead's B5993 (1)); film U1 reads 24 or 25 (12 at the bare rest). upper_lip_red_row.py prints the count alone. This read
says WHERE in the 28 columns free of the stick (x 624..651) the columns with none stand, still by still.
THE READER is lips_rest_outline.py of record, beside upper_lip_red_row.py, unchanged, run as upper_lip_red_row.py runs it:
   lips_rest_outline.py <still> <tier> 624 363 369
and this tool reads no px itself: it takes the reader's own printed lines ("skin q over", "peak q over", "UPPER LIP px", the line's row of q, and
the line "the 28 columns free of the stick") and sets them side by side. q is the reader's red number 100 (R - G) / (R + G + B).
THE STILLS (21), each the page's seat rest still at 1280 x 720 as drawn earlier and held: at the seven rests P10, P00, C (the join's rest), P20, B25,
B00 and bare: the fifth make's rough; the placed pair's rough; the placed pair's film.
PRINTED: for each still its sha256's first 12, the line's row, the reader's count line for the 28 whole, the 28 columns' UPPER LIP px, and for each
column with none: its x, peak q over less skin q over, and q at the line's row. Then for each of the three kinds: for each x how many of the seven
rests read none there, and the x that read none at all seven. No line is cut."""
import sys, os, re, subprocess, hashlib, resource, time
sys.dont_write_bytecode = True; T0 = time.time()
RD = "/tmp/vh/ulrow/lips_rest_outline.py"; LP = "/tmp/vh/linepaint5"; JR = "/tmp/vh/joinrest"; STEPS = ["P10", "P00", "C", "P20", "B25", "B00", "bare"]
def made(s): return LP + ("/B_rough" if s == "bare" else "/J_%s_rough" % s) + "/vince_rough_seat_rest.png"
def prough(s): return ("/tmp/vh/normals/draw1_rough_placed" if s == "bare" else JR + "/L_%s_rough" % s) + "/vince_rough_seat_rest.png"
def pfilm(s): return ("/tmp/vh/lower4/drawB" if s == "bare" else JR + "/L_%s_film" % s) + "/vince_film_seat_rest.png"
KINDS = [("the fifth make's rough", "rough", made), ("the placed pair's rough", "rough", prough), ("the placed pair's film", "film", pfilm)]
print("u1_columns.py: the reader %s, sha256 %s, %d B; run as: <reader> <still> <tier> 624 363 369" % (RD, hashlib.sha256(open(RD, "rb").read()).hexdigest(), os.path.getsize(RD)))
def ints(line): return [int(v) for v in re.findall(r"-?\d+", line)]
tally = {}
for kn, tier, fn in KINDS:
    print("===== %s" % kn); tally[kn] = {}
    for s in STEPS:
        p = fn(s); assert "references/approved" not in p and os.path.isfile(p), p
        out = subprocess.run([sys.executable, "-B", RD, p, tier, "624", "363", "369"], capture_output=True, text=True, check=True).stdout; L = out.splitlines()
        row = int(re.search(r"the line's row is y (\d+)", out).group(1))
        def one(key):
            c = [l for l in L if l.startswith(key)]; assert len(c) == 1, (key, len(c)); return c[0]
        xs = ints(one("      x ")); assert xs[:28] == list(range(624, 652)), xs[:28]
        sk = ints(one("  skin q over")); pk = ints(one("  peak q over")); up = ints(one("  UPPER LIP px")); lr = ints(one("  y %d " % row))[1:]
        assert len(sk) == len(pk) == len(up) == len(lr) == len(xs), (len(sk), len(pk), len(up), len(lr), len(xs))
        c28 = [l for l in L if "the 28 columns free of the stick" in l]; assert len(c28) == 1; n = int(re.search(r"upper lip px high: .*?columns with none (\d+)", c28[0]).group(1))
        none = [i for i in range(28) if up[i] == 0]; assert len(none) == n, (len(none), n)
        tally[kn][s] = [xs[i] for i in none]
        print("   %-4s %s | sha256 %s | the line's row y %d" % (s, p, hashlib.sha256(open(p, "rb").read()).hexdigest()[:12], row))
        print("        the reader:%s" % c28[0])
        print("        x 624..651, UPPER LIP px: %s" % " ".join("%d" % v for v in up[:28]))
        print("        columns with none %d (U1's bar: no more than 4): %s" % (n, "; ".join("x %d (peak less skin %d, q at the line's row %d)" % (xs[i], pk[i] - sk[i], lr[i]) for i in none) if none else "-"))
print("===== HOW MANY OF THE SEVEN RESTS READ NONE AT EACH x (624..651)")
print("   x                       | " + " ".join("%3d" % x for x in range(624, 652)))
for kn, _, _ in KINDS:
    cnt = [sum(1 for s in STEPS if x in tally[kn][s]) for x in range(624, 652)]
    print("   %-23s | %s" % (kn, " ".join("%3d" % v for v in cnt)))
    print("        none at all seven rests: %s | none at no rest: %d columns | U1 at the seven rests (P10, P00, C, P20, B25, B00, bare): %s" % (" ".join("%d" % x for x, v in zip(range(624, 652), cnt) if v == 7) or "-", sum(1 for v in cnt if v == 0), " ".join("%d" % len(tally[kn][s]) for s in STEPS)))
mk = tally[KINDS[0][0]]; allx = sorted(set(x for s in STEPS for x in mk[s]))
print("===== THE FIFTH MAKE'S ROUGH: the x that read none at any rest: %s" % (" ".join("%d" % x for x in allx) or "-"))
print("   of them at x 624..629 (the six columns at the 28's left end): %s; elsewhere: %s" % (" ".join("%d" % x for x in allx if x <= 629) or "-", " ".join("%d" % x for x in allx if x > 629) or "-"))
for s in STEPS: print("   %-4s none at x 624..629: %d; none elsewhere: %d (%s)" % (s, sum(1 for x in mk[s] if x <= 629), sum(1 for x in mk[s] if x > 629), " ".join("%d" % x for x in mk[s] if x > 629) or "-"))
print("ended after %.0f s; peak memory %d MB (this tool's own; the reader runs as a child under the same cap)" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))

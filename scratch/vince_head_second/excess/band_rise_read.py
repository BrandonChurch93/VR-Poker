"""band_rise_read.py -- the read of band_rise_words.txt (pushed before this tool existed): by row from the lips' line, the rise of q over the
column's skin q on the kept lit still and on band_dark_read.py's three made pictures, and PAINT's share of the rise in the band's rows. A read
by files and kept stills alone; it writes nothing; it rules nothing, moves no bar, calls no row met. Usage: band_rise_read.py close|seat
rough|film (one view and one tier a run). No line is cut."""
import sys, math
sys.dont_write_bytecode = True
SRC = "/tmp/vh/u1/band_dark_read.py"; S1 = open(SRC).read(); PRE = S1[S1.index("import sys\n"):S1.index("\nprint(\"(1) THE BAND by the rule")]; assert "def band(Qm):" in PRE and "QL = Q[yy, XA + ii]; hh = band(QL); H = med(hh)" in PRE and "PIC = ((\"BOTH\"" in PRE
g = {"__name__": "bdr"}; exec(PRE, g)           # band_dark_read.py's own lines (it prints its head line, and page_steps_read.py's two lines, again)
np = g["np"]; view = g["view"]; tier = g["tier"]; qof = g["qof"]; PIC = g["PIC"]; QL = g["QL"]; rows = g["rows"]; N0 = g["N0"]; NS = g["NS"]; NC = g["NC"]; H = g["H"]; med = g["med"]; time = g["time"]; resource = g["resource"]; T0 = g["T0"]
RISE = {"LIT": QL - QL[:, :NS].mean(1)[:, None]}
for name, F in PIC: Qm = qof(F); RISE[name] = Qm - Qm[:, :NS].mean(1)[:, None]
print("band_rise_read.py %s %s | columns %d | the lit band's middle H %.1f px" % (view, tier, NC, H))
print("(1) BY ROW from the line, %s %s: row | the rise of q over the column's skin q, middle over the columns: lit still | BOTH | PAINT | LIGHT | PAINT plus LIGHT" % (view, tier))
RM = {n: np.array([med(RISE[n][:, j]) for j in range(N0)]) for n in RISE}
for j in range(N0):
    if view == "close" and rows[j] < -30: continue
    print("    row %4d | %5.1f | %5.1f | %5.1f | %5.1f | %5.1f" % (rows[j], RM["LIT"][j], RM["BOTH"][j], RM["PAINT"][j], RM["LIGHT"][j], RM["PAINT"][j] + RM["LIGHT"][j]))
if view == "close":
    n = int(math.ceil(H)); sl = slice(N0 - n, N0); b = float(RM["BOTH"][sl].mean()); p = float(RM["PAINT"][sl].mean()); l = float(RM["LIGHT"][sl].mean()); li = float(RM["LIT"][sl].mean()); sh = p / (p + l) if (p + l) != 0 else float("nan")
    if abs(p + l - b) > 1.5: r = "R0: the two parts do not add up to the whole under this split (further than 1.5); the share is NOT read: UNKNOWN"
    elif sh >= 0.67: r = "R1: THE PAINT'S OWN DARKNESS AND COLOUR IS THE LARGER PART of the rise of q in the band's rows, by this model"
    elif sh <= 0.33: r = "R2: THE LIGHT'S FALL IS THE LARGER PART of it, by this model"
    else: r = "R3: BOTH ARE PARTS OF IT, neither under a third"
    print("(2) OVER THE ROWS -%d to -1, %s %s: the mean of the rows' middles of the rise: lit still %.2f | BOTH %.2f | PAINT %.2f | LIGHT %.2f | PAINT plus LIGHT %.2f (against BOTH: %+.2f) | PAINT's share %.3f | %s" % (n, view, tier, li, b, p, l, p + l, p + l - b, sh, r))
else: print("(2) %s %s: not read at the seat view" % (view, tier))
print("ended; %.1f s; peak memory %.0f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))

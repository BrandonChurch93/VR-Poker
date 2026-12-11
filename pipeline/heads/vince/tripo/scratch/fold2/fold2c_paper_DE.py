# fold2c_paper_DE.py <D|E> <the pushed list of read C> -- the two forms ON PAPER of the lead's B6319 (5). In memory alone: no film,
# no head file, nothing written but the print. It carries fold2_three_reads_3.py WHOLE (which stays as pushed) as its read C, with
# two lines added: (1) after the list is found one and the same as the tool's own, the form's change is laid on the list:
#   D: point 6009's rise is set to 0 (6009 left at the tip's place); E: point 5982 is given 6009's own rise and joins the list.
# (2) after line 8's row B is read, its four greatest are printed by point. Every line under "== C." below is therefore the FORM
# D or E's, though the carried tool's words still say C and "rim RAISED". Words and forecast: fold2c_close_words.txt, pushed first.
import sys, os, shutil
sys.dont_write_bytecode = True
V, LF = sys.argv[1], os.path.abspath(sys.argv[2]); assert V in ("D", "E"), V
R3 = "/dev/shm/fold2_sheet/fold2_three_reads_3.py"; src = open(R3).read()
free = shutil.disk_usage("/").free // (1024 * 1024)
print("fold2c_paper_DE.py | FORM %s on paper | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB | carried: %s, %d B" % (V, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024), R3, len(src)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
A1 = "    rise = np.zeros(len(P0)); rise[RIM] = [RISE[p] for p in RIM]; notmade = []; norow = {}\n"
A2 = "        v = L8[\"off\"](L8[\"still\"]); l8C = (L8[\"said\"](v), float(v.max()))\n"
A3 = "    print(\"      teeth px at the close camera: %s\" % tally(R))\n"
assert src.count(A1) == 1 and src.count(A2) == 1 and src.count(A3) == 1, (src.count(A1), src.count(A2), src.count(A3))
if V == "D": add = "    print(\"   FORM D: 6009's rise %.4f mm is NOT laid (set to 0); 6009 among the moved points: %s; the list's other points keep their rises\" % (RISE[6009] * 1000, bool(moved[6009]))); RISE[6009] = 0.0\n"
else: add = "    print(\"   FORM E: 5982 is given 6009's rise %.4f mm; 5982 among the moved points: %s, in the list before: %s; the list now holds %d points\" % (RISE[6009] * 1000, bool(moved[5982]), 5982 in RISE, len(RISE) + (5982 not in RISE))); RISE[5982] = RISE[6009]; RIM = sorted(RISE)\n"
src = src.replace(A1, add + A1)
src = src.replace(A2, A2 + "        band_ = np.asarray(L8[\"band\"]); o_ = np.argsort(v)[::-1][:4]; top8 = \", \".join(\"%d %.4f\" % (int(band_[i]), float(v[i])) for i in o_) if len(v) == len(band_) else \"NOT SAID: off()'s values are not as many as the band's points\"\n")
src = src.replace(A3, "    print(\"      line 8's four greatest, point and degrees (off()'s values taken in the band's own order): %s\" % (top8 if L8 is not None else \"NOT READ\"))\n" + A3)
sys.argv = [R3, "C", LF]
exec(compile(src, "fold2_three_reads_3.py+form" + V, "exec"), {"__name__": "__main__", "__file__": R3})

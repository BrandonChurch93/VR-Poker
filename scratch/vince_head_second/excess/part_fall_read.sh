#!/bin/bash
# part_fall_read.sh copies | lines | band <way> | grid -- the reads of part_fall (part_fall_words.txt, pushed before any tool). No draw, no page.
# copies: for each way, copies of band_dark_read.py and its three files into /tmp/vh/u2/<way>, ONLY paths replaced; prints the counts.
# lines : (b) line 12 by lips_line_rest.py and line 11 by upper_lip_red_row.py as they stand, on each way's two seat stills; whole outputs kept.
# band  : (a) band_dark_read.py's copy for one way: close and seat, rough and film (4 runs, one after another); outputs kept; for asis the
#         outputs are compared with the standing ones in /tmp/vh/u1 (bdr_<view>_<tier>.out) by cmp.
# grid  : the rows -30, -6, -1 (close) and -6, -1 (seat) of every way from the kept outputs, f, g and the part of the fall each way takes away.
# Every python under ulimit -v 3000000, python3 -B; refuses beside another run. No line is cut.
U=/tmp/vh/u2; J=/tmp/vh/joinrest; export PYTHONDONTWRITEBYTECODE=1
py () { ( ulimit -v 3000000; python3 -B "$@" ); }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
echo "part_fall_read.sh $* | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
case "$1" in
copies) py - <<'PY'
import os
U = "/tmp/vh/u2"
for w in ("asis", "cap0", "boxz", "both"):
    os.makedirs(U + "/" + w, exist_ok=True); out = []
    for f in ("band_dark_read.py", "page_steps_read.py", "lit_shift_close.py", "seat_kinds_read.py"):
        s = open("/tmp/vh/u1/" + f).read(); n1 = s.count("/tmp/vh/joinrest/L_C_"); n2 = 0
        s = s.replace("/tmp/vh/joinrest/L_C_", "/tmp/vh/joinrest/V_%s_" % w)
        for g in ("band_dark_read.py", "page_steps_read.py", "lit_shift_close.py", "seat_kinds_read.py"):
            n2 += s.count("/tmp/vh/u1/" + g); s = s.replace("/tmp/vh/u1/" + g, U + "/" + w + "/" + g)
        open(U + "/" + w + "/" + f, "w").write(s); out.append("%s: L_C_ %d, u1 paths %d" % (f, n1, n2))
    print("way %s: replacements | %s" % (w, " | ".join(out)))
PY
  ;;
lines) for w in asis cap0 boxz both; do F=$J/V_${w}_film/vince_film_seat_rest.png; R=$J/V_${w}_rough/vince_rough_seat_rest.png
    echo "===== way $w: film $F | rough $R"
    echo "== LINE 12: lips_line_rest.py"; py /tmp/vh/lipline/lips_line_rest.py $F $R $U/lips_line_rest.$w.json part_fall_$w 0; echo "exit $?"
    echo "== LINE 11: upper_lip_red_row.py"; py /tmp/vh/ulrow/upper_lip_red_row.py $F $R $U/upper_lip_red_row.$w.json part_fall_$w 0; echo "exit $?"
  done ;;
band) w="$2"; [ -f $U/$w/band_dark_read.py ] || { echo "no copies for way $w"; exit 2; }
  for v in close seat; do for t in rough film; do
    py $U/$w/band_dark_read.py $v $t > $U/$w/bdr_${v}_$t.out 2> $U/$w/bdr_${v}_$t.err; ec=$?
    echo "way $w $v $t: exit $ec | out $(wc -l < $U/$w/bdr_${v}_$t.out) lines $(wc -c < $U/$w/bdr_${v}_$t.out) B | stderr $(wc -c < $U/$w/bdr_${v}_$t.err) B$([ "$w" = asis ] && { cmp -s $U/$w/bdr_${v}_$t.out /tmp/vh/u1/bdr_${v}_$t.out && echo ' | the same bytes as the standing output' || echo " | NOT the same bytes as the standing output: $(diff $U/$w/bdr_${v}_$t.out /tmp/vh/u1/bdr_${v}_$t.out | grep -c '^[<>]') lines differ"; }) | $(TZ=America/Boise date '+%-I:%M:%S %p')"
  done; done ;;
grid) py - <<'PY'
import re
U = "/tmp/vh/u2"; W = ("asis", "cap0", "boxz", "both")
def rows(w, v, t):
    d = {}
    for l in open("%s/%s/bdr_%s_%s.out" % (U, w, v, t)).read().split("\n"):
        m = re.match(r"^\s+row\s+(-?\d+) \| ([0-9.]+|nan) \| ([0-9.]+|nan)\s*$", l)
        if m: d[int(m.group(1))] = (float(m.group(2)), float(m.group(3)))
    return d
print("GRID (a): k / k_s middle by row, as band_dark_read.py's copies print it (the second number of a row there, the paint's Lum against the column's skin, in brackets).")
print("On boxz and both the reader takes the px back through the grade as whole while the page keeps the grade off inside the moved box: k there holds that too.")
for t in ("rough", "film"):
    R = {w: rows(w, "close", t) for w in W}; S = {w: rows(w, "seat", t) for w in W}
    print("== %s, close: rows kept by every way: %s" % (t, sorted(set.intersection(*[set(R[w]) for w in W]))))
    for r in sorted(set.union(*[set(R[w]) for w in W])):
        print("   row %4d | %s" % (r, " | ".join("%s %s" % (w, ("%.3f (%.3f)" % R[w][r]) if r in R[w] else "none") for w in W)))
    print("== %s, seat:" % t)
    for r in sorted(set.union(*[set(S[w]) for w in W])):
        print("   row %4d | %s" % (r, " | ".join("%s %s" % (w, ("%.3f (%.3f)" % S[w][r]) if r in S[w] else "none") for w in W)))
    f = {w: (R[w][-6][0] / R[w][-30][0]) if (-6 in R[w] and -30 in R[w]) else None for w in W}; g = {w: S[w][-1][0] if -1 in S[w] else None for w in W}
    print("== %s, F: close f = (row -6) / (row -30): %s" % (t, " | ".join("%s %s" % (w, "none" if f[w] is None else "%.3f" % f[w]) for w in W)))
    print("   %s, seat g = row -1: %s" % (t, " | ".join("%s %s" % (w, "none" if g[w] is None else "%.3f" % g[w]) for w in W)))
    for w in W[1:]:
        a = "none" if f[w] is None or f["asis"] is None else "%.3f" % ((f[w] - f["asis"]) / (1 - f["asis"])); b = "none" if g[w] is None or g["asis"] is None else "%.3f" % ((g[w] - g["asis"]) / (1 - g["asis"]))
        print("   %s, the part of the fall the way %s takes away: close %s | seat %s" % (t, w, a, b))
PY
  ;;
*) echo usage; exit 2 ;;
esac
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $(df -m / | awk 'NR==2{print $4}') MB"

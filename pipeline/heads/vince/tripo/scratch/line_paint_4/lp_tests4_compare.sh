#!/bin/bash
# lp_tests4_compare.sh: reads the logs of lp_tests4.sh (the fourth make's pair) against the logs of after_place_lower4.sh (85a2bb58's own files).
# No test is run here. A "mark line" is a log line that begins with blanks and one of the marks (pass, fail, skip), with its time struck off its end
# and its leading blanks struck off; no line is cut anywhere in this print. Words: placed = 85a2bb58's log; made = the fourth make's log.
LP=/tmp/vh/linepaint4; P=/tmp/vh/rr/after_place.lower4; W=/dev/shm/vh_cmp; rm -rf $W; mkdir -p $W
m () { grep -E "^\s+(✓|×|↓) " "$@" | sed -E 's/ +[0-9]+ms$//; s/^\s+//'; }
same () { if cmp -s "$1" "$2"; then echo "$3: placed $(wc -l < $1) lines, made $(wc -l < $2) lines, cmp says THE SAME"; else echo "$3: placed $(wc -l < $1) lines, made $(wc -l < $2) lines, cmp says THEY DIFFER; diff (placed <, made >):"; diff "$1" "$2"; fi; }
echo "written $(TZ=America/Boise date '+%-I:%M:%S %p') MT"; echo "== the run's own log (tests.log), whole:"; cat $LP/tests.log; echo
echo "== (e3) the head's test, tests/faces.head.vince.test.ts"
m $P.head.log > $W/hp; m $LP/tests.head.log > $W/hm; same $W/hp $W/hm "mark lines of the 47 rows, in the log's order"
echo "marks counted, placed: $(awk '{print $1}' $W/hp | sort | uniq -c | tr '\n' ' ') made: $(awk '{print $1}' $W/hm | sort | uniq -c | tr '\n' ' ')"
grep -E "AssertionError|Error:" $P.head.log > $W/ep; grep -E "AssertionError|Error:" $LP/tests.head.log > $W/em; same $W/ep $W/em "lines that hold AssertionError or Error: (a failing row's own numbers)"
echo "summary lines, placed: $(grep -E '^ +Tests ' $P.head.log)"; echo "summary lines, made:   $(grep -E '^ +Tests ' $LP/tests.head.log)"
echo "the made log's 47 mark lines, whole:"; cat $W/hm; echo
echo "== (e4) the three faces' tests -t Vince (placed: one run of the three together; made: each alone)"
m $P.faces.log | sort > $W/fp; cat $LP/tests.laugh-shapes.log $LP/tests.laugh-squeeze.log $LP/tests.eye-disc-drawn.log | m | sort > $W/fm; same $W/fp $W/fm "mark lines (sorted)"
echo "the made logs' mark lines, whole:"; cat $W/fm
grep -h MEASURED $P.faces.log | sort > $W/mp; cat $LP/tests.laugh-shapes.log $LP/tests.laugh-squeeze.log $LP/tests.eye-disc-drawn.log | grep -h MEASURED | sort > $W/mm; same $W/mp $W/mm "lines that hold MEASURED (sorted)"
echo "summary line, placed (three together): $(grep -E '^ +Tests ' $P.faces.log)"
for f in laugh-shapes laugh-squeeze eye-disc-drawn; do echo "summary line, made, $f alone: $(grep -E '^ +Tests ' $LP/tests.$f.log)"; done
echo "NOTE: these logs print a mark line for a row only where the file failed or the row was slow; of the 27 faces' rows a mark line is printed for 2 rows and 3 files in each log. For the other 25 rows the logs hold counts alone."
rm -rf $W

#!/bin/bash
# B6102 (5): one trace print, no build: the cause of the 15 steps a sip over the band's pace, Vince's two cut rows, on the scratch tip.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; D=$B/v.done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
rm -f $B/v.done $B/v.stopped
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/v.stopped; exit 4; }
fr=$(free); echo "DISK before: $fr MB $(t)" >> $D; echo $fr > $B/v.low
[ "$fr" -lt 1800 ] && { echo "STOP under the floor" >> $D; touch $B/v.stopped; exit 3; }
( while [ ! -f $B/v.done ] && [ ! -f $B/v.stopped ]; do f=$(free); [ "$f" -lt "$(cat $B/v.low)" ] && echo $f > $B/v.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; touch $B/v.stopped; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
python3 $B/v.copy.py >> $D 2>&1 || { echo "STOP the copy did not lay" >> $D; rm -f tests/zz_b6102_trace.test.ts; touch $B/v.stopped; exit 7; }
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') a scratch copy of tests/men.pacestep.test.ts with prints alone; Vince's two cut rows alone"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6102_trace.test.ts -t "Vince, cutting sip.[12]: the read is made"; echo "EXIT $? END $(t)") > $B/v.trace.raw.txt 2>&1
rm -f tests/zz_b6102_trace.test.ts
echo "END $(t): $(rg '^ +Tests ' $B/v.trace.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $B/v.trace.raw.txt); T lines $(rg -c '\| T \|' $B/v.trace.raw.txt); U lines $(rg -c '\| U \|' $B/v.trace.raw.txt); git status $(git status --short | wc -l) lines; disk $(free) MB; lowest sampled $(cat $B/v.low) MB" >> $D
touch $B/v.done
wait

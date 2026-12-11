#!/bin/bash
# B6106 (3): one trace print, no build: every step over the band's pace of Vince from his rest and of Donnie's four reads, on the scratch tip.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; D=$B/w.done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
rm -f $B/w.done $B/w.stopped
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/w.stopped; exit 4; }
fr=$(free); echo "DISK before: $fr MB $(t)" >> $D; echo $fr > $B/w.low
[ "$fr" -lt 1800 ] && { echo "STOP under the floor" >> $D; touch $B/w.stopped; exit 3; }
( while [ ! -f $B/w.done ] && [ ! -f $B/w.stopped ]; do f=$(free); [ "$f" -lt "$(cat $B/w.low)" ] && echo $f > $B/w.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; touch $B/w.stopped; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
python3 $B/w.copy.py >> $D 2>&1 || { echo "STOP the copy did not lay" >> $D; rm -f tests/zz_b6106_trace.test.ts; touch $B/w.stopped; exit 7; }
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') a scratch copy of tests/men.pacestep.test.ts with prints alone; Vince's rest row and Donnie's four count rows alone"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6106_trace.test.ts -t "(Vince, from his rest|Donnie, from his rest|Donnie, cutting sip.[123]): the read is made"; echo "EXIT $? END $(t)") > $B/w.trace.raw.txt 2>&1
rm -f tests/zz_b6106_trace.test.ts
echo "END $(t): $(rg '^ +Tests ' $B/w.trace.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $B/w.trace.raw.txt); T lines $(rg -c '\| T \|' $B/w.trace.raw.txt); U lines $(rg -c '\| U \|' $B/w.trace.raw.txt); git status $(git status --short | wc -l) lines; disk $(free) MB; lowest sampled $(cat $B/w.low) MB" >> $D
touch $B/w.done
wait

#!/bin/bash
# B5978 (3): run.sh <tag> [tsc] <files…>: disk before each, floor 1,800 MB, one at a time; prints to out/work/men/b5978/read/<f>.<tag>.raw.txt
cd /home/user/workspace/VR-Poker
W=out/work/men/b5978; R=$W/read; D=$W/done.txt; TAG=$1; shift
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
if [ "$1" = "tsc" ]; then shift; fr=$(free); echo "DISK before tsc: $fr MB $(t)" >> $D; [ "$fr" -lt 1800 ] && { echo "STOP under the floor $(t)" >> $D; touch $W/$TAG.stopped; exit 3; }
  npx tsc --noEmit > $R/tsc.$TAG.raw.txt 2>&1; echo "$TAG tsc EXIT $? $(t) on $(git rev-parse --short=8 HEAD) with $(git status --short | tr '\n' ';'), $(wc -c < $R/tsc.$TAG.raw.txt) bytes" >> $D; fi
for f in "$@"; do fr=$(free); echo "DISK before $f: $fr MB $(t)" >> $D; [ "$fr" -lt 1800 ] && { echo "STOP under the floor before $f $(t)" >> $D; touch $W/$TAG.stopped; exit 3; }
  (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') $f $(sha256sum tests/$f.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts "${VT[@]}"; echo "EXIT $? END $(t)") > $R/$f.$TAG.raw.txt 2>&1; echo "$TAG $f END $(t): $(rg 'Tests ' $R/$f.$TAG.raw.txt | tr -s ' ')" >> $D; done
touch $W/$TAG.done

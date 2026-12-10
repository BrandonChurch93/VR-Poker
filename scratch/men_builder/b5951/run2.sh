#!/bin/bash
# B5951 (2): tsc, then the 13 red files and followhand (and headdrawn, since head.json was made again), one at a time.
cd /home/user/workspace/VR-Poker
B=out/work/men/b5951; R=$B/read; D=$B/done.txt; TAG=${1:-tip}; shift
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
rd() { f=$1; fr=$(free); echo "DISK before $f: $fr MB $(t)" >> $D; if [ "$fr" -lt 1800 ]; then echo "STOP under the floor before $f: $fr MB $(t)" >> $D; touch $B/$TAG.stopped; exit 3; fi
  (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') rough $(sha256sum public/assets/men/vince-body.rough.glb | cut -c1-12), film $(sha256sum public/assets/men/vince-body.film.glb | cut -c1-12), $f $(sha256sum tests/$f.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts; echo "EXIT $? END $(t)") > $R/$f.$TAG.raw.txt 2>&1; echo "$TAG $f END $(t): $(rg 'Tests ' $R/$f.$TAG.raw.txt | tr -s ' ')" >> $D; }
echo "ON $(git rev-parse --short=8 HEAD) tag $TAG $(t), disk $(free) MB" >> $D
if [ "$1" = "tsc" ]; then shift; npx tsc --noEmit > $R/tsc.$TAG.raw.txt 2>&1; echo "$TAG tsc EXIT $? $(t) on $(git rev-parse --short=8 HEAD), $(wc -c < $R/tsc.$TAG.raw.txt) bytes" >> $D; fi
for f in "$@"; do rd $f; done
echo "ENDED tag $TAG $(t), disk $(free) MB" >> $D
touch $B/$TAG.done

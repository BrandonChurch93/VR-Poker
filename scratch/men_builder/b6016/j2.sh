#!/bin/bash
cd /home/user/workspace/VR-Poker; W=out/work/men/b6016
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
fr=$(free); echo "DISK before men.joinread whole with the four rows: $fr MB $(t)" >> $W/j2.done.txt
[ "$fr" -lt 1800 ] && { echo STOP >> $W/j2.done.txt; touch $W/j2.done; exit 3; }
(echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') men.joinread $(sha256sum tests/men.joinread.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.joinread.test.ts; echo "EXIT $? END $(t)") > $W/j2.whole.raw.txt 2>&1
echo "whole END $(t): $(rg '^ +Tests ' $W/j2.whole.raw.txt | tr -s ' '); git status $(git status --short | wc -l) lines, disk $(free) MB" >> $W/j2.done.txt
touch $W/j2.done

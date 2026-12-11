#!/bin/bash
# B6106 (4): reads the files named on the command line, one process at a time, on the P1 trial's tree. Prints alone.
# p3.sh (B6131 (3)): what a run writes goes to /dev/shm: the raw prints and TMPDIR. Else the same as p.sh but for the most seconds a file, CAP (900 if not given). usage: CAP=2700 p2.sh <tag> <file> [<file> ...]   (file: the name without tests/ and .test.ts)
B=out/work/men/b6036; TAG=$1; shift; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
D=$B/p/$TAG.done.txt; rm -f $B/p/$TAG.done $B/p/$TAG.stopped; : > $D
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $D
echo $(free) > $B/p/$TAG.low
( while [ ! -f $B/p/$TAG.done ] && [ ! -f $B/p/$TAG.stopped ]; do f=$(free); [ "$f" -lt "$(cat $B/p/$TAG.low)" ] && echo $f > $B/p/$TAG.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; touch $B/p/$TAG.stopped; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
for f in "$@"; do
  [ -f $B/p/$TAG.stopped ] && break
  s=$(date +%s)
  NO_COLOR=1 TMPDIR=$S/tmp timeout ${CAP:-900} npx vitest run --project unit tests/$f.test.ts > $S/$f.raw.txt 2>&1; e=$?
  echo "$f | EXIT $e | $(grep -a '^ *Tests ' $S/$f.raw.txt | sed 's/^ *//') | $(( $(date +%s) - s )) s | disk $(free) MB | $(t)" >> $D
done
echo "END $(t); disk $(free) MB; lowest sampled $(cat $B/p/$TAG.low) MB; git status $(git status --short | wc -l) lines" >> $D
touch $B/p/$TAG.done

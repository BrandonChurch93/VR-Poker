#!/bin/bash
# B6707 (4): the tests of (3)(b), one file at a time, one process; gates 1,640 to start, 1,600 to stop; each stopped at 240 s. usage: runb.sh <tag> <file>...
S=/dev/shm/men_builder-b6106; O=$S/b6707; mkdir -p $O $S/tmp
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
tag=$1; shift
R=$O/done.$tag.txt; F=$O/done.$tag; rm -f $F; : > $R
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
echo $(free) > $O/low.$tag
( while [ ! -f $F ]; do x=$(free); [ "$x" -lt "$(cat $O/low.$tag)" ] && echo $x > $O/low.$tag; if [ "$x" -lt 1600 ]; then echo "UNDER 1,600 $x MB $(t): stopped" >> $R; pkill -f "vitest run --project unit"; touch $O/stop.$tag; fi; sleep 1; done ) &
for f in "$@"; do
  [ -f $O/stop.$tag ] && { echo "NOT RUN $f (stopped)" >> $R; continue; }
  x=$(free); if [ "$x" -lt 1640 ]; then echo "NOT RUN $f: $x MB, under 1,640" >> $R; continue; fi
  n=$(basename $f .test.ts); b=$(t); s=$(date +%s)
  NO_COLOR=1 TMPDIR=$S/tmp timeout 240 npx vitest run --project unit $f > $O/$tag.$n.raw.txt 2>&1; e=$?
  echo "$f: free before $x MB; $b to $(t), $(( $(date +%s) - s )) s; EXIT $e; $(grep -a '^ *Tests ' $O/$tag.$n.raw.txt | sed 's/^ *//'); disk $(free) MB" >> $R
done
echo "END $(t); git status $(git status --short | wc -l) lines; lowest sampled $(cat $O/low.$tag) MB" >> $R
touch $F

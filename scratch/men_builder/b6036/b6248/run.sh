#!/bin/bash
# B6248: one file of the men's rows on one ref, by Node alone. usage: run.sh <ref-branch> <tag> <file> [-t name]
B=out/work/men/b6036; D=$B/b6248; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp $S/b6248
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
br=$1; tag=$2; f=$3; shift 3
R=$D/done.txt; flag=$D/done.$tag.$(basename $f .test.ts); rm -f $flag
f0=$(free); if [ "$f0" -lt 1800 ]; then echo "UNDER THE FLOOR $f0 MB: not begun" >> $R; touch $flag; exit 1; fi
if [ -n "$(git status --short)" ]; then echo "TREE NOT CLEAN: not begun" >> $R; touch $flag; exit 1; fi
[ "$(git rev-parse --abbrev-ref HEAD)" = "$br" ] || git switch -q $br
echo $f0 > $D/low.$tag
( while [ ! -f $flag ]; do x=$(free); [ "$x" -lt "$(cat $D/low.$tag)" ] && echo $x > $D/low.$tag; if [ "$x" -lt 1800 ]; then echo "UNDER THE FLOOR $x MB $(t): stopped" >> $R; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
b=$(t); s=$(date +%s)
raw=$S/b6248/$tag.$(basename $f .test.ts).raw.txt
NO_COLOR=1 TMPDIR=$S/tmp timeout 1500 npx vitest run --project unit $f "$@" > $raw 2>&1; e=$?
echo "$tag $(basename $f .test.ts) on $(git rev-parse --short=8 HEAD): $b to $(t), $(( $(date +%s) - s )) s; EXIT $e; $(grep -a '^ *Tests ' $raw | sed 's/^ *//'); git status $(git status --short | wc -l) lines; disk $(free) MB, lowest sampled $(cat $D/low.$tag)" >> $R
touch $flag

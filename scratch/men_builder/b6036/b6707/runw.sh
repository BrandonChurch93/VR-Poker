#!/bin/bash
# B6707: the trial of way one, one read, stopped at 600 s; gates 1,640 to start and 1,600 to stop (the lead's B6707 (4)). usage: runt2.sh <tag> <src under b6614> <tests/zz name> <branch>. One process; raw, log, flags under /dev/shm.
B=out/work/men/b6036; D=$B/b6707; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp $S/b6707
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
tag=$1; src=$2; zz=$3; br=$4
R=$S/b6707/done.$tag.txt; F=$S/b6707/done.$tag; rm -f $F; : > $R
f=$(free); if [ "$f" -lt 1640 ]; then echo "UNDER 1,640: $f MB: not begun" >> $R; touch $F; exit 1; fi
if [ -n "$(git status --short)" ]; then echo "TREE NOT CLEAN: not begun" >> $R; touch $F; exit 1; fi
[ "$(git rev-parse --abbrev-ref HEAD)" = "$br" ] || git switch -q $br
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
cp $D/$src tests/$zz
x=$(TMPDIR=$S/tmp npx tsc --noEmit 2>&1 | head -20); if [ -n "$x" ]; then rm -f tests/$zz; echo "TSC PRINTS, not begun: $x" >> $R; echo "git status $(git status --short | wc -l) lines" >> $R; touch $F; exit 1; fi
echo "tsc prints nothing with the copy $(t)" >> $R
echo $(free) > $S/b6707/low.$tag
( while [ ! -f $F ]; do x=$(free); [ "$x" -lt "$(cat $S/b6707/low.$tag)" ] && echo $x > $S/b6707/low.$tag; if [ "$x" -lt 1600 ]; then echo "UNDER 1,600 $x MB $(t): stopped" >> $R; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
b=$(t); s=$(date +%s)
NO_COLOR=1 TMPDIR=$S/tmp timeout 600 npx vitest run --project unit tests/$zz > $S/b6707/$tag.raw.txt 2>&1; e=$?
rm -f tests/$zz
echo "END $tag on $(git rev-parse --short=8 HEAD): $b to $(t), $(( $(date +%s) - s )) s; EXIT $e; $(grep -a '^ *Tests ' $S/b6707/$tag.raw.txt | sed 's/^ *//'); git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l); disk $(free) MB, lowest sampled $(cat $S/b6707/low.$tag)" >> $R
touch $F

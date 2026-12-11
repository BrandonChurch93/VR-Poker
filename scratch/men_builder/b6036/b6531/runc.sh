#!/bin/bash
# B6531 (3): one control of R1 once. usage: runc.sh <tag> <branch> <0|1> <tests/zz name> [filter]. One process; raw, flags under /dev/shm.
B=out/work/men/b6036; D=$B/b6531; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp $S/b6531
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
tag=$1; br=$2; mut=$3; zz=$4; flt=$5
R=$S/b6531/done.$tag.txt; F=$S/b6531/done.$tag; rm -f $F; : > $R
f=$(free); if [ "$f" -lt 1810 ]; then echo "UNDER 1,810: $f MB: not begun" >> $R; touch $F; exit 1; fi
if [ -n "$(git status --short)" ]; then echo "TREE NOT CLEAN: not begun" >> $R; touch $F; exit 1; fi
[ "$(git rev-parse --abbrev-ref HEAD)" = "$br" ] || git switch -q $br
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
python3 -P $D/copyc.py tests/$zz $mut >> $R 2>&1 || { rm -f tests/$zz; echo "COPY FAILED: not begun" >> $R; touch $F; exit 1; }
x=$(npx tsc --noEmit 2>&1 | head -20); if [ -n "$x" ]; then rm -f tests/$zz; echo "TSC PRINTS, not begun: $x" >> $R; echo "git status $(git status --short | wc -l) lines" >> $R; touch $F; exit 1; fi
echo "tsc prints nothing with the copy $(t)" >> $R
echo $(free) > $S/b6531/low.$tag
( while [ ! -f $F ]; do x=$(free); [ "$x" -lt "$(cat $S/b6531/low.$tag)" ] && echo $x > $S/b6531/low.$tag; if [ "$x" -lt 1810 ]; then echo "UNDER 1,810 $x MB $(t): stopped" >> $R; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
b=$(t); s=$(date +%s)
if [ -n "$flt" ]; then NO_COLOR=1 TMPDIR=$S/tmp timeout 1500 npx vitest run --project unit tests/$zz -t "$flt" > $S/b6531/$tag.raw.txt 2>&1; e=$?; else NO_COLOR=1 TMPDIR=$S/tmp timeout 1500 npx vitest run --project unit tests/$zz > $S/b6531/$tag.raw.txt 2>&1; e=$?; fi
rm -f tests/$zz
echo "END $tag on $(git rev-parse --short=8 HEAD): $b to $(t), $(( $(date +%s) - s )) s; EXIT $e; $(grep -a '^ *Tests ' $S/b6531/$tag.raw.txt | sed 's/^ *//'); git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l); disk $(free) MB, lowest sampled $(cat $S/b6531/low.$tag)" >> $R
touch $F

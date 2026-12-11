#!/bin/bash
# B6307 (5): one tree's row of the strip. usage: strip.sh <tag> '<P json>'. One process; everything to /dev/shm; the two scratch files removed after.
B=out/work/men/b6036; D=$B/b6295; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
tag=$1; R=$D/done.strip.$tag.txt; flag=$D/done.strip.$tag; rm -f $flag; : > $R
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
f=$(free); if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB: not begun" >> $R; touch $flag; exit 1; fi
if [ -n "$(git status --short)" ]; then echo "TREE NOT CLEAN: not begun" >> $R; touch $flag; exit 1; fi
echo $f > $D/low.strip.$tag
( while [ ! -f $flag ]; do x=$(free); [ "$x" -lt "$(cat $D/low.strip.$tag)" ] && echo $x > $D/low.strip.$tag; if [ "$x" -lt 1800 ]; then echo "UNDER THE FLOOR $x MB $(t): stopped" >> $R; pkill -f "b6295/run3.mjs"; fi; sleep 1; done ) &
P="$2" python3 - <<'PY'
import os
p = open("out/work/men/b6036/b6295/page3.ts.txt").read()
assert p.count("/*P*/") == 1
open("src/scenes/vince/built/zz_b6307.page.ts", "w").write(p.replace("/*P*/", os.environ["P"]))
open("src/scenes/vince/built/zz_b6307.html", "w").write(open("out/work/men/b6036/b6295/page3.html.txt").read())
PY
s=$(date +%s)
TMPDIR=$S/tmp timeout 600 node $D/run3.mjs $tag > $S/b6307.$tag.page.raw.txt 2>&1; e=$?
rm -f src/scenes/vince/built/zz_b6307.page.ts src/scenes/vince/built/zz_b6307.html
echo "END $(t): EXIT $e; $(( $(date +%s) - s )) s; git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* src/scenes/vince/built/zz_* 2>/dev/null | wc -l); disk $(free) MB; lowest sampled $(cat $D/low.strip.$tag) MB" >> $R
touch $flag

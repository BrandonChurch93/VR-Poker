#!/bin/bash
# B6223: (1) the Node read of the strip's numbers by a scratch copy; (2) the page. One process at a time; raws to /dev/shm;
# every scratch file removed after. usage: run.sh node|page|both
B=out/work/men/b6036; D=$B/b6223; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
R=$D/done.txt; rm -f $D/done
echo "BEGIN $1 $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $R
f=$(free); if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB: not begun" >> $R; touch $D/done; exit 1; fi
[ -f $D/low ] || echo $f > $D/low
( while [ ! -f $D/done ]; do f=$(free); [ "$f" -lt "$(cat $D/low)" ] && echo $f > $D/low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $R; pkill -f "vitest run --project unit"; pkill -f "b6223/run.mjs"; fi; sleep 1; done ) &
if [ "$1" = node ] || [ "$1" = both ]; then
  python3 $D/copy.py tests/zz_b6223_n.test.ts >> $R
  s=$(date +%s)
  NO_COLOR=1 TMPDIR=$S/tmp timeout 300 npx vitest run --project unit tests/zz_b6223_n.test.ts -t 'B6223 strip numbers' > $S/b6223.node.raw.txt 2>&1; e=$?
  rm -f tests/zz_b6223_n.test.ts
  echo "NODE END $(t): EXIT $e; $(grep -a '^ *Tests ' $S/b6223.node.raw.txt | sed 's/^ *//'); $(( $(date +%s) - s )) s; disk $(free) MB" >> $R
fi
if [ "$1" = page ] || [ "$1" = both ]; then
  python3 - <<'PY'
seq = open("out/work/men/b6036/b6223/seq.ts.txt").read()
p = open("out/work/men/b6036/b6223/page.ts.txt").read()
assert p.count("/*SEQ*/") == 1
open("src/scenes/vince/built/zz_b6223.page.ts", "w").write(p.replace("/*SEQ*/", seq))
open("src/scenes/vince/built/zz_b6223.html", "w").write(open("out/work/men/b6036/b6223/page.html.txt").read())
PY
  s=$(date +%s)
  TMPDIR=$S/tmp timeout 600 node $D/run.mjs > $S/b6223.page.raw.txt 2>&1; e=$?
  rm -f src/scenes/vince/built/zz_b6223.page.ts src/scenes/vince/built/zz_b6223.html
  echo "PAGE END $(t): EXIT $e; $(( $(date +%s) - s )) s; disk $(free) MB" >> $R
fi
echo "END $(t): git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* src/scenes/vince/built/zz_* 2>/dev/null | wc -l); disk $(free) MB; lowest sampled $(cat $D/low) MB" >> $R
touch $D/done

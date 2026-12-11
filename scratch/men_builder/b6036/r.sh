#!/bin/bash
# B6205 (3), WORDS.B6189.md (a), (c), (e): on the new tip, each copy read RED before its file's first green read. One process at a time; raws to /dev/shm.
B=out/work/men/b6036; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
D=$B/r.done.txt; rm -f $B/r.done $B/r.stopped; : > $D
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $D
echo $(free) > $B/r.low
( while [ ! -f $B/r.done ] && [ ! -f $B/r.stopped ]; do f=$(free); [ "$f" -lt "$(cat $B/r.low)" ] && echo $f > $B/r.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; touch $B/r.stopped; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
run() { # name, test file, cap
  [ -f $B/r.stopped ] && return
  s=$(date +%s); b=$(t)
  NO_COLOR=1 TMPDIR=$S/tmp timeout $3 npx vitest run --project unit $2 > $S/$1.raw.txt 2>&1; e=$?
  echo "$1 | began $b | EXIT $e | $(grep -a '^ *Tests ' $S/$1.raw.txt | sed 's/^ *//') | $(( $(date +%s) - s )) s | disk $(free) MB | ended $(t)" >> $D
}
python3 $B/w.copy.py >> $D && run n.w.red tests/zz_b6170_w.test.ts 300; rm -f tests/zz_b6170_w.test.ts
run n.men.walkshare tests/men.walkshare.test.ts 300
python3 $B/e.copy.py >> $D && run n.e.red tests/zz_b6189_e.test.ts 700; rm -f tests/zz_b6189_e.test.ts
run n.men.walkempty tests/men.walkempty.test.ts 700
echo "END $(t); disk $(free) MB; lowest sampled $(cat $B/r.low) MB; git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l)" >> $D
touch $B/r.done

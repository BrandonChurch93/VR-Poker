#!/bin/bash
# B6214 (5), step A: the copy read once, Vince rough yaw 0 alone; one process; raws to /dev/shm; the copy removed after.
B=out/work/men/b6036; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
D=$B/mf.done.txt; rm -f $B/mf.done; : > $D
echo "BEGIN $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines; disk $(free) MB" >> $D
f=$(free); if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB: not begun" >> $D; touch $B/mf.done; exit 1; fi
echo $f > $B/mf.low
( while [ ! -f $B/mf.done ]; do f=$(free); [ "$f" -lt "$(cat $B/mf.low)" ] && echo $f > $B/mf.low; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
python3 $B/mf.copy.py tests/zz_b6214_a.test.ts >> $D
s=$(date +%s)
NO_COLOR=1 TMPDIR=$S/tmp timeout 300 npx vitest run --project unit tests/zz_b6214_a.test.ts -t 'Vince, rough, yaw 0' > $S/mf.raw.txt 2>&1; e=$?
rm -f tests/zz_b6214_a.test.ts
echo "END $(t): EXIT $e; $(grep -a '^ *Tests ' $S/mf.raw.txt | sed 's/^ *//'); $(( $(date +%s) - s )) s; git status $(git status --short | wc -l) lines; zz files $(ls tests/zz_* 2>/dev/null | wc -l); disk $(free) MB; lowest sampled $(cat $B/mf.low) MB" >> $D
touch $B/mf.done

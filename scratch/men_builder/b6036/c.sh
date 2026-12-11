#!/bin/bash
# B6205 (4), WORDS.B6189.md (f): the clean pair. men.headcost three times on e9fbd4a3 and three times on the new tip, turn about,
# one process at a time, NOTHING BESIDE THE RUN (no sampler; the disk printed before and after each read). usage: c.sh <new tip>
B=out/work/men/b6036; S=/dev/shm/men_builder-b6106; mkdir -p $S/tmp; NEW=$1; OLD=e9fbd4a38a8af479abaac539e1c9a13643cf6519
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
D=$B/c.done.txt; rm -f $B/c.done; : > $D
echo "BEGIN $(t); disk $(free) MB; git status $(git status --short | wc -l) lines" >> $D
for i in 1 2 3; do for tip in $OLD $NEW; do
  f=$(free); if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; touch $B/c.done; exit 1; fi
  git checkout -q $tip || { echo "checkout of $tip failed" >> $D; touch $B/c.done; exit 1; }
  h=$(git rev-parse HEAD); n=c.$i.${h:0:8}; s=$(date +%s); b=$(t)
  NO_COLOR=1 TMPDIR=$S/tmp timeout 300 npx vitest run --project unit tests/men.headcost.test.ts > $S/$n.raw.txt 2>&1; e=$?
  echo "$n | on $h | began $b | EXIT $e | $(grep -a '^ *Tests ' $S/$n.raw.txt | sed 's/^ *//') | $(( $(date +%s) - s )) s | disk before $f MB, after $(free) MB | ended $(t)" >> $D
done; done
git checkout -q scratch/men_builder-b6170-share
echo "END $(t); disk $(free) MB; on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD); git status $(git status --short | wc -l) lines" >> $D
touch $B/c.done

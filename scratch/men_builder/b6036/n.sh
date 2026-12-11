#!/bin/bash
# B6092 (4): on the mend's commit: the 551 whole (a print), then my files of 40 s and under, one at a time; disk sampled each second.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; R=$B/m; D=$R/done.txt; LIST=${1:-short}
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
rm -f $R/$LIST.done $R/$LIST.stopped
echo "BEGIN $LIST $(t) on $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $R/$LIST.stopped; exit 4; }
fr=$(free); [ -f $R/low ] || echo $fr > $R/low
( while [ ! -f $R/$LIST.done ] && [ ! -f $R/$LIST.stopped ]; do f=$(free); [ "$f" -lt "$(cat $R/low)" ] && { echo $f > $R/low; echo "LOWEST $f MB $(t)" >> $R/low.txt; }; if [ "$f" -lt 1800 ]; then echo "UNDER THE FLOOR $f MB $(t): stopped" >> $D; touch $R/$LIST.stopped; pkill -f "vitest run --project unit"; fi; sleep 1; done ) &
if [ "$LIST" = short ] && [ ! -f $R/all551.raw.txt ]; then
  python3 $B/a.copy.py >> $D 2>&1 && (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') the scratch copy that prints every counted step; Vince's two cut rows alone"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6092_all.test.ts -t "Vince, cutting sip.[12]: the read is made"; echo "EXIT $? END $(t)") > $R/all551.raw.txt 2>&1
  rm -f tests/zz_b6092_all.test.ts
  echo "all551 END $(t): $(rg '^ +Tests ' $R/all551.raw.txt | tr -s ' '); lines $(rg -c '^B6092ALL' $R/all551.raw.txt); git status $(git status --short | wc -l) lines" >> $D
fi
for f in $(cat $R/order.$LIST.txt); do
  [ -f $R/$LIST.stopped ] && break
  [ -f $R/$f.raw.txt ] && continue
  fr=$(free); echo "DISK before $f: $fr MB $(t)" >> $D
  [ "$fr" -lt 1800 ] && { echo "STOP under the floor before $f $(t)" >> $D; touch $R/$LIST.stopped; break; }
  (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') $f $(sha256sum tests/$f.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts; echo "EXIT $? END $(t)") > $R/$f.part 2>&1
  mv $R/$f.part $R/$f.raw.txt
  echo "$f END $(t): $(rg '^ +Tests ' $R/$f.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $R/$f.raw.txt)" >> $D
done
echo "END $LIST $(t), disk $(free) MB, lowest sampled $(cat $R/low) MB, git status $(git status --short | wc -l) lines, HEAD $(git rev-parse HEAD)" >> $D
touch $R/$LIST.done
wait

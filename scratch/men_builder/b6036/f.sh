#!/bin/bash
# B6036 (7): scratch prints, no build. The callers of faceAt in Vince's drawings with the pace, on d132284d (before),
# bb21df51 (the mover) and the tip. Detached checkouts, the branch put back at the end. Run only after the whole read.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6036; R=$B/f; D=$B/f.done.txt; HOME_BR=scratch/men_builder-b5978-rows; mkdir -p $R
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
back() { rm -f tests/zz_b6036_f.test.ts; git checkout -q $HOME_BR; echo "BACK $(t) on $(git rev-parse HEAD) branch $(git branch --show-current), git status $(git status --short | wc -l) lines, disk $(free) MB" >> $D; }
echo "BEGIN $(t) on $(git rev-parse HEAD), git status $(git status --short | wc -l) lines" >> $D
[ -f $B/d/done ] || [ -f $B/d/stopped ] || { echo "STOP the whole read is not ended" >> $D; touch $B/f.stopped; exit 6; }
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/f.stopped; exit 4; }
TIP=$(git rev-parse HEAD)
for c in d132284d bb21df51 $TIP; do
  git checkout -q --detach $c || { echo "STOP checkout $c failed $(t)" >> $D; back; touch $B/f.stopped; exit 5; }
  c8=$(git rev-parse --short=8 HEAD)
  echo "ON $c8 $(t), git status $(git status --short | wc -l) lines, man.ts $(sha256sum src/scenes/vince/built/man.ts | cut -c1-12), test $(sha256sum tests/men.facereads.test.ts | cut -c1-12)" >> $D
  fr=$(free); echo "DISK before $c8: $fr MB $(t)" >> $D
  [ "$fr" -lt 1800 ] && { echo "STOP under the floor before $c8 $(t)" >> $D; back; touch $B/f.stopped; exit 3; }
  python3 $B/f.copy.py >> $D 2>&1 || { echo "STOP the copy did not lay on $c8" >> $D; back; touch $B/f.stopped; exit 7; }
  (echo "TREE $c8 with what git status shows: $(git status --short | tr '\n' ';') a scratch copy of tests/men.facereads.test.ts that tallies the callers; Vince's two rows alone"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/zz_b6036_f.test.ts -t "Vince, sip.[12] cut by .* the read is made"; echo "EXIT $? END $(t)") > $R/$c8.f.raw.txt 2>&1
  rm -f tests/zz_b6036_f.test.ts
  echo "$c8 END $(t): $(rg '^ +Tests ' $R/$c8.f.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $R/$c8.f.raw.txt); git status $(git status --short | wc -l) lines" >> $D
done
back
touch $B/f.done

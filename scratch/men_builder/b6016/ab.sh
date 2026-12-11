#!/bin/bash
# B6016 (4)(a),(b): reads alone, one file at a time, disk before each, stop under 1,800 MB. Detached checkouts, branch put back at the end.
cd /home/user/workspace/VR-Poker
B=out/work/men/b6016; R=$B/r; D=$B/ab.done.txt; HOME_BR=scratch/men_builder-b5978-rows
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
back() { git checkout -q $HOME_BR; echo "BACK $(t) on $(git rev-parse HEAD) branch $(git branch --show-current), git status $(git status --short | wc -l) lines, disk $(free) MB" >> $D; }
echo "BEGIN $(t) on $(git rev-parse HEAD), git status $(git status --short | wc -l) lines" >> $D
[ "$(git status --short | wc -l)" != 0 ] && { echo "STOP tree not clean" >> $D; touch $B/ab.stopped; exit 4; }
while read -r c files; do
  git checkout -q --detach $c || { echo "STOP checkout $c failed $(t)" >> $D; back; touch $B/ab.stopped; exit 5; }
  echo "ON $c = $(git rev-parse HEAD) $(t), git status $(git status --short | wc -l) lines" >> $D
  for f in $files; do
    [ -f $R/$c.$f.raw.txt ] && continue
    [ -f tests/$f.test.ts ] || { echo "$c $f: NO SUCH FILE on this commit" >> $D; continue; }
    fr=$(free); echo "DISK before $c $f: $fr MB $(t)" >> $D
    [ "$fr" -lt 1800 ] && { echo "STOP under the floor before $c $f $(t)" >> $D; back; touch $B/ab.stopped; exit 3; }
    (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') $f $(sha256sum tests/$f.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts; echo "EXIT $? END $(t)") > $R/$c.$f.part 2>&1
    mv $R/$c.$f.part $R/$c.$f.raw.txt
    echo "$c $f END $(t): $(rg '^ +Tests ' $R/$c.$f.raw.txt | tr -s ' '); $(rg -o '^EXIT [0-9]+' $R/$c.$f.raw.txt)" >> $D
  done
  echo "AFTER $c: git status $(git status --short | wc -l) lines" >> $D
done < $B/ab.plan.txt
back
touch $B/ab.done

#!/bin/bash
# B5997 (3)(b): the six marks. A file at a time: the mark struck in the working tree, tsc, each row read alone three
# times, each reading printed; three green: the file committed alone. One red: the file put back, the mark kept, said.
cd /home/user/workspace/VR-Poker
B=out/work/men/b5997; R=$B/read; D=$B/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
floor() { fr=$(free); echo "DISK before $1: $fr MB $(t)" >> $D; [ "$fr" -lt 1800 ] && { echo "STOP under the floor before $1 $(t)" >> $D; git checkout -q -- tests; touch $B/strikes.stopped; exit 3; }; }
one() { # file ruling row-tag pattern...
  f=$1; ruling=$2; shift 2
  [ -n "$(git status --short)" ] && { echo "$f NOT STARTED: the tree is not clean $(t)" >> $D; return; }
  python3 $B/strike.py $f >> $D 2>&1 || { echo "$f: THE STRIKE DID NOT LAY $(t)" >> $D; git checkout -q -- tests; return; }
  floor "tsc ($f struck)"; npx tsc --noEmit > $R/tsc.$f.raw.txt 2>&1; rc=$?; echo "$f tsc EXIT $rc $(t), $(wc -c < $R/tsc.$f.raw.txt) bytes" >> $D
  [ $rc -ne 0 ] && { echo "$f: tsc not 0, the file put back, the mark kept $(t)" >> $D; git checkout -q -- tests; return; }
  green=1; body=""
  while [ $# -gt 0 ]; do tag=$1; pat=$2; shift 2
    for n in 1 2 3; do o=$R/men.$f.$tag.reading$n.raw.txt; floor "men.$f $tag reading $n"
      (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') the row alone: -t \"$pat\""; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.$f.test.ts -t "$pat"; echo "EXIT $? END $(t)") > $o 2>&1
      tests=$(rg '^ +Tests ' $o | tr -s ' '); ex=$(rg -o '^EXIT [0-9]+' $o)
      echo "$f $tag reading $n END $(t): $tests; $ex" >> $D
      body="$body
$tag, reading $n ($(sed -n 2p $o) to $(rg -o 'END .*' $o)):$tests"
      case "$tests" in " Tests 1 passed | "*" skipped ("*) [ "$ex" = "EXIT 0" ] || green=0;; *) green=0;; esac
    done
    body="$body
$tag, what the row printed on reading 3: $(rg '^MEASURED' $R/men.$f.$tag.reading3.raw.txt | tail -1 | cut -c1-420)"
  done
  if [ $green -eq 1 ] && [ -z "$(git status --short references/approved)" ] && [ "$(git status --short | tr '\n' ';')" = " M tests/men.$f.test.ts;" ]; then
    git add tests/men.$f.test.ts
    printf '%s\n\n%s\n%s\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$(cat $B/title.$f.txt)" "$(cat $B/said.$f.txt)" "$body" > $B/msg.$f.txt
    git commit -q -F $B/msg.$f.txt && echo "$f COMMITTED $(git rev-parse HEAD) $(t), trailer lines $(git log -1 --format=%B | grep -c Co-authored-by), files $(git show --stat --format= HEAD | tail -1)" >> $D
  else
    echo "$f: NOT THREE GREEN (or the tree is not the one file): the file put back, THE MARK KEPT $(t)" >> $D; git checkout -q -- tests
  fi
}
one cutclock B2906 "Vince" "Vince, every step of his sips cut by every clip of his"
one sipcuts B2906 "Vince" "Vince: the cutter's clip is first drawn at most"
one emptyhold "B3218 (4) (b)" "Vince rough yaw 0" "Vince, rough, yaw 0: on the sip's own steps after a cut" "Vince film yaw 0" "Vince, film, yaw 0: on the sip's own steps after a cut"
one moneyfar "B3155 (3)" "Vince rough yaw -20" "Vince, rough, yaw -20: 0 money cuts" "Vince film yaw -20" "Vince, film, yaw -20: 0 money cuts"
echo "STRIKES ENDED $(t), disk $(free) MB, git status $(git status --short | wc -l) lines, HEAD $(git rev-parse HEAD)" >> $D
touch $B/strikes.done

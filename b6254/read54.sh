#!/bin/bash
# read54.sh: reads the five logs of B6254 (4): for each tick, the steps over 60 mm, when Donnie's action began, the world's step on the tick, the drawn step and the words on the tick before.
cd /home/user/see/b6254 || exit 1
row() { # seed tick ids...
  s=$1; t=$2; shift 2; f=s${s}lay.on94f55891.log; p=$((t-1))
  for id in "$@"; do
    o=$(rg "^ZZO seed $s tick $t: $id " $f | sed -E 's/^ZZO seed [0-9]+ tick [0-9]+: [a-z.0-9]+ ([0-9.]+) mm, (.*), fanUp.*/\1 mm; \2/')
    w=$(rg "^ZZW tick $t $id:" $f | sed -E 's/.*step ([0-9.]+) mm; world \([^)]*\) step ([0-9.]+) mm;.*Donnie "([^"]*)" since ([0-9]+).*/drawn \1 world \2; Donnie "\3" since \4/')
    b=$(rg "^ZZW tick $p $id:" $f | sed -E 's/.*drawn \([^)]*\) step ([0-9.]+) mm; world \([^)]*\) step ([0-9.]+) mm; (where [a-z]+), path [a-z]+, (spot [a-z]+), (seat [A-Za-z]+).*nearest hold (.*)/before: drawn \1 world \2, \3, \4, \5, hold \6/')
    echo "seed $s tick $t $id: $o | $w | $b"
  done
  echo "  $(rg "START|EXIT" $f | cut -c1-40 | tr '\n' ' ') $(tail -1 $f)"
}
[ -e s19lay.on94f55891.log ] && row 19 18896 card.1 card.32 card.33
[ -e s18lay.on94f55891.log ] && row 18 24076 card.3 card.17 card.24 card.32
[ -e s16lay.on94f55891.log ] && row 16 59440 card.30 card.31
[ -e s6lay.on94f55891.log ] && row 6 85744 card.0 card.20 card.32
[ -e s24lay.on94f55891.log ] && { row 24 111568 card.5 card.13; row 24 114108 card.40 card.42; }

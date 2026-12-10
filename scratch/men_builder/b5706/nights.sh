#!/bin/bash
# B5706: the four nights with the list read first on the base b581e6db against 688796ad, whole and with every `span` taken out;
# if the SAME with no span, fa33c063 after it; if it DIFFERS, the first tick that differs a seed. One tree at a time.
cd /home/user/workspace/VR-Poker || exit 1
H=out/work/men/holds
D=$H/b5706.nights.done.txt
run() {
  c=$1
  git checkout -q --detach $c || { echo "NO CHECKOUT $c" >> $D; exit 1; }
  cp out/work/men/b5706.nights.ticks.probe.test.ts tests/zz_b5706nights.test.ts
  L=$H/b5706.nights.list.${c:0:8}.raw.txt
  (echo "HEAD $(git rev-parse HEAD)"; echo "BEFORE: $(free -m | sed -n 2p | awk '{print $7}') MB memory available, $(df -m / | tail -1 | awk '{print $4}') MB root free"; echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"; B5706_C=${c:0:8} NO_COLOR=1 npx vitest run --project unit tests/zz_b5706nights.test.ts; echo "END $? $(TZ=America/Boise date '+%-I:%M:%S %p')"; echo "AFTER: $(free -m | sed -n 2p | awk '{print $7}') MB memory available, $(df -m / | tail -1 | awk '{print $4}') MB root free") > $L 2>&1
  rm -f tests/zz_b5706nights.test.ts
  echo "RAN ${c:0:8} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D
}
against() { # $1 against 688796ad, by the ticks' files
  all=same
  for s in 1 2 3 1987; do
    if cmp -s $H/ticks/$1.$s.txt $H/ticks/688796ad.$s.txt; then echo "$1 seed $s, no span: SAME as 688796ad ($(wc -l < $H/ticks/$1.$s.txt) ticks)" >> $D
    else all=differs; echo "$1 seed $s, no span: DIFFERS from 688796ad; the first lines that differ: $(diff $H/ticks/$1.$s.txt $H/ticks/688796ad.$s.txt | sed -n 1,3p | tr '\n' ' ')" >> $D; fi
  done
  [ $all = same ]
}
run b581e6db7d37679ff6d6a1959c96f95dabb93501
run 688796ad79b8c74138c05afa92ebc8723840c632
if against b581e6db; then
  run fa33c06362c69c8830c431e9c85f90414e0e62c7
  against fa33c063
fi
git checkout -q scratch/men_builder-b5552-merge
echo "ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p') on $(git rev-parse HEAD) $(git symbolic-ref --short HEAD)" >> $D

#!/bin/bash
# B5725 (1): the four nights with the list read first on 47016648, by its own name, against 688796ad: whole, and tick by tick with the span out.
cd /home/user/workspace/VR-Poker || exit 1
H=out/work/men/holds
D=$H/b5725.nights.done.txt
while ! test -f $H/b5706.notmet.done.txt; do sleep 3; done
c=47016648d340fbd4333409e8fef1294207bc02a2
git checkout -q --detach $c || { echo "NO CHECKOUT $c" >> $D; exit 1; }
cp out/work/men/b5706.nights.ticks.probe.test.ts tests/zz_b5706nights.test.ts
L=$H/b5725.nights.list.${c:0:8}.raw.txt
(echo "HEAD $(git rev-parse HEAD)"; echo "BEFORE: $(free -m | sed -n 2p | awk '{print $7}') MB memory available, $(df -m / | tail -1 | awk '{print $4}') MB root free"; echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"; B5706_C=${c:0:8} NO_COLOR=1 npx vitest run --project unit tests/zz_b5706nights.test.ts; echo "END $? $(TZ=America/Boise date '+%-I:%M:%S %p')"; echo "AFTER: $(free -m | sed -n 2p | awk '{print $7}') MB memory available, $(df -m / | tail -1 | awk '{print $4}') MB root free") > $L 2>&1
rm -f tests/zz_b5706nights.test.ts
echo "RAN ${c:0:8} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D
for s in 1 2 3 1987; do
  if cmp -s $H/ticks/47016648.$s.txt $H/ticks/688796ad.$s.txt; then echo "47016648 seed $s, no span: SAME as 688796ad ($(wc -l < $H/ticks/47016648.$s.txt) ticks)" >> $D
  else echo "47016648 seed $s, no span: DIFFERS from 688796ad; the first lines that differ: $(diff $H/ticks/47016648.$s.txt $H/ticks/688796ad.$s.txt | sed -n 1,3p | tr '\n' ' ')" >> $D; fi
done
git checkout -q scratch/men_builder-b5552-merge
echo "ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p') on $(git rev-parse HEAD) $(git symbolic-ref --short HEAD)" >> $D

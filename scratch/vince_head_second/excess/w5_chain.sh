#!/bin/bash
# w5_chain.sh -- the runs of the trial W5 in their order, ONE at a time, each by w5_draw.sh, each log kept whole in /tmp/vh/u2/w5/. It stops at
# the first run that does not exit 0. Order: asis (b4816 rough, film), then k00, k15, k25, k35: rough lines, rough b4816, film lines, film b4816.
U=/tmp/vh/u2; mkdir -p $U/w5; n=0
run () { n=$((n + 1)); f=$U/w5/draw.$(printf %02d $n).$1.$2.$3.log; bash $U/w5_draw.sh $1 $2 $3 > $f 2>&1; ec=$?; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') $1 $2 $3 exit $ec ($(wc -l < $f) lines)"; [ $ec = 0 ] || { echo "THE CHAIN STOPS"; exit $ec; }; }
run asis rough b4816; run asis film b4816
for r in k00 k15 k25 k35; do run $r rough lines; run $r rough b4816; run $r film lines; run $r film b4816; done
echo "chain ended $(TZ=America/Boise date '+%-I:%M:%S %p') MT"

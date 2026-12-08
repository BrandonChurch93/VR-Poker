#!/bin/bash
# SCRATCH q7.sh "name upL upR upFrom power upTo"...: rough trials on the clone's fit, GL close still + the page's rows (rough alone) with the clone's test file laid
rm -f /tmp/s69/q7.done; N=""
for spec in "$@"; do N="$N ${spec%% *}"; done
bash /tmp/s67/try2.sh rough "$@"
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; bash /tmp/slit/pgmany2.sh $N; rm -rf /tmp/lay
for n in $N; do echo "== $n $(rg -o "Tests .*" /tmp/slit/pg_$n.log | cut -c1-60)"; rg "^\[mouthpage\]" /tmp/slit/pg_$n.log | cut -c1-420; rg -o "the dark over the tooth tops [0-9]+ px in [0-9]+ columns|count of the slits: [0-9]+ columns of [0-9]+|: [0-9.]+ and [0-9.]+ of the middle \(bars 0.84|row's light [0-9.]+" /tmp/slit/pg_$n.log | tr '\n' ';'; echo; done > /tmp/s69/q7.out
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q7.done

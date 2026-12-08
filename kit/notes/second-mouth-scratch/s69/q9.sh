#!/bin/bash
# SCRATCH q9.sh names...: rough trials whose fits stand in /tmp/don/t18/<name>.fit.json: build by the clone's tool, GL close + seat stills, the page's rows (rough alone) with the clone's test file laid
rm -f /tmp/s69/q9.done; H=""
for n in "$@"; do (cd /tmp/don && bash /tmp/don/build5.sh $n /tmp/don/t18/$n.fit.json /tmp/s69/piece.rough_fu.npz); H="$H $n:rough"; done
rm -f /tmp/s67/done; bash /tmp/s67/draw.sh "26.3 70" $H
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; bash /tmp/slit/pgmany2.sh "$@"; rm -rf /tmp/lay
for n in "$@"; do echo "== $n $(rg -o "Tests .*" /tmp/slit/pg_$n.log | tail -1 | cut -c1-60)"; rg "^\[mouthpage\]" /tmp/slit/pg_$n.log | sed -E 's/on the trial head [^:]*//; s/; no bar: the outer columns.*//; s/\(the lead.s aim.*//' | cut -c1-330; rg -o "the dark over the tooth tops [0-9]+ px in [0-9]+ columns|count of the slits: [0-9]+ columns of [0-9]+|: [0-9.]+ and [0-9.]+ of the middle \(bars 0.84|row's light [0-9.]+" /tmp/slit/pg_$n.log | tr '\n' ';'; echo; done > /tmp/s69/q9.out
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q9.done

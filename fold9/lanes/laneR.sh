#!/bin/bash
. /tmp/gen/wr/laneN.lib.sh
while pgrep -f 'tests/table.cardrows.test.ts' >/dev/null; do sleep 2; done
sleep 1
if zcat $W/n.row.table.cardrows.test.ts.two.log.gz 2>/dev/null | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^\s*Test Files' | grep -q failed; then E=1; elif zcat $W/n.row.table.cardrows.test.ts.two.log.gz 2>/dev/null | sed 's/\x1b\[[0-9;]*m//g' | grep -qE '^\s*Test Files.*passed'; then E=0; else E=99; fi
echo "table.cardrows.test.ts $E 0 two(lane-stopped,read-from-log)" >> $W/n.rows.txt
echo "NARROW row table.cardrows.test.ts exit-from-log $E (its lane was stopped under it, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
# the base, bfa3d3fa's own line, in the hard-linked scratch h19y
echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before BASE row table.fansteps.test.ts (h19y, bfa3d3fa's handsteps.ts)" >> $W/times
cd /tmp/gen/h19y || exit 1
S=$(date +%s); npx vitest run tests/table.fansteps.test.ts 2>&1 | gzip -9 > $W/b.row.table.fansteps.test.ts.two.log.gz; E=${PIPESTATUS[0]}
echo "BASE row table.fansteps.test.ts exit $E $(( $(date +%s) - S )) s (two lanes, h19y, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
touch $W/b.fansteps.done
cd /tmp/gen/h19z || exit 1
while IFS= read -r f; do row "$f" two; done < $W/n.q2b.txt
touch $W/n.laneQ2.done

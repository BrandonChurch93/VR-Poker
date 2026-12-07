#!/bin/bash
# the gate as on the last landing: tsc, the tests that load a head or a face, then the three long tests, one after another, on /tmp/w/j2 as it stands
cd /tmp/w/j2; rm -f /tmp/land/gate5.done
( s=$(date -u +%s); npx tsc --noEmit > /tmp/land/gate5.tsc.txt 2>&1; echo "tsc exit $? $(( $(date -u +%s) - s )) s $(date -u +%T)" >> /tmp/land/gate5.done )
( s=$(date -u +%s); npx vitest run $(cat /tmp/land/gatefiles5.txt | tr '\n' ' ') 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/land/gate5.tests.txt; echo "tests exit ${PIPESTATUS[0]} $(( $(date -u +%s) - s )) s $(date -u +%T)" >> /tmp/land/gate5.done )
for t in table.dealjoin shop.economy-stress hands.playthrough; do
  s=$(date -u +%s); npx vitest run tests/$t 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/land/gate5.$t.txt; echo "$t exit ${PIPESTATUS[0]} $(( $(date -u +%s) - s )) s $(date -u +%T)" >> /tmp/land/gate5.done
done
echo "gate5 done $(date -u +%T) free $(df -m / | tail -1 | awk '{print $4}') MB" >> /tmp/land/gate5.done

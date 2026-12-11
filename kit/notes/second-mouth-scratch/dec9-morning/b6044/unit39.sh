#!/bin/bash
# SCRATCH unit.sh <commit> <log> <test files...> (B6035 (5)): rows of the UNIT project (no browser, no draw) in /tmp/wtJ at <commit>, under a wall cap of 300 s; the tree
# put back at 4afd7ee6e. Disk and memory in the log's first and last lines; not opened under 3,200 MB disk or 1,500 MB memory, or while /tmp/lay stands.
C=$1; L=$2; G=$3; shift 3; rm -f $L $L.done; M(){ echo "memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')"; }
[ -e /tmp/lay ] && { echo "STOPPED: /tmp/lay stands" > $L.done; exit 1; }
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3200 ] || { echo "STOPPED under a floor" > $L.done; exit 1; }
cd /tmp/wtJ; echo "before: $(M)" > $L; git checkout -q --detach $C || { echo NOCHECKOUT > $L.done; exit 1; }
[ -n "$G" ] && { cp "$G" public/assets/men/donnie-head.film.glb; echo "laid $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) over the film head" >> $L; }
echo "tree $(git rev-parse HEAD); checked out: $(M)" >> $L
timeout 300 npx vitest run --project unit "$@" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "after: $(M)" >> $L
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L.done

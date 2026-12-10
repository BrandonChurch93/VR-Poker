#!/bin/bash
# /tmp/hand/handdraw.sh <tree8> <tier> <name> <format> <ids> <tris ticks or -> <take>...: bar D8's read of those takes in ONE page, one after the other; nothing else may run.
cd /home/user/wt || exit 9
TREE=$1; TIER=$2; NAME=$3; FORMAT=$4; IDS=$5; TRIS=$6; shift 6; D=${SEE_DIR:-/home/user/see/hand}; L=$D/hand.draw.$TREE.$TIER.$NAME.log
[ "$(git rev-parse --short=8 HEAD)" = "$TREE" ] || { echo "WRONG HEAD" > $L; exit 1; }
[ "$(pgrep -af 'still-file|chrome|vitest' | grep -v pgrep | wc -l)" = 0 ] || { echo "SOMETHING RUNS" > $L; exit 1; }
[ "$(git status --short | wc -l)" = 0 ] || { echo "TREE NOT CLEAN" > $L; exit 1; }
TAKES=$(printf "%s," "$@"); TAKES=${TAKES%,}; [ "$TRIS" = "-" ] && TRIS=""
CMD="node /tmp/hand/still-file.hand.mjs --takes $TAKES --tier $TIER --format $FORMAT --outdir $D --tag $TREE --again 0 --ids $IDS --id ${IDS%%,*} --tris $TRIS"
{ echo "HEAD $(git rev-parse HEAD) changes: $(git status --short | wc -l)"; echo "COMMAND VRPOKER_AGENT=table_builder_twenty $CMD"; echo "TOOL /tmp/hand/still-file.hand.mjs sha256 $(sha256sum /tmp/hand/still-file.hand.mjs | cut -c1-64)"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p') load $(cat /proc/loadavg) free $(free -m | awk '/Mem/{print $7}') MB available"; } > $L
{ time VRPOKER_AGENT=table_builder_twenty $CMD ; } >> $L 2>&1
{ echo "END $(TZ=America/Denver date '+%-I:%M:%S %p') load $(cat /proc/loadavg)"; echo "after: status $(git status --short | wc -l)"; echo "Headset: UNKNOWN"; } >> $L
echo DONE >> $L

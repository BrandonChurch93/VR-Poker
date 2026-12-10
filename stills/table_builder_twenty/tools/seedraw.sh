#!/bin/bash
# /tmp/probe/seedraw.sh <tree8> <tier> <name> <again 0|1> <format> <take>...: seat stills of those takes in ONE page, one after the other; nothing else may run.
cd /home/user/wt || exit 9
TREE=$1; TIER=$2; NAME=$3; AGAIN=$4; FORMAT=$5; shift 5; D=${SEE_DIR:-/home/user/see}; L=$D/see.draw.$TREE.$TIER.$NAME.log
[ "$(git rev-parse --short=8 HEAD)" = "$TREE" ] || { echo "WRONG HEAD" > $L; exit 1; }
[ "$(pgrep -af 'still-file|chrome|vitest' | grep -v pgrep | wc -l)" = 0 ] || { echo "SOMETHING RUNS" > $L; exit 1; }
[ "$(git status --short | wc -l)" = 0 ] || { echo "TREE NOT CLEAN" > $L; exit 1; }
TAKES=$(printf "%s," "$@"); TAKES=${TAKES%,}
{ echo "HEAD $(git rev-parse HEAD) changes: $(git status --short | wc -l)"; echo "COMMAND VRPOKER_AGENT=table_builder_twenty node /tmp/probe/still-file.see.mjs --takes $TAKES --tier $TIER --format $FORMAT --outdir $D --tag $TREE --again $AGAIN --id card.50"; echo "TOOL /tmp/probe/still-file.see.mjs sha256 $(sha256sum /tmp/probe/still-file.see.mjs | cut -c1-64)"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p') load $(cat /proc/loadavg) free $(free -m | awk '/Mem/{print $7}') MB available"; } > $L
{ time VRPOKER_AGENT=table_builder_twenty node /tmp/probe/still-file.see.mjs --takes $TAKES --tier $TIER --format $FORMAT --outdir $D --tag $TREE --again $AGAIN --id card.50 ; } >> $L 2>&1
{ echo "END $(TZ=America/Denver date '+%-I:%M:%S %p') load $(cat /proc/loadavg)"; echo "after: status $(git status --short | wc -l)"; echo "Headset: UNKNOWN"; } >> $L
echo DONE >> $L

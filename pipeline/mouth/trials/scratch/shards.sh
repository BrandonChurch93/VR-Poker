#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# shards.sh <tier> : Sal's pair P at the seat, D2.10 ticks 18 and 70, plain and with the piece painted magenta (parts 1 to 5)
t=$1; W=/home/user/workspace/VR-Poker; B=/tmp/sal/P/probe
[ -f $B/painted.$t.glb ] || python3 $W/pipeline/mouth/paint_parts.py --glb /tmp/sal/P/sal-head.$t.glb --out $B/painted.$t.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.$t.note 2>&1
/tmp/mi/job.sh $t seat /tmp/mouth-proof/salP/plain_$t /tmp/sal/P/sal-head.$t.glb
/tmp/mi/job.sh $t seat /tmp/mouth-proof/salP/painted_$t $B/painted.$t.glb
echo done > /tmp/mi/shards.$t.done

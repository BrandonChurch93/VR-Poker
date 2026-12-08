#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker/pipeline/mouth; o=/tmp/sal/S; mkdir -p $o
for t in "$@"; do python3 fit_mouth.py --man sal --tier $t --in /tmp/sal28/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from 61a830157368599935b62e014c05a1c42c7e6b17 --fit /tmp/mi/salS.json > $o/fit.$t.log 2>&1 || echo "FAILED $t"; echo "$t $(sha256sum $o/sal-head.$t.glb | cut -c1-64) $(stat -c %s $o/sal-head.$t.glb)"; echo d > /tmp/mi/fitS.$t.done; done

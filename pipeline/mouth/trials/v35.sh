#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# v35.sh <name>: v34.sh's fit and stills, then the seat's stills (26.3 degrees) and endshare.py's rows for the name.
n=$1
/tmp/mi/v34.sh $n | rg -v "OPENREAD.*(red|part)"
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/vb29s.sh $t /tmp/vin85/$n/vince-head.$t.glb $n | rg -v "guard ok"; done
ENDKINDS=$n python3 /tmp/mi/endshare.py | rg "copy|$n"

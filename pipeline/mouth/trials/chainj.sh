#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainj.sh: sheet j34's lots on the reconciled pair of 402ebbc50, one job after another (B2364 (3), (7)): rough first (P10, P12, P12 with the hollow's shade), then film; plain stills alone.
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/j34r.sh P10 $t /tmp/mi/sal.P10.json - plain > /tmp/mi/j34.P10.$t.log 2>&1
  /tmp/mi/slot.sh /tmp/mi/j34r.sh P12 $t /tmp/mi/sal.P10.json /tmp/pieceR plain > /tmp/mi/j34.P12.$t.log 2>&1
  /tmp/mi/slot.sh /tmp/mi/j34r.sh P12H $t /tmp/mi/sal.P12H.json /tmp/pieceR plain > /tmp/mi/j34.P12H.$t.log 2>&1
done
echo d > /tmp/mi/chainj.done

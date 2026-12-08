#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/vb29s.sh $t /tmp/vin85/vince-head.$t.glb base85 | rg -v "guard ok"
  /tmp/mi/slot.sh /tmp/mi/vb29s.sh $t /tmp/vin85/VT34/vince-head.$t.glb VT34 | rg -v "guard ok"
done

#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# s33t.sh: trials A (three rows 0.5 mm deeper) and B (three rows left out) of B1932 (3), Sal rough over merge 31: painted, plain, probe
/tmp/mi/spaint.sh rough /tmp/sal33/TA /tmp/mouth-proof/sal33/TA /tmp/mi/t33.A laugh speechWidest smile rest
/tmp/mi/spaint.sh rough /tmp/sal33/TB /tmp/mouth-proof/sal33/TB /tmp/mi/t33.B laugh speechWidest smile rest
echo d > /tmp/mi/t33.done

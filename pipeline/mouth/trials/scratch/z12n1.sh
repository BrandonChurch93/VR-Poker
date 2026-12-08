#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# z12n1.sh: (4) of B1932 alone (Z12, rough 04a37450), then the roof trial on top of it (N1, rough 42ec3eec), Sal rough over merge 31: painted, plain, probe
/tmp/mi/spaint.sh rough /tmp/sal33/Z12 /tmp/mouth-proof/sal33/Z12 /tmp/mi/z12.done rest smile laugh speechWidest
/tmp/mi/spaint.sh rough /tmp/sal33/N1 /tmp/mouth-proof/sal33/N1 /tmp/mi/n1.done smile laugh speechWidest

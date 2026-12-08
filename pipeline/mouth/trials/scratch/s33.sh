#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# s33.sh <fit dir> <stills dir> <flag>: Sal rough over merge 31 (/tmp/wt26 at b09bcdfe): painted, plain, probe, then the stills without the piece
/tmp/mi/spaint.sh rough $1 $2 $3.p rest smile laugh speechWidest
/tmp/mi/snop.sh rough $1 $2 $3.n rest smile laugh speechWidest
echo d > $3

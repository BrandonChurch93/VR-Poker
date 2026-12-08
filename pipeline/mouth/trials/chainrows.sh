#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainrows.sh: the rows on the reconciled pair of 402ebbc50, one job after another: rough first (P12 with the shade, P12, P10), then film.
for t in rough film; do for n in P12H P12 P10; do /tmp/mi/slot.sh /tmp/mi/j34rows.sh $n $t > /tmp/mi/j34rows.$n.$t.log 2>&1; done; done
echo d > /tmp/mi/chainrows.done

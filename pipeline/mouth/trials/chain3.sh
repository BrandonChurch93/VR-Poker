#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain3.sh: the first tongueShade trial on rough, then the row on P12's film laugh (its mask is not drawn yet).
/tmp/mi/slot.sh /tmp/mi/tt.sh P12T1 rough /tmp/mi/sal.P12T1.json > /tmp/mi/tt.P12T1.rough.log 2>&1
/tmp/mi/slot.sh /tmp/mi/tmrow.sh P12 film > /tmp/mi/tmrow.P12.film.log 2>&1
echo d > /tmp/mi/chain3.done

#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chaing231.sh: bar 7 for Sal on the pair of 231c197cb in that commit's tree: the control (the tree's own pair), then the landed recipe's fit (P12T3H).
/tmp/mi/slot.sh /tmp/mi/gate231.sh control - -
/tmp/mi/slot.sh /tmp/mi/gate231.sh P12T3H /tmp/sal231f/P12T3H/sal-head.film.glb /tmp/sal231f/P12T3H/sal-head.rough.glb
echo d > /tmp/mi/chaing231.done

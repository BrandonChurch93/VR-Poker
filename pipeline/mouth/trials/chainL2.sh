#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainL2.sh: Sal's lower row, trial L2 on the pair of 231c197cb (L1's one setting at another value), rough then film, the laugh alone (the setting
# works through jawOpen, which the widest speech shape does not have), each through slot.sh.
export FACES=laugh
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/j231.sh L2 $t pipeline/mouth/trials/sal.L2.json; done
echo d > /tmp/mi/chainL2.done

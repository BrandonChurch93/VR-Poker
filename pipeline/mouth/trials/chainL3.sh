#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainL3.sh: Sal's lower row, trial L3 on the pair of 231c197cb (L1 with the lower teeth's roots cut off (lowerRootsCutToMm)), rough then film, the laugh alone (the setting
# works through jawOpen, which the widest speech shape does not have), each through slot.sh.
export FACES=laugh
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/j231.sh L3 $t pipeline/mouth/trials/sal.L3.json; done
echo d > /tmp/mi/chainL3.done

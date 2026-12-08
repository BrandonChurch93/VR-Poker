#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainL4.sh: Sal's lower row, kind L4 on the pair of 231c197cb (rough as L2, film as L3), rough then film, the widest speech and the laugh from the front and the
# seat (the roots' cut is in the file at every face, so the speech is drawn again), each through slot.sh.
export FACES="speechWidest laugh"
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/j231.sh L4 $t pipeline/mouth/trials/sal.L4.json; done
echo d > /tmp/mi/chainL4.done

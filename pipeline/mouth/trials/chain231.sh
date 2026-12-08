#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain231.sh: B2483 (5) / B2434 (4): Sal on the pair of 231c197cb: the landed recipe (P12T3H) and the lower row's trial L1 (one change: the lower row
# drops 10 mm more a unit of jawOpen), rough then film, each through slot.sh (j231.sh), one at a time.
W=/home/user/workspace/VR-Poker
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/j231.sh P12T3H $t pipeline/mouth/fit/sal.json
  /tmp/mi/slot.sh /tmp/mi/j231.sh L1 $t pipeline/mouth/trials/sal.L1.json
done
echo d > /tmp/mi/chain231.done

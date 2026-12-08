#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainsb3.sh <lot> <tier>: Sal's two near views laid by his face (sface2.sh), laugh and widest speech only, on a lot fitted over the pair of 231c197cb, to set
# beside another lot's (L4 against P12T3H: does the lower row's short group at the middle stand in both). Stills in /tmp/mouth-proof/sal231/bar1/<lot>.
n=$1; t=$2; export VFLAGS="--faceTurn 0 --faceAim -0.0003,1.1795,-0.6449"
/tmp/mi/slot.sh /tmp/mi/sface2.sh $t /tmp/sal231f/$n /tmp/mouth-proof/sal231/bar1/$n faceLeft34Near,faceRight34Near laugh speechWidest > /tmp/mi/sb3.$n.$t.log 2>&1
python3 /tmp/mi/sfsum.py /tmp/mi/sb3.$n.$t.log > /tmp/mi/sb3.$n.$t.sum 2>&1
echo d > /tmp/mi/chainsb3.$n.$t.done

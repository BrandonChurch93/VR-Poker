#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainsb2.sh <lot> [tiers]: Sal's bar 1 (B2139 (4), box cut at the lips B2438 (1)) on a lot fitted over the pair of 231c197cb (/tmp/sal231f/<lot>), one draw a
# tier: the four faces from the seat (26.3 degrees upright), the front (13.3 degrees upright) and both three-quarter views from 0.6 m laid by his own face
# (faceLeft34Near, faceRight34Near: 40 degrees to each side of his face, aimed at his upper teeth's middle in the room, [-0.0003, 1.1795, -0.6449] by the trace
# of the front view; the far three-quarter views have a neighbour's head in their line and left34Near, right34Near cut his mouth at the picture's edge).
# sface2.sh; the body painted is merge 31's; read in short by sfsum.py. Stills in /tmp/mouth-proof/sal231/bar1/<lot>.
n=$1; export VFLAGS="--faceTurn 0 --faceAim -0.0003,1.1795,-0.6449"
for t in ${2:-rough film}; do
  /tmp/mi/slot.sh /tmp/mi/sface2.sh $t /tmp/sal231f/$n /tmp/mouth-proof/sal231/bar1/$n seat,front,faceLeft34Near,faceRight34Near rest smile laugh speechWidest > /tmp/mi/sb2.$n.$t.log 2>&1
  python3 /tmp/mi/sfsum.py /tmp/mi/sb2.$n.$t.log > /tmp/mi/sb2.$n.$t.sum 2>&1
done
echo d > /tmp/mi/chainsb2.$n.done

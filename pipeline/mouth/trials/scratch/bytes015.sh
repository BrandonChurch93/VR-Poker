#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# B3003 (5): Sal's two files built again as tests/pipeline.mouth.bytes.test.ts builds them (fit_mouth.py with no --piece, the piece as committed), with the
# tool of the join's tip 015f875c (pipeline/mouth of that commit laid in /tmp/j015), from the head pair of 5e7c5e7b2.
W=/home/user/workspace/VR-Poker; F=5e7c5e7b2a; cd /tmp/j015; mkdir -p /tmp/j015/o
for t in rough film; do git -C $W show 5e7c5e7b2:public/assets/men/sal-head.$t.glb > o/sal-head.$t.glb
  PYTHONDONTWRITEBYTECODE=1 python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in o/sal-head.$t.glb --out o/fitted.$t.glb --report o/report.$t.json --from 5e7c5e7b2 > o/log.$t.txt 2>&1 || echo FAILED $t
  echo "$t in $(sha256sum o/sal-head.$t.glb | cut -c1-64) out $(sha256sum o/fitted.$t.glb | cut -c1-64) blob $(git -C $W hash-object /tmp/j015/o/fitted.$t.glb | cut -c1-8)"
done
echo d > /tmp/mi/bytes015.done

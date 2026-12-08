#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# toolcheck2.sh: B3056 (1)(b): in /tmp/jt (the join's pipeline/mouth of 73c7af6b8 with fit_mouth_first.py beside its tool and Sal's recipe naming it), Sal built
# again from the pair of 5e7c5e7b2 by the tool his recipe names, as tests/pipeline.mouth.bytes.test.ts builds him; each sha256 beside the landed file's.
W=/home/user/workspace/VR-Poker; cd /tmp/jt; mkdir -p o; tool=$(python3 -c "import json; print(json.load(open('pipeline/mouth/fit/sal.json')).get('tool','fit_mouth.py'))")
for t in rough film; do
  git -C $W show 5e7c5e7b25b862bb1126ef6b310f592fc7134650:public/assets/men/sal-head.$t.glb > o/sal-head.$t.glb
  PYTHONDONTWRITEBYTECODE=1 python3 pipeline/mouth/$tool --man sal --tier $t --in o/sal-head.$t.glb --out o/sal.fitted.$t.glb --report o/sal.report.$t.json --from 5e7c5e7b25b862bb1126ef6b310f592fc7134650 > o/sal.log.$t.txt 2>&1; rc=$?
  echo "sal $t by $tool: exit $rc; in $(sha256sum o/sal-head.$t.glb | cut -c1-64); built $(sha256sum o/sal.fitted.$t.glb | cut -c1-64) $(stat -c %s o/sal.fitted.$t.glb) B; landed on the join $(git -C $W show 73c7af6b8:public/assets/men/sal-head.$t.glb | sha256sum | cut -c1-64)"
done
echo d > /tmp/mi/toolcheck.done

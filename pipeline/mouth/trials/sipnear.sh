#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sipnear.sh <unfitted dir>: B3411 (2)(b): which lower lip point stands nearest the glass's rim in tests/scene.sal.sip-glass.test.ts's first row, on the laid
# tree /tmp/wt231 (the commit in /tmp/mi/inhand.commit) with its fitted pair and then with the head's own unfitted pair put in for the run. The test file is
# not touched: a copy of it with one print added (tests/zz.sipnear.test.ts, made by hand in that tree, never committed) is run and then removed by the caller.
D=$1; C=$(cat /tmp/mi/inhand.commit); W=/home/user/workspace/VR-Poker; cd /tmp/wt231 || exit 1
/tmp/mi/guard.sh || exit 1
echo "fitted: film blob $(git hash-object public/assets/men/sal-head.film.glb | cut -c1-8)"
node node_modules/vitest/vitest.mjs run --project unit tests/zz.sipnear.test.ts -t "tracks pickup/hold/return" > /tmp/mi/sipnear.fitted.log 2>&1; echo "exit $?"; rg "SIPNEAR" /tmp/mi/sipnear.fitted.log
for t in film rough; do cp $D/sal-head.$t.glb public/assets/men/sal-head.$t.glb; done
echo "the pair of $D: film blob $(git hash-object public/assets/men/sal-head.film.glb | cut -c1-8)"
/tmp/mi/guard.sh; node node_modules/vitest/vitest.mjs run --project unit tests/zz.sipnear.test.ts -t "tracks pickup/hold/return" > /tmp/mi/sipnear.unfitted.log 2>&1; echo "exit $?"; rg "SIPNEAR" /tmp/mi/sipnear.unfitted.log
for t in film rough; do git -C $W cat-file blob $C:public/assets/men/sal-head.$t.glb > public/assets/men/sal-head.$t.glb; echo "put back $t blob $(git hash-object public/assets/men/sal-head.$t.glb | cut -c1-8) (the tip's $(git -C $W rev-parse $C:public/assets/men/sal-head.$t.glb | cut -c1-8))"; done

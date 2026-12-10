#!/bin/bash
# seedhand.sh <seed>: bar D8 on one seed at rough on the tree that is checked out (clean): the no-browser dump,
# the takes of every tick from the first let go to the last landing, then ONE draw. One run at a time.
set -e
S=$1; cd /home/user/wt; T=$(git rev-parse --short=8 HEAD); H=/home/user/see/hand; D=/tmp/words/dump5300.$T.s$S.txt
[ -z "$(git status --short)" ]
cp /tmp/words/zz_dealdump.test.ts tests/; ZZ_SEED=$S ZZ_LAST=5300 ZZ_OUT=$D NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_dealdump.test.ts > $H/dump.$T.s$S.log 2>&1 || true; rm -f tests/zz_dealdump.test.ts
mapfile -t P < <(python3 /tmp/hand/seedplan.py $D)
cp /tmp/hand/zz_dealhandtake.test.ts tests/; ZZ_SEED=$S ZZ_OUTDIR=$H ZZ_TAG=$T.s$S ZZ_SCAN="${P[1]}" ZZ_B="${P[2]}" NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_dealhandtake.test.ts > $H/take.$T.s$S.log 2>&1 || true; rm -f tests/zz_dealhandtake.test.ts
[ -z "$(git status --short)" ]
/tmp/hand/handdraw.sh $T rough s$S 640x360 "${P[0]}" "${P[3]}" $(ls $H/see.scan.tick*.$T.s$S.take.json | sort)

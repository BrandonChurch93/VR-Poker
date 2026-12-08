#!/bin/bash
# SCRATCH: (1) the join's own tip, the one row new red on the merge; (2) the merge commit, the bytes row with 5e7c5e7b fetched; (3) build.sh on the head builder's pair of 463f9377 in /tmp/mb
rm -f /tmp/s69/afterJ.done; CL=/home/user/workspace/vr-poker; cd /tmp/wtJ
git checkout -q --detach e9c312cb5aa4df32c433a9ab2a457c89555c01d0 || exit 1
npx vitest run --project unit tests/faces.shapes-left-out.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > /tmp/s69/join_leftout.log
git checkout -q -- . ; git checkout -q --detach b44645cab610560f67240da3ebf4e0914d4c53cb || exit 1
git -C $CL archive b44645cab610560f67240da3ebf4e0914d4c53cb pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
npx vitest run --project unit tests/pipeline.mouth.bytes.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > /tmp/s69/bytes_I2.log
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/afterJ.wt
cd $CL; rm -rf /tmp/mb && mkdir -p /tmp/mb/public/assets/men && git archive 087864dfe0d2b63f624fec887f8390f82f00e2cb pipeline/mouth | tar -x -C /tmp/mb
( GIT_DIR=$(git rev-parse --absolute-git-dir) /tmp/mb/pipeline/mouth/build.sh donnie 463f9377ce2fe840bb23bbf7bb322d4a6f1161bf ) > /tmp/s69/mb.log 2>&1; echo "exit $?" >> /tmp/s69/mb.log
echo "JDONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/afterJ.done

#!/bin/bash
# out/work/men/menturn.sh <seed> <tier> <stop tick> '<targets json>': the probe zz_menturn on the checkout as it stands.
cd /home/user/workspace/VR-Poker
S=$1; T=$2; O=out/work/men/holds
{
echo "HEAD $(git rev-parse HEAD)"
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"
MH_SEED=$S MH_TIER=$T MH_STOP=$3 MH_TARGETS="$4" MH_OUT=$PWD/$O/menturn.$S.$T.json NO_COLOR=1 npx vitest run --project unit tests/zz_menturn.test.ts 2>&1 | tail -25
echo "EXIT ${PIPESTATUS[0]}"
echo "END $(TZ=America/Boise date '+%-I:%M:%S %p')"
} > $O/menturn.$S.$T.raw.txt 2>&1

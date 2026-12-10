#!/bin/bash
# out/work/men/menturn2.sh <tree dir> <tag> <seed> <stop tick> '<targets json>': the probe zz_menturn in that tree.
cd $1 || exit 1
O=/home/user/workspace/VR-Poker/out/work/men/holds
cp /home/user/workspace/VR-Poker/out/work/men/zz_menturn.test.ts tests/zz_menturn.$2.test.ts
{
echo "TREE $1 HEAD $(git rev-parse HEAD) changed: $(git status --short | grep -v node_modules | grep -v zz_ | tr '\n' ';')"
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"
MH_SEED=$3 MH_TIER=rough MH_STOP=$4 MH_TARGETS="$5" MH_WARM=600 MH_OUT=$O/wholestep.$2.$3.json NO_COLOR=1 nice -n 2 npx vitest run --project unit tests/zz_menturn.$2.test.ts 2>&1 | grep -E "✓|×|Error|Duration|MENTURN"
echo "EXIT ${PIPESTATUS[0]}"
echo "END $(TZ=America/Boise date '+%-I:%M:%S %p')"
} > $O/wholestep.$2.$3.raw.txt 2>&1
rm -f tests/zz_menturn.$2.test.ts

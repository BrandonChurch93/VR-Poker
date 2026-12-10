#!/bin/bash
# out/work/men/spantext.sh <tree dir> <tag> <seed>: the probe zz_spantext in that tree, one whole night.
cd $1 || exit 1
O=/home/user/workspace/VR-Poker/out/work/men/holds
cp /home/user/workspace/VR-Poker/out/work/men/zz_spantext.test.ts tests/zz_spantext.$3.test.ts
{
echo "TREE $1 HEAD $(git rev-parse HEAD) changed: $(git status --short | grep -v node_modules | grep -v zz_ | tr '\n' ';')"
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"
ST_HEAD="$2 $(git rev-parse --short=9 HEAD)" ST_WORLD_EVERY=16 MH_SEED=$3 MH_OUT=$O/spantext.$2.$3.json NO_COLOR=1 nice -n 5 npx vitest run --project unit tests/zz_spantext.$3.test.ts 2>&1 | grep -E "✓|×|Error|Duration|Test Files"
echo "EXIT ${PIPESTATUS[0]}"
echo "END $(TZ=America/Boise date '+%-I:%M:%S %p')"
} > $O/spantext.$2.$3.raw.txt 2>&1
rm -f tests/zz_spantext.$3.test.ts

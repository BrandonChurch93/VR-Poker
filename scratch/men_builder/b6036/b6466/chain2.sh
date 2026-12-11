#!/bin/bash
# B6466, the mended reads (each man with his reach), one process at a time; back on the trial's branch at the end.
D=out/work/men/b6036/b6466
bash $D/runz.sh v2-turn zz_v2.ts zz_b6466_v2.test.ts scratch/men_builder-b6344-turn
bash $D/runz.sh d2-turn zz_d2.ts zz_b6466_d2.test.ts scratch/men_builder-b6344-turn
bash $D/runz.sh v2-road zz_v2.ts zz_b6466_v2.test.ts scratch/men_builder-b6235-road
git switch -q scratch/men_builder-b6344-turn
touch /dev/shm/men_builder-b6106/b6466/done.chain2

#!/bin/bash
# B6466: the three reads, one process at a time, in the lead's order; back on the trial's branch at the end.
D=out/work/men/b6036/b6466
bash $D/runz.sh v-turn zz_v.ts zz_b6466_v.test.ts scratch/men_builder-b6344-turn
bash $D/runz.sh v-road zz_v.ts zz_b6466_v.test.ts scratch/men_builder-b6235-road
git switch -q scratch/men_builder-b6344-turn
bash $D/runz.sh d-turn zz_d.ts zz_b6466_d.test.ts scratch/men_builder-b6344-turn
touch /dev/shm/men_builder-b6106/b6466/done.chain

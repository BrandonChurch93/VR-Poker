#!/bin/bash
# B6531 (3): the two controls, one after the other, never two at once.
D=out/work/men/b6036/b6531
bash $D/runc.sh c2-red scratch/men_builder-b6344-turn 1 zz_b6531_c2.test.ts "seed (3|2), his whole night"
bash $D/runc.sh c1-green scratch/men_builder-b6235-road 0 zz_b6531_c1.test.ts

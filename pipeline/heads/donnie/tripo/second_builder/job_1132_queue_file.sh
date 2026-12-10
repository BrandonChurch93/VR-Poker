#!/bin/bash
# job 1132 queue file (second builder; B5926 (2), a read): rough, swiftshader. The whole of the tip src and config in my scratch page (its light too), with src/faces/live.ts alone kept as mine: does the held look upper edge (the tip reads 2.0 at column 711) read 1.0 then, and the blink 1, 0. A page that does not load is said so.
DR=ss TIERS=rough TRIALS="tip_but_my_live=src,config!src/faces/live.ts" JOBLOG=job1132 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh
[ -f /dev/shm/rr3/t10/tip_but_my_live/cards.rough.ss/wb.rough.rest.png ] && DR=ss TIER=rough CARDS=/dev/shm/rr3/t10/tip_but_my_live/cards.rough.ss TRIALS="tip_but_my_live=src,config!src/faces/live.ts" JOBLOG=job1132 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1121_held_look_and_blink_the_tips_page_with_my_files_kept.sh
true

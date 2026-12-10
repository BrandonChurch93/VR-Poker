#!/bin/bash
# job 1104 queue file (second builder; B5926 (2)): rough alone (about 30 s a draw), on top of the tip's lights file and look.json: showcase.json alone, the faces folder alone, the two scenes folders of Donnie and the men alone, the world and core folders alone. A page that does not load is said so.
L=src/world/lights.ts,config/look.json
TIERS=rough TRIALS="ll_showcase=$L,config/showcase.json ll_faces=$L,src/faces ll_scenes=$L,src/scenes/donnie,src/scenes/men ll_world_core=config/look.json,src/world,src/core" JOBLOG=job1104 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1104_page_folders_difference_in_my_page.sh

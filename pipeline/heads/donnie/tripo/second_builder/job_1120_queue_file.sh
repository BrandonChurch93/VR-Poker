#!/bin/bash
# job 1120 queue file (second builder; B5926 (2), a read): as job 1119, the film tier, gl; then the rough tier on swiftshader (its cards stills serve the blink reading of job 1121).
DR=gl TIERS=film TRIALS="tip_but_my_lights_and_look=src,config!src/world/lights.ts,config/look.json" JOBLOG=job1120 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh
DR=ss TIERS=rough TRIALS="tip_but_my_lights_and_look=src,config!src/world/lights.ts,config/look.json" JOBLOG=job1120 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh

#!/bin/bash
# job 1119 queue file (second builder; B5926 (2), a read): rough, gl, one trial: all of src and config as on the tip, but src/world/lights.ts and config/look.json kept as mine. Does the cards look read as on my page then. A page that does not load is said so.
DR=gl TIERS=rough TRIALS="tip_but_my_lights_and_look=src,config!src/world/lights.ts,config/look.json" JOBLOG=job1119 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh

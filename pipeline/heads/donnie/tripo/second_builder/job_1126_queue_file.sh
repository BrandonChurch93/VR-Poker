#!/bin/bash
# job 1126 queue file (second builder; B5926 (2), a read): film, gl, the cards look. The tip src and config in my scratch page with lights.ts and look.json kept as mine, and one smaller part more kept as mine at a time: which brings the far eye lower edge back to 1.0 (it reads 1.5 with the light alone kept). A page that does not load is said so.
DR=gl TIERS=film TRIALS="k_donnie=src,config!src/world/lights.ts,config/look.json,src/scenes/donnie" JOBLOG=job1126 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh
DR=gl TIERS=film TRIALS="k_men=src,config!src/world/lights.ts,config/look.json,src/scenes/men" JOBLOG=job1126 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh
DR=gl TIERS=film TRIALS="k_materials_baked=src,config!src/world/lights.ts,config/look.json,src/world/materials.ts,src/world/baked.ts" JOBLOG=job1126 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh
DR=gl TIERS=film TRIALS="k_core=src,config!src/world/lights.ts,config/look.json,src/core" JOBLOG=job1126 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh
DR=gl TIERS=film TRIALS="k_capture_main=src,config!src/world/lights.ts,config/look.json,src/capture,src/main.ts" JOBLOG=job1126 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1119_the_tips_page_with_my_files_kept.sh
true

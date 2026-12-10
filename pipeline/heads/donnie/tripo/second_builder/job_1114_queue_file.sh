#!/bin/bash
# job 1114 queue file (second builder; B5926 (2)): gl, both tiers, three trials on my page: the look.json lines of b247e7113 with ONE hunk of its lights.ts lines at a time (hunk 1: EYE_SPEC_KNEE 3.0 to 3.60; hunk 3: the half vector capped in injectEyePointShader), then with both hunks (the Sal hunks 2, 4, 5 left out).
H=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/b5926/hunks
DR=gl TRIALS="look_and_knee=$H/b247e7113_look_and_knee.patch look_and_cap=$H/b247e7113_look_and_cap.patch look_knee_and_cap=$H/b247e7113_look_knee_and_cap.patch" JOBLOG=job1114 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1114_a_patch_on_my_page.sh

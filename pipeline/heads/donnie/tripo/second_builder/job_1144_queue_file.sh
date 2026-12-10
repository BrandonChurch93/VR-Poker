#!/bin/bash
# job 1144 queue file (second builder; B5926 (2), a read on my point 43): rough, swiftshader, the standing pair. The one hunk of config/showcase.json that 8bee29fbf brought (headShare 0.6 to 0.8, eyeComfortDegrees.yaw 22 to 10) laid ALONE on my page (no other file of the tip): cards, then the held look and the blink. Does the blink then read 2, 1 (as the line reads at place 306) or 1, 1 (as c1c16b694's live.ts lines alone read)? No page file is mended; nothing is committed anywhere by this job.
P=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/b5926/halving_blink/edc07ed8f_to_8bee29fbf_showcase_json.patch; S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder
DR=ss TIERS=rough TRIALS="showcase_hunk_alone=$P" JOBLOG=job1144 bash $S/job_1133_my_page_a_patch_laid_alone_cards.sh
[ -f /dev/shm/rr3/t10/showcase_hunk_alone/cards.rough.ss/wb.rough.rest.png ] && DR=ss TIER=rough CARDS=/dev/shm/rr3/t10/showcase_hunk_alone/cards.rough.ss TRIALS="showcase_hunk_alone=$P" JOBLOG=job1144 bash $S/job_1134_my_page_a_patch_laid_alone_held_look_and_blink.sh
true

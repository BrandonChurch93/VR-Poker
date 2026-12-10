#!/bin/bash
# job 1142 queue file (the new tip's trial keeps src and config as at 3d532969 itself, since job 1137 does not read a keep of "-") (second builder; a read after the joined line's tip moved from bfa3d3fa to 3d532969): rough, swiftshader, the standing pair, my scratch page with src and config as at 3d532969 (trial new_tip_ss) and, drawn the same way beside it, as at bfa3d3fa (trial old_tip_ss): the cards look, then the held look and the blink. No page file is mended; nothing is committed anywhere by this job.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; N=3d532969e4cbbdee711ac2e2ff9962a75e84be64
for tr in "new_tip_ss=src,config!src@$N,config@$N" "old_tip_ss=src,config!src@bfa3d3fa,config@bfa3d3fa"; do n=${tr%%=*}
  AT=$N DR=ss TIERS=rough TRIALS="$tr" JOBLOG=job1142 bash $S/job_1130_a_page_of_the_tips_line_at_a_named_commit.sh
  [ -f /dev/shm/rr3/t10/$n/cards.rough.ss/wb.rough.rest.png ] && AT=$N DR=ss TIER=rough CARDS=/dev/shm/rr3/t10/$n/cards.rough.ss TRIALS="$tr" JOBLOG=job1142 bash $S/job_1137_held_look_and_blink_a_page_of_the_tips_line_at_a_named_commit.sh
done
true

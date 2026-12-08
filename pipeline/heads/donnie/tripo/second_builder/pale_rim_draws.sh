#!/bin/bash
# pale rim's four draws (rough, at rest, 26.3, cam x3): his file and the head file, lit and grey, on ss and gl
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/rim; mkdir -p $R
for dr in ss gl; do [ $dr = ss ] && DRW=swiftshader || DRW=gl
  for p in lit grey; do X=(); [ $p = grey ] && X=(--paint grey)
    xvfb-run -a node $D/from_the_hairs_builder/game_three_views.mjs --root /tmp/w/j2 --tier rough --heads file=${HEAD:-$D/donnie-head.rough.glb} --his /tmp/tripo/his.inframe.glb --hisShader --views rest:0:0 --cams x3:26.3:0.698:1.320:0.041 --format 1920,1080 --drawer $DRW --port 4621 "${X[@]}" --out $R/file.$dr.$p > $R/file.$dr.$p.log 2>&1
    echo "rim file.$dr.$p exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/done.txt
  done
done
echo "rim done" >> $R/done.txt

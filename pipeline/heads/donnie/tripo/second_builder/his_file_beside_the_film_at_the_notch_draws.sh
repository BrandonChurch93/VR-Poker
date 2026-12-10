#!/bin/bash
# his_file_beside_the_film_at_the_notch_draws.sh OUTDIR [VIEW] [CAMS] (B5719 (1)): Brandon's file itself (/tmp/tripo/his.inframe.glb, his
# arrays in the head file's frame, never in git) and the standing film head of this folder, both at rest, drawn the same way by
# from_the_hairs_builder/game_three_views.mjs in the page's room: lit by the built head's own material (--hisShader) and by the colour
# picture alone (--paint colour: no light), drawer gl. VIEW is the head's whole turn name:yaw:pitch (front:47.25:0 turns the head's
# front to the seat's camera, by atan(0.898 / 0.83)); CAMS as that tool takes them. No head file is changed; nothing of the tree is.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=$1; V=${2:-front:47.25:0}; C=${3:-seat:26.3:0.827:1.26:0}; mkdir -p $R
for p in colour lit; do X=(); [ $p = colour ] && X=(--paint colour)
  xvfb-run -a node $D/from_the_hairs_builder/game_three_views.mjs --root ${ROOT:-/tmp/w/j2} --tier film --heads file=${HEAD:-$D/donnie-head.film.glb} --his /tmp/tripo/his.inframe.glb --hisShader --views $V --cams $C --format 1600,900 --drawer gl --port 4621 "${X[@]}" --out $R/$p > $R/$p.log 2>&1 < /dev/null
  echo "notch $p exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/done.txt
done
echo "notch done" >> $R/done.txt

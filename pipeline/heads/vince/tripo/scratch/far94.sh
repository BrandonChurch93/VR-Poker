#!/usr/bin/env bash
# far94.sh <letter> <pair folder>: the far frame at tick 3,994 (the last tick the head's turn rests before 3,998) on the join's base, then far_band_row on it.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 LIP_CREST_BY_FACE=1; L=$1; PR=$2; TICK=${TICK:-3994}
C=$(git rev-parse HEAD); C8=${C:0:8}; O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; W=/dev/shm/vh/work2/$C8; mkdir -p $W; GAMEC=$(git -C /dev/shm/vh/g2 rev-parse HEAD)
FAR_FRAME_WORK=$W/far${TICK}_$L bash $T/far_frame.sh /dev/shm/vh/g2 $PR 2 $TICK $O/far_frame.$C8.$L.tick$TICK.on2ac85fdf.record.json $O/far_frame.$C8.$L.tick$TICK.on2ac85fdf.jpg 768,461 > /tmp/vh/rr/$L.far$TICK.log 2>&1
python3 -B $T/far_band_row.py $W/far${TICK}_$L $PR $GAMEC $O/far_band_row.$C8.$L.tick$TICK.on2ac85fdf.record.json > /tmp/vh/rr/$L.fbr$TICK.log 2>&1
touch /tmp/vh/rr/${L}_far$TICK

# var2.sh <name> <sed script on the scratch tree's src/faces/live.ts>: base s's laugh still on the join's base with the laugh changed in the scratch tree alone (not a proof)
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 FAR_BAND_COPY=/tmp/vh/F2_laugh.png; N=$1; G=/dev/shm/vh/g2
sed -i "$2" $G/src/faces/live.ts; git -C $G diff -- src/faces/live.ts > /tmp/vh/rr/$N.livets.diff
PAIR_AT=${VAR_PAIR:-/tmp/vh/fl/sh/s} bash /tmp/vh/rr/ph2.sh $N litonly
git -C $G checkout -- src/faces/live.ts; git -C $G status --short > /tmp/vh/rr/$N.after.txt; touch /tmp/vh/rr/${N}_all

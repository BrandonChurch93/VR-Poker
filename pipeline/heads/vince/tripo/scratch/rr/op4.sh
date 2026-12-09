# op4.sh: the laugh's still on agent/whole-game-upper f4a01da7 (tree /dev/shm/vh/g2) for the join's pair, the trial o, pair i and the pair before the step (c), one after the other, nothing beside them; opening_row and upper_lip_row on each
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 LIP_CREST_BY_FACE=1 OUTLINE_BY_FACE=1 FAR_BAND_COPY=/tmp/vh/F2_laugh.png
[ -z "$(git status --porcelain)" ] || { echo dirty > /tmp/vh/rr/op4.done; exit 1; }
for L in old85 o i c; do rm -f /tmp/vh/rr/${L}_litonly; P=/dev/shm/vh/pairs/$L; [ $L = c ] && P=/tmp/vh/fl/sh/m3
  [ "$(df -m / | tail -1 | awk '{print $4}')" -ge 1000 ] || { echo "disk under 1,000 MB before $L" > /tmp/vh/rr/op4.done; exit 2; }
  PAIR_AT=$P bash /tmp/vh/rr/ph2.sh $L litonly; cp /tmp/vh/rr/$L.open.log /tmp/vh/rr/$L.open.f4.log; cp /tmp/vh/rr/$L.ulr.log /tmp/vh/rr/$L.ulr.f4.log; date -u +%H:%M:%S > /tmp/vh/rr/${L}_litonly; done
git rev-parse HEAD > /tmp/vh/rr/op4.commit; git status --porcelain | wc -l > /tmp/vh/rr/op4.changes
touch /tmp/vh/rr/op4.done

#!/bin/bash
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; P=/tmp/vh/t7/pair; O=/tmp/vh/t7/rows; H=/tmp/vh/tripo/vince_head_tripo_e754451b.glb; C=$(git rev-parse HEAD); N=$(git status --porcelain | wc -l)
rm -f $O/exits $O/done
for r in disc_middle disc_yaw_tiers lid_nose_end look_side_turned; do python3 -B $T/$r.py $P $O/$r.json $C $N > $O/$r.log 2>&1; echo "$r exit $?" >> $O/exits; done
for r in disc_step lid_groove_texels lid_on_his_surface disc_shown; do python3 -B $T/$r.py $P $H $O/$r.json $C $N > $O/$r.log 2>&1; echo "$r exit $?" >> $O/exits; done
python3 -B $T/eye_lines.py $P /tmp/vh/join $O/eye_lines.json $C $N /tmp/vh/eyef/canon.obj > $O/eye_lines.log 2>&1; echo "eye_lines exit $?" >> $O/exits
rm -rf $T/__pycache__
echo done > $O/done

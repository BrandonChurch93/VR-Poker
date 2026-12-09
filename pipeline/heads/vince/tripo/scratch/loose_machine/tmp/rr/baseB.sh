# the far frame of base s on the upper line's pushed top 2ac85fdf (lead's B3637): the scratch tree /dev/shm/vh/g2, nothing committed there
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1 FAR_BAND_COPY=/tmp/vh/F2_laugh.png
C8=$(git rev-parse HEAD | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; W=/dev/shm/vh/work/$C8; mkdir -p $W; GAMEC=$(git -C /dev/shm/vh/g2 rev-parse HEAD)
FAR_FRAME_WORK=$W/far_s_2ac bash $T/far_frame.sh /dev/shm/vh/g2 /tmp/vh/fl/sh/s 2 3998 $O/far_frame.$C8.s.on2ac85fdf.record.json $O/far_frame.$C8.s.on2ac85fdf.jpg 768,461 > /tmp/vh/rr/s2ac.far.log 2>&1
python3 -B $T/far_band_row.py $W/far_s_2ac /tmp/vh/fl/sh/s $GAMEC $O/far_band_row.$C8.s.on2ac85fdf.record.json > /tmp/vh/rr/s2ac.fbr.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/s2ac_far

cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; W=/dev/shm/vh/work/eccdae26; mkdir -p $W
for X in twoSided oneSided; do
  FAR_FRAME_CUT=$X FAR_FRAME_WORK=$W/far_s_$X bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/s 2 3998 $O/far_frame.eccdae26.s.$X.record.json $O/far_frame.eccdae26.s.$X.jpg 768,461 > /tmp/vh/rr/s.far.$X.log 2>&1
  python3 -B $T/far_band_row.py $W/far_s_$X /tmp/vh/fl/sh/s b09bcdfe52a3adfe6f39c46996284419596c6aed $O/far_band_row.eccdae26.s.$X.record.json > /tmp/vh/rr/s.fbr.$X.log 2>&1
  python3 -B $T/lip_rim_row.py $W/far_s_$X /tmp/vh/fl/sh/s b09bcdfe52a3adfe6f39c46996284419596c6aed $O/lip_rim_row.eccdae26.s.$X.record.json $O/lip_rim_row.eccdae26.s.$X.jpg > /tmp/vh/rr/s.rim.$X.log 2>&1
  rm -rf $T/__pycache__; date -u +%H:%M:%S; touch /tmp/vh/rr/cut_$X.flag
done
touch /tmp/vh/rr/cut_all.flag

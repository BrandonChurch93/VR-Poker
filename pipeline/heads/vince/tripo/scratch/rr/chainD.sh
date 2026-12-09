cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; W=/dev/shm/vh/work/bd755df8; mkdir -p $W
X=twoSided
FAR_FRAME_CUT=$X FAR_FRAME_WORK=$W/far_s_$X bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/s 2 3998 $O/far_frame.bd755df8.s.$X.record.json $O/far_frame.bd755df8.s.$X.jpg 768,461 > /tmp/vh/rr/s.far.$X.log 2>&1
python3 -B $T/far_band_row.py $W/far_s_$X /tmp/vh/fl/sh/s b09bcdfe52a3adfe6f39c46996284419596c6aed $O/far_band_row.bd755df8.s.$X.record.json > /tmp/vh/rr/s.fbr.$X.log 2>&1
python3 -B $T/lip_rim_row.py $W/far_s_$X /tmp/vh/fl/sh/s b09bcdfe52a3adfe6f39c46996284419596c6aed $O/lip_rim_row.bd755df8.s.$X.record.json $O/lip_rim_row.bd755df8.s.$X.jpg > /tmp/vh/rr/s.rim.$X.log 2>&1
python3 -B $T/far_band_row.py /dev/shm/vh/work/a623004f/far_s /tmp/vh/fl/sh/s b09bcdfe52a3adfe6f39c46996284419596c6aed $O/far_band_row.bd755df8.s.record.json > /tmp/vh/rr/s.fbr.page.log 2>&1
python3 -B $T/far_band_row.py /dev/shm/vh/work/6ad00995/far_s_noshadow /tmp/vh/fl/sh/s b09bcdfe52a3adfe6f39c46996284419596c6aed $O/far_band_row.bd755df8.s.shadowsOff.record.json > /tmp/vh/rr/s.fbr.nosh.log 2>&1
python3 -B $T/far_band_row.py /dev/shm/vh/work/afe2a948/far_s_flat /tmp/vh/fl/sh/s b09bcdfe52a3adfe6f39c46996284419596c6aed $O/far_band_row.bd755df8.s.flat.record.json > /tmp/vh/rr/s.fbr.flat2.log 2>&1
rm -rf $T/__pycache__; date -u +%H:%M:%S; touch /tmp/vh/rr/cutD.flag

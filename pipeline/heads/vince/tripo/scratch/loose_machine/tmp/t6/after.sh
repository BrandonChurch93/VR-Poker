#!/bin/bash
# after the build: the hairline step on rough, then the pair folder
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
S=/tmp/vh/t6/shell; P=/tmp/vh/t6/pair
cp $S/fit_head.json $S/vince-head.film.glb $P/
bash pipeline/heads/vince/tripo/hairline_step.sh /tmp/vh/hairtree7 /tmp/vh/tripo/vince_head_tripo_e754451b.glb $S/vince-head.rough.glb $P/vince-head.rough.glb $P/hairline_step.record.json > /tmp/vh/t6/hs.log 2>&1; echo "hs exit $?" >> /tmp/vh/t6/hs.log
rm -rf pipeline/heads/vince/tripo/__pycache__
ls -l $P

cd /home/user/workspace/VR-Poker
export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; M=/tmp/vh/mail160; C=e29d43fd; W=$PWD/out/work/vince_tripo/$C; D=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; P=/tmp/vh/fl/sh/f
python3 -B $T/lip_band_row.py $P $M/lip_band_row.$C.f.record.json > /tmp/vh/b3009/r12lbr.log 2>&1; echo "exit $?" >> /tmp/vh/b3009/r12lbr.log
LIP_SHADE_ROW_WORK=$W/lsr_f bash $T/lip_shade_row.sh /tmp/vh/join $D /tmp/vh/fl/sh/fb $P $M/lip_shade_row.$C.f.record.json $M/lip_shade_row.$C.f.jpg > /tmp/vh/b3009/r12lsr.log 2>&1; echo "exit $?" >> /tmp/vh/b3009/r12lsr.log
bash $T/behind_px.sh /tmp/vh/join $P $M/behind_px.$C.f.record.json > /tmp/vh/b3009/r12bp.log 2>&1; echo "exit $?" >> /tmp/vh/b3009/r12bp.log
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__
bash /tmp/vh/run_gate.sh $P; cp /tmp/vh/gate.test.log /tmp/vh/gate.$C.f.red.log; cp /tmp/vh/gate.result /tmp/vh/gate.$C.f.red.result
echo done > /tmp/vh/b3009/done_r12

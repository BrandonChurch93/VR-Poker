#!/usr/bin/env bash
# etrial.sh <name> <json laid over o's upper_front numbers> [draw]: the film of a dark-line trial on o's base (base c, /tmp/vh/fl/sh/m3), made as o was made
# (upper_front then lip_inner with o's own numbers; rough = the placed rough as it stands). Without "draw": files and records only. With it: the laugh's still alone, then the rows.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
N=$1; OV=$2; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; C8=$(git rev-parse HEAD | cut -c1-8)
DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=/dev/shm/vh/work2/$C8/lit_$N; D=/dev/shm/vh/tr3/$N; mkdir -p $D /dev/shm/vh/pairs/$N
date -u +%H:%M:%S > /tmp/vh/rr/$N.t0; git status --porcelain > /tmp/vh/rr/$N.status
if [ ! -e /dev/shm/vh/pairs/$N/vince-head.film.glb ]; then
UF=$(python3 -c "import json,sys;d=json.load(open('$O/upper_front.77af4402.o.record.json'))['step'];d.update(json.loads(sys.argv[1]));print(json.dumps(d))" "$OV")
LI=$(python3 -c "import json;print(json.dumps(json.load(open('$O/lip_inner.77af4402.o.record.json'))['step']))")
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 $D/uf $O/upper_front.$C8.$N.record.json "$UF" > /tmp/vh/rr/$N.uf.log 2>&1 || { echo "uf failed" > /tmp/vh/rr/$N.done; exit 1; }
cp /dev/shm/vh/pairs/u/vince-head.rough.glb $D/uf/vince-head.rough.glb
python3 -B $T/lip_inner.py $D/uf $D/li $O/lip_inner.$C8.$N.record.json "$LI" > /tmp/vh/rr/$N.li.log 2>&1 || { echo "li failed" > /tmp/vh/rr/$N.done; exit 1; }
cp $D/li/vince-head.film.glb /dev/shm/vh/pairs/$N/vince-head.film.glb; cp /dev/shm/vh/pairs/u/vince-head.rough.glb /dev/shm/vh/pairs/$N/vince-head.rough.glb; cp /dev/shm/vh/pairs/u/fit_head.json /dev/shm/vh/pairs/$N/
fi
if [ "${3:-}" = draw ]; then
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=$W bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/$N $O/lip_crest_lit.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.lit.log 2>&1; echo "lit exit $?" > /tmp/vh/rr/$N.lit
python3 -B $T/upper_lip_row.py $W /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.ul.log 2>&1; echo "upper_lip_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/opening_row.py $W /tmp/vh/F2_laugh.png $O/opening_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.op.log 2>&1; echo "opening_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.$N.onf4a01da7.record.json > /tmp/vh/rr/$N.llr.log 2>&1; echo "lower_lip_row exit $?" >> /tmp/vh/rr/$N.lit
ST=$(python3 -c "import json;s=json.load(open('$O/far_band_row.7ef2f6f4.dl.onf4a01da7.laugh.record.json'))['stills']['theLaughsStill'];print(json.dumps([{'name':'theLaughsStill',**{k:s[k] for k in ('says','lit','paint','paintSkin') if k in s}}]))")
FAR_BAND_COPY=/tmp/vh/F2_laugh.png python3 -B $T/far_band_row.py $W /dev/shm/vh/pairs/$N f4a01da7e6992fd37b5ecf7b2c5b51cafe4bcb6c $O/far_band_row.$C8.$N.onf4a01da7.laugh.record.json "$ST" > /tmp/vh/rr/$N.fb.log 2>&1; echo "far_band_row exit $?" >> /tmp/vh/rr/$N.lit
python3 -B $T/scratch/dark_line_tris.py /dev/shm/vh/pairs/$N film $W $T/scratch/dark_line.onf4a01da7.json 405,680,440,510 > /tmp/vh/rr/darkline.f4a.$N.film.txt 2>&1
python3 -B $T/scratch/dark_line_tris.py /dev/shm/vh/pairs/$N film $W $T/scratch/dark_line.onf4a01da7.json 405,680,440,510 40 > /tmp/vh/rr/darkline40.f4a.$N.film.txt 2>&1
fi
rm -rf $T/__pycache__ $T/scratch/__pycache__; date -u +%H:%M:%S > /tmp/vh/rr/$N.done

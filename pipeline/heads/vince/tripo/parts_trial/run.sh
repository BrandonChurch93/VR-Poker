# scratch: bash run.sh <pair letter> <folder with that pair's lit work> <tier> <words...>  -> /dev/shm/vh/pt/<word>/lit/vince_<tier>_cam_laugh.png and flat.<word>.<tier>.log
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
L=$1; SW=$2; t=$3; shift 3; T=pipeline/heads/vince/tripo; G=/tmp/vh/join; O=/dev/shm/vh/pt; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
J=$T/lip_crest_lit.json; q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
cp $DR $G/pipeline/mouth/proofb29.mjs
one() { w=$1; mkdir -p $O/$w/lit; ln -sfn $SW/paint $O/$w/paint; ln -sfn $SW/tri $O/$w/tri
  python3 -B /tmp/vh/cl/parts/variant.py /tmp/vh/fl/sh/$L/vince-head.$t.glb $O/$w.$t.glb $w > $O/$w.$t.var.log 2>&1
  (cd $G && node pipeline/mouth/proofb29.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head $O/$w.$t.glb --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --out $O/$w/lit > $O/$w.$t.log 2>&1); rm -f $O/$w.$t.glb; touch $O/done.$w.$t; }
while [ $# -gt 0 ]; do one $1 & if [ $# -gt 1 ]; then one $2 & fi; wait; shift; [ $# -gt 0 ] && shift; done
touch $O/done.$t

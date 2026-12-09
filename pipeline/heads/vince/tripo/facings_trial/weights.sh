# scratch: what the page lays on Vince's head at the laugh's still and at the far frame (lead's B3422 (4)), and the facings trial by mesh (B3422 (3) a).
#   bash weights.sh <pair letter> <tiers, "rough" or "rough film"> <words for the by-mesh run, "all" or ""> -> /dev/shm/vh/wt/
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
L=$1; TIERS=$2; WORDS=$3; T=pipeline/heads/vince/tripo; F=/tmp/vh/cl/facings; G=/tmp/vh/join; O=/dev/shm/vh/wt; rm -rf $O; mkdir -p $O
J=$T/lip_crest_lit.json; q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
git -C $G status --porcelain src > $O/join.before.txt
cp /dev/shm/vh/reface_step.s.json $G/src/faces/reface_step.json; python3 -B $F/apply.py || { echo "the block did not lay"; exit 2; }
git -C $G diff -- src/faces/head.ts > $O/reface.patch; cp $F/proofb29f.mjs $G/pipeline/mouth/proofb29f.mjs; cp $F/far_frame_w.mjs $G/pipeline/mouth/far_frame_w.mjs
(cd $G && npx tsc --noEmit -p . > $O/tsc.log 2>&1; echo "tsc $?" > $O/tsc.result)
for t in $TIERS; do
  mkdir -p $O/none; (cd $G && node pipeline/mouth/proofb29f.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head /tmp/vh/fl/sh/$L/vince-head.$t.glb --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --reface none --nocost --out $O/none > $O/none.$t.log 2>&1)
  (cd $G && node pipeline/mouth/far_frame_w.mjs --tier $t --head /tmp/vh/fl/sh/$L/vince-head.$t.glb --seed 2 --tick 3998 --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 625,520 --fovs 13.3 --out $O/far > $O/far.$t.log 2>&1)
  for w in $WORDS; do mkdir -p $O/$w; (cd $G && node pipeline/mouth/proofb29f.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head /tmp/vh/fl/sh/$L/vince-head.$t.glb --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --reface $w --out $O/$w > $O/$w.$t.log 2>&1); done
  touch $O/done.$t
done
git -C $G checkout -- src/faces/head.ts; rm -f $G/src/faces/reface_step.json $G/pipeline/mouth/proofb29f.mjs $G/pipeline/mouth/far_frame_w.mjs
git -C $G status --porcelain src > $O/join.after.txt; cmp $O/join.before.txt $O/join.after.txt && echo "the scratch tree's src is as before" > $O/restored
touch $O/done

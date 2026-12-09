# TRIAL (lead's B3298 (3), B3316 (4)): the facings made again at load, on the scratch tree /tmp/vh/join alone (nothing pushed to the faces' owner's branch).
#   bash run.sh <pair letter> <folder with that pair's lit work (lit/, paint/, tri/)>     -> /dev/shm/vh/fc/<word>/{lit,paint,tri}, reface.jsonl, rows
# One render process at a time, so that the cost's times are not another process's.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
L=$1; SW=$2; T=pipeline/heads/vince/tripo; F=/tmp/vh/cl/facings; G=/tmp/vh/join; O=/dev/shm/vh/fc; rm -rf $O; mkdir -p $O
J=$T/lip_crest_lit.json; q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
git -C $G status --porcelain src > $O/join.before.txt
cp /dev/shm/vh/reface_step.$L.json $G/src/faces/reface_step.json; python3 -B $F/apply.py || { echo "the block did not lay"; exit 2; }
git -C $G diff -- src/faces/head.ts > $O/reface.patch; cp $F/proofb29f.mjs $G/pipeline/mouth/proofb29f.mjs
(cd $G && npx tsc --noEmit -p . > $O/tsc.log 2>&1; echo "tsc $?" > $O/tsc.result)
for w in none all step; do
  mkdir -p $O/$w/lit; ln -sfn $SW/paint $O/$w/paint; ln -sfn $SW/tri $O/$w/tri
  for t in film rough; do
    (cd $G && node pipeline/mouth/proofb29f.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head /tmp/vh/fl/sh/$L/vince-head.$t.glb --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --reface $w --out $O/$w/lit > $O/$w.$t.log 2>&1)
  done
  python3 -B $T/flat_patch_row.py $O/$w $O/$w/lit $O/$w/tri /tmp/vh/F2_laugh.png $O/flat.$w.json > $O/flat.$w.log 2>&1
  python3 -B $T/lip_crest_lit.py $O/$w $O/crest.$w.json "$(git rev-parse HEAD)" "$(git status --porcelain | wc -l)" "$(git -C $G rev-parse HEAD)" "$(sha256sum $F/proofb29f.mjs | cut -d' ' -f1)" > $O/crest.$w.log 2>&1
  python3 -B $T/upper_lip_row.py $O/$w /tmp/vh/F2_laugh.png $O/ulr.$w.json > $O/ulr.$w.log 2>&1
  python3 -B $T/lip_edge_row.py $O/$w /tmp/vh/F2_laugh.png $O/edge.$w.json > $O/edge.$w.log 2>&1
  touch $O/done.$w
done
git -C $G checkout -- src/faces/head.ts; rm -f $G/src/faces/reface_step.json $G/pipeline/mouth/proofb29f.mjs; rm -rf $T/__pycache__
git -C $G status --porcelain src > $O/join.after.txt; cmp $O/join.before.txt $O/join.after.txt && echo "the scratch tree's src is as before" > $O/restored
touch $O/done

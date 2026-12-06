# Sal's ears from Brandon's own surface (B1184, B1272 (5)), on the head files of 3bd9ca54 (agent/blender-look, public/models/sal/):
# sal-head.film.glb 9,306,240 B sha256 fbb85205485e...; sal-head.rough.glb 3,403,252 B sha256 bfcd5528bb12... Not merge 4.
# Needs outside git: Brandon's arrays in /tmp/tripo/sal (+ kinds.npy), the two head files in $H. Nothing here writes a glb or npz into git.
cd /home/user/workspace/VR-Poker; T=pipeline/look/bench/donnie_hair/ears_tripo; W=${W:-/tmp/earp/sal}; H=${H:-/tmp/ears/s3}; O=${O:-/tmp/earp/out}; F=$T/proofs/sal.frames.json
HM="--his /tmp/tripo/sal --hairKept pipeline/look/bench/donnie_hair/tripo/sal.hair.kept.npz"
CUT="$HM --frames $F --out $W --zFront -75 --yLow -80 --yHigh 15 --kneeY -62 --zBack -138 --hairByHis 1 --notNearHair 3 --margin 7"
B=".tools/blender/blender -b --python $T/ear_reduce.py --"
mkdir -p $W $O ${HAND:-/tmp/earp/hand/sal}
# the head's own triangles named to go (those that stood over the ear's bare skin in earlier rounds), as lists by number on these two files
for t in film rough; do python3 -c "import json,numpy as np; d=json.load(open('$T/proofs/sal.also_go.$t.json')); np.savez('$W/also_go.$t.npz', hisLeft=np.array(d['hisLeft']), hisRight=np.array(d['hisRight']))"; done
# FILM
python3 -B $T/ear_cut.py $CUT --key sal.film --head $H/sal-head.film.glb --tier film --onSkin 0.3 --alsoGo $W/also_go.film.npz
for s in "hisLeft 1" "hisRight -1"; do set -- $s
  $B --cut $W/ear_cut.film.$1.npz --side $2 --triangles 1800 --leastEdge 1.5 --splitY half --weldPast 4 --samePlace 1 --weldBridge 1 --twin 1 --head $H/sal-head.film.glb --out $W/ear_low.film.$1.npz; done
python3 -B $T/ear_cover.py --head $H/sal-head.film.glb --tier film --work $W
python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/sal --name sal --tier film --tile 2048,400 --weldToHis 10 --under 0.2 --out $O
python3 -B $T/ear_shards.py --head $H/sal-head.film.glb --tier film --work $W --hairPart 99 $HM --ears $O/sal_ears.film.npz --drop 1
python3 -B $T/ear_shards.py --head $H/sal-head.film.glb --tier film --work $W --hairPart 99 $HM --ears $O/sal_ears.film.npz --json $O/sal.ears.shards.film.after.json
# ROUGH (NOT SOUND: holes under the lobe; see RECORD_sal.md). No --drop: taking out the large left-in triangles opened more.
python3 -B $T/ear_cut.py $CUT --key sal.rough --head $H/sal-head.rough.glb --tier rough --onSkin 2.5 --onSkinFar 6 --alsoGo $W/also_go.rough.npz --alsoGoReach 30
for s in "hisLeft 1" "hisRight -1"; do set -- $s
  $B --cut $W/ear_cut.rough.$1.npz --side $2 --triangles 600 --leastEdge 2.5 --weldIn 1.5 --weldLeast 1.0 --weldNear 5 --weldPast 4 --weldPastMm 6 --weldOver 4 --samePlace 1 --weldBridge 1 --twin 2 --head $H/sal-head.rough.glb --out $W/ear_low.rough.$1.npz; done
python3 -B $T/ear_cover.py --head $H/sal-head.rough.glb --tier rough --work $W
python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/sal --name sal --tier rough --tile 1024,256 --density 4.15 --weldToHis 10 --under 0.2 --out $O
python3 -B $T/ear_shards.py --head $H/sal-head.rough.glb --tier rough --work $W --hairPart 99 $HM --ears $O/sal_ears.rough.npz --json $O/sal.ears.shards.rough.after.json
# both: into a trial head, the see-through from the side, the hand file
for t in film rough; do
  for f in bound still; do python3 -B $T/ear_in_head.py --head $H/sal-head.$t.glb --tier $t --work $W --ears $O/sal_ears.$t.npz --grow 1 --follow $f --out $O/sal-head.$t.ears.$f.glb --json $O/sal.ears.in_head.$t.$f.json; done
  python3 -B $T/ear_slits.py $O/sal-head.$t.ears.bound.glb --box -152,-98,-62,14 --yaws 0,-35,35,14,44,74 > $O/slits.sal-head.$t.ears.bound.json
  python3 -B $T/ear_hand.py --name sal --tier $t --work $W --ears $O/sal_ears.$t.npz --head $H/sal-head.$t.glb --frames $F --key sal.$t --out ${HAND:-/tmp/earp/hand/sal}
done
# the 6x pair (his file | built | with the piece, each ear, both tiers), even light, from the side, at rest
export FRAMES=$F SAL_EYE=-0.00121,0.49560,0.21145 SAL_HEAD=-125,-215,-195,125,120,100 SAL_EL=55,-98,-152,112,14,-62 SAL_ER=-112,-98,-152,-55,14,-62
for e in earL earR; do for t in film rough; do
    ONLY=$e sh $T/seat_man.sh sal $t.piece sal.$t --file $O/sal-head.$t.ears.bound.glb; ONLY=$e sh $T/seat_man.sh sal $t.today sal.$t --file $H/sal-head.$t.glb; done
  ONLY=$e sh $T/seat_man.sh sal his sal.film --hisArrays /tmp/tripo/sal --hisLeastY 0.05; done
python3 -B $T/ear_pair_sheet.py /tmp/earp/st/sal/ $T/proofs/sal_ears_pair_6x.jpg "Head: 3bd9ca54 (not merge 4). Even light."

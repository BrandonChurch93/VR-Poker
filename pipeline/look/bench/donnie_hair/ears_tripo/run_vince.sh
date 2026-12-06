#!/bin/sh
# Vince's ears from Brandon's own surface (B1184, "the same for Vince's"): the commands as run, in order, with the numbers taken.
# Needs outside git: /tmp/tripo/vince (his file's arrays), /tmp/ears/n/vince-head.<tier>.glb (the head builder's files of bfa6a7c2 on agent/head-vince),
# /tmp/tripo/hair/b1111/frames.json (key vince.<tier>: s 0.477, no turn, t [0, -0.2901591, -0.0743182]). One Blender job at a time.
set -e
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"; T=pipeline/look/bench/donnie_hair/ears_tripo; W=${W:-/tmp/earp/vince}; O=${O:-/tmp/earp/out}; H=/tmp/ears/n; F=/tmp/tripo/hair/b1111/frames.json; mkdir -p $W $O
CUT="--his /tmp/tripo/vince --hairKept pipeline/look/bench/donnie_hair/tripo/vince.hair.kept.npz --frames $F --out $W --zFront -100 --yLow -82 --kneeY -62"
python3 -B $T/ear_cut.py $CUT --key vince.film --head $H/vince-head.film.glb --tier film --onSkin 0.3
python3 -B $T/ear_cut.py $CUT --key vince.rough --head $H/vince-head.rough.glb --tier rough --onSkin 1.0 --onSkinFar 3.5
B=".tools/blender/blender -b --python $T/ear_reduce.py --"
$B --cut $W/ear_cut.film.hisLeft.npz --side 1 --triangles 1400 --leastEdge 1.5 --splitY half --weldPast 5 --samePlace 1 --weldBridge 1 --twin 1 --head $H/vince-head.film.glb --out $W/ear_low.film.hisLeft.npz | grep -a SAID
$B --cut $W/ear_cut.film.hisRight.npz --side -1 --triangles 1400 --leastEdge 1.5 --splitY half --weldPast 4 --samePlace 1 --weldBridge 1 --twin 1 --head $H/vince-head.film.glb --out $W/ear_low.film.hisRight.npz | grep -a SAID
for s in "hisLeft 1" "hisRight -1"; do set -- $s
  $B --cut $W/ear_cut.rough.$1.npz --side $2 --triangles 425 --leastEdge 2.5 --weldIn 1.5 --weldLeast 1.0 --weldNear 5 --weldPast 4 --weldPastMm 6 --weldOver 4 --samePlace 1 --weldBridge 1 --twin 2 --head $H/vince-head.rough.glb --out $W/ear_low.rough.$1.npz | grep -a SAID
done
for t in film rough; do python3 -B $T/ear_cover.py --head $H/vince-head.$t.glb --tier $t --work $W; done
python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/vince --name vince --tier film --tile 2048,400 --density 4.15 --out $O
python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/vince --name vince --tier rough --tile 1024,256 --density 4.15 --out $O
for t in film rough; do for f in bound still; do python3 -B $T/ear_in_head.py --head $H/vince-head.$t.glb --tier $t --work $W --ears $O/vince_ears.$t.npz --grow 1 --follow $f --out $O/vince-head.$t.ears.$f.glb --json $O/vince.ears.in_head.$t.$f.json; done
  python3 -B $T/ear_hand.py --name vince --tier $t --work $W --ears $O/vince_ears.$t.npz --head $H/vince-head.$t.glb --frames $F --key vince.$t --out ${HAND:-/tmp/earp/hand/vince}
  sh $T/seat_man.sh vince $t.piece vince.$t --file $O/vince-head.$t.ears.bound.glb; sh $T/seat_man.sh vince $t.today vince.$t --file $H/vince-head.$t.glb; done
sh $T/seat_man.sh vince his vince.film --hisArrays /tmp/tripo/vince --hisLeastY 0.05
# then ear_slits.py on the head as it came and with the piece (yaws 0,-35,35,14,44,74) and ear_sheet.py (--name vince, with --turns for the second sheet): see RECORD_vince.md.

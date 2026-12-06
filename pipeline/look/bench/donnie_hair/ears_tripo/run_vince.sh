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

# ---- B1248 (7:18 PM MT, Dec 5): the ROUGH piece again, on the head files of merge 4 (agent/tripo-heads-in-game 2a4d43b1: vince-head.rough.glb sha256 e9b23ff1...,
# 3,534,024 B; film c83cc874..., 9,947,004 B; points, triangles, unwrapping and normals at rest the same as bfa6a7c2's, MEASURED). Run with B1248=1.
if [ -n "$B1248" ]; then
  HM="--his /tmp/tripo/vince --hairKept pipeline/look/bench/donnie_hair/tripo/vince.hair.kept.npz"
  # the shards' cause, on the pieces as they were (the lines above): what of the head stands over the ear
  python3 -B $T/ear_shards.py --head $H/vince-head.rough.glb --tier rough --work $W $HM --json $O/vince.ears.shards.rough.before.json
  # the head's triangles named in three rounds of `ear_shards.py --drop 1` (left in by ear_cover.py, or with hair and skin points, standing over the ear's bare skin) go, and his surface under them joins the piece
  python3 -c "import json,numpy as np; d=json.load(open('$T/proofs/vince.also_go.rough.json')); np.savez('$W/also_go.rough.npz', hisLeft=np.array(d['hisLeft']), hisRight=np.array(d['hisRight']))"
  python3 -B $T/ear_cut.py $CUT --key vince.rough --head $H/vince-head.rough.glb --tier rough --onSkin 1.0 --onSkinFar 3.5 --margin 7 --alsoGo $W/also_go.rough.npz
  for s in "hisLeft 1" "hisRight -1"; do set -- $s
    $B --cut $W/ear_cut.rough.$1.npz --side $2 --triangles 450 --leastEdge 2.5 --weldIn 1.5 --weldLeast 1.0 --weldNear 5 --weldPast 4 --weldPastMm 6 --weldOver 4 --samePlace 1 --weldBridge 1 --twin 2 --head $H/vince-head.rough.glb --out $W/ear_low.rough.$1.npz | grep -a SAID
  done
  python3 -B $T/ear_cover.py --head $H/vince-head.rough.glb --tier rough --work $W
  # each welded pair (the piece's rim point and the head's edge point under it) is set ON his surface; the lap is 0.2 mm
  python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/vince --name vince --tier rough --tile 1024,256 --density 4.15 --weldToHis 10 --under 0.2 --out $O
  python3 -B $T/ear_shards.py --head $H/vince-head.rough.glb --tier rough --work $W $HM --ears $O/vince_ears.rough.npz --drop 1
  python3 -B $T/ear_shards.py --head $H/vince-head.rough.glb --tier rough --work $W $HM --ears $O/vince_ears.rough.npz --json $O/vince.ears.shards.rough.after.json
  for t in rough film; do for f in bound still; do python3 -B $T/ear_in_head.py --head $H/vince-head.$t.glb --tier $t --work $W --ears $O/vince_ears.$t.npz --grow 1 --follow $f --out $O/vince-head.$t.ears.$f.glb --json $O/vince.ears.in_head.$t.$f.json; done
    python3 -B $T/ear_slits.py $O/vince-head.$t.ears.bound.glb --box -175,-90,-88,30 --yaws 0,-35,35,14,44,74 > $O/slits.vince-head.$t.ears.bound.json; done
  python3 -B $T/ear_hand.py --name vince --tier rough --work $W --ears $O/vince_ears.rough.npz --head $H/vince-head.rough.glb --frames $F --key vince.rough --out ${HAND:-/tmp/earp/hand/vince}
fi

# ---- B1272 (3) (after 8:14 PM MT, Dec 5): the FILM piece again, the same mend, on merge 4's film file. Run with B1272=1.
if [ -n "$B1272" ]; then
  HM="--his /tmp/tripo/vince --hairKept pipeline/look/bench/donnie_hair/tripo/vince.hair.kept.npz"; HF=$H/vince-head.film.glb
  python3 -B $T/ear_shards.py --head $HF --tier film --work $W $HM --json $O/vince.ears.shards.film.before.json
  python3 -c "import json,numpy as np; d=json.load(open('$T/proofs/vince.also_go.film.json')); np.savez('$W/also_go.film.npz', hisLeft=np.array(d['hisLeft']), hisRight=np.array(d['hisRight']))"
  python3 -B $T/ear_cut.py $CUT --key vince.film --head $HF --tier film --onSkin 0.3 --margin 7 --alsoGo $W/also_go.film.npz
  $B --cut $W/ear_cut.film.hisLeft.npz --side 1 --triangles 1400 --leastEdge 1.5 --splitY half --weldPast 5 --samePlace 1 --weldBridge 1 --twin 1 --head $HF --out $W/ear_low.film.hisLeft.npz
  $B --cut $W/ear_cut.film.hisRight.npz --side -1 --triangles 1400 --leastEdge 1.5 --splitY half --weldPast 4 --samePlace 1 --weldBridge 1 --twin 1 --head $HF --out $W/ear_low.film.hisRight.npz
  python3 -B $T/ear_cover.py --head $HF --tier film --work $W
  python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/vince --name vince --tier film --tile 2048,400 --density 4.15 --weldToHis 10 --under 0.2 --out $O
  python3 -B $T/ear_shards.py --head $HF --tier film --work $W $HM --ears $O/vince_ears.film.npz --drop 1
  python3 -B $T/ear_shards.py --head $HF --tier film --work $W $HM --ears $O/vince_ears.film.npz --json $O/vince.ears.shards.film.after.json
  for f in bound still; do python3 -B $T/ear_in_head.py --head $HF --tier film --work $W --ears $O/vince_ears.film.npz --grow 1 --follow $f --out $O/vince-head.film.ears.$f.glb --json $O/vince.ears.in_head.film.$f.json; done
  python3 -B $T/ear_slits.py $O/vince-head.film.ears.bound.glb --box -175,-90,-88,30 --yaws 0,-35,35,14,44,74 > $O/slits.vince-head.film.ears.bound.json
  python3 -B $T/ear_hand.py --name vince --tier film --work $W --ears $O/vince_ears.film.npz --head $HF --frames $F --key vince.film --out ${HAND:-/tmp/earp/hand/vince}
fi

# ---- B1272 (4) / B1320 (1) (after 10:42 PM MT, Dec 5): the ROUGH piece a third time (tile 1024x640, 5709 and 5745 left in on his right, a strip, a plug). Run with R3=1 after B1248=1.
if [ -n "$R3" ]; then
  HM="--his /tmp/tripo/vince --hairKept pipeline/look/bench/donnie_hair/tripo/vince.hair.kept.npz"; HR=$H/vince-head.rough.glb; S=${S3:-/tmp/earp/vr}; mkdir -p $S/b640
  # his right: head triangles 5709 and 5745 (skin under the lobe) are left in: written into putBack and stays of ear_low.rough.hisRight.npz (proofs/vince.r3.lists.rough.json)
  python3 -B -c "import numpy as np; f='$W/ear_low.rough.hisRight.npz'; d=dict(np.load(f, allow_pickle=True)); a=np.array([5709,5745]); d['putBack']=a; d['stays']=np.union1d(d['stays'], a); np.savez(f, **d)"
  python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/vince --name vince --tier rough --tile 1024,640 --density 4.15 --weldToHis 10 --under 0.2 --out $S/b640
  python3 -B $T/ear_shards.py --head $HR --tier rough --work $W $HM --ears $S/b640/vince_ears.rough.npz --drop 1
  cp $S/b640/vince_ears.rough.* $S/
  python3 -B $T/ear_in_head.py --head $HR --tier rough --work $W --ears $S/vince_ears.rough.npz --grow 1 --follow bound --out $S/vince-head.rough.ears.bound.glb --json $S/in_head.ns.json
  python3 -B $T/ear_slits.py $S/vince-head.rough.ears.bound.glb --box -175,-90,-88,30 --yaws 0,-35,35,14,44,74,-30.04,29.10 > $S/slits.ns.json
  python3 -B $T/ear_skirt.py --ears $S/vince_ears.rough.npz --at $S/slits.ns.json --his /tmp/tripo/vince --frames $F --key vince.rough --near 2.5 --out 1.2 --down 0.4 --json $S/skirt.1.2.json
  python3 -B $T/ear_plug.py --ears $S/vince_ears.rough.npz --head $HR --tris "hisLeft:2005,2011,4554,4569,5416" --his /tmp/tripo/vince --frames $F --key vince.rough --edge 3 --down 0.4 --json $S/plug.json
  python3 -B $T/ear_in_head.py --head $HR --tier rough --work $W --ears $S/vince_ears.rough.npz --grow 1 --follow bound --out $S/vince-head.rough.ears.bound.glb --json $S/in_head.final.json
  python3 -B $T/ear_slits.py $S/vince-head.rough.ears.bound.glb --box -175,-90,-88,30 --yaws 0,-35,35,14,44,74,-30.04,29.10 > $S/slits.final.json
  python3 -B $T/ear_hand.py --name vince --tier rough --work $W --ears $S/vince_ears.rough.npz --head $HR --frames $F --key vince.rough --out ${HAND:-/tmp/earp/hand/vince3}
fi

# ---- B1331 (5) (after 11:09 PM MT, Dec 5): the two places of the piece behind his right helix's top. Run with R4=1 after R3=1 (the piece of R3 in $S).
if [ -n "$R4" ]; then
  HM="--his /tmp/tripo/vince --hairKept pipeline/look/bench/donnie_hair/tripo/vince.hair.kept.npz"; HR=$H/vince-head.rough.glb; S=${S3:-/tmp/earp/vr}; ST=${ST:-/tmp/earp/st/vr}
  python3 -B $T/ear_outline.py --ears $S/vince_ears.rough.npz --his /tmp/tripo/vince --frames $F --key vince.rough --at "hisRight:-20,17,-168,-128;hisLeft:-20,17,-168,-128;hisRight:-69.5,-66.5,-143.5,-139" --rounds 3 --turn 0.5 --face 0.15 --endsAt "hisRight:3,14,-161,-146;hisLeft:-23,20,-171,-125" --json $S/outline.json
  python3 -B $T/ear_in_head.py --head $HR --tier rough --work $W --ears $S/vince_ears.rough.npz --grow 1 --follow bound --out $S/vince-head.rough.ears.bound.glb --json $S/in_head.r4.json
  python3 -B $T/ear_slits.py $S/vince-head.rough.ears.bound.glb --box -175,-90,-88,30 --yaws 0,-35,35,14,44,74,-30.04,29.10 > $S/slits.r4.json
  python3 -B $T/ear_pits.py $S/vince-head.rough.ears.bound.glb --his /tmp/tripo/vince --frames $F --key vince.rough --box -175,-80,-88,30 --yaws 0 --cache /tmp/earp/pc > $S/pits.r4.json
  for least in 5 0.3; do python3 -B $T/ear_pit_trace.py $S/vince-head.rough.ears.bound.glb --ears $S/vince_ears.rough.npz --his /tmp/tripo/vince --frames $F --key vince.rough --box -175,-80,-88,30 --cache /tmp/earp/pc --least $least > $S/trace.r4.$least.json; done
  python3 -B $T/ear_shards.py --head $HR --tier rough --work $W $HM --ears $S/vince_ears.rough.npz --json $S/shards.r4.json
  export ST EARVIEWS=side:0:0,toPlayer:-30.04:1.38,toSal:29.10:1.70
  for e in earL earR; do ONLY=$e sh $T/seat_man.sh vince rough.new vince.rough --file $S/vince-head.rough.ears.bound.glb; done
  python3 -B $T/ear_plug_seen.py $S/vince-head.rough.ears.bound.glb --ears $S/vince_ears.rough.npz --stills $ST --tag rough.new.earL --json $ST/rough.new.earL.seat.json --frames $F --key vince.rough --eye 0.0,0.6083,0.2166 > $S/plug_seen.r4.json
  mkdir -p ${HAND:-/tmp/earp/hand/vince4}; python3 -B $T/ear_hand.py --name vince --tier rough --work $W --ears $S/vince_ears.rough.npz --head $HR --frames $F --key vince.rough --out ${HAND:-/tmp/earp/hand/vince4}
  # B1278 (3): how each head's hair triangles hold their picture
  for k in vince.rough vince.film donnie.rough; do python3 -B $T/hair_stretch.py $T $H/${k%.*}-head.${k#*.}.glb /tmp/tripo/${k%.*} $F $k; done
fi

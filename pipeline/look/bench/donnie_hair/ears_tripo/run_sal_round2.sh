# Sal's ears, second round (B1287 (3)): the lines as run 8:57 to 9:25 PM MT on 5 December 2026. Work in /tmp/earp/sal after run_sal.sh.
# FILM, on the film file of 49bc8ff0 (the same bytes as 30a2f2c9's), kept in /tmp/ears/s4
# 1. put back the head's triangles that covered a see-through place (writes putBack into ear_low; ear_shards --drop then leaves them in)
python3 -B $T/ear_putback.py --head /tmp/ears/s4/sal-head.film.glb --tier film --work /tmp/earp/sal --at <ear_slits json of the head with the 8:45 PM piece> --yaws 0,-35,35,14 --reach 0.5   # the line as I recall it, not kept in a file; its result is proofs/sal.r2.putback.film.json
# then ear_shards.py --drop 1 again, ear_bake.py again, the piece kept as sal_ears.film.nostrip.npz, and ear_slits.py on its trial head kept as slits.film.putback.nostrip.json
# 2. twins out, strip where a hole was read, join, measure
cd /home/user/workspace/VR-Poker; T=pipeline/look/bench/donnie_hair/ears_tripo; W=/tmp/earp/sal; H=/tmp/ears/s4; O=/tmp/earp/out; t=film; F=/tmp/earp/sal_frames.json
HM="--his /tmp/tripo/sal --hairKept pipeline/look/bench/donnie_hair/tripo/sal.hair.kept.npz"
cp $W/sal_ears.film.nostrip.npz $O/sal_ears.film.npz
python3 -B $T/ear_untwin.py --ears $O/sal_ears.film.npz --keep facing
python3 -B $T/ear_skirt.py --ears $O/sal_ears.film.npz --his /tmp/tripo/sal --frames $F --key sal.film --at $W/at.film.slits_and_pits.json --near 2.5 --out 1.2 --down 0.4 --json $O/sal.ears.skirt.film.json
python3 -B $T/ear_shards.py --head $H/sal-head.$t.glb --tier $t --work $W --hairPart 99 $HM --ears $O/sal_ears.$t.npz --json $O/sal.ears.shards.$t.after.json > /dev/null
for f in bound still; do python3 -B $T/ear_in_head.py --head $H/sal-head.$t.glb --tier $t --work $W --ears $O/sal_ears.$t.npz --grow 1 --follow $f --out $O/sal-head.$t.ears.$f.glb --json $O/sal.ears.in_head.$t.$f.json > $W/inhead.$t.$f.log 2>&1; echo inhead $t $f $?; done
python3 -B $T/ear_slits.py $O/sal-head.$t.ears.bound.glb --box -152,-98,-62,14 --yaws 0,-35,35,14,44,74,-29.1,29.05 > $O/slits.sal-head.$t.ears.bound.json
python3 -B $T/ear_strip_seen.py $O/sal-head.$t.ears.bound.glb --ears $O/sal_ears.$t.npz --box -152,-98,-62,14 --yaws 0,-35,35,14,-29.1,29.05 --save $W/kind > $O/sal.ears.strip_seen.$t.json
python3 -B $T/ear_hand.py --name sal --tier $t --work $W --ears $O/sal_ears.$t.npz --head $H/sal-head.$t.glb --frames $F --key sal.$t --out /tmp/earp/hand/sal4
python3 -B - <<'P'
import json
O='/tmp/earp/out/'; t='film'
d=json.load(open(O+'slits.sal-head.%s.ears.bound.json'%t)); print('SLITS',{k:(v['shutInPlaces'],v['theirAreaMm2'],[(x['mm2'],x['y'],x['acrossMm']) for x in v['theLargest'][:2]]) for k,v in d['sides'].items()})
d=json.load(open(O+'sal.ears.strip_seen.film.json')); print('STRIP SEEN',d['stripTriangles'],{k:(v['stripSeenMm2'],v['places']) for k,v in d['sides'].items()})
for f in ('bound','still'):
    d=json.load(open(O+'sal.ears.in_head.%s.%s.json'%(t,f))); print(f,d['bytes'],d['draws']['before'],d['draws']['after'],d['pictures'],d['headMesh'],d['follow'].get('welded'))
d=json.load(open(O+'sal.ears.shards.%s.after.json'%t)); print({s:{k:(v['ofThoseWithAPlaceOverTheEar'],v['areaOverTheEarMm2'],v['ofThatWhereThePieceFacesOutwardMm2'],v['mostMmOver']) for k,v in x.items()} for s,x in d['sides'].items()})
d=json.load(open(O+'sal.ears.skirt.film.json')); print(d)
P
python3 -B $T/ear_pits.py $O/sal-head.$t.ears.bound.glb --his /tmp/tripo/sal --frames $F --key sal.film --box -152,-90,-62,14 --yaws 0,-29.1,29.05 --cache /tmp/earp/pc --save $W/pit > $O/sal.ears.pits.$t.json
python3 -c "
import json
d=json.load(open('$O/sal.ears.pits.$t.json')); print('PITS',{k:(v['shutInPlaces'],v['theirAreaMm2'],v['ofThatWithNothingThereMm2'],[(x['mm2'],x['y'],x['acrossMm']) for x in v['theLargest'][:4]]) for k,v in d['sides'].items()})"
echo F9DONE

# ROUGH recut wider, on 30a2f2c9's rough (to be cut again on the thinned head, B1287 (4))
H=/tmp/ears/s4 GR=30 OSF=12 sh /tmp/earp/sal/rough4.sh | cut -c1-200
HD=/tmp/ears/s4 ROUGH=600 PAST=4 PASTMM=12 WOVER=4 TWIN=2 YAWS=0 sh /tmp/earp/low_rough2.sh sal /tmp/earp/sal
echo DONE

# --- rough4.sh
cd /home/user/workspace/VR-Poker; T=pipeline/look/bench/donnie_hair/ears_tripo; W=/tmp/earp/sal; H=${H:-/tmp/ears/s3}
HM="--his /tmp/tripo/sal --hairKept pipeline/look/bench/donnie_hair/tripo/sal.hair.kept.npz"
CUT="$HM --frames /tmp/earp/sal_frames.json --out $W --zFront -75 --yLow -80 --yHigh 15 --kneeY -62 --zBack -138 --hairByHis 1 --notNearHair 3 --margin 7"
python3 -B $T/ear_cut.py $CUT --key sal.rough --head $H/sal-head.rough.glb --tier rough --onSkin 2.5 --onSkinFar ${OSF:-6} --alsoGo $W/also_go.rough.s3c.npz --alsoGoReach 30 --goesReach ${GR:-1} | cut -c1-400; echo R4CUT

# --- rough_after.sh
cd /home/user/workspace/VR-Poker; T=pipeline/look/bench/donnie_hair/ears_tripo; W=/tmp/earp/sal; H=${H:-/tmp/ears/s3}; O=/tmp/earp/out; t=${TIER:-rough}
HM="--his /tmp/tripo/sal --hairKept pipeline/look/bench/donnie_hair/tripo/sal.hair.kept.npz"
python3 -B $T/ear_cover.py --head $H/sal-head.$t.glb --tier $t --work $W | cut -c1-300
python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/sal --name sal --tier $t ${TILE:---tile 1024,256 --density 4.15} --weldToHis 10 --under 0.2 --out $O > $W/bake.$t.log 2>&1; echo bake $t $?
[ -n "$DROP" ] && python3 -B $T/ear_shards.py --head $H/sal-head.$t.glb --tier $t --work $W --hairPart 99 $HM --ears $O/sal_ears.$t.npz --drop 1 | grep dropped
python3 -B $T/ear_shards.py --head $H/sal-head.$t.glb --tier $t --work $W --hairPart 99 $HM --ears $O/sal_ears.$t.npz --save $W/sh2.$t --json $O/sal.ears.shards.$t.after.json > /dev/null
for f in ${FOLLOW:-bound}; do python3 -B $T/ear_in_head.py --head $H/sal-head.$t.glb --tier $t --work $W --ears $O/sal_ears.$t.npz --grow 1 --follow $f --out $O/sal-head.$t.ears.$f.glb --json $O/sal.ears.in_head.$t.$f.json > $W/inhead.$t.$f.log 2>&1; echo inhead $t $f $?; done
python3 -B $T/ear_slits.py $O/sal-head.$t.ears.bound.glb --box -152,-98,-62,14 --yaws 0,-35,35,14,44,74 > $O/slits.sal-head.$t.ears.bound.json
TIER=$t python3 -B - <<'P'
import json
import os; O='/tmp/earp/out/'; t=os.environ.get('TIER','rough')
d=json.load(open(O+'slits.sal-head.%s.ears.bound.json'%t)); print('SLITS',{k:(v['shutInPlaces'],v['theirAreaMm2'],[(x['mm2'],x['y'],x['acrossMm']) for x in v['theLargest'][:2]]) for k,v in d['sides'].items() if v['shutInPlaces']})
d=json.load(open(O+'sal_ears.%s.json'%t)); print(d['piece'],d['texelsAMm'],[(c['side'],c['chart'],c['triangles'],c['boxMm'],c['sizePx']) for c in d['charts']])
for s,v in d['sides'].items(): print(s,{k:v[k] for k in v if k.startswith('toHisSurfaceWith') or k.startswith('weldedPairs') or k in('points','triangles','pointsWeldedToTheHeadsEdge')})
d=json.load(open(O+'sal.ears.in_head.%s.bound.json'%t)); print(d['bytes'],d['draws']['before'],d['draws']['after'],d['pictures'],d['headMesh'],d['follow']['welded'],d['follow']['theHeadsWeldedPointsSetOnHisSurface'])
d=json.load(open(O+'sal.ears.shards.%s.after.json'%t)); print({s:{k:(v['ofThoseWithAPlaceOverTheEar'],v['areaOverTheEarMm2'],v['ofThatWhereThePieceFacesOutwardMm2'],v['mostMmOver']) for k,v in x.items()} for s,x in d['sides'].items()})
P

# --- pair.sh (the stills)
# the 6x pair of each ear for B1272 (5): his file | the built head of 3bd9ca54 | the head with the piece, both tiers
cd /home/user/workspace/VR-Poker; T=pipeline/look/bench/donnie_hair/ears_tripo
export FRAMES=/tmp/earp/sal_frames.json SAL_EYE=-0.00121,0.49560,0.21145 SAL_HEAD=-125,-215,-195,125,120,100 SAL_EL=55,-98,-152,112,14,-62 SAL_ER=-112,-98,-152,-55,14,-62
for e in earL earR; do
  for t in ${TIERS:-film rough}; do
    [ -z "$NOPIECE" ] && ONLY=$e sh $T/seat_man.sh sal $t.piece sal.$t --file /tmp/earp/out/sal-head.$t.ears.bound.glb
    [ -n "$TODAY" ] && ONLY=$e sh $T/seat_man.sh sal $t.today sal.$t --file ${H:-/tmp/ears/s3}/sal-head.$t.glb
  done
  [ -n "$HIS" ] && ONLY=$e sh $T/seat_man.sh sal his sal.film --hisArrays /tmp/tripo/sal --hisLeastY ${HISY:-0.05}
done
echo PAIRDONE

# --- ROUND 3 (B1299 (3)): the film cut widened 18 mm behind the helix; W=/tmp/earp/sal2, O=/tmp/earp/out2, H=/tmp/ears/s4 (film of 49bc8ff0)
# python3 -B $T/ear_cut.py --his /tmp/tripo/sal --hairKept pipeline/look/bench/donnie_hair/tripo/sal.hair.kept.npz --frames /tmp/earp/sal_frames.json --out $W --zFront -75 --yLow -80 --yHigh 15 --kneeY -62 --zBack -138 --hairByHis 1 --notNearHair 3 --margin 7 --key sal.film --head $H/sal-head.film.glb --tier film --onSkin 0.3 --alsoGo $W/also_go.film.s3.npz --hairBack 18
#   (also_go.film.s3.npz = proofs/sal.r3.also_go.film.json as arrays hisLeft, hisRight)
# then the film lines above with: ear_reduce --triangles 2250; ear_bake --tile 2048,512; ear_putback --reach 0.5 --fromCut 2; ear_skirt --near 2.5 --out 1.2 --down 0.4;
#   ear_slits / ear_strip_seen --yaws 0,-35,35,14,44,74,-29.1,29.05; ear_hand --out /tmp/earp/hand/sal5
# the stills, three views an ear (rest and the game's two turns):
#   EARVIEWS=side:0:0,toDonnie:29.05:-0.85,toVince:-29.10:-1.70 ONLY=earL sh $T/seat_man.sh sal film.piece sal.film --file $O/sal-head.film.ears.bound.glb   (and film.today --file $H/sal-head.film.glb; his --hisArrays /tmp/tripo/sal)
#   python3 -B $T/ear_nohair.py ... ; python3 -B $T/ear_turn_sheet.py ... ; python3 -B $T/ear_mark.py <head with the piece>.glb --ears <piece>.npz --still <still>.png --json <seat json> --marks name:x:y,... --frames ... --key sal.film --eye -0.00121,0.49560,0.21145

# --- ROUND 4 (B1320 (1), B1329 (3)): the ROUGH piece on the thinned rough head of b1cb722c (kept in /tmp/ears/s8); W=/tmp/earp/sr, O=$W/out. As run 11:08 to 11:20 PM MT, Dec 5.
# also_go.rough.s8.npz = proofs/sal.r4.also_go.rough.json as arrays hisLeft, hisRight (the list of 30a2f2c9's rough head carried by place: each triangle's middle found at 0.0 mm)
# python3 -B $T/ear_cut.py $HM --frames $F --out $W --zFront -75 --yLow -80 --yHigh 15 --kneeY -62 --zBack -138 --hairByHis 1 --notNearHair 3 --margin 7 --key sal.rough --head $H/sal-head.rough.glb --tier rough --onSkin 2.5 --onSkinFar 12 --alsoGo /tmp/earp/sal/also_go.rough.s8.npz --alsoGoReach 30 --goesReach 30
# for each side: .tools/blender/blender -b --python $T/ear_reduce.py -- --cut $W/ear_cut.rough.<side>.npz --side <1|-1> --triangles 600 --leastEdge 2.5 --head $H/sal-head.rough.glb --weldIn 1.5 --weldLeast 1.0 --weldNear 5 --weldPast 4 --weldPastMm 12 --weldOver 4 --samePlace 1 --weldBridge 1 --weldYMost 1000 --twin 2 --out $W/ear_low.rough.<side>.npz
# python3 -B $T/ear_cover.py --head $H/sal-head.rough.glb --tier rough --work $W
# python3 -B $T/ear_bake.py --work $W --his /tmp/tripo/sal --name sal --tier rough --tile 1024,640 --density 4.15 --weldToHis 10 --under 0.2 --out $O
# python3 -B $T/ear_shards.py --head $H/sal-head.rough.glb --tier rough --work $W --hairPart 99 $HM --ears $O/sal_ears.rough.npz --drop 1
#   then `goesMore` of ear_low.rough.hisRight.npz emptied by hand (triangle 662 stays: dropping it opens 164.93 mm2 under the right lobe); proofs/sal.r4.lists.rough.json
# python3 -B $T/ear_in_head.py ... --follow bound; python3 -B $T/ear_slits.py <head with the piece> --box -152,-98,-62,14 --yaws 0,-35,35,14,44,74,-29.1,29.05 > $O/slits.nd.json
# python3 -B $T/ear_skirt.py --ears $O/sal_ears.rough.npz --his /tmp/tripo/sal --frames $F --key sal.rough --at $O/slits.nd.json --near 2.5 --out 2.5 --down 0.4 --json $O/skirt.2.5.json
# then ear_in_head, ear_slits, ear_shards, ear_strip_seen (--yaws 0,-29.1,29.05), ear_pits (--box -152,-90,-62,14 --yaws 0,-29.1,29.05), ear_pit_trace (--capPart 99 --least 5), ear_hand --out /tmp/earp/hand/sal6
# the stills: EARVIEWS=side:0:0,toDonnie:29.05:-0.85,toVince:-29.10:-1.70 ONLY=earL sh $T/seat_man.sh sal rough.new sal.rough --file <head with the piece>  (rough.today --file $H/sal-head.rough.glb; his --hisArrays /tmp/tripo/sal --hisLeastY 0.05)
# --- ROUND 6 (B1336 (1), B1359 (3)): the dark sliver in the rough right concha; W=/tmp/earp/sr, O=$W/out; the piece of round 4 kept as $W/v/pre.npz
# E=$O/sal_ears.rough.npz
# python3 -B $T/ear_refan.py --ears $E --twin 741,572,742 --as "741,643,742;741,705,643" --onto "680:705,643:0.2;647:643,742:0.2"
# python3 -B $T/ear_refan.py --ears $E --twin 740,572,741 --as "741,705,740;705,712,740"
# python3 -B $T/ear_refan.py --ears $E --twin 739,572,740 --as "740,712,696;740,696,678"
# python3 -B $T/ear_refan.py --ears $E --twin 738,572,739 --as "740,678,739;738,572,739"
# python3 -B $T/ear_refan.py --ears $E --twin 738,572,739 --one 1 --as "738,621,739"
#   (not taken: python3 -B $T/ear_drop.py --ears $E --tris "738,572,739"; python3 -B $T/ear_weld_sink.py --ears $E --his /tmp/tripo/sal --frames $F --key sal.rough --point 742 --near -41,-88.7)
# the trial copy of the builder's bound file (622d6839's rough, kept as /tmp/ears/s10): his file with the piece's changed index rows and moved points written in place
#   python3 -B $T/ear_trial_copy.py /tmp/ears/s10/sal-head.rough.glb $W/v/pre.npz $E $W/still.bound.glb
# python3 -B $T/ear_slits.py $W/still.bound.glb --box -152,-98,-62,14 --yaws 0,-35,35,14,44,74,-29.1,29.05
# python3 -B $T/ear_pits.py $W/still.bound.glb --his /tmp/tripo/sal --frames $F --key sal.rough --box -152,-90,-62,14 --yaws 0,-29.1,29.05 --deep 3 --cache /tmp/earp/pc
# python3 -B $T/ear_weld_before.py --ears $E --yaws 0,-29.1,29.05
# python3 -B $T/ear_hand.py --name sal --tier rough --work $W --ears $E --head /tmp/ears/s8/sal-head.rough.glb --frames $F --key sal.rough --out /tmp/earp/hand/sal7
# the stills: EARVIEWS=side:0:0,toDonnie:29.05:-0.85,toVince:-29.10:-1.70 ONLY=earR sh $T/seat_man.sh sal rough.s622 sal.rough --file /tmp/ears/s10/sal-head.rough.glb (rough.x621 --file $W/still.bound.glb; his --hisArrays /tmp/tripo/sal --hisLeastY 0.05)
# python3 -B $T/ear_turn_sheet.py /tmp/earp/st/sal earR $T/proofs/sal_r6_rough_earR_6x_turns_622d6839.jpg "<2 short lines>" "side:rest,toDonnie:to Donnie +29.05/-0.85,toVince:to Vince -29.10/-1.70" his,rough.s622,rough.x621 "Brandon's file|bound 622d6839|strip re-pointed (this)"
# --- ROUND 7 (B1372 (3)): the LEFT ear's fan under the lobe; W=/tmp/earp/sr/lf; heads: 2853673f in /tmp/ears/s13, 6514a388 in /tmp/ears/s14. As run 1:21 to 1:39 AM MT, Dec 6.
# b651.npz = the piece of round 6 with its points read back from 6514a388's file (points 6060..6814: the builder moved 369); E=$W/v0u.npz starts as a copy of it
# python3 -B $T/ear_refan.py --ears $E --twin 149,369,370 --as "368,149,143" --json $W/v0s.refan1.json   (and --twin 149,369,368 --as "368,149,143")
# python3 -B $T/ear_rim_under.py --ears $E --head /tmp/ears/s14/sal-head.rough.glb --bound $W/b651.npz --points "65:0.3,75:0.3,86:0.3,98:0.8,101:0.8"
# python3 -B $T/ear_trial_copy.py /tmp/ears/s14/sal-head.rough.glb $W/b651.npz $E $W/t.v0u.glb
# python3 -B $T/ear_weld_before.py --ears $E --yaws 0,-29.1,29.05 --json $W/v0u.wb.json
# python3 -B $T/ear_slits.py $W/t.v0u.glb --box -152,-98,-62,14 --yaws 0,-35,35,14,44,74,-29.1,29.05   (and --box -152,-128,-62,14: the first box stops above the lobe's foot)
# python3 -B $T/ear_tile_rows.py /tmp/ears/s14/sal-head.rough.glb $W/b651.npz --tile 0,1024,1024,1664
# python3 -B $T/hair_stretch.py $T <d134498e's sal-head.rough.glb> /tmp/tripo/sal /tmp/earp/sal_frames.json sal.rough
# python3 -B $T/ear_hand.py --name sal --tier rough --work /tmp/earp/sr --ears <E with weldToHis[369] set> --head /tmp/ears/s8/sal-head.rough.glb --frames $F --key sal.rough --out /tmp/earp/hand/sal8
# the stills: SAL_EL=55,-135,-150,112,-45,-60 EARVIEWS=side:0:0,toDonnie:29.05:-0.85,toVince:-29.10:-1.70 ONLY=earL sh $T/seat_man.sh sal lobe.v0u sal.rough --file $W/t.v0u.glb (lobe.bound: s13; lobe.b651: s14; lobe.his --hisArrays)
# python3 -B $T/ear_turn_sheet.py /tmp/earp/st/sal earL $T/proofs/sal_r7_rough_earL_under_lobe_6x_6514a388.jpg "<2 short lines>" "side:rest,toDonnie:to Donnie +29.05/-0.85,toVince:to Vince -29.10/-1.70" lobe.his,lobe.bound,lobe.b651,lobe.v0u "Brandon's file|bound 2853673f|bound 6514a388|trial (this)"
# --- ROUND 8 (B1384 (6)): the film places L-A, R-A, R-B, L-G, R-D on the film file of e0e8ec72 (/tmp/ears/s12); W=/tmp/earp/fp. As run 1:42 to 2:24 AM MT, Dec 6.
# b12.npz = the film piece with its points and rows read back from the bound file (points 34521.., rows 46546..)
# python3 -B $T/ear_mark.py /tmp/ears/s12/sal-head.film.glb --pieceAt 34521,46546 ...   (which rows stand at each place); python3 -B $T/ear_wire.py <still> ... (a crop with the mesh's edges)
# python3 -B $T/ear_trial_goes.py /tmp/ears/s12/sal-head.film.glb 13334,13333,31875,28908,13845 $W/t1.glb
# python3 -B $T/ear_rim_to_head.py --ears $W/f7.npz --head $W/t1.glb --bound $W/b12.npz --gap 0.04 --reach 0.6 --flush 1.5 --raiseOnly 1 --json $W/f7.rim.json
# python3 -B $T/ear_refan.py --ears $W/f7.npz --twin 1302,1303,874 --one 1 --as "874,1301,1303" --json $W/f7.refan.json
# cp $W/f7.npz $W/f8.npz; python3 -B $T/ear_rim_to_head.py --ears $W/f8.npz --head $W/t1.glb --bound $W/b12.npz --gap 0.04 --reach 0.6 --box -84,-12,-75,-2 --side 0 --json $W/f8.rim2.json
# python3 -B $T/ear_trial_goes.py /tmp/ears/s12/sal-head.film.glb 13334,13333,13337,31875,28908,13845 $W/tg.glb; python3 -B $T/ear_trial_copy.py $W/tg.glb $W/b12.npz $W/f8.npz $W/t9.glb
# python3 -B $T/ear_slits.py $W/t9.glb --box -152,-98,-62,14 --yaws 0,-35,35,14,44,74,-29.1,29.05   (and --box -152,-128,-62,14; the same on the bound file)
# python3 -B $T/ear_dist.py --his /tmp/tripo/sal --frames /tmp/earp/sal_frames.json --key sal.film --json $W/dist.json $W/b12.npz $W/f8.npz
# python3 -B $T/ear_step.py $W/t9.glb --pieceAt 34521,46546 --pieceRows 4748 --box 55,-98,-152,112,14,-62 --places "L-A:91.7:-7.2:-80.3,L-G:84.9:3.4:-136.3,R-A:-96.8:5.6:-94.5,R-B:-94.3:-11.8:-78.2,R-D:-86.0:1.4:-135.3" --json $W/t9.step.json   (the same on the bound file)
# python3 -B $T/ear_hand_patch.py ... (the first film hand file /tmp/earp/hand/sal5 with f8's co and tri and the six rows) -> /tmp/earp/hand/sal9
# the stills: EARVIEWS=side:0:0,toDonnie:29.05:-0.85,toVince:-29.10:-1.70 ONLY=earL sh $T/seat_man.sh sal film.t9 sal.film --file $W/t9.glb  (and ONLY=earR; film.s12 --file /tmp/ears/s12/sal-head.film.glb; his --hisArrays /tmp/tripo/sal --hisLeastY 0.05)
# python3 -B $T/ear_place_sheet.py /tmp/earp/st/sal earL --places "L-A:91.7:-7.2:-80.3,L-G:84.9:3.4:-136.3" --tags his,film.s12,film.t9 --views side:rest,toDonnie:to_Donnie,toVince:to_Vince --frames /tmp/earp/sal_frames.json --key sal.film --eye -0.00121,0.49560,0.21145 --zoom 4 --labels "Brandon's file|bound e0e8ec72|trial (this)" --heading "<2 lines>" --out $T/proofs/sal_r8_film_places_earL_e0e8ec72.jpg --json $W/places.earL.json   (earR: --places "R-A:-96.8:5.6:-94.5,R-B:-94.3:-11.8:-78.2,R-D:-86.0:1.4:-135.3")
# python3 -B $T/ear_turn_sheet.py /tmp/earp/st/sal earL $T/proofs/sal_r8_film_earL_6x_e0e8ec72.jpg "<2 short lines>" "side:rest,toDonnie:to Donnie +29.05/-0.85,toVince:to Vince -29.10/-1.70" his,film.s12,film.t9 "Brandon's file|bound e0e8ec72|trial (this)"

# ROUND 9 (B1397): the bound pair of 7af5785a read back; the rough right lobe's wedge (W=/tmp/earp/b15; R=/tmp/ears/s15/sal-head.rough.glb; F=/tmp/earp/sal_frames.json)
# the measures of rounds 7 and 8 again on /tmp/ears/s15/sal-head.{film,rough}.glb (ear_slits, ear_step, ear_dist, ear_tile_rows, ear_weld_before, hair_stretch, seat_man.sh stills, ear_place_sheet, ear_turn_sheet)
# C="--his /tmp/tripo/sal --frames $F --key sal.rough --pieceAt 6060,11009 --pieceRows 1320 --names 1193,1194,1195,1233 --px 512"
# python3 -B $T/ear_view_px.py $R $C --cam -0.14,-0.05,0.25 --fov 2.667 --at -0.0925,-0.0690,-0.0845 --json $W/wedge.s15.f34.json --out $W/wedge.s15.f34.png     (lobeR_f34 at 6x; --fov 16 --at -0.078,-0.052,-0.075 is his own view)
# S="--cam 0.00001,0.00997,1.76395 --pivot 0.00001,-0.00003,-0.07305 --fov 2.0"   (the seat; pivot 80 mm behind the eyes)
# python3 -B $T/ear_view_px.py $R $C $S --yaw 29.05 --pitch -0.85 --at -0.08651,-0.09546,-0.05993 --win 150,150,300,330 --json $W/wedge.s15.toDonnie.json
# python3 -B $T/ear_view_px.py $R $C $S --yaw -29.10 --pitch -1.70 --at -0.05749,-0.09591,-0.13838 --json $W/wedge.s15.toVince.json
# cp $W/rough.rb.npz $W/r2.npz   (rough.rb.npz = the piece read back from the bound file)
# python3 -B $T/ear_rim_under.py --ears $W/r2.npz --head $R --bound $W/rough.rb.npz --points "689:0.3,697:0.3,708:0.3,646:0.3,670:0.3" --json $W/r1.under.json
# python3 -B $T/ear_under_his.py --ears $W/r2.npz --his /tmp/tripo/sal --frames $F --key sal.rough --at -92.5,-69.0,-84.5 --r 14 --side 1 --json $W/r2.lobe.json
# python3 -B $T/ear_trial_copy.py $R $W/rough.rb.npz $W/r2.npz $W/t.r2.glb   (then the three ear_view_px lines, ear_slits both boxes, ear_dist, ear_weld_before on the trial)
# python3 -B $T/ear_hand_patch.py --hand /tmp/earp/hand/sal8/sal_ears.rough.his.npz --ears $W/r2.npz --bound $W/rough.rb.npz --head $R --goesMore "" --frames $F --key sal.rough --out /tmp/earp/hand/sal10
# python3 -B $T/ear_mark.py /tmp/ears/s15/sal-head.film.glb --pieceAt 34521,46546 --ears $W/film.rb.npz --still film.s15.earR.side.png --json film.s15.earR.seat.json --view side --marks "R-A:559:81,R-B:715:246,R-D:181:120" --frames $F --key sal.film --eye -0.00121,0.49560,0.21145 --r 22

# ROUND 10 (B1407 (5), B1415): the film piece widened at L-A. W=/tmp/earp/la; H=/tmp/ears/s16 (3b23e53a); bound piece /tmp/earp/b15/film.rb.npz; tile as bound /tmp/earp/out2/sal_ears.film
# d.py (scratch) -> d1.npz: 2688 to head point 7070's place, 853 and 912 onto Brandon's surface, the six rows re-pointed; d3 = rows 4676 (853,1303,912), 4677 (2688,1303,853); in4 = d3 with no[2688] = the head's normal at 7070
# python3 -B $T/ear_patch_bake.py --ears $W/in4/sal_ears.film.npz --rows 2318,4676,4677,4678,4679,4683,2248,2249,2250,2251,2252 --free 2688,1301,1303,1304 --start "2688:957:338,1301:970:347,1303:952:352" --his /tmp/tripo/sal --frames $F --key sal.film --tile /tmp/earp/out2/sal_ears.film --out $W/out4
# python3 -B $T/ear_trial_goes.py $H/sal-head.film.glb 13335,13336,13321 $W/tg.glb; python3 -B $T/ear_trial_copy.py $W/tg.glb /tmp/earp/b15/film.rb.npz $W/out4/sal_ears.film.npz $W/ta.glb
# python3 -B $T/ear_trial_pics.py $W/ta.glb 34521 $W/out4/sal_ears.film.npz /tmp/earp/out2/sal_ears.film $W/out4/sal_ears.film $W/t.d4.glb --bound /tmp/earp/b15/film.rb.npz
# the stills: EARVIEWS=... ONLY=earL sh $T/seat_man.sh sal film.d4 sal.film --file $W/t.d4.glb ; then
# python3 -B $T/ear_place_sheet.py /tmp/earp/st/sal earL --places "L-A:91.7:-7.2:-80.3" --tags his,film.s15,film.d4 --views side:rest,toDonnie:to_Donnie,toVince:to_Vince --frames $F --key sal.film --eye -0.00121,0.49560,0.21145 --zoom 6 --out sheet.jpg --json counts.json
# python3 -B $T/ear_still_rows.py $W/t.d4.glb /tmp/earp/st/sal earL --tag film.d4 --his his --place L-A:91.7:-7.2:-80.3 --views side,toDonnie,toVince --frames $F --key sal.film --eye -0.00121,0.49560,0.21145 --pieceAt 34521,46546 --pieceRows 4684 --json rows.json
# python3 -B $T/ear_hand_patch.py --hand /tmp/earp/hand/sal9/sal_ears.film.his.npz --ears $W/out4/sal_ears.film.npz --bound /tmp/earp/b15/film.rb.npz --head $H/sal-head.film.glb --goesMore 13335,13336,13321 --frames $F --key sal.film --out /tmp/earp/hand/sal11 --pictures $W/out4/sal_ears.film --picturesWas /tmp/earp/out2/sal_ears.film --standsAt 2688:7070
# read-backs (/tmp/earp/b19/rb.sh): the piece against the hand file, ear_slits both boxes, ear_dist, the three ear_view_px lines of ROUND 9 on the rough file
# Donnie's hairline: .tools/blender/blender -b --python $T/ear_seat.py -- --file <donnie-head.film.glb of 900b8e93> --frames pipeline/look/bench/donnie_hair/tripo/hair.on_head.frames.json --key donnie.film --eye -0.0012,0.51888,0.2268 --root 0,0,0.072 --out /tmp/earp/st/donnie --times 6 --seat 0.898,-0.02,0.857 --views rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85 --box -85,0,-40,85,120,60 --tag film.h1.brow
# python3 -B $T/still_whose.py <the same glb> /tmp/earp/st/donnie film.h1.brow toPlayer --frames <the same> --key donnie.film --eye -0.0012,0.51888,0.2268 --root 0,0,0.072 --win 300,260,1500,560 --out o.jpg --json o.json
# ROUND 11. W=/tmp/earp/lb; the bound piece /tmp/earp/b19/film.rb.npz (read back of 72a46aac)
# L-A f1: scratch f.py (rows 4677, 4680, 4681, 4682 on spare points 2689, 2690; head row 13340 idle) then ear_patch_bake.py on the four rows -> $W/out2; R-D: points moved along their normals (scratch gd.py: 2197 out 0.15, 2151 out 0.25) -> $W/h1.npz
# python3 -B $T/ear_trial_copy.py $W/t.f1.glb $W/out2/sal_ears.film.npz $W/h1.npz $W/t.h1.glb ; the stills ONLY=earL and ONLY=earR sh $T/seat_man.sh sal film.h1 sal.film --file $W/t.h1.glb ; ear_place_sheet.py, ear_still_rows.py, ear_slits.py (both boxes), ear_dist.py as in ROUND 10
# python3 -B $T/ear_hand_patch.py --hand /tmp/earp/hand/sal11/sal_ears.film.his.npz --ears $W/h1.npz --bound /tmp/earp/b19/film.rb.npz --head /tmp/ears/s19/sal-head.film.glb --goesMore 13340 --frames $F --key sal.film --out /tmp/earp/hand/sal13 --pictures $W/out2/sal_ears.film --picturesWas /tmp/earp/la/out4/sal_ears.film --standsAt 2690:7057
# the rough marks: ONLY=seat sh $T/seat_man.sh sal rough.s19 sal.rough --file /tmp/ears/s19/sal-head.rough.glb ; C="--frames $F --key sal.rough --eye -0.00121,0.49560,0.21145 --pieceAt 6060,11009 --pieceRows 1320"
# python3 -B $T/still_mark_px.py /tmp/ears/s19/sal-head.rough.glb /tmp/earp/st/sal texels --tile /tmp/earp/hand/sal7/sal_ears.rough.colour.png --tileAt 0,1024 --stills rough.s19.seat:rest,rough.s19.seat:toDonnie,rough.s19.seat:toVince $C --json o.json --out o.jpg   (and --stills rough.s19.earL:side,rough.s19.earR:side)
# python3 -B $T/still_mark_px.py /tmp/ears/s19/sal-head.rough.glb /tmp/earp/st/sal find --still rough.s19.seat:toVince --win 1140,900,1185,965 --top 60 $C --json o.json   (to Donnie: --win 300,960,390,1060)
# ROUND 12 (af597e9ef read back; the game's own shader)
# for t in film rough; do git show af597e9ef8bc41edaa4ab8ba3838d3909487e063:public/models/sal/sal-head.$t.glb > /tmp/ears/s20/sal-head.$t.glb; done
# read-back as ROUND 10's (piece against /tmp/earp/lb/h1.npz, head against /tmp/ears/s19), ear_slits.py both boxes 8 yaws, ear_dist.py, ear_view_px.py three views; stills ONLY=earL and ONLY=earR sh $T/seat_man.sh sal film.s20 sal.film --file /tmp/ears/s20/sal-head.film.glb
# python3 -B $T/ear_place_sheet.py /tmp/earp/st/sal earL --places "L-A:91.7:-7.2:-80.3" --tags his,film.s19,film.s20 --views side:rest,toDonnie:to_Donnie,toVince:to_Vince --frames $F --key sal.film --eye -0.00121,0.49560,0.21145 --zoom 4 --labels "Brandon's file|bound 72a46aac|bound af597e9ef (sal13)" --heading "..." --out sheet.jpg --json counts.json   (earR: --places "R-D:-86.0:1.4:-135.3,R-A:-96.8:5.6:-94.5,R-B:-94.3:-11.8:-78.2")
# python3 -B $T/still_mark_px.py /tmp/ears/s19/sal-head.film.glb /tmp/earp/st/sal find --frames $F --key sal.film --eye -0.00121,0.49560,0.21145 --pieceAt 34521,46546 --pieceRows 4684 --still film.s19.earL:toDonnie --win 295,175,322,210 --top 14
# python3 -B $T/still_mark_px.py /tmp/ears/s19/sal-head.rough.glb /tmp/earp/st/sal find $C --still rough.s19.seat:toVince --win 1150,910,1172,1022 --top 12 --bothSides 0   (and --bothSides 1)
# node pipeline/look/bench/donnie_hair/tools/game_still_look.mjs --join /tmp/join --man Sal --tier rough --head /tmp/ears/s20/sal-head.rough.glb --shots "rest:0,1.25,0.898:0,1.20,-0.859:9.6;toVince:-0.859,1.23,0:0,1.20,-0.859:9.6;toDonnie:0.859,1.23,0:0,1.20,-0.859:9.6;toVince6x:-0.859,1.23,0:0.117,1.20,-0.859:4.8;toDonnie6x:0.859,1.23,0:-0.123,1.20,-0.859:4.8" --out /tmp/earp/gl/sal20.rough   (the same on /tmp/ears/s19 as /tmp/earp/gl/sal.rough)
# node pipeline/look/bench/donnie_hair/tools/game_still.mjs --join /tmp/join --head /tmp/ears/d1/donnie-head.<tier>.glb --preset hand.whole --seed 42 --tier <film|rough> --format 1920x1080 --frame 2000 --place 0,1.25,0.898 --aim 0.999,1.345,-0.205 --fov 9.6 --out /tmp/earp/gs/donnie.<tier>.seat.3x.upper.png

# ROUND 13 (Dec 6, 4:31 to 4:58 AM MT). W=/tmp/earp/b20 (af597e9ef), /tmp/earp/b21 (2d1317672)
# a trial copy of the rough head with the ear tile of the normal picture flat: re-encode sal_normal_rough with box (0,512)-(512,832) = (128,128,255), a new bufferView, ear_glbio.save; then game_still_look.mjs --tier rough --shots "toVince:...;toDonnie:..." and px under 60 in windows (1380,500)-(1600,640) and (380,500)-(560,640)
# git clone --depth 1 --filter=blob:none --no-checkout --single-branch --branch agent/tripo-heads-in-game <origin> /tmp/join ; sparse-checkout (no cone): /*  !/pipeline/look/  !/audio/*/  !/out/ ; ln -s <repo>/node_modules /tmp/join/node_modules
# for t in film rough; do git show 2d1317672d25364b8ad93269967899ff13680e57:public/models/sal/sal-head.$t.glb > /tmp/ears/s21/sal-head.$t.glb; done ; the read-back of ROUND 12 again on them (geometry against sal13 and af597e9ef, ear_slits both boxes, ear_dist, the three ear_view_px lines, the stills ONLY=earL and ONLY=earR, ear_place_sheet)
# trial i1: the piece as read out of the bound film head with points 1654,1640,1634,1618,1675 moved out 0.15 mm along their normals -> i1.npz ; python3 -B $T/ear_trial_copy.py /tmp/ears/s20/sal-head.film.glb $W/film.rb.npz $W/i1.npz $W/t.i1.glb ; ONLY=earR sh $T/seat_man.sh sal film.i1 sal.film --file $W/t.i1.glb
# python3 -B $T/ear_place_sheet.py /tmp/earp/st/sal earR --places "R-D:-86.0:1.4:-135.3,R-A:-96.8:5.6:-94.5,R-B:-94.3:-11.8:-78.2" --tags his,film.s21,film.i1 --views side:rest,toDonnie:to_Donnie,toVince:to_Vince --frames $F --key sal.film --eye -0.00121,0.49560,0.21145 --zoom 4 --labels "Brandon's file|bound 2d1317672|trial i1 (not bound)" --heading "..." --out sheet.jpg --json counts.json
# python3 -B $T/ear_still_rows.py $W/t.i1.glb /tmp/earp/st/sal earR --tag film.i1 --his his --place R-A:-96.8:5.6:-94.5 --views side,toDonnie,toVince --frames $F --key sal.film --eye -0.00121,0.49560,0.21145 --pieceAt 34521,46546 --pieceRows 4748 --json rows.json
# python3 -B $T/ear_hand_patch.py --hand /tmp/earp/hand/sal13/sal_ears.film.his.npz --ears $W/i1.npz --bound /tmp/earp/b21/film.rb.npz --head /tmp/ears/s21/sal-head.film.glb --goesMore "" --frames $F --key sal.film --out /tmp/earp/hand/sal14
# node pipeline/look/bench/donnie_hair/tools/game_still_look.mjs --join /tmp/join --man Sal --tier film --head <glb> --shots "toDonnie6xTop:0.859,1.23,0:-0.123,1.25,-0.859:4.8" --out <stem>   (one shot a run on film: a second shot does not fit in 280 s)


# ROUND 14 (Donnie's rough lock tips; W=/tmp/earp/dl; D=pipeline/look/bench/donnie_hair/tripo)
# python3 -B $D/hair_tips.py /tmp/ears/d1/donnie-head.rough.glb --win -82,58,82,100 --levels 3 --cache $W/his.k8w.npz --out $W/t.a5.glb --patch $W/donnie_rough_tips.a5.patch.npz --json $W/donnie.rough.tips.a5.json --png $W/a5.png
#   (trial a6, not kept: the same with --down 1 --lift 0.2)
# .tools/blender/blender -b --python $T/ear_seat.py -- --file $W/t.a5.glb --frames $D/hair.on_head.frames.json --key donnie.rough --eye -0.0012,0.51888,0.2268 --root 0,0,0.072 --out /tmp/earp/st/donnie --times 6 --seat 0.898,-0.02,0.857 --views rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85 --box -85,0,-40,85,120,60 --tag rough.a5.brow
# python3 -B $T/still_whose.py $W/t.a5.glb /tmp/earp/st/donnie rough.a5.brow toPlayer --frames $D/hair.on_head.frames.json --key donnie.rough --eye -0.0012,0.51888,0.2268 --root 0,0,0.072 --win 300,260,1500,560 --hairPart 6 --out o.jpg --json o.json
# node pipeline/look/bench/donnie_hair/tools/game_still.mjs --join /tmp/join --head $W/t.a5.glb --preset hand.whole --seed 42 --tier rough --format 1920x1080 --frame 2000 --place 0,1.25,0.898 --aim 0.999,1.415,-0.205 --fov 4.8 --out o.png   (3x: --aim 0.999,1.345,-0.205 --fov 9.6)

# ROUND 15 (Donnie's rough lock tips in the game's own shader, three views; B1466 (6)). Not run by this script: command lines for the record.
# python3 -B ../tripo/his_arrays_glb.py --arrays /tmp/tripo/donnie --frames ../tripo/hair.on_head.frames.json --key donnie.rough --out /tmp/earp/g3/his.inframe.glb
# python3 -B ../tripo/hair_tips.py /tmp/ears/d1/donnie-head.rough.glb --win -56,58,56,100 --levels 3 --depth 1.5 --cache /tmp/earp/dl/his.k8n.npz --out /tmp/earp/dl/t.a10.glb --patch /tmp/earp/dl/donnie_rough_tips.a10.patch.npz --json /tmp/earp/dl/donnie_rough_tips.a10.json
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=/tmp/ears/d1/donnie-head.rough.glb,a5=/tmp/earp/dl/t.a5.glb,a10=/tmp/earp/dl/t.a10.glb --his /tmp/earp/g3/his.inframe.glb --aim 0.64,1.30,0.0 --fov 9.6 --out /tmp/earp/g3/r
# node ../tools/game_three_views.mjs ... the same with --aim 0.698,1.320,0.041 --fov 4.8 --out /tmp/earp/g3/x6
# python3 -B ../tools/three_views_count.py --dir /tmp/earp/g3/x6 --names bound,a10 --json proofs/donnie.r15.tips.a10.game6x.count.json --sheet proofs/donnie.r15.tips.a10.game6x.cells.jpg --shrink 2
# python3 -B ../tripo/hair_normal_texels.py /tmp/ears/d1/donnie-head.rough.glb --out /tmp/earp/dl/t.n1.glb   (and --all for n2)

# ROUND 16 (Sal's ears from the seat at the laugh; Donnie's blot, flat texels, Lab). Not run by this script: command lines for the record.
# python3 -B ../tools/sal_ear_rows.py ...   (merge 20's ear rows by place -> /tmp/earp/sl/m20.{rough,film}.earrows.json)
# node ../tools/game_sal_ear_px.mjs --root /tmp/join20 --tier rough --head /tmp/join20/public/assets/men/sal-head.rough.glb --earRows /tmp/earp/sl/m20.rough.earrows.json --zoom 6 --aimUp -0.03 --out /tmp/earp/sl/m20x6   (and film)
# python3 -B ../tools/sal_ear_px_count.py --dir /tmp/earp/sl/m20x6 --tiers rough,film --json proofs/sal.r16.merge20.laugh.seat6x.ear_px.json --sheet proofs/sal.r16.merge20.laugh.seat6x.ear_px.jpg
# python3 -B ../tripo/hair_normal_texels.py /tmp/ears/d1/donnie-head.rough.glb --clamp 0.85 --out /tmp/earp/dl/t.n4.glb --patch /tmp/earp/dl/donnie_rough_ntex.n4.patch.npz --json proofs/donnie.r16.ntex.n4.json
# python3 -B ../tripo/hair_normal_texels.py /tmp/ears/d1/donnie-head.film.glb --hairMesh hair --json proofs/donnie.r16.ntex.read.film.json
# python3 -B ../tools/seat_hair_lab.py --his /tmp/earp/g3/x6/his.rough.rest.png --stills bound=/tmp/earp/g3/x6/bound.rough.rest.png,a10=...,n1=...,n3=...,n4=...,n2=... --box 637,338,1115,706 --sheetStills bound,n4,n2 --json proofs/donnie.r16.hair_lab.game6x.rest.json --sheet proofs/donnie.r16.hair_lab.game6x.rest.jpg
# python3 -B ../tripo/hair_rows_under_his.py /tmp/ears/d1/donnie-head.rough.glb --rows 10148,9961,9962,10560,10537 --json proofs/donnie.r16.rows_under_his.bound.json
# python3 -B ../tripo/hair_point_normals.py /tmp/earp/dl/t.a10.glb --ref normal --least 30 --out /tmp/earp/dl/t.a11.glb --json proofs/donnie.r16.hair_normals.a11.json
# python3 -B ../tripo/hair_tips.py /tmp/ears/d1/donnie-head.film.glb --hairMesh hair --win -56,58,56,100 --json proofs/donnie.r16.film_tips.read.w56.json
# ROUND 16, second part (a11)
# python3 -B ../tripo/hair_lift_rows.py /tmp/earp/dl/t.a10.glb --out /tmp/earp/dl/t.a11s.glb --json proofs/donnie.r16.lift.a11s.splits.json
# python3 -B ../tripo/hair_lift_rows.py /tmp/earp/dl/t.a10.glb --putBack /tmp/ears/d1/donnie-head.rough.glb:4190,6362,4955,6466,4954,4957,4191,6359 --budget 0 --out /tmp/earp/dl/t.a11.glb --patch /tmp/earp/dl/donnie_rough_corner.a11.patch.npz --json proofs/donnie.r16.lift.a11.json
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads a11=/tmp/earp/dl/t.a11.glb,a11s=/tmp/earp/dl/t.a11s.glb --aim 0.698,1.320,0.041 --fov 4.8 --out /tmp/earp/g3/x6   (drawn under the names c2 and a11, then renamed with their records)
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=/tmp/ears/d1/donnie-head.rough.glb --noShadow --aim 0.698,1.320,0.041 --fov 4.8 --out /tmp/earp/g3/ns
# python3 -B ../tools/three_views_count.py --dir /tmp/earp/g3/x6 --names bound,a10,a11,a11s --json proofs/donnie.r16.lift.a11.game6x.count.json --sheet proofs/donnie.r16.lift.a11.game6x.cells.jpg --shrink 2
# python3 -B ../tools/seat_hair_lab.py --his /tmp/earp/g3/x6/his.rough.rest.png --stills bound=...,a10=...,a11=...,a11s=... --against bound --sheetStills bound,a11 --box 637,338,1115,706 --json proofs/donnie.r16.hair_lab.a11.game6x.rest.json --sheet proofs/donnie.r16.hair_lab.a11.game6x.rest.jpg
# git show 20cf7f34:public/assets/men/donnie-head.rough.glb > /tmp/ears/d2/donnie-head.rough.glb
# python3 -B ../tripo/hair_tips.py /tmp/ears/d2/donnie-head.rough.glb --win -56,58,56,100 --levels 3 --depth 1.5 --cache /tmp/earp/dl/his.k8n.npz --out /tmp/earp/d2/t.a10.glb --patch /tmp/earp/d2/donnie_rough_tips.a10.on20cf7f34.patch.npz --json proofs/donnie.r16.tips.a10.on20cf7f34.json
# python3 -B ../tripo/hair_lift_rows.py /tmp/earp/d2/t.a10.glb --putBack /tmp/ears/d2/donnie-head.rough.glb:4190,6362,4955,6466,4954,4957,4191,6359 --budget 0 --out /tmp/earp/d2/t.a11.glb --patch /tmp/earp/d2/donnie_rough_corner.a11.on20cf7f34.patch.npz --json proofs/donnie.r16.corner.a11.on20cf7f34.json
# ROUND 17
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=/tmp/ears/d1/donnie-head.rough.glb --noShadow --castRows 10148,10144 --aim 0.698,1.320,0.041 --fov 4.8 --out /tmp/earp/g3/ns2
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=/tmp/ears/d1/donnie-head.rough.glb --query donniehair=0 --aim 0.698,1.320,0.041 --fov 4.8 --out /tmp/earp/g3/dh0
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=/tmp/ears/d1/donnie-head.rough.glb --castRows 10148,10144,10010,9961 --views rest:0:0 --aim 0.698,1.320,0.041 --fov 4.8 --out /tmp/earp/g3/c17
# for v in rest toPlayer toSal: python3 -B ../tools/stills_differ.py --a /tmp/earp/g3/x6/bound.rough.$v.png --b /tmp/earp/g3/ns2/bound.rough.$v.png [--box row10148=1038,463,1117,559 --box row10144=921,485,1013,597] --json proofs/donnie.r17.noshadow.bound.game6x.$v.json
# python3 -B ../tools/stills_differ.py --a /tmp/earp/g3/x6/bound.rough.rest.png --b /tmp/earp/g3/dh0/bound.rough.rest.png --box row10148=1038,463,1117,559 --json proofs/donnie.r17.hairgrade_off.bound.game6x.rest.json
# python3 -B ../tools/seat_hair_lab.py --his /tmp/earp/g3/x6/his.rough.rest.png --stills bound=/tmp/earp/g3/x6/bound.rough.rest.png,hairGradeOff=/tmp/earp/g3/dh0/bound.rough.rest.png --sheetStills bound,hairGradeOff --box 637,338,1115,706 --json proofs/donnie.r17.hair_lab.hairgrade_off.game6x.rest.json --sheet proofs/donnie.r17.hair_lab.hairgrade_off.game6x.rest.jpg
# ROUND 17, second part
# python3 -B ../tripo/hair_point_normals.py /tmp/earp/dl/t.a11.glb --to facing --points 4329,4314,4371 --out /tmp/earp/dl/t.g2.glb --patch /tmp/earp/dl/donnie_rough_normals.g2.patch.npz --json proofs/donnie.r17.normals.g2.json
# python3 -B ../tripo/hair_point_normals.py /tmp/earp/dl/t.a11.glb --to facing --win -56,58,56,100 --least 30 --out /tmp/earp/dl/t.g1.glb --json proofs/donnie.r17.normals.g1.json        (g3: no --win)
# python3 -B ../tripo/hair_normal_texels.py /tmp/earp/dl/t.g2.glb --all --rows 10148 --out /tmp/earp/dl/t.g4.glb --patch /tmp/earp/dl/donnie_rough_ntex.g4.patch.npz --json proofs/donnie.r17.ntex.g4.json        (g5: on t.a11.glb)
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads g2=/tmp/earp/dl/t.g2.glb,g4=/tmp/earp/dl/t.g4.glb,g5=/tmp/earp/dl/t.g5.glb --castRows 10148 --aim 0.698,1.320,0.041 --fov 4.8 --out /tmp/earp/g3/x6
# python3 -B ../tools/three_views_count.py --dir /tmp/earp/g3/x6 --names bound,a11,g2,g1,g3 --json proofs/donnie.r17.normals.game6x.count.json --sheet proofs/donnie.r17.normals.game6x.cells.jpg --shrink 2        (ntex: bound,a11,g2,g4,g5; pairs a11,g4 and g2,g4)
# python3 -B ../tools/seat_hair_lab.py --his /tmp/earp/g3/x6/his.rough.rest.png --stills bound=...,a11=...,g2=...,g4=...,g5=... --against a11 --sheetStills a11,g4 --box 637,338,1115,706 --json proofs/donnie.r17.hair_lab.ntex.game6x.rest.json --sheet proofs/donnie.r17.hair_lab.ntex.game6x.rest.jpg
# git show 7b5cb475:public/assets/men/donnie-head.rough.glb > /tmp/ears/d3/donnie-head.rough.glb
# python3 -B ../tripo/hair_point_normals.py /tmp/ears/d3/donnie-head.rough.glb --to facing --points 4329,4314,4371 --out /tmp/earp/d3/t.g2.glb --patch /tmp/earp/d3/donnie_rough_normals.g2.on7b5cb475.patch.npz --json proofs/donnie.r17.normals.g2.on7b5cb475.json
# python3 -B ../tripo/hair_normal_texels.py /tmp/earp/d3/t.g2.glb --all --rows 10452 --out /tmp/earp/d3/t.g4.glb --patch /tmp/earp/d3/donnie_rough_ntex.g4.on7b5cb475.patch.npz --json proofs/donnie.r17.ntex.g4.on7b5cb475.json
# ROUND 17, third part
# python3 -B ../tripo/hair_point_normals.py /tmp/earp/dl/t.g4.glb --to his --points 4339,4298,4293 --out /tmp/earp/dl/t.h1.glb --json proofs/donnie.r17.normals.h1.json
# python3 -B ../tripo/hair_normal_texels.py /tmp/earp/dl/t.h1.glb --all --rows 10144 --out /tmp/earp/dl/t.h2.glb --json proofs/donnie.r17.ntex.h2.json
# node ../tools/game_three_views.mjs ... --heads h1=/tmp/earp/dl/t.h1.glb,h2=/tmp/earp/dl/t.h2.glb --castRows 10144 ... --out /tmp/earp/g3/x6 ; python3 -B ../tools/row_light.py proofs/donnie.r17.row_light.json
# git show 35d755ed:public/assets/men/donnie-head.rough.glb > /tmp/ears/d4/donnie-head.rough.glb
# python3 -B ../tripo/hair_normal_texels.py /tmp/earp/d3/t.g2.glb --all --rows 10452 --ease 2 --out /tmp/earp/d3/t.g4e.glb --patch /tmp/earp/d3/donnie_rough_ntex.g4e.on7b5cb475.patch.npz --json proofs/donnie.r17.ntex.g4e.on7b5cb475.json
# node ../tools/game_three_views.mjs ... --heads b7=/tmp/ears/d3/donnie-head.rough.glb,p4=/tmp/earp/d3/t.g4.glb,p4e=/tmp/earp/d3/t.g4e.glb --castRows 10452 ... --out /tmp/earp/g3/x6
# python3 -B ../tools/three_views_count.py --dir /tmp/earp/g3/x6 --names b7,p4,p4e --json proofs/donnie.r17.on7b5cb475.game6x.count.json --sheet proofs/donnie.r17.on7b5cb475.game6x.cells.jpg --shrink 2        (pairs b7,p4  b7,p4e  p4,p4e)
# python3 -B ../tools/seat_hair_lab.py --his .../his.rough.rest.png --stills b7=...,p4=...,p4e=... --against b7 --sheetStills p4,p4e --box 637,338,1115,706 --json proofs/donnie.r17.hair_lab.on7b5cb475.game6x.rest.json --sheet proofs/donnie.r17.hair_lab.on7b5cb475.game6x.rest.jpg
# ROUND 18
# python3 -B ../tools/tip_rows.py --still /tmp/earp/g3/x6/b7.rough.<view>.png --head /tmp/ears/d3/donnie-head.rough.glb --base /tmp/ears/d2/donnie-head.rough.glb --his /tmp/earp/g3/x6/his.rough.<view>.png [--crop ... --zoom ...] [--check /tmp/earp/g3/x6/p4.rough.<view>.png:10452] --json proofs/donnie.r18.tip_rows.b7.game6x.<view>.json --sheet proofs/donnie.r18.tip_rows.b7.game6x.<view>.jpg
# python3 -B ../tools/fringe_texels.py /tmp/ears/d4/donnie-head.rough.glb --json proofs/donnie.r18.fringe_texels.json
# node ../tools/game_three_views.mjs ... --heads bound=/tmp/ears/d4/donnie-head.rough.glb,g4=/tmp/earp/d4/t.g4.glb --his /tmp/earp/g3/his.inframe.glb --views rest:0:0,toPlayer:30.09:0.55 --fov 70 --aim 0,1.25,-0.88 --out /tmp/earp/g3/x1 ; the same with --fov 9.6 --aim 0.698,1.320,0.041 --out /tmp/earp/g3/x3
# python3 -B ../tools/three_views_count.py --dir /tmp/earp/g3/x1 --names bound,g4 --views rest,toPlayer --json proofs/donnie.r18.count.game1x.json ; the same on x3 -> donnie.r18.count.game3x.json
# python3 -B ../tools/seat_sheet.py --wide /tmp/earp/g3/x1 --near /tmp/earp/g3/x3 --names bound,g4 --head bound=/tmp/ears/d4/donnie-head.rough.glb,g4=/tmp/earp/d4/t.g4.glb --json proofs/donnie.r18.seat_sheet.json --sheet proofs/donnie.r18.seat_sheet.jpg
# python3 -B ../tools/tip_radius.py --head /tmp/ears/d4/donnie-head.rough.glb --json proofs/donnie.r18.tip_radius.json --sheet proofs/donnie.r18.tip_radius.jpg
# python3 -B ../tools/fringe_reduce.py cut --out /tmp/earp/fr/fringe_his.npz ; .tools/blender/blender -b --python pipeline/look/bench/donnie_hair/tools/fringe_reduce.py -- reduce --cut /tmp/earp/fr/fringe_his.npz --counts 250,500,1000,2000,4000,8000 --out /tmp/earp/fr/fringe_low
# python3 -B ../tools/fringe_reduce.py read --cut /tmp/earp/fr/fringe_his.npz --low /tmp/earp/fr/fringe_low --counts 250,500,1000,2000,4000,8000 --rough /tmp/ears/d4/donnie-head.rough.glb --json proofs/donnie.r18.fringe_reduce.json
# ROUND 19
# python3 -B ../tools/hair_gain_reckon.py --dir /tmp/earp/g3/x1 --name bound --head /tmp/ears/d4/donnie-head.rough.glb --json proofs/donnie.r19.hair_gain_reckon.game1x.json ; the same on x3 -> game3x.json
# ROUND 20 (G = node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=/tmp/ears/d4/donnie-head.rough.glb --his /tmp/earp/g3/his.inframe.glb --views rest:0:0,toPlayer:30.09:0.55 ; 1x = --fov 70 --aim 0,1.25,-0.88 ; 3x = --fov 9.6 --aim 0.698,1.320,0.041)
# G --paint colour -> p1_colour, p3_colour ; G --paint grey --query donniehair=0 -> p1_grey, p3_grey ; G --paint grey --grey 0.147 --query donniehair=0 [--noShadow] -> p1_dark, p3_dark [..--noShadow]
# G --hisShader (his only) with: --paint grey --grey 0.147 --query donniehair=0 -> s1_dark, s3_dark ; nothing -> s1_asdrawn, s3_asdrawn ; --paint grey --grey 0.5 --query donniehair=0 -> s1_mid, s3_mid (the bound stills copied in from p*_dark, x*, p*_grey)
# python3 -B ../tools/hair_gain_reckon.py --dir DIR --name bound --head /tmp/ears/d4/donnie-head.rough.glb --smooth 12 --json proofs/donnie.r20.<what>.game<1x|3x>.json   (x1, x3 -> asdrawn.smooth12; p*_colour -> colour_alone; s*_<dark|mid|asdrawn> -> <..>.his_under_heads_material; p* greys -> <..>.his_own_material)
# python3 -B ../tools/seat_sheet.py --wide /tmp/earp/g3/p1_colour --near /tmp/earp/g3/p3_colour --names bound --head bound=/tmp/ears/d4/donnie-head.rough.glb --title ... --json proofs/donnie.r20.colour.seat_1x_3x.json --sheet proofs/donnie.r20.colour.seat_1x_3x.jpg ; the same on s1_mid, s3_mid -> donnie.r20.grey_mid.his_under_heads_material.seat_1x_3x
# on /tmp/lt (4f7bc1d4e), heads laid=/tmp/ears/d5/donnie-head.rough.glb, 1x: --paint colour -> gain/colour ; --paint grey --grey 0.5 --query donniehair=0 -> gain/grey ; --his ... --hisShader --paint colour -> gain/hiscolour ; --query donniehair=0 and 0.25 -> gain/q0, gain/q0.25
# python3 -B ../tools/gain_lab.py --dir /tmp/earp/g3/gain --gains 0,0.25 --names tree,laid --head tree=/tmp/ears/lt/donnie-head.rough.glb,laid=/tmp/ears/d5/donnie-head.rough.glb --v1 /tmp/v1/V1.png --json proofs/donnie.r20.gain_lab.two_gains.game1x.json
# python3 -B ../tools/crown_ab.py --v1 /tmp/v1/V1.png --still "LABEL=STILL.png@/tmp/ears/d5/donnie-head.rough.glb" ... --hisStill "LABEL=STILL.png" ... --json proofs/donnie.r20.crown_ab.game1x.json --sheet proofs/donnie.r20.crown_ab.game1x.jpg
# ROUND 21 (B1571 (3)); H=/tmp/ears/d6/donnie-head.rough.glb (62dd2623 of 4331d1cb: git show 4331d1cb:public/assets/men/donnie-head.rough.glb), earlier on /tmp/ears/d4 (e52c5d67 of 35d755ed)
# python3 -B ../tools/hair_normal_bake.py --head $H --times 1 --out b1.glb --patch donnie.hair_normal.times1.on_62dd2623.npz --json proofs/donnie.r21.bake.times1.on_62dd2623.json   (--sigma 0.9 -> b1s)
# python3 -B ../tools/hair_normal_bake.py --head $H --times 2 --nearest --out b2n.glb --patch donnie.hair_normal.times2.on_62dd2623.npz --json proofs/donnie.r21.bake.times2.nearest.on_62dd2623.json   (without --nearest -> b2)
# node pipeline/look/bench/donnie_hair/tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=$H,b1=b1.glb,b2n=b2n.glb --his /tmp/earp/g3/his.inframe.glb --hisShader --views rest:0:0,toPlayer:30.09:0.55 --paint grey --grey 0.147 --query donniehair=0 --fov 9.6 --aim 0.698,1.320,0.041 --out DIR3 ; --fov 70 --aim 0,1.25,-0.88 --out DIR1   (the his stills were drawn once in round 20 and copied in)
# python3 -B ../tools/hair_gain_reckon.py --dir DIR --name <bound|b1|b2n> --head $H --smooth 12 --json proofs/donnie.r21.<name>.on_62dd2623.grey_dark.game<3x|1x>.json   (on d4: proofs/donnie.r21.<bound|b1|b1s|b2|b2n>.grey_dark.game<3x|1x>.json)
# python3 -B ../tools/bake_sheet.py --dir DIR3 --names bound,b1,b2n --counts name=json,... --box 1000,150,1480,560 --views rest --gain 2 --title ... --sheet proofs/donnie.r21.bake.crown.rest.game3x.jpg ; toPlayer box 800,150,1280,560 ; 1x: --dir DIR1 --box 1530,385,1880,715 (rest), 1480,395,1790,695 (toPlayer) --gain 1 --zoom 2 -> proofs/donnie.r21.bake.head.<view>.game1x.jpg
# ROUND 21, second part (B1571 (4), Vince's hairline); V=/tmp/vh (git show 57d1c55d:pipeline/heads/vince/tripo/built/vince-head.<film|rough>.glb)
# .tools/blender/blender -b --python $T/ear_seat.py -- <--hisArrays /tmp/tripo/vince --hisLeastY 0.05 --key vince.film | --file $V/vince-head.<tier>.glb --key vince.<tier>> --frames pipeline/look/bench/donnie_hair/tripo/hair.on_head.frames.json --eye 0.0,0.6083,0.2166 --root 0,0,0.10773 --out $V/st --times 6 --views rest:0:0 --box -100,55,-45,100,150,100 --tag <his|film|rough>.<seat|front> --seat <-0.898,-0.05,0.859 | 0,-0.05,1.244>
# python3 -B ../tools/cells_sheet.py --cells "Brandon's file=$V/st/his.front.rest.png,film ...=$V/st/film.front.rest.png,rough ...=$V/st/rough.front.rest.png" --shrink 2 --crop 560,180,1360,620 --title ... --title2 ... --sheet proofs/vince.r21.hairline.pair.front.jpg   (seat: --crop 620,330,1420,770)
# python3 -B ../tools/picture_stretch.py --head $V/vince-head.<tier>.glb --box -100,80,-40,100,160,100 --rows $V/w/<tier>.streak.npz --json proofs/vince.r21.hairline.picture_stretch.<tier>.json
# python3 -B ../tools/streak_colour.py --head $V/vince-head.<tier>.glb --rows $V/w/<tier>.streak.npz --his /tmp/tripo/vince --frames ../tripo/hair.on_head.frames.json --key vince.<tier> --kind <0|2> --json proofs/vince.r21.hairline.streak_colour.<tier>.kind<0|2>.json
# python3 -B ../tools/streak_colour.py --head $V/vince-head.<tier>.glb --box -100,80,-40,100,160,100 --his ... --kind <1|0> --json proofs/vince.r21.hairline.<skin|hair>_rows_colour.<tier>.json

# ROUND 21, third part: Vince's hairline, the mend as a patch (B1571 (4)); V=/tmp/vh (files of 57d1c55d), one Blender job at a time
# python3 -B ../tools/hairline_island.py --head $V/vince-head.film.glb --his /tmp/tripo/vince --frames ../tripo/hair.on_head.frames.json --key vince.film --box -100,80,-40,100,160,100 --times 2 --texelsAMm 1.5 --margin 4 --soft 1 --out $V/w/film.s2.glb --patch $V/w/vince.hairline_island.film.on_09ce94e7.npz --json proofs/vince.r21.hairline_island.film.json
# python3 -B ../tools/hairline_island.py --head $V/vince-head.rough.glb --his /tmp/tripo/vince --frames ../tripo/hair.on_head.frames.json --key vince.rough --box -100,80,-40,100,160,100 --times 2 --ratio 4 --texelsAMm 0.9 --margin 3 --soft 1 --out $V/w/rough.r4.glb --patch $V/w/vince.hairline_island.rough.on_7f4bc93d.npz --json proofs/vince.r21.hairline_island.rough.json
# python3 -B ../tools/picture_stretch.py --head $V/w/<film.s2|rough.r4>.glb --box -100,80,-40,100,160,100 --times 4 --json proofs/vince.r21.hairline_island.picture_stretch.<tier>.json
# .tools/blender/blender -b --python $T/ear_seat.py -- --file $V/w/<trial>.glb --key vince.<tier> --frames $D/hair.on_head.frames.json --eye 0.0,0.6083,0.2166 --root 0,0,0.10773 --out $V/st --times 6 --views rest:0:0 --box -100,55,-45,100,150,100 --tag <trial>.<front|seat> --seat <0,-0.05,1.244 | -0.898,-0.05,0.859>
# python3 -B ../tools/cells_sheet.py --cells "Brandon's file=$V/st/his.<v>.rest.png,<tier> of 57d1c55d as bound=$V/st/<tier>.<v>.rest.png,<tier> trial with the patch (bench copy)=$V/st/<trial>.<v>.rest.png" --shrink 2 --crop <560,180,1360,620 | 620,330,1420,770> --title ... --title2 ... --sheet proofs/vince.r21.hairline_island.<tier>.<v>.jpg

# ROUND 21, fourth part: the pale band on Donnie's fringe blade at 6x (B1565 (7)); H=/tmp/ears/d6/donnie-head.rough.glb (62dd2623 of 4331d1cb), G=/tmp/earp/g3
# python3 -B ../tools/hairline_island.py --head $H --rows 10452 --colour own --texelsAMm 0.9 --margin 2 --vacated --keepShapes --out /tmp/earp/pb/i3.glb --patch /tmp/earp/pb/donnie.blade_island.on_62dd2623.npz --json proofs/donnie.r21.blade_island.json
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads bound=$H,isl=/tmp/earp/pb/i3.glb --his $G/his.inframe.glb --aim 0.698,1.320,0.041 --fov 4.8 --views rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85 --out $G/pc
# node ../tools/game_three_views.mjs --root /tmp/join --tier rough --heads d6=$H,i3=/tmp/earp/pb/i3.glb --aim 0.827,1.335,0 --fov 4.8 --views rest:0:0 --out $G/pb       (the head builder's aim)
# python3 -B ../tools/three_views_count.py --dir $G/pc --names bound,isl --views rest,toPlayer,toSal --json proofs/donnie.r21.blade_island.game6x.count.json
# python3 -B ../tools/blade_band.py --stills bound=$G/pc/bound.rough.<view>.png,isl=$G/pc/isl.rough.<view>.png --heads bound=$H,isl=/tmp/earp/pb/i3.glb --row 10452 --json proofs/donnie.r21.blade_band.game6x.<view>.json
# python3 -B ../tools/cells_sheet.py --cells "his=$G/pc/his.rough.<view>.png,bound=$G/pc/bound.rough.<view>.png,trial=$G/pc/isl.rough.<view>.png" --shrink 2 --crop <881,244,1266,710 | 958,251,1343,570 | 686,234,1069,710> --title ... --sheet proofs/donnie.r21.blade_island.game6x.<view>.jpg     (his aim: bound=$G/pb/d6.rough.rest.png,trial=$G/pb/i3.rough.rest.png --crop 73,364,468,765 -> ...rest.his_aim.jpg)
# python3 -B ../tools/row_ring_texels.py --head $H --row 10452 --before /tmp/ears/d4/donnie-head.rough.glb --json proofs/donnie.r21.blade_ring_texels.json

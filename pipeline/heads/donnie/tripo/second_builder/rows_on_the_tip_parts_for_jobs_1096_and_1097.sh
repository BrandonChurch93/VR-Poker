#!/bin/bash
# rows_on_the_tip_parts_for_jobs_1096_and_1097.sh PART [PART ...] (second builder; B5910 (2), Dec 10): reads, no build, no head file
# changed. On the tip's tree /tmp/w/j3 (bfa3d3fa), the standing pair by --head, one draw a drawer. Job 1094 found that the rows' tools
# neck_probe.mjs, game_three_views.mjs and ring_still.mjs with a face do not reach the scene on the tip's ROUGH page; here the rough
# draws go by my copies that name the root at every place (second_builder/*_root_named_at_every_place.mjs and
# ring_still_root_named_flat_by_bit_planes.mjs); film goes by the rows' own tools. PARTS:
#   corner       corner's black, rough: neck_probe copy (you+widestSpeech; the tool hands the look's turn 24.39,2.66,5.7 itself), corner_black.py
#   ear.DR       pale rim, wedge and dash, rough at rest: game_three_views copy (the tool sets the head's turn itself), his file beside
#   laughr.DR    rough laugh lids (laughPeakA62f, look held, 26.3 and 13.3) by my still tool; lid_edge.py, lid_edge_lamp_left_out.py
#   laughf.DR    film laugh lids by ring_still.mjs (as job 1094 drew gl)
#   held.DR      held look lids, both tiers, by ring_still.mjs (as job 1094 drew gl)
#   named.DR     far eye, the NAMED film file, seat_pair.mjs
#   cards.DR     the look at his cards and the shut eye, both tiers (film: seat_pair.mjs; rough: its copy), then lid_page_rows.py
# DR is gl or ss. Nothing is laid into any json of the folder. Disk printed before each browser run; none under 2,000 MB.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b10; W=/dev/shm/rr3/t8; L=$G/${JOBLOG:-jobparts}.log; J=/tmp/w/j3
mkdir -p $G $W; cd $D || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
echo "parts $* start $(mt) free $(free) MB" >> $L
RO=/dev/shm/t/w7.rough.glb; FI=/dev/shm/t/w7.film.glb; NM=/dev/shm/t/named.film.glb
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1280,720"
readlid() { k=$1; tier=$2
  for r in lid_edge lid_edge_lamp_left_out; do python3 -B $r.py $W/n.$k.png $W/wb.$k.png --mark-report $W/wb.$tier.json --step 1.3 --report $G/$k.$r.json > $G/$k.$r.txt 2>&1; say "$k $r exit $?"; done; }
old() { n=$1; tier=$2; head=$3; fov=$4; dr=$5; shift 5; ok $n || return
  xvfb-run -a node ring_still.mjs --root $J --tier $tier --head $head --out $W/$n.png $SEAT --fov $fov "$@" --drawer $dr --port 4634 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
mine() { n=$1; head=$2; fov=$3; dr=$4; ok $n || return
  xvfb-run -a node $S/ring_still_root_named_flat_by_bit_planes.mjs --root $J --tier rough --head $head --out $W/$n.png $SEAT --fov $fov --face laughPeakA62f --shapes "$LAUGH" --drawer $dr --port 4641 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
for part in "$@"; do p=${part%%.*}; dr=${part#*.}; DRW=swiftshader; X=; [ "$dr" = gl ] && DRW=gl && X="xvfb-run -a"
  case $p in
  corner) ok corner && { R=$W/corner; rm -rf $R; mkdir -p $R
    ( cd $J && node $S/neck_probe_root_named_at_every_place.mjs --root $J --tier rough --head $RO --out $R --aim 0.827,1.26,0 --fov 26.3 \
        --looks '{"you":[24.39,2.66,5.7]}' --faces '{"widestSpeech":{"viseme_aa":1,"jawOpen":0.749}}' \
        --stills you+widestSpeech --dumps --dumps-of-stills-only --port 4641 > $W/corner.probe.log 2>&1 < /dev/null ); say "corner neck_probe copy exit $?"
    python3 -B corner_black.py $R/dump.rough you+widestSpeech $R/*.rough.you+widestSpeech.png --rows 2918,2919,2920 --bag 8721:9163 --skin 0:7519 --report $G/corner.rough.json > $G/corner.txt 2>&1; say "corner corner_black exit $?"; } ;;
  ear) for q in lit grey; do Y=(); [ $q = grey ] && Y=(--paint grey); n=ear.$dr.$q; ok $n || continue
      xvfb-run -a node $S/game_three_views_root_named_at_every_place.mjs --root $J --tier rough --heads file=$RO --his /tmp/tripo/his.inframe.glb --hisShader --views rest:0:0 --cams x3:26.3:0.698:1.320:0.041 --format 1920,1080 --drawer $DRW --port 4621 "${Y[@]}" --out $W/$n > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"
    done
    python3 -B pale_rim_at_the_hairs_foot.py --draws "$dr:$W/ear.$dr.lit:$W/ear.$dr.grey" --out $G/pale_rim.$dr.json > $G/pale_rim.$dr.txt 2>&1; say "pale_rim $dr exit $?"
    python3 -B wedge_and_dash_px.py --draws "$dr:$W/ear.$dr.lit" --out $G/wedge.$dr.json > $G/wedge.$dr.txt 2>&1; say "wedge $dr exit $?" ;;
  laughr) for fov in 26.3 13.3; do k=laugh.rough.${fov%%.*}.$dr; mine n.$k $RO $fov $dr; mine wb.$k $W/wb.rough.glb $fov $dr; readlid $k rough; done ;;
  laughf) for fov in 26.3 13.3; do k=laugh.film.${fov%%.*}.$dr; old n.$k film $FI $fov $dr --face laughPeakA62f --shapes "$LAUGH"; old wb.$k film $W/wb.film.glb $fov $dr --face laughPeakA62f --shapes "$LAUGH"; readlid $k film; done ;;
  held) for tier in rough film; do h=$RO; [ $tier = film ] && h=$FI; k=held.$tier.26.$dr; old n.$k $tier $h 26.3 $dr; old wb.$k $tier $W/wb.$tier.glb 26.3 $dr; readlid $k $tier; done ;;
  named) n=named.$dr; ok $n && { $X node seat_pair.mjs --drawer $DRW --root $J --tier film --port 4631 --out $W/$n --heads named=$NM --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"
    python3 -B $S/far_eye_dark_one_draw_by_the_rows_own_rule.py --box 496,381,512,396 --out $G/fe.rule.named.$dr.json tip.$dr.named=$W/$n/named.film.rest.png tip.$dr.standing=/dev/shm/rr3/t7/tip.$dr/standing.film.rest.png >> $L 2>&1 || say "$n reader failed"; } ;;
  cards) for tier in rough film; do h=$RO; tool=$S/seat_pair_root_named_at_every_place.mjs; [ $tier = film ] && h=$FI && tool=seat_pair.mjs
      n=cards.$tier.$dr; ok $n && { $X node $tool --drawer $DRW --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W/wb.$tier.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
      n=blink.$tier.$dr; ok $n && { $X node $tool --drawer $DRW --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W/wb.$tier.glb --eyes-at-rest --faces '{"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
      python3 -B lid_page_rows.py --tier $tier --mark-report $W/wb.$tier.json --held $W/n.held.$tier.26.$dr.png,$W/wb.held.$tier.26.$dr.png --cards $W/cards.$tier.$dr/named.$tier.rest.png,$W/cards.$tier.$dr/wb.$tier.rest.png --blink $W/blink.$tier.$dr/named.$tier.blink.png,$W/blink.$tier.$dr/wb.$tier.blink.png --out $G/pagerows.$dr.json > $G/pagerows.$tier.$dr.txt 2>&1; say "pagerows $tier $dr exit $?"
    done ;;
  *) say "no part $part" ;;
  esac; say "PART $part done"
done
rm -rf $D/__pycache__ $D/from_the_hairs_builder/__pycache__ $S/__pycache__
say "trees: j3 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; parts $* done"

#!/bin/bash
# job 1099 (second builder; after B5910 (2), (3)): a read, no build, no head file changed.
# My own tree's page /tmp/w/j2 (3ee7ed37), the standing pair by --heads/--head, one gl draw: the held look (26.3), the look at his
# cards and the shut eye, rough and film, by the rows' own tools (ring_still.mjs, seat_pair.mjs), then lid_page_rows.py and
# lid_edge_lamp_left_out.py: so that the tip's gl cells of B5910 stand beside my tree's gl cells (my tree's record is one drawer).
# The marked counting copies are those of job 1094 (the same head bytes). Stills in /dev/shm/rr3/t9, reports in /dev/shm/g/b11.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b11; W=/dev/shm/rr3/t9; L=$G/job1099.log; J=/tmp/w/j2; W8=/dev/shm/rr3/t8
mkdir -p $G $W; cd $D || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
echo "start $(mt) free $(free) MB; page $(git -C $J rev-parse --short=8 HEAD), $(git -C $J status --short | wc -l) files differing" >> $L
RO=/dev/shm/t/w7.rough.glb; FI=/dev/shm/t/w7.film.glb
for t in rough film; do cp $W8/wb.$t.glb $W8/wb.$t.json $W/; done
sha256sum $RO $FI $W/wb.rough.glb $W/wb.film.glb | cut -c1-8,65- >> $L
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1280,720"
old() { n=$1; tier=$2; head=$3; ok $n || return
  xvfb-run -a node ring_still.mjs --root $J --tier $tier --head $head --out $W/$n.png $SEAT --fov 26.3 --drawer gl --port 4634 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
for tier in rough film; do h=$RO; [ $tier = film ] && h=$FI
  k=held.$tier.26.gl; old n.$k $tier $h; old wb.$k $tier $W/wb.$tier.glb
  n=cards.$tier.gl; ok $n && { xvfb-run -a node seat_pair.mjs --drawer gl --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W/wb.$tier.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
  n=blink.$tier.gl; ok $n && { xvfb-run -a node seat_pair.mjs --drawer gl --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W/wb.$tier.glb --eyes-at-rest --faces '{"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
  python3 -B lid_page_rows.py --tier $tier --mark-report $W/wb.$tier.json --held $W/n.held.$tier.26.gl.png,$W/wb.held.$tier.26.gl.png --cards $W/cards.$tier.gl/named.$tier.rest.png,$W/cards.$tier.gl/wb.$tier.rest.png --blink $W/blink.$tier.gl/named.$tier.blink.png,$W/blink.$tier.gl/wb.$tier.blink.png --out $G/pagerows.gl.json > $G/pagerows.$tier.gl.txt 2>&1; say "pagerows $tier gl exit $?"
  python3 -B lid_edge_lamp_left_out.py $W/cards.$tier.gl/named.$tier.rest.png $W/cards.$tier.gl/wb.$tier.rest.png --mark-report $W/wb.$tier.json --step 1.3 --report $G/cards.$tier.26.gl.lid_edge_lamp_left_out.json > $G/cards.$tier.26.gl.lid_edge_lamp_left_out.txt 2>&1; say "cards $tier lamp left out exit $?"
done
rm -rf $D/__pycache__ $S/__pycache__
say "trees: j2 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"

#!/bin/bash
# B5863 (2) and (3), by ring_still_that_names_the_root_on_any_tip.mjs, drawer gl. No head file changed.
# (2) Donnie at rest and at the laugh's peak, close (the light's closeup: place 0,1.32,0.85, aim 0.999,1.255,-0.205, 6.0 degrees, 640 by
#     640, look on the camera) and from the seat (place 0,1.25,0.898, aim 0.827,1.26,0, 26.3 degrees, 1600 by 900, look on the seat's
#     eye), both tiers: on the joined tip (tree j3, bfa3d3fa, ITS OWN pair, no --head) and the same eight of the standing pair (rough
#     0ede6f9a, film ecafd11e) on my own tree j2 (3ee7ed375). The laugh's peak: the peak's shapes laid on top of the idle body, read anew
#     on the tip by the pushed probe laugh_peak.sh (j3); for j2 the shapes job 1080 read there (/dev/shm/g/b5/laughpeak.shapes.json).
#     Then the px that differ, tip against own tree, eight pairs, by stills_px_that_differ_with_their_places.py: counts and boxes, no bar.
# (3) On the tip, from the seat at 26.3 (3x of the game's 70), both tiers, the laugh's peak drawn again in flat part colours (--flat),
#     with the idle body and with the body's own laugh (--action laugh, 176 ticks in of 476).
# Scratch stills, not a proof, sent to no one, not in git.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b6; W=/dev/shm/rr3/t2; rm -rf $W; mkdir -p $G $W; L=$G/main.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
free() { df -m / | awk 'NR==2{print $4}'; }
[ "$(free)" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
say "disk before $(free) MB"
bash $D/laugh_peak.sh /tmp/w/j3 $G/laughpeak.j3.txt > $G/laughpeak.j3.print.txt 2>&1; say "probe j3: $(tail -1 $G/laughpeak.j3.print.txt | cut -c1-120)"
SH3=$(python3 - <<'PY'
import json,re
t=re.sub(r'\x1b\[[0-9;]*m','',open('/dev/shm/g/b6/laughpeak.j3.txt').read())
for l in t.split('\n'):
    i=l.find('LAUGHPEAK ')
    if i<0: continue
    d=json.loads(l[l.index('{',i):])
    if d['open']==1:
        print(json.dumps({k:v for k,v in d['peak']['shapes'].items() if not k.startswith('eyeLook') and v},separators=(',',':'))); break
PY
)
[ -n "$SH3" ] || { say "no peak read on j3"; exit 1; }
echo "$SH3" > $G/laughpeak.j3.shapes.json; SH2=$(cat /dev/shm/g/b5/laughpeak.shapes.json)
say "peak shapes j3 the same as j2: $([ "$SH3" = "$SH2" ] && echo yes || echo no)"
T=$S/ring_still_that_names_the_root_on_any_tip.mjs
CLOSE="--place 0,1.32,0.85 --aim 0.999,1.255,-0.205 --fov 6.0 --px 640,640 --look 0,1.32,0.85"; SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 26.3 --px 1600,900 --look 0,1.25,0.898"
one() { n=$1; shift; [ "$(free)" -ge 2000 ] || { say "$n not drawn: under 2,000 MB"; return; }; xvfb-run -a node $T "$@" --drawer gl --port 4641 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
P=()
for tier in rough film; do for v in close seat; do [ $v = close ] && V=$CLOSE || V=$SEAT
  one tip.$tier.$v.rest --root /tmp/w/j3 --tier $tier $V
  one own.$tier.$v.rest --root /tmp/w/j2 --tier $tier --head /dev/shm/t/w7.$tier.glb $V
  one tip.$tier.$v.laugh --root /tmp/w/j3 --tier $tier $V --face laughpeak --shapes "$SH3" $([ $v = seat ] && echo --flat)
  one own.$tier.$v.laugh --root /tmp/w/j2 --tier $tier --head /dev/shm/t/w7.$tier.glb $V --face laughpeak --shapes "$SH2"
  for st in rest laugh; do P+=(--pair $tier.$v.$st.tip_against_own=$W/tip.$tier.$v.$st.png,$W/own.$tier.$v.$st.png); done
done; done
python3 -B $S/stills_px_that_differ_with_their_places.py "${P[@]}" --out $G/main.px.json > $G/main.px.log 2>&1; say "px exit $?"
for tier in rough film; do one tip.$tier.seat.bodylaugh --root /tmp/w/j3 --tier $tier $SEAT --action laugh --acted 176 --lasts 476 --face laughpeak --shapes "$SH3" --flat; done
rm -rf $S/__pycache__
say "trees: j2 $(cd /tmp/w/j2 && git status --short | wc -l) j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; disk after $(free) MB"
say "done"

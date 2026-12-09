#!/bin/bash
# trial_chain_4_the_chin.sh [TIER ..] (second builder): a chain for trial_pair_in_a_private_copy_of_the_folder_2.sh (the
# one whose view holds a scratch /dev/shm/rr3). The chin's rows on the page, read as the landings read them, on the pair that
# lies in the folder (inside the view: the COPY). For each tier:
#   neck_probe.mjs on the page tree /tmp/w/j2, the eight poses (widest speech and the laugh's peak; no look, cards, you,
#     down), twice: put on the bones and dumped (chin.TIER), then each pose drawn and dumped (chind.TIER), into /dev/shm/rr3/chn
#   chin_before_neck.py on the first dump, 26.3 and 70, --into chin_before_the_body_on_the_page.json
#   chin_px_by_part.py on the drawn dump with frames 99, 119, 128, 171 of the clone's public/faces/A6.79.json laid, 26.3 and
#     70, --out chin_px_at_line_A6.79_TIER.json
# then the tier's two dumps are removed but their dump.meta.json (they are large). It judges nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/chn; O=/tmp/rr/chin; L=/tmp/rr/chain4.log.txt; mkdir -p $R $O
say() { echo "$1 $(date -u +%T)" >> $L; }
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
P=widestSpeech,laughPeak,cards+widestSpeech,cards+laughPeak,you+widestSpeech,you+laughPeak,down+widestSpeech,down+laughPeak
say "chain 4 tiers ${@:-film rough} on rough $(sha256sum $D/donnie-head.rough.glb | cut -c1-8) film $(sha256sum $D/donnie-head.film.glb | cut -c1-8)"
for t in ${@:-film rough}; do
  for k in "chin:--dumps-without-stills" "chind:--dumps-of-stills-only"; do n=${k%%:*}
    ( cd /tmp/w/j2 && node $D/neck_probe.mjs --root /tmp/w/j2 --tier $t --head $D/donnie-head.$t.glb --out $R/$n.$t --aim 0.827,1.26,0 \
      --looks '{"you":[24.39,2.66,5.7],"sal":[-20.64,0.6,0],"cards":[0,28,0],"down":[0,33.44,0]}' \
      --faces "{\"widestSpeech\":{\"viseme_aa\":1,\"jawOpen\":0.749},\"laughPeak\":$LAUGH}" \
      --stills $P --dumps ${k#*:} --port 4641 > $R/$n.$t.log 2>&1 < /dev/null )
    say "$n.$t dump exit $? j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
  done
  cd $D || exit 1
  python3 -B chin_before_neck.py --dump $R/chin.$t/dump.$t --glb donnie-head.$t.glb --poses $P --fovs 26.3,70 --report $O/before.$t.report.json --into chin_before_the_body_on_the_page.json > $O/before.$t.log 2>&1; say "chin_before_neck $t exit $?"
  python3 -B chin_px_by_part.py --tier $t --dump $R/chind.$t/dump.$t --glb donnie-head.$t.glb --line /home/user/workspace/VR-Poker/public/faces/A6.79.json --frames 99,119,128,171 --fovs 26.3,70 --out chin_px_at_line_A6.79_$t.json > $O/line.$t.log 2>&1; say "chin_px_by_part $t exit $?"
  for n in chin chind; do cp $R/$n.$t/dump.$t/dump.meta.json $O/$n.$t.dump.meta.json 2>/dev/null; rm -rf $R/$n.$t/dump.$t; done
  rm -rf __pycache__
done
say "chain 4 done"

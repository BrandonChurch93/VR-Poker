#!/usr/bin/env bash
# scratch: batch.sh <letter=share> ...  runs the committed tools on /tmp/vh/fl/sh/s<share>
cd /home/user/workspace/VR-Poker; T=pipeline/heads/vince/tripo; N=$(git rev-parse --short=8 HEAD); M=/tmp/vh/mail155; D=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
for a in "$@"; do L=${a%%=*}; S=${a##*=}; P=/tmp/vh/fl/sh/s$S; W=$PWD/out/work/vince_tripo/$N
  FAR_FRAME_WORK=$W/far_$L bash $T/far_frame.sh /tmp/vh/join $P 2 3998 $M/far_frame.$N.$L.record.json $M/far_frame.$N.$L.jpg 768,461 > /tmp/vh/fl/sh/far_$L.log 2>&1
  LIP_CREST_WORK=$W/lit_$L bash $T/lip_crest_lit.sh /tmp/vh/join $D $P $M/lip_crest_lit.$N.$L.record.json > /tmp/vh/fl/sh/lit_$L.log 2>&1
  python3 -B $T/opening_px.py $W/lit_$L $M/opening_px.$N.$L.record.json > /tmp/vh/fl/sh/open_$L.log 2>&1
  if [ $S != 2 ]; then REST_DIFF_WORK=$W/rest_$L bash $T/rest_diff.sh /tmp/vh/join $D /tmp/vh/fl/sh/s2 $P $M/rest_diff.$N.$L.jpg $M/rest_diff.$N.$L.record.json > /tmp/vh/fl/sh/rest_$L.log 2>&1; fi
  rm -rf $T/__pycache__
  echo "$L" >> /tmp/vh/fl/sh/done_list
done
echo done > /tmp/vh/fl/sh/done_batch

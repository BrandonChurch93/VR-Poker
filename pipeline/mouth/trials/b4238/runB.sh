#!/bin/bash
# runB.sh: build.sh's own steps for Sal, the recipe and tools of 4a051640f (trial 1), over the head pair of a60d195ec (agent/sal-b4199-speech-corner-and-lip-crest; B4200),
# written to /tmp/fitS1/B/out with the reports in /tmp/fitS1/pipeline/mouth/built.
set -euo pipefail
from=a60d195ec9ea3e26da6fed01f1bc08bd35e704ce; here=/tmp/fitS1/pipeline/mouth; W=/home/user/workspace/VR-Poker; mkdir -p /tmp/fitS1/in /tmp/fitS1/B/out
python3 $here/make_piece.py $here/built > /dev/null
for tier in rough film; do
  git -C $W show $from:public/assets/men/sal-head.$tier.glb > /tmp/fitS1/in/sal-head.$tier.glb
  /tmp/mi/guard.sh
  python3 $here/fit_mouth_first.py --man sal --tier $tier --in /tmp/fitS1/in/sal-head.$tier.glb --out /tmp/fitS1/B/out/sal-head.$tier.glb --report /tmp/fitS1/B/sal.$tier.json --from $from > /tmp/fitS1/fit.$tier.log 2>&1 && echo "fit $tier rc 0 $(date +%T)" || echo "fit $tier FAILED rc $? $(date +%T)"
  echo "sal $tier: $(sha256sum /tmp/fitS1/B/out/sal-head.$tier.glb | cut -c1-64) $(stat -c %s /tmp/fitS1/B/out/sal-head.$tier.glb) B"
done
touch /tmp/fitS1/doneB

#!/bin/bash
# runB.sh: build.sh's own steps for Sal, the recipe and tools of 4a051640f (trial 1), over the head pair of a60d195ec (agent/sal-b4199-speech-corner-and-lip-crest; B4200),
# written to /tmp/fitS2/HF/out with the reports in /tmp/fitS2/pipeline/mouth/built.
set -euo pipefail
from=7396dda57a3dfc869c8a2149048277dad556570c; here=/tmp/fitS2/pipeline/mouth; W=/home/user/workspace/VR-Poker; mkdir -p /tmp/fitS2/in /tmp/fitS2/HF/out
python3 $here/make_piece.py $here/built > /dev/null
for tier in rough film; do
  git -C $W show $from:public/assets/men/sal-head.$tier.glb > /tmp/fitS2/in/sal-head.$tier.glb
  /tmp/mi/guard.sh
  python3 $here/fit_mouth_first.py --man sal --tier $tier --in /tmp/fitS2/in/sal-head.$tier.glb --out /tmp/fitS2/HF/out/sal-head.$tier.glb --report /tmp/fitS2/HF/sal.$tier.json --from $from > /tmp/fitS2/fitHF.$tier.log 2>&1 && echo "fit $tier rc 0 $(date +%T)" || echo "fit $tier FAILED rc $? $(date +%T)"
  echo "sal $tier: $(sha256sum /tmp/fitS2/HF/out/sal-head.$tier.glb | cut -c1-64) $(stat -c %s /tmp/fitS2/HF/out/sal-head.$tier.glb) B"
done
touch /tmp/fitS2/doneHF

#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salfit.sh <head's commit>: B3333, Sal's head pair of that commit (already written to /tmp/salN/in) with the mouth's inside fitted as fit/sal.json says (L4, fitB),
# by build.sh's own two lines, into /tmp/salN/out; first the control: b776c2a7d's rough fitted by today's tool, whose blob must be c5af93eaa's 5912e508.
cd /home/user/workspace/VR-Poker; here=pipeline/mouth; H=$1
python3 $here/fit_mouth.py --man sal --tier rough --in /tmp/salN/ctl/in.rough.glb --out /tmp/salN/ctl/out.rough.glb --report /tmp/salN/ctl/sal.rough.json --from b776c2a7d9c89db56b6d8ea9a34ce73fcb5597ba > /tmp/salN/ctl/log 2>&1 || echo FAILED control
echo "control rough blob $(git hash-object /tmp/salN/ctl/out.rough.glb | cut -c1-8) (c5af93eaa's: 5912e508)"
for tier in film rough; do
  python3 $here/fit_mouth.py --man sal --tier $tier --in /tmp/salN/in/sal-head.$tier.glb --out /tmp/salN/out/sal-head.$tier.glb --report /tmp/salN/out/sal.$tier.json --from $H > /tmp/salN/out/fit.$tier.log 2>&1 || echo FAILED $tier
  echo "sal $tier: blob $(git hash-object /tmp/salN/out/sal-head.$tier.glb | cut -c1-8) sha256 $(sha256sum /tmp/salN/out/sal-head.$tier.glb | cut -c1-64) $(stat -c %s /tmp/salN/out/sal-head.$tier.glb) B"
done

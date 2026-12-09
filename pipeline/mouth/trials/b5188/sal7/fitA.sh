#!/bin/bash
# B5188 (7), way A, a SCRATCH read: the tool patched in /dev/shm/wtsal alone (the old sal_laughLowerRow goes out with the old inside), the fit over the landed pair.
cd /dev/shm/wtsal || exit 1
for t in film rough; do
  echo "$t start $(date +%T) load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') MB"
  PYTHONDONTWRITEBYTECODE=1 python3 pipeline/mouth/fit_mouth_first.py --man sal --tier $t --in /dev/shm/mi/sal7/landed.$t.glb --out /dev/shm/mi/sal7/A.$t.glb --report /dev/shm/mi/sal7/A.$t.json --from e6e3f29d8f539410bb0c638b17ff86de4d10ab18 > /dev/shm/mi/sal7/A.$t.log 2>&1
  echo "$t exit $? $(date +%T) $(sha256sum /dev/shm/mi/sal7/A.$t.glb 2>/dev/null | cut -c1-16) $(stat -c %s /dev/shm/mi/sal7/A.$t.glb 2>/dev/null) B"
done
echo d > /dev/shm/mi/sal7/fitA.done

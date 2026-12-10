#!/bin/bash
# ride_sum.sh: B5558 (4), a SUM, no make, no file of the head written: the stick's ride with the lower jaw at five shares (the file's own
# extras.rideM.jawOpen of the toothpick's node times q; q 1 is the file as placed), on each tier with that tier's own ride, at the placed rest place
# (tag p) and at the make's rest place s 11, d 4.25, t -2 (tag m). The five rows of the copy of tests/faces.head.vince.test.ts (zz_stick_sum.diff.txt).
# The copy of the test is laid in the game's tree for the runs and removed after. Nothing may run beside it.
set -u; cd /tmp/vh/game
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
cp tests/faces.head.vince.test.ts tests/zz_stick_sum.test.ts && patch -s tests/zz_stick_sum.test.ts < /tmp/vh/stick/zz_stick_sum.diff.txt || exit 8
cd /tmp/vh/stick
for q in 0 0.25 0.5 0.75 1; do for tier in film rough; do for base in p m; do
J=$(python3 -B -c "
import json,struct
b=open('/tmp/vh/game/public/assets/men/vince-head.$tier.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
r=[nd for nd in j['nodes'] if nd.get('name')=='toothpick'][0]['extras']['rideM']['jawOpen']
mv={'p':[0,0,0],'m':[-4.0307,5.961,-3.8783]}['$base']
print(json.dumps({'move':mv,'ride':{'jawOpen':[($q-1)*v*1000 for v in r[:3]]}}))")
./run1.sh r.$base.q$q.$tier "$J"; done; done; done
rm -f /tmp/vh/game/tests/zz_stick_sum.test.ts; cd /tmp/vh/game; echo "tree after: $(git status --porcelain | tr '\n' ' ')"

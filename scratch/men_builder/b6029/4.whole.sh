#!/bin/bash
cd /home/user/workspace/VR-Poker
W=out/work/men/b6029
{ echo "start $(TZ=America/Boise date)"; echo "disk: $(df -BM --output=avail . | tail -1)"; npx tsc --noEmit -p . ; echo "tsc exit $?"; echo "end $(TZ=America/Boise date)"; } > $W/4.tsc.txt 2>&1
for n in lookbound sip; do
  O=$W/4.whole.$n.raw.txt
  { echo "start $(TZ=America/Boise date)"; echo "HEAD $(git rev-parse HEAD) with the change of B6029 (4) in the working tree"; echo "disk before: $(df -BM --output=avail . | tail -1)"; } > $O
  NO_COLOR=1 npx vitest run --project unit tests/men.$n.test.ts >> $O 2>&1
  echo "exit $?" >> $O
  { echo "end $(TZ=America/Boise date)"; echo "disk after: $(df -BM --output=avail . | tail -1)"; } >> $O
done
touch $W/4.whole.done

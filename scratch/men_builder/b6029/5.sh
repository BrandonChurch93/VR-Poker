#!/bin/bash
cd /home/user/workspace/VR-Poker
W=out/work/men/b6029
{ echo "start $(TZ=America/Boise date)"; echo "disk before: $(df -BM --output=avail . | tail -1)"; echo "HEAD $(git rev-parse HEAD); man.ts $(sha256sum src/scenes/vince/built/man.ts | cut -c1-64) (hold out, working tree alone)"; } > $W/5.rows.hold_out.raw.txt
NO_COLOR=1 npx vitest run --project unit tests/men.joinread.test.ts -t "seed (1|5|7|1988), his whole night" >> $W/5.rows.hold_out.raw.txt 2>&1
echo "exit $?" >> $W/5.rows.hold_out.raw.txt
{ echo "end $(TZ=America/Boise date)"; echo "disk after: $(df -BM --output=avail . | tail -1)"; } >> $W/5.rows.hold_out.raw.txt
touch $W/5.done

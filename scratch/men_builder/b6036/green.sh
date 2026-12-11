#!/bin/bash
cd /home/user/workspace/VR-Poker
W=out/work/men/b6036
{ echo "start $(TZ=America/Boise date)"; echo "disk: $(df -BM --output=avail . | tail -1)"; npx tsc --noEmit -p . ; echo "tsc exit $?"; echo "end $(TZ=America/Boise date)"; } > $W/tsc.txt 2>&1
run() { # name, file, pattern or empty
  O=$W/$1.raw.txt
  { echo "start $(TZ=America/Boise date)"; echo "HEAD $(git rev-parse HEAD) with the changes of B6036 (4), (5) in the working tree"; echo "disk before: $(df -BM --output=avail . | tail -1)"; } > $O
  if [ -n "$3" ]; then NO_COLOR=1 npx vitest run --project unit $2 -t "$3" >> $O 2>&1; else NO_COLOR=1 npx vitest run --project unit $2 >> $O 2>&1; fi
  echo "exit $?" >> $O
  { echo "end $(TZ=America/Boise date)"; echo "disk after: $(df -BM --output=avail . | tail -1)"; } >> $O
  echo "$1 done $(TZ=America/Boise date +%T)" >> $W/green.progress.txt
}
python3 $W/copies.py > $W/copies.txt 2>&1
cp tests/zz_b6036_six.test.ts $W/zz_b6036_six.test.ts.txt; cp tests/zz_b6036_nine.test.ts $W/zz_b6036_nine.test.ts.txt
run copy.six tests/zz_b6036_six.test.ts "Vince's own release is the eight"
run copy.nine tests/zz_b6036_nine.test.ts "each of Vince's two sips"
rm -f tests/zz_b6036_six.test.ts tests/zz_b6036_nine.test.ts
run after.lookbound tests/men.lookbound.test.ts ""
run after.pacestep tests/men.pacestep.test.ts ""
run after.headcost tests/men.headcost.test.ts ""
run after.siprelease tests/men.siprelease.test.ts ""
run after.sip tests/men.sip.test.ts ""
run after.headturn tests/men.headturn.test.ts ""
touch $W/green.done

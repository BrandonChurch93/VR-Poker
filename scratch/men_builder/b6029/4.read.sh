#!/bin/bash
# $1 = before | after. Makes the two scratch copies from the files as they stand, reads each row alone, removes the copies.
cd /home/user/workspace/VR-Poker
W=out/work/men/b6029
O=$W/4.$1.raw.txt
{ echo "start $(TZ=America/Boise date)"; echo "HEAD $(git rev-parse HEAD)"; } > $O
for n in lookbound sip; do
  if [ $n = lookbound ]; then t="Vince: 8 drawn steps ending 2 before the grab"; else t="Vince's own ease on the minus side (B2120 (3))"; fi
  python3 $W/4.copy.py tests/men.$n.test.ts tests/zz_b6029_$n.test.ts "$t" >> $O
  cp tests/zz_b6029_$n.test.ts $W/zz_b6029_$n.$1.test.ts.txt
  echo "disk before $n: $(df -BM --output=avail . | tail -1)" >> $O
  if [ $n = lookbound ]; then p="Vince: 8 drawn steps ending 2 before the grab"; else p="Vince's own ease on the minus side"; fi
  NO_COLOR=1 npx vitest run --project unit tests/zz_b6029_$n.test.ts -t "$p" >> $O 2>&1
  echo "exit $? ($n)" >> $O
  rm -f tests/zz_b6029_$n.test.ts
done
{ echo "end $(TZ=America/Boise date)"; echo "disk after: $(df -BM --output=avail . | tail -1)"; echo "git status lines: $(git status --short | wc -l)"; } >> $O
touch $W/4.$1.done

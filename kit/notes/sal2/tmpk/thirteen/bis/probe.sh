#!/bin/bash
# one read of the collar page's rough rows on the tree checked out; 0 = tick 124 right <= 80, 1 = over, 125 = no reading
cd /home/user/workspace/vr
s=$(git rev-parse --short=9 HEAD)
o=/tmp/k/thirteen/bis/$s.log
pkill -f chrome-headless-shell 2>/dev/null
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.collar.browser.test.ts -t "rough: tie knot|B1712 \(6\)" > $o 2>&1
line=$(sed 's/\x1b\[[0-9;]*m//g' $o | grep -a -o "MEASURED B1712(6) rough.*" | head -1 | cut -c1-200)
r=$(echo "$line" | sed -n 's/.*t124(left=[0-9]*, right=\([0-9]*\).*/\1/p')
echo "$s $(git log -1 --format=%s | cut -c1-90) :: $line :: r=$r" >> /tmp/k/thirteen/bis/all.txt
sleep 10
[ -z "$r" ] && exit 125
[ "$r" -le 80 ] && exit 0
exit 1

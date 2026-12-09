#!/bin/sh
# made files after Sal's scene's cap at 36 mm, in the side tree, on the sha in /tmp/MC.sha
while [ ! -f /tmp/three_bis.done ]; do sleep 5; done
cd /tmp/wt/bis || exit 9
O=/tmp/made_cap.log; : > $O; rm -f /tmp/made_cap.done
[ -z "$(git status --short)" ] || { echo "bis dirty" > /tmp/made_cap.done; exit 7; }
git checkout -q --detach $(cat /tmp/MC.sha) || { echo "checkout failed" > /tmp/made_cap.done; exit 8; }
S=$(TZ=America/Boise date +%H:%M:%S)
echo "free MB $(df -m / | tail -1 | awk '{print $4}')" >> $O
echo "== sal:cap" >> $O; npm run sal:cap >> $O 2>&1; echo "rc $?" >> $O
echo "== sal:places" >> $O; FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npm run sal:places >> $O 2>&1; echo "rc $?" >> $O
echo "== portraits" >> $O; node tools/render-portraits.mjs >> $O 2>&1; echo "rc $?" >> $O
if [ -n "$(git status --short public/assets/ui/portraits.json)" ] && [ -z "$(git diff -U0 public/assets/ui/portraits.json | grep -E '^[-+][^-+]' | grep -v renderedAt)" ]; then git checkout -q -- public/assets/ui/portraits.json; echo "portraits.json: renderedAt alone, put back" >> $O; fi
echo "== laugh strip" >> $O; python3 pipeline/mouth/laugh_strip.py public/assets/men pipeline/mouth/built/sal.laughstrip.json >> $O 2>&1; echo "rc $?" >> $O
echo "== status" >> $O; git status --short >> $O
git status --short > /tmp/made_cap.status
git diff --binary > /tmp/made_cap.patch
for f in public/assets/men/sal-body.rough.glb; do echo "$f sha256 $(sha256sum $f | cut -c1-64)" >> $O; done
a=$(git status --short references/approved | wc -l); ok=$(cd references/approved && sha256sum -c MANIFEST.sha256 2>/dev/null | grep -c OK)
echo "approved status $a, OK $ok" >> $O
git checkout -q -- . ; echo "after put back: status $(git status --short | wc -l)" >> $O
echo "began $S ended $(TZ=America/Boise date +%H:%M:%S) on $(git rev-parse HEAD)" > /tmp/made_cap.done

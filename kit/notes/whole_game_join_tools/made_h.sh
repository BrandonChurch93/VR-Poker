#!/bin/sh
# made files made again by command on the checked-out tip of the line after the upper tip (B1222 (2)); commits what tracked files changed.
cd /home/user/workspace/VR-Poker || exit 9; [ -z "$(git status --short)" ] || git checkout -q -- .
git checkout -q --detach $(cat /tmp/RH.sha) || exit 8
O=/tmp/made_h.log; : > $O; S=$(TZ=America/Boise date +%H:%M:%S); rm -f /tmp/made_h.done
echo "tip $(git rev-parse HEAD) status before: $(git status --short | wc -l)" >> $O
AUD=$(find audio -type f 2>/dev/null | wc -l); echo "audio files on disk: $AUD" >> $O; if [ "$AUD" = 0 ]; then echo "STOP: no audio on disk" >> $O; echo "STOPPED no audio on $(git rev-parse HEAD)" > /tmp/made_h.done; exit 7; fi
( npx tsx src/scenes/men/siplooks.tool.ts --tier film --write > /tmp/made_h_siplooks.log 2>&1; echo $? > /tmp/made_h_sl.rc ) & SLP=$!
echo "== faces all" >> $O; node pipeline/faces/faces.mjs --all >> $O 2>&1; echo "rc $?" >> $O
echo "== faces check" >> $O; node pipeline/faces/faces.mjs check >> $O 2>&1; echo "rc $?" >> $O
echo "== sound:played" >> $O; npm run sound:played >> $O 2>&1; echo "rc $?" >> $O
echo "== portraits" >> $O; node tools/render-portraits.mjs >> $O 2>&1; echo "rc $?" >> $O
echo "== sal:places" >> $O; FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npm run sal:places >> $O 2>&1; echo "rc $?" >> $O
echo "== men:holds" >> $O; npm run men:holds >> $O 2>&1; echo "rc $?" >> $O
echo "== holds check" >> $O; npx tsx src/scenes/men/holds.tool.ts --check >> $O 2>&1; echo "rc $?" >> $O
echo "== sal:roughcloth" >> $O; npm run sal:roughcloth >> $O 2>&1; echo "rc $?" >> $O
echo "== parts:made" >> $O; npm run parts:made >> $O 2>&1; echo "rc $?" >> $O
echo "== sipyaw write" >> $O; npx tsx src/scenes/men/sipyaw.tool.ts --write >> /tmp/made_h_sipyaw.log 2>&1; echo "rc $?" >> $O
echo "== sipyaw check" >> $O; npx tsx src/scenes/men/sipyaw.tool.ts --check >> /tmp/made_h_sipyaw.log 2>&1; echo "rc $?" >> $O
echo "== headtable write" >> $O; npx tsx src/scenes/men/headtable.tool.ts >> $O 2>&1; echo "rc $?" >> $O
echo "== headtable check" >> $O; npx tsx src/scenes/men/headtable.tool.ts --check >> $O 2>&1; echo "rc $?" >> $O
wait $SLP; echo "== siplooks write (begun first, beside the other commands): rc $(cat /tmp/made_h_sl.rc)" >> $O
if [ -z "$(git status --short | grep -v 'public/assets/ui/portraits.json')" ] && [ -z "$(git diff -U0 public/assets/ui/portraits.json | grep -E '^[-+][^-+]' | grep -v renderedAt)" ]; then git checkout -q -- public/assets/ui/portraits.json; echo "portraits.json: only render times differed, put back" >> $O; fi
if [ -n "$(git status --short public/assets/ui/portraits.json)" ] && [ -z "$(git diff -U0 public/assets/ui/portraits.json | grep -E '^[-+][^-+]' | grep -v renderedAt)" ]; then git checkout -q -- public/assets/ui/portraits.json; echo "portraits.json: only render times differed, put back (other files changed)" >> $O; fi
echo "== sal:headsteps" >> $O; npm run sal:headsteps >> $O 2>&1; echo "rc $?" >> $O
echo "== sal:cap" >> $O; npm run sal:cap >> $O 2>&1; echo "rc $?" >> $O
if [ -n "$(git status --short public/assets/ui/portraits.json)" ] && [ -z "$(git diff -U0 public/assets/ui/portraits.json | grep -E '^[-+][^-+]' | grep -v renderedAt)" ]; then git checkout -q -- public/assets/ui/portraits.json; echo "portraits.json: only render times differed, put back" >> $O; fi
echo "== sound gate" >> $O; node pipeline/sound/sound.mjs gate > /tmp/made_h_soundgate.log 2>&1; echo "rc $?" >> $O
echo "== played check" >> $O; node src/sound/testing/played.mjs --check >> $O 2>&1; echo "rc $?" >> $O
echo "== status" >> $O; git status --short >> $O
git status --short > /tmp/made_h.status
a=$(git status --short references/approved | wc -l); ok=$(cd references/approved && sha256sum -c MANIFEST.sha256 2>/dev/null | grep -c OK)
echo "approved status $a, OK $ok" >> $O
echo "began $S ended $(TZ=America/Boise date +%H:%M:%S) on $(git rev-parse HEAD)" > /tmp/made_h.done
git diff --binary > /tmp/made_h.patch; git status --short > /tmp/made_h.status2
git checkout -q -- . ; echo "after put back: status $(git status --short | wc -l)" >> $O

#!/bin/sh
# made files made again by command on the checked-out tip of the line after the upper tip (B1222 (2)); commits what tracked files changed.
cd /tmp/wt/bis || exit 9
O=/tmp/made_r.log; : > $O
echo "tip $(git rev-parse HEAD) status before: $(git status --short | wc -l)" >> $O
( npx tsx src/scenes/men/siplooks.tool.ts --tier film --write > /tmp/made_r_siplooks.log 2>&1; echo $? > /tmp/made_r_sl.rc ) & SLP=$!
echo "== faces fetch" >> $O; node pipeline/faces/faces.mjs fetch >> $O 2>&1; echo "rc $?" >> $O
echo "== faces all" >> $O; node pipeline/faces/faces.mjs --all >> $O 2>&1; echo "rc $?" >> $O
echo "== faces check" >> $O; node pipeline/faces/faces.mjs check >> $O 2>&1; echo "rc $?" >> $O
echo "== portraits" >> $O; node tools/render-portraits.mjs >> $O 2>&1; echo "rc $?" >> $O
echo "== sal:places" >> $O; FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npm run sal:places >> $O 2>&1; echo "rc $?" >> $O
echo "== men:holds" >> $O; npm run men:holds >> $O 2>&1; echo "rc $?" >> $O
echo "== holds check" >> $O; npx tsx src/scenes/men/holds.tool.ts --check >> $O 2>&1; echo "rc $?" >> $O
echo "== sal:roughcloth" >> $O; npm run sal:roughcloth >> $O 2>&1; echo "rc $?" >> $O
echo "== parts:made" >> $O; npm run parts:made >> $O 2>&1; echo "rc $?" >> $O
echo "== sipyaw write" >> $O; npx tsx src/scenes/men/sipyaw.tool.ts --write >> /tmp/made_r_sipyaw.log 2>&1; echo "rc $?" >> $O
echo "== sipyaw check" >> $O; npx tsx src/scenes/men/sipyaw.tool.ts --check >> /tmp/made_r_sipyaw.log 2>&1; echo "rc $?" >> $O
wait $SLP; echo "== siplooks write (begun first, beside the other commands): rc $(cat /tmp/made_r_sl.rc)" >> $O
if [ -z "$(git status --short | grep -v 'public/assets/ui/portraits.json')" ] && [ -z "$(git diff -U0 public/assets/ui/portraits.json | grep -E '^[-+][^-+]' | grep -v renderedAt)" ]; then git checkout -q -- public/assets/ui/portraits.json; echo "portraits.json: only render times differed, put back" >> $O; fi
if [ -n "$(git status --short public/assets/ui/portraits.json)" ] && [ -z "$(git diff -U0 public/assets/ui/portraits.json | grep -E '^[-+][^-+]' | grep -v renderedAt)" ]; then git checkout -q -- public/assets/ui/portraits.json; echo "portraits.json: only render times differed, put back (other files changed)" >> $O; fi
echo "== status" >> $O; git status --short >> $O
git status --short > /tmp/made_r.status
a=$(git status --short references/approved | wc -l); ok=$(cd references/approved && sha256sum -c MANIFEST.sha256 2>/dev/null | grep -c OK)
echo "approved status $a, OK $ok" >> $O
echo "STOPPED BEFORE COMMIT: the joiner reads the status and commits by hand" >> $O

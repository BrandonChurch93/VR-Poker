#!/usr/bin/env bash
# seat.sh <name> <folder with the pair>: tsc and tests/faces.head.vince.test.ts whole, with the pair laid over the merge in /tmp/vh/join and the faces' owner's seatEyeInHead
# (the difference c833bf2b..5d14bb45 of src/faces, his branch agent/faces-b3851-seat-eye) laid as a patch; the tree is put back after. A look for the lead's B4232; no gate. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; P=$2; L=/tmp/vh/rr/seat.$N; cd "$G"; rm -f $L.done
git status --porcelain | grep -v node_modules > $L.before
cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
cp "$P/fit_head.json" pipeline/heads/vince/tripo/built/fit_head.json
cp /home/user/workspace/VR-Poker/tests/faces.head.vince.test.ts tests/faces.head.vince.test.ts
git apply /tmp/vh/rr/seat_eye.patch; echo "patch $?" > $L.result
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb src/faces/names.ts src/faces/index.ts > $L.blobs
s=$(date +%s); npx tsc --noEmit -p . > $L.tsc.log 2>&1; echo "tsc $? in $(( $(date +%s) - s )) s" >> $L.result
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" >> $L.result
git checkout -q -- public tests pipeline src 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done

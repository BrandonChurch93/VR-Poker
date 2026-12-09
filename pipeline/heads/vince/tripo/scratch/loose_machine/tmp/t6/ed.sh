#!/bin/bash
set -u
J=/tmp/vh/join; O=/tmp/vh/t6/ed; P=/tmp/vh/t6/pair
cd $J || exit 9
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb || exit 8
git checkout -q --detach 8f02ff39abe2471ee0ecea7be8af4dc1f7c0f053 || exit 7
cp $P/vince-head.film.glb $P/vince-head.rough.glb public/assets/men/
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > $O/blobs
npx vitest run tests/faces.eye-disc-drawn.test.ts > $O/log 2>&1; echo $? > $O/exit
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
git checkout -q --detach 06199b4e5f4381e22c0ea5642d7374509c2456ea; echo back $? > $O/back

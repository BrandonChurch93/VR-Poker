#!/bin/bash
# reads the faces' owner's drawn eye-disc row on two pairs, on a scratch tree at his commit; changes nothing of his
set -u
J=/tmp/vh/join; R=/home/user/workspace/VR-Poker; O=/tmp/vh/ed
cd $J || exit 9
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb || exit 8
git checkout -q --detach 8f02ff39abe2471ee0ecea7be8af4dc1f7c0f053 || exit 7
for P in c6730e3f90d91e9ad46af777a87c7090f3388fb2 138bdeccbadb97a7b3f13af499be8271463dd1c5; do
  git -C $R show $P:pipeline/heads/vince/tripo/built/vince-head.film.glb > public/assets/men/vince-head.film.glb
  git -C $R show $P:pipeline/heads/vince/tripo/built/vince-head.rough.glb > public/assets/men/vince-head.rough.glb
  git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > $O/${P:0:8}.blobs
  npx vitest run tests/faces.eye-disc-drawn.test.ts > $O/${P:0:8}.log 2>&1; echo $? > $O/${P:0:8}.exit
done
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
git checkout -q --detach 06199b4e5f4381e22c0ea5642d7374509c2456ea; echo back $? > $O/back

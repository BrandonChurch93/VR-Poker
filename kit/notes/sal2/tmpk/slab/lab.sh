# lab.sh <name> [json]: mend + yields on a copy of fc467e20's bodies, then the row's counts
cd /home/user/workspace/vr
n=$1; rm -rf /tmp/k/slab/$n && mkdir -p /tmp/k/slab/$n && cp ${BASE:-/tmp/k/vest/g_fc}/sal-body.film.glb ${BASE:-/tmp/k/vest/g_fc}/sal-body.rough.glb /tmp/k/slab/$n/
export FACES_BODY_DIR=/tmp/k/slab/$n FACES_HEAD_DIR=public/assets/men
SAL_FACING="${2:-{\}}" npx tsx scripts/mend-sal-shirt-facing.mts 2>&1 | tail -4 | sed 's/.*laid/laid/; s/; sal_.*//' 
npx tsx scripts/add-sal-collar-yield.mts 2>&1 | rg "Error|error" | head -5
npx vitest run tests/scene.sal.shirt-under.test.ts 2>&1 | rg "MEASURED" | sed 's/.*B2257(4) //; s/ of 640x480//; s/box x [0-9.]* y [0-9.]*; //; s/through=0, //; s/skin=0, other=0, //' | rg -v "tier" | cut -c1-200

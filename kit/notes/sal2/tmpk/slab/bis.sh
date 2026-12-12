# bis.sh <sha>: the tree of <sha> checked out in place (detached), the collar page file alone, the stills at ticks 0, 58, 124 with his turns; then back to my branch
cd /home/user/workspace/vr
s=$1; o=/tmp/k/bis/$s; mkdir -p $o
git checkout -q --detach $s || { echo "BIS_EXIT=checkout"; exit 1; }
git log -1 --format='%h %s' | cut -c1-120
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.collar.browser.test.ts > $o/collar.log 2>&1
rg -a -o "MEASURED B1626 (rough|film) pixels.*|MEASURED B1712\(6\).*|Tests .*" $o/collar.log | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-240
sleep 10
node /tmp/k/b2280/draw.mjs $o/stills ${2:-rough,film} > $o/draw.log 2>&1
grep -a -c "turns" $o/draw.log
git checkout -q agent/sal2-shirt-under
git status --short | head -5
echo BIS_EXIT=0

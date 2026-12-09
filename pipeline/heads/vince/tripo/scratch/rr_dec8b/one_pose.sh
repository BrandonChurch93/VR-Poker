#!/usr/bin/env bash
# one_pose.sh <name> <offset x,y,z in m> <turn about z in degrees> [<commit whose change of src/faces is laid on first>]: the toothpick's five rows of tests/faces.head.vince.test.ts on both tiers
# with the faces' owner's pose written by hand into src/faces/names.ts of the merge in /tmp/vh/join (the placed pair as that tree holds it),
# the tree put back after. A look for the faces' owner: no gate, nothing committed, no file of src/faces changed on any branch.
set -u; G=/tmp/vh/join; N=$1; L=/tmp/vh/rr/pose.$N; cd "$G"; rm -f $L.done
git status --porcelain | grep -v node_modules > $L.before
IFS=, read x y z <<< "$2"
if [ -n "${4:-}" ]; then git -C /home/user/workspace/VR-Poker show "$4" -- src/faces | git apply - 2> $L.apply; echo "apply $?" >> $L.apply; fi
sed -i -E "s|^  Vince: \{ offsetM: \[[^]]*\], turnZRad: \([^)]*\) / 180 \},|  Vince: { offsetM: [$x, $y, $z], turnZRad: ($3 * Math.PI) / 180 },|" src/faces/names.ts
grep -n "^  Vince: { offsetM" src/faces/names.ts > $L.pose
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "toothpick" > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > $L.result
git checkout -q -- src public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done

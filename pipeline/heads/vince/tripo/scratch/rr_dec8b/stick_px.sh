#!/usr/bin/env bash
# stick_px.sh <name> <x,y,z in mm> <turn about z in degrees>: the faces' owner's two px counts (lit stick px on the upper teeth, lighter px in the slits between them) by his own browser
# file tests/faces.vince-pick-teeth-slit.browser.test.ts, unchanged, with the pose written by hand into src/faces/names.ts of the scratch merge /tmp/vh/join (the faces' 70206af5d's change of
# src/faces laid on first), the tree put back after. A print for the faces' owner (lead's B4411 B): no gate, nothing committed, no file of src/faces changed on any branch. The stick's length is
# the head file's: the page draws the file. It is a draw: nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; L=/tmp/vh/rr/px.$N; W=/home/user/workspace/VR-Poker; cd "$G"; rm -f $L.done
git status --porcelain | grep -v node_modules > $L.before
git -C $W show 70206af5d -- src/faces | git apply - 2> $L.apply; echo "apply $?" >> $L.apply
IFS=, read x y z <<< "$2"; m() { python3 -c "print(repr($1 / 1000))"; }
sed -i -E "s|^  Vince: \{ offsetM: \[[^]]*\], turnZRad: \([^)]*\) / 180 \},|  Vince: { offsetM: [$(m $x), $(m $y), $(m $z)], turnZRad: ($3 * Math.PI) / 180 },|" src/faces/names.ts
grep -n "^  Vince: { offsetM" src/faces/names.ts > $L.pose
s=$(date +%s); NO_COLOR=1 npx vitest run --project browser tests/faces.vince-pick-teeth-slit.browser.test.ts > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > $L.result
grep -o "MEASURED B3962(2) .*" $L.test.log | sort -u >> $L.result; grep -E "^ +(✓|×)" $L.test.log | cut -c1-160 >> $L.result
git checkout -q -- src public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done

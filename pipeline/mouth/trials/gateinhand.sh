#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# gateinhand.sh <name> <dir of an unfitted pair | ->: bar 7 for Sal in /tmp/wt231 with a tip laid there by files (the tip is in /tmp/mi/inhand.commit; no git
# checkout is used in that tree: its HEAD is an older commit). The faces' files, the talk's mouth file and Sal's scene files in the project `unit`, leaving
# out every file of the config's BROWSER_TESTS and every *.browser.test.ts (B2057 (4): no browser file). "-" reads the tree as laid (the fitted pair); a dir
# puts that dir's sal-head.{film,rough}.glb in for the run (the control) and puts the tip's own pair back after, checked by blob. No test file is touched.
n=$1; C=$(cat /tmp/mi/inhand.commit); W=/home/user/workspace/VR-Poker; cd /tmp/wt231 || exit 1
[ "$2" = "-" ] || for t in film rough; do cp $2/sal-head.$t.glb public/assets/men/sal-head.$t.glb; done
echo "tip $C laid by files; public/assets/men/sal-head.film.glb blob $(git hash-object public/assets/men/sal-head.film.glb | cut -c1-8) public/assets/men/sal-head.rough.glb blob $(git hash-object public/assets/men/sal-head.rough.glb | cut -c1-8)"
F=$(ls tests/faces.*.test.ts tests/talk.mouth-drawn.test.ts tests/scene.sal.*.test.ts | grep -v "\.browser\.test\.ts" | grep -v -e faces.downward-head-cap -e faces.vince-laugh-brow -e faces.eye-disc-drawn)
echo "files $(echo $F | wc -w)"; date +%T
node node_modules/vitest/vitest.mjs run --project unit $F --reporter=default --reporter=json --outputFile=/tmp/mi/gateinhand.$n.json > /tmp/mi/gateinhand.$n.log 2>&1; echo "vitest exit $?"; date +%T
sed 's/\x1b\[[0-9;]*m//g' /tmp/mi/gateinhand.$n.log | tail -6
for t in film rough; do git -C $W cat-file blob $C:public/assets/men/sal-head.$t.glb > public/assets/men/sal-head.$t.glb; echo "put back $t blob $(git hash-object public/assets/men/sal-head.$t.glb | cut -c1-8) (the tip's $(git -C $W rev-parse $C:public/assets/men/sal-head.$t.glb | cut -c1-8))"; done
echo done > /tmp/mi/gateinhand.$n.done

#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# gate231.sh <name> <film glb | -> <rough glb | ->: bar 7 for Sal on the pair of 231c197cb, read in that commit's own tree (/tmp/wt231, a sparse worktree
# without audio/music, audio/sfx, audio/voice, pipeline/look, references and out, which are links to the clone's): tsc, then the faces' files, the talk's
# mouth file and Sal's scene files in the project `unit`, leaving out every file that starts a browser (B2057 (4): the files of the config's BROWSER_TESTS
# and the *.browser.test.ts files). "-" keeps the tree's own pair (the control). The tree's pair is put back after. No test file is touched.
n=$1; cd /tmp/wt231 || exit 1
[ "$2" = "-" ] || cp $2 public/assets/men/sal-head.film.glb; [ "$3" = "-" ] || cp $3 public/assets/men/sal-head.rough.glb
echo "tree $(git rev-parse HEAD) + public/assets/men/sal-head.film.glb blob $(git hash-object public/assets/men/sal-head.film.glb | cut -c1-8) public/assets/men/sal-head.rough.glb blob $(git hash-object public/assets/men/sal-head.rough.glb | cut -c1-8)"
F=$(ls tests/faces.*.test.ts tests/talk.mouth-drawn.test.ts tests/scene.sal.*.test.ts | grep -v "\.browser\.test\.ts" | grep -v -e faces.downward-head-cap -e faces.vince-laugh-brow)
echo "files $(echo $F | wc -w)"; date +%T
npx tsc --noEmit > /tmp/mi/gate231.$n.tsc.log 2>&1; echo "tsc exit $? errors $(grep -c 'error TS' /tmp/mi/gate231.$n.tsc.log)"; date +%T
npx vitest run --project unit $F --reporter=default --reporter=json --outputFile=/tmp/mi/gate231.$n.json > /tmp/mi/gate231.$n.log 2>&1; echo "vitest exit $?"; date +%T
tail -6 /tmp/mi/gate231.$n.log
git checkout -q -- public/assets/men/sal-head.film.glb public/assets/men/sal-head.rough.glb; git status --short public/assets/men
echo done > /tmp/mi/gate231.$n.done

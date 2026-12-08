#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fit76rows.sh <name> <commit>: the reads that go with a fitted pair named to the joiner (B3776, B3787 (0)): the commit (a scratch merge of the fit with the
# join's tip) is laid in /tmp/wt231 by files (laytree.sh), then one after the other, nothing beside: B446's line (b446.sh: tsc and the three whole-night
# files, each alone with its time), the group tests/faces. alone, the group tests/head. alone. Both groups in the project `unit`, which leaves out every
# file of the config's BROWSER_TESTS (B2057: no browser file); the files are named by vitest's own filter, no list by hand. No test file is touched.
n=$1; C=$2; bash /tmp/mi/laytree.sh $C > /tmp/mi/fit76rows.$n.lay 2>&1; cd /tmp/wt231 || exit 1
for t in film rough; do echo "sal-head.$t.glb blob $(git hash-object public/assets/men/sal-head.$t.glb | cut -c1-8) sha256 $(sha256sum public/assets/men/sal-head.$t.glb | cut -c1-12)"; done >> /tmp/mi/fit76rows.$n.lay
bash /tmp/mi/b446.sh > /tmp/mi/b446.$n.out 2>&1
for g in faces head; do
  S=$(date +%s); node node_modules/vitest/vitest.mjs run --project unit tests/$g. --reporter=default --reporter=json --outputFile=/tmp/mi/group.$n.$g.json > /tmp/mi/group.$n.$g.log 2>&1
  echo "$g exit $? wall $(( $(date +%s) - S )) s" > /tmp/mi/group.$n.$g.out
done
echo d > /tmp/mi/fit76rows.$n.done

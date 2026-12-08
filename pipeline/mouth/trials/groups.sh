#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# groups.sh <name> <commit>: fit76rows.sh's two groups alone (tests/faces., then tests/head., project `unit`, no browser file) on a commit laid in /tmp/wt231 by
# files (laytree.sh), without B446's line: the control beside a fitted pair's reads (the join's own tip as it stands).
n=$1; C=$2; bash /tmp/mi/laytree.sh $C > /tmp/mi/groups.$n.lay 2>&1; cd /tmp/wt231 || exit 1
for t in film rough; do echo "sal-head.$t.glb blob $(git hash-object public/assets/men/sal-head.$t.glb | cut -c1-8)"; done >> /tmp/mi/groups.$n.lay
for g in faces head; do
  S=$(date +%s); node node_modules/vitest/vitest.mjs run --project unit tests/$g. --reporter=default --reporter=json --outputFile=/tmp/mi/group.$n.$g.json > /tmp/mi/group.$n.$g.log 2>&1
  echo "$g exit $? wall $(( $(date +%s) - S )) s" > /tmp/mi/group.$n.$g.out
done
echo d > /tmp/mi/groups.$n.done

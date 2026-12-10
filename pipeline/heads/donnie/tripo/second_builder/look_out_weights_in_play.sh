#!/bin/bash
# look_out_weights_in_play.sh CHECKOUT OUT.txt SEED [SEED..]: look_out_weights_in_play.probe.ts run with tsx in CHECKOUT (a scratch
# worktree with node_modules, nothing drawing in it) as src/capture/testing/zz.look_out.ts, then taken out. Prints the LOOKOUT lines
# (cut), the checkout's commit and how many of its files differ before and after (0).
here=$(cd "$(dirname "$0")" && pwd); c=$1; o=$2; shift 2
cd "$c" || exit 1
before=$(git status --short | wc -l)
cp "$here/look_out_weights_in_play.probe.ts" src/capture/testing/zz.look_out.ts
npx tsx src/capture/testing/zz.look_out.ts "$@" > "$o" 2>&1
code=$?
rm -f src/capture/testing/zz.look_out.ts
echo "exit $code; LOOKOUT lines $(grep -c '^LOOKOUT' "$o"); checkout $(git rev-parse HEAD), changed files before $before, after $(git status --short | wc -l)"

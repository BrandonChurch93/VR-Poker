#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# b446.sh: B446's line in /tmp/wt231 (a tip laid there by files; which tip is in /tmp/mi/inhand.commit and is checked file by file before the run):
# tsc, then the three whole-night files, each run alone with its count and time. vitest is called by node directly (an npx run ended "Terminated" once).
cd /tmp/wt231 || exit 1
S=$(date +%s.%N); node node_modules/typescript/bin/tsc --noEmit -p . > /tmp/mi/b446.tsc.log 2>&1; rc=$?
echo "tsc exit $rc errors $(rg -c 'error TS' /tmp/mi/b446.tsc.log || echo 0) wall $(python3 -c "import time,sys; print('%.1f' % (time.time()-float(sys.argv[1])))" $S) s"
for f in table.dealjoin shop.economy-stress hands.playthrough; do
  S=$(date +%s.%N); node node_modules/vitest/vitest.mjs run tests/$f.test.ts > /tmp/mi/b446.$f.log 2>&1; rc=$?
  echo "$f exit $rc wall $(python3 -c "import time,sys; print('%.1f' % (time.time()-float(sys.argv[1])))" $S) s | $(rg -a 'Tests |Test Files |Duration' /tmp/mi/b446.$f.log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ';')"
done
echo d > /tmp/mi/b446.done

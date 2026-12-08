#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# toolgate.sh: B3056 (1)(d) in /tmp/wt231 (the commit of /tmp/mi/inhand.commit laid there by files): B446's line (tsc, the three whole-night files),
# then tests/pipeline.mouth.bytes alone, with its count and time.
rm -f /tmp/mi/b446.done; bash /tmp/mi/b446.sh
cd /tmp/wt231; S=$(date +%s.%N); node node_modules/vitest/vitest.mjs run tests/pipeline.mouth.bytes.test.ts > /tmp/mi/toolgate.bytes.log 2>&1; rc=$?
echo "pipeline.mouth.bytes exit $rc wall $(python3 -c "import time,sys; print('%.1f' % (time.time()-float(sys.argv[1])))" $S) s | $(rg -a 'Tests |Test Files |Duration' /tmp/mi/toolgate.bytes.log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ';')"
rg -a "built [0-9a-f]{12}|SKIPPED" /tmp/mi/toolgate.bytes.log | sed 's/\x1b\[[0-9;]*m//g' | sort -u
echo d > /tmp/mi/toolgate.done

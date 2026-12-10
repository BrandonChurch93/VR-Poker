#!/bin/bash
# t4_run.sh: the reader's runs: placed rest place and the make's (s 11, d 4.25, t -2), row (iv) alone, both tiers. A sum, no file of the head written.
set -u; cd /tmp/vh/game
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
python3 -B /tmp/vh/stick/t4/mk_t4_test.py /tmp/vh/game || exit 8
for n in placed make; do [ $n = placed ] && J='{}' || J='{"move":[-4.0307,5.961,-3.8783]}'
S=$(date +%s); STICK="$J" NO_COLOR=1 npx vitest run tests/zz_stick_t4.test.ts -t "inner end is hidden" > /tmp/vh/stick/t4/$n.log 2>&1; echo "$n exit $? in $(( $(date +%s)-S )) s"; done
rm -f tests/zz_stick_t4.test.ts; echo "tree after: $(git status --porcelain | tr '\n' ' ')"

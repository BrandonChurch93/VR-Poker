#!/bin/bash
# c212.sh <print limit>  -- for the paper on a later wall (B6954 (4)). READ ONLY: my kept copy of my laid test
# (c165lay/laid.after, ff1c142afa0f) and my under-tool onec.sh. Question: does the hold's block stand by itself, so that
# a draw of the hold's two rows alone (vitest's own -t word, no test changed, no gate changed) could be put on paper
# beside a later wall? No draw, no npx. Nothing deleted. It meets nothing.
L=${1:?print limit}; S0=$(date +%s); D=/tmp/l99; O=$D/c212.full.txt; T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
{
echo "c212: my kept test, the hold's block and what it leans on. sha $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines."
echo "A. HOOK LINES of the whole file (beforeAll, afterAll, beforeEach, afterEach): $(grep -cE '^\s*(beforeAll|afterAll|beforeEach|afterEach)\(' $T)"
grep -nE '^\s*(beforeAll|afterAll|beforeEach|afterEach)\(' $T | cut -c1-190
echo "B. describe lines of the whole file, and lines with .skip or .only or skipIf or runIf:"
grep -nE '^\s*describe|\.skipIf\(|\.runIf\(|\.only\(|\.skip\(' $T | cut -c1-150
echo "C. readHold and what stands right before it, lines 994 to 1034:"
sed -n '994,1034p' $T | cut -c1-190 | cat -n | sed 's/^ *\([0-9]*\)\t/\1+993: /'
echo "D. the hold's block, lines 1160 to 1185:"
sed -n '1160,1185p' $T | cut -c1-190 | cat -n | sed 's/^ *\([0-9]*\)\t/\1+1159: /'
echo "E. my under-tool onec.sh, the lines that start vitest:"
grep -nE 'npx|vitest' /tmp/don/onec.sh | cut -c1-260
echo "Read only. No line changed. Nothing started. Nothing deleted. It meets nothing. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"

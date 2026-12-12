#!/bin/bash
# c191.sh <print limit>  -- B6916 (1): by file alone. Does the run tree /tmp/wtJ (or my laid test, or the browser's own
# library under its node_modules) name the flag that keeps the browser off the shared-memory disk (disable-dev-shm-usage)?
# Reads only. references/approved, public, .git and dist are left out of every search. Nothing changed, nothing deleted.
L=${1:?print limit}; S0=$(date +%s); T=/tmp/wtJ; O=/tmp/l99/c191.full.txt; LAY=/tmp/l99/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
X="--exclude-dir=node_modules --exclude-dir=.git --exclude-dir=references --exclude-dir=public --exclude-dir=dist --exclude-dir=approved"
INC="--include=*.ts --include=*.mts --include=*.js --include=*.mjs --include=*.cjs --include=*.json --include=*.sh --include=*.yml --include=*.yaml"
{
echo "RUN TREE $T (HEAD $(cd $T && GIT_NO_LAZY_FETCH=1 timeout 20 git --no-optional-locks rev-parse --short=8 HEAD 2>/dev/null)): files searched (ts, js, json, sh, yml; node_modules, .git, references, public, dist left out): $(timeout 20 grep -rIl $X $INC '' $T 2>/dev/null | wc -l)"
echo "   files that name disable-dev-shm-usage: $(timeout 20 grep -rIl $X $INC 'disable-dev-shm-usage' $T 2>/dev/null | wc -l); that name dev-shm or /dev/shm at all: $(timeout 20 grep -rIlE $X $INC 'dev-shm|/dev/shm' $T 2>/dev/null | wc -l)"
timeout 20 grep -rInE $X $INC 'dev-shm|/dev/shm' $T 2>/dev/null | head -6 | cut -c1-190 | sed 's/^/      /'
echo "   config files at its top: $(ls $T | grep -E '^(vite|vitest|playwright)[^/]*\.(ts|mts|js|mjs|json)$' | tr '\n' ' ')"
for f in $(ls $T | grep -E '^(vite|vitest|playwright)[^/]*\.(ts|mts|js|mjs|json)$'); do
  echo "   $f: $(wc -l < $T/$f) lines; lines with args / launch / headless / provider / channel: $(grep -cE 'args|launch|headless|provider|channel' $T/$f)"
  grep -nE 'args|launch|headless|provider|channel' $T/$f | head -8 | cut -c1-180 | sed 's/^/      /'
done
echo "MY LAID TEST $LAY ($(sha256sum $LAY | cut -c1-12)): lines that launch a browser or give it args: $(grep -cE '\.launch\(|args *:|launchPersistent|headless' $LAY)"
grep -nE '\.launch\(|args *:|launchPersistent|headless' $LAY | head -8 | cut -c1-190 | sed 's/^/      /'
echo "   it names disable-dev-shm-usage: $(grep -c 'disable-dev-shm-usage' $LAY); the same test in the run tree names it: $(grep -c 'disable-dev-shm-usage' $T/tests/world.donnie.mouthpage.test.ts 2>/dev/null)"
NM=$(readlink -f $T/node_modules)
echo "THE BROWSER'S LIBRARY under $NM:"
for p in playwright-core playwright @vitest/browser @vitest/browser-playwright; do [ -f $NM/$p/package.json ] && echo "   $p version $(grep -m1 '"version"' $NM/$p/package.json | grep -oE '[0-9]+\.[0-9]+\.[0-9]+[^"]*')"; done
echo "   files of playwright-core/lib that name disable-dev-shm-usage: $(timeout 20 grep -rIl 'disable-dev-shm-usage' $NM/playwright-core/lib 2>/dev/null | wc -l)"
timeout 20 grep -rIn 'disable-dev-shm-usage' $NM/playwright-core/lib 2>/dev/null | head -5 | cut -c1-190 | sed "s|$NM/||; s/^/      /"
echo "   files of @vitest/browser* that name it: $(timeout 20 grep -rIl 'disable-dev-shm-usage' $NM/@vitest/browser* 2>/dev/null | wc -l)"
echo "THE DISK ITSELF NOW: /dev/shm $(df -m /dev/shm | awk 'NR==2{print $2 " MB, used " $3 " MB"}'); files in it $(ls -A /dev/shm 2>/dev/null | wc -l)"
echo "Nothing changed, nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"

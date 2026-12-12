#!/bin/bash
# c205.sh <print limit>  -- B6949, the paper on the draw: by file, READ ONLY, what a draw of my chain starts, writes and
# takes away, and what stands for it now. It starts NO draw, no npx, no browser, nothing of the game's.
#  A. my chain's two under-tools as they stand, /tmp/don/cap.sh and /tmp/don/onec.sh: their lines (cut), and by count the
#     lines that start npx or npm, that lay, that check out, that take a file away.
#  B. my laid test as kept (c165lay, sha256 ff1c142afa0f): the lines that spawn a process, and what they start.
#  C. what stands now for a draw: /tmp/lay, the kept lay, the three film files' sha256 (read only), the draw's commit in
#     the clone, the run tree, memory, disk, /dev/shm, and npm's logs by their names' clock (UTC), with the count npm
#     would take away at each npx start of a draw as the chain stands (logs-max 10) and with logs-max 1000.
#  D. my chain's line 24 (the environment given to the draw) as it stands.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c205.full.txt; D=/tmp/l99; NP=/home/user/.npm
T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
{
for f in /tmp/don/cap.sh /tmp/don/onec.sh; do
 echo "A. $f: $(wc -l < $f) lines, sha256 $(sha256sum $f | cut -c1-12). Lines with npx or npm: $(grep -cE '\bnpx\b|\bnpm\b' $f); with /tmp/lay: $(grep -c '/tmp/lay' $f); with git checkout: $(grep -c 'git .*checkout' $f); with rm, git clean, git stash or git reset: $(grep -cE '\brm\b|git .*clean|git .*stash|git .*reset' $f); with timeout or sleep: $(grep -cE '\btimeout\b|\bsleep\b' $f)"
 grep -vE '^\s*(#|$)' $f | cut -c1-185 | head -16 | sed 's/^/      /'
 echo "      ($(( $(grep -cvE '^\s*(#|$)' $f) > 16 ? $(grep -cvE '^\s*(#|$)' $f) - 16 : 0 )) more lines of it not shown here)"
done
echo "B. MY LAID TEST AS KEPT (sha256 $(sha256sum $T | cut -c1-12)): lines with spawn(: $(grep -c 'spawn(' $T); with npx: $(grep -cw 'npx' $T); with npm as a word: $(grep -cw 'npm' $T)"
grep -n -E 'spawn\(|\bnpx\b' $T | sed 's/^\([0-9]*\): */\1: /' | cut -c1-185 | head -6 | sed 's/^/      /'
echo "C. WHAT STANDS NOW at $(TZ=America/Boise date '+%-I:%M:%S %p'): memory $(free -m | awk 'NR==2{print $7}') MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; /tmp $(df -m /tmp | awk 'NR==2{print $4}') MB free; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $3}') MB in use"
echo "   /tmp/lay: $([ -e /tmp/lay ] && echo "stands, $(find /tmp/lay -type f | wc -l) files; the test there: $([ -s /tmp/lay/tests/world.donnie.mouthpage.test.ts ] && sha256sum /tmp/lay/tests/world.donnie.mouthpage.test.ts | cut -c1-12 || echo NOT THERE)" || echo 'does not stand')"
echo "   the kept lay c165lay/laid.after: $(find $D/c165lay/laid.after -type f | wc -l) files: $(cd $D/c165lay/laid.after && find . -type f | head -4 | tr '\n' ' ')"
echo "   films (read only): base /tmp/s113/base.film.glb $(sha256sum /tmp/s113/base.film.glb | cut -c1-8); trial /tmp/l11/s6650.film.glb $(sha256sum /tmp/l11/s6650.film.glb | cut -c1-8); copy /tmp/t6881/s6650.noSmileLeft.film.glb $(sha256sum /tmp/t6881/s6650.noSmileLeft.film.glb | cut -c1-8)"
echo "   the run tree /tmp/wtJ: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8), status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l); the draw's commit bcbbbe7c stands in its store: $(GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ cat-file -e bcbbbe7cec31e2bd19432646fd0917d77837c39b^{commit} 2>/dev/null && echo yes || echo NO); my test in the run tree's tests now: $([ -e /tmp/wtJ/tests/world.donnie.mouthpage.test.ts ] && echo "stands ($(sha256sum /tmp/wtJ/tests/world.donnie.mouthpage.test.ts | cut -c1-12))" || echo 'not there')"
N=$(LC_ALL=C ls $NP/_logs | grep -cE -- '-debug-[0-9]+\.log$')
echo "   npm's logs: $N. Their names' clocks (UTC; MT is 7 hours less): $(LC_ALL=C ls $NP/_logs | sed -n 's/^[0-9-]*T\([0-9]*\)_\([0-9]*\)_\([0-9]*\)_.*$/\1:\2:\3/p' | tr '\n' ' ')"
echo "   RECKONED by npm's rule (log-file.js line 235): the first npx start of a draw as the chain stands (logs-max 10) takes away $(( N - 10 > 0 ? N - 10 : 0 )) old logs; each npx start after it 1; with npm_config_logs_max=1000 in the draw's environment each takes away 0."
echo "D. MY CHAIN, line 24 now: $(sed -n '24p' $D/c165_chain.sh | cut -c1-170)"
echo "   environment names with npm_config or NPM_CONFIG in my shell now: $(env | grep -cE '^(npm_config|NPM_CONFIG)')"
echo "Read only. No line changed. Nothing started of the game's. No npx. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"

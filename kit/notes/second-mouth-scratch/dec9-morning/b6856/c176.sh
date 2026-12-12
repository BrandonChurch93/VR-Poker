#!/bin/bash
# c176.sh <print limit> [a laid test file ...]  -- B6856 (5): by file, does any script in the chain of the draws run an install or fetch a package?
# Reads only. Writes one scratch file of its own under /tmp/l99 and removes it. Runs no npm, no npx, no node, no test.
# Deletes nothing else. Meets nothing.
L=${1:?print limit}; T=/tmp/l99/c176.tmp.$$; W=/tmp/wtJ
PAT='npm +(install|ci|i|exec|run|update|rebuild|cache)|npx|pnpm|yarn|curl|wget|playwright +install|git +(clone|fetch|pull)|pip3? +install|corepack|(^|[^a-z])bunx? '
RUN='child_process|execSync|execFileSync|spawnSync|spawn\(|exec\('
{
echo "PATTERN for an install or a fetch: $PAT"
for f in /tmp/l99/c165_chain.sh /tmp/don/cap.sh /tmp/don/onec.sh; do
  [ -f "$f" ] || { echo "FILE $f: NOT THERE"; continue; }
  echo "FILE $f: $(wc -l < "$f") lines, sha256 $(sha256sum "$f" | cut -c1-12); lines that match: $(grep -cE "$PAT" "$f")"
  grep -nE "$PAT" "$f" | cut -c1-170 | sed 's/^/   /'
  echo "   scripts it names: $(grep -oE '[A-Za-z0-9_./-]+\.(sh|py|mjs|js|ts)' "$f" | sort -u | tr '\n' ' ' | cut -c1-170)"
done
echo "RUN TREE $W: HEAD $(GIT_NO_LAZY_FETCH=1 timeout 20 git -C $W rev-parse --short=8 HEAD); node_modules is $(readlink $W/node_modules || echo 'a folder of its own')"
for b in vitest playwright vite; do
  p=$W/node_modules/.bin/$b
  if [ -e "$p" ]; then echo "   node_modules/.bin/$b: there, to $(readlink -f "$p" | cut -c1-120)"; else echo "   node_modules/.bin/$b: NOT THERE"; fi
done
echo "   node_modules/vitest/package.json: $([ -f $W/node_modules/vitest/package.json ] && grep -m1 '\"version\"' $W/node_modules/vitest/package.json | tr -d ' ,' || echo 'NOT THERE')"
echo "PACKAGE.JSON of the run tree: script lines $(sed -n '/\"scripts\"/,/}/p' $W/package.json | grep -c ':'); lines that match the pattern: $(sed -n '/\"scripts\"/,/}/p' $W/package.json | grep -cE "$PAT"); pre or post hooks: $(sed -n '/\"scripts\"/,/}/p' $W/package.json | grep -cE '\"(pre|post)[a-z:_-]+\" *:')"
sed -n '/"scripts"/,/}/p' $W/package.json | grep -nE "$PAT|\"(pre|post)[a-z:_-]+\" *:" | cut -c1-170 | sed 's/^/   /'
for c in $W/vitest*.ts $W/vitest*.mts $W/vitest*.js $W/vite.config.*; do
  [ -f "$c" ] || continue
  echo "CONFIG ${c#$W/}: $(wc -l < "$c") lines; lines with globalSetup or setupFiles: $(grep -cE 'globalSetup|setupFiles' "$c"); with a child process: $(grep -cE "$RUN" "$c"); that match the pattern: $(grep -cE "$PAT" "$c")"
  grep -nE "globalSetup|setupFiles|$RUN|$PAT" "$c" | cut -c1-170 | sed 's/^/   /'
  for s in $(grep -E 'globalSetup|setupFiles' "$c" | grep -oE "['\"][^'\"]+\.(ts|mts|js|mjs)['\"]" | tr -d "'\"" | sort -u); do
    q=$W/${s#./}
    if [ -f "$q" ]; then echo "   SETUP ${q#$W/}: $(wc -l < "$q") lines; with a child process: $(grep -cE "$RUN" "$q"); that match the pattern: $(grep -cE "$PAT" "$q")"; grep -nE "$RUN|$PAT" "$q" | cut -c1-160 | sed 's/^/      /'
    else echo "   SETUP $s: NOT FOUND as a file"; fi
  done
done
echo "TEST FILES under tests/ with a child process: $(grep -lE "$RUN" $W/tests/*.ts 2>/dev/null | wc -l) of $(ls $W/tests/*.ts 2>/dev/null | wc -l); of those, files that match the pattern: $(grep -lE "$RUN" $W/tests/*.ts 2>/dev/null | xargs -r grep -lE "$PAT" | wc -l)"
grep -lE "$RUN" $W/tests/*.ts 2>/dev/null | xargs -r grep -nE "$PAT" | cut -c1-170 | sed "s|$W/||; s/^/   /"
for t in $(grep -ohE 'tests/[A-Za-z0-9_.-]+\.ts' /tmp/don/onec.sh /tmp/don/cap.sh /tmp/l99/c165_chain.sh 2>/dev/null | sort -u); do
  [ -f "$W/$t" ] && echo "THE DRAWS' TEST $t: with a child process: $(grep -cE "$RUN" "$W/$t"); that match the pattern: $(grep -cE "$PAT" "$W/$t")"
done
shift
for x in "$@"; do
  if [ -f "$x" ]; then echo "THE DRAWS' LAID TEST $x: $(wc -l < "$x") lines, sha256 $(sha256sum "$x" | cut -c1-12); with a child process: $(grep -cE "$RUN" "$x"); that match the pattern: $(grep -cE "$PAT" "$x"); import lines from outside the tree (node: or a bare name): $(grep -cE "^import .* from ['\"](node:[a-z_/]+|[a-z@][^'\"./]*[^'\"]*)['\"]" "$x")"
    grep -nE "$RUN|$PAT" "$x" | cut -c1-160 | sed 's/^/   /'; grep -ohE "from ['\"](node:[a-z_/]+|[a-z@][^'\"]*)['\"]" "$x" | sort -u | tr '\n' ' ' | cut -c1-170 | sed 's/^/   imports: /'; echo
  else echo "THE DRAWS' LAID TEST $x: NOT THERE"; fi
done
echo "NPM'S CACHE: ~/.npmrc $([ -f /home/user/.npmrc ] && echo "there, cache lines $(grep -ciE '^cache' /home/user/.npmrc)" || echo 'not there'); npm_config_cache in my shell: ${npm_config_cache:-not set}; /home/user/.npm/_cacache $(du -sm /home/user/.npm/_cacache 2>/dev/null | cut -f1) MB; /home/user/.npm/_npx $(du -sm /home/user/.npm/_npx 2>/dev/null | cut -f1) MB"
echo "THE BROWSER: /home/user/.cache/ms-playwright $(du -sm /home/user/.cache/ms-playwright 2>/dev/null | cut -f1) MB, folders $(ls /home/user/.cache/ms-playwright 2>/dev/null | wc -l) (not under .npm)"
echo "ROOT free $(df -m / | awk 'NR==2{print $4}') MB; memory free $(free -m | awk 'NR==2{print $7}') MB"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$T" 2>&1
N=$(wc -l < "$T"); head -n "$L" "$T" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"; rm -f "$T"

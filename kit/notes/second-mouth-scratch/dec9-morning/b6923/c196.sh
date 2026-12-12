#!/bin/bash
# c196.sh <print limit>  -- B6923 (2), second start, after c195's two faults (it took the bundle's wrapper for the list, and it
# looked for my laid test in /tmp/wtJ, where it does not stand now). By file alone, READ ONLY, NO BROWSER STARTED, nothing
# of the library's run. Whether the browser library's own list for this browser carries --disable-dev-shm-usage.
# Reads: /tmp/wt26/node_modules/playwright-core/lib/coreBundle.js (the run tree /tmp/wtJ links to that node_modules) and my
# own laid test as kept at /tmp/l99/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts. No line changed.
# Prints: c196.full.txt (all, with the lines around each place in c196.ctx.txt), the first <limit> lines to stdout.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c196.full.txt; X=/tmp/l99/c196.ctx.txt
PW=/tmp/wt26/node_modules/playwright-core; B=$PW/lib/coreBundle.js; T=/tmp/l99/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
FLAG='disable-dev-shm-usage'; ID='[A-Za-z_$][A-Za-z_$0-9]*'
inner() { awk -v n="$2" 'NR>n{exit} /^ +[A-Za-z_$][A-Za-z_$0-9]* = (\(.*\) => )?\[$/{l=NR; t=$0} END{sub(/^ +/,"",t); print l ": " substr(t,1,150)}' "$1"; }
meth() { awk -v n="$2" 'NR>n{exit} /^ *(static )?(async )?(function )?[A-Za-z_$][A-Za-z_$0-9]*\(.*\) \{$/{l=NR; t=$0} END{sub(/^ +/,"",t); print l ": " substr(t,1,150)}' "$1"; }
klass() { awk -v n="$2" 'NR>n{exit} /^ *(var |let |const )?[A-Za-z_$][A-Za-z_$0-9]* = class( extends [A-Za-z_$0-9.]+)? \{$/ || /^ *class [A-Za-z_$]/{l=NR; t=$0} END{sub(/^ +/,"",t); print l ": " substr(t,1,120)}' "$1"; }
ctx() { awk -v a="$2" -v b="$3" 'NR>=a && NR<=b {print NR ": " substr($0,1,170)} NR>b{exit}' "$1"; }
: > $X
{
[ -f $B ] || echo "STOPPED: the file wanting is $B"
[ -f $T ] || echo "STOPPED: the file wanting is $T"
echo "THE LIBRARY: playwright-core $(grep -m1 '"version"' $PW/package.json | tr -d ' ,"' | cut -d: -f2); coreBundle.js $(wc -l < $B) lines, sha256 $(sha256sum $B | cut -c1-8)"
n=$(grep -n -- "$FLAG" $B | cut -d: -f1 | head -1)
d=$(inner $B $n); dl=${d%%:*}; name=$(echo "$d" | sed -E 's/^[0-9]+: ([A-Za-z_$0-9]+) = .*/\1/')
echo "THE FLAG: line $n: $(sed -n "${n}p" $B | sed 's/^ *//' | cut -c1-80). The list it stands in begins at line $d"
odd=$(ctx $B $(( dl + 1 )) $n | grep -cvE '^[0-9]+: +("--[^"]*",?|//.*)$')
echo "   lines from the list's start to the flag: $(( n - dl )); of them not a plain quoted switch and not a comment: $odd"
ctx $B $(( dl + 1 )) $n | grep -vE '^[0-9]+: +("--[^"]*",?|//.*)$' | head -5 | cut -c1-180 | sed 's/^/      ODD /'
echo "   the two lines before the flag and the line after:"; ctx $B $(( n - 2 )) $(( n + 1 )) | cut -c1-180 | sed 's/^/      /'
e=$(awk -v a="$dl" 'NR>a && /^ +\](\.[a-zA-Z]+\(.*\))?;$/{print NR; exit}' $B); echo "   the list ends at line $e: $(sed -n "${e}p" $B | sed 's/^ *//' | cut -c1-100); lines of it with options or a '?': $(ctx $B $dl $e | grep -cE 'options|\? ')"
ctx $B $dl $e | grep -E 'options|\? ' | head -6 | cut -c1-185 | sed 's/^/      /'
{ echo "== the list $name, lines $dl to $e"; ctx $B $dl $e; } >> $X
echo "WHO CALLS $name( : $(grep -cE "(^|[^A-Za-z_\$0-9])$name\(" $B) line(s) of coreBundle.js"
echo "   every line that names $name (init_$name and the path's .ts left out): $(grep -n "$name" $B | grep -v "init_$name" | grep -vc "$name\.ts")"
grep -n "$name" $B | grep -v "init_$name" | grep -v "$name\.ts" | head -6 | sed 's/: */: /' | cut -c1-170 | sed 's/^/      /'
for u in $(grep -nE "(^|[^A-Za-z_\$0-9])$name\(" $B | cut -d: -f1 | head -6); do
  m=$(meth $B $u); ml=${m%%:*}; mn=$(echo "$m" | sed -E 's/^[0-9]+: (static )?(async )?(function )?([A-Za-z_$0-9]+)\(.*/\4/')
  echo "   line $u: $(sed -n "${u}p" $B | sed 's/^ *//' | cut -c1-130)"
  echo "      in the function that begins at line $m"
  echo "      of the class that begins at line $(klass $B $u)"
  echo "      'if' lines of that function before the call: $(ctx $B $ml $u | grep -cE '^[0-9]+: +(\} else )?if \(')"
  ctx $B $ml $u | grep -E '^[0-9]+: +(\} else )?if \(' | head -5 | cut -c1-180 | sed 's/^/         /'
  { echo "== the function $mn with the call at line $u, lines $ml to $(( u + 14 ))"; ctx $B $ml $(( u + 14 )); } >> $X
  echo "      WHO CALLS $mn( : $(grep -cE "[.]$mn\(" $B) line(s)"
  for v in $(grep -nE "[.]$mn\(" $B | cut -d: -f1 | head -5); do echo "         line $v: $(sed -n "${v}p" $B | sed 's/^ *//' | cut -c1-120)"; echo "            in: $(meth $B $v)"; { echo "== a call of $mn at line $v, lines $(( v - 10 )) to $(( v + 8 ))"; ctx $B $(( v - 10 )) $(( v + 8 )); } >> $X; done
done
echo "ignoreAllDefaultArgs IN THE LAUNCH (lines of coreBundle.js outside the validator):"
for u in $(grep -n 'ignoreAllDefaultArgs' $B | grep -v 'tOptional' | cut -d: -f1 | head -8); do echo "   line $u: $(sed -n "${u}p" $B | sed 's/^ *//' | cut -c1-140)"; echo "      in: $(meth $B $u)"; { echo "== ignoreAllDefaultArgs at line $u, lines $(( u - 8 )) to $(( u + 10 ))"; ctx $B $(( u - 8 )) $(( u + 10 )); } >> $X; done
echo "MY LAID TEST as kept (c165lay/laid.after; sha256 $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines). It stands in /tmp/wtJ/tests now: $([ -f /tmp/wtJ/tests/world.donnie.mouthpage.test.ts ] && echo yes || echo no)"
echo "   lines with ignoreDefaultArgs or ignoreAllDefaultArgs: $(grep -c 'ignoreDefaultArgs\|ignoreAllDefaultArgs' $T); with channel: $(grep -c 'channel:' $T); with executablePath: $(grep -c 'executablePath' $T); with dev-shm: $(grep -c 'dev-shm' $T); with launchPersistent: $(grep -c 'launchPersistent' $T)"
grep -nE "from ['\"]playwright|\.launch\(|headless" $T | head -8 | cut -c1-185 | sed 's/^/      /'
for n2 in $(grep -n '\.launch(' $T | cut -d: -f1 | head -3); do { echo "== my test, lines $n2 to $(( n2 + 8 ))"; ctx $T $n2 $(( n2 + 8 )); } >> $X; done
echo "THE SHARED-MEMORY DISK NOW: $(df -m /dev/shm | awk 'NR==2{print $2 " MB, " $3 " MB used, " $4 " MB free"}'); files on it: $(ls -A /dev/shm 2>/dev/null | wc -l)"
echo "No browser started. Nothing of the library's run. No line changed. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
echo "THE LINES AROUND EACH PLACE (c196.ctx.txt, $(wc -l < $X) lines) follow in c196.full.txt:"
cat $X
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"

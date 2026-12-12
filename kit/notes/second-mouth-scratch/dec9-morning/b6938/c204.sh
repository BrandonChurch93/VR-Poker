#!/bin/bash
# c204.sh <vitest|vite> <bound s> <print limit> <byfile|keep|asis> [word]  -- B6938 (3): one version read in /tmp/wtJ.
#  byfile: starts NOTHING. It prints the state (clock, disk, memory, npm's own folder, the run tree) and, from npm's own
#          file log-file.js, the rule by which an npm start takes away its oldest logs, with the count a start would take.
#  keep:   (cd /tmp/wtJ && npm_config_logs_max=1000 timeout -k 5 <bound> npx <which> --version). By file npm then takes
#          away none of its old logs (old logs minus 1000 is under 1).
#  asis:   the same with no environment name added, as my paper of Mail 537 had it. By file npm then takes away its
#          oldest logs down to 10. The tool does not start this way when that count is over 0 unless the fifth word is
#          "word" (the lead's word that names the delete).
# It writes only under /tmp/l99 (prints, a mark file, two lists of names) and deletes nothing itself. No draw, no
# browser, no vitest run of a test, no tsc. One process at a time.
W=${1:?which}; BD=${2:?bound}; L=${3:?print limit}; WAY=${4:?byfile, keep or asis}; WORD=${5:-none}
D=/tmp/l99; O=$D/c204.$W.$WAY.full.txt; MK=$D/c204.$W.mark; NP=/home/user/.npm; S0=$(date +%s)
LF=/usr/local/lib/node_modules/npm/lib/utils/log-file.js; DEF=/usr/local/lib/node_modules/npm/node_modules/@npmcli/config/lib/definitions/definitions.js
case "$W" in vitest|vite) ;; *) echo "which: vitest or vite"; exit 2;; esac
case "$WAY" in byfile|asis) EV=""; MAX=10;; keep) EV="npm_config_logs_max=1000"; MAX=1000;; *) echo "way: byfile, keep or asis"; exit 2;; esac
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
FT(){ TZ=America/Boise date -r "$1" '+%b %-d %-I:%M:%S %p' 2>/dev/null; }
STATE(){
 echo "   $1 at $(CK): root $(df -m / | awk 'NR==2{print $4}') MB free; memory $(free -m | awk 'NR==2{print $7}') MB free; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $3}') MB in use"
 echo "      $NP holds: $(ls -A $NP | tr '\n' ' '); in all $(du -sk $NP | cut -f1) KB; _cacache $([ -e $NP/_cacache ] && echo "STANDS ($(du -sk $NP/_cacache | cut -f1) KB)" || echo "not there")"
 echo "      _logs: $(ls $NP/_logs | wc -l) files; first by name $(LC_ALL=C ls $NP/_logs | sed -n '1p'); last by name $(LC_ALL=C ls $NP/_logs | sed -n '$p')"
 echo "      _update-notifier-last-checked, the file's own time: $(FT $NP/_update-notifier-last-checked)"
 echo "      /tmp/wtJ: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8); status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l); /tmp/wt26/node_modules/.vite $(du -sk /tmp/wt26/node_modules/.vite 2>/dev/null | cut -f1) KB"
}
{
echo "c204 $W, way $WAY, bound $BD s. npm $(sed -n 's/^  "version": "\(.*\)",$/\1/p' /usr/local/lib/node_modules/npm/package.json | head -1); environment names with npm_config, NPM_CONFIG or NO_UPDATE_NOTIFIER now: $(env | grep -cE '^(npm_config|NPM_CONFIG|NO_UPDATE_NOTIFIER)')"
echo "NPM'S OWN RULE ON ITS LOGS, by file $LF ($(wc -l < $LF) lines, sha256 $(sha256sum $LF | cut -c1-12)):"
for n in 72 235 236 237 243 245; do echo "   $n: $(sed -n "${n}p" $LF | sed 's/^ *//' | cut -c1-150)"; done
echo "   logs-max by npm's own list ($(basename $DEF)): $(grep -n -A6 "^  'logs-max'" $DEF | grep -E 'default:' | head -1 | tr -s ' ' | cut -c1-60)"
OLD=$(LC_ALL=C ls $NP/_logs | grep -cE -- '-debug-[0-9]+\.log$'); TAKE=$(( OLD - MAX > 0 ? OLD - MAX : 0 ))
echo "   old logs there now: $OLD. RECKONED by that rule: a start with logs-max 10 (asis) takes away $(( OLD - 10 > 0 ? OLD - 10 : 0 )) of the oldest and writes 1; with logs-max 1000 (keep) it takes away $(( OLD - 1000 > 0 ? OLD - 1000 : 0 )) and writes 1; with logs-max 0 it takes away all $OLD and writes none."
STATE "THE STATE"
if [ "$WAY" = byfile ]; then echo "way byfile: NOTHING STARTED. No npx. Nothing written but this print. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
elif [ "$WAY" = asis ] && [ "$TAKE" -gt 0 ] && [ "$WORD" != word ]; then echo "NOT STARTED: way asis would make npm take away $TAKE of its old logs; that waits on the lead's word. Nothing deleted."
else
 LC_ALL=C ls $NP/_logs > $D/c204.$W.logs.before; touch $MK; cd /tmp/wtJ || { echo "no run tree"; exit 1; }
 T0=$(date +%s%N)
 if [ -x /usr/bin/time ]; then env $EV timeout -k 5 $BD /usr/bin/time -v -o $D/c204.$W.time npx $W --version > $D/c204.$W.stdout 2> $D/c204.$W.stderr; RC=$?
 else env $EV timeout -k 5 $BD npx $W --version > $D/c204.$W.stdout 2> $D/c204.$W.stderr; RC=$?; fi
 MS=$(( ( $(date +%s%N) - T0 ) / 1000000 )); LC_ALL=C ls $NP/_logs > $D/c204.$W.logs.after
 echo "THE READ: (cd /tmp/wtJ && $EV timeout -k 5 $BD npx $W --version): rc $RC, $([ $RC -eq 124 ] || [ $RC -eq 137 ] && echo 'ENDED BY ITS BOUND' || echo 'ended by itself'); wall $MS ms"
 echo "   it printed ($(wc -l < $D/c204.$W.stdout) lines): $(head -3 $D/c204.$W.stdout | cut -c1-160 | tr '\n' '|')"
 echo "   on its error stream ($(wc -l < $D/c204.$W.stderr) lines): $(head -2 $D/c204.$W.stderr | cut -c1-160 | tr '\n' '|')"
 echo "   largest memory of one process, by /usr/bin/time: $([ -s $D/c204.$W.time ] && [ $D/c204.$W.time -nt $MK ] && grep 'Maximum resident' $D/c204.$W.time | awk '{print int($NF/1024) " MB"}' || echo 'UNKNOWN (no /usr/bin/time here or no print of it)')"
 echo "   processes left with npx-cli, .bin/vitest or .bin/vite in the command line: $(pgrep -f 'npx-cli|node_modules/.bin/vitest|node_modules/.bin/vite' | wc -l)"
 STATE "THE STATE AFTER"
 echo "WHAT CHANGED: logs gone $(LC_ALL=C comm -23 $D/c204.$W.logs.before $D/c204.$W.logs.after | wc -l): $(LC_ALL=C comm -23 $D/c204.$W.logs.before $D/c204.$W.logs.after | tr '\n' ' ')"
 echo "   logs new $(LC_ALL=C comm -13 $D/c204.$W.logs.before $D/c204.$W.logs.after | wc -l): $(for f in $(LC_ALL=C comm -13 $D/c204.$W.logs.before $D/c204.$W.logs.after); do echo "$f ($(stat -c %s $NP/_logs/$f) bytes)"; done | tr '\n' ' ')"
 echo "   files newer than the start's mark: under $NP $(find $NP -newer $MK | wc -l) ($(find $NP -newer $MK | head -4 | tr '\n' ' ')); under /tmp/wtJ $(find /tmp/wtJ -newer $MK | wc -l); under /tmp/wt26/node_modules $(find /tmp/wt26/node_modules -newer $MK | wc -l)"
 echo "   names at the top of /tmp newer than the mark: $(find /tmp -maxdepth 1 -newer $MK | tr '\n' ' ' | cut -c1-150)"
 echo "No draw, no test started, no tsc. The tool deleted nothing itself. SECONDS: $(( $(date +%s) - S0 ))"
fi
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
T=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( T > L ? T - L : 0 )); echo "($LEFT lines left out of $T; limit $L)"

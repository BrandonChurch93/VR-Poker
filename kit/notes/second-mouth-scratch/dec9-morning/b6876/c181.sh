#!/bin/bash
# c181.sh <print limit>  -- B6876 (1) (B6871 (6)): by file alone, which tool and which line made the trial film's NORMAL steps.
# Three parts: (a) the film's own header (c181.py); (b) the kept folder /tmp/l99/s6650tool, the trial's make;
# (c) the base film's make. Reads only: git with --no-optional-locks, sha256sum, grep, find. Writes one scratch file of its
# own under /tmp/l99 and removes it. No make, no draw, no file of the game changed. Meets nothing. Names no value.
L=${1:?print limit}; T=/tmp/l99/c181.tmp.$$; S0=$(date +%s)
CL=/home/user/workspace/vr-poker; F=/tmp/l99/s6650tool; TR=/tmp/l11/s6650.film.glb; BA=/tmp/s113/base.film.glb
PL="/tmp/wtJ/pipeline /tmp/wt26/pipeline"
{
echo "PART (a), THE HEADERS"
timeout 30 python3 -B /tmp/l99/c181.py "$TR" "$BA" 2>&1 | cut -c1-200
R=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 30 git ls-remote origin refs/heads/scratch/mouth_builder_second-tools 2>/dev/null | cut -c1-40)
TREE=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 60 git --no-optional-locks ls-tree -r "$R" 2>/dev/null)
echo "PART (b), THE KEPT FOLDER $F. Tools tip ${R:0:8}; paths in its tree: $(echo "$TREE" | grep -c .)"
if [ ! -d "$F" ]; then echo "   NOT THERE"; else
  NF=$(find "$F" -type f | wc -l); echo "   files $NF; $(du -sm "$F" | cut -f1) MB; listed below: the first 30 by name"
  find "$F" -type f | sort | head -30 | while read -r f; do
    id=$(cd "$CL" && git --no-optional-locks hash-object --no-filters -- "$f"); at=$(echo "$TREE" | grep -F "$id" | head -1 | cut -f2)
    echo "   ${f#$F/}: $(stat -c %s "$f") B; sha256 $(sha256sum "$f" | cut -c1-12); blob ${id:0:8}; $([ -n "$at" ] && echo "ON THE TIP at ${at:0:90}" || echo 'NOT on the tip')"
  done
  TX=$(find "$F" -type f -size -2000k | sort | xargs -r grep -Il . 2>/dev/null)
  echo "   text files $(echo "$TX" | grep -c .); with the word NORMAL: $(echo "$TX" | xargs -r grep -l 'NORMAL' 2>/dev/null | wc -l)"
  for f in $(echo "$TX" | xargs -r grep -l 'NORMAL' 2>/dev/null); do
    echo "   LINES with NORMAL in ${f#$F/}: $(grep -c 'NORMAL' "$f"); shown: the first 10"
    grep -n 'NORMAL' "$f" | head -10 | cut -c1-170 | sed 's/^/      /'
  done
  NAMES=$(echo "$TX" | xargs -r grep -ohE '[A-Za-z0-9_./-]+\.(py|sh|mjs|ts)' 2>/dev/null | sed 's|.*/||' | sort -u)
  echo "   script names in its text files: $(echo "$NAMES" | grep -c .): $(echo "$NAMES" | tr '\n' ' ' | cut -c1-150)"
  ALL=$(find /tmp/l99 $PL -maxdepth 4 -type f \( -name '*.py' -o -name '*.sh' -o -name '*.mjs' -o -name '*.ts' \) 2>/dev/null)
  FOUND=0; WITH=0
  for n in $NAMES; do
    [ -f "$F/$n" ] && continue
    q=$(echo "$ALL" | awk -F/ -v n="$n" '$NF==n{print; exit}')
    [ -n "$q" ] || continue
    FOUND=$(( FOUND + 1 )); c=$(grep -c 'NORMAL' "$q")
    if [ "$c" != "0" ]; then WITH=$(( WITH + 1 )); echo "   NAMED SCRIPT $q: lines with NORMAL $c; shown: the first 6"; grep -n 'NORMAL' "$q" | head -6 | cut -c1-170 | sed 's/^/      /'; fi
  done
  echo "   named scripts found outside the folder (under /tmp/l99 or pipeline/ of the two trees): $FOUND; of them with the word NORMAL: $WITH"
fi
echo "PART (c), THE BASE FILM'S MAKE. Folder /tmp/s113: files $(find /tmp/s113 -type f | wc -l); names (the first 12): $(find /tmp/s113 -maxdepth 2 -type f | sort | head -12 | sed 's|/tmp/s113/||' | tr '\n' ' ' | cut -c1-150)"
TS=$(find /tmp/s113 -type f -size -2000k | sort | xargs -r grep -Il . 2>/dev/null)
echo "   its text files $(echo "$TS" | grep -c .); with the word NORMAL: $(echo "$TS" | xargs -r grep -l 'NORMAL' 2>/dev/null | wc -l); with the words film.glb: $(echo "$TS" | xargs -r grep -l 'film\.glb' 2>/dev/null | wc -l)"
echo "$TS" | xargs -r grep -n 'film\.glb' 2>/dev/null | head -4 | cut -c1-170 | sed 's/^/      /'
for d in $PL; do
  [ -d "$d" ] || { echo "   $d: NOT THERE"; continue; }
  echo "   UNDER $d: .py files $(find "$d" -type f -name '*.py' | wc -l); with the word NORMAL: $(grep -rl --include='*.py' 'NORMAL' "$d" 2>/dev/null | wc -l); with the words film.glb: $(grep -rl --include='*.py' 'film\.glb' "$d" 2>/dev/null | wc -l)"
  grep -rc --include='*.py' 'NORMAL' "$d" 2>/dev/null | grep -v ':0$' | sed "s|$d/||" | tr '\n' ' ' | cut -c1-180 | sed 's/^/      per file: /'; echo
  echo "      lines that name both a target and NORMAL: $(grep -rnE --include='*.py' 'target.*NORMAL|NORMAL.*target' "$d" 2>/dev/null | wc -l); shown: the first 8"
  grep -rnE --include='*.py' 'target.*NORMAL|NORMAL.*target' "$d" 2>/dev/null | head -8 | sed "s|$d/||" | cut -c1-170 | sed 's/^/      /'
done
echo "   package.json of /tmp/wtJ: script lines that name film: $(sed -n '/"scripts"/,/}/p' /tmp/wtJ/package.json | grep -c 'film'); shown: the first 4"
sed -n '/"scripts"/,/}/p' /tmp/wtJ/package.json | grep 'film' | head -4 | cut -c1-170 | sed 's/^/      /'
echo "NOT SEARCHED: src/, tools/ and tests/ of the trees; folders other than the three named. A line found says what the file reads today, not what ran."
echo "SECONDS: $(( $(date +%s) - S0 )). Root free $(df -m / | awk 'NR==2{print $4}') MB; memory free $(free -m | awk 'NR==2{print $7}') MB"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$T" 2>&1
N=$(wc -l < "$T"); head -n "$L" "$T" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"; cp "$T" /tmp/l99/c181.full.txt; rm -f "$T"

#!/bin/bash
# B7484 (3)(a): by file. ONE search script on the pair by number. No page; no still; no head's file.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
T0=$(date +%s.%N)
echo "find_b7484.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A"
echo "blob of src/render/lights.ts on the pair: $(git -C $C rev-parse $A:src/render/lights.ts)"
show() { local title="$1" pat="$2" cap="$3"; shift 3
  echo "==== $title; pattern: $pat"
  git -C $C grep -n -I -E -e "$pat" "$A" -- "$@" > /tmp/find_b7484.tmp 2> /tmp/find_b7484.err; local e=$?
  echo "exit of the search $e; hit lines $(wc -l < /tmp/find_b7484.tmp); files $(cut -d: -f2 /tmp/find_b7484.tmp | sort -u | wc -l); error lines $(wc -l < /tmp/find_b7484.err)"
  awk 'NR<=2' /tmp/find_b7484.err
  echo "-- lines, tests and .md left out (at most $cap, each cut at 250):"; grep -v -E '\.test\.|/tests?/|\.md:' /tmp/find_b7484.tmp | cut -d: -f2- | cut -c1-250 | awk -v c="$cap" 'NR<=c'
}
show "1 the switch's word and the mouth's names in lights.ts" 'mouthInside|[Mm]outhDark|[Mm]outhDim|vinceMouth|VinceMouth|uMouth|vMouth|aMouth' 60 src/render/lights.ts
show "2 the numbers 0.11 and 0.99 in lights.ts" '0\.11\b|0\.99\b' 30 src/render/lights.ts
show "3 the part's carried value in lights.ts" '_PART|_part\b|aPart|vPart|partId|partNumber|part >=|part ==|step\(|smoothstep\(' 60 src/render/lights.ts
show "4 where the tier turns a road on or off in lights.ts" "tier === |tier !== |tier == |isRough|rough'|\"rough\"|'film'|\"film\"|onBeforeCompile|customProgramCacheKey" 60 src/render/lights.ts
show "5 the same names in other files under src" 'mouthInside|[Mm]outhDark|vinceMouth|VinceMouth|uMouth|vMouth' 40 src
show "6 the numbers of record in config" 'mouthInside|mouthDark|mouthLight|"mouth' 30 config
rm -f /tmp/find_b7484.tmp /tmp/find_b7484.err
T1=$(date +%s.%N)
echo "seconds $(echo "$T1 - $T0" | bc -l | cut -c1-5)"

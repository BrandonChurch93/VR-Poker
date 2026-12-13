#!/bin/bash
# B7484 (3)(a): a SECOND search script, by file, made after find_1 and the reader's prints showed what the
# answer rests on: whether the block that holds the multiply is in the head's drawn program on rough.
# On the pair by number and in my own kept prints. No page; no still; no head's file.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
T0=$(date +%s.%N)
echo "find2_b7484.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A"
echo "blob of src/world/lights.ts on the pair: $(git -C $C rev-parse $A:src/world/lights.ts)"
show() { local title="$1" pat="$2" cap="$3"; shift 3
  echo "==== $title; pattern: $pat"
  git -C $C grep -n -I -E -e "$pat" "$A" -- "$@" > /tmp/find2_b7484.tmp 2> /tmp/find2_b7484.err; local e=$?
  echo "exit of the search $e; hit lines $(wc -l < /tmp/find2_b7484.tmp); files $(cut -d: -f2 /tmp/find2_b7484.tmp | sort -u | wc -l); error lines $(wc -l < /tmp/find2_b7484.err)"
  awk 'NR<=2' /tmp/find2_b7484.err
  echo "-- lines, tests and .md left out (at most $cap, each cut at 250):"; grep -v -E '\.test\.|/tests?/|\.md:' /tmp/find2_b7484.tmp | cut -d: -f2- | cut -c1-250 | awk -v c="$cap" 'NR<=c'
}
show "1 the count that ends the scan of heads" 'headFeltTaggedCount|headFeltScanCalls|headFeltSeen|headFeltTagMs' 30 src
show "2 injectBlockOnce and injectDeclsOnce: made" 'const injectBlockOnce|const injectDeclsOnce|function injectBlockOnce|function injectDeclsOnce' 10 src
show "3 who else names the carried part under src" '"_part"|_part\b|_PART|deleteAttribute' 40 src
show "4 the kind of material a head gets, by tier" 'MeshBasicMaterial|MeshLambertMaterial|MeshStandardMaterial|MeshPhysicalMaterial|MeshToonMaterial|unlit' 40 src/world/head.ts src/world/men.ts src/world/lights.ts src/world/tier.ts
show "5 manKeyOfHead and the mouth's box of record" 'manKeyOfHead =|manKeyOfHead\(|mouthBox' 20 src/world/lights.ts
echo "==== 6 MY KEPT PRINTS: the words headFelt, headSkin, tagged, program, material, _part"
for f in /dev/shm/mi/b7419/draw/print_rough.json /dev/shm/mi/b7430/draw/print_rough.json; do
  echo "-- $f: $(wc -c < $f) bytes; lines $(wc -l < $f); hit lines $(grep -c -i -E 'headFelt|headSkin|tagged|program|material|_part|mouthInside|vmScale' $f)"
  grep -n -i -E 'headFelt|headSkin|tagged|program|material|_part|mouthInside|vmScale' $f | cut -c1-200 | awk 'NR<=30'
done
rm -f /tmp/find2_b7484.tmp /tmp/find2_b7484.err
T1=$(date +%s.%N)
echo "seconds $(echo "$T1 - $T0" | bc -l | cut -c1-5)"

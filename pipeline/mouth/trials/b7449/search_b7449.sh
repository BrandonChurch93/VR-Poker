#!/bin/bash
# B7449 part 2: ONE read, by search only. The word mouthInside in the two heads' files on the pair.
# Reads each blob by number from the scratch clone; writes nothing but its own print. Bound 60 s by the caller.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
PAIR=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
T0=$(date +%s.%N)
echo "search_b7449.sh; pair $PAIR; clock $(TZ=America/Boise date '+%-I:%M:%S %p')"
for P in public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; do
  B=$(git -C $C rev-parse "$PAIR:$P")
  S=$(git -C $C cat-file -s "$B")
  echo "FILE $P"
  echo "  blob $B size $S"
  echo "  first 4 bytes: $(git -C $C cat-file blob "$B" | od -A n -t c -N 4 | tr -s ' ')"
  echo "  first block length and kind (bytes 12 to 19): $(git -C $C cat-file blob "$B" | od -A n -t u4 -j 12 -N 4 | tr -d ' ') $(git -C $C cat-file blob "$B" | od -A n -t c -j 16 -N 4 | tr -s ' ')"
  N=$(git -C $C cat-file blob "$B" | grep -a -o 'mouthInside' | wc -l)
  echo "  word mouthInside, times: $N"
  NI=$(git -C $C cat-file blob "$B" | grep -a -o -i 'mouthinside' | wc -l)
  echo "  word mouthinside in any case, times: $NI"
  if [ "$NI" -gt 0 ]; then
    git -C $C cat-file blob "$B" | grep -a -o -i '.\{0,48\}mouthinside.\{0,48\}' | sed 's/^/  HIT: /'
  fi
  K=$(git -C $C cat-file blob "$B" | grep -a -o -i '_part' | wc -l)
  echo "  control _PART in any case, times: $K"
  if [ "$N" -gt 0 ]; then echo "  ANSWER: yes"; elif [ "$K" -gt 0 ]; then echo "  ANSWER: no"; else echo "  ANSWER: UNKNOWN (control found nothing)"; fi
done
T1=$(date +%s.%N)
echo "seconds $(echo "$T1 - $T0" | bc -l | cut -c1-5)"

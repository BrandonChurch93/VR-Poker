#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainv2.sh (B2413 (1), (2)): after chain6: Vince's laugh on b29's view in the game's room, the plain still and the part mask, rough then film, with the
# fitted heads as they stand (before the turn of the tongue's normals); then the bench's plain bake of the laugh on film (the trace for vtongue.py).
while [ ! -f /tmp/mi/chain6.done ]; do sleep 3; done
for t in rough film; do
  if [ $t = rough ]; then g=/tmp/vin85/WN/vince-head.rough.glb; else g=/tmp/vin85/WNf/vince-head.film.glb; fi
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t $g before > /tmp/mi/vb29.before.$t.log 2>&1
  python3 /tmp/mi/maskhead.py $g /tmp/vin85/mask.$t.glb > /tmp/mi/vb29.mask.$t.note 2>&1
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/mask.$t.glb beforemask > /tmp/mi/vb29.beforemask.$t.log 2>&1
  rm -f /tmp/vin85/mask.$t.glb
  echo d > /tmp/mi/chainv2.$t.done
done
echo d > /tmp/mi/chainv2.done

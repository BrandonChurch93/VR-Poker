#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain9.sh (B2434 (3)): the kind with P12T3's tongue and P12H's hollow (P12T3H) on rough, then on film: fit, plain stills, the laugh's mask, the tongue's
# row (tt.sh), then the hollow's share under lum 12 (hshare.py) and the hollow's older row (rootrow.py), from the front and from the seat.
while pgrep -f trace30.mjs > /dev/null; do sleep 2; done; rm -f /tmp/mi/slot.busy /tmp/mi/hold.draw
T=/tmp/mouth-proof/sal402/tongue
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/tt.sh P12T3H $t /tmp/mi/sal.P12T3H.json > /tmp/mi/tt.P12T3H.$t.log 2>&1
  for v in front seat; do python3 /tmp/mi/hshare.py $T/P12T3H $t $v laugh; python3 /tmp/mi/rootrow.py $T/P12T3H $t $v laugh | grep HOLLOWROW; done >> /tmp/mi/tt.P12T3H.$t.log 2>&1
  echo d > /tmp/mi/chain9.$t.done
done
echo d > /tmp/mi/chain9.done

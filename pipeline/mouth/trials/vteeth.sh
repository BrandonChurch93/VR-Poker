#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vteeth.sh <name> <tiers>: B3333 (2): the still of a fitted Vince (/tmp/vin85/<name>/) with every upper tooth but the front pair in a flat colour of its own
# (MASKTEETH=1 maskhead.py), drawn as the part mask is (the light's tree /tmp/wtL, his switch off, 13.3 degrees upright, the laugh's peak, the seat's eye), into
# /tmp/mouth-proof/vl4/<name>teeth_13.3/; then countrow.py's line. One draw at a time through slot.sh.
n=$1
for t in ${2:-rough film}; do
  MASKTEETH=1 python3 /tmp/mi/maskhead.py /tmp/vin85/$n/vince-head.$t.glb /tmp/vin85/$n/teeth.$t.glb > /tmp/vin85/$n/teeth.$t.note 2>&1
  /tmp/mi/slot.sh /tmp/mi/vl4.sh $t /tmp/vin85/$n/teeth.$t.glb ${n}teeth 0 13.3 | rg -v "guard ok"; rm -f /tmp/vin85/$n/teeth.$t.glb
  python3 /tmp/mi/countrow.py "$n $t" "the light's tree f214057cc, his switch off" /tmp/mouth-proof/vl4/${n}teeth_13.3/vince_${t}_cam_laugh.png
done

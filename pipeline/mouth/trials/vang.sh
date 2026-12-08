#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vang.sh <name> <tier> <degrees...>: B3395 (1), by parts: Vince's laugh's peak (the fit /tmp/vin85/<name>/) drawn with each upper tooth in its own flat colour
# (MASKTEETH=1 maskhead.py) from eyes that stand round his mouth: the seat's eye (0, 1.25, 0.898; aim -0.827, 1.26, 0) turned about the aim by each number of
# degrees toward his left (0 = the seat's own line), at the seat's height and VANGD metres from the aim (default the seat's 1.2208), 13.3 degrees upright at the
# seat's distance and the same size in the picture nearer. The light's tree /tmp/wtL, his switch off. Stills /tmp/mouth-proof/vang/<name>_<tier>_<deg>/; then
# countrow.py's line and the front pair's place in the row. One draw at a time through slot.sh.
n=$1; t=$2; shift 2; D=${VANGD:-1.2208}; O=/tmp/mouth-proof/vang; g=/tmp/vin85/$n/teeth.$t.glb
MASKTEETH=1 python3 /tmp/mi/maskhead.py /tmp/vin85/$n/vince-head.$t.glb $g > /tmp/vin85/$n/teeth.$t.note 2>&1
for a in "$@"; do o=$O/${n}_${t}_$a; mkdir -p $o
  cam=$(python3 -c "
import math,sys
a=float(sys.argv[1]); D=float(sys.argv[2]); th=math.atan2(0.827,0.898)+math.radians(a)
fov=2*math.degrees(math.atan(math.tan(math.radians(13.3/2))*1.2208/D))
print('%.4f,1.25,%.4f,-0.827,1.26,0,%.3f' % (-0.827+D*math.sin(th), D*math.cos(th), fov))" $a $D)
  /tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wtL && node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces laugh --line C6.21 --head $g --preset hand.before-draw --w 1280 --h 720 --cam $cam --vincemouth 0 --out $o > $o/log.txt 2>&1 || echo FAILED vang $n $t $a" | rg -v "guard ok"
  echo "eye turned $a degrees toward his left, $D m from the aim: cam $cam"; VANGBOX=1 python3 /tmp/mi/countrow.py "$n $t at $a degrees" "the light's tree f214057cc, his switch off" $o/vince_${t}_cam_laugh.png
done
rm -f $g

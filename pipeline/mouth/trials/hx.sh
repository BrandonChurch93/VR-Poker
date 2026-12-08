#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# hx.sh <name> <film head file>: a film head file of Vince's head's builder (outside git) with VT34's fit, as his base c was read (/tmp/vin85/hc): the fit, the part
# mask, his paint (lip_crest_paint.py, his tool), the three stills at 13.3 degrees upright on the light's tree f214057cc (his switch off), then redpatch.py's line.
n=$1; src=$2; o=/tmp/vin85/h$n; mkdir -p $o; cp $src $o/in.film.glb; cd /home/user/workspace/VR-Poker
python3 pipeline/mouth/fit_mouth.py --man vince --tier film --in $o/in.film.glb --out $o/vince-head.film.glb --report $o/vince.film.json --from "outside git: Vince's head's builder's trial $n, blob $(git hash-object $src)" --fit pipeline/mouth/trials/vince.VT34.json > $o/fit.film.log 2>&1 || echo FAILED fit
echo "film blob $(git hash-object $o/vince-head.film.glb | cut -c1-8) $(stat -c %s $o/vince-head.film.glb) B"
python3 /tmp/mi/maskhead.py $o/vince-head.film.glb $o/mask.film.glb > $o/mask.film.note 2>&1
python3 /tmp/mi/lip_crest_paint.py $o/vince-head.film.glb $o/paint.film.glb > $o/paint.film.note 2>&1
/tmp/mi/slot.sh /tmp/mi/vl4.sh film $o/vince-head.film.glb h$n 0 13.3 | rg -v "guard ok"
/tmp/mi/slot.sh /tmp/mi/vl4.sh film $o/mask.film.glb h${n}mask 0 13.3 | rg -v "guard ok"
/tmp/mi/slot.sh /tmp/mi/vl4.sh film $o/paint.film.glb h${n}paint 0 13.3 | rg -v "guard ok"
T="the light's tree f214057cc, his switch off"
python3 /tmp/mi/redpatch.py "file $n with VT34's fit, film" "$T" /tmp/mouth-proof/vl4/h${n}_13.3/vince_film_cam_laugh.png /tmp/mouth-proof/vl4/h${n}mask_13.3/vince_film_cam_laugh.png

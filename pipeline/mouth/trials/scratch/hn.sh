#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# hn.sh: Vince's head's builder's upper lip trial n (film, blob c0b679e0, outside git) with VT34's fit, as his base c was read (/tmp/vin85/hc): the fit, the part
# mask, his paint (lip_crest_paint.py, his tool), the three stills at 13.3 degrees upright on the light's tree f214057cc (his switch off), then redpatch.py's line.
o=/tmp/vin85/hn; mkdir -p $o; cp /home/user/.perplexity/attachments/84f7ff1e527243cba68ca53b7b9de146/vince-head.film.n.glb $o/in.film.glb; cd /home/user/workspace/VR-Poker
python3 pipeline/mouth/fit_mouth.py --man vince --tier film --in $o/in.film.glb --out $o/vince-head.film.glb --report $o/vince.film.json --from "outside git: Vince's head's builder's upper lip trial n, blob c0b679e0b9ef8370278f0234e7a3b0ac73d9d0ad" --fit pipeline/mouth/trials/vince.VT34.json > $o/fit.film.log 2>&1 || echo FAILED fit
echo "film blob $(git hash-object $o/vince-head.film.glb | cut -c1-8) $(stat -c %s $o/vince-head.film.glb) B"
python3 /tmp/mi/maskhead.py $o/vince-head.film.glb $o/mask.film.glb > $o/mask.film.note 2>&1
python3 /tmp/mi/lip_crest_paint.py $o/vince-head.film.glb $o/paint.film.glb > $o/paint.film.note 2>&1
/tmp/mi/slot.sh /tmp/mi/vl4.sh film $o/vince-head.film.glb hn 0 13.3 | rg -v "guard ok"
/tmp/mi/slot.sh /tmp/mi/vl4.sh film $o/mask.film.glb hnmask 0 13.3 | rg -v "guard ok"
/tmp/mi/slot.sh /tmp/mi/vl4.sh film $o/paint.film.glb hnpaint 0 13.3 | rg -v "guard ok"
T="the light's tree f214057cc, his switch off"
python3 /tmp/mi/redpatch.py "file n with VT34's fit, film" "$T" /tmp/mouth-proof/vl4/hn_13.3/vince_film_cam_laugh.png /tmp/mouth-proof/vl4/hnmask_13.3/vince_film_cam_laugh.png
python3 /tmp/mi/redpatch.py "file c with VT34's fit, film" "$T" /tmp/mouth-proof/vl4/hc_13.3/vince_film_cam_laugh.png /tmp/mouth-proof/vl4/hcmask_13.3/vince_film_cam_laugh.png

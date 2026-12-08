#!/bin/bash
# reread_laugh_px.sh TIER : the laugh's px readings on the page read again from three draws a drawer already drawn (B3437 (2)); it draws nothing and judges nothing.
# S (SDIR): TIER.laugh.png, TIER.laugh.b.png, TIER.laugh.c.png (gl) and TIER.laugh.ss.png, .ss.b.png, .ss.c.png (ss): ring_still.mjs's stills from the seat
# at 26.3, 1600 x 900, the laugh's peak, each with its record. W (WDIR): scratch for the trace. Written into this folder, for each drawer:
#   lit_px_in_the_black_TIER_laugh_DR.json (box 700,515,885,615), lit_px_enclosed_by_black_TIER_laugh_DR.json and pale_px_edging_the_black_TIER_laugh_DR.json
#   (box 640,470,960,710), each one's _by_owner_ json (lit_px_by_owner.py on the first draw); and on gl lip_inner_face_band_TIER_laugh_gl.json
#   (trace_box.py of the box 700,515,885,615 on the first draw, then lip_inner_face_band.py).
# A reading is written only where the folder already holds a file of that name (no new row is opened here).
T=$1; D=$(cd "$(dirname "$0")" && pwd); cd $D; S=${SDIR:-/tmp/rr/s}; W=${WDIR:-/tmp/rr/lp}; mkdir -p $W; G=donnie-head.$T.glb
say() { echo "$T $1 exit $2 $(date -u +%T)" >> $W/done.txt; }
for dr in gl ss; do x=""; [ $dr = ss ] && x=".ss"; A=$S/$T.laugh$x.png; DR=$A,$S/$T.laugh$x.b.png,$S/$T.laugh$x.c.png
  for r in "lit_px_in_the_black:700,515,885,615" "lit_px_enclosed_by_black:640,470,960,710" "pale_px_edging_the_black:640,470,960,710"; do n=${r%%:*}; b=${r##*:}; o=${n}_${T}_laugh_$dr.json; [ -f $o ] || continue
    python3 -B $n.py --draws $DR --box $b --out $o > $W/$n.$T.$dr.log 2>&1; say "$n $dr" $?
    w=${n}_by_owner_${T}_laugh_$dr.json; [ -f $w ] && { python3 -B lit_px_by_owner.py --lit $o --still $A --glb $G --out $w > $W/$n.owner.$T.$dr.log 2>&1; say "$n owner $dr" $?; }
  done
done
if [ -f lip_inner_face_band_${T}_laugh_gl.json ]; then
  python3 -B trace_box.py --still $S/$T.laugh.png --glb $G --box 700,515,885,615 --out $W/tr.$T.laugh.json > $W/tr.$T.laugh.log 2>&1; say trace $?
  python3 -B lip_inner_face_band.py --trace $W/tr.$T.laugh.json --record $S/$T.laugh.png.record.json --out lip_inner_face_band_${T}_laugh_gl.json > $W/band.$T.log 2>&1; say lip_inner_face_band $?
fi
if [ "$BAND_SS" = 1 ]; then   # BAND_SS=1: the band's reading on ss too (the row asks for both drawers), from the first ss draw
  python3 -B trace_box.py --still $S/$T.laugh.ss.png --glb $G --box 700,515,885,615 --out $W/tr.$T.laugh.ss.json > $W/tr.$T.laugh.ss.log 2>&1; say "trace ss" $?
  python3 -B lip_inner_face_band.py --trace $W/tr.$T.laugh.ss.json --record $S/$T.laugh.ss.png.record.json --out lip_inner_face_band_${T}_laugh_ss.json > $W/band.$T.ss.log 2>&1; say "lip_inner_face_band ss" $?
fi
rm -rf __pycache__; echo "laugh px $T done $(date -u +%T)" >> $W/done.txt

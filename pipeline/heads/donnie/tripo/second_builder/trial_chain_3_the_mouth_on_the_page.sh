#!/bin/bash
# trial_chain_3_the_mouth_on_the_page.sh STEPS [TIER ..] (second builder): a chain for
# trial_pair_in_a_private_copy_of_the_folder.sh. The folder's own readers of the mouth on the page, run as the landings ran
# them, on the pair that lies in the folder (inside the view: the COPY) and on chain 2's stills in /tmp/rr/s. It draws
# nothing and judges nothing; every reading goes into the COPY. STEPS is a list with commas, run in the order given:
#   pf     reread_paint_front.sh (paint_front.py's five runs a tier), then reread_paint_front_compose.py --write
#   page   reread_mouth_page.sh a tier (lips, lower lip's colour, mustache, lower lip's top band; the pairs' trace),
#          then reread_mouth_compose.py --write (both tiers must be read)
#   comp   reread_composites.py --rest-heights --write; the OLD pair is the one the folder's jsons name (the standing
#          pair's raw files /dev/shm/t/w7.*.glb, each with the folder's head json beside it, copied to /tmp/rr/old)
#   rows   band_over_the_tooth_tops_row.py and line_above_the_tooth_tops_row.py, gl and ss
#   eyes   the eyes' three rows read from the laugh's stills of 1600 x 900: dark_over_the_opening_row.py (26.3, gl and ss),
#          disc_width_over_the_opening_row.py (13.3, gl and ss), ring_and_middle_at_the_copys_size.py (26.3, gl and ss; the
#          boxes the folder's json holds), each with the copy of F3 in /tmp/ap (a copy outside git)
#   chinband  chin_depth_and_dark_band.py on the laugh's stills (gl and ss) with the copy of F3 in /tmp/ap, box and copy's box
#          as the tool's own (600,520,1040,760 and 1589,493,2029,733), into chin_depth_and_dark_band_at_the_laugh_TIER.json
#   px     reread_laugh_px.sh with BAND_SS=1 (three draws a drawer; the lip's inner face band on gl and ss)
#   box    the open mouth's six boxes a tier: the box each json of the folder holds; the laugh's two take px's traces
#          (the same still, box and head file) where they lie; trace_box.py, doubled_rows_cover.py, box_px_what.py as
#          reread_box.sh runs them; each what json is laid as box_px_what_TIER_NAME.json; box_px_what_rows.py's print.
#          BOXES="laugh_gl .." in the environment reads those boxes alone
# One reader at a time but where the folder's own script runs two (reread_mouth_page.sh: rest and laugh).
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; cd $D || exit 1; S=/tmp/rr/s; L=/tmp/rr/chain3.log.txt
STEPS=$1; shift; TIERS=${@:-film rough}
say() { echo "$1 $(date -u +%T)" >> $L; }
say "chain 3 steps $STEPS tiers $TIERS on rough $(sha256sum donnie-head.rough.glb | cut -c1-8) film $(sha256sum donnie-head.film.glb | cut -c1-8)"
for st in ${STEPS//,/ }; do case $st in
pf) for t in $TIERS; do bash reread_paint_front.sh $t.new donnie-head.$t.glb < /dev/null; say "pf $t exit $?"; done
    python3 -B reread_paint_front_compose.py --runs /tmp/rr/pf --tags $(for t in $TIERS; do printf '%s=%s.new,' $t $t; done | sed 's/,$//') --write > /tmp/rr/pf/compose.txt 2>&1; say "pf compose exit $?" ;;
page) mkdir -p /tmp/rr/p; for t in $TIERS; do PDIR=/tmp/rr/p SDIR=$S bash reread_mouth_page.sh $t < /dev/null; say "page $t exit $?"; done
    python3 -B reread_mouth_compose.py --stills $S --out /tmp/rr/p --page-says "a TRIAL pair in a private copy of the folder, not landed: ring_still.mjs's stills of the page tree /tmp/w/j2 with the copy's head files handed by --head" --write > /tmp/rr/p/compose.txt 2>&1; say "page compose exit $?" ;;
comp) mkdir -p /tmp/rr/old /tmp/rr/c; for t in film rough; do cp /dev/shm/t/w7.$t.glb /tmp/rr/old/w7.$t.glb && cp donnie-head.$t.json /tmp/rr/old/w7.$t.json; done
    python3 -B reread_composites.py --old-film /tmp/rr/old/w7.film.glb --old-rough /tmp/rr/old/w7.rough.glb --record $S/film.laugh.png.record.json --work /tmp/rr/c --pairs-trace film=/tmp/rr/p/pairs.film.trace.json,rough=/tmp/rr/p/pairs.rough.trace.json --rest-heights --write > /tmp/rr/c/run.log 2>&1; say "composites exit $?" ;;
rows) mkdir -p /tmp/rr/rows; for t in $TIERS; do for r in band_over_the_tooth_tops_row line_above_the_tooth_tops_row; do
      python3 -B $r.py --tier $t --gl $S/$t.laugh.png --ss $S/$t.laugh.ss.png > /tmp/rr/rows/$r.$t.txt 2>&1; say "$r $t exit $?"; done; done ;;
chinband) for t in $TIERS; do python3 -B chin_depth_and_dark_band.py --still ${t}_laugh_gl=$S/$t.laugh.png --still ${t}_laugh_ss=$S/$t.laugh.ss.png --copy /tmp/ap/F3.png --says "read again on a trial pair in a private copy of the folder, landed by no one" --out /tmp/rr/chinband.$t.json > /tmp/rr/chinband.$t.txt 2>&1; x=$?; [ $x = 0 ] && cp /tmp/rr/chinband.$t.json chin_depth_and_dark_band_at_the_laugh_$t.json; say "chin_depth_and_dark_band $t exit $x"; done ;;
  eyes) mkdir -p /tmp/rr/eyes; for t in $TIERS; do
      python3 -B dark_over_the_opening_row.py --copy /tmp/ap/F3.png --still $t:gl=$S/$t.laugh.png --still $t:ss=$S/$t.laugh.ss.png > /tmp/rr/eyes/dark_over.$t.txt 2>&1; say "dark_over_the_opening_row $t exit $?"
      python3 -B disc_width_over_the_opening_row.py --copy /tmp/ap/F3.png --still $t:gl=$S/$t.laugh.13.png --still $t:ss=$S/$t.laugh.13.ss.png > /tmp/rr/eyes/disc_width.$t.txt 2>&1; say "disc_width_over_the_opening_row $t exit $?"
      CB=$(python3 -c "import json; e=json.load(open('eye_ring_and_middle_at_the_copys_size.json'))['copyOfF3']['eyes']; print(';'.join('%s=%s' % (k, ','.join(str(v) for v in e[k]['box'])) for k in ('left', 'right')))")
      SB=$(python3 -c "import json; e=json.load(open('eye_ring_and_middle_at_the_copys_size.json'))['stillBoxes']; print(';'.join('%s=%s' % (k, ','.join(str(v) for v in e[k])) for k in ('left', 'right')))")
      python3 -B ring_and_middle_at_the_copys_size.py --reader /tmp/read_eye_ring.py --copy /tmp/ap/F3.png --copy-boxes "$CB" --still-boxes "$SB" --still $t:gl=$S/$t.laugh.png --still $t:ss=$S/$t.laugh.ss.png --out eye_ring_and_middle_at_the_copys_size.json > /tmp/rr/eyes/ring_and_middle.$t.txt 2>&1; say "ring_and_middle $t boxes $CB | $SB exit $?"
    done ;;
px) for t in $TIERS; do WDIR=/tmp/rr/lp SDIR=$S BAND_SS=1 bash reread_laugh_px.sh $t < /dev/null; say "laugh px $t exit $?"; done ;;
box) W=/tmp/rr/b; mkdir -p $W; for t in $TIERS; do G=donnie-head.$t.glb; A=""
      for n in ${BOXES:-laugh_gl laugh_ss widest_gl widest_ss jaw1_gl jaw1_ss}; do J=box_px_what_${t}_$n.json; [ -f $J ] || { say "box $t $n: the folder holds no $J"; continue; }
        B=$(python3 -c "import json; print(','.join(str(v) for v in json.load(open('$J'))['box']))"); M=$(python3 -c "import json; print(json.load(open('$J'))['mix'])")
        f=${n%_*}; d=${n#*_}; case $n in laugh_gl) P=$S/$t.laugh.png; R=/tmp/rr/lp/tr.$t.laugh.json ;; laugh_ss) P=$S/$t.laugh.ss.png; R=/tmp/rr/lp/tr.$t.laugh.ss.json ;; *) P=$S/$t.$f.$d.png; R="" ;; esac
        N=${t}_$n; if [ -n "$R" ] && [ -s "$R" ] && [ "$B" = 700,515,885,615 ]; then cp $R $W/tr.$N.json; say "box $N takes px's trace"
        else python3 -B trace_box.py --still $P --glb $G --box $B --out $W/tr.$N.json > $W/tr.$N.log 2>&1 || { say "box $N trace FAILED"; continue; }; fi
        python3 -B doubled_rows_cover.py --glb $G --mixes "$(cat /tmp/fleck/mixes3.json)" --eye-from-record $P.record.json --page-trace $W/tr.$N.json --page-trace-mix $M --out $W/cv.$N.json > /dev/null 2>$W/cv.$N.err; c=$?
        python3 -B box_px_what.py --still $P --trace $W/tr.$N.json --cover $W/cv.$N.json --mix $M --box $B --out $W/what.$N.json > /dev/null 2>$W/what.$N.err; w=$?
        [ $w = 0 ] && cp $W/what.$N.json $J; say "box $N box $B mix $M cover exit $c what exit $w"; [ $w = 0 ] && A="$A $n=$W/what.$N.json"
      done; [ -n "$A" ] && python3 -B box_px_what_rows.py $A --out $W/rows.$t.json > $W/rows.$t.txt 2>&1; say "box rows $t exit $?"; done ;;
*) say "no step $st" ;;
esac; done
rm -rf __pycache__; say "chain 3 done"

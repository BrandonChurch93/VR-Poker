#!/bin/bash
# jobs 1205 and 1206 (second builder; B6030 (4); a read): THE HELD LOOK AND THE BLINK on my page /tmp/w/j2 (3ee7ed37) as it stands, film, one
# drawer (env DR, default gl), one queue file a head (env NAME): NAME=standing_film = the standing film ecafd11e with its marked counting copy
# of /dev/shm/rr3/t9 and the cards stills of job 1197 (on ss: of job 1203); NAME=scratch_film_sixth_rule = the scratch film a4ed93f6 with its own marked counting
# copy of /dev/shm/rr3/t13 and the cards stills of job 1199 (on ss: of job 1204). The lines of job 1137 with the head file, its marked copy and the folders named
# by NAME; nothing else changed. With the scratch film, after its read, every cell that differs from the standing's reports of this job.
# One browser at a time. No page file is mended; no head file of the repo is changed; nothing is committed by this job.
DR=${DR:-gl}; TIER=film
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; R=$S/readers_for_a_trial_page; G=/dev/shm/g/b39; W=/dev/shm/rr3/t15; NAME=${NAME:?NAME}; J=/tmp/w/j2; W9=/dev/shm/rr3/t9; HF=/dev/shm/t/w7.film.glb; CARDS=/dev/shm/rr3/t12/standing_film/cards.film.$DR
[ $NAME = scratch_film_sixth_rule ] && { W9=/dev/shm/rr3/t13; HF=/dev/shm/t/rhf6.film.glb; CARDS=/dev/shm/rr3/t13/scratch_film_sixth_rule/cards.film.$DR; }
[ $DR = ss ] && CARDS=/dev/shm/rr3/t14/$NAME/cards.film.ss
TRIALS="${NAME}_hb=none"; L=$G/job_held_blink_${NAME}_$DR.log
mkdir -p $G $W
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
h=$HF; wb=$W9/wb.$TIER.glb
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1280,720"
echo "start $(mt) free $(free) MB; drawer $DR; tier $TIER; page $(git -C $J rev-parse --short=8 HEAD), $(git -C $J status --short | wc -l) files differing; trials: $TRIALS; head $(sha256sum $h | cut -c1-8); marked copy of $(python3 -c "import json;print(json.load(open('$W9/wb.film.json')).get('readSha256','')[:8])"); cards stills $(ls $CARDS 2>/dev/null | grep -c png$)" > $L
[ "$(git -C $J rev-parse --short=8 HEAD)" = 3ee7ed37 ] || { say "page is not 3ee7ed37: nothing drawn"; exit 1; }
[ "$(git -C $J status --short | wc -l)" = 0 ] || { say "page differs before the first trial: nothing drawn"; exit 1; }
for tr in $TRIALS; do name=${tr%%=*}; spec=${tr#*=}; O=$W/$name; mkdir -p $O
  if [ "$spec" != none ]; then inp=$(echo "${spec%%!*}" | tr "," " "); keep=$(echo "${spec#*!}" | tr "," " ")
    git -C $J restore --source=${AT:-bfa3d3fa} --staged --worktree -- $inp >> $L 2>&1 || { say "$name: the paths were not put in; nothing drawn"; git -C $J restore --source=3ee7ed37 --staged --worktree -- src config >> $L 2>&1; continue; }
    kp=""; for k in $keep; do p=${k%%@*}; s=3ee7ed37; [ "$p" != "$k" ] && s=${k#*@}; kp="$kp $p"; git -C $J restore --source=$s --staged --worktree -- $p >> $L 2>&1 || say "$name: $p at $s was not put in"; done
    say "$name: in the page as at ${AT:-bfa3d3fa}: $inp; kept as mine: $keep; $(git -C $J status --short | wc -l) files differing; of the kept, differing from my page: $(git -C $J status --short -- $kp | wc -l)"
  else say "$name: my page as it stands; $(git -C $J status --short | wc -l) files differing"; fi
  cd $D; k=held.$TIER.26.$DR
  for pair in "n $h" "wb $wb"; do set -- $pair; ok $1.$k && { xvfb-run -a node ${HELDTOOL:-ring_still.mjs} --root $J --tier $TIER --head $2 --out $O/$1.$k.png $SEAT --fov 26.3 --drawer $DR --port 4634 > $O/$1.$k.log 2>&1 < /dev/null; say "$name $1.$k exit $?"; }; done
  tool=seat_pair.mjs; [ $TIER = rough ] && tool=$S/seat_pair_root_named_at_every_place.mjs; n=blink.$TIER.$DR
  ok $n && { xvfb-run -a node $tool --drawer $DR --root $J --tier $TIER --port 4631 --out $O/$n --heads named=$h,wb=$wb --eyes-at-rest --faces '{"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --fov 26.3 > $O/$n.log 2>&1 < /dev/null; say "$name $n exit $?"; }
  cd $R
  if [ -f $O/n.$k.png ] && [ -f $O/wb.$k.png ]; then
    for r in lid_edge lid_edge_lamp_left_out; do python3 -B $r.py $O/n.$k.png $O/wb.$k.png --mark-report $W9/wb.$TIER.json --step 1.3 --report $G/$name.$k.$r.json > $G/$name.$k.$r.txt 2>&1; say "$name $k $r exit $?"; done
  else say "$name: no held stills"; fi
  if [ -f $O/$n/named.$TIER.blink.png ] && [ -f $O/$n/wb.$TIER.blink.png ]; then
    python3 -B lid_page_rows_blink_of_a_trial_page.py --tier $TIER --mark-report $W9/wb.$TIER.json --cards $CARDS/named.$TIER.rest.png,$CARDS/wb.$TIER.rest.png --blink $O/$n/named.$TIER.blink.png,$O/$n/wb.$TIER.blink.png --out $G/$name.pagerows.$TIER.$DR.json > $G/$name.pagerows.$TIER.$DR.txt 2>&1; say "$name pagerows (blink) exit $?"
  else say "$name: no blink stills"; fi
  [ "$spec" != none ] && git -C $J restore --source=3ee7ed37 --staged --worktree -- src config >> $L 2>&1
  say "$name: put back; $(git -C $J status --short | wc -l) files differing"
done
rm -rf $D/__pycache__ $S/__pycache__ $R/__pycache__
say "trees: j2 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"
[ $NAME = scratch_film_sixth_rule ] && python3 -B - $G $DR >> $L 2>&1 <<'PY'
import json, sys, os
G, DR = sys.argv[1], sys.argv[2]; SKIP = ('sha256', 'Sha256', 'still', 'file', 'path', 'cards', 'blink')
def flat(o, pre=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from flat(v, pre + '/' + str(k))
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from flat(v, pre + '/' + str(i))
    else: yield pre, o
out = {}
for rep in ('held.film.26.%s.lid_edge.json' % DR, 'held.film.26.%s.lid_edge_lamp_left_out.json' % DR, 'pagerows.film.%s.json' % DR):
    pa = G + '/standing_film_hb.' + rep; pb = G + '/scratch_film_sixth_rule_hb.' + rep
    if not (os.path.exists(pa) and os.path.exists(pb)): print('  no report', rep); continue
    a = dict(flat(json.load(open(pa)))); b = dict(flat(json.load(open(pb))))
    keys = sorted(set(a) | set(b)); dif = [k for k in keys if a.get(k) != b.get(k)]
    told = [k for k in dif if not (isinstance(a.get(k), str) and isinstance(b.get(k), str) and ('/dev/shm' in a.get(k) or len(a.get(k)) == 64 or 'sha256' in k.split('/')[-1].lower()))]
    out[rep] = dict(cells=len(keys), cellsThatDiffer=len(dif), ofThemNotAFilesNameOrSha256=len(told), theCells=[dict(cell=k, standing=a.get(k), scratch=b.get(k)) for k in told[:60]], theOtherCells=dif[:40])
    print(' ', rep, 'cells', len(keys), '; differ', len(dif), '; of them not a file name or sha256', len(told))
    for k in told[:14]: print('    ', k[-150:], ':', str(a.get(k))[:40], '->', str(b.get(k))[:40])
json.dump(out, open(G + '/held_look_and_blink_%s_film_scratch_beside_standing.json' % DR, 'w'), indent=1)
PY

#!/bin/bash
# job 1197 (second builder; after B6022 (4); a read): THE PAGE'S ROWS OF THE CARDS LOOK (the lids' rows and the lamp-left-out reader) on my page
# /tmp/w/j2 (3ee7ed37) as it stands, the gl drawer, tier film, drawn and read twice by the lines of job 1130: with the standing film ecafd11e and
# with the scratch film of the sixth rule a4ed93f6, each beside the standing pair's marked counting copy. Then every cell of the two reports
# that differs. One browser at a time. No page file is mended; no head file of the repo is changed; nothing is committed by this job.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; R=$S/readers_for_a_trial_page; G=/dev/shm/g/b39; W=/dev/shm/rr3/t12; L=$G/job1197.log; J=/tmp/w/j2; W9=/dev/shm/rr3/t9
DR=gl; tier=film; rm -rf $W; mkdir -p $G $W
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
echo "start $(mt) free $(free) MB; drawer $DR; tier $tier; page $(git -C $J rev-parse --short=8 HEAD), $(git -C $J status --short | wc -l) files differing" > $L
[ "$(git -C $J rev-parse --short=8 HEAD)" = 3ee7ed37 ] || { say "page is not 3ee7ed37: nothing drawn"; exit 1; }
[ "$(git -C $J status --short | wc -l)" = 0 ] || { say "page differs before the first draw: nothing drawn"; exit 1; }
for name in standing_film scratch_film_sixth_rule; do h=/dev/shm/t/w7.film.glb; [ $name = scratch_film_sixth_rule ] && h=/dev/shm/t/rhf6.film.glb
  say "$name: head $(sha256sum $h | cut -c1-8)"; n=$name/cards.$tier.$DR; mkdir -p $W/$name; cd $D
  ok $n && { xvfb-run -a node seat_pair.mjs --drawer $DR --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W9/wb.$tier.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$name/cards.$tier.$DR.log 2>&1 < /dev/null; say "$n exit $?"; }
  cd $R; [ -f $W/$n/named.$tier.rest.png ] && [ -f $W/$n/wb.$tier.rest.png ] || { say "$name $tier: no stills"; continue; }
  python3 -B lid_page_rows.py --tier $tier --mark-report $W9/wb.$tier.json --cards $W/$n/named.$tier.rest.png,$W/$n/wb.$tier.rest.png --out $G/$name.pagerows.$DR.json > $G/$name.pagerows.$tier.$DR.txt 2>&1; a=$?
  python3 -B lid_edge_lamp_left_out.py $W/$n/named.$tier.rest.png $W/$n/wb.$tier.rest.png --mark-report $W9/wb.$tier.json --step 1.3 --report $G/$name.cards.$tier.$DR.lamp_left_out.json > $G/$name.cards.$tier.$DR.lamp_left_out.txt 2>&1
  say "$name $tier: pagerows exit $a, lamp reader exit $?"
done
rm -rf $D/__pycache__ $S/__pycache__ $R/__pycache__
python3 -B - $G >> $L 2>&1 <<'PY'
import json, sys, os
G = sys.argv[1]; SKIP = ('sha256', 'Sha256', 'still', 'file', 'path', 'cards')
def flat(o, pre=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from flat(v, pre + '/' + str(k))
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from flat(v, pre + '/' + str(i))
    else: yield pre, o
out = {}
for rep in ('pagerows.gl.json', 'cards.film.gl.lamp_left_out.json'):
    pa = G + '/standing_film.' + rep; pb = G + '/scratch_film_sixth_rule.' + rep
    if not (os.path.exists(pa) and os.path.exists(pb)): print('  no report', rep); continue
    a = dict(flat(json.load(open(pa)))); b = dict(flat(json.load(open(pb))))
    keys = sorted(set(a) | set(b)); dif = [k for k in keys if a.get(k) != b.get(k)]; told = [k for k in dif if not any(s_ in k.split('/')[-1] for s_ in SKIP) and not (isinstance(a.get(k), str) and ('/dev/shm' in a.get(k) or len(a.get(k)) == 64))]
    out[rep] = dict(cells=len(keys), cellsThatDiffer=len(dif), ofThemNotAFilesNameOrSha256=len(told), theCells=[dict(cell=k, standing=a.get(k), scratch=b.get(k)) for k in told[:60]], theOtherCells=dif[:40])
    print(' ', rep, 'cells', len(keys), '; differ', len(dif), '; of them not a file name or sha256', len(told))
    for k in told[:14]: print('    ', k[-150:], ':', str(a.get(k))[:40], '->', str(b.get(k))[:40])
json.dump(out, open(G + '/page_rows_gl_film_scratch_beside_standing.json', 'w'), indent=1)
PY
say "trees: j2 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"

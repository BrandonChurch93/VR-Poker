#!/bin/bash
# held_look_lamp_reader_reads.sh OUT.json: B3884 (5). lid_edge.py, lid_edge_lamp_left_out.py and the trace (held_px_trace.py,
# lid_edge_of_a_trace.py) on the same stills: the look held on the player on both tiers (held_look_lid_edge_draws.sh), and the
# rough head at the laugh's peak from the seat at 26.3 and 13.3 on both drawers (laugh_lid_rows_on_a_rough.sh), where lid_edge.py
# found a lower lid's step. Reads stills that stand; draws nothing. Every reading is written whole beside OUT in OUT's folder .parts.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; H=/dev/shm/rr3/held; L=${LAUGH:-/dev/shm/rr3/laughrows/pair}; OUT=${1:?OUT.json}; P=/dev/shm/x/lampreads; mkdir -p $P; cd $T || exit 1
for t in rough film; do
  for r in lid_edge lid_edge_lamp_left_out; do python3 -B $r.py $H/n26.$t.png $H/wb26.$t.png --mark-report $H/wb.$t.json --step 1.3 --report $P/held.$t.$r.json > $P/held.$t.$r.log 2>&1 || { echo "$r $t failed"; exit 1; }; done
  python3 -B lid_edge_of_a_trace.py --trace $H/tr.$t.json --step 1.3 --beside $P/held.$t.lid_edge.json --out $P/held.$t.trace.json > $P/held.$t.trace.log 2>&1 || { echo "trace $t failed"; exit 1; }
done
for k in 26 13 26ss 13ss; do
  for r in lid_edge lid_edge_lamp_left_out; do python3 -B $r.py $L/n$k.png $L/wb$k.png --mark-report $L/wb.json --step 1.3 --report $P/laugh.$k.$r.json > $P/laugh.$k.$r.log 2>&1 || { echo "$r laugh $k failed"; exit 1; }; done
done
rm -rf $T/__pycache__
python3 -B - "$P" "$OUT" <<'PY'
import json, sys, subprocess
P, OUT = sys.argv[1:]; ld = lambda n: json.load(open('%s/%s.json' % (P, n)))
def eyes(r): return [dict(columns=e.get('columns'), ballPx=e.get('ballPx'), lowerEdge=dict(greatestStepPx=e['lowerEdge']['greatestStepPx'], atColumn=e['lowerEdge'].get('atColumn')), upperEdge=dict(greatestStepPx=e['upperEdge']['greatestStepPx'], atColumn=e['upperEdge'].get('atColumn')), crossedPx=(e.get('crossed') or {}).get('px')) for e in r['eyesFromThePicturesLeft']]
def one(n):
    o, w = ld(n + '.lid_edge'), ld(n + '.lid_edge_lamp_left_out')
    return dict(headSha256=o['headSha256'], markedCopySha256=o['markedCopySha256'], named=o['named'], marked=o['marked'], stillsDrawnAtCheckout=o.get('checkout'), camera=o['camera'], lidEdgePy=eyes(o), lidEdgeLampLeftOutPy=eyes(w),
                lampsHighlightPxLeftOutOfTheEdgeFind=w.get('lampsHighlightPxLeftOutOfTheEdgeFind'), lampsHighlightBoxesPx=w.get('lampsHighlightBoxesPx'))
doc = dict(what="B3884 (5): lid_edge.py, its copy that leaves the lamp highlight's px out of the edge find, and the trace, on the same stills, step 1.3 px. Eyes are told from the picture's left. A null is a number the reader did not write.",
           tools=['pipeline/heads/donnie/tripo/lid_edge.py', 'pipeline/heads/donnie/tripo/lid_edge_lamp_left_out.py', 'pipeline/heads/donnie/tripo/held_px_trace.py', 'pipeline/heads/donnie/tripo/lid_edge_of_a_trace.py', 'pipeline/heads/donnie/tripo/second_builder/held_look_lamp_reader_reads.sh'],
           readAtCommit=subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len([l for l in subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True).stdout.splitlines() if l.strip()]),
           heldOnThePlayerAt26_3SoftwareDrawer={}, roughAtTheLaughsPeakFromTheSeat={})
for t in ('rough', 'film'):
    d = one('held.' + t); tr = ld('held.%s.trace' % t); d['trace'] = eyes(tr); d['tracesRule'] = tr.get('rule'); doc['heldOnThePlayerAt26_3SoftwareDrawer'][t] = d
for k, name in (('26', '26.3 gl'), ('13', '13.3 gl'), ('26ss', '26.3 software'), ('13ss', '13.3 software')): doc['roughAtTheLaughsPeakFromTheSeat'][name] = one('laugh.' + k)
json.dump(doc, open(OUT, 'w'), indent=1, allow_nan=False)
for t, d in doc['heldOnThePlayerAt26_3SoftwareDrawer'].items():
    for w in ('lidEdgePy', 'lidEdgeLampLeftOutPy', 'trace'): print('held', t, d['headSha256'][:8], w, ' | '.join('lower %s upper %s@%s crossed %s' % (e['lowerEdge']['greatestStepPx'], e['upperEdge']['greatestStepPx'], e['upperEdge']['atColumn'], e['crossedPx']) for e in d[w]))
for n, d in doc['roughAtTheLaughsPeakFromTheSeat'].items():
    for w in ('lidEdgePy', 'lidEdgeLampLeftOutPy'): print('laugh', n, d['headSha256'][:8], w, ' | '.join('lower %s@%s upper %s@%s crossed %s' % (e['lowerEdge']['greatestStepPx'], e['lowerEdge']['atColumn'], e['upperEdge']['greatestStepPx'], e['upperEdge']['atColumn'], e['crossedPx']) for e in d[w]))
print('differing files', doc['filesThatDifferFromTheCommit'])
PY

#!/bin/bash
# rest_lips_lower_four_sum.sh <out folder>: the driver of THE SUM of rest_lips_lower_four.bars.txt (line 6, the lower four, B5805).
# No make, no draw. It writes the four moves files the bars name: 5888, 5887, 5886 and 27816 (alike with 5888) up along the proofs'
# eye's own up (-0.011, 0.999, 0.034) by 0.05, 0.10, 0.15, 0.20 mm; calls rest_teeth_sum.sh (as committed at 3e7f813b, in this folder)
# once for each, one after another, and prints each run's four cells on film and on rough; then, by the placed film file, every point
# standing within 0.001 mm of the placed place of one of the four.
set -u
export PYTHONDONTWRITEBYTECODE=1
out=$1; mkdir -p "$out"; here=$(cd "$(dirname "$0")" && pwd)
python3 -B - "$out" <<'PY'
import json, sys
out = sys.argv[1]; UP = (-0.011, 0.999, 0.034)
for d in (0.05, 0.10, 0.15, 0.20):
    v = [d / 1000 * x for x in UP]
    json.dump({str(p): v for p in (5888, 5887, 5886, 27816)}, open('%s/mv_F_%.2f.json' % (out, d), 'w'))
PY
for d in 0.05 0.10 0.15 0.20; do
  bash "$here/rest_teeth_sum.sh" "$out/mv_F_$d.json" "$out/sum_F_$d.log" > "$out/sum_F_$d.out" 2>&1
  echo "F $d: film:$(grep '^RT film' "$out/sum_F_$d.log" | awk -F' [|] ' '{printf " %s, %s: %s;", $2, $3, $4}')  rough:$(grep '^RT rough' "$out/sum_F_$d.log" | awk -F' [|] ' '{printf " %s;", $4}')  [$(tr '\n' ' ' < "$out/sum_F_$d.out" | cut -c1-110)]"
done
python3 -B - <<'PY'
import json, struct
b = open('/tmp/vh/game/public/assets/men/vince-head.film.glb', 'rb').read()
n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
m = j['meshes'][[x for x in j['nodes'] if x.get('name') == 'head'][0]['mesh']]['primitives'][0]
a = j['accessors'][m['attributes']['POSITION']]; bv = j['bufferViews'][a['bufferView']]
assert a['componentType'] == 5126 and a['type'] == 'VEC3' and 'sparse' not in a
st = bv.get('byteStride', 12); at = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
P = [struct.unpack_from('<3f', b, at + i * st) for i in range(a['count'])]
print('the film\'s head draw: %d points; POSITION: 4-byte floats, a row every %d B, the first at byte %d of the file; the accessor\'s smallest %s, greatest %s' % (a['count'], st, at, a.get('min'), a.get('max')))
for p in (5888, 5887, 5886, 27816):
    near = [i for i in range(a['count']) if i != p and max(abs(P[i][k] - P[p][k]) for k in range(3)) < 1e-6]
    print('  point %d at rest (%.3f, %.3f, %.3f) mm: others at its place: %s' % (p, P[p][0] * 1e3, P[p][1] * 1e3, P[p][2] * 1e3, near if near else 'none'))
PY

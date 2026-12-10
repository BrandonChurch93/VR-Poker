#!/bin/bash
# rest_lips_skin_sum.sh <out folder>: the driver of THE SUM of rest_lips_skin_film.bars.txt (the second form on line 6). No make, no draw.
# It writes the twelve moves files the bars name (L, U, B at 0.05, 0.10, 0.15, 0.20 mm along the proofs' eye's up), calls
# rest_teeth_sum.sh (as committed) once for each, one after another, and prints each run's four cells on film and on rough; then, by
# the placed film file, every point of the head's draw standing within 0.001 mm of the placed place of one of the five.
set -u
export PYTHONDONTWRITEBYTECODE=1
out=$1; mkdir -p "$out"; here=$(cd "$(dirname "$0")" && pwd)
python3 -B - "$out" <<'PY'
import json, sys
out = sys.argv[1]; UP = (-0.011, 0.999, 0.034); LOW = (5888, 5887, 5886); UPP = (5798, 5810)
for d in (0.05, 0.10, 0.15, 0.20):
    v = [d / 1000 * x for x in UP]; w = [-x for x in v]
    for tag, mv in (('L', {p: v for p in LOW}), ('U', {p: w for p in UPP}), ('B', {**{p: v for p in LOW}, **{p: w for p in UPP}})):
        json.dump({str(p): x for p, x in mv.items()}, open('%s/mv_%s_%.2f.json' % (out, tag, d), 'w'))
PY
for tag in L U B; do for d in 0.05 0.10 0.15 0.20; do
  bash "$here/rest_teeth_sum.sh" "$out/mv_${tag}_$d.json" "$out/sum_${tag}_$d.log" > "$out/sum_${tag}_$d.out" 2>&1
  echo "$tag $d: film:$(grep '^RT film' "$out/sum_${tag}_$d.log" | awk -F' [|] ' '{printf " %s, %s: %s;", $2, $3, $4}')  rough:$(grep '^RT rough' "$out/sum_${tag}_$d.log" | awk -F' [|] ' '{printf " %s;", $4}')  [$(tr '\n' ' ' < "$out/sum_${tag}_$d.out" | cut -c1-110)]"
done; done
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
for p in (5798, 5810, 5888, 5887, 5886):
    near = [i for i in range(a['count']) if i != p and max(abs(P[i][k] - P[p][k]) for k in range(3)) < 1e-6]
    print('  point %d at rest (%.3f, %.3f, %.3f) mm: others at its place: %s' % (p, P[p][0] * 1e3, P[p][1] * 1e3, P[p][2] * 1e3, near if near else 'none'))
PY

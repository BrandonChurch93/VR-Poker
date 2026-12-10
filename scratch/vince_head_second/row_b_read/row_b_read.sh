#!/bin/bash
# row_b_read.sh <out log>: A READ BY FILES of line 8 of the standing list (row B of B4193 (2)). No make, no draw, no bar.
# In the gate's game tree (/tmp/vh/game at a47f466e, the placed pair) it runs ONE row of a COPY of tests/faces.head.vince.test.ts,
# "every stored normal of the skin within 10 mm under the lower lip's line stands within 20 degrees of the laugh's own surface",
# in which nothing is changed but one printed line more per tier, "RB <tier> | [...]": for every point of the row's band its number,
# (a) the row's own angle: stored normal against the laugh's own surface, (b) stored normal against the REST's own surface (the same
# sum of the triangles' own by area, laid on the rest's places), (c) the rest's own surface against the laugh's own surface, and the
# point's place at rest in mm. The copy is deleted after; the tree is put back. Then, by python, the head's draw's shapes in each
# file: how many hold a NORMAL row beside POSITION.
set -u
export PYTHONDONTWRITEBYTECODE=1
cd /tmp/vh/game || exit 1
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
python3 -B - <<'PY' || exit 2
s = open('tests/faces.head.vince.test.ts').read()
a = s.index('const underTheLowerLine = ')
b = s.index('const builtByFit = ', a)
f = s[a:b]
old = '      const over = (v: readonly number[], d: number) => v.filter((x) => x > d).length;\n      return { points: band.length,'
assert f.count(old) == 1
new = r'''      const ownRest = new Float64Array(3 * n);
      for (let t = 0; t < tri.length; t += 3) {
        const fr = cross(P, tri[t]!, tri[t + 1]!, tri[t + 2]!);
        for (let k = 0; k < 3; k++) {
          const g = grp[tri[t + k]!]!;
          ownRest[3 * g] += fr[0]; ownRest[3 * g + 1] += fr[1]; ownRest[3 * g + 2] += fr[2];
        }
      }
      const r1 = (x: number) => Math.round(x * 10) / 10;
      const rb = band.map((i, k) => {
        const g = grp[i]!;
        const st = [view.getFloat32(at + i * stride, true), view.getFloat32(at + i * stride + 4, true), view.getFloat32(at + i * stride + 8, true)];
        const re = [ownRest[3 * g]!, ownRest[3 * g + 1]!, ownRest[3 * g + 2]!];
        const la = [own[3 * g]!, own[3 * g + 1]!, own[3 * g + 2]!];
        return [i, r1(off[k]!), r1(between(st, re)), r1(between(re, la)), r1(P[3 * i]! * 1000), r1(P[3 * i + 1]! * 1000), r1(P[3 * i + 2]! * 1000)];
      });
      console.log(`RB ${tier} | ${JSON.stringify(rb)}`);
'''
f = f.replace(old, new + old)
open('tests/zz_row_b_read.test.ts', 'w').write(s[:a] + f + s[b:])
PY
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
NO_COLOR=1 npx vitest run tests/zz_row_b_read.test.ts -t "row B" --reporter=verbose > "$1" 2>&1
echo "vitest exit $?"
rm -f tests/zz_row_b_read.test.ts
python3 -B - <<'PY'
import json, struct
for tier in ('film', 'rough'):
    b = open('public/assets/men/vince-head.%s.glb' % tier, 'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n])
    m = j['meshes'][[x for x in j['nodes'] if x.get('name') == 'head'][0]['mesh']]['primitives'][0]
    t = m.get('targets', [])
    print('%s: the head\'s draw: rows of a point: %s; shapes %d; shapes holding a NORMAL row: %d; a TANGENT row: %d; extensions used: %s' % (tier, sorted(m['attributes']), len(t), sum('NORMAL' in x for x in t), sum('TANGENT' in x for x in t), j.get('extensionsUsed')))
PY
git checkout -q -- public tests pipeline
git status --short

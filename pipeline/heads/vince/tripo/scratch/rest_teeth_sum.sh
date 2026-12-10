#!/bin/bash
# rest_teeth_sum.sh <moves.json | -> <out log> [film file]: A SUM BY FILES for rest_teeth_film.bars.txt (line 6 of the standing list).
# No make, no draw. In the gate's game tree (/tmp/vh/game at a47f466e) it runs ONE row of a COPY of tests/faces.head.vince.test.ts,
# "at rest none of the mouth's light parts shows between the lips", in which nothing is changed but:
#   (a) the posed places of the points named in moves.json ({"point": [dx, dy, dz] in m}) are moved IN MEMORY before the cells are laid
#       (a move at rest adds the same to every posed place: the shapes are sums on the rest);
#   (b) for every cell a light part shows in, the triangle that shows is kept, and what stands above and below it in its column;
#   (c) one line "RT ..." more is printed per cell of the row (tier, state, eye) with those. The row's own lines and its own bar stay.
# "-" for moves.json: no point is moved (the file as it is). The copy is deleted after; the tree is put back. A third word: a film
# file to read in the placed one's stead (copied into the tree for the run, the tree put back after).
set -u
export PYTHONDONTWRITEBYTECODE=1
cd /tmp/vh/game || exit 1
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
[ $# -ge 3 ] && cp "$3" public/assets/men/vince-head.film.glb
python3 -B - <<'PY' || exit 2
import re
s = open('tests/faces.head.vince.test.ts').read()
a = s.index('const mouthPartsBetweenTheLips = ')
b = s.index("it.skipIf(!there)(\"at rest none of the mouth's light parts shows between the lips", a)
c = s.index('expect(light).toEqual(', b)
f, row = s[a:b], s[b:c]
def one(t, old, new):
    assert t.count(old) == 1, (old, t.count(old))
    return t.replace(old, new)
f = one(f, 'const P = posed(prim, face);',
  'const P = posed(prim, face).slice();\n      for (const [k, d] of Object.entries(RT_MOVES)) { const i = Number(k); P[3 * i] += d[0]!; P[3 * i + 1] += d[1]!; P[3 * i + 2] += d[2]!; }')
f = one(f, 'const shows = new Uint8Array(w * h);', 'const shows = new Uint8Array(w * h);\n      const who = new Int32Array(w * h).fill(-1);')
f = one(f, 'shows[gy * w + gx] = kind;', 'shows[gy * w + gx] = kind;\n              who[gy * w + gx] = t / 3;')
detail = r'''
      const isLight = (k: number) => shows[k]! >= 3 && shows[k]! <= 6;
      const tt: Record<string, number> = {};
      const above: Record<string, number> = {};
      const below: Record<string, number> = {};
      const box = [1e9, -1e9, 1e9, -1e9];
      for (let k = 0; k < w * h; k++)
        if (isLight(k)) {
          tt[who[k]!] = (tt[who[k]!] ?? 0) + 1;
          const gx = k % w;
          const gy = (k - gx) / w;
          let u = gy - 1;
          while (u >= 0 && isLight(u * w + gx)) u--;
          let v = gy + 1;
          while (v < h && isLight(v * w + gx)) v++;
          const nu = u >= 0 ? NAMES[shows[u * w + gx]!]! + " #" + who[u * w + gx] : "the box's edge";
          const nv = v < h ? NAMES[shows[v * w + gx]!]! + " #" + who[v * w + gx] : "the box's edge";
          above[nu] = (above[nu] ?? 0) + 1;
          below[nv] = (below[nv] ?? 0) + 1;
          box[0] = Math.min(box[0]!, gx); box[1] = Math.max(box[1]!, gx); box[2] = Math.min(box[2]!, gy); box[3] = Math.max(box[3]!, gy);
        }
      const named = new Set<number>(Object.keys(tt).map(Number));
      for (const o of [above, below]) for (const k of Object.keys(o)) { const m = / #(\d+)$/.exec(k); if (m) named.add(Number(m[1])); }
      const r5 = (x: number) => Math.round(x * 1e5) / 1e2;
      const tris = [...named].sort((p, q) => p - q).map((k) => {
        const ids = [prim.indices[3 * k]!, prim.indices[3 * k + 1]!, prim.indices[3 * k + 2]!];
        return { tri: k, kind: NAMES[kindOf(ids[0]!, ids[1]!, ids[2]!)]!, ids, restMm: ids.map((i) => [r5(prim.positions[3 * i]!), r5(prim.positions[3 * i + 1]!), r5(prim.positions[3 * i + 2]!)]), acrossUpDepthMm: ids.map((i) => [r5(dot(i, A)), r5(dot(i, U)), r5(dot(i, D))]) };
      });
      const detail = { cellsOfTriangle: tt, above, below, boxCells: box, x0Mm: r5(x0), y1Mm: r5(y1), tris };
'''
f = one(f, '      return { cells, light:', detail + '      return { detail, cells, light:')
row = one(row, 'if (!read) return;', 'if (!read) return;\n          console.log(`RT ${tier} | ${said} | ${view} | light ${read.light} | ${JSON.stringify(read.detail)}`);')
head = 'import { readFileSync as rtRead } from "node:fs";\nconst RT_MOVES: Record<string, number[]> = process.env.RT_MOVES && process.env.RT_MOVES !== "-" ? JSON.parse(rtRead(process.env.RT_MOVES, "utf8")) : {};\n'
open('tests/zz_rest_teeth_sum.test.ts', 'w').write(head + s[:a] + f + row + s[c:])
PY
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
RT_MOVES="$1" NO_COLOR=1 npx vitest run tests/zz_rest_teeth_sum.test.ts -t "light parts shows between the lips" --reporter=verbose > "$2" 2>&1
echo "vitest exit $?"
rm -f tests/zz_rest_teeth_sum.test.ts
git checkout -q -- public tests pipeline
git status --short

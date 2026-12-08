#!/usr/bin/env python3
"""mksipnear.py <tree>: writes <tree>/tests/zz.sipnear.test.ts, a copy of tests/scene.sal.sip-glass.test.ts with prints added and no check changed (never committed;
the caller removes it): for each sip and tier the nearest rim-to-lower-lip distance, its step, the rim point, the lip point (index, _PART, rest place), the lower lip
set by part, the greatest move of the lip shapes (the set is every point that moves more than half of it) and the point that holds it."""
import sys, re
t = sys.argv[1]; s = open(t + '/tests/scene.sal.sip-glass.test.ts').read(); n = 0
def sub(a, b):
    global s, n
    assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b); n += 1
sub("const most = Math.max(...all.map((x) => x.far));",
    "const most = Math.max(...all.map((x) => x.far));\n            { const top = all.find((x) => x.far === most)!; const pa = (top.mesh.geometry.getAttribute('_part') ?? top.mesh.geometry.getAttribute('_PART')) as THREE.BufferAttribute | undefined; (globalThis as any).__sipMost = (globalThis as any).__sipMost ?? {}; (globalThis as any).__sipMost[shapes.join('+')] = `greatest move ${(most * 1000).toFixed(3)} mm at index ${top.i} _PART ${pa ? pa.getX(top.i) : 'none'}, ${all.length} points move, ${all.filter((x) => x.far > most / 2).length} over half`; }")
sub("if (dl < minRimToLowerLipMm) minRimToLowerLipMm = dl;",
    "if (dl < minRimToLowerLipMm) { minRimToLowerLipMm = dl; (globalThis as any).__sipNear = { s, ri, k: loPts.indexOf(lp), rp: rp.toArray().map((q) => +(q * 1000).toFixed(3)), lp: lp.toArray().map((q) => +(q * 1000).toFixed(3)), mouth: mouth.toArray().map((q) => +(q * 1000).toFixed(3)), gp: gp.toArray().map((q) => +(q * 1000).toFixed(3)) }; }\n                  { const k = loPts.indexOf(lp); const x = lipLower[k]!; const a = (x.mesh.geometry.getAttribute('_part') ?? x.mesh.geometry.getAttribute('_PART')) as THREE.BufferAttribute | undefined; const g = globalThis as any; if (a && a.getX(x.i) !== 0 && dl < (g.__sipNearPiece?.d ?? Infinity)) g.__sipNearPiece = { d: dl, s, ri, i: x.i, part: a.getX(x.i) }; }")
sub("          let minRimToLowerLipMm = Infinity;", "          let minRimToLowerLipMm = Infinity; (globalThis as any).__sipNearPiece = null; (globalThis as any).__sipCirc = { all: Infinity, sAll: -1, iAll: -1, by: {} as Record<number, [number, number]> };")
# B3526 (2): the rim read as a circle (radius gRad at the glass's top, in the glass's own frame), not as 128 samples: each lower lip point's distance to the circle.
sub("              for (let ri = 0; ri < 128; ri++) {",
    "              { const iq = gq.clone().invert(); const C = (globalThis as any).__sipCirc; loPts.forEach((lp, k) => { const q = lp.clone().sub(gp).applyQuaternion(iq); const d = Math.hypot(Math.hypot(q.x, q.z) - gRad, q.y - gHalfH) * 1000; const i = lipLower[k]!.i; if (d < C.all) { C.all = d; C.sAll = s; C.iAll = i; } if (!C.by[i] || d < C.by[i][0]) C.by[i] = [d, s]; }); }\n              for (let ri = 0; ri < 128; ri++) {")
sub("          // B1099 (3): rim sits 0-2 mm from lower lip surface, <= 6 mm from point between lips, 0 cigar-glass > 1 mm\n",
    """          {
            const nr = (globalThis as any).__sipNear; const x = lipLower[nr.k]!;
            const pa = (x.mesh.geometry.getAttribute('_part') ?? x.mesh.geometry.getAttribute('_PART')) as THREE.BufferAttribute | undefined;
            const rp = x.mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
            const byPart: Record<string, number> = {};
            for (const l of lipLower) { const a = (l.mesh.geometry.getAttribute('_part') ?? l.mesh.geometry.getAttribute('_PART')) as THREE.BufferAttribute | undefined; const p = String(a ? a.getX(l.i) : 'none'); byPart[p] = (byPart[p] ?? 0) + 1; }
            console.log(`SIPNEAR ${tier} ${name}: nearest rim-to-lower-lip ${minRimToLowerLipMm.toFixed(4)} mm at step ${nr.s}, rim point ${nr.ri}; the lip point: index ${x.i}, _PART ${pa ? pa.getX(x.i) : 'none'}, at rest ${(rp.getX(x.i) * 1000).toFixed(1)}, ${(rp.getY(x.i) * 1000).toFixed(1)}, ${(rp.getZ(x.i) * 1000).toFixed(1)} mm; the lower lip set ${lipLower.length} points by part ${JSON.stringify(byPart)}; nearest rim-to-lips ${minRimToLipsMm.toFixed(3)} mm; WORLD mm rim ${JSON.stringify(nr.rp)} lip ${JSON.stringify(nr.lp)} mouth ${JSON.stringify(nr.mouth)} glass ${JSON.stringify(nr.gp)}; THE PIECE'S NEAREST ${JSON.stringify((globalThis as any).__sipNearPiece)}; SETS ${JSON.stringify((globalThis as any).__sipMost)}`);
            { const C = (globalThis as any).__sipCirc; const f = (i: number) => (C.by[i] ? `${C.by[i][0].toFixed(4)} mm at step ${C.by[i][1]}` : 'not in the set'); console.log(`SIPCIRC ${tier} ${name}: the rim as a circle: nearest of the whole set ${C.all.toFixed(4)} mm at step ${C.sAll} (point ${C.iAll}); point 5875: ${f(5875)}; the samples' nearest point ${x.i}: ${f(x.i)}; the 128 samples read ${minRimToLowerLipMm.toFixed(4)} mm`); }
          }
          // B1099 (3): rim sits 0-2 mm from lower lip surface, <= 6 mm from point between lips, 0 cigar-glass > 1 mm
""")
open(t + '/tests/zz.sipnear.test.ts', 'w').write(s); print('written, %d prints' % n)

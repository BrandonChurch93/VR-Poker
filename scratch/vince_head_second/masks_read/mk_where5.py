#!/usr/bin/env python3
# mk_where5.py <game tree>: writes tests/zz_pick_where5.browser.test.ts, a COPY of the faces' owner's mended
# tests/faces.vince-pick-lip-crossing.browser.test.ts (18852ea5; not edited) that changes no count and no bar and only hands out the five
# pictures the test itself reads (with the stick, without it, the flat upper-teeth part, the stick alone flat, the stick with the flat head).
# The copy is untracked and removed after the run. Out dir: env WHERE_OUT, name: env WHERE_NAME.
import sys, pathlib
g = pathlib.Path(sys.argv[1]); s = (g / 'tests/faces.vince-pick-lip-crossing.browser.test.ts').read_text()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
for v, u in (('withPx', 'withUrl'), ('noPx', 'noUrl'), ('partPx', 'partUrl'), ('pickAlonePx', 'aloneUrl'), ('pickWithLipPx', 'lipUrl')):
    rep('const %s = await readPixels(asUrl(await api.png()));' % v, 'const %s = asUrl(await api.png());\n        const %s = await readPixels(%s);' % (u, v, u))
rep('          teethYMax,\n          hidBox:', '          teethYMax,\n          urls: [withUrl, noUrl, partUrl, aloneUrl, lipUrl],\n          hidBox:')
rep('  hidBox: string;\n};', '  hidBox: string;\n  urls?: string[];\n};')
rep('import { beforeAll, describe, expect, it } from "vitest";', 'import { beforeAll, describe, expect, it } from "vitest";\nimport { writeFileSync } from "node:fs";')
rep('    reads.rough = await measureTier("rough");', '''    reads.rough = await measureTier("rough");
    for (const tier of ["film", "rough"] as const) {
      const u = reads[tier]!.urls ?? [];
      ["with", "no", "part", "alone", "lip"].forEach((n, i) => {
        if (u[i]) writeFileSync(`${process.env.WHERE_OUT}/${process.env.WHERE_NAME}.${tier}.${n}.png`, Buffer.from(u[i]!.split(",")[1]!, "base64"));
      });
    }''')
(g / 'tests/zz_pick_where5.browser.test.ts').write_text(s); print('written', len(s))

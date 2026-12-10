#!/usr/bin/env python3
# mk_where_test.py <game tree> : writes tests/zz_pick_where.browser.test.ts, a COPY of the faces' owner's
# tests/faces.vince-pick-lip-crossing.browser.test.ts (which is not edited) that changes no count and no bar and only hands out the four
# pictures the test itself reads (with the stick, without it, the stick alone flat, the stick with the flat head), so that WHERE the counted px
# lie can be read from files. The copy is untracked and is removed after the run. Out dir: env WHERE_OUT, name: env WHERE_NAME.
import sys, pathlib
g = pathlib.Path(sys.argv[1]); s = (g / 'tests/faces.vince-pick-lip-crossing.browser.test.ts').read_text()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
rep('const withPx = await readPixels(asUrl(await api.png()));', 'const withUrl = asUrl(await api.png());\n        const withPx = await readPixels(withUrl);')
rep('const noPx = await readPixels(asUrl(await api.png()));', 'const noUrl = asUrl(await api.png());\n        const noPx = await readPixels(noUrl);')
rep('const pickAlonePx = await readPixels(asUrl(await api.png()));', 'const aloneUrl = asUrl(await api.png());\n        const pickAlonePx = await readPixels(aloneUrl);')
rep('const pickWithLipPx = await readPixels(asUrl(await api.png()));', 'const lipUrl = asUrl(await api.png());\n        const pickWithLipPx = await readPixels(lipUrl);')
rep('          teethYMax,\n          hidBox:', '          teethYMax,\n          urls: [withUrl, noUrl, aloneUrl, lipUrl],\n          hidBox:')
rep('  hidBox: string;\n};', '  hidBox: string;\n  urls?: string[];\n};')
rep('import { beforeAll, describe, expect, it } from "vitest";', 'import { beforeAll, describe, expect, it } from "vitest";\nimport { writeFileSync } from "node:fs";')
rep('    reads.rough = await measureTier("rough");', '''    reads.rough = await measureTier("rough");
    for (const tier of ["film", "rough"] as const) {
      const u = reads[tier]!.urls ?? [];
      ["with", "no", "alone", "lip"].forEach((n, i) => {
        if (u[i]) writeFileSync(`${process.env.WHERE_OUT}/${process.env.WHERE_NAME}.${tier}.${n}.png`, Buffer.from(u[i]!.split(",")[1]!, "base64"));
      });
    }''')
(g / 'tests/zz_pick_where.browser.test.ts').write_text(s); print('written', len(s))

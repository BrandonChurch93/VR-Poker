#!/usr/bin/env python3
# mk_slit_where_test.py <game tree> : writes tests/zz_slit_where.browser.test.ts, a COPY of the faces' owner's
# tests/faces.vince-pick-teeth-slit.browser.test.ts (which is not edited) that changes no count and no bar and only hands out the three
# pictures the test itself reads at each camera (with the stick, without it, the flat picture of the upper teeth's part), so that WHERE the
# counted px lie can be read from files. The copy is untracked and is removed after the run. Out dir: env WHERE_OUT, name: env WHERE_NAME.
import sys, pathlib
g = pathlib.Path(sys.argv[1]); s = (g / 'tests/faces.vince-pick-teeth-slit.browser.test.ts').read_text()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
rep('const withPx = await readPixels(asUrl(await api.png()));', 'const withUrl = asUrl(await api.png());\n          const withPx = await readPixels(withUrl);')
rep('const noPx = await readPixels(asUrl(await api.png()));', 'const noUrl = asUrl(await api.png());\n          const noPx = await readPixels(noUrl);')
rep('const partPx = await readPixels(asUrl(await api.png()));', 'const partUrl = asUrl(await api.png());\n          const partPx = await readPixels(partUrl);')
rep('            ...m,\n            headPitchDeg: +headPitchDeg.toFixed(3),', '            ...m,\n            urls: [withUrl, noUrl, partUrl],\n            headPitchDeg: +headPitchDeg.toFixed(3),')
rep('  slitLighterPx: number;\n  headPitchDeg: number;\n};', '  slitLighterPx: number;\n  headPitchDeg: number;\n  urls?: string[];\n};')
rep('import { beforeAll, describe, expect, it } from "vitest";', 'import { beforeAll, describe, expect, it } from "vitest";\nimport { writeFileSync } from "node:fs";')
rep('''    roughReads = await measureTier("rough");''', '''    roughReads = await measureTier("rough");
    for (const r of [...filmReads, ...roughReads]) {
      const u = r.urls ?? [];
      ["with", "no", "part"].forEach((n, i) => {
        if (u[i]) writeFileSync(`${process.env.WHERE_OUT}/${process.env.WHERE_NAME}.${r.tier}.${r.camera}.${n}.png`, Buffer.from(u[i]!.split(",")[1]!, "base64"));
      });
    }''')
(g / 'tests/zz_slit_where.browser.test.ts').write_text(s); print('written', len(s))

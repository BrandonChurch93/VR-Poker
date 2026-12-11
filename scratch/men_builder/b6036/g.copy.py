# B6170, bar 3 (e): a scratch copy of tests/men.headcost.test.ts that, beside what the file does, chains a sha256 over
# the JSON of every sum of Vince's and of Donnie's head the game's own systems make (night.first, seeds 2 and 1987,
# 40,000 ticks). With B6170_NOSTORE=1 in the environment src/scenes/men/walkkept is mocked IN THE COPY ALONE to a
# store that keeps nothing. Prints alone; no source file changed. Removed after the run.
s = open("tests/men.headcost.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:70], s.count(a))
    s = s.replace(a, b)
sub('import { describe, expect, it, vi } from "vitest";\n',
    'import { describe, expect, it, vi } from "vitest";\nimport { createHash } from "node:crypto";\nconst GP = vi.hoisted(() => ({ parts: [] as string[] }));\nvi.mock("../src/scenes/men/walkkept", async (original) => {\n  const real = await original<typeof import("../src/scenes/men/walkkept")>();\n  if (!process.env.B6170_NOSTORE) return real;\n  return { ...real, makeWalkKept: () => ({ from: () => null, keep: () => {}, clear: () => {} }) };\n});\n')
sub("  const r = f(...a);\n", "  const r = f(...a);\n  GP.parts.push(`${who}:${JSON.stringify(r)};`);\n")
sub("      let twice = 0;\n", "      let twice = 0;\n      const GH = createHash(\"sha256\");\n      let GN = 0;\n      GP.parts.length = 0;\n")
sub("        night.engine.step(1);\n        if (n.sums.Vince! > v || n.sums.Donnie! > d) ticksWith++;\n",
    "        night.engine.step(1);\n        for (const p of GP.parts) GH.update(p);\n        GN += GP.parts.length;\n        GP.parts.length = 0;\n        if (n.sums.Vince! > v || n.sums.Donnie! > d) ticksWith++;\n")
sub("      const out: Read = {", "      console.log(`B6170G seed ${seed} | store ${process.env.B6170_NOSTORE ? \"keeps nothing\" : \"as it is\"} | ticks ${world().tick} | sums ${GN} | sha256 ${GH.digest(\"hex\")}`);\n      const out: Read = {")
open("tests/zz_b6170_g.test.ts", "w").write(s)
print("copy made")

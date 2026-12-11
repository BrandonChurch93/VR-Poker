# B6170: a scratch copy of tests/men.sipcuts.test.ts that, beside what the file does, chains a sha256 over every
# drawing of a second-start row: the JSON of what drawAt gives (face, now, drawn, breathM, sipOff, breathAct) and the
# places read() gives (the two wrists and the glass) as JavaScript prints them. Prints the sum and the count of
# drawings beside each row's MEASURED line. Prints alone; no source file changed; the copy's own clock is 900 s a row
# (it is not a row). Removed after the run.
s = open("tests/men.sipcuts.test.ts").read()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)
sub('import { describe, expect, it } from "vitest";\n', 'import { describe, expect, it, vi } from "vitest";\nvi.setConfig({ testTimeout: 900_000 });\nconst QH = { h: createHash("sha256"), n: 0 };\nconst qSum = (shown: unknown, at: { x: number; y: number; z: number }[]): void => {\n  const d = shown as Record<string, unknown>;\n  QH.h.update(JSON.stringify({ face: d.face ?? null, now: d.now, drawn: d.drawn, breathM: d.breathM, sipOff: d.sipOff, breathAct: d.breathAct }) + at.map((v) => `${v.x},${v.y},${v.z}`).join(";") + "|");\n  QH.n += 1;\n};\n')
sub("        const shown = man.drawAt(world, since + e * K);\n        first.push({ now: { name: shown.now.name, step: shown.now.step, as: shown.now.as }, at: read() });\n",
    "        const shown = man.drawAt(world, since + e * K);\n        const atQ0 = read();\n        qSum(shown, atQ0);\n        first.push({ now: { name: shown.now.name, step: shown.now.step, as: shown.now.as }, at: atQ0 });\n")
sub("          const now = man.drawAt(world, T2 + j * K).now;\n          const at = read();\n",
    "          const shownQ = man.drawAt(world, T2 + j * K);\n          const now = shownQ.now;\n          const at = read();\n          qSum(shownQ, at);\n")
sub("      const t0 = performance.now();\n      const r = await secondCuts(who, second, sip.name);\n      const ms = performance.now() - t0;\n",
    "      QH.h = createHash(\"sha256\");\n      QH.n = 0;\n      const t0 = performance.now();\n      const r = await secondCuts(who, second, sip.name);\n      const ms = performance.now() - t0;\n      console.log(`B6170Q ${who.who}, ${short(sip.name)} then \"${second}\" | drawings ${QH.n} | sha256 ${QH.h.digest(\"hex\")}`);\n")
open("tests/zz_b6170_q.test.ts", "w").write(s)
print("copy made")

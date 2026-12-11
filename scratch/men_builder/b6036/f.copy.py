# B6036 (7): a scratch copy of tests/men.facereads.test.ts that tallies, for the drawings WITH the pace alone, which
# lines of src/scenes/vince/built/man.ts asked faceAt (the frames of the stack inside that file). Removed after.
# No row and no source file is changed. Run on a commit's own copy of the test.
s = open("tests/men.facereads.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
sub("const calls = vi.hoisted(() => ({ faceAt: 0, faceMs: 0, applyBody: 0 }));",
    "const calls = vi.hoisted(() => ({ faceAt: 0, faceMs: 0, applyBody: 0, on: false, by: {} as Record<string, number>, now: [] as string[], perDraw: {} as Record<string, number> }));")
sub("faceAt: (...a: Parameters<typeof m.faceAt>) => { calls.faceAt++; ",
    "faceAt: (...a: Parameters<typeof m.faceAt>) => { calls.faceAt++; if (calls.on) { Error.stackTraceLimit = 60; const fr = (new Error().stack ?? \"\").split(\"\\n\").filter((l) => /built\\/man\\.ts/.test(l)).map((l) => { const mm = /man\\.ts:(\\d+)/.exec(l); return mm ? mm[1] : \"?\"; }).slice(0, 8); calls.by[fr.join(\"<\")] = (calls.by[fr.join(\"<\")] ?? 0) + 1; calls.now.push(fr[3] ?? \"?\"); } ")
sub("            const shown = man.drawAt(world, T2 + j * K);\n",
    "            calls.on = true; calls.now.length = 0;\n            const shown = man.drawAt(world, T2 + j * K);\n            calls.on = false; { const k = [...calls.now].sort().join(\"+\"); calls.perDraw[k] = (calls.perDraw[k] ?? 0) + 1; }\n")
sub("      const x = await readOf(who, sip.name);\n      console.log(`MEASURED ${title}:",
    "      for (const k of Object.keys(calls.by)) delete calls.by[k]; for (const k of Object.keys(calls.perDraw)) delete calls.perDraw[k];\n      const x = await readOf(who, sip.name);\n      console.log(`B6036F ${title}: draws ${x.draws}; starts ${x.r.starts}; paced calls ${x.paced}; BY ${JSON.stringify(Object.entries(calls.by).sort((p, q) => q[1] - p[1]))}; PERDRAW ${JSON.stringify(Object.entries(calls.perDraw).sort((p, q) => q[1] - p[1]))}`);\n      console.log(`MEASURED ${title}:")
open("tests/zz_b6036_f.test.ts", "w").write(s)
print("copy made")

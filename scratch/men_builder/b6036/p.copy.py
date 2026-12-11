# B6050 (4): a scratch copy of tests/men.pacestep.test.ts that prints every drawn step over the band's pace by name
# and by tick (the rows' own count, `out.fast`). No row and no source file is changed; the copy is removed after.
s = open("tests/men.pacestep.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
sub("      out.fast++;\n",
    "      out.fast++;\n      (globalThis as { B6050?: string[] }).B6050 ??= []; (globalThis as { B6050?: string[] }).B6050!.push(`B6050OVER ${who.who} ${from === \"rest\" ? \"rest\" : short(from)} | ${said} | the clip begun at tick ${st.since} | drawn step ${j + 1} of the read, tick ${st.since + j * K} | the clip's drawn step ${i} (its own step ${now[j]!.step} of ${short(now[j]!.name)}) | moved ${(moved * DEG).toFixed(3)} against ${(pace * DEG).toFixed(2)} degrees`);\n")
sub("      const r = await readOf(who, from);\n      console.log(saidOf(who, from, r));\n",
    "      const r = await readOf(who, from);\n      console.log(saidOf(who, from, r));\n      console.log(`B6050COUNT ${key}: ${r.fast} of ${r.counted}`);\n      for (const l of ((globalThis as { B6050?: string[] }).B6050 ?? []).filter((l) => l.startsWith(`B6050OVER ${who.who} ${from === \"rest\" ? \"rest\" : short(from)} |`))) console.log(l);\n")
open("tests/zz_b6050_over.test.ts", "w").write(s)
print("copy made")

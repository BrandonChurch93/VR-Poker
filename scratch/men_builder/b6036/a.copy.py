# B6092 (4): the 551 read whole: a scratch copy of tests/men.pacestep.test.ts that prints every counted step by name
# with its degrees, over or not. Prints alone; removed after.
s = open("tests/men.pacestep.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
sub("      out.counted++;\n",
    "      out.counted++;\n      ((globalThis as { B6092A?: string[] }).B6092A ??= []).push(`B6092ALL ${who.who} ${from === \\\"rest\\\" ? \\\"rest\\\" : short(from)} | ${said} | begun ${st.since} | drawn step ${j + 1} tick ${st.since + j * K} | the clip's drawn step ${i} (its own step ${now[j]!.step} of ${short(now[j]!.name)}) | moved ${(moved * DEG).toFixed(3)} against ${(pace * DEG).toFixed(2)}${(moved - pace) * DEG > PACE_WITHIN_DEGREES ? \\\" | OVER\\\" : \\\"\\\"}`);\n".replace('\\\\"','\\"').replace('\\"','"'))
sub("      const r = await readOf(who, from);\n      console.log(saidOf(who, from, r));\n",
    "      const r = await readOf(who, from);\n      console.log(saidOf(who, from, r));\n      console.log(`B6092COUNT ${key}: ${r.fast} of ${r.counted}`);\n      for (const l of ((globalThis as { B6092A?: string[] }).B6092A ?? []).filter((l) => l.startsWith(`B6092ALL ${who.who} ${from === \"rest\" ? \"rest\" : short(from)} |`))) console.log(l);\n")
open("tests/zz_b6092_all.test.ts", "w").write(s)
print("copy made")

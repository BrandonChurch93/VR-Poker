s = open("tests/men.siprelease.test.ts").read()
# A: the row of the eight, holding a list of six sixths in the release's place; every expect of the row soft.
a = '    const own = SIP_RELEASE.Vince!;\n    expect(own.fall, "his release, entry by entry")'
assert s.count(a) == 1
t = s.replace(a, '    const own = { fall: [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6] };\n    expect(own.fall, "his release, entry by entry")')
lines = t.split("\n")
st = next(i for i, l in enumerate(lines) if l.startswith('  it("Vince\'s own release is the eight'))
en = next(i for i in range(st + 1, len(lines)) if lines[i] == "  });")
for i in range(st + 1, en): lines[i] = lines[i].replace("expect(", "expect.soft(")
open("tests/zz_b6036_six.test.ts", "w").write("\n".join(lines))
# B: the new row asking for 9.
b = "toBeGreaterThanOrEqual(need);"
assert s.count(b) == 1
open("tests/zz_b6036_nine.test.ts", "w").write(s.replace(b, "toBeGreaterThanOrEqual(9);"))
print("copies made")

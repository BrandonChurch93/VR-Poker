# Makes a scratch copy of one row that reads on to its end: every expect( inside the row becomes expect.soft(.
import sys, re
src, dst, title = sys.argv[1], sys.argv[2], sys.argv[3]
lines = open(src).read().split("\n")
start = next(i for i, l in enumerate(lines) if l.startswith('  it("' + title))
end = next(i for i in range(start + 1, len(lines)) if lines[i] == "  });")
n = 0
for i in range(start + 1, end):
    c = lines[i].count("expect(")
    if c:
        lines[i] = lines[i].replace("expect(", "expect.soft(")
        n += c
open(dst, "w").write("\n".join(lines))
print(f"{dst}: row lines {start + 1} to {end + 1}, {n} expects made soft")

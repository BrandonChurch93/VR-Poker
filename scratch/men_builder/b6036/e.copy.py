# B6189 bar (a): the new row seen RED FIRST. A scratch copy of tests/men.walkempty.test.ts in which, in the night with
# the memory as it is, the store hands back a kept walk's turn moved by 1e-9 rad. Removed after.
s = open("tests/men.walkempty.test.ts").read()
a = "          if (stood) K.taken += 1;\n          return stood;\n"
assert s.count(a) == 1
s = s.replace(a, "          if (stood) K.taken += 1;\n          if (stood && !K.empty && stood.was !== undefined) return { ...stood, was: stood.was + 1e-9 };\n          return stood;\n")
open("tests/zz_b6189_e.test.ts", "w").write(s)
print("copy made")

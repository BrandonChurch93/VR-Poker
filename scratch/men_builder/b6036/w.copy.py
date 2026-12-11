# B6170 bar 6: the new row seen red first. A scratch copy of tests/men.walkshare.test.ts in which the asking with the
# share at other numbers has its laugh begin 8 ticks later than the asking with the share at nothing. Removed after.
s = open("tests/men.walkshare.test.ts").read()
a = "laugh: { since: s.actionSince, until"
assert s.count(a) == 1
s = s.replace(a, "laugh: { since: s.actionSince + (share === SHARES[0] ? 0 : 8), until")
open("tests/zz_b6170_w.test.ts", "w").write(s)
print("copy made")

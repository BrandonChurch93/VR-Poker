# The men's builder's two lines, as his mail of 12:31 PM MT (Dec 8, 2026) gives them (his f81fe18e is not on this machine).
p = "src/scenes/vince/parts.ts"; s = open(p).read().split("\n")
i = [k for k, l in enumerate(s) if l.lstrip().startswith('"C6.21":')]; assert len(i) == 1, i
ind = s[i[0]][: len(s[i[0]]) - len(s[i[0]].lstrip())]
s.insert(i[0] + 1, ind + '"D2.r04": { action: "laugh", flag: () => standIn("vince.action.laugh") },')
open(p, "w").write("\n".join(s))
p = "src/scenes/sal/puppet/system.ts"; s = open(p).read()
a = "if (act && !may) may = { action: act.action };"; assert s.count(a) == 1, s.count(a)
s = s.replace(a, "if (act && !may && !(s.action === act.action && T < s.actionUntil && s.actionSince >= s.lineSince)) may = { action: act.action };")
open(p, "w").write(s)
print("the men's two lines laid")

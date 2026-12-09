# B3867 (1), scratch only, never committed: for a row of play "who" the want asks only for the lines that can still be
# said at that tick. By src/talk/engine.ts (plan): of a "who" row ONE entry is said at each raise, and no entry of the
# 23 "who" rows answers another (`after` is empty in all 87), so nothing can follow the line that starts; another man's
# line comes from a later raise whose draw is not made yet. So the want of a "who" row is the answers alone: none.
p = 'src/sound/player.ts'
s = open(p).read()
a = '''  const mine = at < 0 ? null : m.entries[at];
'''
b = '''      : m.entries.filter((e) => e.id !== lineId && (answers(e) || (m.play === "who" && e.speaker !== mine?.speaker)));'''
assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, '').replace(b, '''      : m.entries.filter((e) => e.id !== lineId && answers(e));''')
open(p, 'w').write(s)

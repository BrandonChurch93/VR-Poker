# NOT RUN until the lead rules (a) and says the hand is this owner's: tests/talk.siren.test.ts, the two moved pins.
p = 'tests/talk.siren.test.ts'
s = open(p).read()
for old, new in [('  1987: { chain: "17f7f3c7b2c59215", lastTick: 113921 },', '  1987: { chain: "ce02366e72ee7eff", lastTick: 113921 },'),
                 ('  3: { chain: "661d1469c24b88b1", lastTick: 96524 },', '  3: { chain: "a62cb5907cf039ee", lastTick: 96524 },')]:
    assert s.count(old) == 1
    s = s.replace(old, new)
open(p, 'w').write(s)

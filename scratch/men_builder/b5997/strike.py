import sys
f=sys.argv[1]
def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n, '%s: found %d times, wanted %d: %s' % (p,s.count(a),n,a[:60]); open(p,'w').write(s.replace(a,b))
NOTE='(B5997 (3)(b), Dec 10, 2026: the mark is struck; the row read green three times alone, said in the commit)'
if f=='cutclock':
    p='tests/men.cutclock.test.ts'
    sub(p,'  for (const { name, played: P, keep } of MEN) (name === "Vince" ? it.fails : it)(`${name === "Vince" ? "NOT MET (B2906), 22 drawn steps: " : ""}${name}, every step of his sips cut by every clip of his, his rest begun at the clock\'s end`, () => {',
          '  // THE MARK STRUCK '+NOTE+': his row no longer reads over 18.\n  for (const { name, played: P, keep } of MEN) it(`${name}, every step of his sips cut by every clip of his, his rest begun at the clock\'s end`, () => {')
elif f=='sipcuts':
    p='tests/men.sipcuts.test.ts'
    sub(p,'    (who.who === "Vince" ? it.fails : it)(`${who.who === "Vince" ? "NOT MET (B2906), 22 drawn steps: " : ""}${who.who}: the cutter\'s clip is first drawn at most ${LATE_MOST_STEPS} drawn steps after the cut (B2623 (1)(b))`, () => {',
          '    // THE MARK STRUCK '+NOTE+': his row no longer reads over 18.\n    it(`${who.who}: the cutter\'s clip is first drawn at most ${LATE_MOST_STEPS} drawn steps after the cut (B2623 (1)(b))`, () => {')
elif f=='emptyhold':
    p='tests/men.emptyhold.test.ts'
    sub(p,'const NOT_MET_VINCE: readonly number[] = [0];','// Vince at yaw 0 was marked till B5997 (3)(b), Dec 10, 2026: the mark is struck; the two rows read green three times alone, said in the commit.\nconst NOT_MET_VINCE: readonly number[] = [];')
elif f=='moneyfar':
    p='tests/men.moneyfar.test.ts'
    sub(p,'looks: [0, -20], sips: Object.keys(vince.SIPS), notMet: true },','looks: [0, -20], sips: Object.keys(vince.SIPS), notMet: [0] as readonly number[] }, // yaw -20 was marked too till B5997 (3)(b), Dec 10, 2026: that mark is struck; the two rows read green three times alone, said in the commit')
    sub(p,'looks: [0, 20], sips: Object.keys(donnie.SIPS), notMet: false },','looks: [0, 20], sips: Object.keys(donnie.SIPS), notMet: [] as readonly number[] },')
    sub(p,'      (who.notMet ? it.fails : it)(`${who.notMet ? "NOT MET (B3155 (3)): " : ""}${who.who}, ${tier}, yaw ${want}:','      (who.notMet.includes(want) ? it.fails : it)(`${who.notMet.includes(want) ? "NOT MET (B3155 (3)): " : ""}${who.who}, ${tier}, yaw ${want}:')
print('struck in the working tree:', f)

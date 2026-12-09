import subprocess,io
subprocess.check_call(['git','mv','tests/join.oneglass.test.ts','tests/join.oneglass.walk.ts'])
p='tests/join.oneglass.walk.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:50],s.count(a))
    s=s.replace(a,b)
rep('''// ONE GLASS AT EACH PLACE, THE TABLE'S''','''// THE SHARED WALK of the six files tests/join.oneglass.<tier>.<seed>.test.ts (the lead's B1193 (2), Dec 5,
// 2026: one night a file, every assertion word for word; before, the six nights were the six tests of one
// file, tests/join.oneglass.test.ts, 1,063.91 s alone on a quiet machine). This file is no test file: each of
// the six calls `oneGlassNights` with its one tier and its one seed.
// ONE GLASS AT EACH PLACE, THE TABLE'S''')
rep('''describe("one glass is drawn at each of the four places, the table's (B510), and one fan in each man's hand, the table's (B505)", () => {
  for (const tier of TIERS) {''','''/** The tests of the nights of `seeds` on `tiers`: one test a night, as they stood in the one file. */
export const oneGlassNights = (tiers: readonly Tier[] = TIERS, seeds: readonly number[] = SEEDS): void => {
  describe("one glass is drawn at each of the four places, the table's (B510), and one fan in each man's hand, the table's (B505)", () => {
  for (const tier of tiers) {''')
rep('''    for (const seed of SEEDS) {
      it(`${tier}, seed ${seed}:''','''    for (const seed of seeds) {
      it(`${tier}, seed ${seed}:''')
assert s.rstrip().endswith('});')
s=s.rstrip()+"\n};\n"
open(p,'w').write(s)
for tier in ['rough','film']:
    for seed in [2,5,9]:
        open(f'tests/join.oneglass.{tier}.{seed}.test.ts','w').write(f'''// One night of tests/join.oneglass.walk.ts in a file of its own (the lead's B1193 (2), Dec 5, 2026): the {tier}
// tier, the night of seed {seed}. What is held, and why, is said at the head of that file.
import {{ oneGlassNights }} from "./join.oneglass.walk";

oneGlassNights(["{tier}"], [{seed}]);
''')

R='/home/user/workspace/VR-Poker/'
p=R+'tests/table.takeoff.test.ts'; s=open(p).read()
old='''  for (const item of ITEMS) {
    it(`${item}: still to since + 60, no hand takes it from since + 48, away at since + 196, nothing else moved`, () => {
      const n = night();
      n.step(3);
      const made = n.buy("bought.1", item);
      const t = made[0];
'''
new='''  /** Each item where the serve leaves it; and three moved by the player to other places Sal reaches, two of them on his right. */
  const CASES: [string, [number, number] | null][] = [...ITEMS.map((item): [string, null] => [item, null]), ["lighter", [-0.2, -0.1]], ["glass", [-0.26, -0.16]], ["whiskey_bottle", [0.12, -0.24]]];
  for (const [name, place] of CASES) {
    const item = place ? `${name} at (${place[0]}, ${place[1]})` : name;
    it(`${item}: still to since + 60, no hand takes it from since + 48, away at since + 196, nothing else moved`, () => {
      const n = night();
      n.step(3);
      const made = n.buy("bought.1", name);
      const t = made[0];
      if (place) { t.p = [place[0], t.p[1], place[1]]; n.step(30); }
'''
assert old in s; s=s.replace(old,new)
s=s.replace('''    console.log(`ROWS take-off, ${rows.length} items:''','''    console.log(`ROWS take-off, ${rows.length} cases:''')
s=s.replace('''    expect(rows.filter((r) => !r.includes("not asked")).length).toBeGreaterThanOrEqual(5);''','''    expect(rows.filter((r) => !r.includes("not asked")).length).toBe(20);''')
open(p,'w').write(s)
print('ok')

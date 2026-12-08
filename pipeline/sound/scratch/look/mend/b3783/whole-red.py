# B3783 (3)(c): the want takes the whole moment's lines. The unit pin, red first.
p='/home/user/workspace/VR-Poker/tests/livesound.demand.test.ts'; s=open(p).read()
i=s.index('''  it("names the later lines by the row's own play:'''); j=s.index('''  it("while the row's first line is speaking its next line is decoded''')
new='''  it("names the whole row's lines but the one that speaks, whatever the row's play: the talk says which of them it says (the lead's B3783 (3)(c))", () => {
    const whole = (momentId: string, but: string) => (MOMENT.get(momentId)?.entries ?? []).map((e) => e.id).filter((id) => id !== but);
    // E1.m01 is a sequence of 13 lines: at its second, the other twelve, the first among them.
    expect(laterLinesOfRow("E1.m01", "E1.02").length).toBe(12);
    expect(laterLinesOfRow("E1.m01", "E1.02").slice(0, 3)).toEqual(["E1.01", "E1.03", "E1.04"]);
    // D4.m01 is a pick, A6.m03 a who (Call): every other entry of each, in the file's order.
    for (const [momentId, lineId] of [["E1.m01", "E1.02"], ["D4.m01", "D4.05"], ["A6.m03", "A6.29"]]) {
      expect(laterLinesOfRow(momentId, lineId)).toEqual(whole(momentId, lineId));
      expect(laterLinesOfRow(momentId, lineId)).not.toContain(lineId);
      expect(laterLinesOfRow(momentId, lineId).length).toBe((MOMENT.get(momentId)?.entries.length ?? 0) - 1);
    }
    expect(laterLinesOfRow("D4.m01", "D4.05")).toContain("D4.02");
    expect(laterLinesOfRow("no.such.row", "E1.01")).toEqual([]);
  });

'''
s=s[:i]+new+s[j:]
if 'import { MOMENT }' not in s and 'MOMENT' not in s.split('describe(')[0]:
    a='import { createPlayer, laterLinesOfRow } from "../src/sound/player";\n'
    assert s.count(a)==1
    s=s.replace(a,a+'import { MOMENT } from "../src/talk/data";\n')
open(p,'w').write(s)

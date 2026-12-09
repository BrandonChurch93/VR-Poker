import sys
root='/home/user/workspace/VR-Poker/'
step=sys.argv[1]
if step=='test':
    p=root+'tests/sound.listenfirst.test.ts'
    s=open(p).read()
    a='import { measuredReasons, ofJob3 } from "../pipeline/sound/listenfirst.mjs";'
    assert s.count(a)==1
    s=s.replace(a,'import { measuredReasons, ofJob3, ASK_FIRST, askFirstLines } from "../pipeline/sound/listenfirst.mjs";')
    anchor='  it("a cut of Job 3 is a line made alone for it, or a row of one of its scenes", () => {'
    assert s.count(anchor)==1
    new='''  it("B5.02 and B9.06 stand first on the list, each with the row's word and what both hearings wrote beside it (B1056 (2))", () => {
    const row = (id: string, spoken: string) => ({ id, speaker: "Sal", spoken, files: [`public/audio/opus/voice/${id}.ogg`], reasons: ["x"] });
    const lines: string[] = askFirstLines([row("A1.01", "Ante up."), row("B9.06", "Lou's in Florida now."), row("B5.02", "Easy, twenty's the bet. Nobody needs a hero.")]);
    expect(lines[0]).toBe("## First of all");
    const items = lines.filter((l) => l.startsWith("- "));
    expect(items.length).toBe(2);
    expect(items[0].startsWith("- `B5.02` Sal")).toBe(true);
    expect(items[1].startsWith("- `B9.06` Sal")).toBe(true);
    expect(items[0]).toContain(`the row's word is "twenty's"; both hearings wrote "20's"`);
    expect(items[1]).toContain(`the row's word is "Lou's"; both hearings wrote "Lose"`);
    for (const l of items) { expect(l).toContain("STATED by a tool, not a hearing"); expect(l).toContain("UNKNOWN to the build which is said"); }
    expect(lines.join("\\n")).toContain("B1056 (2)");
    expect(askFirstLines([row("A1.01", "Ante up.")])).toEqual([]);
    // The two writings are the tool's own, as each cut's record holds them; and the list written on this branch opens with the section.
    for (const a of ASK_FIRST.rows) {
      const cut = JSON.parse(readFileSync(join(root, `audio/voice/cuts/${a.id}.json`), "utf8"));
      expect(cut.firstTakeShips.heard, a.id).toContain(a.word);
      expect(cut.firstTakeShips.heard, a.id).toContain(a.written);
    }
    const md = readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.md"), "utf8");
    expect(md.indexOf("## First of all")).toBeGreaterThan(0);
    expect(md.indexOf("## First of all")).toBeLessThan(md.indexOf("## By reason"));
    const json = JSON.parse(readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.json"), "utf8"));
    expect(json.first.map((f: { id: string }) => f.id)).toEqual(["B5.02", "B9.06"]);
  });

'''
    open(p,'w').write(s.replace(anchor,new+anchor))
elif step=='code':
    p=root+'pipeline/sound/listenfirst.mjs'
    s=open(p).read()
    b='/** The row whose other saying is named beside the one that ships'
    assert s.count(b)==1
    s=s.replace(b,'''/**
 * The rows Brandon's ear is asked about before any other, each with the row's word and what both hearings wrote in
 * its place. The lead's mail B1056 (2), Dec 5, 2026: "Put the two rows first on the listen-first list with the tool's
 * two writings beside each ("twenty's" as "20's", "Lou's" as "Lose"), so Brandon's ear is asked the right thing."
 */
export const ASK_FIRST = {
  rule: "the lead's mail B1056 (2), Dec 5, 2026",
  rows: [
    { id: "B5.02", word: "twenty's", written: "20's", note: "the tool wrote the number in figures" },
    { id: "B9.06", word: "Lou's", written: "Lose", note: "the tool wrote another word of English" },
  ],
};

/** The lines of the list's first section, in the order of ASK_FIRST. `rows`: the list's rows. Pure. */
export const askFirstLines = (rows) => {
  const got = ASK_FIRST.rows.map((a) => ({ a, r: rows.find((x) => x.id === a.id) })).filter((x) => x.r);
  if (!got.length) return [];
  return [
    "## First of all",
    "",
    `The rows Brandon's ear is asked about before any other (${ASK_FIRST.rule}). Each is its first take, shipped because its one remake was written the same way by both hearings (kit/addenda/009, section 5): not marked failed, not silent, no third take. Each is in the list below too, with every reason.`,
    "",
    ...got.map(({ a, r }) => `- \\`${r.id}\\` ${r.speaker}, "${r.spoken}" (${r.files.map((f) => `\\`${f}\\``).join(", ")}): the row's word is "${a.word}"; both hearings wrote "${a.written}" (STATED by a tool, not a hearing; ${a.note}). UNKNOWN to the build which is said. The ear is asked: is "${a.word}" what is said?`),
    "",
  ];
};

'''+b)
    c='''    "## By reason",\n    "",\n    ...[...kinds]'''
    assert s.count(c)==1
    s=s.replace(c,'''    ...askFirstLines(rows),\n    "## By reason",\n    "",\n    ...[...kinds]''')
    d='JSON.stringify({ rows: rows.length, withFile, list: rows, also }, null, 2)'
    assert s.count(d)==1
    s=s.replace(d,'JSON.stringify({ rows: rows.length, withFile, first: ASK_FIRST.rows.filter((a) => rows.some((r) => r.id === a.id)), list: rows, also }, null, 2)')
    open(p,'w').write(s)

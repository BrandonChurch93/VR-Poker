import sys, json
what=sys.argv[1]
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:70]); s=s.replace(a,b)
    open(p,'w').write(s)
L1='C1.03 (Vince, "Pace yourself."): the game\'s list holds no voice file for it; when it plays no file sounds, it lasts its silent length and its caption is shared out over that time by characters (B2359 (3)).'
L2='A line whose file is not on the site: a wait on it costs its whole bound once a press (B2359 (7)).'
if what=='row':
    edit('tests/livesound.played.test.ts',[
     ('import { gameRows, holdsWhere,','import { gameRows, holdsWhere, noteFaults, NOTES_HEADING,'),
     ('''  it("a road that is no longer in the code is a failure of the tool, not a silence", () => {''','''  it("B2384 (3): the lines the lead ruled into the file are kept in src/sound/plan.json and printed by the tool under a heading of their own; a line that does not end on its ruling is a fault", () => {
    // The lead's mail B2384 (3), Dec 7, 2026, 3:14 AM MT: "The ruled notes go into src/sound/plan.json and the tool
    // prints them under a heading of their own ... The two lines as you word them stand."
    const notes = [
      { ruling: "B2359 (3)", line: ''' + json.dumps(L1) + ''' },
      { ruling: "B2359 (7)", line: ''' + json.dumps(L2) + ''' },
    ];
    const plan = readPlan();
    expect(plan.notes).toEqual(notes);
    expect(noteFaults(plan.notes)).toEqual([]);
    const t = playedTable(gameRows(), readTree(), readPapers(), plan);
    expect(t.notes).toEqual(notes);
    expect(t.faults).toEqual([]);
    // In the file: the heading once, after every other heading, and each line once, as it stands in the plan.
    expect(NOTES_HEADING).toBe("## What the lead ruled to be written in this file");
    expect(file.split("\\n").filter((l) => l === NOTES_HEADING).length).toBe(1);
    const headings = file.split("\\n").filter((l) => l.startsWith("## "));
    expect(headings[headings.length - 1]).toBe(NOTES_HEADING);
    for (const n of notes) expect(file.split("\\n").filter((l) => l === `- ${n.line}`).length, n.ruling).toBe(1);
    expect(file.indexOf(`- ${notes[0].line}`)).toBeGreaterThan(file.indexOf(NOTES_HEADING));
    expect(file.indexOf(`- ${notes[1].line}`)).toBeGreaterThan(file.indexOf(`- ${notes[0].line}`));
    // On the made-up tree: no note, no heading; a note, the heading and its line.
    const bare = playedTable(rows, files);
    expect(bare.notes).toEqual([]);
    expect(playedText(bare)).not.toContain(NOTES_HEADING);
    const made = playedText({ ...bare, notes: [{ ruling: "B1 (2)", line: "A made-up thing is silent (B1 (2))." }] });
    expect(made).toContain(`${NOTES_HEADING}\\n`);
    expect(made.endsWith("- A made-up thing is silent (B1 (2)).\\n")).toBe(true);
    // Faults: no ruling, a ruling that is not a decision's number, a line that does not end on its ruling, the same line twice.
    expect(noteFaults([{ ruling: "B1 (2)", line: "A made-up thing is silent (B1 (2))." }])).toEqual([]);
    expect(noteFaults([{ line: "A made-up thing is silent." }]).length).toBe(1);
    expect(noteFaults([{ ruling: "the lead", line: "A made-up thing is silent (the lead)." }]).length).toBe(1);
    expect(noteFaults([{ ruling: "B1 (2)", line: "A made-up thing is silent (B3)." }]).length).toBe(1);
    expect(noteFaults([{ ruling: "B1", line: "" }]).length).toBe(1);
    expect(noteFaults([{ ruling: "B1", line: "It is so (B1)." }, { ruling: "B1", line: "It is so (B1)." }]).length).toBe(1);
    expect(noteFaults("x").length).toBe(1);
  });

  it("a road that is no longer in the code is a failure of the tool, not a silence", () => {''')])
if what=='tool':
    edit('src/sound/plan.json',[
     ('reads this file, checks it and prints it in PLAYED.md, and says for each entry where its `holds` words stand; an entry is never \\"plays today\\".",',
      'reads this file, checks it and prints it in PLAYED.md, and says for each entry where its `holds` words stand; an entry is never \\"plays today\\". `notes` (the lead\'s ruling B2384 (3), Dec 7, 2026): the lines the lead ruled to be written in PLAYED.md, each with its `ruling` and ending on it; the tool prints them as they stand here, under a heading of their own, and reads none of them from the code.",')])
    s=open('src/sound/plan.json').read()
    assert s.endswith('  }\n ]\n}\n')
    s=s[:-len(' ]\n}\n')]+' ],\n "notes": [\n  {\n   "ruling": "B2359 (3)",\n   "line": '+json.dumps(L1)+'\n  },\n  {\n   "ruling": "B2359 (7)",\n   "line": '+json.dumps(L2)+'\n  }\n ]\n}\n'
    json.loads(s); open('src/sound/plan.json','w').write(s)
    edit('src/sound/testing/played.mjs',[
     ('''  return { entries: file.entries, units, phaseOf: phaseOfUnits(units, order), kitWords: kitWordsOf(table) };
};''','''  return { entries: file.entries, units, phaseOf: phaseOfUnits(units, order), kitWords: kitWordsOf(table), notes: file.notes ?? [] };
};

/**
 * THE RULED LINES (the lead's ruling B2384 (3), Dec 7, 2026): `notes` of `src/sound/plan.json` holds the
 * lines the lead ruled to be written in this file, each { ruling, line }. The tool prints each line as
 * it stands there, under a heading of its own, after everything it reads from the code; it reads none of
 * them from the code. A note with no decision's number, or whose line does not end on that number in
 * brackets, or that stands twice, is a fault: the tool writes nothing and says which.
 */
export const NOTES_HEADING = "## What the lead ruled to be written in this file";
export const noteFaults = (notes) => {
  if (!Array.isArray(notes)) return ["notes: not a list"];
  const faults = [];
  notes.forEach((n, i) => {
    const at = `notes[${i}]`;
    if (typeof n?.ruling !== "string" || !/^B\\d+( \\(\\d+\\))?$/.test(n.ruling)) faults.push(`${at}: no ruling of the lead's (a decision's number, as "B2359 (3)")`);
    else if (typeof n.line !== "string" || !n.line.endsWith(`(${n.ruling}).`)) faults.push(`${at}: its line does not end on its ruling, "(${n.ruling})."`);
    else if (notes.findIndex((m) => m?.line === n.line) !== i) faults.push(`${at}: the same line stands twice`);
  });
  return faults;
};'''),
     ('''  const faults = plan ? [...planFaults(out, plan, stated), ...notRuled(plan.entries)] : [];''','''  const faults = plan ? [...planFaults(out, plan, stated), ...notRuled(plan.entries), ...noteFaults(plan.notes ?? [])] : [];'''),
     ('''  if (!(t.waiting ?? []).length) o.push("none");
  return o.join("\\n") + "\\n";''','''  if (!(t.waiting ?? []).length) o.push("none");
  // The lines the lead ruled into the file (B2384 (3)): as they stand in the plan, and only where there are some.
  const notes = t.notes ?? [];
  if (notes.length) {
    o.push("", NOTES_HEADING, "", `Each line below is a ruling of the lead's, kept in \\`${PLAN}\\` (\\`notes\\`) and printed here as it stands there. None is read from the code, and the tool checks none against it.`, "");
    for (const n of notes) o.push(`- ${n.line}`);
  }
  return o.join("\\n") + "\\n";''')])
    s=open('src/sound/testing/played.mjs').read()
    a="missingRoads, waiting, files: "
    assert s.count(a)==1
    s=s.replace(a,"missingRoads, waiting, notes: plan?.notes ?? [], files: "); open('src/sound/testing/played.mjs','w').write(s)
print('applied',what)

# B2359 (2): H1.10 on the listen-first list beside the units not met. Usage: apply-held.py <root> [row|tool]
import sys, json
root, what = sys.argv[1], sys.argv[2]
def edit(p, pairs):
    s = open(root + '/' + p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(root + '/' + p, 'w').write(s)
if what == 'row':
    edit('tests/sound.listenfirst.test.ts', [
     ('spanReading, notMetUnits, NOT_MET } from', 'spanReading, notMetUnits, NOT_MET, heldOutUnits, HELD_OUT } from'),
     ('''    for (const u of data.notMet) for (const id of u.rows) expect(data.list.some((r) => r.id === id), id).toBe(false);
  });
});
''', '''    for (const u of data.notMet) for (const id of u.rows) expect(data.list.some((r) => r.id === id), id).toBe(false);
  });
  it("H1.10, whose take again passed the machine checks and is held out for its words, is on the list beside them (B2359 (2))", () => {
    // The lead's mail B2359 (2), Dec 7, 2026, 2:51 AM MT: "H1.10 passed the machine checks and is held out by B544 (5),
    // its last word scored 0.001 by the aligner and no hearing placing its ten words: it stays out of the list. No third
    // take. It goes on the listen-first list beside the two units not met, with the words heard beside the script's."
    type Take = { file: string; onDisk: boolean; bought: string; sceneHeard: string; heard: { id: string; script: string; small: string; medium: string }[] };
    type Row = { id: string; speaker: string; script: string; cut: string; cutOnDisk: boolean; take: string; inTheList: boolean; timing: { passed: boolean; state: string; why: string } | null };
    type Unit = { unit: string; rows: Row[]; by: string; record: string; takes: Take[] };
    expect(HELD_OUT).toBe("pipeline/sound/rest/listen-heldout.json");
    const units: Unit[] = heldOutUnits();
    expect(units.map((u: Unit) => u.unit)).toEqual(["H1.10"]);
    const [u] = units;
    expect(u.by).toMatch(/the lead's mail B2359 \\(2\\)/);
    expect(u.record).toBe("audio/records/talk.H1.10.md");
    expect(u.takes.map((t) => t.file)).toEqual(["audio/voice/source/H1.10.take1.wav", "audio/voice/source/H1.10.take1.remake.wav"]);
    for (const t of u.takes) {
      expect(t.onDisk, t.file).toBe(true);
      expect(t.bought, t.file).toMatch(/^Dec 7, 2026, 2:23:\\d\\d AM MT$/);
    }
    // The words heard, each take's, beside the script's: STATED by a tool, read from the unit's own record.
    expect(u.takes[0].sceneHeard).toBe("Kid, give me a towel. A clean one. Forget it.");
    expect(u.takes[0].heard.map((h) => [h.id, h.small, h.medium])).toEqual([["H1.10", "Kid, give me a towel. A clean one. Forget it.", "Kid, give me a towel. A clean one. Forget it."]]);
    expect(u.takes[1].sceneHeard).toBe("Kid, get me a towel, a clean one. Forget it.");
    expect(u.takes[1].heard).toEqual([]);
    expect(u.rows.length).toBe(1);
    const [row] = u.rows;
    expect([row.id, row.speaker, row.script]).toEqual(["H1.10", "Sal", "Kid, get me a towel... a clean one... forget it."]);
    // Its cut is kept, of the take again; its words' times did not pass, and the tool says of which word; it is not in the game's list.
    expect([row.cut, row.cutOnDisk, row.take]).toEqual(["audio/voice/cuts/H1.10.wav", true, "H1.10.take1.remake"]);
    expect(row.timing?.passed).toBe(false);
    expect(row.timing?.why).toContain('"it." (score 0.001');
    expect(row.inTheList).toBe(false);
    const items = (JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, unknown> }).items;
    expect(items["H1.10"]).toBeUndefined();
    // The written list carries it, in the report and in its data, and judges nothing.
    const md = readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.md"), "utf8");
    expect(md).toContain("## Held out of the game's list for its words: the kept take passed its machine checks");
    for (const t of u.takes) expect(md).toContain(`\\`${t.file}\\``);
    expect(md).toContain('the scene as heard "Kid, get me a towel, a clean one. Forget it."');
    const data = JSON.parse(readFileSync(join(root, "pipeline/sound/reports/listen-first-job3.json"), "utf8")) as { heldOut: Unit[]; list: { id: string }[] };
    expect(data.heldOut.map((x) => x.unit)).toEqual(["H1.10"]);
    expect(data.list.some((r) => r.id === "H1.10")).toBe(false);
  });
});
''')])
if what == 'tool':
    open(root + '/pipeline/sound/rest/listen-heldout.json', 'w').write(json.dumps({
      "what": "Units whose kept take passed the machine checks and whose row is held out of the game's list for its words (the lead's ruling B544 (5)), which the lead put on the listen-first list by name. Nothing of them is in the game's list; every take of each is kept under audio/voice/source and the cut under audio/voice/cuts. Read by pipeline/sound/listenfirst.mjs, which reads the words heard from each unit's own record (audio/records/talk.<unit>.md) and the word times' state from the cut's own data: STATED by a tool, never a judgement of how a take sounds.",
      "units": [{"unit": "H1.10", "rows": ["H1.10"], "by": "the lead's mail B2359 (2), Dec 7, 2026, 2:51 AM MT"}]}, indent=1) + "\n")
    edit('pipeline/sound/listenfirst.mjs', [
     ('''/** The lines of the report for the units not met. */''', '''/**
 * Units whose kept take passed the machine checks and whose row is held out of the game's list for its words (the
 * lead's ruling B544 (5)), on this list by the lead's word (pipeline/sound/rest/listen-heldout.json; the lead's mail
 * B2359 (2), Dec 7, 2026: "It goes on the listen-first list beside the two units not met, with the words heard beside
 * the script's."). The words heard are read from the unit's own record, the word times' state from the cut's own data.
 */
export const HELD_OUT = "pipeline/sound/rest/listen-heldout.json";
export function heldOutUnits(base = root) {
  const file = path.join(base, HELD_OUT);
  if (!fs.existsSync(file)) return [];
  const lines = new Map(JSON.parse(fs.readFileSync(path.join(base, "script/lines.json"), "utf8")).map((l) => [l.id, l]));
  const items = JSON.parse(fs.readFileSync(path.join(base, "public/audio/manifest.json"), "utf8")).items ?? {};
  const esc = (x) => x.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&");
  return JSON.parse(fs.readFileSync(file, "utf8")).units.map((u) => {
    const recordFile = `audio/records/talk.${u.unit}.md`;
    const record = fs.existsSync(path.join(base, recordFile)) ? fs.readFileSync(path.join(base, recordFile), "utf8") : "";
    const takes = record.split(/^(?=## Take )/m).filter((part) => part.startsWith("## Take ")).map((part) => {
      const wav = (part.match(/^- Scene kept: `([^`]+\\.wav)`/m) ?? [])[1] ?? "";
      const bought = (part.match(/^## Take [^\\n]*?\\(bought ([^;)]+)/) ?? [])[1] ?? "";
      const sceneHeard = (part.match(/The scene as heard \\(STATED by a tool\\): "([^"]*)"/) ?? [])[1] ?? "";
      const heard = [];
      for (const id of u.rows) {
        const m = part.match(new RegExp(`${esc(id)}: the row "([^"]*)"; small\\\\.en heard "([^"]*)"; medium\\\\.en heard "([^"]*)"`));
        if (m) heard.push({ id, script: m[1], small: m[2], medium: m[3] });
      }
      return { file: wav, onDisk: wav !== "" && fs.existsSync(path.join(base, wav)), bought, sceneHeard, heard };
    });
    const rows = u.rows.map((id) => {
      const dataFile = path.join(base, "audio/voice/cuts", `${id}.json`);
      const cut = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : null;
      const wav = `audio/voice/cuts/${id}.wav`;
      return { id, speaker: lines.get(id)?.speaker ?? "", script: lines.get(id)?.spoken ?? "", cut: wav, cutOnDisk: fs.existsSync(path.join(base, wav)), take: cut?.take ?? "", inTheList: items[id] !== undefined, timing: cut?.timing ? { passed: cut.timing.passed === true, state: cut.timing.state ?? "", why: cut.timing.why ?? "" } : null };
    });
    return { unit: u.unit, rows, by: u.by, record: recordFile, takes };
  });
}
/** The lines of the report for the units held out for their words. */
export const heldOutLines = (units) =>
  !units.length
    ? []
    : [
        "## Held out of the game's list for its words: the kept take passed its machine checks",
        "",
        `Units whose kept take passed the machine checks and whose row is held out of the game's list because the tool could not place its words (the lead's ruling B544 (5)); named here by the lead (\\`${HELD_OUT}\\`). Nothing of them ships and no third take is made; no bar is lowered and no script is changed to fit a take. The words heard are STATED by a tool (\\`small.en\\` and \\`medium.en\\`), read from the unit's own record; the word times' state is the forced aligner's, read from the cut's own data. Whether the voice says the words heard or the hearing writes them so is UNKNOWN: nobody in the build can hear.`,
        "",
        ...units.flatMap((u) => [
          `- \\`${u.unit}\\` (${u.rows.map((r) => `\\`${r.id}\\``).join(", ")}); ${u.by}; its record \\`${u.record}\\``,
          ...u.rows.map((r) => `    - \\`${r.id}\\` ${r.speaker}, the script "${r.script}"; the cut kept \\`${r.cut}\\`${r.cutOnDisk ? "" : " (NOT ON DISK)"}, of the take \\`${r.take}\\`; ${r.inTheList ? "IN THE GAME'S LIST" : "not in the game's list"}; its word times: ${r.timing ? `${r.timing.passed ? "passed" : r.timing.state}${r.timing.why ? `: ${r.timing.why}` : ""}` : "no data"}`),
          ...u.takes.flatMap((t, i) => [
            `    - ${i === 0 ? "the first take" : "the take again"}, bought ${t.bought}: \\`${t.file}\\`${t.onDisk ? "" : " (NOT ON DISK)"}; the scene as heard "${t.sceneHeard}"`,
            ...t.heard.map((h) => `        - \\`${h.id}\\`, the script "${h.script}"; small.en heard "${h.small}"; medium.en heard "${h.medium}"`),
          ]),
        ]),
        "",
      ];
/** The lines of the report for the units not met. */'''),
     ('''  const notMet = notMetUnits();
''', '''  const notMet = notMetUnits();
  const heldOut = heldOutUnits();
'''),
     ('''    ...notMetLines(notMet),
  ].join("\\n");''', '''    ...notMetLines(notMet),
    ...heldOutLines(heldOut),
  ].join("\\n");'''),
     ('''list: rows, also, notMet }, null, 2)''', '''list: rows, also, notMet, heldOut }, null, 2)'''),
     ('''${notMet.length ? `, and ${notMet.length} units not met after the take again` : ""}.`);''', '''${notMet.length ? `, and ${notMet.length} units not met after the take again` : ""}${heldOut.length ? `, and ${heldOut.length} held out for their words` : ""}.`);'''),
    ])
print('applied', what)

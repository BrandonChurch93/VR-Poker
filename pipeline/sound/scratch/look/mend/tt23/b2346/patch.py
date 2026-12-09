p='pipeline/sound/listenfirst.mjs'
s=open(p).read()
old='export const ALSO = "pipeline/sound/rest/listen-also.json";\n'
new=old+r'''
/**
 * Units not met after the take again, on this list by the lead's word (pipeline/sound/rest/listen-notmet.json; the
 * lead's mail B2346 (2), Dec 7, 2026: "Keep both takes of each on your disk and put the two units on the listen-first
 * list with the words heard beside the script's."). Nothing of such a unit is in the game's list. The words heard are
 * read from the unit's own record, where the hearings wrote them for each take: STATED by a tool, not by an ear.
 */
export const NOT_MET = "pipeline/sound/rest/listen-notmet.json";
export function notMetUnits(base = root) {
  const file = path.join(base, NOT_MET);
  if (!fs.existsSync(file)) return [];
  const lines = new Map(JSON.parse(fs.readFileSync(path.join(base, "script/lines.json"), "utf8")).map((l) => [l.id, l]));
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return JSON.parse(fs.readFileSync(file, "utf8")).units.map((u) => {
    const recordFile = `audio/records/talk.${u.unit}.md`;
    const record = fs.existsSync(path.join(base, recordFile)) ? fs.readFileSync(path.join(base, recordFile), "utf8") : "";
    const takes = record.split(/^(?=## Take )/m).filter((part) => part.startsWith("## Take ")).map((part) => {
      const wav = (part.match(/^- Scene kept: `([^`]+\.wav)`/m) ?? [])[1] ?? "";
      const bought = (part.match(/^## Take [^\n]*?\(bought ([^;)]+)/) ?? [])[1] ?? "";
      const heard = [];
      for (const id of u.rows) {
        const m = part.match(new RegExp(`${esc(id)}: the row "([^"]*)"; small\\.en heard "([^"]*)"; medium\\.en heard "([^"]*)"`));
        if (m) heard.push({ id, speaker: lines.get(id)?.speaker ?? "", script: m[1], small: m[2], medium: m[3] });
      }
      return { file: wav, onDisk: wav !== "" && fs.existsSync(path.join(base, wav)), bought, heard };
    });
    return { unit: u.unit, rows: u.rows, by: u.by, record: recordFile, takes };
  });
}
/** The lines of the report for the units not met. */
export const notMetLines = (units) =>
  !units.length
    ? []
    : [
        "## Not met after the take again: not in the game's list, both takes kept",
        "",
        `Units whose first take and its one take again both missed a machine check (\`${NOT_MET}\`). Nothing of them ships and no third take is made; no bar is lowered and no script is changed to fit a take. The words heard are STATED by a tool (two hearings, \`small.en\` and \`medium.en\`), read from the unit's own record; a row of the unit that is not named under a take had no other word written there by both hearings. Whether the voice says the words heard or the hearing writes them so is UNKNOWN: nobody in the build can hear.`,
        "",
        ...units.flatMap((u) => [
          `- \`${u.unit}\` (${u.rows.map((r) => `\`${r}\``).join(", ")}); ${u.by}; its record \`${u.record}\``,
          ...u.takes.flatMap((t, i) => [
            `    - ${i === 0 ? "the first take" : "the take again"}, bought ${t.bought}: \`${t.file}\`${t.onDisk ? "" : " (NOT ON DISK)"}`,
            ...t.heard.map((h) => `        - \`${h.id}\` ${h.speaker}, the script "${h.script}"; small.en heard "${h.small}"; medium.en heard "${h.medium}"`),
          ]),
        ]),
        "",
      ];
'''
assert s.count(old)==1
s=s.replace(old,new)
old2='''  const { rows, withFile, also } = listenFirstJob3();
'''
new2='''  const { rows, withFile, also } = listenFirstJob3();
  const notMet = notMetUnits();
'''
assert s.count(old2)==1
s=s.replace(old2,new2)
old3='''"] : []),
  ].join("\\n");'''
assert s.count(old3)==1, s.count(old3)
s=s.replace(old3,'''"] : []),
    ...notMetLines(notMet),
  ].join("\\n");''')
old4=', list: rows, also }, null, 2)'
assert s.count(old4)==1
s=s.replace(old4,', list: rows, also, notMet }, null, 2)')
old5='''${also.length ? `, and ${also.length} named by the lead that are not of Job 3` : ""}.`);'''
assert s.count(old5)==1
s=s.replace(old5,'''${also.length ? `, and ${also.length} named by the lead that are not of Job 3` : ""}${notMet.length ? `, and ${notMet.length} units not met after the take again` : ""}.`);''')
open(p,'w').write(s)

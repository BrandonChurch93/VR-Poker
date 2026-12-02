// What a description tool says it hears in the cut of a cue or a wordless sound, alone (the manager's answer of
// Dec 2, 2026, 12:48 AM MT, point 1). No ElevenLabs call and no credits. The description is STATED by a tool: it is
// not one of the machine checks of kit/11-TALK.md, section 7, and "No remake is bought on a description alone."
//
//   node pipeline/sound/heard.mjs --id <row id> --heard "<the tool's answer, word for word>" --question "<what it was asked>" [--other "<why it reads as another kind of sound>"]
//   node pipeline/sound/heard.mjs --list      the cues and wordless sounds that have a cut and no description yet
//
// It keeps audio/records/cues-heard.json, writes audio/records/CUES-HEARD.md (first the rows heard as another kind
// of sound than the tag asks for) and puts the description in the scene's own record beside the script's tag.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const flag = (name) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] ?? true : null);
const cutsDir = path.join(root, "audio/voice/cuts");
const dataFile = path.join(root, "audio/records/cues-heard.json");
const listFile = path.join(root, "audio/records/CUES-HEARD.md");
const lines = JSON.parse(fs.readFileSync(path.join(root, "script/lines.json"), "utf8"));
const data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : [];
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";
const cutOf = (id) => {
  const f = path.join(cutsDir, `${id}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
};
const wordless = () => fs.readdirSync(cutsDir).filter((n) => n.endsWith(".json")).map((n) => cutOf(n.slice(0, -5))).filter((c) => c && c.kind !== "line");

if (flag("list")) {
  for (const c of wordless()) if (!data.some((d) => d.id === c.id && d.scene?.start === c.scene.start && d.scene?.end === c.scene.end)) console.log(`${c.id} (${c.piece}, ${c.speaker}, ${c.kind}): audio/voice/cuts/${c.id}.wav`);
  process.exit(0);
}

const id = flag("id");
if (id) {
  const cut = cutOf(id);
  const row = lines.find((l) => l.id === id);
  const heard = flag("heard");
  if (!cut || !row || row.kind === "line" || typeof heard !== "string") {
    console.error("Needs --id of a cue or wordless sound that has a cut, and --heard \"<the tool's answer>\".");
    process.exit(1);
  }
  const other = flag("other");
  const entry = { id, piece: cut.piece, speaker: cut.speaker, kind: row.kind, tag: row.text, sent: cut.text_sent, heard, question: flag("question") ?? "", tool: "evaluate_audio (a tool of the workspace; no ElevenLabs credits, MEASURED by the lead Dec 2, 2026)", file: `audio/voice/cuts/${id}.wav`, scene: cut.scene, seconds: cut.seconds, when: mtNow(), otherKind: typeof other === "string" ? other : null };
  const at = data.findIndex((d) => d.id === id);
  if (at >= 0) data[at] = entry;
  else data.push(entry);
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 1) + "\n");
}

// The list for Review stop 2.
const row = (d) => `| \`${d.id}\` | ${d.piece} | ${d.speaker} | ${d.kind} | ${d.tag} | ${d.heard} | ${d.otherKind ?? ""} | ${d.seconds} s | ${d.when} |`;
const head = ["| Row | Scene | Speaker | Kind | The script's tag | What the tool says it hears (STATED) | Why it reads as another kind | Cut | Described |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- |"];
const others = data.filter((d) => d.otherKind);
const same = data.filter((d) => !d.otherKind);
const waiting = wordless().filter((c) => !data.some((d) => d.id === c.id));
fs.writeFileSync(
  listFile,
  [
    "# Cues and wordless sounds, as a tool hears them",
    "",
    "For Review stop 2. Every cue and wordless sound of a voice scene bought above the stop row, with the script's tag and a blind description of that row's cut alone.",
    "",
    "- The description is STATED by a tool (`evaluate_audio`, a tool of the workspace; it costs no ElevenLabs credits). It is a model's text, not a hearing. Nobody in the build can hear.",
    "- The tool was given a copy of the cut under `out/work/` with a name that says nothing, and a question that does not say what the tag is. The question is kept with each answer in `audio/records/cues-heard.json`.",
    "- It is not one of the machine checks of `kit/11-TALK.md`, section 7. \"No remake is bought on a description alone.\"",
    "- Which rows stand first is the buyer's reading of the two texts side by side (the tag and the description), not a hearing.",
    "- Written by `node pipeline/sound/heard.mjs`.",
    "",
    `## Heard as another kind of sound than the tag asks for (${others.length})`,
    "",
    ...(others.length ? [...head, ...others.map(row)] : ["None."]),
    "",
    `## Heard as the kind of sound the tag asks for (${same.length})`,
    "",
    ...(same.length ? [...head, ...same.map(row)] : ["None."]),
    "",
    `## Cut, not described yet (${waiting.length})`,
    "",
    ...(waiting.length ? waiting.map((c) => `- \`${c.id}\` (${c.piece}, ${c.speaker})`) : ["None."]),
    "",
  ].join("\n"),
);

// The scene's own record: the description beside the script's tag.
const MARK = { start: "<!-- cues heard: written by pipeline/sound/heard.mjs; made again each time -->", end: "<!-- end of cues heard -->" };
for (const piece of [...new Set(data.map((d) => d.piece))]) {
  const file = path.join(root, "audio/records", `talk.${piece}.md`);
  if (!fs.existsSync(file)) continue;
  const old = fs.readFileSync(file, "utf8");
  const a = old.indexOf(MARK.start);
  const b = old.indexOf(MARK.end);
  const bare = (a >= 0 && b > a ? old.slice(0, a) + old.slice(b + MARK.end.length) : old).trimEnd();
  const body = data.filter((d) => d.piece === piece).map((d) => `- \`${d.id}\` (${d.speaker}, ${d.kind}). The script's tag: "${d.tag}". Sent as: "${d.sent}". The cut alone (\`${d.file}\`, ${d.scene.start} to ${d.scene.end} s of the scene, ${d.seconds} s), described blind by \`evaluate_audio\` on a copy under \`out/work/\`, ${d.when}; asked: "${d.question}"; it answered (STATED by the tool, not a hearing): "${d.heard}".${d.otherKind ? ` Reads as ANOTHER KIND of sound than the tag asks for: ${d.otherKind}.` : " Reads as the kind of sound the tag asks for."} Not a machine check; no remake is bought on a description alone`);
  fs.writeFileSync(file, `${bare}\n\n${MARK.start}\n## Cues and wordless sounds, described blind\n\n${body.join("\n")}\n${MARK.end}\n`);
}
console.log(`CUES-HEARD.md: ${others.length} heard as another kind, ${same.length} as the kind asked for, ${waiting.length} not described yet.`);

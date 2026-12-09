import { timeCuts, heldForItsWords } from "/home/user/workspace/VR-Poker/pipeline/sound/timing.mjs";
import fs from "node:fs";
const d = "/home/user/workspace/VR-Poker/audio/voice/cuts";
const ids = fs.readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).filter((id) => { const c = JSON.parse(fs.readFileSync(`${d}/${id}.json`)); return (c.of === "rest9" || String(c.piece ?? "").startsWith("rest.")) && c.timing?.passed === false; });
const rows = timeCuts({ cutsDir: d, ids, write: false });
for (const r of rows) console.log(r.id ?? r.cut.id, r.cut.speaker ?? "", (r.cut.wordTimes ?? []).length, "w", r.sound.to.toFixed(2), "|", r.verdict.passed, "|", r.verdict.state, "|", r.verdict.by, "|", JSON.stringify(r.verdict.moved ?? null), "|", String(r.verdict.why).slice(0, 260));

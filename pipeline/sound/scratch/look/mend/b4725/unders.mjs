// A read only, by the men's builder's print (B4725): every cue the script lays "under the line",
// the line it is laid under (the entry before it in its moment), both lengths as public/audio/manifest.json
// says them, and by how many ticks the cue ends after that line when laid at half of it (src/talk/tuning.ts underLineAt).
import fs from "node:fs";
const root = process.argv[2] || ".";
const J = (p) => JSON.parse(fs.readFileSync(`${root}/${p}`, "utf8"));
const moments = J("script/moments.json").moments;
const lines = new Map(J("script/lines.json").map((l) => [l.id, l]));
const man = J("public/audio/manifest.json");
const src = fs.readFileSync(`${root}/src/talk/tuning.ts`, "utf8");
const at = Number(/underLineAt:\s*([0-9.]+)/.exec(src)[1]);
const rows = man.rows || man.lines || man;
const find = (id) => { for (const k of Object.keys(man)) { const v = man[k]; if (v && typeof v === "object" && v[id] && v[id].pieces) return v[id]; } return man[id] && man[id].pieces ? man[id] : null; };
const secs = (id) => { const r = find(id); return r ? r.pieces.reduce((s, p) => s + p.seconds, 0) : null; };
const soundTo = (id) => { const r = find(id); return r && r.timing && r.timing.sound ? r.timing.sound.to : null; };
const t = (s) => Math.max(1, Math.round(s * 60));
const out = [];
for (const m of moments) {
  let host = null;
  for (const e of m.entries) {
    if (e.lands !== "under the line") { host = e; continue; }
    const l = lines.get(e.id) || {};
    const own = secs(e.id), pooled = l.sound_id && l.sound_id !== e.id ? l.sound_id : null;
    const hostS = host ? secs(host.id) : null;
    const row = { cue: e.id, speaker: e.speaker, text: l.text, kind: e.kind, sound_id: l.sound_id ?? null, moment: m.id, under: host ? host.id : null, underSpeaker: host ? host.speaker : null, cueSeconds: own, cueSoundEnds: soundTo(e.id), lineSeconds: hostS };
    if (own != null && hostS != null) {
      const lt = t(hostS), ct = t(own), begin = Math.round(lt * at);
      row.lineTicks = lt; row.cueTicks = ct; row.beginsAt = begin; row.endsAfterLineBy = begin + ct - lt;
      row.roomTicks = lt - begin; row.roomSeconds = +((lt - begin) / 60).toFixed(3);
    }
    out.push(row);
  }
}
console.log(`underLineAt ${at}; cues laid "under the line" in script/moments.json: ${out.length}`);
for (const r of out) console.log(JSON.stringify(r));
const over = out.filter((r) => r.endsAfterLineBy > 0);
console.log(`end after their line: ${over.length}: ${over.map((r) => `${r.cue} under ${r.under} by ${r.endsAfterLineBy} ticks`).join("; ")}`);
console.log(`no file of their own in the manifest: ${out.filter((r) => r.cueSeconds == null).map((r) => `${r.cue}${r.sound_id ? " (sound_id " + r.sound_id + ")" : ""}`).join(", ") || "none"}`);

import fs from "node:fs"; import { execSync } from "node:child_process";
const lines = JSON.parse(fs.readFileSync("script/lines.json","utf8")); const L = Array.isArray(lines)?lines:lines.lines;
const byId = new Map(L.map(l=>[l.id,l]));
const man = JSON.parse(fs.readFileSync("public/audio/manifest.json","utf8"));
const join = JSON.parse(execSync("git show origin/agent/whole-game:public/audio/manifest.json",{maxBuffer:1e8}).toString());
const has = (m,id)=> JSON.stringify(m).includes(`"${id}"`);
const csv = fs.readFileSync("audio/LEDGER.csv","utf8").split("\n");
const lf = JSON.parse(fs.readFileSync("pipeline/sound/reports/listen-first-job3.json","utf8"));
const lfArr = lf.list ?? [];
const price=0.4399;
const sets = { Sal:["F1.01","F1.02","F1.03","F1.04","F1.05"], Vince:["F1.17"], Donnie:["F1.31","F1.32","F1.33","F1.34","F1.35"] };
for (const [m, ids] of Object.entries(sets)) {
  console.log("== "+m);
  for (const f of ids) {
    const cues = L.filter(l=>l.kind==="cue" && l.sound_id===f && l.speaker===m).map(l=>l.id);
    for (const id of [f, ...cues]) {
      const l = byId.get(id); 
      const led = csv.filter(r=> new RegExp(`,(${id.replace(".","\\.")}|rest\\.[A-Z0-9.m]+),`).test(r) && (r.includes(`,${id},`) || r.includes(id+" ") || r.includes(id+")")));
      let len=""; try { const j=JSON.parse(fs.readFileSync(`public/audio/opus/voice/${id}.json`,"utf8")); len = (j.seconds??j.duration??j.length??"")} catch{}
      const sent = l ? (l.v4 ?? `${l.tag??""} ${l.spoken??""}`) : "?";
      console.log(`${id}${id===f?"":" (cue of "+f+")"} | kind ${l?.kind} | sent "${String(sent).slice(0,70)}" | chars ${String(sent).length} cost ${Math.ceil(String(sent).length*price)} | mine ${has(man,id)} len ${len} | join ${has(join,id)} | listenfirst ${lfArr.some(x=>x.id===id)} | ledger rows ${led.length}`);
    }
  }
}

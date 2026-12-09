import fs from "node:fs";
const root="/home/user/workspace/VR-Poker";process.chdir(root);
const { isRest9Row } = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const { restNow } = await import(`${root}/pipeline/sound/restplan.mjs`);
const now=restNow();const rows=now.ledger.filter(isRest9Row);
const bought=new Set();
for(const r of rows){ if(!Number(r.credits_charged))continue; const m=/\(([A-Z][^()]*)\)/.exec(r.note.replace(/\(kit[^)]*\)/,"")); const ids=m?m[1].split(" ").filter(x=>/^[A-H]\d+\./.test(x)):[r.row_id]; ids.forEach(i=>bought.add(i)); }
const man=JSON.parse(fs.readFileSync("public/audio/manifest.json","utf8"));
const c={};const ex={};
for(const id of bought){ const it=man.items[id]; if(!it||!fs.existsSync(`public/audio/mp3/voice/${id}.mp3`)){(ex.nofile??=[]).push(id);continue;} const t=it.timing; const k=!t?"no timing":`${t.passed?"passed":"NOT passed"} | ${t.state??""} | ${t.by??""}`; c[k]=(c[k]??0)+1; if(!/aligner/i.test(k)||/NOT/.test(k)) (ex[k]??=[]).push(id); }
console.log(c); console.log(ex);
for(const id of ["B6.r01","C8.r01"]){const it=man.items[id];console.log(id,JSON.stringify(it.pieces[0]).slice(0,200),JSON.stringify(it.timing.sound))}
console.log(Object.keys(man).join(","));

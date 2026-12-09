import fs from "node:fs";
const j=JSON.parse(fs.readFileSync("public/audio/manifest.json","utf8"));const arr=Array.isArray(j.items)?j.items:Object.entries(j.items).map(([k,v])=>({id:k,...v}));
const lf=JSON.parse(fs.readFileSync("pipeline/sound/reports/listen-first-job3.json","utf8")).list;
for(const id of process.argv.slice(2)){const x=arr.find(a=>a.id===id);const r=lf.find(a=>a.id===id);
console.log(`${id}: ${x?x.pieces[0].seconds+" s":"NO FILE"} | LF: ${r?r.reasons.map(s=>s.slice(0,Number(process.env.W??260))).join(" || "):"-"}`)}

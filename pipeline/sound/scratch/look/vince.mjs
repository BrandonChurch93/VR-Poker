import fs from "node:fs";
import { voiceGain } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/ship.mjs";
const root="/home/user/workspace/VR-Poker/";
const c=JSON.parse(fs.readFileSync(root+"config/showcase.json","utf8"));
const m=JSON.parse(fs.readFileSync(root+"public/audio/manifest.json","utf8"));
const lines=new Map(JSON.parse(fs.readFileSync(root+"script/lines.json","utf8")).map(l=>[l.id,l]));
const rows=[];
for (const [id,it] of Object.entries(m.items)) { const l=lines.get(id); if(!l||l.speaker!=="Vince"||!it.pieces?.length) continue; const p=it.pieces[0]; if(typeof p.lufs!=="number") continue; const g=voiceGain(p,c.mix); rows.push({id,kind:l.kind,words:(it.timing?.words??[]).length,lufs:p.lufs,peak:p.peakDb,gain:g.gainDb,by:g.by,held:g.heldDb,played:Math.round((p.lufs+g.gainDb)*10)/10}); }
const sp=rows.filter(r=>r.words>0);
const med=(a)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)];};
console.log("Vince rows with words:",sp.length,"shipped LUFS min/median/max",Math.min(...sp.map(r=>r.lufs)),med(sp.map(r=>r.lufs)),Math.max(...sp.map(r=>r.lufs)));
console.log("played (lufs+gain) min/median/max",Math.min(...sp.map(r=>r.played)),med(sp.map(r=>r.played)),Math.max(...sp.map(r=>r.played)),"; held by peak:",sp.filter(r=>r.by==="peak").length);
for (const id of ["D2.r04","D1.r01","D1.r03","C6.21","F1.33"]) { const it=m.items[id]; if(!it) continue; const p=it.pieces[0]; console.log(id, JSON.stringify({lufs:p.lufs,peak:p.peakDb,...voiceGain(p,c.mix)}), "played", Math.round((p.lufs+voiceGain(p,c.mix).gainDb)*10)/10); }
for (const [id,it] of Object.entries(m.items)) if(/^bed\./.test(id)) { const p=it.pieces[0]; console.log(id,"file",p.lufs,"LUFS (fold",p.foldLufs??"-",") trim",c.mix.trimDb[id]??0); }

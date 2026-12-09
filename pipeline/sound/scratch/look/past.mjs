const root="/home/user/workspace/VR-Poker";process.chdir(root);
import fs from "node:fs";
const R = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const { restNow } = await import(`${root}/pipeline/sound/restplan.mjs`);
const now=restNow(); const ledger=now.ledger; const charged=R.rest9Charged(ledger);
const mine=(k)=>ledger.filter(r=>R.isRest9Row(r)&&r.row_id===k);
const fresh=now.units.filter(u=>!mine(u.key).length);
const played=fresh.filter(u=>u.plays>0);
const unplayed=fresh.filter(u=>!(u.plays>0));
const pc=(ids)=>R.REST9.runs.map(k=>(R.shareVoiced(now.table.rows,ids,k).share*100).toFixed(1)).join(" / ");
const out=[];
out.push(`charged ${charged}; units never bought ${fresh.length}: a night speaks ${played.length} (${played.reduce((t,u)=>t+u.credits,0)} credits, ${played.reduce((t,u)=>t+u.keep.length,0)} rows); no night speaks ${unplayed.length} (${unplayed.reduce((t,u)=>t+u.credits,0)} credits, ${unplayed.reduce((t,u)=>t+u.keep.length,0)} rows)`);
out.push(`share today (first / later / doing): ${pc(now.voiced)}`);
let sum=0; const have=new Set(now.voiced); let mark=500; const marks=[];
let n=0;
for(const u of played){ n++; sum+=u.credits; for(const id of u.keep) if(!R.REST9.tagHeld.ids.includes(id) || true) have.add(id);
  const tag=u.held.some(h=>h.includes("clause"))?" TAG":"";
  out.push(`${n}. ${u.key}${u.how==="scene"?` [${u.keep.join(" ")}]`:""} ${u.credits} sum ${sum} (${u.perCredit.toFixed(4)})${tag}`);
  while(sum>=mark){ marks.push(`at ${mark} (after unit ${n}, sum ${sum}): ${pc(have)}`); out.push(`   -- ${marks[marks.length-1]}`); mark+=500; }
}
marks.push(`at the end (${sum}): ${pc(have)}`); out.push(`   -- ${marks[marks.length-1]}`);
out.push("MARKS"); out.push(...marks);
out.push("UNPLAYED: "+unplayed.map(u=>`${u.key} ${u.credits}`).join("; "));
const again=now.units.filter(u=>mine(u.key).length);
out.push("BOUGHT, rows still without a voice: "+again.map(u=>`${u.key}[${u.keep.join(" ")}] ${u.credits} takes ${mine(u.key).length}`).join("; "));
fs.writeFileSync("/tmp/look/past.out",out.join("\n"));
console.log(out.slice(0,3).join("\n")); console.log(out.slice(out.indexOf("MARKS")).join("\n").slice(0,5000));

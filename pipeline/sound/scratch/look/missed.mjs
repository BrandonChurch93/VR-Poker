import fs from "node:fs";
const root="/home/user/workspace/VR-Poker";process.chdir(root);
const R = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const { restNow } = await import(`${root}/pipeline/sound/restplan.mjs`);
const { textSent } = await import(`${root}/pipeline/sound/lib/scene.mjs`);
const now=restNow(); const byId=new Map(now.lines.map(l=>[l.id,l]));
const mine=(k)=>now.ledger.filter(r=>R.isRest9Row(r)&&r.row_id===k);
for(const u of now.units.filter(u=>mine(u.key).length)){
  const rows=mine(u.key);
  console.log(`\n## ${u.key} | ${u.credits} cr | plays ${u.plays.toFixed(2)} | perCredit ${u.perCredit?.toFixed?.(4)} | takes ${rows.length}`);
  for(const id of u.ids){const l=byId.get(id);console.log(`   ${id} ${l.speaker} keep=${u.keep.includes(id)} sent: ${textSent(l)}`)}
  for(const r of rows){const n=r.note;const i=n.indexOf("kept ");console.log(`   note: ...${n.slice(Math.max(0,i)).slice(0,500)}`)}
}

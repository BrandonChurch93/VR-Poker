const root="/home/user/workspace/VR-Poker";process.chdir(root);
const R = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const { restNow } = await import(`${root}/pipeline/sound/restplan.mjs`);
const { readLedger } = await import(`${root}/pipeline/sound/lib/ledger.mjs`);
const now=restNow(); const ledger=now.ledger; const charged=R.rest9Charged(ledger);
const mine=(k)=>ledger.filter(r=>R.isRest9Row(r)&&r.row_id===k);
const fresh=now.units.filter(u=>!mine(u.key).length);
const walk=R.restWalk(fresh,R.REST9.ceiling,charged);
const sum=(a)=>a.reduce((t,u)=>t+u.credits,0), rows=(a)=>a.reduce((t,u)=>t+u.keep.length,0);
console.log(`charged ${charged}; units never bought ${fresh.length} (${sum(fresh)} credits)`);
console.log(`to buy under the ceiling: ${walk.buy.length} units, ${rows(walk.buy)} rows, ${sum(walk.buy)} credits -> ends at ${walk.credits}`);
console.log(`over the ceiling: ${walk.over.length} units, ${rows(walk.over)} rows, ${sum(walk.over)} credits; unplayed ${walk.unplayed.length} units ${sum(walk.unplayed)} credits; held ${walk.held.length}`);
const after=new Set([...now.voiced,...walk.buy.flatMap(u=>u.keep)]);
for(const k of R.REST9.runs){console.log(k,(R.shareVoiced(now.table.rows,now.voiced,k).share*100).toFixed(1),"->",(R.shareVoiced(now.table.rows,after,k).share*100).toFixed(1))}
const again=now.units.filter(u=>mine(u.key).length);
console.log(`units bought once whose rows are still without a voice: ${again.length}: `+again.map(u=>`${u.key} ${u.credits}`).join("; ")+` = ${sum(again)}`);
console.log("next 12:",walk.buy.slice(0,12).map(u=>`${u.key} ${u.credits}`).join("; "));
console.log("scenes to come:",walk.buy.filter(u=>u.how==="scene").map(u=>`${u.key} ${u.credits}`).join("; "));
console.log("over, first 10:",walk.over.slice(0,10).map(u=>`${u.key} ${u.credits}`).join("; "));
{
  const againRows=again.flatMap(u=>u.keep); const cost=sum(again);
  const w2=R.restWalk(fresh,R.REST9.ceiling,charged+cost);
  const after2=new Set([...now.voiced,...againRows,...w2.buy.flatMap(u=>u.keep)]);
  console.log(`B: second takes first (${cost}), then ${w2.buy.length} units ${rows(w2.buy)} rows ${sum(w2.buy)} credits -> ${w2.credits}`);
  for(const k of R.REST9.runs){console.log("B",k,(R.shareVoiced(now.table.rows,after2,k).share*100).toFixed(1))}
  const onlyAgain=new Set([...now.voiced,...againRows]);
  for(const k of R.REST9.runs){console.log("second takes alone",k,(R.shareVoiced(now.table.rows,onlyAgain,k).share*100).toFixed(1))}
  console.log("again rows:",again.map(u=>`${u.key}[${u.keep.join(" ")}] plays ${u.plays?.toFixed?.(2)}`).join("; "));
  console.log("B buys:",w2.buy.map(u=>`${u.key} ${u.credits}`).join("; "));
  const all=new Set([...now.voiced,...fresh.flatMap(u=>u.keep),...againRows]);
  console.log("walk A buys:",walk.buy.map(u=>`${u.key} ${u.credits} p${u.plays?.toFixed?.(2)}`).join("; "));
}

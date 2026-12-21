import { readFileSync } from "node:fs";
const logs = [19,21].map(day=>readFileSync(new URL("./dec"+day+".log",import.meta.url),"utf8")
  .split("\n").filter(s=>s.startsWith("TRACE ")).map(s=>JSON.parse(s.slice(6))));
const same = (a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fmt=JSON.stringify;
const diff=(a,b)=>{const n=a.findIndex((v,i)=>!same(v,b[i]));const i=n<0?a.length:n;return [a[i],b[i]]};
for (const a of logs[0]) {
  const b=logs[1].find(v=>v.seed===a.seed); if(!b)continue;
  console.log("SEED",a.seed);
  for(const [label,fn] of Object.entries({
    phase:r=>Object.values(r.orders).flatMap(o=>o.phases.map(([t,p])=>[t,o.item,p])).sort((a,b)=>a[0]-b[0]),
    move:r=>r.moves,
    cash:r=>r.taps.map(v=>v.slice(0,3)),
    admission:r=>r.taps.map(v=>[v[0],v[1],!!v[6]]),
    debit:r=>r.tally.bill.debits,
  })) console.log(label,fmt(diff(fn(a),fn(b))));
  for (const r of [a,b]) {
    const {served,bill,lastTick,ending,replies}=r.tally;
    const orders=Object.values(r.orders);
    console.log(lastTick,served.length,bill.debits.length,bill.debits.reduce((s,d)=>s+d.dollars,0),
      fmt(r.rows.map(v=>[v.item,v.pressed,v.left,v.by,v.dollars,v.price,v.ticksSaid,v.after,v.lastG102,v.earLines,v.earComing])),
      "lift errors",orders.filter(o=>o.slide&&(!o.slide[1]||!o.slide[2])).length,
      "plate errors",r.rows.filter(v=>v.apart||v.after!=="BUY"||v.ticksSaid!==180).length);
    if(r.seed===166)console.log(fmt([ending,replies.at(-1),r.taps.find(t=>t[0]===22231)]));
    if(r.seed===30)console.log(fmt([ending,r.taps.find(t=>t[0]===9031)]));
    if(r.seed===51)console.log(fmt(r.taps.filter(t=>[6031,8131,8431].includes(t[0]))));
    if(process.argv.includes(String(r.seed))) for(const o of orders)
      console.log([o.item,o.pressed,o.cash,o.free,o.held?.join(":"),o.paid,o.betShort,o.phases.map(v=>v[0]).join("/"),o.exit?.slice(0,4).join(":")].join(" "));
  }
}

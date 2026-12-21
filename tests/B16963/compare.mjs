// Offline only: the test does NOT import a replay dump as an oracle.
import { readFileSync } from "node:fs";
import { deepStrictEqual } from "node:assert";
const read = (file, label) => readFileSync(file,"utf8").split("\n")
  .filter(line=>line.includes(label+" {")).map(line=>JSON.parse(line.slice(line.indexOf(label+" {")+label.length+1)));
const before=read(new URL("../B16957/dec21.log",import.meta.url),"TRACE");
const after=read(process.argv[2],"ROTATION");
for(const seed of [7,18,30,35,51,93,166,198]) {
  const old=before.find(x=>x.seed===seed), now=after.find(x=>x.seed===seed);
  const end=seed===51?18549:old.tally.lastTick;
  const served=old.tally.served.filter(s=>s.served<=end);
  deepStrictEqual(now.rows,old.rows);
  deepStrictEqual(now.served,served);
  deepStrictEqual(now.bill.deliveries,old.tally.bill.deliveries.slice(0,served.length));
  deepStrictEqual(now.bill.debits,old.tally.bill.debits.filter(d=>d.tick<=end));
  deepStrictEqual(now.bill.antes,old.tally.bill.antes.filter(d=>d.tick<=end));
  deepStrictEqual(now.bill.wagers,old.moves.filter(([tick])=>tick<=end).map(([tick,dollars,move])=>({tick,dollars,move})));
  deepStrictEqual(now.replies,old.tally.replies.filter(d=>d.observed<=end));
  deepStrictEqual(now.ending,old.tally.ending);
  console.log(seed,end,"identical: departures",now.rows.length,"deliveries",served.length,"debits",now.bill.debits.length,"antes",now.bill.antes.length,"moves",now.bill.wagers.length,"replies",now.replies.length);
}

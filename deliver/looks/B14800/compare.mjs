// Read both saved reports. No game import, edits or execution.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const same = (x,y) => JSON.stringify(x)===JSON.stringify(y);
function traces(file,sha) {
  const bytes=readFileSync(file);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
  const records=JSON.parse(bytes).testResults[0].assertionResults;
  assert.equal(records.length,2);
  return Object.fromEntries(records.map(r=>[r.meta.trace.route,r]));
}
const old=traces(process.argv[2],"500676d2fee1832f480132a5f496aadaff7a76ee974f763a0f2063b9f523448b");
const now=traces(process.argv[3],"7d1ada8b2961b14803f3479b30bd27e33932f23272a7e18606cef110b69e8dab");
const range=(at,n)=>Array.from({length:n},(_,i)=>at+i);
const diff=(left,right)=>left.filter(l=>!right.some(r=>same(l,r)));
for(const route of ["three men","Donnie only"]) {
  const a=old[route].meta.trace,b=now[route].meta.trace;
  const n=route==="three men"?0:120;
  const fields=["inputs","events","other","dispatched","lines","sounds","talkNotes","actions","ring","ringInPot","through"];
  for(const key of fields) assert.deepEqual(b[key],a[key],route+" "+key);
  assert.deepEqual(b.serves,range(5268,284));
  assert.deepEqual(b.live,range(5552,n));
  assert.deepEqual(b.sal,b.live);
  assert.deepEqual(b.frames,range(0,n).map(i=>Math.floor(i/4)));
  assert.deepEqual(b.wrong,[]);
  assert.deepEqual(b.errors,[]);
  assert.equal(now[route].status,n?"failed":"passed");
  console.log(JSON.stringify({route,status:now[route].status,oldStatus:old[route].status,
    unchanged:fields,wipeTicks:n,onlyBefore:diff(a.body,b.body),onlyAfter:diff(b.body,a.body)},null,2));
}
console.log("Comparison reproduced. Focused result remains RED, not a release pass.");

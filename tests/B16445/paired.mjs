// node paired.mjs [trial.log] from this directory. No engine or poses here.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const records = file => readFileSync(file, "utf8").split("\n").filter(s=>s.includes("FLIGHT {"))
  .map(s=>JSON.parse(s.split("FLIGHT ")[1]));
const red=records("red.log"), trial=records(process.argv[2] ?? "trial.log");
assert.equal(red.length,trial.length);
const changes = ["dp","dr","jointR","tipR"];
const mm = n => +(1000*n).toFixed(3);
const peaks = a => Object.fromEntries(changes.map(key=>{
  const best=a.reduce((a,b)=>a[key]>b[key]?a:b);
  return [key,[mm(best[key]),best.tick]];
}));
let frames=0;
for(const tier of ["rough","film"])for(const scenario of ["MOUSE","ALONE","RUNNING","EAST","WEST","SHORT"]){
  const select=r=>r.scenario===scenario&&r.tier===tier;
  const a=red.filter(select), b=trial.filter(select);
  assert.equal(a.length,scenario==="MOUSE"?173:75);
  assert.equal(a.length,b.length);
  const changed=[];
  for(const [i,x] of a.entries()){
    const y=b[i];
    if(i)assert.equal(x.tick,a[i-1].tick+1);
    for(const key of ["tick","action","step","answering","release","where","pos","velocity","data","owner","held","called","free","events","share","dl","jointL","tipL","left","L"])
      assert.deepEqual(x[key],y[key],key+" at "+x.tick);
    if(y.R!==x.R){
      assert.equal(scenario,"MOUSE");
      assert(y.tick>=618&&y.tick<664);
      assert(y.order.includes("cash")&&!y.order.includes("line"));
      assert(y.skin<=x.skin, "farther from the stack at "+x.tick);
      changed.push(y.tick);
    }else{
      for(const key of Object.keys(x))if(!changes.includes(key))assert.deepEqual(x[key],y[key],key+" at "+x.tick);
    }
    frames++;
  }
  if(scenario==="MOUSE"){
    for(let t=644;t<=648;t++)assert(changed.includes(t));
    assert.equal(changed.length,changed.at(-1)-changed[0]+1);
    for(const [start,end] of [[618,647],[644,648],[648,671],[672,766]]){
      const range=r=>r.tick>=start&&r.tick<=end;
      console.log(JSON.stringify({tier,start,end,before:peaks(a.filter(range)),after:peaks(b.filter(range))}));
    }
    for(const tick of changed){
      const x=a.find(r=>r.tick===tick), y=b.find(r=>r.tick===tick);
      console.log(JSON.stringify({tier,tick,skinBefore:mm(x.skin),skinAfter:mm(y.skin),pad:mm(y.dp),wrist:mm(y.dr),tip:mm(y.tipR)}));
    }
  }
  console.log(JSON.stringify({tier,scenario,frames:a.length,changed}));
}
assert.equal(frames,red.length);
console.log("Matched",frames,"consecutive draws across twelve histories.");

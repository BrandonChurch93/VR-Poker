// Compare evidence files, not dirtied code checkouts. Run beside the JSONs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [before,joined,after] = ["802f114e2","e3d4a7570","f3a23739c"];
for (const tier of ["rough","film"]) {
  const read=(commit,suffix="")=>{
    const data=JSON.parse(readFileSync(new URL(commit+"-"+tier+suffix+".json",import.meta.url)));
    assert(data.commit.startsWith(commit)&&data.tier===tier&&data.seed===93);
    return data;
  };
  const a=read(before), b=read(joined), c=read(after);
  assert.deepEqual(a.records,b.records);
  assert.deepEqual(a.hashes,b.hashes);
  assert.deepEqual(Object.keys(b.hashes).filter(key=>b.hashes[key]!==c.hashes[key]),["after"]);
  const old=read(joined,"-seek").rows, next=read(after,"-seek").rows;
  assert.equal(next.length,4);
  assert.deepEqual(b.records.map(r=>r.post.length),[7,2,3,2]);
  assert.deepEqual(c.records.map(r=>r.post.length),[7,2,0,0]);
  for(const [i,r] of c.records.entries()){
    const source=b.records[i], seek=next[i];
    for(const key of ["ids","since","touch","release","cuts","from","to","end","landed","held"])
      assert.deepEqual(r[key],source[key]);
    for(const key of ["ids","release","end","atRoll","seeks","spin","earlySamples","early","lateDifferences"])
      assert.deepEqual(seek[key],old[i][key]);
    assert.deepEqual(seek.lateDifferences,[]);
    assert.deepEqual(seek.atRoll,r.ids);
    assert(r.max<=.06);
    if(i<2){
      assert.deepEqual(r,source);
      assert.equal(seek.actual,old[i].actual);
    }else{
      for(const key of ["held","post","outside","props","sweeps","outsideSweep"]) assert.deepEqual(r[key],[]);
      assert.deepEqual(r.propSweep,r.ids.map(id=>[r.release+1,id,"roll.Vince.0"]));
    }
    console.log(tier,r.hand,"held",r.held.length,"post",source.post.length,r.post.length,
      "stack intervals",source.sweeps.length+source.outsideSweep.length,r.sweeps.length+r.outsideSweep.length,
      "props",source.props.length,r.props.length,"prop intervals",source.propSweep.length,r.propSweep.length,
      "max step mm",r.max*1000,"seeks",seek.seeks,"early cuts",seek.earlySamples);
  }
}

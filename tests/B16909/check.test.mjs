import assert from "node:assert/strict";
import {test} from "node:test";
import {describe,snapshot} from "./check.mjs";
const answers=seq=>Array.from(seq,(c,i)=>({ask:"ref-"+i,when:new Date(1e12+i*1000).toISOString(),
  heard:({a:"A VHS machine.",b:"A zipper.",p:"A small plastic door opens.",n:"No audio provided."})[c]??"other",c}));
const result=seq=>describe("T1",answers(seq));
test("855 is historical, never order permission",()=>{
  const s=snapshot();
  assert.deepEqual([s.status,s.afterFirst,s.afterOneRemakeEach],["BLOCKED",25529,25565]);
});
for(const seq of ["p","bpp","bbp","aab","aaa","abp","nnnp","nnnn","bnnnn","bnap"]){
  test("M50 "+seq,()=>{
    const d=result(seq);
    assert.equal(d.partExceptionForReview,["aab","aaa"].includes(seq));
    assert.equal(d.review,["bbp","aab","aaa","abp","nnnn","bnnnn","bnap"].includes(seq));
    assert(d.listenFirst&&!d.automaticRemake);
  });
}
test("whole never triggers component exception",()=>assert(!describe("joined",answers("aaa")).partExceptionForReview));
for(const seq of ["","a","ab","n","nnn","nnnnp","pp","bppp","bxp"]){
  test("reject incomplete, unknown or overlong "+seq,()=>assert.throws(()=>result(seq)));
}
for(const bad of [{heard:"V.H.S."},{heard:"Nothing."},{when:"yesterday"},{ask:""},{approved:true}]){
  test("reject "+JSON.stringify(bad),()=>assert.throws(()=>describe("T2",[{...answers("p")[0],...bad}])));
}
test("no ask shared between parts",()=>{
  const seen=new Set();
  describe("T1",answers("p"),seen);
  assert.throws(()=>describe("T2",answers("p"),seen));
});

import assert from "node:assert/strict";
import {test} from "node:test";
import {describe,snapshot,bind} from "./check.mjs";
import {partPrompt,PART_ROWS} from "../../pipeline/sound/lib/parts.mjs";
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
const records=["T1","T2","T3","joined"].map((key,i)=>({key,sha256:String(i).repeat(64),call:i===3?null:"test"+i}));
const header={row:"tape.load",measured:"pass"};
const parts=records.slice(0,3).map(r=>r.sha256);
const joined={...header,...records[3],parts};
const first={...header,...records[0],model:"eleven_text_to_sound_v3",seconds:1,prompt_influence:.6,
  prompt:partPrompt(PART_ROWS["tape.load"].parts[0]),loop:false,format:"pcm_48000"};
test("separate original vs non-call joined report",()=>{
  bind(first,records[0],records);bind(joined,records[3],records);
  assert.throws(()=>bind({...joined,parts:[...parts].reverse()},records[3],records));
  assert.throws(()=>bind({...joined,call:"third"},records[3],records));
});
for(const patch of [{measured:"fail"},{call:"another"},{model:"eleven_v4"},{seconds:3},{approval:true},
  {key:"T2"},{sha256:parts[1]},{loop:true},{prompt:"button"},{format:"mp3"},{prompt_influence:.5}]){
  test("refuse report "+JSON.stringify(patch),()=>assert.throws(()=>bind({...first,...patch},records[0],records)));
}

// Offline visitor module only. The authorized runner owns pinning, GPU checks,
// a blank focused Playwright page, optional OS audio and the 275/295s ceilings.
import { appendFileSync, statfsSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";

const detector=fileURLToPath(new URL("./visible.py",import.meta.url));
const check=(v,reason)=>{if(!v)throw Error(reason)};
const sha=b=>createHash("sha256").update(b).digest("hex");
const goodbye="Good night. The chair is still warm if you want another go.";

export async function visit({page,root,output,refs,elapsed,mark=()=>{}}){
  check(/^http:\/\/127\.0\.0\.1:\d+\/$/.test(root)&&page.url()==="about:blank","root");
  const log=join(output,"visit.ndjson");
  const free=()=>{const s=statfsSync(output);check(s.bavail*s.bsize>5*2**30,"space")};
  free();
  writeFileSync(log,"",{flag:"wx"});
  let written=0;
  const record=(event,data={})=>{
    const line=JSON.stringify({s:elapsed(),event,...data})+"\n";
    written+=Buffer.byteLength(line);
    check(written<=6*1024*1024,"receipt bound");
    appendFileSync(log,line);
  };
  const signal=(event,data={})=>{record(event,data);mark(event,elapsed())};
  let invalid="",navigated=false,phase="cold",previous="",sampling=false;
  const view=page.locator("canvas#view:visible"),note=page.locator("#note:visible");
  const sit=page.locator("button#sit:visible:enabled");
  const guard=()=>{free();check(!invalid,invalid);check(elapsed()<275,"deadline");
    check(!navigated||page.url()===root,"root changed")};
  const fail=why=>{invalid ||= why};
  page.on("pageerror",()=>fail("page error"));
  page.context().on("page",()=>fail("another tab"));
  page.on("dialog",()=>fail("dialog"));
  page.on("framenavigated",f=>{
    if(f===page.mainFrame()){if(navigated||f.url()!==root)fail("navigation"); navigated=true;}
  });
  page.on("response",r=>{
    if(!r.url().startsWith(root)){if(/^https?:/.test(r.url()))fail("off-site");return}
    record("response",{path:new URL(r.url()).pathname,status:r.status(),size:r.headers()["content-length"]});
    if(r.status()>=400)fail("HTTP");
  });
  page.on("requestfailed",r=>{if(r.url().startsWith(root))record("request failed",{path:new URL(r.url()).pathname})});
  // Evidence sink only. No world-derived values are returned to the actor.
  async function observe(){
    if(sampling)return;
    sampling=true;
    try{
      const evidence=await page.evaluate(()=>{
        const a=window.vrPoker,w=a?.state?.(),v=w?.game?.view;
        if(!v)return null;
        return {tick:w.tick,mode:w.mode,autoplay:w.hands.autoplay,screen:w.ui.screen,seated:a.seated(),
          over:w.game.over,nightOver:v.nightOver,lamp:w.room?.lamp?.level,
          stage:v.stage,step:w.game.stepNumber,endedBy:v.showdown?.endedBy,winners:v.showdown?.winners,
          before:w.game.happeningsBefore,changes:w.game.happenings.filter(e=>
            ["ante_paid","move","pot_ended","pot_pushed","hand_ended"].includes(e.kind)),
          night:v.nightNumber,hand:v.handNumber,pot:v.potDollars,reason:v.nightEndReason,
          cash:Object.fromEntries(Object.entries(v.seats).map(([id,s])=>[id,s.dollars])),
          watch:w.ui.watchUp,help:w.ui.helpOpen,contact:w.ui.hold?.item,from:w.ui.hold?.fromTick,
          cues:a.events().filter(e=>e.id==="E1.01"||e.id?.startsWith("E9.")).map(({tick,id,action,kind,source,at})=>({tick,id,action,kind,source,at}))};
      });
      if(evidence)record("sample",evidence);
    }catch{record("sample unavailable")}finally{sampling=false}
  }
  async function focused(){
    guard();
    const box=await view.evaluate(e=>{
      const r=e.getBoundingClientRect();
      return !document.hidden&&document.hasFocus()&&[document.body,e].includes(document.activeElement)&&
        document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e&&
        innerWidth===1280&&innerHeight===900&&Math.abs(r.x)<1&&Math.abs(r.width-1280)<1&&
        Math.abs(r.height-720)<1?{top:Math.round(r.y)}:null;
    });
    check(box,"focus or viewport");return box;
  }
  async function panel(){
    await focused();
    const line=await note.evaluate(e=>{
      const b=e.getBoundingClientRect();
      if(b.top<0||b.bottom>innerHeight+.5||e.scrollTop||e.scrollHeight>e.clientHeight+1||
        e.scrollWidth>e.clientWidth+1||getComputedStyle(e).opacity==="0")return "";
      return e.innerText.split("\n").find(s=>s.startsWith("Hand "))||"";
    });
    const fields=line.split(" | ");
    const h=/^Hand (\d+), (.+)$/.exec(fields[0]),p=/^pot \$(\d+)$/.exec(fields[1]),y=/^you \$(\d+)$/.exec(fields[2]);
    check(h&&p&&y,"visible panel");
    const five=/^(?:(?:[2-9JQKA]|10)[cdhs] ){4}(?:[2-9JQKA]|10)[cdhs]$/.test(fields[3]||"");
    const prompt=/^(You|Sal|Vince|Donnie): (ante|turn|draw|show|push pot|end hand)$/.exec(fields[five?4:3]||"");
    const state={hand:+h[1],stage:h[2],pot:+p[1],you:+y[1],five,actor:prompt?.[1],what:prompt?.[2]};
    const id=JSON.stringify(state);
    if(id!==previous){previous=id;record("panel",state);void observe()}
    return state;
  }
  async function same(expected){check(JSON.stringify(await panel())===JSON.stringify(expected),"changed prompt")}
  async function snap(label){
    guard();
    const file=label+".jpg";
    const bytes=await page.screenshot({type:"jpeg",quality:82,timeout:3500});
    check(bytes.length>5000&&bytes.length<=400000,"picture size");
    if(["turn","settled","help","fresh"].includes(label)){
      writeFileSync(join(output,file),bytes,{flag:"wx"});
      record("image",{file,sha256:sha(bytes)});
    }
    guard();return bytes;
  }
  async function match(label,kind){
    const {top}=await focused(),bytes=await snap(label);
    const result=JSON.parse(execFileSync("python",["-B",detector,kind,refs,String(top)],
      {input:bytes,timeout:2000,stdio:["pipe","pipe","ignore"]}).toString());
    record("pixels",{label,top,...result});
    return result.match?top:null;
  }
  async function press(key,state){
    if(state)await same(state);else await focused();
    guard();record("key",{key});await page.keyboard.press(key);
  }
  async function seat(){
    await sit.waitFor({timeout:Math.max(1,Math.min(55000,(273-elapsed())*1000))});
    guard();
    check(await sit.innerText()==="Sit down"&&await page.locator("#how-open:visible").innerText()==="How to play"&&
      await sit.evaluate(e=>{const r=e.getBoundingClientRect();return document.hasFocus()&&!document.hidden&&
        document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}),"chair");
    guard();signal("click Sit");await sit.click({timeout:3000});signal("Sit clicked");
    await page.locator("#sit").waitFor({state:"hidden",timeout:15000});
    await view.waitFor({timeout:9000});await focused();void observe();
  }
  async function sampleFor(ms){
    const until=elapsed()+ms/1000;
    do{guard();void observe();await wait(44)}while(elapsed()<until);
  }
  try{
    page.setDefaultTimeout(4000);
    record("start");
    const r=await page.goto(root,{waitUntil:"domcontentloaded",timeout:40000});
    check(r?.ok()&&navigated,"navigation");await seat();
    await press("Backquote");await note.waitFor();
    phase="play";
    let ante=false,accepted=false,decision=false,push=false,settled=false,pending="";
    const acted=new Set();
    const bases=new Map(),previousTurns=new Map();
    let next;
    function baseline(key,s){
      if(bases.has(key))check(bases.get(key)===s.pot,"pot changed during deal/draw");
      else {bases.set(key,s.pot);record("street baseline",{key,pot:s.pot})}
    }
    for(;;){
      const s=await panel();
      if(s.hand===2){check(accepted&&decision&&settled,"hand incomplete");
        if(s.actor==="You"&&s.what==="ante"&&s.stage==="ante"){next=s;break}}
      check(s.hand<=2,"missed next hand");
      if(ante&&!accepted&&s.hand===1&&s.pot>=40&&s.you===190){
        accepted=true;record("ante accepted",s);
      }
      if(accepted&&s.hand===1&&s.stage==="deal")baseline("before draw",s);
      if(accepted&&s.hand===1&&s.stage==="draw")baseline("after draw",s);
      const priorTurn=previousTurns.get(s.stage);
      if(priorTurn&&s.what==="turn"&&s.actor&&s.actor!=="You")priorTurn.intervening=true;
      if(s.stage==="pot"&&s.actor==="Sal"){
        if(!push&&s.what==="push pot"&&s.pot>0){push=true;record("award",s)}
        if(!settled&&push&&s.what==="end hand"&&!s.pot){settled=true;await snap("settled")}
      }
      const id=[s.hand,s.stage,s.actor,s.what].join("/");
      if(id!==pending){
        pending="";
        if(s.hand===1&&s.actor==="You"&&s.stage!=="deal"){
          check(!acted.has(previous),"repeated action");acted.add(previous);
          if(s.what==="ante"){
            check(!ante&&s.pot===30&&s.you===200,"first ante");
            check(s.stage==="ante","ante stage");await press("a",s);ante=true;
          }else{
            check(accepted&&s.five,"not ready");
            if(s.what==="turn"){
              const base=bases.get(s.stage);
              check(base!==undefined&&s.pot>=base,"missing street baseline");
              if(priorTurn)check(priorTurn.intervening&&s.pot>priorTurn.pot,"ambiguous repeat");
              const key=s.pot===base?"Space":"a";
              if(!decision)await snap("turn");
              record("decision",{base,stage:s.stage,pot:s.pot,you:s.you,key,repeat:!!priorTurn});
              await press(key,s);decision=true;
              previousTurns.set(s.stage,{pot:s.pot,intervening:false});
            }else{
              const key=({"draw":"d","show":"s"})[s.what];
              check(key,"unknown prompt");await press(key,s);
            }
          }
          pending=id;
        }
      }
      await wait(100);
    }
    phase="watch";record("first hand checkpoint",next);
    await press("w",next);await wait(2100);void observe();
    await press("h",next);await wait(2600);
    check(await match("help","help")!==null,"Help not identified");
    await same(next);void observe();record("L down");await page.keyboard.down("l");
    try{
      const until=elapsed()+15;
      while(!await page.getByText(goodbye,{exact:true}).isVisible()&&elapsed()<until)await sampleFor(120);
    }finally{await page.keyboard.up("l");record("L up")}
    phase="return";void observe();
    const reserve=Math.min(258,elapsed()+40);
    while(!await sit.count()&&elapsed()<reserve)await sampleFor(240);
    check(await sit.count(),"return");
    check(await page.locator("#say:visible").innerText()===goodbye,"farewell");
    check(elapsed()<258,"reseat reserve");
    signal("farewell and enabled chair");
    await seat();await wait(1800);await focused();await snap("fresh");await observe();
    signal("fresh frame");
    record("greeting",{text:await page.locator("#say:visible").innerText({timeout:3000})});
    record("resources",{rows:await page.evaluate(()=>performance.getEntriesByType("resource")
      .filter(r=>r.name.startsWith(location.origin+"/")).map(r=>[new URL(r.name).pathname,r.transferSize,r.encodedBodySize]))});
    guard();record("controls finished; evidence review required");
  }catch(e){record("incomplete",{phase,error:e.name});throw e}
  finally{free()}
}

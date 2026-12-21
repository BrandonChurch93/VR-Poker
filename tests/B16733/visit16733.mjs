// B16733, adapted from B16708 (361410b38b2baa03b7d2321402780010cca0b993). Run from an already-built clean root. No reset, overrides, scripted presses or game writes.
// Mouse sequence: B16648; shutter and poker gesture: tools/visitor.mjs.
import { resolve } from "node:path";
import { mkdirSync, writeFileSync, statfsSync } from "node:fs";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { appendFileSync } from "node:fs";
import { tsImport } from "tsx/esm/api";
const {measure}=await tsImport("./separation.ts",import.meta.url);
const { launch } = await import(resolve("tools/lib/browser.mjs"));
const { serveDirs } = await import(resolve("tools/lib/frozen.mjs"));
const { looseStacks, STACK_SPOTS } = await import(resolve("tools/lib/visitor-plan.mjs"));
const out=resolve("out/work/visit16733");
mkdirSync(out);
const save=(name,obj)=>writeFileSync(resolve(out,name),JSON.stringify(obj,null,2)+"\n",{flag:"wx"});
const disk=statfsSync(".");
console.log("browser launch",new Date(),disk.bavail*disk.bsize);
assert(disk.bavail*disk.bsize>7*1024**3);
const served=await serveDirs([resolve("dist")]);
let opened, state, at=[640,360], active=null;
const inputs=[], errors=[], actions=[], samples=[], stills=[], attempts=[];
const result={seed:41,preset:"night.later",attempts,errors,stills};
const note=(label)=>console.log(label,state?.tick,state?.holds,state?.card,state?.pending,state?.say);
try{
  opened=await launch({width:1280,height:720,frameLimit:true});
  const {page}=opened;
  page.setDefaultTimeout(120000);
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("console",m=>{if(m.type()==="error")console.error("console",m.text().slice(0,300))});
  result.browser=opened.browser.version();
  const url=served.address+"?mode=live&preset=night.later&seed=41";
  result.url=url;
  const response=await page.goto(url,{waitUntil:"load"});
  assert.equal(response.status(),200);
  await page.waitForFunction(()=>window.vrPoker?.ready);
  await page.evaluate(()=>window.vrPoker.ready);
  const shot=async(name)=>{
    const keep=["04-reception","06-sibling"].includes(name);
    const before=await page.evaluate(()=>window.vrPoker.state()?.tick??null);
    await page.evaluate(async()=>{
      const gl=document.getElementById("view").getContext("webgl2");
      const drain=()=>{if(!gl||gl.isContextLost())throw Error("lost context");
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));};
      drain();await new Promise(requestAnimationFrame);drain();await new Promise(requestAnimationFrame);
    });
    if(keep)await page.screenshot({path:resolve(out,name+".png")});
    const after=await page.evaluate(()=>({tick:window.vrPoker.state()?.tick??null,
      say:document.querySelector("#say")?.textContent,drawn:window.vrPoker.drawn?.()}));
    stills.push({name,keep,before,...after});
    save(name+".json",{before,after,state});
    console.log("shutter",name,before,after.tick,after.say);
    if(state)assert.equal(before,after.tick);
  };
  // Each batch reads real consecutive simulation ticks. Return selected native
  // event rows immediately, before the next step replaces the tick's arrays.
  const step=async(n=0)=>{
    const data=await page.evaluate(async({n,active})=>{
      // Native display loop owns drawing. Observe stable matrices only; no pose,
      // scene, clock, renderer, matrix, or skeleton updates by this observer.
      async function readScene(id){
        const gl=document.getElementById("view").getContext("webgl2");
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        const image=window.vrPoker.state().tick;
        let scene=window.vrPokerWorld.lights.group;
        while(scene.parent)scene=scene.parent;
        const man=scene.getObjectByName("vince.built"), shop=scene.getObjectByName("shop.active.props");
        const models=shop?.children.filter(x=>x.userData.thingId===id)??[];
        const dart=models.length===1?models[0]:null;
        const visible=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
        const points=o=>o.position.clone().setFromMatrixPosition(o.matrixWorld).toArray();
        const bones={};
        man?.traverse(o=>{if(o.isBone&&/^(hand|forearm|index_\d|thumb_\d)_R$/.test(o.name))bones[o.name]=points(o)});
        const surface=(obj,skin)=>{
          const verts=[],faces=[];
          obj?.traverse(m=>{
            if(!m.isMesh||!visible(m)||(skin&&!m.isSkinnedMesh)||m.material?.visible===false)return;
            const g=m.geometry,idx=g.index,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
            const ids=[];
            for(let i=0;i<g.attributes.position.count;i++){
              let label=m.name;
              if(skin){
                let k=0;
                for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,k))k=j;
                label=m.skeleton.bones[si.getComponent(i,k)].name;
                if(!/^(hand|thumb_\d|index_\d|middle_\d|ring_\d|little_\d|pinky_\d)_R$/.test(label))continue;
              }
              ids[i]=verts.length;
              verts.push([label,...m.getVertexPosition(i,m.position.clone()).applyMatrix4(m.matrixWorld).toArray()]);
            }
            const at=i=>ids[idx?idx.getX(i):i];
            for(let i=0;i+2<(idx?.count??g.attributes.position.count);i+=3){
              const tri=[at(i),at(i+1),at(i+2)];
              if(tri.every(Number.isInteger))faces.push(tri);
            }
          });
          return {verts,faces};
        };
        const centre=dart?.userData.middle?dart.position.clone().fromArray(dart.userData.middle)
          .applyQuaternion(dart.quaternion).add(dart.position).applyMatrix4(dart.parent.matrixWorld).toArray():null;
        return {image,bones,centre,models:models.length,manVisible:!!man&&visible(man),dartVisible:!!dart&&visible(dart),
          hand:surface(man,true),dart:surface(dart,false)};
      }
      const v=window.vrPoker, rows=[], trail=[];
      for(let i=0;i<n;i++){
        const w=v.step(1);
        if(w.tick>7000||w.game.over||w.game.view?.handNumber>1)throw Error("bounded first hand");
        const financial=w.game.happenings.filter(e=>["money_spent","ante_paid","move_refused","deal_started","deal_done","keys_offered","move"].includes(e.kind));
        const contacts=w.things.happened.filter(e=>e.id?.startsWith("bought.")&&e.what==="hit");
        if(financial.length||contacts.length||w.shop.spends?.length)
          rows.push(structuredClone({tick:w.tick-1,financial,contacts,spends:w.shop.spends}));
        if(active){
          const t=w.things.list.find(t=>t.id===active);
          const h=w.shop.dartHeld?.find(t=>t.id===active),s=w.shop.stuck?.find(t=>t.id===active);
          const audio=v.events().filter(e=>e.tick===w.tick-1&&(e.id==="catch.palm"||e.id.startsWith("darts.")));
          let mesh=null;
          try {mesh=await readScene(active);}catch(err){mesh={error:String(err)};}
          const now=v.state();
          trail.push(structuredClone({tick:now.tick-1,image:now.tick,stepped:w.tick,id:active,
            approach:now.shop.dartApproach??null,Vince:now.men.Vince,mesh,holds:w.hands.right.holds,where:t?.where,p:t?.p,
            v:t?.v,held:h,stuck:s,events:audio}));
        }
      }
      const w=v.state(),g=w.game;
      const xy=p=>{const a=p&&v.mouseAt(p);return a?[Math.round(640+640*a[0]),Math.round(360-360*a[1])]:null;};
      const things=w.things.list.filter(t=>t.id==="house_card"||t.kind==="dart"||t.kind==="stack"&&t.owner==="You")
        .map(t=>({id:t.id,p:t.p,kind:t.kind,where:t.where,owner:t.owner,xy:xy(t.p),asleep:t.asleep,bought:t.data?.bought}));
      return {rows,trail,s:{tick:w.tick,seed:w.seed,view:g.view,pending:g.pending,card:w.shop.card,bought:w.shop.bought,
        holds:[w.hands.left.holds,w.hands.right.holds],things,vince:xy(w.men.Vince.headDrawn?.p),
        held:w.shop.dartHeld??[],stuck:w.shop.stuck??[],say:document.querySelector("#say")?.textContent,
        events:v.events().filter(e=>e.id==="catch.palm"||e.id.startsWith("darts."))}};
    },{n,active});
    for(const row of data.trail){
      const mesh=row.mesh;
      delete row.mesh;
      if(mesh?.hand){
        appendFileSync(resolve(out,"geometry.ndjson.gz"),gzipSync(JSON.stringify({tick:row.tick,id:row.id,...mesh})+"\n"));
        const {hand,dart,...drawn}=mesh;
        row.drawn=drawn;
        try{row.gap=measure(mesh);}catch(e){row.measureError=String(e);}
      }else row.observeError=mesh?.error??"no mesh";
      appendFileSync(resolve(out,"stream.ndjson"),JSON.stringify(row)+"\n");
    }
    state=data.s; actions.push(...data.rows); samples.push(...data.trail); return state;
  };
  const thing=id=>state.things.find(x=>x.id===id);
  const move=async(p,t=0)=>{
    assert(p&&p[0]>=1&&p[0]<1279&&p[1]>=1&&p[1]<719,"target offscreen: "+JSON.stringify(p));
    at=p;inputs.push([state.tick,"move",...p]);await page.mouse.move(...p);if(t)await step(t);
  };
  const glide=async(get,n,t)=>{
    const a=at;
    for(let j=1;j<=n;j++){
      const p=get(),u=j/n;
      await move([a[0]+(p[0]-a[0])*u,a[1]+(p[1]-a[1])*u],t);
    }
  };
  const button=async(down,t)=>{
    if(down)assert(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)===document.querySelector("#view"),at));
    inputs.push([state.tick,down?"down":"up",...at]);
    if(down)await page.mouse.down();else await page.mouse.up();
    if(t)await step(t);
  };
  const key=async(k,down,t)=>{
    inputs.push([state.tick,down?"keyDown":"keyUp",k]);
    if(down)await page.keyboard.down(k);else await page.keyboard.up(k);
    await step(t);
  };
  const tap=async(k,t)=>{await key(k,true,3);await key(k,false,t);};
  const click=async(label,p,expect)=>{
    await move(p,10);await button(true,8);await button(false,90);note(label);
    assert(expect(),label+" not registered");
  };
  await shot("01-lobby");
  await page.click("#sit");
  await page.waitForFunction(()=>window.vrPoker.seated());
  await step(1);note("sat");
  assert.equal(state.seed,41);
  await step(Math.max(10,60-state.tick));
  const home=thing("house_card").xy;
  await move(home,15);await button(true,60);note("card");
  assert.equal(state.holds[1],"house_card");
  await tap("KeyF",60);await tap("Tab",10);await button(false,30);
  await click("category",[748,401],()=>state.card.category==="Fun and games");
  await click("darts",[681,426],()=>state.card.selected==="darts");
  await click("buy",[790,453],()=>state.card.dollars===180);
  await shot("02-purchase");
  await click("back",[788,474],()=>state.card.view==="grid");
  await tap("Tab",10);await button(true,30);
  await glide(()=>home,8,5);await step(20);await button(false,90);
  const darts=()=>state.things.filter(t=>t.kind==="dart");
  for(let i=0;i<50&&!(darts().length===3&&darts().every(t=>t.asleep&&t.where==="table"));i++)await step(60);
  await step(12);note("served");console.log(darts());
  save("served.json",state);
  assert.equal(darts().length,3);
  assert(darts().every(t=>t.asleep&&t.where==="table"&&t.owner==="You"&&t.bought==="bought.1"));
  const ids=["bought.1","bought.1.2"];
  for(const [index,id] of ids.entries()){
    const a={id,begin:state.tick};attempts.push(a);
    const aim=()=>thing(id).xy;
    await glide(aim,6,4);await step(10);await key("KeyE",true,60);
    await glide(aim,3,6);await step(10);await move(aim(),10);
    await button(true,1);
    for(let j=0;j<12&&!state.holds[1];j++)await step(10);
    a.picked=state.holds[1];note("picked "+id);
    await key("KeyE",false,90);
    if(a.picked!==id||state.holds[1]!==id){
      a.failure="wrong or absent pickup";await button(false,100);
      if(a.picked)break;
      continue;
    }
    await glide(()=>state.vince,7,4);await step(25);
    await move(state.vince,4);
    a.release=state.tick;a.releaseXY=at;
    save("aim"+(index+1)+".json",state);
    active=id;await button(false,4);
    for(let i=0;i<12&&state.holds.includes(id);i++)await step(1);
    if(index===0)await shot("03-release");
    for(let i=0;i<30&&!state.held.some(h=>h.id===id)&&!state.stuck.some(h=>h.id===id);i++)await step(2);
    a.held=state.held.find(h=>h.id===id);
    await shot(index===0?"04-reception":"06-sibling");
    await step(60);active=null;
    a.stuck=state.stuck.find(h=>h.id===id);
    a.events=state.events.filter(e=>e.tick>=a.release);
    const palms=a.events.filter(e=>e.id==="catch.palm"&&e.action==="play");
    const boards=a.events.filter(e=>e.id==="darts.board"&&e.action==="play");
    const delta=(p,q)=>p&&q?1000*Math.hypot(...p.map((x,i)=>x-q[i])):null;
    a.palmMm=delta(a.held?.from,palms[0]?.at);a.boardMm=delta(a.stuck?.p,boards[0]?.at);
    a.pass=!!(a.held?.man==="Vince"&&palms.length===1&&palms[0].source==="Vince"&&palms[0].tick===a.held.since&&
      a.palmMm===0&&a.stuck?.by==="Vince"&&a.stuck.on==="dartboard"&&a.stuck.fromTick===a.held.throwTick&&
      delta(a.held.from,a.stuck.from)===0&&boards.length===1&&boards[0].source==="dart"&&boards[0].tick===a.stuck.tick&&
      a.boardMm===0&&!a.events.some(e=>e.id==="darts.bounce"));
    console.log("throw",JSON.stringify(a));save("throw"+(index+1)+".json",a);
    if(index===0)await shot("05-answer");
    await step(90);
  }
  save("before-ante.json",state);note("poker");
  assert(state.pending?.actor==="You"&&state.pending.what==="ante"&&state.holds.every(h=>h===null));
  const stack=looseStacks(state.things,0.16)[0];assert(stack);
  result.stack=stack;
  await glide(()=>thing(stack).xy,4,6);await step(15);await button(true,20);
  for(let i=0;i<12&&!state.holds.includes(stack);i++)await step(20);
  assert(state.holds.includes(stack),"ante stack not taken");await step(30);
  const dest=await page.evaluate(([x,z])=>{const p=window.vrPoker.mouseAt([x,.74,z]);return [640+640*p[0],360-360*p[1]];},STACK_SPOTS[0]);
  await glide(()=>dest,7,6);await step(30);await shot("07-ante");await button(false,20);
  for(let i=0;i<50&&!actions.some(r=>r.financial.some(e=>e.kind==="deal_done"));i++)await step(60);
  await shot("08-poker");note("after");
  const finance=actions.flatMap(r=>r.financial);
  result.poker=finance.filter(e=>e.kind==="ante_paid"&&e.seat==="You"&&e.stacks===1).length===1&&
    finance.filter(e=>e.kind==="deal_started").length===1&&finance.filter(e=>e.kind==="deal_done").length===1;
  result.pass=attempts.length===2&&attempts.every(a=>a.pass)&&result.poker&&errors.length===0;
  if(!result.pass)process.exitCode=1;
}catch(e){
  result.failure=String(e);console.error(e);process.exitCode=1;
  if(opened&&stills.filter(s=>s.keep).length<4)await opened.page.screenshot({path:resolve(out,"failure.png")}).catch(()=>{});
}finally{
  save("summary.json",result);save("inputs.json",inputs);save("rows.json",actions);save("trail.json",samples);save("last.json",state??null);
  console.log("result",result.pass,result.poker,errors,new Date());
  if(opened)await opened.close();await served.close();
}

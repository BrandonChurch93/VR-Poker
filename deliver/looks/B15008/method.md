# B15008 · Local stereo input capture

Run from a clean detached L checkout using Node in module mode on the JavaScript below, with OUT pointing at an empty directory outside the measured worktree. No changes to the product or the test suite are needed. The controller calibration precedes both inputs; the first measured betting gesture begins after the player's turn. This is a stepped browser capture, not a real-time or full-hand test.

The initial diagnostic, before the ACTIVE option, is reproduced exactly in commit a1517e53. ACTIVE=1 sends a new pose each moving tick, aims the left pinch 15 mm over the centre of the intended ten as it approaches, leans the head and keeps the initial right-hand pose with a closed pinch. This was intended to support the fan, but the right hand was empty by the player's turn. The change of source is made with the money hand open. Only the emulator receives the requested head, finger and wrist or controller poses; the live game chooses what is actually held.

```js
import {createServer} from 'vite';
import {launch} from './tools/lib/browser.mjs';
import {freePort} from './tools/lib/page.mjs';
import {execFileSync as exec} from 'node:child_process';
import {writeFileSync,appendFileSync,readFileSync,statfsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import os from 'node:os';
const git=(...args)=>exec('git',args).toString().trim();
const sha=b=>createHash('sha256').update(b).digest('hex');
const file=n=>process.env.OUT+'/'+n;
const save=(n,x)=>writeFileSync(file(n),JSON.stringify(x,null,2)+'\n',{flag:'wx'});
const commit=git('rev-parse','HEAD'),tree=git('rev-parse','HEAD^{tree}');
function preflight(){
 const fs=statfsSync('.');
 if(fs.bavail*fs.bsize<5*1024**3||git('status','--porcelain')||commit!=='f61b14f98e931ae7ce7a3dabcb382cad50e67450')throw Error('preflight');
}
preflight();
const port=await freePort();
const server=await createServer({server:{port,strictPort:true,host:'127.0.0.1',hmr:false,watch:null},logLevel:'silent',clearScreen:false,optimizeDeps:{include:['iwer']}});
await server.listen();
try{
for(const first of (process.env.FIRST||'hand,controller').split(',')){
 preflight();
 const {page,browser,consoleLines,close}=await launch({width:1280,height:720});
 const recipe={agent:'stereo_change_referee',commit,tree,clean:true,browser:browser.version(),machine:{cpu:os.cpus()[0].model,platform:os.platform(),node:process.version},configSha256:sha(readFileSync('config/showcase.json')),lookSha256:sha(readFileSync('config/look.json')),preset:'hand.after-draw',seed:1987,tier:'rough',pageCanvas:[480,270],session:'iwer Meta Quest 3 emulator; local Vite; not hardware',first};
 try {
 await page.exposeFunction('note',row=>{
   appendFileSync(file(first+'.jsonl'),JSON.stringify(row)+'\n');
   if(row.mark||row.moves?.length||row.events?.length)console.log(new Date().toISOString(),first,JSON.stringify(row));
 });
 await page.exposeFunction('saveEyes',(stage,png,record)=>{
   preflight();
   const bytes=exec('convert',['png:-','-resize','1280x1280>','-quality','95','jpg:-'],{input:Buffer.from(png.split(',')[1],'base64')});
   const name=first+'-'+stage+'.jpg';
   writeFileSync(file(name),bytes,{flag:'wx'});
   const format=exec('identify',['-format','%w %h',file(name)]).toString().split(' ').map(Number);
   save(name+'.record.json',{...recipe,...record,format,file:name,bytes:bytes.length,sha256:sha(bytes),made:new Date().toLocaleString('en-US',{timeZone:'America/Boise'})+' MT'});
 });
 await page.goto('http://127.0.0.1:'+port+'/?xr=emulator&preset=hand.after-draw&seed=1987&tier=rough&w=480&h=270');
 await page.waitForFunction(()=>window.vrPoker&&window.vrPokerEmulator,null,{timeout:120000});
 await page.evaluate(async()=>{await vrPoker.ready;});
 await page.waitForFunction(()=>{vrPokerEmulator.pump(1);return document.body.dataset.picture==='game'},null,{polling:30,timeout:120000});
 await page.evaluate(async()=>{
   await import('/tools/emulator/seat-page.ts');
   vrPokerEmulator.input('controller');
   vrPokerEmulator.setHead({p:[0,1.3,0],q:[0,0,0,1]});
   vrPokerEmulator.pump(2);
 });
 await page.click('#sit');
 await page.waitForFunction(()=>{vrPokerEmulator.pump(1);return !!vrPoker.headset.state().seat&&vrPoker.seated()},null,{polling:30,timeout:120000});
 await page.evaluate(async ({first,active})=>{
   const vr=window.vrPoker,e=window.vrPokerEmulator;
   let w=vr.step(0);
   const seat=vr.headset.state().seat,cal=await window.emuSeat.calibrate();
   await note({mark:'session',what:e.what,profile:e.profile,version:e.version,asked:window.emuSeat.asked(),seat,cal,tick:w.tick});
   const {config}=await import('/src/core/config.ts');
   const {createRandom}=await import('/src/core/random.ts');
   const {scriptedHands}=await import('/src/hands/sources/scripted.ts');
   const {tablePort}=await import('/src/hands/table-port.ts');
   const {outOfRoom}=await import('/src/core/headset.ts');
   const {emulatedController,setForGrip}=await import('/tools/emulator/controllers-map.ts');
   const {leaningHead}=await import('/tests/lean-input.ts');
   const lean=leaningHead();
   const {toRoom,sub,rot,lerp3,dist}=await import('/src/hands/math.ts');
   const {pinchPointLocal}=await import('/src/hands/skeleton.ts');
   const heldRight=structuredClone(w.hands.right.wrist);
   let target=null,closedAt=null;
   const {potOf,moneyOf,worthOf,isMoney}=await import('/src/scenes/table/money.ts');
   const motion=scriptedHands(config,tablePort,createRandom(w.seed),[],{fingersOnly:true});
   let mode=first,pair=[],events=[],moves=[],rows=[],poses=0,requested=null;
   const summary=()=>{const v=w.game.view;return {tick:w.tick,frame:vr.headset.state().frames,kinds:vr.headset.state().hands,mode,pending:w.game.pending,due:v.toCallDollars,past:v.player.stacksPastTheLine,cash:v.seats.You.dollars,pot:v.potDollars,total:v.totalDollars,left:w.hands.left.holds,right:w.hands.right.holds,pinch:w.hands.left.pinch,wr:w.hands.left.wrist.p,stacks:w.things.list.filter(t=>pair.includes(t.id)).map(t=>[t.id,t.heldBy,t.p,t.asleep,t.data.spot])}};
   const still=async stage=>{
     const promise=vr.headset.still();e.pump(1);const png=await promise;
     await saveEyes(stage,png,{stage,...summary()});await note({mark:stage,...summary()});
   };
   function pose(){
     const a=motion.at(w.tick,w);
     if(active){
       const l=a.hands.left;
       if(target){
         if(w.hands.left.holds&&closedAt===null)closedAt=w.tick;
         const gp=pinchPointLocal('left');
         const d=dist(toRoom(l.wrist,gp),target);
         const near=Math.max(0,Math.min(1,(0.17-d)/0.115));
         const share=near*(closedAt===null?1:Math.max(0,1-(w.tick-closedAt)/12));
         const goal=sub([target[0],target[1]+0.015,target[2]],rot(l.wrist.q,gp));
         l.wrist={...l.wrist,p:lerp3(l.wrist.p,goal,share)};
       }
       a.hands.right={...a.hands.right,wrist:heldRight,pinch:1};
       a.head=lean(a);
     }
     e.input(mode);e.setHead(outOfRoom(seat,a.head));
     for(const side of ['left','right']){
       const h=a.hands[side];
       if(mode==='hand')e.setHand(side,{wrist:outOfRoom(seat,h.wrist),pinch:h.pinch,curl:h.curl});
       else{
         const c=emulatedController(h);
         e.setController(side,setForGrip(outOfRoom(seat,c.grip),cal[side].gripFromSetPose),c.trigger,c.squeeze);
       }
     }
     requested={tick:w.tick,head:a.head.p,wrist:a.hands.left.wrist.p,pinch:a.hands.left.pinch};
     e.pump(1);poses++;
     return a.hands.left.pinch;
   }
   const step=()=>{
     w=vr.step(1);
     const m=w.hands.moves,ev=w.game.happenings.filter(x=>['move','move_refused','money_spent'].includes(x.kind));
     if(w.hands.autoplay||w.hands.presses.length)throw Error('unexpected auto or press');
     if(pair.length){
       const money=w.things.list.filter(t=>isMoney(t)&&t.data.spot!=='gone');
       if(worthOf(money)*config.game.stackValue!==800||new Set(money.map(t=>t.id)).size!==money.length||w.game.view.totalDollars!==800)throw Error('money mismatch at '+w.tick);
     }
     if(m.length||ev.length||pair.length){
       rows.push(JSON.parse(JSON.stringify({...summary(),requested,moves:m,events:ev})));
       moves.push(...structuredClone(m));events.push(...structuredClone(ev));
     }
   };
   const flush=async()=>{for(const row of rows)await note(row);rows=[]};
   const play=async (...actions)=>{
     motion.at(w.tick-1,w);
     motion.add(actions);
     for(let i=0;i<130;i++){
       const pinch=pose();
       const count=active||pinch>0.1&&pinch<0.95?1:3;
       for(let j=0;j<count;j++)step();
       if(motion.idle())break;
     }
     await flush();
     if(!motion.idle()||motion.skipped.length)throw Error('trajectory '+JSON.stringify(motion.skipped));
   };
   pose();
   for(let i=0;i<1200&&w.game.pending?.actor!=='You';i++)step();
   await flush();
   if(w.game.pending?.actor!=='You'||w.game.view.toCallDollars!==20)throw Error('no $20 prompt '+JSON.stringify(summary()));
   pair=tablePort.playerMoney(w).filter(t=>t.units===1&&!t.pastLine).sort((a,b)=>b.p[1]-a.p[1]||a.id.localeCompare(b.id)).slice(0,2).map(t=>t.id);
   const before=summary();await note({mark:'turn',...before});
   const pick=async id=>{
     target=[...tablePort.shape(w,id).p];closedAt=null;
     await play({do:'take',hand:'left',thing:id});
     target=null;
     if(w.hands.left.holds!==id)throw Error('grip failed '+JSON.stringify(summary()));
   };
   const lay=async on=>play({do:'put',hand:'left',at:[-0.095,0.065],on});
   await pick(pair[0]);await still('1-held');
   await lay();
   for(let i=0;i<150&&!events.some(x=>x.kind==='move_refused');i++)step();
   await flush();await still('2-short');
   mode=first==='hand'?'controller':'hand';
   pose();step();pose();step();await flush();
   await note({mark:'open-switch',...summary()});
   if(w.game.view.seats.You.dollars!==before.cash||w.game.view.potDollars!==before.pot||w.game.view.player.stacksPastTheLine!==1)throw Error('not short at switch');
   await pick(pair[1]);await still('3-held');
   await lay(pair[0]);
   for(let i=0;i<155&&!events.some(x=>x.kind==='move'&&x.seat==='You');i++)step();
   await flush();await still('4-end');
   const after=summary(),calls=events.filter(x=>x.kind==='move'&&x.seat==='You');
   const matching=pair.every(id=>potOf(w.things).some(t=>t.id===id));
   const physical=worthOf(moneyOf(w.things,'You'))*config.game.stackValue;
   await note({mark:'outcome',...after,moves,events,poses,matching,physical});
   if(calls.length!==1||calls[0].move!=='call'||calls[0].dollars!==20||calls[0].stacks!==2||calls[0].stacksSlidBack!==0||after.cash!==before.cash-20||after.pot!==before.pot+20||after.past!==0||physical!==after.cash||!matching)throw Error('intentional call not established');
 },{first,active:process.env.ACTIVE==='1'});
 }catch(error){console.error(first,String(error));process.exitCode=1}
 finally{save(first+'-browser.json',{...recipe,errors:consoleLines.filter(l=>/^(pageerror|error):/.test(l))});await close()}
}
}finally{await server.close()}
```

import {chromium} from '../guest138/node_modules/playwright/index.mjs';
import {createServer} from '../guest138/node_modules/vite/dist/node/index.js';
import {appendFileSync,writeFileSync,readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
const log=(x)=>appendFileSync('../g138/visit.jsonl',JSON.stringify(x)+'\n');
const s=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});
await s.listen();
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:960,height:540}});
const c=await p.context().newCDPSession(p);
p.on('console',m=>{const t=m.text();if(t.startsWith('XR138'))log(JSON.parse(t.slice(5)));else if(m.type()==='error')log({error:t})});
p.on('pageerror',e=>{console.log(e);log({error:String(e)})});
const url=s.resolvedUrls.local[0];
const q='?seed=1987&tier=rough&w=480&h=270&xr=emulator';
log({q,browser:b.version(),at:new Date()});
await c.send('Debugger.enable');
for(const [path,loc,expr] of [
 ['core/engine.ts','lastInputs = inputs;',`{type:'step',tick,view:inputs.stereoView,head:inputs.head,hand:inputs.hands.left,actual:world.hands.left.wrist,held:world.hands.left.holds,auto:world.hands.autoplay,pending:world.game.pending,moves:world.hands.moves,happen:world.game.happenings,bank:world.game.view.seats.You.dollars,pot:world.game.view.potStacks,ten:world.things.list.filter(o=>o.kind==='stack'&&(o.owner==='You'||o.id.startsWith('stack.You.'))).map(o=>[o.id,o.where,o.p,o.asleep,o.heldBy,o.data.spot,o.data.pile,o.owner,o.v]),land:world.things.happened.filter(e=>e.what==='landed'),at:performance.now()}`],
 ['capture/headset.ts','previous = inFrame()',`{type:'submit',valid:inFrame(),view:latest?.stereo,at:performance.now()}`]
]){
 const u=url+'src/'+path;
 const code=await (await fetch(u)).text();
 const lineNumber=code.split('\n').findIndex(l=>l.includes(loc));
 console.log(path,lineNumber);log({path,lineNumber,loc,expr});
 if(lineNumber<0)throw Error('missing site');
 await c.send('Debugger.setBreakpointByUrl',{url:u,lineNumber,condition:`(console.log('XR138'+JSON.stringify(${expr})),false)`});
}
await p.goto(url+q,{timeout:95000});
const cmd=async str=>{
 log({cmd:str,at:new Date()});
 try{
 let r=await p.evaluate(str);
 if(typeof r==='string'&&r.startsWith('data:image/')){
 const f='../g138/'+Date.now()+'.png';writeFileSync(f,Buffer.from(r.split(',')[1],'base64'));r=f;
 }
 console.log('READ',JSON.stringify(r)?.slice(0,1500));log({result:r,at:new Date()});
 }catch(e){console.log(String(e));log({problem:String(e)})}
};
await p.waitForFunction(()=>window.vrPoker && window.vrPokerEmulator && true,null,{timeout:90000,polling:100});
await p.evaluate(async()=>void(await vrPoker.ready));
await p.waitForFunction(()=>{vrPokerEmulator.pump(1);return document.body.dataset.picture==='game'&&!document.querySelector('#sit').disabled},null,{timeout:90000,polling:80});
await cmd("(async()=>{await import('/tools/emulator/seat-page.ts');vrPokerEmulator.input('controller');vrPokerEmulator.pump(2);return [document.body.dataset.page,vrPoker.state().tick]})()");
await p.click('#sit');
await p.waitForFunction(()=>{vrPokerEmulator.pump(1);return !!(vrPoker.headset.state().head&&vrPoker.seated())},null,{timeout:70000,polling:100});
await cmd("({asked:emuSeat.asked(),state:vrPoker.headset.state()})");
await cmd("emuSeat.calibrate()");
const rl=createInterface({input:process.stdin});
for await(const str of rl){
 if(str==='done')break;
 if(str.startsWith('run ')){
 const [_,n]=str.split(' ');
 for(let j=0;j<+n;j++){
 const r=await p.evaluate(()=>{vrPokerEmulator.pump(1); const w=vrPoker.state();return {tick:w.tick,pending:w.game.pending,on:vrPoker.headset.state().on}});
 if(j%25===0)console.log(JSON.stringify(r),new Date().toISOString());
 if(!r.on||r.pending?.actor==='You')break;
 }
 console.log('WAITING');continue;
 }
 await cmd(str.startsWith('file ')?readFileSync('../g138/'+str.slice(5),'utf8'):str)
}
await b.close();await s.close();

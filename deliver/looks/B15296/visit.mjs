// From the clean U checkout: node --import tsx ../out/B15296/visit.mjs <dist> <probe-dir> <fresh-output>
import {readFileSync as read, writeFileSync as write, mkdirSync, statfsSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const [dist,probe,dest]=process.argv.slice(2).map(x=>resolve(x));
const load=p=>import(resolve(p));
const {chromium}=await load('node_modules/playwright/index.mjs');
const {serve}=await load('tools/hostcheck.mjs');
const {watchWrist,watchButton,cuffRide}=await load('src/hands/watch-seat.ts');
const {add,sub,scale,toRoom,dist:distance}=await load('src/hands/math.ts');
const {handPoints}=await load('src/hands/skeleton.ts');
const hash=x=>createHash('sha256').update(x).digest('hex');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
assert.equal(git('status','--porcelain'),'');
assert.equal(git('rev-parse','HEAD'),process.env.U_COMMIT);
assert.equal(hash(read(dist+'/index.html')),process.env.U_INDEX);
const iwer=read('node_modules/iwer/build/iwer.min.js','utf8'),device=read(probe+'/device.js','utf8'),targets=read(probe+'/pose.json','utf8');
assert.equal(hash(iwer),'954dbf377dd0dd192392cc891e6431b481c637c00cc0f12b7620ad07bfb6e844');
assert.equal(hash(device),'1450d9550298b631767d2d8673471ffe7dc94a47ecf5e3325b68e5dcb7a5f130');
assert.equal(hash(targets),'45ad415ddf75469c56f54ba9c7625cf39cc867d5173706eaecaa32ca2b6b66b4');
const pose=JSON.parse(targets),fs=statfsSync('.');
assert(fs.bavail*fs.bsize>=5*1024**3);
mkdirSync(dest);
const start=Date.now(),snap={},errors=[],http=[],record={start,commit:process.env.U_COMMIT,index:process.env.U_INDEX,
  probe:[hash(iwer),hash(device),hash(targets)],pose,snap,errors,http,files:{}};
const keep=label=>{console.log(label,(Date.now()-start)/1000);write(dest+'/'+label+'.json',JSON.stringify(record,null,2))};
function geometry(r){
  const {left,right,head,body}=r;
  const arm=watchWrist({hands:{left,head,more:{bodyWithHead:body,left:{shown:left.shown}}}});
  const b=watchButton(arm),center=toRoom(arm,b.at);
  const tip=handPoints('right',right.wrist,right.pinch,right.curl).tips[1];
  const q=pose.touch.q,delta=handPoints('right',{p:[0,0,0],q},right.pinch,right.curl).tips[1];
  const at=h=>({p:sub(toRoom(arm,add(b.at,scale(b.out,h))),delta),q});
  return {arm,b,center,cuff:cuffRide(arm),tip,mm:1000*distance(center,tip),approach:at(.080),touch:at(.015)};
}
const site=await serve(dist);
let browser;
try{
  browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--renderer-process-limit=1']});
  record.version=browser.version();
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  page.setDefaultTimeout(120000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('response',r=>http.push([r.url().replace(site.address,''),r.status()]));
  page.on('requestfailed',r=>errors.push(r.failure()?.errorText));
  await page.route('**/*',r=>r.request().url().startsWith(site.address)||/^(blob|data|about):/.test(r.request().url())?r.continue():r.abort());
  await page.addInitScript({content:iwer+'\n;'+device});
  const run=(f,p)=>page.evaluate(f,p);
  const wait=async n=>page.waitForFunction(t=>vrPoker.state().tick>=t,await run(()=>vrPoker.state().tick)+n);
  async function sample(label,shot=false){
    const row=snap[label]=await run(()=>visitor.read());
    row.geometry=geometry(row);
    console.log(label,row.tick,row.watch,row.help,row.touch,row.geometry.mm);
    if(shot){
      row.grips=await run(()=>visitor.grips());
      const data=await run(()=>vrPoker.headset.still());
      assert(data.startsWith('data:image/png;base64,'));
      const bytes=Buffer.from(data.split(',')[1],'base64');
      const file=dest+'/'+label+'-stereo.png';
      write(file,bytes);
      record.files[label]=hash(bytes);
      row.dimensions=[bytes.readUInt32BE(16),bytes.readUInt32BE(20)];
      assert.deepEqual(row.dimensions,[1280,720]);
      for(const [side,x] of [['left',0],['right',640]]){
        const out=dest+'/'+label+'-'+side+'.png';
        execFileSync('convert',[file,'-crop','640x720+'+x+'+0','+repage','-strip',out]);
        record.files[label+'-'+side]=hash(read(out));
      }
      assert.notEqual(record.files[label+'-left'],record.files[label+'-right']);
      row.after=await run(()=>visitor.read());
    }
    keep(label);
    return row;
  }
  await page.goto(site.address+'?seed=1987');
  await page.waitForFunction(()=>!!window.vrPoker?.ready);
  await run(async()=>{await vrPoker.ready});
  assert(await run(()=>navigator.xr.isSessionSupported('immersive-vr')));
  await page.locator('#sit').click();
  await page.waitForFunction(()=>vrPoker.seated()&&vrPoker.headset.state().presenting&&vrPoker.state().tick>24);
  record.renderer=await run(()=>{const g=document.querySelector('#view').getContext('webgl2');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)});
  assert.match(record.renderer,/SwiftShader/i);
  await sample('seated');
  await run(p=>visitor.move('lean',{head:visitor.look(-.27,-.48,p.eyes),left:p.left},38),pose);
  await wait(18);
  const dial=await sample('dial',true);
  assert(dial.watch&&!dial.help&&dial.body&&!dial.touch);
  assert(distance(dial.head.p,pose.eyes)<.0001&&distance(dial.geometry.center,pose.center)<.0001);
  await run(p=>visitor.move('approach',{right:p},24),dial.geometry.approach);
  await wait(6);
  const approach=await sample('approach');
  await run(p=>visitor.move('contact',{right:p},10),approach.geometry.touch);
  await wait(9);
  const contact=await sample('contact',true);
  await run(p=>visitor.move('withdraw',{right:p},10),dial.geometry.approach);
  await run(()=>visitor.move('withdraw',{right:visitor.rest.right},22));
  await wait(65);
  const clear=await sample('clear',true);
  record.summary=await run(()=>visitor.summary());
  assert.deepEqual(record.summary.inputs,[['sit',true]]);
  assert(!record.summary.loss&&!errors.length&&http.every(x=>x[1]===200));
  assert(!approach.help&&!approach.touch&&Math.abs(approach.geometry.mm-80)<.1);
  assert(contact.help&&contact.touch==='watch'&&Math.abs(contact.geometry.mm-15)<.1);
  assert(clear.help&&!clear.touch&&clear.since===contact.since&&clear.geometry.mm>80);
  for(const s of Object.values(snap)){
    assert(s.session.presenting&&s.session.seated===1&&s.mode==='live'&&s.seed===1987&&!s.auto&&!s.shop);
    for(const h of [s.left,s.right])assert(h.tracked&&!h.holds);
  }
  record.success=true;
}finally{
  record.elapsed=(Date.now()-start)/1000;
  keep('result');
  await browser?.close();
  await site.close();
}

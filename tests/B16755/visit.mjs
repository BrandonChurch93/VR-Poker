// Run from the clean repo with this file copied outside it. No page or audio method overrides.
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const external=fileURLToPath(new URL('.',import.meta.url));
const local=p=>pathToFileURL(process.cwd()+'/'+p).href;
const requireHere=createRequire(local('package.json'));
const {createServer}=await import(pathToFileURL(requireHere.resolve('vite')).href);
const {launch,closeBrowser}=await import(local('tools/lib/browser.mjs'));
const {freePort}=await import(local('tools/lib/page.mjs'));
const report=(tag,body)=>console.log(tag,JSON.stringify(body));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
assert.equal(git('rev-parse','HEAD'),'3621e09e0629250c6bf2147fc239e8b9a985725f');
assert.equal(git('status','--porcelain'),'');
const port=await freePort(),origin='http://127.0.0.1:'+port;
const server=await createServer({server:{host:'127.0.0.1',port,strictPort:true,hmr:false,watch:null},logLevel:'error',clearScreen:false});
let browser;
try {
  await server.listen();
  const opened=await launch({width:1280,height:720,frameLimit:true});
  browser=opened.browser;
  const page=opened.page;
  page.setDefaultTimeout(360000);
  const url=origin+'/?seed=1&preset=night.later';
  report('BROWSER',{date:new Date(),url,version:browser.version(),headless:true,muted:true});
  const requests=new Map();
  page.on('pageerror',e=>report('PAGE_ERROR',e.message.slice(0,400)));
  page.on('requestfailed',r=>report('REQUEST_FAILED',[r.url(),r.failure()]));
  page.on('response',r=>{
    const url=r.url();requests.set(url,r.status());
    if(r.status()>=400 || /B1\.0[79]/.test(url))report('RESPONSE',[url,r.status()]);
  });
  const drawRows=[],faceRows=[],voiceRows=[];
  page.on('console',m=>{
    const s=m.text();
    if(s.startsWith('OBS ')){
      console.log(s);
      const o=JSON.parse(s.slice(4));
      if(o.kind==='draw')drawRows.push(o);
      if(o.kind==='face')faceRows.push(o);
      if(o.kind==='source')voiceRows.push(o);
    }else if(m.type()==='error'||s.startsWith('[vr-poker]'))report('PAGE',s.slice(0,500));
  });
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.vrPoker?.ready);
  await page.evaluate(()=>window.vrPoker.ready.then(()=>true));
  const read=()=>page.evaluate(()=>{
    const v=window.vrPoker,w=v.state();
    return {now:performance.now(),tick:w.tick,mode:w.mode,seed:w.seed,auto:w.hands.autoplay,seated:v.seated(),
      pending:w.game.pending,step:w.game.stepNumber,price:w.game.view?.toCallStacks,focus:document.activeElement?.id,
      screen:w.ui.screen,caption:w.ui.captionsOn,hand:w.game.view?.handNumber,pot:w.game.view?.potStacks,
      line:w.men.Sal?.lineId,events:w.sound.events.filter(e=>/^B1\.0[79]$/.test(e.id))};
  });
  report('LOBBY',await read());
  await page.click('#sit');
  await page.waitForFunction(()=>window.vrPoker.seated());
  const prompt=async what=>{
    await page.waitForFunction(goal=>{
      const w=window.vrPoker.state();
      return w.game.pending?.actor==='You' && w.game.pending.what===goal;
    },what);
    const state=await read();report('PROMPT',state);
    assert.equal(state.seed,1);assert.equal(state.mode,'live');assert.equal(state.auto,false);
    return state;
  };
  await prompt('ante');
  await page.keyboard.press('a');report('ANTE_KEY',await read());
  const due=await prompt('turn');
  // DevTools non-pausing conditional logpoints on already-loaded Vite modules.
  // No injection into the document, service interception, or change to any game value.
  const cdp=await page.context().newCDPSession(page);
  const scripts=[];
  cdp.on('Debugger.scriptParsed',s=>{if(s.url.startsWith(origin+'/src/'))scripts.push(s)});
  cdp.on('WebAudio.contextCreated',e=>report('CONTEXT',e.context));
  await cdp.send('WebAudio.enable').catch(e=>report('AUDIO_DOMAIN',e.message));
  await cdp.send('Debugger.enable');
  const observe=async (file,needle,check,expression)=>{
    const targets=scripts.filter(s=>new URL(s.url).pathname==='/src/'+file);
    report('MODULE',{file,n:targets.length});
    for(const s of targets){
      const {scriptSource}=await cdp.send('Debugger.getScriptSource',{scriptId:s.scriptId});
      const lines=scriptSource.split('\n');
      const idx=lines.findIndex(needle);
      if(idx<0){report('NO_LOCATION',file);continue}
      const condition='(()=>{try{if('+check+')console.debug("OBS "+JSON.stringify('+expression+'))}catch(e){console.warn("OBS_ERROR "+String(e))}return false})()';
      const {actualLocation}=await cdp.send('Debugger.setBreakpoint',{location:{scriptId:s.scriptId,lineNumber:idx,columnNumber:0},condition});
      report('LOGPOINT',{url:s.url,actualLocation,line:lines[actualLocation.lineNumber].slice(0,175)});
    }
  };
  page.on('console',m=>{if(m.text().startsWith('OBS_ERROR'))report('OBS_ERROR',m.text())});
  await observe('game/system.ts',s=>s.includes('world.game.happeningsBefore = shown'), 'world.game.happenings.length>0',String.raw`({kind:"game",now:performance.now(),tick:world.tick,happenings:world.game.happenings.map(e=>({kind:e.kind,seat:e.seat,move:e.move,tick:e.tick,stacks:e.stacks}))})`);
  await observe('sound/player.ts',(s,i,a)=>i>0&&a[i-1].includes('source.start(startAt, offset)'), 'row.kind==="line"',String.raw`(()=>{
    const t=performance.now(),ctx=source.context,b=source.buffer;
    const out={kind:'source',now:t,tick:world.tick,id:row.id,event:row.tick,rate:row.rate,startAt,offset,lateTicks,fromFirstSample,
      audio:ctx.currentTime,state:ctx.state,output:ctx.getOutputTimestamp?.(),baseLatency:ctx.baseLatency,outputLatency:ctx.outputLatency,
      hz:b.sampleRate,len:b.length,channels:b.numberOfChannels,source:source.constructor.name};
    if(/^B1\.0[79]$/.test(row.id)){
      out.samples=[];
      for(let j=0;j<b.numberOfChannels;j++){
        const f=new Float32Array(b.length);b.copyFromChannel(f,j);
        const at=Math.round(offset*b.sampleRate),i=f.findIndex(x=>x!==0),n=f.findIndex((x,k)=>k>=at&&x!==0);
        const loud=f.findIndex((x,k)=>k>=at&&Math.abs(x)>10**(-45/20));
        out.samples.push({channel:j,first:i,firstValue:f[i],at,nonzero:n,value:f[n],loud,loudValue:f[loud],next:Array.from(f.slice(n,n+8))});
      }
    }
    return out;
  })()`);
  await observe('faces/face.ts',s=>s.includes('return tossing ?'), 'face.man==="Sal"',String.raw`({kind:"face",now:performance.now(),tick:face.tick,world:world.tick,line:face.line,layer:face.layers.mouth,jaw:face.shapes.jawOpen,lower:face.shapes.mouthLowerDown,upper:face.shapes.mouthUpperUp})`);
  await observe('main.ts',s=>s.includes('noteFrame(stampMs)'), 'w!=null',String.raw`({kind:"draw",now:performance.now(),raf:stampMs,tick:w.tick,captions:w.ui.captions.map(c=>[c.lineId,c.text,c.fromTick,c.toTick,!!c.place]),speaking:w.talk.speaking.map(l=>[l.lineId,l.setOffTick,l.startTick,l.endTick,l.cutTick]),line:w.men.Sal?.lineId,since:w.men.Sal?.lineSince,price:w.game.view?.toCallStacks,step:w.game.stepNumber})`);
  const picture=async label=>{
    const data=await page.evaluate(()=>{
      const canvas=document.querySelector('#view'),w=window.vrPoker.state();
      const head={tick:w.tick,now:performance.now(),width:canvas.width,height:canvas.height};
      const png=canvas.toDataURL('image/png');
      return {...head,done:performance.now(),png};
    });
    const {png,...info}=data,bytes=Buffer.from(png.split(',')[1],'base64');
    const name=label+'.png';
    writeFileSync(external+name,bytes,{flag:'wx'});
    const drawn=drawRows.filter(x=>x.now<=info.now).at(-1);
    report('IMAGE',{name,...info,drawn:drawn?.tick,drawTime:drawn?.now,sha256:createHash('sha256').update(bytes).digest('hex')});
  };
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  await picture('before');
  if(!(due.price>0)){report('NO_PRICE',due);await picture('no-bet');}
  else{
    report('BEFORE_CALL',await read());
    await page.keyboard.press('a');report('CALL_KEY',await read());
    const edge=await page.evaluate(t=>new Promise(resolve=>{
      function frame(){
        const w=window.vrPoker.state();
        const e=w.sound.events.find(e=>e.tick>=t&&e.action==='play'&&/^B1\.0[79]$/.test(e.id));
        if(e||w.tick>=t+420)return resolve({now:performance.now(),tick:w.tick,event:e??null});
        requestAnimationFrame(frame);
      }frame();
    }),due.tick);
    report('EDGE',edge);
    const drawnAfter=async tick=>{
      // Wait on external draw receipts, not a simulation tick while the GPU is fenced.
      const limit=Date.now()+20000;
      while((drawRows.at(-1)?.tick??-1)<tick && Date.now()<limit) {
        const cur=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(window.vrPoker.state().tick))));
        if(cur>tick+36)break;
      }
    };
    if(edge.event){
      for(const [tag,dt] of [['onset',1],['early',14],['speaking',36]]){
        await drawnAfter(edge.event.tick+dt);await picture(tag);
      }
      await page.waitForFunction(t=>window.vrPoker.state().tick>=t,edge.event.tick+155);
    }else await picture('no-reply');
    report('FINAL',await read());
  }
  report('SUMMARY',{responses:requests.size,draws:drawRows.length,faces:faceRows.length,voices:voiceRows.length,
    firstFace:faceRows.find(x=>x.layer==='line'&&/^B1\.0[79]$/.test(x.line.id)),
    firstCaption:drawRows.find(x=>x.captions.some(c=>/^B1\.0[79]$/.test(c[0])&&c[4]))});
}finally{
  if(browser)await closeBrowser(browser);
  await server.close();
}

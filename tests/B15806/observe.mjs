// Private, one-use production-root observer. No navigation except /, no injected page hooks.
// Supply an independently verified fresh page and BL seal; emit writes only to private evidence.
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, lstatSync, statfsSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
const sha = b => createHash('sha256').update(b).digest('hex');
const voices = [['E1.01','Donnie'],['E1.02','Sal']];
const expected = [
  ['3556fd8cf1d18d651090641211583fbf4c4a4c3c5c7c4d73977559ba3df73d9c','9cb9e01171e6a2638bf67d0d4dffc5188980932555a486c50970295e65def5d2'],
  ['3aa26e94aaa669e1785dbeb5fc16089bfba1e05339c34057bbf3574c79aa9a77','b278d38c5fa8748b987dcf3fbb39aba93005c4862a26644eeba39085a3c70005']
];
export function seal(site, pin, ledger) {
  const fs = statfsSync(site);
  assert(fs.bsize*fs.bavail > 5*1024**3);
  assert.equal(sha(ledger), pin.manifest);
  const paths = [];
  function walk(dir) {
    for(const name of readdirSync(site+'/'+dir)) {
      const p=dir+name, s=lstatSync(site+'/'+p);
      assert(!name.startsWith('.') && !s.isSymbolicLink());
      if(s.isDirectory()) walk(p+'/');
      else {assert(s.isFile()); paths.push(p)}
    }
  }
  assert(lstatSync(site).isDirectory());
  walk('');
  const map=new Map(), hash=createHash('sha256');
  let bytes=0;
  for(const row of ledger.toString().trimEnd().split('\n')) {
    const [p,n,h]=row.split('\t');
    assert(!p.startsWith('/') && !p.includes('..') && !map.has(p));
    const b=readFileSync(site+'/'+p);
    assert.equal(b.length,+n); assert.equal(sha(b),h);
    map.set(p,b); bytes+=b.length;
    hash.update(p+'\n').update(b);
  }
  assert.deepEqual(paths.sort(),[...map.keys()]);
  assert.equal(bytes,pin.bytes); assert.equal(map.size,pin.files);
  assert.equal(hash.digest('hex'),pin.siteHash); assert.equal(sha(map.get('index.html')),pin.index);
  const packs=JSON.parse(map.get('packs/manifest.json'));
  assert.equal(packs.commit,pin.commit.slice(0,packs.commit.length));
  const idx=JSON.parse(map.get(packs.audioIndex));
  const member=(key,i,h)=>{
    const [j,o,n]=idx.entries[key];
    assert.equal(j,i);
    const data=map.get(idx.packs[j]).subarray(o,o+n);
    assert.equal(data.length,n);
    if(h)assert.equal(sha(data),h);
    return data;
  };
  for(const [k,[dir,ext,j]] of [['opus','ogg',0],['mp3','mp3',9]].entries()){
    const base='audio/'+dir+'/';
    const probe=base+'decode-test.'+ext;
    assert(member(probe,j).equals(map.get(probe)));
    for(const [v,[id,speaker]] of voices.entries()){
      member(base+'voice/'+id+'.'+ext,j+1,expected[k][v]);
      const side=JSON.parse(member(base+'voice/'+id+'.json',20));
      assert.equal(side.speaker,speaker); assert.equal(side.model,'eleven_v4');
    }
  }
  const entry=[...map.keys()].find(p=>/^assets\/index-.*\.js$/.test(p)&&map.get('index.html').includes(p));
  const text=map.get(entry).toString();
  const hasState=text.includes('window.vrPoker=') && /state:\(\)=>.{1,60}\.world\?\?/.test(text);
  return {map,idx,hasState};
}

// Evaluated with userGesture:false. Return small plain data; no callbacks, timers or writes.
function snapshot() {
  const body=document.body, b=document.getElementById('sit'), rect=b?.getBoundingClientRect();
  const x=rect?.x+rect?.width/2, y=rect?.y+rect?.height/2;
  const ready=!!b && !b.disabled && rect.width>0 && rect.height>0 && document.elementFromPoint(x,y)===b;
  const w=body?.dataset.picture==='game' ? window.vrPoker?.state?.() : null;
  const rows=w?.sound?.events.filter(r=>r.kind==='line'&&r.action==='play').map(r=>[r.id,r.tick,r.source,r.key,!!r.silent]);
  const speaking=w?.talk?.speaking.map(l=>[l.lineId,l.speaker,l.startTick,l.endTick,!!l.notLoaded]);
  const captions=w?.ui?.captions.map(c=>[c.lineId,c.speaker,c.fromTick,c.toTick,!!c.place,!!c.text.trim()]);
  return {time:performance.now(),state:body?.dataset.page,game:body?.dataset.picture==='game',ready,
    point:ready?[x,y]:null,visible:!document.hidden,focus:document.hasFocus(),tick:w?.tick,rows,speaking,captions};
}

let used=false;
export async function observe(page, sealed, pin, emit) {
  assert(!used); used=true;
  const {idx,map,hasState}=sealed;
  assert(hasState,'select original stills + private PCM protocol before launch');
  const t0=performance.now(), now=()=>performance.now()-t0;
  const log={pin,requests:[],network:[],errors:[],witness:{},pass:false};
  const mark=(key)=>{log[key]=now();emit(log)};
  const primary=idx.packs[1], probe=idx.packs[9], alternate=idx.packs[10];
  let go, count=0, altCount=0, end=false, limit, closeAt;
  const firstDraw=new Promise(ok=>{go=ok});
  const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',mp3:'audio/mpeg',ogg:'audio/ogg',png:'image/png',jpg:'image/jpeg',glb:'model/gltf-binary',ttf:'font/ttf',woff2:'font/woff2',wasm:'application/wasm'};
  const server=createServer(async(req,res)=>{
    const p=req.url==='/'?'index.html':req.url.slice(1);
    if(req.method!=='GET'||!map.has(p)){
      log.errors.push('unlisted request');res.writeHead(404);res.end();return;
    }
    const row={p,at:now()}; log.requests.push(row);
    let status=200;
    if(p===primary){
      const n=++count;
      if(n===1){
        await firstDraw;
        if(end)return;
        while(now()-log.draw<100)await delay(Math.max(1,Math.ceil(100-(now()-log.draw))));
        if(now()-log.opening>=90000){log.errors.push('first draw deadline');res.destroy();return}
      }
      if(n<=2)status=503;
    }
    if(p===probe){altCount++;await delay(6000,null,{ref:false})}
    if(end||res.destroyed){log.errors.push('closed early');return}
    const b=status===200?map.get(p):Buffer.alloc(0);
    Object.assign(row,{sent:now(),status,bytes:b.length});
    res.writeHead(status,{'Content-Type':mime[p.split('.').pop()]??'application/octet-stream','Cache-Control':'no-store','Content-Length':b.length});
    res.end(b,()=>{row.end=now()});
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const target='http://127.0.0.1:'+server.address().port+'/';
  try{
    const cdp=await page.context().newCDPSession(page);
    page.on('pageerror',()=>log.errors.push('page error'));
    const pending=new Map();
    page.on('requestfailed',()=>log.errors.push('failed transport'));
    page.on('request',r=>{
      if(/^(blob:|data:)/.test(r.url()))return;
      if(!r.url().startsWith(target)){log.errors.push('outside origin');return}
      const p=r.url().slice(target.length)||'index.html';
      if(!map.has(p)){log.errors.push('non-seal URL');return}
      const row={p,observedStart:now()};
      pending.set(r,row); log.network.push(row);
    });
    page.on('response',r=>{
      if(r.fromServiceWorker())log.errors.push('worker hit');
      const row=pending.get(r.request());
      if(row){row.status=r.status();row.headersAt=now()}
    });
    page.on('requestfinished',r=>{
      const row=pending.get(r);
      if(!row)return;
      const timing=r.timing();
      Object.assign(row,{observedEnd:now(),timing});
      if(timing.startTime>0&&timing.responseEnd>=0)
        row.finishEpochMs=timing.startTime+timing.responseEnd;
      pending.delete(r);
    });
    page.context().on('page',()=>log.errors.push('extra page'));
    function bound(ms,reason){
      return setTimeout(()=>{
        log.errors.push(reason);emit(log);
        void page.close().catch(()=>{});
      },Math.max(1,ms));
    }
    mark('opening');
    limit=bound(145000,'visit ceiling');
    closeAt=bound(90000,'draw ceiling');
    assert((await page.goto(target,{waitUntil:'domcontentloaded',timeout:90000})).ok());
    while(now()-log.opening<145000){
      assert.equal(page.url(),target);
      assert.equal(log.errors.length,0);
      const res=await cdp.send('Runtime.evaluate',{expression:'('+String(snapshot)+')()',returnByValue:true,userGesture:false});
      assert(!res.exceptionDetails);
      const s=res.result.value;
      assert(s.visible&&s.focus&&!['noWebgl','failedStart','noSound'].includes(s.state));
      if(s.game&&!log.draw){
        assert(now()-log.opening<90000);
        clearTimeout(closeAt);mark('draw');go()
      }
      if(!log.click&&s.ready&&s.state==='first'){
        assert(s.rows&&s.rows.length===0);
        mark('click');closeAt=bound(40000,'click ceiling');
        await page.mouse.click(...s.point);continue;
      }
      if(log.click&&s.state==='seated'){
        if(!log.seated)mark('seated');
        log.last={tick:s.tick,rows:s.rows,time:s.time};
        for(const [id,name] of voices){
          const rows=s.rows.filter(a=>a[0]===id);
          assert(rows.length<=1);
          if(!rows.length)continue;
          const [,tick,source,key,silent]=rows[0];
          assert(!silent&&source===name+'.mouth'&&key==='line:'+name);
          const speaking=s.speaking.find(a=>a[0]===id&&a[1]===name&&!a[4]);
          const caption=s.captions.find(a=>a[0]===id&&a[1]===name&&a[2]<=s.tick&&a[3]>s.tick&&a[4]&&a[5]);
          if(!log.witness[id]&&speaking&&caption){
            log.witness[id]={at:now(),tick,world:s.tick,time:s.time,speaking,caption};
            emit(log);
          }
        }
        if(s.rows.some(a=>a[0]==='E1.03')&&log.network.some(f=>f.p===probe&&f.observedEnd))break;
      }
      if(log.click&&now()-log.click>40000)break;
      await delay(40);
    }
    const a=log.requests.filter(r=>r.p===primary), b=log.requests.find(r=>r.p===probe);
    const [one,two]=voices.map(([id])=>log.witness[id]);
    assert.equal(count,3);assert.equal(altCount,1);
    assert.deepEqual(a.map(r=>r.status),[503,503,200]);
    assert(log.draw&&a[0].sent>=log.draw+100&&a[1].sent<=b.at&&b.at<a[2].at);
    log.gapMs=a[2].at-a[1].sent;
    assert(log.gapMs>=1600&&a[2].end<one.at&&one.at<b.sent);
    assert(!log.requests.some(r=>r.p===alternate&&r.at<one.at));
    const hits=log.network.filter(f=>f.p===primary), probes=log.network.filter(f=>f.p===probe);
    assert.deepEqual(hits.map(f=>f.status),[503,503,200]);
    assert.deepEqual(probes.map(f=>f.status),[200]);
    assert([...hits,...probes].every(f=>f.finishEpochMs&&f.observedEnd>=f.observedStart));
    assert(hits[2].observedEnd<one.at&&one.at<probes[0].observedEnd);
    assert(!log.network.some(f=>f.status>=400&&f.p!==primary));
    assert(one.tick<two.tick&&one.at<two.at&&log.last.rows.some(a=>a[0]==='E1.03'));
    assert.deepEqual(log.last.rows.slice(0,3).map(a=>a[0]),['E1.01','E1.02','E1.03']);
    assert(!log.errors.length&&now()-log.opening<145000&&now()-log.click<40000);
    log.pass=true;
  }catch(e){
    log.failure={name:e.name,line:e.stack?.match(/observe\.mjs:(\d+)/)?.[1]};
    throw e;
  }finally{
    clearTimeout(limit);clearTimeout(closeAt);
    end=true;go();server.closeAllConnections();server.close();mark('done');
  }
}

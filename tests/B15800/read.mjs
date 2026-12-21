// Run once from clean detached BJ. No raw audio on disk; only serve the verified map on loopback.
import {readFileSync as read,statfsSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const sha=b=>createHash('sha256').update(b).digest('hex');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const report={node:process.version,bj:git('rev-parse','HEAD'),gates:[],inputs:{},measurement:[]};
assert.equal(report.bj,'4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487');
assert.equal(git('status','--porcelain','-uno'),'');
const start=Date.now();
function gate(label){
  const {bavail,bsize}=statfsSync('.');
  const free=bavail*bsize,mem=Number(read('/proc/meminfo','utf8').match(/MemAvailable:\s+(\d+)/)[1])*1024;
  console.log(label,free,mem);
  report.gates.push({label,free,mem,ms:Date.now()-start});
  assert(Math.min(free,mem)>5*1024**3);
}
const save=()=>writeFileSync(new URL('result.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
const files=new Map();
const prefix=read(new URL('prefix.json',import.meta.url));
report.prefix=sha(prefix);
assert.equal(report.prefix,'6e779a43bdbadfb82000fb4c39465d0257539039241911e46681fab81f7d10bb');
files.set('/prefix.json',prefix);
const take=JSON.parse(prefix);
const ledger=read('../evidence789/audio.tsv');
assert.equal(sha(ledger),'992eedb46a50be404237f9198de73e89a8cfe78c3583b9a03697b6c266bc385c');
const table=new Map(ledger.toString().trim().split('\n').map(r=>{const [p,n,h]=r.split('\t');return [p,[Number(n),h]]}));
function verified(p){
  const b=read('public/'+p);
  assert.deepEqual([b.length,sha(b)],table.get(p));
  report.inputs[p]=sha(b);
  files.set('/'+p,b);
  return b;
}
const m=JSON.parse(verified('audio/manifest.json'));
for(const {dir,ext} of Object.values(m.sets)){
  assert.equal(JSON.parse(verified('audio/'+dir+'/voice/E1.01.json')).model,'eleven_v4');
  for(const r of take.sound)verified('audio/'+dir+'/'+m.items[r.id].pieces[r.take].file+'.'+ext);
}
assert.equal(Object.keys(report.inputs).length,21);
const load=p=>import(resolve(p));
const {launch}=await load('tools/lib/browser.mjs');
const {truePeakDb}=await load('tools/lib/mixer.mjs');
const {takepeakVerdict}=await load('src/sound/testing/peaks.mjs');
const {build}=await load('node_modules/vite/dist/node/index.js');
gate('bundle');
const built=await build({root:process.cwd(),configFile:false,logLevel:'silent',publicDir:false,build:{write:false,minify:false,lib:{entry:resolve('src/sound/testing/offline.ts'),formats:['iife'],name:'soundOfflinePage',fileName:()=> 'offline.js'}}});
const code=[built].flat()[0].output.find(x=>x.type==='chunk').code;
report.bundle=sha(code);
files.set('/offline.js',code);
files.set('/','<!doctype html><link rel="icon" href="data:,"><script src="/offline.js"></script>');
const requested=[];
const server=createServer((req,res)=>{
  requested.push(req.url);
  const body=files.get(req.url);
  if(!body){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':req.url==='/'?'text/html':req.url==='/offline.js'?'text/javascript':'application/octet-stream','Cache-Control':'no-store'});
  res.end(body);
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
let proc;
try{
  gate('launch');
  proc=await launch({width:320,height:200});
  const {page,browser}=proc;
  report.browser=browser.version();
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  const limits=await page.evaluate(()=>({guard:true,takeMaxDb:soundOffline.mix.truePeakMaxDb,pageTruePeakMaxDb:soundOffline.tuning.pageTruePeakMaxDb,hairDb:soundOffline.tuning.pageSampleHairDb}));
  assert.deepEqual(limits,{guard:true,takeMaxDb:-1,pageTruePeakMaxDb:-1,hairDb:0.00001});
  report.limits=limits;
  gate('warm-up');
  report.warmupMs=await Promise.race([page.evaluate(()=>soundOffline.loadPlaces(2000)),new Promise((_,fail)=>setTimeout(()=>fail(Error('HRTF timeout')),30000).unref())]);
  async function measure(){
    const ears=[];
    for(const c of [0,1]){
      const b=Buffer.from(await page.evaluate(c=>soundOffline.chunk(c,0,201600),c),'base64');
      assert.equal(b.length,201600*4);
      const x=new Float32Array(b.buffer,b.byteOffset,b.length/4);
      let peak=0,samplesOver=0;
      for(const v of x){assert(Number.isFinite(v));peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>10**(-1/20))samplesOver++}
      assert(peak>0);
      ears.push({truePeakDb:truePeakDb([x]),topSampleDb:20*Math.log10(peak),samplesOver,hash:sha(b)});
    }
    const top=Math.max(...ears.map(x=>x.truePeakDb));
    return {ears,truePeakDb:top,headroomDb:-1-top,topSampleDb:Math.max(...ears.map(x=>x.topSampleDb))};
  }
  for(const set of ['first','second']){
    const prior=requested.length;
    gate(set);
    const a=await page.evaluate(set=>soundOffline.renderTake('prefix.json','audio/manifest.json',{room:true,guard:true,tap:true,set,rate:48000,tailSeconds:1/60}),set);
    const post=await measure();
    await page.evaluate(()=>soundOffline.swapTap());
    const pre=await measure();
    await page.evaluate(()=>soundOffline.swapTap());
    const verdict=takepeakVerdict({...limits,...post});
    const requests=requested.slice(prior);
    const s=a.stats;
    const complete=a.frames===201600&&a.rows===9&&a.files===9&&!a.notOnList.length&&!a.notFetched.length&&s.started===9&&s.limiter==='on'&&s.guardWatched&&['guardUnseenSeconds','notLoaded','late','unknown','noLevel','heldUnheard','waitingForFile','waitingForLine'].every(k=>s[k]===0)&&requests.filter(p=>p.startsWith('/audio/'+m.sets[set].dir+'/')).length===9;
    report.measurement.push({set,a,requests,pre,post,verdict,complete});
    save();
    console.log(set,pre.truePeakDb,post.truePeakDb,complete,verdict.exit);
  }
  report.errors=proc.consoleLines.filter(l=>l.startsWith('pageerror:')||l.startsWith('error:'));
  report.pass=report.measurement.every(r=>r.complete&&r.verdict.exit===0)&&!report.errors.length;
  if(!report.pass)process.exitCode=1;
}finally{
  await proc?.close();
  server.close();
  report.elapsedMs=Date.now()-start;
  save();
}

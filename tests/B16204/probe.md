# B16204 — private helper source for audit

The private inputs are not bundled. The unpacker received a JSON mapping of inventory paths, expected hashes, sizes and ordered chunk paths; the server used the extracted roots. The two browser expressions ran in the same tab, separated by the server switch and observer check.

## unpack.mjs

```js
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, constants } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const args=JSON.parse(process.argv[2]);
function check(name,bytes,hash,len){
  const actual=createHash('sha256').update(bytes).digest('hex');
  console.log(name,bytes.length,actual);
  assert.equal(actual,hash);
  if(len!==undefined) assert.equal(bytes.length,len);
}
for(const name of ['base','x','stage']){
  const {tsv,digest,archive,length,parts}=args[name];
  const inventory=readFileSync(tsv);
  check(name+'.tsv',inventory,digest);
  copyFileSync(tsv,name+'.tsv',constants.COPYFILE_EXCL);
  if(name==='base') continue;
  const bytes=Buffer.concat(parts.map(p=>readFileSync(p)));
  const filename=name+'.tar.gz';
  check(filename,bytes,archive,length);
  writeFileSync(filename,bytes,{flag:'wx',mode:0o600});
  const names=new Set(inventory.toString().trimEnd().split('\n').map(line=>line.split('\t')[0]));
  const opts={encoding:'utf8',env:{...process.env,LC_ALL:'C'}};
  const rows=execFileSync('tar',['-tzf',filename],opts).trimEnd().split('\n');
  const stats=execFileSync('tar',['-tvzf',filename],opts).trimEnd().split('\n');
  assert.equal(rows.length,stats.length);
  for(const [i,row] of rows.entries()){
    const path=row.replace(/^\.\//,'');
    assert(!path.startsWith('/')&&!path.includes('\\')&&!path.split('/').includes('..'));
    if(stats[i][0]==='d') continue;
    assert(stats[i][0]==='-'&&names.delete(path),'Unexpected or duplicate member '+path);
  }
  assert.equal(names.size,0);
  mkdirSync(name,{mode:0o700});
  execFileSync('tar',['--no-same-owner','--no-same-permissions','-xzf',filename,'-C',name],opts);
}
```

## probe.mjs

```js
import {readFileSync as read,readdirSync,statSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {extname} from 'node:path';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
const sha=b=>createHash('sha256').update(b).digest('hex');
const say=(event,obj={})=>console.log(JSON.stringify({time:new Date().toISOString(),event,...obj}));
const file=(root,name)=>read(root+'/'+name);
const manifest='packs/manifest.json';
const parse=(root,name)=>JSON.parse(file(root,name));
function inventory(root,phase) {
  const files=[];
  function walk(p) {
    for(const leaf of readdirSync(root+'/'+p)) {
      const name=p+leaf, st=lstatSync(root+'/'+name);
      if(st.isDirectory()) walk(name+'/');
      else {assert(st.isFile()); files.push(name)}
    }
  }
  walk('');
  const list=files.sort().map(n=>n+'\t'+statSync(root+'/'+n).size+'\t'+sha(file(root,n))+'\n').join('');
  say('inventory',{phase,root,files:files.length,sha:sha(list)});
  assert(sha(list)===sha(read(root+'.tsv')));
  return new Set(files);
}
const stage=inventory('stage','before'), x=inventory('x','before');
const base=new Set(read('base.tsv','utf8').trimEnd().split('\n').map(l=>{
  const [name,len,h]=l.split('\t');
  assert(stage.has(name)&&file('stage',name).length===Number(len)&&sha(file('stage',name))===h);
  return name;
}));
const old=parse('x',manifest), next=parse('stage',manifest), idx=parse('x',old.audioIndex);
assert.deepEqual(idx.packs,old.audioPacks);
assert.notEqual(old.audioIndex,next.audioIndex);
const target=idx.packs[12];
assert.equal(target,'packs/audio-12.59ccbcad.bin');
assert(12>=idx.firstLoadPacks&&!next.audioPacks.includes(target)&&!base.has(target));
for(const name of [target,old.audioIndex]) assert(stage.has(name)&&!base.has(name)&&sha(file('stage',name))===sha(file('x',name)));
const entries=Object.entries(idx.entries).filter(([key,[i]])=>i===12&&key.endsWith('.mp3'));
assert(entries.length);
const [key,[,offset,length]]=entries.sort((a,b)=>b[1][2]-a[1][2])[0];
const targetBytes=file('x',target);
assert(offset>=0&&length>0&&offset+length<=targetBytes.length);
const expected={target,key,offset,length,packSha:sha(targetBytes),clipSha:sha(targetBytes.subarray(offset,offset+length)),oldSha:sha(file('x',manifest)),newSha:sha(file('stage',manifest)),indexSha:sha(file('x',old.audioIndex)),firstLoadPacks:idx.firstLoadPacks,oldIndex:old.audioIndex,newIndex:next.audioIndex};
say('expected',expected);
if(process.argv[2]==='prep') process.exit(0);
let current='x',sequence=0,origin,held;
const audit=[];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.wasm':'application/wasm','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.ktx2':'image/ktx2','.ico':'image/x-icon'};
const server=createServer((req,res)=>{
  const root=current, name=new URL(req.url,origin).pathname.substring(1)||'index.html';
  const ok=req.method==='GET'&&req.headers.host===origin.slice(7)&&(root==='x'?x:stage).has(name);
  const data=ok?file(root,name):Buffer.alloc(0), type=types[extname(name)]||'application/octet-stream';
  const item={seq:++sequence,root,name,status:ok?200:404,type,bytes:data.length,sha:sha(data),role:req.headers['x-proof']||'page'};
  audit.push(item); say('request',item);
  res.writeHead(item.status,{'Content-Type':type,'Content-Length':data.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self' data: blob:; script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob: data:; form-action 'none'; base-uri 'self'; object-src 'none'"});
  res.end(data);
});
server.listen(0,'127.0.0.1',()=>{
  origin='http://127.0.0.1:'+server.address().port;
  say('listening',{origin});
});
for await(const line of createInterface({input:process.stdin})) {
  if(!line.trim()) continue;
  const msg=JSON.parse(line);
  if(msg.action==='switch'){
    assert.equal(current,'x'); held=msg.result;
    assert(held.origin===origin&&held.oldSha===expected.oldSha&&held.indexSha===expected.indexSha&&held.target===target&&held.sw===0);
    assert(!audit.some(r=>r.name===target));
    say('held',held); current='stage'; say('switch',{seq:++sequence});
    const r=await fetch(origin+'/'+manifest,{headers:{'X-Proof':'observer'},cache:'no-store'});
    const h=sha(Buffer.from(await r.arrayBuffer()));
    assert(r.status===200&&h===expected.newSha&&h!==held.oldSha);
    say('observer',{sha:h});
  } else {
    server.close(); server.closeAllConnections();
    inventory('x','after'); inventory('stage','after');
    say('browser',msg);
    const d=msg.result;
    assert(msg.action==='finish'&&d.sw===0&&d.sameDocument&&d.frames>0&&d.peak>0);
    assert(d.target===target&&d.key===key&&d.packSha===expected.packSha&&d.clipSha===expected.clipSha);
    assert(d.status===200&&d.mime==='application/octet-stream'&&d.noStore&&d.start===held.start);
    assert(audit.filter(r=>r.name==='index.html').length===1);
    const hits=audit.filter(r=>r.name===target);
    assert(hits.length===1&&hits[0].root==='stage'&&hits[0].role==='old-tab'&&hits[0].sha===d.packSha);
    say('verified',{requests:audit.length}); process.exit(0);
  }
}
```

## hold.js

```js
(async()=>{
  const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
  const sw=async()=>Number(!!navigator.serviceWorker.controller)+(await navigator.serviceWorker.getRegistrations()).length;
  async function json(path){
    const r=await fetch('/'+path,{cache:'no-store',redirect:'error',credentials:'omit',headers:{'X-Proof':'holder'}});
    if(r.status!==200||!r.headers.get('content-type').startsWith('application/json')||r.headers.get('cache-control')!=='no-store') throw Error('Invalid JSON response');
    const raw=await r.arrayBuffer();
    return [JSON.parse(new TextDecoder().decode(raw)),await hash(raw)];
  }
  const [manifest,oldSha]=await json('packs/manifest.json');
  const [index,indexSha]=await json(manifest.audioIndex);
  const target=manifest.audioPacks[12];
  if(target!==index.packs[12]) throw Error('Index mismatch');
  const start=performance.timeOrigin;
  Object.defineProperty(window,'__B16204',{value:Object.freeze({hash,sw,manifest,index,document,start})});
  return {origin:location.origin,start,oldSha,indexSha,target,sw:await sw(),nav:performance.getEntriesByType('navigation').map(e=>e.type)};
})()
```

## consume.js

```js
(async()=>{
  const held=window.__B16204;
  const sameDocument=held.document===document&&held.start===performance.timeOrigin;
  if(!sameDocument) throw Error('Lost original document');
  const {manifest,index,hash,sw}=held;
  const target=manifest.audioPacks[12];
  const [key,[,offset,length]]=Object.entries(index.entries).filter(([k,[i]])=>index.packs[i]===target&&k.endsWith('.mp3')).sort((a,b)=>b[1][2]-a[1][2])[0];
  const r=await fetch('/'+target,{cache:'no-store',credentials:'omit',redirect:'error',headers:{'X-Proof':'old-tab'}});
  const bytes=await r.arrayBuffer();
  const raw=bytes.slice(offset,offset+length);
  const packSha=await hash(bytes),clipSha=await hash(raw);
  const ctx=new OfflineAudioContext(1,1,48000);
  const b=await ctx.decodeAudioData(raw);
  let peak=0;
  for(const v of b.getChannelData(0)) peak=Math.max(peak,Math.abs(v));
  return {sameDocument,start:performance.timeOrigin,sw:await sw(),target,key,offset,length,packSha,clipSha,status:r.status,mime:r.headers.get('content-type'),noStore:r.headers.get('cache-control')==='no-store',bytes:bytes.byteLength,frames:b.length,rate:b.sampleRate,channels:b.numberOfChannels,peak,nav:performance.getEntriesByType('navigation').map(e=>e.type),resource:performance.getEntriesByName(r.url).map(e=>({transfer:e.transferSize,encoded:e.encodedBodySize,worker:e.workerStart}))};
})()
```

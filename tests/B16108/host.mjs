// Run from clean W. Observe the stock loopback server's final response buffers.
import {readFileSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const {siteHash,serveDirs}=await import(resolve('tools/lib/frozen.mjs'));
const root='out/work/play/site';
const digest=b=>createHash('sha256').update(b).digest('hex');
const inventory=readFileSync(new URL('../B16090/W.tsv',import.meta.url));
assert.equal(digest(inventory),'d89c013bd2398cfa905ebaf3833632bc1d01ea568194050301d5dba71cc004cb');
const index=new Map(inventory.toString().trimEnd().split('\n').map(s=>{
 const [f,n,h]=s.split('\t');return [f,{n:+n,h}];
}));
const log=x=>appendFileSync(new URL('host.ndjson',import.meta.url),JSON.stringify({at:new Date(),...x})+'\n');
const before=siteHash(root);
assert.equal(before.sha256,'991b60be6d846af5c78e7a1c0a2c39a8093b0f549bbc3c726245732c8a556faa');
const h=await serveDirs([root]);
let sequence=0,bad=0,finished=0;
h.server.prependListener('request',(q,r)=>{
 const seq=++sequence, path=decodeURIComponent(new URL(q.url,h.address).pathname).slice(1)||'index.html';
 const end=r.end;
 r.end=function(data,...args){
  const n=Buffer.byteLength(data),sha=digest(data),expected=index.get(path);
  const match=r.statusCode===200&&expected?.n===n&&expected?.h===sha;
  if(!match)bad++;
  const record={seq,path,status:r.statusCode,n,sha,match};
  r.once('finish',()=>{finished++;log(record)});
  return end.call(this,data,...args);
 };
});
const start={address:h.address,pid:process.pid,before};
log(start);console.log(start,new Date());
process.once('SIGUSR2',async()=>{
 await h.close();
 const after=siteHash(root),result={after,sequence,finished,bad,missing:h.missing};
 log(result);console.log(result,new Date());
 assert.deepEqual(after,before);assert.equal(sequence,finished);assert.equal(bad,0);
});

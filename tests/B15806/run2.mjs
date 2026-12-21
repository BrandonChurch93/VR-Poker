// Separate observer runner. One clean candidate, one approved private page, never a retry.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync,statfsSync,openSync,writeFileSync,fsyncSync,closeSync} from 'node:fs';
import {join,dirname,basename} from 'node:path';
import {seal,observe} from './observe.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const [directory,expected,journal]=process.argv.slice(2);
assert(/^[0-9a-f]{64}$/.test(expected));
const root=realpathSync('.');
const site=join(root,'out/work/play/site');
const ledger=realpathSync(directory);
const out=join(realpathSync(dirname(journal)),basename(journal));
assert(!ledger.startsWith(root+'/')&&!out.startsWith(root+'/'));
const fd=openSync(out,'wx',0o600);
function emit(row){
  writeFileSync(fd,JSON.stringify({at:new Date().toISOString(),row})+'\n');
  fsyncSync(fd);
}
function space(){
  const {bavail,bsize}=statfsSync(root);
  assert(bavail*bsize>5368709120);
  return bavail*bsize;
}
function gate(phase){
  const raw=readFileSync(join(ledger,'pin.json'));
  assert.equal(sha(raw),expected);
  const pin=JSON.parse(raw);
  assert.deepEqual(Object.keys(pin).sort(),['bytes','commit','files','index','manifest','siteHash','tree']);
  assert.equal(git('rev-parse','HEAD'),pin.commit);
  assert.equal(git('rev-parse','HEAD^{tree}'),pin.tree);
  assert.equal(git('status','--porcelain'),'');
  const stamp=JSON.parse(readFileSync(join(root,'out/work/play/dist.stamp.json')));
  assert.equal(stamp.commit,pin.commit);assert.equal(stamp.changes,'');assert.equal(stamp.index,pin.index);
  const sealed=seal(site,pin,readFileSync(join(ledger,'site.tsv')));
  assert(sealed.hasState);
  emit({phase,pin,pinSha256:expected,free:space()});
  return {pin,sealed};
}
const driver=sha(readFileSync(new URL('./observe.mjs',import.meta.url)));
const runner=sha(readFileSync(new URL(import.meta.url)));
let browser;
try{
  const {sealed,pin}=gate('before');
  const {launch}=await import(join(root,'tools/lib/browser.mjs'));
  emit({driver,runner,node:process.version,free:space()});
  try{
    const session=await launch({width:864,height:540,frameLimit:true});
    browser=session;
    emit({browser:session.browser.version(),free:space()});
    await observe(session.page,sealed,pin,emit);
  }finally{
    try{await browser?.close()}finally{gate('after')}
  }
  emit({complete:true});
}catch(e){
  emit({complete:false,name:e.name,line:e.stack?.match(/run\.mjs:(\d+)/)?.[1]});
  process.exitCode=1;
}finally{closeSync(fd)}

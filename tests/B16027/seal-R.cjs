const fs=require('node:fs'), assert=require('node:assert/strict'), crypto=require('node:crypto');
const root='out/work/play/site/', read=p=>fs.readFileSync(root+p), json=p=>JSON.parse(read(p));
const hash=()=>crypto.createHash('sha256'), sha=b=>hash().update(b).digest('hex');
const files=fs.readdirSync(root,{recursive:true}).filter(p=>{const s=fs.lstatSync(root+p);assert(s.isFile()||s.isDirectory());return s.isFile()}).sort();
let bytes=0;const h=hash(),rows=files.map(p=>{const b=read(p);bytes+=b.length;h.update(p+'\n').update(b);return [p,b.length,sha(b)].join('\t')}).join('\n')+'\n';
const git=(...args)=>require('node:child_process').execFileSync('git',args,{encoding:'utf8'}).trim();
const full='3aac0ae8f17139aab6d6deba5c8840052cbc8451',short=git('rev-parse','--short','HEAD');
assert.equal(git('rev-parse','HEAD'),full);assert.equal(git('status','--porcelain'),'');
const stamp=JSON.parse(fs.readFileSync('out/work/play/dist.stamp.json')), build=JSON.parse(fs.readFileSync('out/work/play/build.json'));
assert.equal(stamp.commit,full);assert.equal(stamp.changes,'');assert.equal(stamp.index,sha(read('index.html')));
assert.equal(build.commit,short);assert.deepEqual(build.fails,[]);assert.equal(build.files,files.length);assert.equal(build.totalBytes,bytes);
assert.deepEqual(build.list.map(x=>x.file).sort(),files);
for(const row of build.list)assert.equal(fs.statSync(root+row.file).size,row.bytes);
const m=json('packs/manifest.json');assert.equal(m.commit,short);
const a=json(m.audioIndex),packs=a.packs.map(read);
for(const [p,[i,o,n]] of Object.entries(a.entries)){assert(p.startsWith('audio/')&&!p.includes('..'));assert(packs[i].subarray(o,o+n).equals(fs.readFileSync('public/'+p)),p)}
const {record,listenFirst,...rest}=JSON.parse(fs.readFileSync('public/audio/manifest.json'));
assert.deepEqual(rest,json('audio/manifest.json'));
const info={commit:m.commit,files:files.length,bytes,site:h.digest('hex'),inventory:sha(rows),index:sha(read('index.html')),audio:Object.keys(a.entries).length,entry:files.filter(p=>/^assets\/index-.*\.js$/.test(p))};
console.log(info);assert.equal(info.audio,3162);
assert.equal(git('rev-parse','HEAD^{tree}'),'d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2');
assert.equal(git('rev-parse','HEAD:public'),'9b3d275849ff1fefce3391349e7805eee86095b0');
assert(build.play&&build.embedded&&bytes<=400000000&&build.firstCodeBytes<=25000000&&build.list.every(x=>x.bytes<=10000000));
const txt=f=>fs.readFileSync(f,'utf8'),pub=f=>JSON.parse(txt('public/'+f));
const faceIds=new Set(),sidecars=new Set();
for(const path of [m.faces,m.facesLater]){
  assert(path.includes(sha(read(path)).slice(0,8)));
  const pack=json(path);
  if(path===m.faces)assert.deepEqual(pack.index,pub('faces/index.json'));
  for(const [id,v] of Object.entries(pack.rows)){
    assert(/^[\w.-]+$/.test(id)&&!faceIds.has(id));faceIds.add(id);
    assert.deepEqual(v,pub('faces/'+id+'.json'));
  }
  for(const [p,v] of Object.entries(pack.sidecars)){
    assert(p.startsWith('audio/')&&!p.includes('..')&&!sidecars.has(p));sidecars.add(p);
    const raw=pub(p);for(const k in v)assert.deepEqual(v[k],raw[k]);
  }
}
assert.deepEqual(json('faces/index.json'),pub('faces/index.json'));
assert.equal(faceIds.size,657);assert.equal(sidecars.size,76);
const assetRows=txt('ASSETS.md').split('\n');
for(const name of ['sal','vince','donnie']){
  for(const part of ['head','body']){
    const file=name+'-'+part+'.rough.glb', p='assets/men/'+file, b=read(p);
    assert(b.equals(fs.readFileSync('public/'+p)));assert.equal(b.toString('ascii',0,4),'glTF');
    if(part==='head')assert(assetRows.some(r=>r.includes(file)&&r.includes(sha(b))&&r.includes(name+'-body.rough.glb')));
    console.log(file,b.length,sha(b));
  }
}
const music=JSON.parse(txt('config/showcase.json')).music;
const expected=[...music.radio,music.tape].map(x=>music.creditPattern.replace('<Title>',x.title));
const lines=txt('CREDITS.md').split('## Music')[1].split('## Everything else')[0].split('\n').filter(x=>x.startsWith('- ')).map(x=>x.slice(2));
assert.equal(lines.length,5);assert.deepEqual(lines,expected);
const js=files.filter(x=>x.endsWith('.js')).map(x=>read(x).toString()).join('\n');
assert([...music.radio,music.tape].every(x=>js.includes(x.title)));
assert(js.includes('creativecommons.org/licenses/by/4.0/')&&js.includes('Kevin MacLeod'));
console.log({faces:faceIds.size,sidecars:sidecars.size,credits:lines.length,code:build.firstCodeBytes,largest:build.largest.bytes});
if(process.argv[2]==='seal')fs.writeFileSync(__dirname+'/R.tsv',rows,{flag:'wx'});else assert.equal(rows,fs.readFileSync(__dirname+'/R.tsv','utf8'));

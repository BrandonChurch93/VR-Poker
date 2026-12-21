import {readFileSync as read,writeFileSync as save,lstatSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {siteHash,filesOf} from "./AW/tools/lib/frozen.mjs";
import {distOfTree} from "./AW/tools/lib/diststamp.mjs";
import {embeddedMembers} from "./AW/tools/lib/embedded-packs.mjs";
const root=process.cwd(),base="out/work/play/",d=base+"site/",json=f=>JSON.parse(read(f)),sha=b=>createHash("sha256").update(b).digest("hex");
const git=(...args)=>execFileSync("git",args).toString().trim();
const commit=git("rev-parse","HEAD"),short=git("rev-parse","--short","HEAD");
assert.equal(commit,"525ae34f190d14f99b693bdf905e750771befa46");assert.equal(git("status","--porcelain"),"");
const stamp=distOfTree({root,distDir:d,stampPath:base+"dist.stamp.json",embedded:true});
assert(stamp.ok && stamp.stamp.lobbyStill && !stamp.tree.changes);
const build=json(base+"build.json"),files=filesOf(d), inventory=[], h=createHash("sha256");
assert(build.play && build.embedded && !build.fails.length && build.commit===short);
assert.deepEqual(build.list.map(x=>x.file).sort(),files);
let total=0,largest=0,match=0;
for(const f of files){
  const p=d+f,s=lstatSync(p),b=read(p);
  assert(s.isFile()&&s.nlink===1&&s.size>0&&s.size===build.list.find(x=>x.file===f).bytes);
  assert(!/(^|\/)\.|\.\.|\s|\\|\.(map|ts|pem|key|log|env|zip|md)$/i.test(f));
  assert(!/(__PORT_\d+__|BEGIN [A-Z ]*PRIVATE KEY|[?&](?:signature|token|x-amz-signature)=|\/home\/user\/workspace|\/node_modules\/\.vite|localhost:\d+|127\.0\.0\.1:\d+|@vite\/client|\.pplx\.app[/?]|sourceMappingURL=)/i.test(b.toString("latin1")),"unexpected development or private pattern: "+f);
  if(existsSync("public/"+f)&&!["audio/manifest.json","baked/manifest.json"].includes(f)){assert(read("public/"+f).equals(b),f);match++}
  total+=b.length; largest=Math.max(largest,b.length); h.update(f+"\n").update(b);
  inventory.push([f,b.length,sha(b)].join("\t"));
}
const hash=siteHash(d);
assert.deepEqual(hash,{files:files.length,bytes:total,sha256:h.digest("hex")});
assert(total===build.totalBytes&&largest===build.largest.bytes&&total<=400000000&&largest<=10000000);
const html=read(d+"index.html","utf8"), urls=Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g),m=>m[1]).filter(x=>!x.startsWith("data:")).map(x=>x.replace(/^\.\//,""));
assert(urls.every(x=>files.includes(x)));
const first=urls.reduce((s,x)=>s+read(d+x).length,Buffer.byteLength(html));
assert(first===build.firstCodeBytes&&first<=25000000);
const entry=urls.find(x=>/^assets\/index-.*\.js$/.test(x));
assert(entry);
const lobby=json(d+"lobby-still.json"),pack=json(d+"packs/manifest.json");
assert(lobby.commit===short && pack.commit===short && read(d+"sw.js","utf8").includes("vr-poker-"+short));
assert.equal(sha(read(d+"lobby-still.png")),lobby.sha256);
console.log({hash,first,entry,match,largest});
const members=embeddedMembers(d), map=new Map(members.map(m=>[m.file,m]));
assert.equal(map.size,3820);
const audio=members.filter(m=>m.offset!==undefined),faces=members.filter(m=>m.offset===undefined);
assert.equal(audio.length,3162); assert.equal(faces.length,658);
for(const f of pack.audioPacks){
  const buf=read(d+f);
  for(const m of audio.filter(m=>m.pack===f))assert(buf.subarray(m.offset,m.offset+m.bytes).equals(read("public/"+m.file)),m.file);
}
for(const f of [pack.faces,pack.facesLater]){
  const p=json(d+f);
  for(const m of faces.filter(m=>m.pack===f))assert.deepEqual(m.direct?p.index:p.rows[m.file.slice(6,-5)],json("public/"+m.file));
}
const {record,listenFirst,...published}=json("public/audio/manifest.json");
assert.deepEqual(published,json(d+"audio/manifest.json"));
const baked=json("public/baked/manifest.json"),omit=new Set();
for(const family of ["layers","backings","dartboard"]) for(const [k,r] of Object.entries(baked[family])){
  if(family==="layers"?r.px===512:family==="dartboard"?r.size===256:r.capPx<=80)assert(files.includes("baked/"+r.file));
  else {omit.add("baked/"+r.file); delete baked[family][k]}
}
assert.deepEqual(baked,json(d+"baked/manifest.json"));
const source=filesOf("public");
for(const f of source){
  if(f.includes(".film."))omit.add(f);
  assert(omit.has(f)?!files.includes(f):files.includes(f)||map.has(f),f);
}
assert.equal(omit.size,35);
const heads=json(d+"assets/ui/portraits.json").heads;
assert.deepEqual(Object.keys(heads).sort(),["donnie","sal","vince"]);
const portraits={};
for(const [name,row] of Object.entries(heads)){
  assert.equal(row.sha256,row.sources[0].sha256);
  for(const a of row.sources)assert.equal(sha(read(a.file)),a.sha256);
  const png=read(d+"assets/ui/"+row.file), glb=read(d+"assets/men/"+name+"-head.rough.glb");
  assert.equal(glb.subarray(0,4).toString(),"glTF");assert.equal(glb.readUInt32LE(8),glb.length);
  assert.equal(png.readUInt32BE(0),0x89504e47);
  portraits[name]={width:png.readUInt32BE(16),height:png.readUInt32BE(20),png:sha(png),roughHead:sha(glb),filmSource:row.sha256};
}
const tsv=inventory.join("\n")+"\n";
const result={commit,tree:git("rev-parse","HEAD^{tree}"),publicTree:git("rev-parse","HEAD:public"),hash,inventorySha256:sha(tsv),first,largest,entry,entryBytes:read(d+entry).length,entrySha256:sha(read(d+entry)),index:stamp.stamp.index,lobby,sourceFiles:source.length,match,omitted:omit.size,audio:audio.length,faces:faces.length,portraits,manifest:sha(read(d+"packs/manifest.json"))};
console.log(JSON.stringify(result));
save("../logs/site.tsv",tsv,{flag:"wx"});
save("../logs/player.json",JSON.stringify(result,null,2)+"\n",{flag:"wx"});
    82

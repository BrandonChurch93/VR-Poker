// Run once after verify.mjs, or supply an existing private transfer to check it.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, realpathSync, rmSync, statfsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const sha=b=>createHash("sha256").update(b).digest("hex");
const work=resolve("out/work"), local=join(work,"B16986-review");
const read=p=>{assert.equal(realpathSync(p),resolve(p));return readFileSync(p);};
const free=statfsSync(work);
assert.ok(free.bavail*free.bsize>5*2**30+256*2**20);
function inspect(folder) {
  const delta=read(join(folder,"delta.json"));
  assert.equal(sha(delta),"688b6193a214ded69322f98bc6c816ab5fd201c92d84f29f2d533f12610c47b3");
  const {report,add}=JSON.parse(delta);
  assert.deepEqual(add.map(r=>r.proposal.id),["F1.07","F1.09","F1.36","F1.37","F1.38","F1.41","F1.46"]);
  assert.deepEqual(report.enabled,[]);
  assert.equal(report.newSpend,0);
  assert.equal(Object.keys(report.output).length,42);
  for(const [path,pin] of Object.entries(report.output)){
    const bytes=read(join(folder,path));
    assert.equal(sha(bytes),pin,path);
    const changed=Buffer.from(bytes);
    changed[changed.length-1]^=1;
    assert.notEqual(sha(changed),pin);
  }
  return ["delta.json",...Object.keys(report.output).sort()];
}
const tar=(args,input)=>execFileSync("tar",args,{input,maxBuffer:8<<20});
const file=process.argv[2];
const bytes=file?read(file):tar(["-C",local,"--format=ustar","--owner=0","--group=0","--numeric-owner",
  "--mtime=@0","--mode=0600","-czf","-",...inspect(local)]);
if(file)assert.equal(sha(bytes),process.argv[3],"verify transfer digest before extraction");
const scratch=mkdtempSync(join(work,"B16986-check-"));
try{
  tar(["--no-same-owner","--no-same-permissions","-xzf","-","-C",scratch],bytes);
  const paths=inspect(scratch);
  assert.deepEqual(tar(["-tzf","-"],bytes).toString().trim().split("\n"),paths);
  if(!file){
    for(const path of paths)assert.ok(read(join(scratch,path)).equals(read(join(local,path))));
    writeFileSync(join(work,"B16986-review.tar.gz"),bytes,{flag:"wx",mode:0o600});
  }
  console.log({archive:sha(bytes),files:paths.length,bytes:bytes.length,changedRejected:42});
}finally{rmSync(scratch,{recursive:true,force:true});}

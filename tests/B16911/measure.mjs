// Run from the clean checkout; this helper and all receipts live outside it.
import {readFileSync as read,readdirSync,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
const scratch=dirname(fileURLToPath(import.meta.url));
const {siteHash}=await import(resolve("tools/lib/frozen.mjs"));
const {distOfTree}=await import(resolve("tools/lib/diststamp.mjs"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const git=(...a)=>execFileSync("git",a,{encoding:"utf8"}).trim();
const commit="36d0cbae36edd8fb28d4f4864fea8d74443884a8";
assert.equal(git("rev-parse","HEAD"),commit);
assert.equal(git("rev-parse","HEAD^{tree}"),"5f8d83b8bfca0389e0866a49f08fe4902bc34e2f");
assert.equal(git("status","--porcelain","--untracked-files=all"),"");
const path=f=>resolve(scratch,f);
const mode=process.argv[2];
assert(["prior","before","after","rollback","working"].includes(mode));
const base=resolve("out/work/play");
const root=mode==="prior"?path("B16896-pristine"):mode==="working"?resolve(base,"site"):path(mode==="rollback"?"rollback":"site");
let rows=[];
function walk(p){
  for(const d of readdirSync(resolve(root,p),{withFileTypes:true})){
    const f=p+d.name;
    if(d.isDirectory()) walk(f+"/");
    else{
      assert(d.isFile()&&!/[\t\n\r]/.test(f));
      const b=read(resolve(root,f));
      rows.push([f,b.length,sha(b)]);
    }
  }
}
walk("");
const asTSV=a=>a.map(row=>row.join("\t")+"\n").sort().join("");
const tsv=asTSV(rows), site=siteHash(root), inventory=sha(tsv);
console.log({mode,root,inventory,site});
write(path(mode+".tsv"),tsv);
write(path(mode+".json"),JSON.stringify({inventory,site},null,2)+"\n");
if(mode==="prior"){
  assert.equal(inventory,"5727bcd8a70d961261d6b84dc9625c2dabb5927d5bd3fc2d0e301395446b9cc4");
  assert.equal(site.sha256,"7e29366cb063bfb9348d457d8a5f6b69b9b95bf8617850bb63859bf544468b8e");
  assert.equal(tsv,read(path("B16896.tsv"),"utf8"));
}else{
  const stamp=distOfTree({root:process.cwd(),distDir:root,stampPath:resolve(base,"dist.stamp.json"),embedded:true});
  console.log(stamp);
  assert(stamp.ok&&stamp.stamp.lobbyStill&&stamp.tree.commit===commit&&!stamp.tree.changes);
  const build=JSON.parse(read(resolve(base,"build.json")));
  assert(build.play && build.embedded && !build.fails.length && build.totalBytes===site.bytes);
  assert.deepEqual(build.list.map(({file,bytes})=>[file,bytes]).sort(),rows.map(([f,n])=>[f,n]).sort());
  if(mode!=="before"){
    assert.equal(tsv,read(path("before.tsv"),"utf8"));
    assert.deepEqual({inventory,site},JSON.parse(read(path("before.json"))));
  }
}
const byName=a=>new Map(a.map(row=>[row[0],row]));
const stat=a=>({files:a.length,bytes:a.reduce((n,r)=>n+r[1],0)});
if(mode==="after"){
  for(const [tag,expected] of [["AI","739712a89e0b066ab1ca24d980e9336e605c219cb167ac3546250948719334df"],["B16896","5727bcd8a70d961261d6b84dc9625c2dabb5927d5bd3fc2d0e301395446b9cc4"]]){
    const old=read(path(tag+".tsv"),"utf8");
    assert.equal(sha(old),expected);
    const prior=old.trimEnd().split("\n").map(line=>{const [f,n,h]=line.split("\t");return [f,+n,h]});
    const p=byName(prior), n=byName(rows);
    assert.equal(p.size,prior.length);
    assert.equal(n.size,rows.length);
    const same=rows.filter(([f,l,h])=>p.get(f)?.[2]===h && p.get(f)[1]===l);
    const diff=rows.filter(([f,l,h])=>p.has(f)&&p.get(f)[2]!==h);
    const removed=prior.filter(([f])=>!n.has(f)), added=rows.filter(([f])=>!p.has(f));
    const union=rows.concat(removed);
    const allowed=["index.html","sw.js","audio/manifest.json","packs/manifest.json","lobby-still.json"];
    const report={tag,prior:stat(prior),same:stat(same),changed:stat(diff),changes:diff.map(([f,l,h])=>[f,...p.get(f).slice(1),l,h]),unexpected:diff.filter(([f])=>!allowed.includes(f)),priorOnly:stat(removed),currentOnly:stat(added),projection:stat(union),uniqueContent:stat([...new Map(union.map(r=>[r[2],r])).values()])};
    console.log(report);
    write(path(tag+"-delta.json"),JSON.stringify(report,null,2)+"\n");
    write(path(tag+"-only-prior.tsv"),asTSV(removed));
    write(path(tag+"-only-current.tsv"),asTSV(added));
  }
}

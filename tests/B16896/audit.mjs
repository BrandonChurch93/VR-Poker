// Run from the source root with this file copied to out/work/B16896/.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { siteHash } from "../../../tools/lib/frozen.mjs";
import { distOfTree } from "../../../tools/lib/diststamp.mjs";
const hash = b => createHash("sha256").update(b).digest("hex");
const dir = "out/work/play/site", here = "out/work/B16896/";
const stamp = distOfTree({root:process.cwd(),distDir:dir,stampPath:"out/work/play/dist.stamp.json",embedded:true});
console.log(stamp);
assert(stamp.ok && stamp.stamp.lobbyStill && !stamp.tree.changes && stamp.tree.commit==="0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523");
const now = [], old = execFileSync("git",["show","1f5d5cc8347f2a8c2c469f5cf1bd4daf80cf97dc:tests/B16201/site.tsv"],{encoding:"utf8"});
assert.equal(hash(old),"739712a89e0b066ab1ca24d980e9336e605c219cb167ac3546250948719334df");
function walk(p){
  for (const d of readdirSync(dir+"/"+p,{withFileTypes:true})){
    const path = p+d.name;
    if(d.isDirectory()) walk(path+"/");
    else {
      assert(d.isFile());
      const b=readFileSync(dir+"/"+path);
      now.push([path,b.length,hash(b)]);
    }
  }
}
walk("");
const prior=old.trimEnd().split("\n").map(x=>{const [p,n,h]=x.split("\t");return [p,+n,h]});
const sum=a=>({paths:a.length,bytes:a.reduce((s,x)=>s+x[1],0)});
const tsv=a=>a.map(row=>row.join("\t")+"\n").sort().join("");
const map=a=>new Map(a.map(row=>[row[0],row]));
const P=map(prior),N=map(now);
assert.equal(P.size,166);
assert.deepEqual(sum(prior),{paths:166,bytes:161271145});
assert.equal(N.size,now.length);
const build=JSON.parse(readFileSync("out/work/play/build.json"));
assert(build.play && build.embedded && !build.fails.length);
assert.deepEqual(build.list.map(({file,bytes})=>[file,bytes]).sort(),now.map(([p,n])=>[p,n]).sort());
const onlyPrior=prior.filter(([p])=>!N.has(p)),onlyNew=now.filter(([p])=>!P.has(p));
const reused=now.filter(([p,n,h])=>P.get(p)?.[2]===h && P.get(p)[1]===n);
const changed=now.filter(([p,n,h])=>P.has(p) && P.get(p)[2]!==h);
const combined=now.concat(onlyPrior);
const mutable=["index.html","sw.js","audio/manifest.json","packs/manifest.json","lobby-still.json"];
const report={site:siteHash(dir),inventorySha256:hash(tsv(now)),prior:sum(prior),onlyPrior:sum(onlyPrior),onlyNew:sum(onlyNew),reused:sum(reused),changed:sum(changed),changes:changed.map(([p,n,h])=>[p,...P.get(p).slice(1),n,h]),unexpectedChanges:changed.filter(([p])=>!mutable.includes(p)),newPlusPriorOnly:sum(combined),uniqueContent:sum([...new Map(combined.map(row=>[row[2],row])).values()]),largest:now.slice().sort((a,b)=>b[1]-a[1])[0]};
console.log(report);
writeFileSync(here+"site.tsv",tsv(now));
writeFileSync(here+"only-prior.tsv",tsv(onlyPrior));
writeFileSync(here+"only-current.tsv",tsv(onlyNew));
writeFileSync(here+"comparison.json",JSON.stringify(report,null,2)+"\n");

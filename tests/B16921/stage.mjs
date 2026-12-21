// Offline asset staging only. Run at the checkout root. No browser, network, or GPU call.
import {build} from "esbuild";
import {createHash} from "node:crypto";
import {readFileSync as read,writeFileSync as write,cpSync,mkdirSync,existsSync,lstatSync,readdirSync} from "node:fs";
import {resolve} from "node:path";
import assert from "node:assert/strict";
import {siteHash} from "../../tools/lib/frozen.mjs";
const [site,out]=process.argv.slice(2);
const sha=b=>createHash("sha256").update(b).digest("hex");
const expected="0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96";
for(const name of readdirSync(site,{recursive:true})){
  const s=lstatSync(resolve(site,name));
  assert(s.isDirectory()||s.isFile());
}
assert.equal(siteHash(site).sha256,expected);
const base=resolve("tests/B16921");
const src=read(base+"/check.mjs","utf8");
assert.equal(sha(src),"fe357e499d9e28fa69c5f58038eeb5931b5c0595ab58424df1c86d9d14dc08fc");
const manifest=JSON.parse(read("public/audio/manifest.json")),names={};
for(const [id,item] of Object.entries(manifest.items)){
  if(item.kind!=="line"&&!/^(tonic|cards|money)\./.test(id))continue;
  for(const p of item.pieces)for(const set of Object.values(manifest.sets)){
    const f="public/audio/"+set.dir+"/"+p.file+"."+set.ext;
    if(existsSync(f))names[sha(read(f))]=p.file+"."+set.ext;
  }
}
mkdirSync(out,{mode:0o700});
cpSync(site,out+"/site",{recursive:true});
assert.equal(siteHash(out+"/site").sha256,expected);
write(out+"/ids.json",JSON.stringify(names));
// Change only the test runner's browser backend and source-file metadata lookup.
const start=src.indexOf("const manifest="),end=src.indexOf("const server=");
assert(start>0&&end>start);
const runner=src.slice(0,start).replace("../../tools/lib/browser.mjs","./gpu-launch.mjs")+
  'const names=JSON.parse(read(new URL("./ids.json",import.meta.url)));\n'+src.slice(end);
await build({stdin:{contents:runner,resolveDir:base,sourcefile:"gpu-check.mjs"},bundle:true,
  external:["playwright-core","vite"],format:"esm",platform:"node",target:"node20",minify:true,
  outfile:out+"/run.mjs"});
write(out+"/package.json",JSON.stringify({private:true,type:"module",dependencies:{"playwright-core":"1.65.2"}}));
cpSync(base+"/launch.sh",out+"/launch.sh");
console.log("Staged without execution",siteHash(out+"/site"),"audio IDs",Object.keys(names).length);

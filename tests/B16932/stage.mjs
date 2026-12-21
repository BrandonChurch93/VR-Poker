// No remote calls. Bundle only the driver. Copy sealed player bytes unchanged.
import {build} from "esbuild";
import {createHash} from "node:crypto";
import {readFileSync as read,writeFileSync as write,cpSync,mkdirSync,existsSync,lstatSync,readdirSync} from "node:fs";
import {resolve} from "node:path";
import assert from "node:assert/strict";
import {siteHash} from "../../tools/lib/frozen.mjs";
import {SHOP_EVENTS} from "../../src/talk/data.ts";
const [site,out]=process.argv.slice(2);
const sha=b=>createHash("sha256").update(b).digest("hex");
const expected="0d3419ed9e1128468e5e430a2b52de3629edd22f10aeaf93518fd55ead170d96";
for(const name of readdirSync(site,{recursive:true})){
  const s=lstatSync(resolve(site,name));
  assert(s.isDirectory()||s.isFile());
}
assert.equal(siteHash(site).sha256,expected);
const base=resolve("tests/B16932");
const src=read("tests/B16921/check.mjs","utf8");
assert.equal(sha(src),"fe357e499d9e28fa69c5f58038eeb5931b5c0595ab58424df1c86d9d14dc08fc");
const manifest=JSON.parse(read("public/audio/manifest.json")),names={};
for(const [id,item] of Object.entries(manifest.items)){
  if(!/^(E1|G5|tonic|cards|money)\./.test(id))continue;
  for(const p of item.pieces)for(const set of Object.values(manifest.sets)){
    const f="public/audio/"+set.dir+"/"+p.file+"."+set.ext;
    if(existsSync(f))names[sha(read(f))]=p.file+"."+set.ext;
  }
}
assert(Object.values(names).includes("voice/G5.13.ogg"));
const cfg=JSON.parse(read("config/showcase.json"));
const geometry={seat:{tableHeightM:cfg.seat.tableHeightM},shop:{
  categories:cfg.shop.categories,items:cfg.shop.items.map(({id,category})=>({id,category}))}};
const resources=new Map([
  [resolve("src/core/config.ts"),"export const config="+JSON.stringify(geometry)],
  [resolve("src/talk/data.ts"),"export const SHOP_EVENTS="+JSON.stringify(SHOP_EVENTS.map(({event})=>({event})))]
]);
const start=src.indexOf("const manifest="),end=src.indexOf("const server=");
assert(start>0&&end>start);
const runner=(src.slice(0,start)+"const names="+JSON.stringify(names)+";\n"+src.slice(end))
  .replace('import {launch} from "../../tools/lib/browser.mjs"','import {launch,guard,finish} from "./browser.mjs"')
  .replace('await mark("sit");','await mark("sit");await guard(page,out);')
  .replace('frameLimit:true});','frameLimit:true}).catch(async e=>{await server.close();console.error(e);process.exit(1)});')
  .replace('const held=await mark("held");','await shot("before");const held=await mark("held");')
  .replace('await move(.74,-.37,18);await wait(62);','await shot("growth");await move(.74,-.37,18);await wait(62);')
  .replace('await shot("withdraw");','')
  .replace('await shot("carry");','await mark("carry-post");')
  .replace('await shot("down");','await shot("settled");')
  .replace('trace,console:consoleLines','trace,console:consoleLines.filter(x=>/^(warning|error|pageerror):/.test(x))')
  .replace('  } finally {','    await finish(page,out,audio,events,trace);\n  } finally {')
  .replace('if(down.left||down.right||down.b.where!=="table")console.error("Unexpected release",down);',
    'assert(!down.left&&!down.right&&down.b.where==="table","release");')
  .replace('await shot("dealt");','await shot("dealt");await wait(350);');
assert(runner.includes("await guard(")&&runner.includes("await finish("));
for(const n of ["before","growth","settled","dealt"])assert(runner.includes('await shot("'+n+'")'));
const buildResult=await build({stdin:{contents:runner,resolveDir:base,sourcefile:"probe.mjs"},bundle:true,
  external:["playwright-core","vite"],format:"esm",platform:"node",target:"node20",minify:true,write:false,
  plugins:[{name:"geometry-only",setup(b){
    b.onLoad({filter:/src\/(core\/config|talk\/data)\.ts$/},({path})=>({contents:resources.get(path)}));
  }}]});
const bundle=buildResult.outputFiles[0].text;
assert(bundle.includes("NVIDIA")&&bundle.includes("gl-egl")&&bundle.includes("voice/G5.13.ogg"));
assert(!/authorizedCredits|references\/approved|\/home\/user|script\/lines|process\.env\./.test(bundle));
mkdirSync(out,{mode:0o700});
cpSync(site,out+"/site",{recursive:true});
assert.equal(siteHash(out+"/site").sha256,expected);
write(out+"/run.mjs",bundle);
const inventory=[];
for(const key of readdirSync(out,{recursive:true}).sort()){
  const file=resolve(out,key);
  if(lstatSync(file).isDirectory())continue;
  const b=read(file);
  inventory.push([key,b.length,sha(b)]);
}
assert.equal(inventory.length,132);
const list=inventory.map(r=>r.join("\t")+"\n").join("");
write(out+".tsv",list);
console.log({site:siteHash(out+"/site"),driver:sha(bundle),driverBytes:Buffer.byteLength(bundle),
  audioIds:Object.keys(names).length,files:inventory.length,totalBytes:inventory.reduce((s,x)=>s+x[1],0),inventory:sha(list)});

// Partial-clone safe extraction for the old player only. Do not copy audio files, images or unrelated trees.
import {execFileSync} from "node:child_process";
import {mkdirSync,writeFileSync} from "node:fs";
import {dirname} from "node:path";
const git=(args,input)=>execFileSync("git",["-c","gc.auto=0","-c","maintenance.auto=false",...args],
  {input,maxBuffer:128*1024*1024,env:{...process.env,GIT_NO_LAZY_FETCH:"1"}});
const revision="d2b7a20da9b4e20d0e23cdb27e35713d281a2c9f";
const rows=git(["ls-tree","-r",revision,"src","tests/shop.nomoney-nights.ts","tests/shop.stand-helper.ts",
  "config","script/lines.json","script/moments.json","script/shop_events.json","audio/FORMAT.json",
  ...["donnie","vince","sal"].map(m=>"pipeline/blender/"+m+"/body.json"),
  "pipeline/blender/sal/sal.json","pipeline/heads/vince/presets.json","sound/sounds.json","public/audio/manifest.json"])
  .toString().trim().split("\n").filter(r=>/\.(ts|json)$/.test(r)).map(r=>r.split(/[\t ]/));
const batch=git(["cat-file","--batch"],rows.map(r=>r[2]+"\n").join(""));
let pos=0;
for(const [mode,type,sha,path] of rows){
  const end=batch.indexOf(10,pos);
  const [id,kind,n]=batch.toString("utf8",pos,end).split(" ");
  if(id!==sha||kind!=="blob"||type!==kind||!mode.startsWith("100")||path.includes(".."))throw Error(path);
  const dest="out/B16931/pin/"+path;
  mkdirSync(dirname(dest),{recursive:true});
  writeFileSync(dest,batch.subarray(end+1,end+1+Number(n)),{flag:"wx"});
  pos=end+2+Number(n);
}
console.log(revision,rows.length,"local source and metadata files");

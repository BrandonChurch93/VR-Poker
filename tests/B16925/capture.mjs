// Run with the repo as cwd. Keep the recipe outside the clean tree while
// checking out comparison revisions. See README.md for the exact commands.
import {execFileSync} from "node:child_process";
import {mkdirSync,readFileSync,writeFileSync,statfsSync} from "node:fs";
import {createHash} from "node:crypto";
import {join,resolve} from "node:path";
const {openPage,pngOf}=await import(resolve("tools/lib/page.mjs"));
const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
const [input,out]=process.argv.slice(2);
const stat=statfsSync(".");
if(stat.bavail*stat.bsize<5e9 || git("status","--porcelain") || resolve(out).startsWith(process.cwd()))throw Error("space, status, or destination");
const commit=git("rev-parse","HEAD"),tree=git("rev-parse","HEAD^{tree}");
const before=commit.startsWith("e598294");
if(!before && !commit.startsWith("e22317e"))throw Error("unexpected revision");
mkdirSync(out,{recursive:true});
const {page,close,consoleLines,site,missing}=await openPage({width:80,height:60,tier:"film",seed:8,query:{preset:"night.first"},timeoutMs:80000});
const data={commit,tree,site:site.sha256,frames:[]};
try {
  const info=await page.evaluate(()=>{const a=window.vrPoker;a.setCaptions(false);const i=a.info();return {men:i.men,renderer:i.renderer,samples:i.samples};});
  console.log(info);data.info=info;
  for(const [label,ticks] of Object.entries({raise:[52963,52965,52967],laugh:[1220,1256,1292],ball:[1609,1611,1787,1789]})){
    const {take,origin}=JSON.parse(readFileSync(join(input,label+".json"),"utf8"));
    // Film draws every other tick. Start each take on the requested parity
    // by trimming the leading state, retaining all intervening saved poses.
    const skip=(ticks[0]-take.startTick)%2;
    if(skip){
      take.startTick++;take.ticks--;
      for(const rows of [...Object.values(take.slices),take.soundCount]){
        rows.shift();for(const row of rows)row[0]--;
      }
    }
    const payload=JSON.stringify(take), hash=createHash("sha256").update(payload).digest("hex");
    await page.evaluate(async text=>{const a=window.vrPoker;a.setCamera(null);a.setFormat(80,60);await a.loadTake(text);},payload);
    // The player's left wrist at (-.296,1.243,.519) occluded the
    // scouting ball view. Shoot from inside the wrist, toward the lip.
    let camera=!before && label==="ball"?{from:[-.57,1.295,.457],aim:[-.722,1.22,.061],fov:39}:null;
    if(camera)await page.evaluate(c=>{const a=window.vrPoker;a.setCamera(c.from,c.aim,c.fov);a.setFormat(480,360);},camera);
    for(const tick of ticks){
      const index=(tick-take.startTick)/2;
      const shot=await page.evaluate(({index,camera,label,isScout})=>{
        const a=window.vrPoker;
        // One small evaluation to find the eye line; freeze that transform
        // for every frame of the event. No writes to the scene graph.
        if(!camera)a.still("vince.close",index);
        let root=window.vrPokerWorld.lights.group;
        while(root.parent)root=root.parent;
        root.updateMatrixWorld(true);
        const mount=root.getObjectByName("vince_head_mount");
        if(!mount)throw Error("Vince head not built");
        const elem=name=>mount.getObjectByName(name).matrixWorld.elements;
        if(!camera){
          const l=elem("eyeball_L"),r=elem("eyeball_R"),m=mount.matrixWorld.elements;
          const aim=[0,1,2].map(i=>(l[i+12]+r[i+12])/2-(i===1?.065:0));
          const len=Math.hypot(m[8],m[9],m[10]);
          const from=aim.map((v,i)=>v+.72*m[8+i]/len-(!isScout && label==="laugh"?.28*m[i]/len:0));
          camera={from,aim,fov:label==="ball"?28:label==="laugh"?22:17};
          a.setCamera(from,aim,camera.fov);
          a.setFormat(480,360);
        }
        const png=a.still("eyes",index),w=a.state(),s=w.men.Vince;
        root.updateMatrixWorld(true);
        const head=mount.getObjectByName("head"),p=root.getObjectByName("toothpick");
        const weight=name=>head.morphTargetInfluences?.[head.morphTargetDictionary?.[name]];
        const visible=o=>!!o&&o.visible&&(!o.parent||visible(o.parent));
        const pick=p?{visible:visible(p),parent:p.parent?.name,xyz:p.position.toArray(),world:p.matrixWorld.elements.slice(12,15)}:null;
        return {png,camera,actual:w.tick,action:s.action,line:s.lineId,loss:s.replacingPick,ball:w.things.list.find(x=>x.kind==="ball")?.p,
          jaw:weight("jawOpen"),smile:weight("mouthSmileLeft"),stretch:weight("mouthStretchLeft"),pick,calls:a.stats().calls};
      },{index,camera,label,isScout:before});
      if(shot.actual!==tick)throw Error("wrong take tick "+shot.actual+" vs "+tick);
      camera=shot.camera;
      const {png,...record}=shot;
      const file=label+"-"+tick+".png";
      writeFileSync(join(out,file),pngOf(png));
      data.frames.push({file,seed:take.seed,tick,index,origin:label==="ball"?1609:origin,takeSha256:hash,...record});
      console.log(file,record.smile,record.stretch,record.pick?.visible,record.loss);
    }
  }
} finally {
  data.missing=missing;data.errors=consoleLines.filter(l=>/^(error|pageerror)/.test(l)).slice(-10);
  writeFileSync(join(out,"record.json"),JSON.stringify(data,null,2)+"\n");
  await close();
}

// Run from the clean game checkout with node --import tsx /path/to/capture.mjs /external/output
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const load = file => import(pathToFileURL(resolve(file)));
const { openPage, writeRecord, pngOf, freeDiskGb, now, seconds } = await load("tools/lib/page.mjs");
const { git, dirty } = await load("tools/lib/paths.mjs");
const { seatThree } = await load("src/scenes/men/nightwrists.tool.ts");
const { registerSalHandSteps } = await load("src/scenes/sal/built/handsteps.ts");
const { readTheList } = await load("src/sound/testing/listread.ts");
const { stepsOnMove, drawnOnMove } = await load("src/scenes/table/onmove.ts");
const { config } = await load("src/core/config.ts");
const fullCommit = git("rev-parse","HEAD"), tree = git("rev-parse","HEAD^{tree}");
const out = resolve(process.argv[2]);
assert(!out.startsWith(process.cwd()+"/"));
assert.equal(fullCommit,"e3d4a7570ba19a99133d120d137a8199e99e67ba");
assert.equal(tree,"25377e799c875c945910363373b8f444bb4f95b2");
assert(!dirty() && freeDiskGb() >= 5);
mkdirSync(out,{recursive:true});
const log = (...args) => console.log(new Date().toISOString(),...args);
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const seed = 1987, preset = "night.first", tier = "film", width = 960, height = 540;
const ids = ["stack.Sal.12","stack.Vince.13","stack.Vince.12","stack.Donnie.11","stack.You.8","stack.You.11"];
const start = now();
const list = await readTheList();
log("Opening",fullCommit,tree,list.said,freeDiskGb());
const seats = await seatThree(tier);
const off = registerSalHandSteps(seats.men.Sal,config);
const { page, site, close, missing, consoleLines } = await openPage({width,height,seed,tier,query:{preset}});
try {
  const loadSeconds = seconds(start);
  const ready = await page.evaluate(()=>{
    const api = window.vrPoker;
    return {tick:api.state().tick, autoplay:api.setAutoplay(true), built:api.drawn(), tier:api.info().tier, seed:api.info().seed};
  });
  log("Ready",ready,site.sha256,loadSeconds,missing.slice(0,8));
  assert(ready.tick===0 && ready.autoplay && ready.tier===tier && ready.seed===seed);
  assert(ready.built.built.length===3 && ready.built.fellBack.length===0);
  // Step the actual page engine. Never edit world data or override the deal.
  let match;
  for(let chunk=0;chunk<130 && !match;chunk++){
    const result = await page.evaluate(ids=>{
      const api = window.vrPoker;
      for(let j=0;j<1000;j++){
        const w=api.step(1);
        if(w.game.over)return {tick:w.tick,over:true};
        const a=w.things.list.find(o=>o.id===ids[0]);
        if(a?.data.mvSeat!=="Vince" || a.data.mvKind!=="raise" || a.data.mvOf!==ids.length || !a.data.mvSince)continue;
        const pieces=w.things.list.filter(o=>o.kind==="stack" && o.data.mvSeat==="Vince" && o.data.mvSince===a.data.mvSince)
          .sort((a,b)=>a.data.mvNth-b.data.mvNth);
        if(pieces.length===ids.length && pieces.every((o,i)=>o.id===ids[i]))return {tick:w.tick,match:true};
      }
      return {tick:api.state().tick};
    },ids);
    if(result.tick%10000===0 || result.over || result.match)log("Stepped",result,seconds(start));
    if(result.over)break;
    if(result.match)match=result;
  }
  assert(match,"No matching six-stack payment on this night");
  const capture = () => page.evaluate(()=>window.vrPoker.state());
  const w = await capture();
  const stamps = ids.map(id=>{
    const o=w.things.list.find(o=>o.id===id);
    const on=stepsOnMove(w.things.list,o);
    assert(on && !on.alone);
    return {id,first:o.data.mvFirst,since:o.data.mvSince,nth:o.data.mvNth,touch:on.steps.touch,release:on.steps.letGo,to:on.move.to};
  });
  const release=stamps[0].release;
  assert(stamps.every(o=>o.release===release));
  log("Stamps",JSON.stringify(stamps));
  const shots = [
    {name:"near-in",offset:2,place:[-.06,.857,.409],aim:[-.349,.815,.036],fov:16},
    {name:"whole",offset:4,place:[.096,1.230,.446],aim:[-.353,.910,.015],fov:47},
    {name:"near-out",offset:6,place:[.024,.861,.405],aim:[-.193,.816,.011],fov:18},
  ];
  for (const shot of shots) {
    const tick=release+shot.offset;
    assert(!dirty() && freeDiskGb()>=5);
    const camera=await page.evaluate(({tick,shot})=>{
      const api=window.vrPoker, n=tick-api.state().tick;
      if(n<0)throw Error("Would require rewind");
      api.step(n);
      return api.setCamera(shot.place,shot.aim,shot.fov);
    },{tick,shot});
    const world=await capture();
    assert.equal(world.tick,tick);
    const poses=ids.map(id=>{
      const o=world.things.list.find(o=>o.id===id);
      const d=drawnOnMove(world,o,tick);
      assert(d?.part==="goes" && !d.hidden && o.data.mvSince===stamps[0].since);
      return {id,p:d.p,q:d.q,part:d.part};
    });
    log("Drawing",shot.name,tick,JSON.stringify(poses),freeDiskGb());
    const begun=now();
    const frame=await page.evaluate(()=>{
      const api=window.vrPoker;
      const png=api.still("eyes");
      const info=api.info();
      return {png, tick:api.state().tick,stats:api.stats(),tier:info.tier,sceneTier:info.sceneTier,
        samples:info.samples,renderer:info.renderer,men:info.men,standIns:info.standIns,
        standInStatus:info.standInStatus,game:info.game,format:info.format,captions:info.captions};
    });
    const drawSeconds=seconds(begun);
    const {png,...facts}=frame;
    assert.equal(frame.tick,tick);
    assert.equal(frame.tier,tier);
    assert.equal(frame.samples,config.tiers.film.samples);
    assert(!dirty());
    const bytes=pngOf(png);
    const file=resolve(out,"payment-"+tick+"-"+shot.name+".png");
    const errors=consoleLines.filter(l=>/^(error|pageerror)|shader error|failed to compile/i.test(l));
    log("Drawn",shot.name,drawSeconds,bytes.length,sha(bytes),errors.slice(0,3));
    writeFileSync(file,bytes);
    writeRecord(file,{what:"still",fullCommit,tree,utc:new Date().toISOString(),siteSha256:site.sha256,
      pngSha256:sha(bytes),worldSha256:sha(JSON.stringify(world)),mode:"capture",preset,seed,
      input:"setAutoplay(true) at tick 0; page step through stamp and release, no take loaded",
      tickHz:config.clock.tickHz,captureFps:config.clock.captureFps,frame:tick*config.clock.captureFps/config.clock.tickHz,
      view:"free camera via setCamera, still(eyes)",camera,diagnostic:"none",loadSeconds,drawSeconds,
      stamps,release,offset:shot.offset,poses,missing,errors,...facts});
  }
  log("Done",seconds(start),missing,consoleLines.filter(l=>/^(error|pageerror|warning)/.test(l)).slice(-8));
} finally {
  off(); seats.leave(); await close();
}

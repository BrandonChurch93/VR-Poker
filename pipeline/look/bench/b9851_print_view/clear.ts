import {readTheList} from "../../../src/sound/testing/listread";
import {startNight} from "../../../src/capture/worldtake";
import {config} from "../../../src/core/config";
import {pngOf} from "../../../tools/lib/page.mjs";
import {launch} from "../../../tools/lib/browser.mjs";
import {frozenSite,serveDirs} from "../../../tools/lib/frozen.mjs";
import {needDisk,recordOf} from "../../../tools/lib/cli.mjs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";
const full="759601b5bdb00fed5b3b4e42e8880d739bbc91db";
const clean=()=>{
  assert.equal(execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),full);
  assert.equal(execFileSync("git",["status","--porcelain"],{encoding:"utf8"}).trim(),"");
  assert.ok(process.env.VRPOKER_REFERENCE_COPY?.startsWith(process.cwd()+"/out/"));
};
clean();const free=needDisk();
const digest=(b:any)=>createHash("sha256").update(b).digest("hex");
const hear=(await readTheList()).said;
const preset="night.later",seed=config.seed,tier=process.argv[2]??"film",view="eyes";
const HZ=config.clock.tickHz,PER=HZ/config.clock.captureFps,DEVELOP=Math.round(config.shop.printDevelopSeconds*HZ);
const order={tick:30,presses:["shop.buy:camera"]};
const night=startNight({preset,seed,script:[order]});
const w=night.engine.world;
const served=()=>w.things.list.find(t=>t.kind==="camera"&&t.owner==="You"&&t.asleep&&t.where!=="away"&&t.where!=="air");
while(!served()&&w.tick-night.startTick<2400)night.engine.step(1);
assert.ok(served());
const rest=w.tick-night.startTick,T0=Math.ceil((rest+60)/HZ)*HZ;
const snap="shop.use:"+JSON.stringify({item:"camera",kind:"snap",centerMan:null});
const final=T0+DEVELOP+HZ,frames=[...Array.from({length:tier==="rough"?6:1},(_,i)=>T0/PER+i+1),final/PER];
const retreat=Array.from({length:90},(_,i)=>{
  const t=(i+1)/90,u=t*t*(3-2*t);
  return {tick:T0+30+i,right:{wrist:{p:[0.18+0.203*u, config.seat.tableHeightM+0.03+0.05*Math.sin(Math.PI*u), 0.42+0.119*u],q:[0,0,0,1]}}};
});
const recipe={preset,seed,script:[order,{tick:T0,presses:[snap]},...retreat],ticks:final+PER};
const width=tier==="film"?2720:320,height=tier==="film"?1530:180;
const file=fileURLToPath(new URL("./open-hand.png",import.meta.url));
console.log(hear,JSON.stringify({rest,T0,DEVELOP,recipe,frames}));
const site=await frozenSite(), server=await serveDirs([site.dir,site.publicDir]),missing=server.missing;
const {page,close,consoleLines}=await launch({width:Math.min(width,1920),height:Math.min(height,1080)});
try{
    const auditShaders = () => {
      const errors: string[] = [];
      let compiled = 0;
      let linked = 0;
      let printSlots = 0;
      const contexts = new Set<WebGL2RenderingContext>();
      const glErrors: string[] = [];
      const w = window as unknown as {
        __shaderAudit?: {
          errors: string[];
          compiled: () => number;
          linked: () => number;
          printSlots: () => number;
          check: (at: string) => string[];
        };
      };
      w.__shaderAudit = {
        errors, compiled: () => compiled, linked: () => linked, printSlots: () => printSlots,
        check: (at) => {
          for (const gl of contexts) {
            if (gl.isContextLost()) glErrors.push(at + ": WebGL context lost");
            const code = gl.getError();
            if (code !== gl.NO_ERROR) glErrors.push(at + ": WebGL error 0x" + code.toString(16));
          }
          return glErrors;
        },
      };
      const proto = WebGL2RenderingContext.prototype;
      const origCompile = proto.compileShader;
      proto.compileShader = function (shader: WebGLShader) {
        origCompile.call(this, shader);
        compiled += 1;
        if (!this.getShaderParameter(shader, this.COMPILE_STATUS)) {
          const log = this.getShaderInfoLog(shader) || "unknown compile error";
          errors.push(`compileShader failed: ${log}`);
        }
      };
      const origLink = proto.linkProgram;
      proto.linkProgram = function (program: WebGLProgram) {
        origLink.call(this, program);
        contexts.add(this);
        linked += 1;
        if (!this.getProgramParameter(program, this.LINK_STATUS)) {
          const log = this.getProgramInfoLog(program) || "unknown link error";
          errors.push(`linkProgram failed: ${log}`);
        } else if (this.getUniformLocation(program, "uPrintMaps[0]") !== null) {
          // Only an active sampler array in a linked program counts, not the shader's source text.
          const count = this.getProgramParameter(program, this.ACTIVE_UNIFORMS) as number;
          for (let i = 0; i < count; i++) {
            const u = this.getActiveUniform(program, i);
            if (u?.name === "uPrintMaps[0]" && u.type === this.SAMPLER_2D) printSlots = u.size;
          }
        }
      };
    };
  // tsx adds __name to nested functions; provide its identity wrapper locally.
  await page.addInitScript({content:"{ const __name=(fn)=>fn; ("+auditShaders.toString()+")(); }"});

  const query=new URLSearchParams({mode:"capture",tier,w:String(width),h:String(height),seed:String(seed),preset});
  await page.goto(server.address+"?"+query,{waitUntil:"load"});
  await page.waitForFunction(()=>window.vrPoker?.ready,null,{timeout:600000});
  await page.evaluate(()=>window.vrPoker.ready);
  assert.ok(await page.evaluate(()=>typeof window.__shaderAudit?.compiled==="function"),consoleLines.join("\n"));
  const meta=await page.evaluate(async recipe=>{
    const v=window.vrPoker, made=await v.makeTake(recipe);await v.loadTake(made.text);
    const i=v.info();return {hashes:i.hashes,tier:i.tier,sceneTier:i.sceneTier,format:i.format,text:made.text};
  },recipe);
  const {text,...info}=meta;console.log("page",info);const takeSha256=digest(text);
  const evidence=[];let bytes;
  for(const frame of frames){
    const result=await page.evaluate(async ({frame,view})=>{
      const v=window.vrPoker,png=await v.still(view,frame),s=v.state();
      const pictures=window.vrPokerShop.printPictures();
      const things=s.things.list.filter(t=>["camera","print"].includes(t.kind)&&t.where!=="away").map(({id,p,q,where,heldBy})=>({id,p,q,where,heldBy}));
      const rows=s.shop.prints.map(({id,tick,developedAt})=>({id,tick,developedAt}));
      const gl=document.querySelector("#view").getContext("webgl2");
      const a=window.__shaderAudit;
      return {audit:{compiled:a.compiled(),linked:a.linked(),slots:a.printSlots(),errors:a.errors,gl:a.check(String(frame))},png,frame,right:s.hands.right.wrist,tick:s.tick,rows,things,pictures,contextLost:gl.isContextLost(),glError:gl.getError()};
    },{frame,view});
    const {png,...state}=result;bytes=pngOf(png);evidence.push(state);console.log(JSON.stringify(state));
    assert.equal(bytes.readUInt32BE(16),width);assert.equal(bytes.readUInt32BE(20),height);
    assert.equal(state.rows.length,1);assert.deepEqual(state.pictures.late,[]);assert.equal(state.glError,0);assert.equal(state.contextLost,false);
  }
  const last=evidence.at(-1),print=last.pictures.prints[0];
  assert.ok(print.picture&&print.drawn===1&&print.share===1);assert.equal(last.tick-last.rows[0].developedAt,HZ);
  console.log(JSON.stringify({consoleLines,missing}));
  const errors=consoleLines.filter(l=>/^error:|^pageerror:|ERROR:\s*0:|THREE\.WebGLProgram|Shader Error|Failed to link|WebGL: INVALID_|GL_INVALID_|GL_OUT_OF_MEMORY/i.test(l));assert.deepEqual(errors,[]);
  assert.deepEqual(last.audit.errors,[]);assert.deepEqual(last.audit.gl,[]);
  assert.equal(last.audit.slots,config.shop.printsKept);assert.ok(last.audit.compiled&&last.audit.linked);
  clean();needDisk();
  const command='export VRPOKER_REFERENCE_COPY="$PWD/out/work/b8778/ref" VRPOKER_AGENT=night_exit_builder TMPDIR=/dev/shm; node out/work/b8778/guard.mjs node_modules/.bin/tsx out/work/b9851/clear.ts '+tier;
  const record=await recordOf(import.meta.url,{commitFull:full,command,freeBeforeGiB:free,view,width,height,tier,recipe,frames,rest,T0,DEVELOP,PER,hear,info,takeSha256,siteSha256:site.sha256,evidence,errors,consoleLines,missing,file:"open-hand.png",sha256:digest(bytes)},{browser:true});
  assert.ok(full.startsWith(record.commit));if(tier==="film")writeFileSync(file,bytes);writeFileSync(tier==="film"?file+".record.json":file+".rough.json",JSON.stringify(record,null,2)+"\n");clean();console.log("saved",record.commit,record.sha256);
}finally{await close();await server.close()}

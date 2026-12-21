import {chromium} from "playwright-core";
import {writeFileSync} from "node:fs";
import assert from "node:assert/strict";

export async function launch({width,height}){
  const browser=await chromium.launch({
    executablePath:chromium.executablePath(),headless:true,
    args:["--enable-gpu","--use-gl=angle","--use-angle=gl-egl","--ignore-gpu-blocklist","--enable-webgl",
      "--disable-background-timer-throttling","--disable-renderer-backgrounding","--force-color-profile=srgb",
      "--force-device-scale-factor=1","--hide-scrollbars","--mute-audio","--autoplay-policy=no-user-gesture-required"]
  });
  const version=browser.version();
  if(version!=="159.0.8154.6"){await browser.close();throw Error("wrong Chromium "+version);}
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),consoleLines=[];
  page.on("console",m=>consoleLines.push(m.type()+": "+m.text()));
  page.on("pageerror",e=>consoleLines.push("pageerror: "+e.message));
  await page.addInitScript(()=>{
    const r=window.__grips={samples:0,maxGap:0,transitions:[],lost:0};
    let prev=null,last=null;
    const frame=()=>{
      requestAnimationFrame(frame);
      const v=window.vrPoker;
      if(!v?.seated?.())return;
      const w=v.state();
      if(last===w.tick)return;
      const key=[w.hands.left.holds,w.hands.right.holds].join("/");
      if(last!==null)r.maxGap=Math.max(r.maxGap,w.tick-last);
      if(key!==prev)r.transitions.push({tick:w.tick,key});
      r.samples++;last=w.tick;prev=key;
    };
    addEventListener("webglcontextlost",()=>r.lost++,true);
    requestAnimationFrame(frame);
  });
  return {page,consoleLines,close:()=>browser.close()};
}

export async function guard(page,out){
  await page.waitForFunction(()=>document.body.dataset.page==="seated"&&window.vrPoker.seated()&&window.vrPoker.state().tick>0,null,{timeout:30000});
  const frame=await page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(resolve));
    const canvas=document.querySelector("#view"), gl=canvas.getContext("webgl2");
    if(!gl||gl.isContextLost())throw Error("no live WebGL2");
    const ext=gl.getExtension("WEBGL_debug_renderer_info");
    const renderer=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const began=performance.now(),px=new Uint8Array(4*w*h);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);
    const readMs=performance.now()-began;
    let bright=0,lo=255,hi=0;
    for(let i=0;i<px.length;i+=4){
      const y=(px[i]+2*px[i+1]+px[i+2])/4;
      if(y>20)bright++;lo=Math.min(lo,y);hi=Math.max(hi,y);
    }
    return {renderer,w,h,lit:bright/(w*h),lo,hi,readMs,lost:gl.isContextLost(),
      tick:window.vrPoker.state().tick,ms:performance.now()};
  });
  console.log("first seated readback",frame);
  writeFileSync(out+"/first.json",JSON.stringify(frame));
  assert(/NVIDIA/i.test(frame.renderer)&&!/software|SwiftShader|llvmpipe|lavapipe|softpipe/i.test(frame.renderer),"NVIDIA WebGL2 required");
  assert(!frame.lost&&frame.w>0&&frame.h>0&&frame.lit>.05&&frame.hi-frame.lo>30,"lost or blank first frame");
  const pace=await page.evaluate(async first=>{
    await new Promise(done=>setTimeout(done,12000));
    const ms=performance.now()-first.ms,tick=window.vrPoker.state().tick;
    return {ms,tick,tps:(tick-first.tick)*1000/ms,lost:window.__grips.lost};
  },frame);
  console.log("early live pace",pace);
  writeFileSync(out+"/pace.json",JSON.stringify(pace));
  assert(!pace.lost&&pace.tps>=22,"below 22 live ticks/s or context lost");
}

export async function finish(page,out,audio,events,trace){
  const grips=await page.evaluate(()=>window.__grips);
  writeFileSync(out+"/grips.json",JSON.stringify(grips));
  if(process.exitCode)return;
  const held=trace.find(r=>r.name==="held"),released=trace.find(r=>r.name==="released");
  const moves=grips.transitions.filter(r=>r.tick>=held.tick);
  assert(!grips.lost&&grips.samples>0&&held.right&&released.b.asleep&&released.b.where==="table");
  assert.deepEqual(moves.map(r=>r.key),["/"],"sampled grip interruption or re-grab");
  assert(moves[0].tick>=trace.find(r=>r.name==="carry-post").tick&&moves[0].tick<=released.tick);
  const reply=events.filter(e=>e.action==="play"&&e.id==="G5.13");
  assert.equal(reply.length,1);assert(!reply[0].silent&&reply[0].gain>0);
  const voice=audio.filter(a=>a.file?.startsWith("voice/G5.13."));
  assert.equal(voice.length,1);
  assert(voice[0].state==="running"&&voice[0].path?.includes("destination")&&
    voice[0].path.filter(s=>s.startsWith("GainNode:")).every(s=>Number(s.slice(9))>0));
  console.log("sampled release and reply checks passed",grips);
}

// For a separately authorized, GPU-enabled Chromium environment only.
import {chromium} from "playwright-core";
import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
export async function launch({width,height}){
  const browser=await chromium.launch({
    executablePath:chromium.executablePath(), headless:true,
    args:["--enable-gpu","--use-gl=angle","--use-angle=vulkan","--enable-features=Vulkan",
      "--disable-vulkan-surface","--ignore-gpu-blocklist","--enable-webgl",
      "--disable-background-timer-throttling","--disable-renderer-backgrounding",
      "--force-color-profile=srgb","--force-device-scale-factor=1","--hide-scrollbars",
      "--mute-audio","--autoplay-policy=no-user-gesture-required"]
  });
  try{
    const version=browser.version();
    assert.equal(version,"159.0.8154.6");
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
    const page=await context.newPage(),consoleLines=[];
    const gpu=await page.evaluate(()=>{
      const gl=document.createElement("canvas").getContext("webgl2");
      const ext=gl?.getExtension("WEBGL_debug_renderer_info");
      return ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    });
    console.log({version,gpu});
    assert(gpu&&/NVIDIA/i.test(gpu)&&!/SwiftShader|llvmpipe|softpipe|lavapipe|software/i.test(gpu),"No verified NVIDIA WebGL2; stopping");
    page.on("console",m=>consoleLines.push(m.type()+": "+m.text()));
    page.on("pageerror",e=>consoleLines.push("pageerror: "+e.message));
    await page.addInitScript(()=>{
      let next=0;
      setInterval(()=>{
        const v=window.vrPoker;
        if(!v?.seated?.())return;
        const w=v.state();
        if(w.tick>=next){
          const gl=document.querySelector("#view")?.getContext("webgl2");
          const ext=gl?.getExtension("WEBGL_debug_renderer_info");
          console.info("B16921-progress "+JSON.stringify({tick:w.tick,ms:performance.now(),
            gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),stage:w.game.view?.stage,
            ask:w.game.pending?.what,left:w.hands.left.holds,right:w.hands.right.holds}));
          next=w.tick+300;
        }
      },500);
    });
    page.on("console",m=>{if(m.text().startsWith("B16921-progress "))console.log(m.text());});
    return {page,consoleLines,close:async()=>{
      const actual=consoleLines.filter(x=>x.includes("B16921-progress "));
      writeFileSync(process.argv[3]+"/gpu.json",JSON.stringify({version,gpu,actual},null,2));
      await browser.close();
      if(!actual.length||actual.some(x=>!/NVIDIA/i.test(x)||/SwiftShader|llvmpipe|lavapipe/i.test(x)))process.exitCode=1;
    }};
  }catch(e){await browser.close();throw e;}
}

// B15695 second visit: one keyboard hand, then one stationary pointer hold on Leave.
import {createServer} from "node:http";
import {extname,join,normalize,resolve,sep} from "node:path";
import {existsSync,statSync} from "node:fs";
import {chromium} from "playwright-core";
import {statfsSync,writeFileSync,readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {parse,action} from "./panel.mjs";
import {setTimeout as wait} from "node:timers/promises";

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".opus": "audio/ogg", ".ogg": "audio/ogg", ".woff2": "font/woff2", ".ktx2": "image/ktx2", ".bin": "application/octet-stream" };

/** Serves files from the first of `dirs` that has them, on a free port of this machine. Nothing is watched. */
export const serveDirs = (dirs) =>
  new Promise((done, fail) => {
    const roots = dirs.map((d) => resolve(d));
    const missing = [];
    const server = createServer((req, res) => {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (path.endsWith("/")) path += "index.html";
      const file = roots.map((d) => ({ d, f: normalize(join(d, path)) })).find(({ d, f }) => f.startsWith(d + sep) && existsSync(f) && statSync(f).isFile());
      if (!file) {
        missing.push(path);
        res.writeHead(404).end("not found");
        return;
      }
      const body = readFileSync(file.f);
      res.writeHead(200, { "content-type": types[extname(file.f).toLowerCase()] ?? "application/octet-stream", "content-length": body.length, "cache-control": "no-store" }).end(body);
    });
    server.once("error", fail);
    server.listen(0, "127.0.0.1", () => done({ server, missing, port: server.address().port, address: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => (server.closeAllConnections?.(), server.close(r))) }));
  });

const [startTime,siteFolder,outputFolder,executablePath]=process.argv.slice(2);
const dir=outputFolder+"/";
const W=1280,H=900;
const seconds=()=>Number((Number(process.hrtime.bigint())/1e9-Number(startTime)).toFixed(4));
const sha=b=>createHash("sha256").update(b).digest("hex");
const proof={status:"partial",events:[],images:[],transitions:[],checkpoints:[],errors:0,errorCounts:{page:0,http:0,transport:0,external:0}};
let browser,page,game,note,view,server,target,phase="start",abort="",last="",deadline=70;
const check=(v,why)=>{if(!v)throw new Error(why);};
const checkFree=()=>{const {bavail,bsize}=statfsSync(outputFolder);check(bavail*bsize>5*2**30,"free");};
const allowed=new Set(["free","cdp","gl","renderer","clock","target","navigation","interstitial","window","dialog",
  "unverified","focus","bounds","overlay","image","control","stale","unexpected","missing","panel","ambiguous",
  "pad","progress","return","prompt"]);
function guard(){
  check(!abort,abort);
  check(seconds()<deadline,"clock");
  if(game)check(page.url()===target&&!game.isDetached(),"navigation");
}
function save(){
  proof.phase=phase;
  writeFileSync(dir+"receipt.json",JSON.stringify(proof));
}
process.once("uncaughtExceptionMonitor",()=>{
  proof.status="partial";proof.phase=phase;proof.stop="fatal";proof.end=seconds();
  save();
  console.log("fatal stage",phase);
});
const real=s=>/NVIDIA/i.test(s)&&/T4/.test(s)&&/ANGLE/.test(s)&&!/swiftshader|software|llvmpipe/i.test(s);
async function checkGPU(){
  const session=await browser.newBrowserCDPSession();
  const {gpu}=await session.send("SystemInfo.getInfo");
  await session.detach();
  const label=gpu.auxAttributes?.glRenderer;
  check(real(label)&&browser.version()==="159.0.8154.6","cdp");
  // Only the initial empty browser page, before navigation. No game page mutation.
  check(page.url()==="about:blank","target");
  const unit=await page.evaluate(()=>{
    const gl=new OffscreenCanvas(4,4).getContext("webgl2");
    const ext=gl.getExtension("WEBGL_debug_renderer_info");
    const renderer=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    const buf=new Uint8Array(64);
    gl.clearColor(1,0,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.readPixels(0,0,4,4,gl.RGBA,gl.UNSIGNED_BYTE,buf);
    return {renderer,ok:!gl.isContextLost()&&!gl.getError()&&buf.every((x,i)=>x===(i%4===1?0:255))};
  });
  check(real(unit.renderer)&&unit.ok,"gl");
  proof.hardware={browser:browser.version(),label,unit};
  console.log("hardware verified");
}

async function seated(){
  guard();
  check(!proof.errors&&await view.isVisible()&&await view.evaluate(e=>{
    const a=document.activeElement,b=e.getBoundingClientRect();
    return !document.hidden&&document.hasFocus()&&(a===document.body||a===e)&&
      document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e;
  }),"focus");
}
async function read(){
  guard();
  const value=await note.evaluate(e=>{
    const b=e.getBoundingClientRect(),s=getComputedStyle(e);
    if(document.hidden||!document.hasFocus()||s.display==="none"||s.visibility!=="visible"||
      s.opacity==="0"||b.top<0||b.bottom>innerHeight+.5||b.width<800||
      e.scrollTop||e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)return null;
    return e.innerText.split("\n").find(line=>/^Hand [0-9]+, /.test(line))?.split(" | ").slice(0,5)??[];
  });
  check(value,"panel");
  const state=parse(value);
  check(state,"panel");
  const id=JSON.stringify(state);
  if(id!==last){
    last=id;
    proof.transitions.push({at:seconds(),...state});
    check(proof.transitions.length<=300,"unexpected");
    save();
  }
  return state;
}

async function snap(label,withNote=true){
  guard();checkFree();await seated();
  if(withNote)check(await note.isVisible(),"panel");
  const start=seconds();
  const bytes=await page.screenshot({type:"jpeg",quality:82,timeout:4000});
  const end=seconds();
  await seated();
  guard();
  check(bytes.length>5000&&bytes.length<650000,"image");
  const file=label+".jpg";
  if(label==="seat"){
    const ok=execFileSync("python",["-c","import io,sys;from PIL import Image,ImageStat; im=Image.open(io.BytesIO(sys.stdin.buffer.read())); assert ImageStat.Stat(im.resize((120,70)).convert('L')).stddev[0]>8; print('ok')"],{input:bytes,timeout:2000,stdio:["pipe","pipe","ignore"]});
    check(ok.toString().trim()==="ok","image");
  }
  writeFileSync(dir+file,bytes,{flag:"wx"});
  proof.images.push({file,start,end,width:W,height:H,sha256:sha(bytes)});
  save();checkFree();
  return bytes;
}
async function input(key,state){
  check(["Backquote","a","b","d","s","w","h"].includes(key),"control");
  await seated();
  if(state)check(JSON.stringify(await read())===JSON.stringify(state),"stale");
  guard();
  const event={key,start:seconds(),...(state?{state}:{})};
  proof.events.push(event);
  save();
  await page.keyboard.press(key);
  event.end=seconds();
  save();
}

function pixels(args,bytes){
  return JSON.parse(execFileSync("python",["pad.py",...args],{
    input:bytes,timeout:2000,stdio:["pipe","pipe","ignore"]}).toString());
}
async function readyForLeave(){
  await seated();
  const state=await read();
  check(state.hand===2&&state.stage==="ante"&&state.what==="ante"&&
    state.actor==="You"&&!state.five&&state.pot===30,"prompt");
  return state;
}
async function locate(label){
  await readyForLeave();
  const spot=pixels(["find"],await snap(label));
  check(spot&&Number.isInteger(spot.x)&&Number.isInteger(spot.y),"pad");
  check(await view.evaluate((e,{x,y})=>document.elementFromPoint(x,y)===e,spot),"overlay");
  await readyForLeave();
  return spot;
}
function retain(file,bytes,start,end){
  checkFree();
  check(bytes.length>5000&&bytes.length<650000,"image");
  writeFileSync(dir+file,bytes,{flag:"wx"});
  proof.images.push({file,start,end,width:W,height:H,sha256:sha(bytes)});
  save();checkFree();
}
async function leave(sit){
  phase="watch";deadline=360;
  const due=seconds()+36;
  for(;;){
    const s=await read();
    check(s.hand===2&&s.stage==="ante"&&seconds()<due,"prompt");
    if(s.actor==="You"&&s.what==="ante")break;
    await wait(120);
  }
  await input("w",await readyForLeave());
  await wait(3200);
  await snap("wrist");
  await input("h",await readyForLeave());
  await wait(3900);
  phase="pad";
  const a=await locate("help");
  await wait(380);
  const b=await locate("stable");
  check(Math.hypot(a.x-b.x,a.y-b.y)<=1.5,"stale");
  const {x,y}=b;
  const move={key:"Move",x,y,start:seconds()};
  proof.events.push(move);
  await page.mouse.move(x,y,{steps:10});
  move.end=seconds();
  await wait(310);
  const c=await locate("aim");
  check(Math.hypot(c.x-x,c.y-y)<=1.5,"stale");
  const pad=proof.pad={matches:[a,b,c],x,y,bar:[],samples:0,trace:[]};
  phase="hold";save();
  // Passive callback timestamps. No app state, simulation ticks or clock access.
  const timings=await page.evaluateHandle(()=>{
    const t={base:performance.now(),stamps:[],hidden:false};
    function watch(stamp){
      t.stamps.push(Math.round((stamp-t.base)*10)/10);
      if(document.hidden)t.hidden=true;
      if(stamp-t.base<21500&&t.stamps.length<2000)requestAnimationFrame(watch);
    }
    requestAnimationFrame(watch);return t;
  });
  const press={key:"Down",x,y,start:seconds()};
  proof.events.push(press);
  guard();
  await page.mouse.down({button:"left"});
  press.end=seconds();
  let upPromise,latest,early=false,middle=false;
  function release(){
    if(upPromise)return upPromise;
    const up={key:"Up",x,y,start:seconds()};
    proof.events.push(up);
    upPromise=page.mouse.up({button:"left"}).then(()=>{up.end=seconds();save()});
    return upPromise;
  }
  const safety=setTimeout(()=>{void release().catch(()=>{pad.fault="control"})},19600);
  try{
    while(!upPromise&&seconds()-press.end<19.4){
      guard();checkFree();
      const state=await page.evaluate(()=>{
        const n=document.querySelector("#note"),s=document.querySelector("#sit");
        const e=document.querySelector("canvas#view"),a=document.activeElement,b=e?.getBoundingClientRect();
        return {focus:!document.hidden&&document.hasFocus(),sit:!!s?.getClientRects().length,
          seated:!!b&&b.width>0&&b.height>0&&(a===document.body||a===e)&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e,
          over:!!n?.getClientRects().length&&n.innerText.split("\n").includes("The night is over.")};
      });
      check(state.focus,"focus");
      const bar=pad.bar;
      if(state.sit||state.over){
        pad.departure={at:seconds(),...state};
        if(bar.length===2)await wait(Math.max(0,(bar[1].end+1.12-seconds())*1000));
        break;
      }
      check(state.seated&&!proof.errors,"focus");
      if(upPromise||seconds()-press.end>18.5)break;
      const start=seconds();
      const bytes=await page.screenshot({type:"jpeg",quality:82,timeout:Math.min(2600,Math.max(100,Math.floor((19.25-start+press.end)*1000)))});
      const end=seconds();
      guard();checkFree();if(upPromise)break;
      latest={bytes,start,end};
      const extent=pixels(["progress",dir+"aim.jpg",String(x),String(y)],bytes);
      proof.pad.samples++;
      pad.trace.push({start,end,delta:+(end-(pad.trace.at(-1)?.end??press.end)).toFixed(4),extent,sha256:sha(bytes)});
      if(bar.length<2&&extent>=20&&(!bar.length||extent>=bar[0].extent+14)){
        const file=bar.length?"progress2.jpg":"progress1.jpg";
        bar.push({file,start,end,extent});
        retain(file,bytes,start,end);
        console.log("pad milestone",bar.length,extent,end);
      }else if(!early&&end-press.end>=2.5){
        early=true;retain("hold-early.jpg",bytes,start,end);
      }else if(!middle&&end-press.end>=7.5){
        middle=true;retain("hold-middle.jpg",bytes,start,end);
      }
      save();
      await wait(bar.length===2?390:90);
    }
  }catch(e){
    pad.fault=allowed.has(e.message)?e.message:e.name==="TimeoutError"?"timeout":"unverified";
  }finally{
    clearTimeout(safety);
    await release();
    pad.frames=await timings.jsonValue().catch(()=>null);
    await timings.dispose();
    if(latest&&!proof.images.some(i=>i.sha256===sha(latest.bytes)))retain("hold-last.jpg",latest.bytes,latest.start,latest.end);
    save();
  }
  guard();
  console.log("released",pad.samples,pad.bar.length,seconds());
  phase="return";
  deadline=380;
  await page.locator("button#sit:visible:enabled").waitFor({timeout:Math.min(65000,Math.max(1,(deadline-seconds())*1000))});
  const goodbye="Good night. The chair is still warm if you want another go.";
  const lobby=async()=>{
    guard();checkFree();
    check(!proof.errors&&await sit.isEnabled()&&await sit.innerText()==="Sit down"&&
      await sit.getAttribute("aria-busy")==="false"&&
      await page.locator("#say:visible").innerText()===goodbye&&
      await page.locator("#how-open:visible").innerText()==="How to play"&&
      await sit.evaluate(e=>{const b=e.getBoundingClientRect();return !document.hidden&&document.hasFocus()&&
        document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e;}),"return");
  };
  await lobby();
  const start=seconds(), bytes=await page.screenshot({type:"jpeg",quality:82,timeout:4000}),end=seconds();
  await lobby();
  retain("returned.jpg",bytes,start,end);
  proof.lobby={at:seconds(),enabled:true,say:goodbye};
  save();
  console.log("lobby verified");
  const up=proof.events.at(-1);
  check(!pad.fault&&pad.frames&&!pad.frames.hidden&&pad.bar.length===2&&!proof.errors&&
    up.start>=pad.bar[1].end+1&&up.start-press.end<=20,"progress");
  proof.status="paid-and-left";
}

async function run(){
  checkFree();
  server=await serveDirs([siteFolder]);
  target=server.address;
  phase="browser";
  browser=await chromium.launch({executablePath,headless:true,args:[
    "--use-gl=angle","--use-angle=gl-egl","--enable-gpu","--disable-software-rasterizer","--disable-gpu-sandbox",
    "--ozone-platform=headless","--ignore-gpu-blocklist","--enable-webgl","--force-color-profile=srgb",
    "--force-device-scale-factor=1","--mute-audio","--disable-background-networking"]});
  const context=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,acceptDownloads:false});
  page=await context.newPage();
  page.setDefaultTimeout(4000);
  phase="hardware";
  await checkGPU();
  checkFree();
  guard();
  page.on("pageerror",()=>{proof.errorCounts.page++;proof.errors++});
  page.on("response",r=>{if(r.status()>=400){proof.errorCounts.http++;proof.errors++}});
  page.on("requestfailed",()=>{proof.errorCounts.transport++;proof.errors++});
  await page.route("**/*",route=>{
    if(route.request().url().startsWith(target))return route.continue();
    proof.errorCounts.external++;abort="target";return route.abort();
  });
  context.on("page",()=>{abort="window";void browser.close().catch(()=>{});});
  page.on("dialog",()=>{abort="dialog";void browser.close().catch(()=>{});});
  page.on("framenavigated",f=>{
    if(f===page.mainFrame()&&(f.url()!==target||game)){abort="navigation";void browser.close().catch(()=>{});}
  });
  phase="lobby";
  proof.phase=phase;proof.beforeNavigation=seconds();save();
  proof.navigation=seconds();
  const response=await page.goto(target,{waitUntil:"domcontentloaded",timeout:40000});
  check(response?.ok()&&page.url()===target,"navigation");
  game=page.mainFrame();
  const sit=page.locator("#sit:visible");
  await page.locator("button#sit:visible:enabled").waitFor({timeout:Math.max(1,(deadline-seconds())*1000)});
  check(await sit.innerText()==="Sit down"&&await page.locator("#how-open:visible").innerText()==="How to play","control");
  guard();
  const click={key:"Sit",start:seconds()};
  proof.events.push(click);
  await sit.click({timeout:4000});
  click.end=seconds();save();
  deadline=150;
  phase="seat";
  view=game.locator("canvas#view:visible");
  note=game.locator("#note:visible");
  await sit.waitFor({state:"hidden",timeout:15000});
  await view.waitFor({timeout:10000});
  check(!await note.count(),"control");
  await snap("seat",false);
  console.log("verified seat");
  phase="panel";
  await input("Backquote");
  await note.waitFor({timeout:6000});
  await read();
  await snap("opening");

  let waiting="",before=0;
  const counts={},acted=new Set(),pots=new Map(),paid=new Set(),antes=new Set();
  phase="ante";
  while(true){
    const state=await read();
    const {hand,stage,actor,what,pot}=state;
    check(hand>=0&&hand<=2,"unexpected");
    if(hand===2){
      check(stage==="ante"&&antes.has(1)&&paid.has(1),"missing");
      await snap("h1-next");
      proof.checkpoints.push({hand:1,at:seconds(),next:state});
      save();
      writeFileSync(dir+"first.json",JSON.stringify(proof),{flag:"wx"});
      writeFileSync(dir+"first.ready","ok",{flag:"wx"});
      console.log("first complete");
      return await leave(sit);
    }
    const prefix="h"+hand+"-";
    if(stage==="pot"&&actor==="Sal"){
      if(what==="push pot"&&!pots.has(hand)&&pot>0){
        pots.set(hand,pot);await snap(prefix+"pot");
      }
      if(what==="end hand"&&!paid.has(hand)){
        check(hand===1&&pots.has(hand)&&pot===0,"missing");
        paid.add(hand);await snap(prefix+"settled");
      }
    }
    const id=hand+":"+stage+":"+actor+":"+what;
    if(waiting&&waiting===id)check(seconds()-before<14,"stale");
    else {
      waiting="";
      if(actor==="You"&&stage!=="deal"){
        const move=action(state);
        check(move&&hand===1,"unexpected");
        const [key,label]=move;
        check(!acted.has(last)&&(key==="a"||state.five)&&!state.marked,"stale");
        acted.add(last);
        const n=counts[prefix+label]=(counts[prefix+label]??0)+1;
        check(n<=(key==="b"?3:1),"unexpected");
        if(!antes.has(hand))check(key==="a"&&pot===30&&state.you===200,"unexpected");
        await snap(prefix+label+(n===1?"":"-"+n));
        await input(key,state);
        before=seconds();waiting=id;
        if(key==="a"){
          antes.add(hand);
          phase="first";deadline=260;
          console.log("ante key",hand);
        }
      }
    }
    const anchor=await note.innerText();
    const line=anchor.split("\n").find(s=>s.startsWith("Hand "));
    if(line)await note.filter({hasNotText:line}).waitFor({state:"visible",timeout:160}).catch(e=>{if(e.name!=="TimeoutError")throw e;});
  }
}
try{await run();}
catch(e){proof.status="partial";proof.stop=abort||(allowed.has(e.message)?e.message:e.name==="TimeoutError"?"timeout":"unverified");}
finally{
  proof.phase=phase;proof.end=seconds();save();
  console.log("observation",proof.status,phase,proof.stop??"");
  await browser?.close().catch(()=>{});
  await server?.close();
}

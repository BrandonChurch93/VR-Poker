// AX guest: one clean default lobby, consumer-visible controls only.
import {createServer} from "node:http";
import {extname,join,normalize,resolve,sep} from "node:path";
import {existsSync,statSync} from "node:fs";
import {chromium} from "playwright-core";
import {statfsSync,writeFileSync,readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {parse,action} from "./panel.mjs";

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
const proof={status:"partial",events:[],images:[],transitions:[],checkpoints:[],errors:0};
let browser,page,game,note,view,server,target,phase="start",abort="",last="",deadline=70;
const check=(v,why)=>{if(!v)throw new Error(why);};
const checkFree=()=>{const {bavail,bsize}=statfsSync(outputFolder);check(bavail*bsize>5*2**30,"free");};
const allowed=new Set(["free","cdp","gl","renderer","clock","target","navigation","interstitial","window","dialog",
  "unverified","focus","bounds","overlay","image","control","stale","unexpected","missing","panel","ambiguous"]);
function guard(){
  check(!abort,abort);
  check(seconds()<deadline,"clock");
  if(game)check(page.url()===target&&!game.isDetached(),"navigation");
}
function save(){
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
}
async function input(key,state){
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
  page.on("pageerror",()=>proof.errors++);
  page.on("response",r=>{if(r.status()>=400)proof.errors++;});
  await page.route("**/*",route=>route.request().url().startsWith(target)?route.continue():route.abort());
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

  let waiting="",before=0,completed=0;
  const counts={},acted=new Set(),pots=new Map(),paid=new Set(),antes=new Set();
  phase="ante";
  while(true){
    const state=await read();
    const {hand,stage,actor,what,pot}=state;
    check(hand>=completed&&hand<=completed+2,"unexpected");
    if(hand===completed+2){
      const finished=hand-1;
      check(stage==="ante"&&antes.has(finished)&&paid.has(finished),"missing");
      await snap("h"+finished+"-next");
      completed=finished;
      proof.checkpoints.push({hand:completed,at:seconds(),next:state});
      save();
      if(completed===1){
        writeFileSync(dir+"first.json",JSON.stringify(proof),{flag:"wx"});
        writeFileSync(dir+"first.ready","ok",{flag:"wx"});
        console.log("first complete");
        phase="second";deadline=380;
      }else{
        proof.status="two-complete";
        break;
      }
    }
    const prefix="h"+hand+"-";
    if(stage==="pot"&&actor==="Sal"){
      if(what==="push pot"&&!pots.has(hand)&&pot>0){
        pots.set(hand,pot);await snap(prefix+"pot");
      }
      if(what==="end hand"&&!paid.has(hand)){
        check(pots.has(hand)&&pot<pots.get(hand),"missing");
        paid.add(hand);await snap(prefix+"settled");
      }
    }
    const id=hand+":"+stage+":"+actor+":"+what;
    if(waiting&&waiting===id)check(seconds()-before<14,"stale");
    else {
      waiting="";
      if(actor==="You"&&stage!=="deal"){
        const move=action(state);
        check(move&&hand===completed+1&&hand<=2,"unexpected");
        const [key,label]=move;
        check(!acted.has(last)&&(key==="a"||state.five)&&!state.marked,"stale");
        acted.add(last);
        const n=counts[prefix+label]=(counts[prefix+label]??0)+1;
        check(n<=(key==="b"?3:1),"unexpected");
        if(!antes.has(hand))check(key==="a"&&state.you>=10&&pot>=30&&(hand!==1||state.you===200),"unexpected");
        await snap(prefix+label+(n===1?"":"-"+n));
        if(key==="d"&&hand===2){
          await input("1",state);
          await note.filter({hasText:"["}).waitFor({state:"visible",timeout:3000});
          const marked=await read();
          check(marked.marked&&JSON.stringify({...marked,marked:false})===JSON.stringify(state),"control");
          await snap(prefix+"marked");await input(key,marked);
        }else await input(key,state);
        before=seconds();waiting=id;
        if(key==="a"){
          antes.add(hand);
          phase=hand===1?"first":"second";deadline=hand===1?260:380;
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

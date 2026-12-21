// Attach only to the already running B16921 Node harness. Collect a checkpoint without touching any game inputs or time.
const WS=require("ws");
const id=process.argv[2];
if(!/^[a-z]+$/.test(id))throw Error("checkpoint name");
(async()=>{
  const [target]=await(await fetch("http://127.0.0.1:9229/json/list")).json();
  if(!target.url.includes("B16921"))throw Error("not our test");
  const s=new WS(target.webSocketDebuggerUrl);
  const condition="(globalThis.__saved"+id+" || (globalThis.__saved"+id+"=true, (async()=>{"+
    "console.log('checkpoint',Date.now(),label,JSON.stringify(a));"+
    "const q=await page.evaluate(()=>({audio:window.__audio, events:window.vrPoker.events().filter(e=>e.kind==='line'||e.id.startsWith('tonic.'))}));"+
    "console.log('evidence-"+id+"',JSON.stringify({state:a,...q}));"+
    "await page.screenshot({path:'/tmp/B16921/run2/"+id+".png',timeout:30000});"+
    "console.log('checkpoint complete','"+id+"',Date.now(),(await snap()).tick);"+
    "})().catch(console.error)),false)";
  s.on("open",()=>{
    s.send(JSON.stringify({id:1,method:"Debugger.enable"}));
    s.send(JSON.stringify({id:2,method:"Debugger.setBreakpointByUrl",params:{urlRegex:"B16921/check.mjs$",lineNumber:44,condition}}));
  });
  s.on("message",m=>{const r=JSON.parse(m);if(r.id===2){console.log(r);setTimeout(()=>s.close(),1000)}});
})();

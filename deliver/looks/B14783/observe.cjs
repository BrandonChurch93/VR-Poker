const inspector = require("node:inspector");
const session = new inspector.Session();
session.connect();
const locs=new Map();
session.on("Debugger.scriptParsed", ({params:{scriptId,url}})=>{
  if(!/\/(hears|shop\.seated-18\.test)\.ts/.test(url)) return;
  session.post("Debugger.getScriptSource",{scriptId},(e,{scriptSource})=>{
    const lines=scriptSource.split("\n");
    for (const [key,needle,condition] of [
      ["check",'if (inFlame && !mem.on.has(id))', 'thing.kind==="firecrackers" && world.tick>=1967 && flame!==null && (console.log("CHECK",JSON.stringify([world.tick,here,placeOf(other(side),flame),thing.p,flame.p,mem.litHeld,flame.id,flame.heldBy,inFlame,mem.on.has(id)])),false)'],
      ["project",'if (!s || Math.abs(s[0]) > 1', 'world.tick>=1967 && (console.log("PROJECT",JSON.stringify([world.tick,s,ticks])),false)']
    ]){
      const lineNumber=lines.findIndex(s=>s.includes(needle));
      console.log("OBSERVE",url,key,lineNumber);
      if(lineNumber<0)continue;
      const location={scriptId,lineNumber,columnNumber:lines[lineNumber].search(/\S/)};
      session.post("Debugger.setBreakpoint",{location,condition},(err,x)=>console.log("BREAKPOINT",key,err||x));
    }
  });
});
session.post("Debugger.enable");
session.on("Debugger.paused",()=>session.post("Debugger.resume"));

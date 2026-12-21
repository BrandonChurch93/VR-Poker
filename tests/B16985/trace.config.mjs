// Before-only trace, no data replacement. Use the unaltered eight vertical
// tests. Insert only logging into the in-memory module loaded for this run.
import { defineConfig } from "vitest/config";
export default defineConfig({
  plugins:[{
    name:"clip-border-cause",enforce:"pre",
    transform(code,id) {
      const before=(needle,log)=>{
        if(code.split(needle).length!==2) throw Error("missing/ambiguous "+needle);
        return code.replace(needle,log+"\n"+needle);
      };
      if(id.endsWith("/src/shop/hears.ts")) return before("const cameToHair = atHair",`
        if(man==="Sal" && mem.on.has(id) && (inReach || mem.cutting.has(id))) {
          const raw=inputs?.hands?.[side];
          const delta=raw?.joints?dist(raw.wrist.p,raw.joints):null;
          const before=mem.zoneAt.get(id);
          if(before!==zone || centreZone!==zone || mem.cutting.has(id) && !atHair)
            console.log("ZONE",JSON.stringify({t:world.tick,side,id,settled,physical,delta,tracked:raw?.tracked,holds:raw?.holds,
              before,centreZone,inReach,face,zone,cut:world.shop.hair.salSidesCut,cutting:mem.cutting.has(id),
              playing:mem.cuttingVoices.has(id),here,q:heldPose(side,thing).q}));
        }`);
      if(id.endsWith("/src/shop/system.ts")) return before("if (use.kind === \"cut\" && workMemory.cuttingVoices.has(uid))",`
        console.log("ACTION",JSON.stringify({t:world.tick,engineTick:engine.tick,uid,use,
          cut:engine.recovery.hair.salSidesCut,playing:workMemory.cuttingVoices.has(uid)}));`);
      if(id.endsWith("/src/shop/items.ts")) return before('sounds.push({ id: "clip.cut", tick, source: "clippers"',`
        console.log("STOP",tick);`);
    },
  }],
});

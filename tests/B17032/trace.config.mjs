// Read-only log of both tabletop poses and held poses at the actual decision.
import { defineConfig } from "vitest/config";
export default defineConfig({
  test:{testTimeout:30000},
  plugins:[{
    name:"held-fuse-trace",enforce:"pre",
    transform(code,id) {
      if(!id.endsWith("/src/shop/hears.ts")) return;
      const needle="const before = out.length;\n    // THE LIT LIGHTER HELD STILL";
      if (code.split(needle).length!==2) throw Error("unexpected source");
      return code.replace(needle,`
        if (thing.kind==="firecrackers" && flame) {
          const l=other(side), a=heldPose(side,thing), b=heldPose(l,flame);
          const measure=(s,f)=>{
            const wick=workingEnd(f).at;
            const end=pointOfThing(s,[0,.17,1]), back=pointOfThing(s,[0,.17,-1]);
            return {mid:dist(s.p,f.p),tip:dist(end,f.p),rear:dist(back,f.p),
              midW:dist(s.p,wick),tipW:dist(end,wick),rearW:dist(back,wick),end,wick};
          };
          console.log("FUSE "+JSON.stringify({t:world.tick,side,id,held:world.hands[side].holds,
            lighter:flame.id,owner:mem.litHeld,settled,worked,inFlame,on:mem.on.has(id),
            w:world.hands[side].wrist.p,wl:world.hands[l].wrist.p,grip:a.p,gturn:a.q,
            pos:thing.p,turn:thing.q,lit:flame.p,lturn:flame.q,
            hand:measure({...thing,...a},{...flame,...b}),draw:measure(thing,flame)}));
        }
      `+needle);
    },
  }],
});

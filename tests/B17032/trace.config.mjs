// Read-only log of both tabletop poses and held poses at the actual decision.
import { defineConfig } from "vitest/config";
export default defineConfig({
  test:{testTimeout:30000},
  plugins:[{
    name:"held-fuse-trace",enforce:"pre",
    transform(code,id) {
      if(id.endsWith("/tests/shop.seated-18.test.ts")) {
        const finish = "const finish = (key: string, row: Row, n: Night) => {";
        if (code.split(finish).length!==2) throw Error("unexpected test");
        return 'import { usePieces as draw17032, stringPopTick as pop17032 } from "../src/shop/uses";\n'+code.replace(finish,finish+`
          if (key.startsWith("firecrackers")) {
            const w=n.world, events=n.night.set.shop.dispatchedEvents().filter(e=>e.event.startsWith("use.firecrackers"));
            const sounds=w.sound.events.filter(r=>["lighter.open","crackers.string","crackers.single"].includes(r.id));
            const burns=w.shop.burningStrings, lights=[];
            for(const b of burns??[]) draw17032(w,pop17032(b.since,0,config.clock.tickHz),(name,x,y,z)=>{
              if(name==="shop.firecrackers.pop.0.light") lights.push([name,x,y,z]); return true;
            });
            console.log("RESULT "+JSON.stringify({key,t:w.tick,events,sounds,burns,lights}));
          }
        `);
      }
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
            input:SIDES.map(s=>[inputs.hands[s].tracked,inputs.hands[s].pinch,world.hands[s].gripBlend,world.hands.more[s].v]),
            lighter:flame.id,owner:mem.litHeld,settled,worked,inFlame,on:mem.on.has(id),
            w:world.hands[side].wrist.p,wl:world.hands[l].wrist.p,grip:a.p,gturn:a.q,
            pos:thing.p,turn:thing.q,lit:flame.p,lturn:flame.q,
            hand:measure({...thing,...a},{...flame,...b}),draw:measure(thing,flame)}));
        }
      `+needle);
    },
  }],
});

import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

// The mouse source receives a synthetic cancel, not an OS blur or a physical tracking loss.
it("throws six with Shift, drops and retakes a single quarter, then survives cancel without paying the ante", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true });
  const w = night.engine.world, v = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16/9), aspect: 16/9,
    ahead: [v.aim[0]-v.from[0], v.aim[1]-v.from[1], v.aim[2]-v.from[2]] });
  night.setSource(mouse);
  const hits: string[] = [], actions: string[] = [], trace: unknown[] = [];
  const held = () => w.things.list.filter(t => t.kind === "quarter" && t.heldBy).map(t => t.id);
  const money = () => [w.shop.card.dollars, worthOf(moneyOf(w.things,"You")), w.game.view!.seats.You.stacks,
    worthOf(potOf(w.things)), w.game.view!.potStacks, w.game.stepNumber, w.game.pending?.actor, w.game.pending?.what];
  const unchanged = [190, 19, 19, 3, 3, 5, "You", "ante"];
  const send = (e: MouseEvent) => mouse.push(w.tick,e);
  function until(tick: number) {
    while (w.tick < tick) {
      night.engine.step(1);
      if (w.tick >= 1305) {
        const account = money();
        if (account.some((entry, i) => entry !== unchanged[i])) expect(account, "tick " + w.tick).toEqual(unchanged);
      }
      for (const e of w.things.happened) if (e.what === "hit" && e.on === "Donnie") {
        hits.push(e.id); trace.push([w.tick,e.id,e.on]);
      }
      for (const e of w.game.happenings) if (e.kind === "thing_done" && e.name.includes("quarters")) {
        actions.push(e.name); trace.push([w.tick,e.name]);
      }
    }
  }
  const aim = (t:number,x:number,y:number) => { until(t); send({type:"move",x:x/640-1,y:1-y/360}); };
  const down = (t:number,shift=false) => { until(t); send({type:"down",shift}); };
  const up = (t:number) => { until(t); send({type:"up"}); };
  const key = (code:string,a:number,b:number) => {
    until(a); send({type:"key",code,down:true}); until(b); send({type:"key",code,down:false});
  };
  const check = (t:number,ids:string[]) => { until(t); trace.push([t,held()]); expect(held()).toEqual(ids); };
  // Recorded mouse coordinates on the 1280 × 720 desktop. No press queue or object placement.
  aim(30,643.752,618.675); down(45); key("KeyF",135,138); key("Tab",186,189); up(237);
  aim(292,748.513,399.878); down(302); up(306);
  aim(381,816.819,431.381); down(391); up(395);
  aim(470,791.216,452.458); down(480); up(484);
  key("Tab",559,562); down(610); key("KeyF",625,628); aim(676,647.547,621.038); up(721);
  function reach(t:number,x:number,y:number,u:number,v:number,release:number,shift=false) {
    aim(t,x,y); until(t+24); send({type:"key",code:"KeyE",down:true});
    aim(t+84,u,v); aim(t+106,u,v); down(t+116,shift);
    until(release); send({type:"key",code:"KeyE",down:false});
  }
  reach(1305,760.082,541.528,837.519,600.618,1437);
  aim(1527,1004.638,691.693); key("KeyT",1587,1627); up(1687);
  reach(1747,978.735,683.103,1009.923,707.138,1885,true);
  const six = ["made.1","made.1.2","made.1.3","made.1.4","made.1.5","made.1.6"], one = ["made.1.7"];
  check(1975,six); aim(1975,1146.863,227.411); up(2035); check(2335,[]);
  expect(hits.slice().sort()).toEqual(six);
  reach(2335,1017.463,679.662,1053.965,708.163,2473);
  check(2563,one); aim(2563,678.289,626.209); up(2608); check(2718,[]);
  reach(2718,739.175,637.8,786.221,672.218,2865);
  check(2955,one); send({type:"cancel"}); up(2958); check(3078,one);
  expect(hits).toHaveLength(6);
  down(3078); check(3113,one);
  const target = w.men.Donnie.headDrawn;
  if (!target) throw Error("Donnie head unavailable");
  const p = mouse.screenOf(target.p);
  if (!p || p.some(x => !Number.isFinite(x) || Math.abs(x) > 1)) throw Error("Donnie offscreen");
  send({type:"move",x:p[0],y:p[1]}); up(3173); check(3500,[]);
  expect(money()).toEqual(unchanged);
  console.log(JSON.stringify({trace,money:money()}));
  expect(hits.slice(6)).toEqual(one);
  expect(actions).toEqual(["buy.quarters","use.quarters.hit.donnie","use.quarters.hit.donnie"]);
},60000);

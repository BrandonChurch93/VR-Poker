// Independent of the original busy/free choice and release/cancellation tests.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { add, dist, rot } from "../src/hands/math";
import { clearances, underFelt } from "../src/hands/bench";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { BOUND, HOVER, mouseHands, mouseKeys } from "../src/hands/sources/mouse";
import { tablePort as p } from "../src/hands/table-port";
import { moreOf } from "../src/hands/system";
import { cardsFault } from "../tools/lib/gate-night";

it.each(["drag 0", "drag 1", "drag 4", "cancel and re-press", "release during lift"])("alternate hand, start while the programmed lift owns the keys: %s", mode => {
  const flags = [HOVER.onArm, BOUND.on] as const;
  HOVER.onArm = true;
  BOUND.on = false;
  try {
    const e = createEngine({ seed: 2, systems: makeSystems({ playerByHands: true }).systems });
    const w = e.world, mouse = mouseHands(config, p), hz = config.clock.tickHz;
    const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
    e.setSource(mouse);
    let x = 0, y = -0.2, stack = "", seen = false, up = false, released = false;
    let reach = 0, drawn = 0, speed = 0, clearance = Infinity, stepM = 0;
    const step = (n: number) => {
      for (let i = 0; i < n; i++) {
        const before = { left: w.hands.left.wrist, right: w.hands.right.wrist };
        const oldQ = w.hands.head.q;
        const oldKey = seen && !released ? p.shape(w, "keys")!.p : null;
        e.step(1);
        const fail = (why: string) => { throw Error(why + " at tick " + w.tick); };
        if (cardsFault(w) || w.things.list.filter(t => t.kind === "card").length !== 52 ||
            w.game.view?.totalDollars !== 800 || w.hands.moves.some(m => m.do === "stake_keys")) fail("cards, cash or stake");
        if (!stack) continue;
        if (w.hands.left.holds !== stack) fail("lost other stack");
        if (oldQ.some((v,j) => v !== w.hands.head.q[j])) fail("turned camera");
        const lean = headLean(w) ?? [0,0,0];
        for (const side of ["left","right"] as const) {
          const wrist = w.hands[side].wrist;
          reach = Math.max(reach, dist(wrist.p, add(shoulderOf(side, config), lean)));
          drawn = Math.max(drawn, dist(wrist.p, shoulderFor(side, { ...wrist, lean, withHead: true })));
          speed = Math.max(speed, dist(before[side].p, wrist.p) * hz);
          if (reach > arm || drawn > arm || speed > 2.2) fail(side + " arm/speed " + [reach, drawn, speed]);
        }
        const gaps = clearances(w);
        clearance = Math.min(clearance, gaps.hands, gaps.head);
        if (clearance < 0 || underFelt(w, { port:p }) > 1e-6) fail("clearance");
        if (w.hands.right.holds === "keys") {
          if (released) fail("unrequested pickup");
          seen = true;
          const wrist = w.hands.right.wrist, key = p.shape(w, "keys")!;
          const local = moreOf(w).right.thingInHand!;
          if (dist(add(wrist.p, rot(wrist.q, local.p)), key.p) > 1e-6) fail("detached key transform");
          if (oldKey) stepM = Math.max(stepM, dist(oldKey,key.p));
          if (stepM * hz > 2.2) fail("jump " + stepM);
        } else if (seen) {
          if (!up) fail("released on cancel");
          released = true;
        }
      }
    };
    const aim = (id: string) => {
      for (const seconds of [0.3,0.15,0.1]) {
        const [a,b] = mouse.screenOf(p.shape(w,id)!.p)!;
        const n = Math.round(seconds*hz), x0=x, y0=y;
        for (let i=1; i<=n; i++) {
          x=x0+(a-x0)*i/n; y=y0+(b-y0)*i/n;
          mouse.push(w.tick,{type:"move",x,y}); step(1);
        }
        step(12);
      }
    };
    const swap = () => {
      const code=mouseKeys.keys.find(k=>k.do==="switch")!.codes[0]!;
      mouse.push(w.tick,{type:"key",code,down:true}); step(3);
      mouse.push(w.tick,{type:"key",code,down:false});
    };
    while (w.tick<120*hz && w.game.pending?.actor!=="You") step(1);
    const money=p.playerMoney(w).filter(t=>t.id.startsWith("stack.")).sort((a,b)=>b.p[1]-a.p[1])[0]!.id;
    if (mouse.active()!=="left") { swap(); step(18); }
    aim(money); mouse.push(w.tick,{type:"down"});
    for (let i=0; i<300 && w.hands.left.holds!==money; i++) step(1);
    expect(w.hands.left.holds).toBe(money);
    swap(); mouse.push(w.tick,{type:"up"}); step(30); aim("keys");
    stack=money; mouse.push(w.tick,{type:"down"});
    for (let i=0; i<300 && !seen; i++) step(1);
    expect(seen).toBe(true);
    const drag = (ticks:number) => {
      const x0=x, y0=y;
      for (let i=1; i<=ticks; i++) {
        x=x0+0.10*i/30; y=y0-0.08*i/30;
        mouse.push(w.tick,{type:"move",x,y}); step(1);
      }
    };
    const dwell = mode.startsWith("drag") ? Number(mode.slice(5)) : 1;
    step(dwell);
    if (mode==="cancel and re-press") {
      drag(6); mouse.push(w.tick,{type:"cancel"}); step(160);
      expect(w.hands.right.holds).toBe("keys");
      expect(Math.hypot(...(headLean(w)??[0,0,0]))).toBeLessThan(1e-6);
      aim("keys"); mouse.push(w.tick,{type:"down"}); step(3);
    }
    if (mode==="release during lift") drag(6);
    else { drag(30); step(180-dwell-30); }
    up=true; mouse.push(w.tick,{type:"up"}); step(200);
    expect(released).toBe(true);
    expect(w.hands.right.holds).toBeNull();
    expect(p.shape(w,"keys")?.where).toBe("table");
    expect(w.game.view?.seats.You.dollars).toBe(200);
    expect(w.game.view?.stage).toBe("ante");
    expect(Math.hypot(...(headLean(w)??[0,0,0]))).toBeLessThan(1e-6);
    console.log({mode,dwell,reach,drawn,speed,clearance,stepM});
  } finally { [HOVER.onArm, BOUND.on]=flags; }
},120000);

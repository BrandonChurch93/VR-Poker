// No injected presses or holds. One controller uses the card; the other keeps the clippers.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3, type HandSide } from "../../src/core/world";
import { add, sub, scale, dist, norm, lerp3, qConj, qSlerp, qMul, qAxis, rot, dot, cross } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { HAND } from "../../src/hands/skeleton";
import { CLIPPERS_BLADE_M, CLIPPERS_FACE_M, CLIPPERS_HALF_EDGE_M, CLIPPERS_HALF_THICKNESS_M } from "../../src/shop/hears";
import { hairAt, hairCellOf, vincePatchAt } from "../../src/shop/clipzone";
import { readTheList } from "../../src/sound/testing/listread";

// Controller and physical card builder adapted from shop.xr-sal-payment; one purchase only.
it("left controller: pay, raise the running pair and sweep inward across Vince's near side", async () => {
    await readTheList();
    const side = "left", other = "right";
    const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const { engine } = night, w = engine.world, init = stillInputs(0, config);
    const shoulder = shoulderOf(side, config);
    const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
    let lean: Vec3 = [0, 0, 0], trigger = 0, squeeze = 0;
    const hand = (s: HandSide) => {
      const { p, q } = wrist[s];
      return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: s === side ? squeeze : 0, trigger: s === side ? trigger : 0 };
    };
    night.setSource(headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init));
    let arm = 0, stride = 0, headTravel = 0;
    let observe = () => {};
    const lines = new Set<number>(), gestures = new Set<number>();
    const step = (count = 1) => {
      for (let j = 0; j < count; j++) {
        const prev = { left: w.hands.left.wrist.p, right: w.hands.right.wrist.p };
        engine.step(1);
        if (engine.lastInputs!.presses.length || engine.lastInputs!.hands.left.holds !== undefined ||
            engine.lastInputs!.hands.right.holds !== undefined || w.hands.autoplay) throw Error("not physical inputs");
        for (const l of w.talk.started) if (l.lineId === "G5.06" && l.speaker === "Vince") lines.add(l.setOffTick!);
        const g = w.men.Vince.gesture;
        if (g?.id === "G5.06" && g.cue !== undefined) gestures.add(g.cue);
        observe();
        const delta = sub(w.hands.head.p, init.head.p);
        headTravel = Math.max(headTravel, dist(w.hands.head.p, init.head.p));
        for (const s of ["left", "right"] as const) {
          const p = w.hands[s].wrist.p;
          arm = Math.max(arm, dist(p, add(shoulderOf(s, config), delta)));
          if (w.tick > 1) stride = Math.max(stride, dist(p, prev[s]));
        }
      }
    };
    let parked = false;
    const move = (s: HandSide, to: Pose, ticks: number, body = lean) => {
      const from = wrist[s], base = lean;
      for (let i = 1; i <= ticks; i++) {
        lean = lerp3(base, body, i / ticks);
        wrist[s] = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
        if (parked) wrist.right = { ...wrist.right, p: add(shoulderOf("right"), add(lean, [.04,-.04,-.28])) };
        step();
      }
    };
    const buys: number[] = [];
    const tap = (goal: string) => {
      const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
      const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
      const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
      const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
      const tip = indexTipOf(other, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
      const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
      move(other, at(0.055), Math.max(10, Math.ceil(dist(wrist[other].p, at(0.055).p) / 0.02)));
      move(other, at(0.0002), 8);
      expect(fingerOnCard(w, other, face, state).touching).toBe(true);
      if (goal === "buy") buys.push(w.tick);
      move(other, at(0.055), 8);
    };
    move(side, wrist[side], 30, [0, 0, -0.26]);
    for (const key of ["open", "Bad ideas", "clippers", "buy", "back"]) tap(key);
    const clip = () => w.things.list.find(t => t.id.startsWith("bought") && t.kind === "clippers");
    for (let i = 0; i < 2400 && !clip()?.asleep; i++) step();
    expect(clip()?.asleep).toBe(true);
    const pair = clip()!, id = pair.id;
    const order = night.set.shop.engine().buying.purchaseHistory.map(r => [r.uid,r.itemId,r.priceDollars]);
    console.log("order", JSON.stringify({buys,order,bank:w.game.view!.seats.You.dollars,at:pair.p}));
    expect(order).toEqual([[id,"clippers",30]]);
    move(other, { ...wrist.right, p: add(shoulderOf("right"), add(lean, [.04,-.04,-.28])) }, 36);
    parked = true;
    // Approach from across the handle. Rotate the requested wrist about the item,
    // not the delivered object. Reach 28 mm along its length toward the player.
    const g = graspPose(side, config, tablePort.shape(w, id)!);
    const turn = qAxis([0,1,0], -125 * Math.PI / 180);
    const take = { p:add(add(pair.p,[0,0,.028]),rot(turn,sub(g.p,pair.p))), q:qMul(turn,g.q) };
    const bodyFor = (p: Vec3) => scale(norm(sub(p, shoulder)), Math.min(.349, Math.max(0,dist(p,shoulder)-.525)));
    const pickup = bodyFor(take.p);
    move(side, { ...take,p:add(take.p,[0,.10,0]) }, 48, pickup);
    move(side, take, 12);
    step(5);
    squeeze = 1;
    step(24);
    console.log("pickup",JSON.stringify({tick:w.tick,take,pickup,arm,stride,headTravel,held:w.hands.left.holds}));
    expect(w.hands.left).toMatchObject({holds:id,gripBlend:1});
    move(side,{ ...take,p:add(take.p,[0,.15,0]) },18);
    move(side,{p:[-.35,1.19,.45],q:[0,0,0,1]},70,[-.10,.04,-.19]);
    const grip = moreOf(w).left.thingInHand!;
    const head = () => w.men.Vince.headDrawn!;
    const h = head();
    const local = (p:Vec3) => rot(qConj(h.q),sub(p,h.p));
    const toward = (x:number) => add(h.p,rot(h.q,[x,.069,.006]));
    const outside = toward(-.302), inside = toward(-.155);
    const d = norm(sub(inside,shoulder));
    const a = norm(grip.p);
    const aim = qAxis(norm(cross(a,d)),Math.acos(dot(a,d)));
    // Roll about the extension to bring the cutting face inward and slightly down.
    const tooth = rot(grip.q,CLIPPERS_FACE_M);
    const normal = rot(h.q,norm([1,-.20,-.06]));
    const plane = (v:Vec3) => norm(sub(v,scale(d,dot(v,d))));
    const u = plane(rot(aim,tooth)), v = plane(normal);
    const q = qMul(qAxis(d,Math.atan2(dot(d,cross(u,v)),dot(u,v))),aim);
    const at = (p:Vec3) => {
      const want = sub(p,rot(q,grip.p)), delta = sub(want,shoulder);
      const actual = add(shoulder,scale(norm(delta),Math.min(.905,Math.hypot(...delta))));
      return {p:actual,q};
    };
    const near = at(outside), far = at(inside);
    console.log("plan",JSON.stringify({h,grip,near,far,reach:dist(inside,shoulder),localShoulder:local(shoulder),
      predictedCentre:local(add(far.p,rot(q,grip.p))),predictedTooth:local(add(far.p,rot(q,add(grip.p,tooth))))}));
    const fire = w.tick;
    trigger = 1; step(); trigger = 0; step();
    move(side,near,54,bodyFor(near.p));
    const begin = w.tick;
    const sample = () => {
      const now = head(), held = moreOf(w).left.thing!;
      const own = (p:Vec3) => rot(qConj(now.q),sub(p,now.p));
      const read = (p:Vec3) => {
        const ratio = (pad:number):Vec3 => [p[0]/(now.halfM[0]+pad),p[1]/(now.halfM[1]+pad),p[2]/(now.halfM[2]+pad)];
        return {p,gate:Math.hypot(...ratio(CLIPPERS_BLADE_M)),bare:Math.hypot(...ratio(0)),
          cell:hairCellOf(ratio(0)),paint:hairAt("Vince","hair",p,now.halfM),patch:vincePatchAt(p,now.halfM)};
      };
      // Supplement the midpoint with the stock 13-by-3 face grid. Count
      // only points inside the bare ellipsoid, and separately the painted subset.
      let inside = 0, painted = 0;
      for (let x=-6;x<=6;x++) for (const y of [-1,0,1]) {
        const point = add(CLIPPERS_FACE_M,[x*CLIPPERS_HALF_EDGE_M/6,y*CLIPPERS_HALF_THICKNESS_M,0]);
        const r = read(own(add(held.p,rot(held.q,point))));
        if (r.bare<=1) { inside++; if (r.paint && r.patch===2) painted++; }
      }
      return {tick:w.tick-1,wrist:moreOf(w).left.real.p,inside,painted,centre:read(own(held.p)),
        tip:read(own(add(held.p,rot(held.q,CLIPPERS_FACE_M)))),head:now.p,mask:w.shop.hair.vinceHairMask};
    };
    const rows = [sample()];
    observe = () => {rows.push(sample());};
    move(side,far,26,bodyFor(far.p));
    const end = w.tick;
    move(side,near,26,bodyFor(near.p));
    observe = () => {};
    trigger = 1; step(); trigger = 0; step(480);
    const uses = night.set.shop.dispatchedEvents().filter(r => r.event.startsWith("use.clippers."));
    const sounds = w.sound.events.filter(r => r.id.startsWith("clip.") || r.id === "G5.06");
    const cut = uses.find(r=>r.event==="use.clippers.hair.vince");
    const hit = rows.find(r=>r.tick===cut?.raisedTick);
    console.log("result",JSON.stringify({begin,end,fire,arm,stride,headTravel,uses,sounds,hit,
      hair:w.shop.hair,lines:[...lines],gestures:[...gestures]}));
    for(const r of rows) console.log("sweep",JSON.stringify(r));
    expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM+1e-6);
    expect(headTravel).toBeLessThanOrEqual(.350001);
    expect(stride).toBeLessThanOrEqual(2.2/config.clock.tickHz+1e-6);
    expect(w.hands.left.holds).toBe(id);
    expect(sounds.filter(s=>s.id==="clip.on").map(s=>s.tick)).toEqual([fire]);
    expect(uses.map(r=>r.event)).toEqual(["use.clippers.hair.vince"]);
    expect(hit!.tick).toBeGreaterThanOrEqual(begin);
    expect(hit!.tick).toBeLessThan(end);
    expect(rows[0].centre.gate).toBeGreaterThan(1);
    expect(hit!.centre.gate).toBeLessThanOrEqual(1);
    expect(hit!.centre.paint).toBe(true);
    expect(hit!.centre.patch).toBe(2);
    expect(dot(sub(hit!.wrist,rows[0].wrist),rot(h.q,[1,0,0]))).toBeGreaterThan(.04);
    expect(rows.some(r=>r.tick<end && r.tip.bare<=1 && r.tip.paint && r.tip.patch===2)).toBe(true);
    expect(w.shop.hair).toMatchObject({vinceHairCut:true,vinceHairMask:2});
    expect(sounds.filter(s=>s.id==="clip.cut" && s.action==="play").map(s=>s.tick)).toEqual([hit!.tick]);
    expect(gestures.has(cut!.dispatchedTick)).toBe(true);
    expect(lines.has(cut!.dispatchedTick)).toBe(true);
},90000);

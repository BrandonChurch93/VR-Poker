// No pose is derived from the drawn bones. Finish the live inputs before
// loading either rig, then independently seek the same recorded states.
import { expect, it } from "vitest";
import { Vector3, type SkinnedMesh } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, stillInputs, type Vec3, type World } from "../../src/core/world";
import { add, clamp01, dist, dot, lerp3, scale, sub, toRoom } from "../../src/hands/math";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { manSolids } from "../../src/scenes/sal/puppet/api";

function clay(w: World) {
  const h = w.hands.right;
  const p = handPoints("right", h.wrist, h.pinch, h.curl, w.hands.more.right.around ?? 0);
  return [
    { id: "wrist", c: h.wrist.p, r: HAND.wristRadius },
    { id: "palm", c: toRoom(h.wrist, HAND.palmCollider), r: HAND.palmRadius },
    ...p.tips.map((c,i) => ({ id: "tip"+i, c, r: HAND.tipRadius })),
    ...p.knuckles.map((c,i) => ({ id: "knuckle"+i, c, r: HAND.knuckleRadius })),
  ];
}

it("a stationary open hand must not be passed through by Donnie guarding his glass", async () => {
  const seed = 1987;
  const n = startNight({ preset: "hand.ante", seed, mode: "live", byHands: true });
  const { engine, set: { shop } } = n, w = engine.world;
  const ready = () => w.game.pending?.actor === "You" && w.game.pending.what === "ante";
  for (let i=0; i<6000 && !ready(); i++) engine.step(1);
  engine.step(45);
  expect(ready()).toBe(true);
  const first = stillInputs(0, config);
  const start = w.tick, close = start+75, open = close+4, still = open+12;
  const k = config.clock.tickHz/config.clock.puppetStepHz;
  const glass = w.things.list.find(t => t.id === "glass.Donnie")!;
  const pinch = add(glass.p, [-.01,.095,.116]);
  const hover = add(glass.p, [.107,.128,.124]);
  const lean: Vec3 = [.14,-.074,-.419];
  const count = shop.dispatchedEvents().length;
  const balances = () => [w.game.view!.potDollars, ...Object.values(w.game.view!.seats).map(s=>s.dollars)];
  const cash = balances(), before = {...w.shop.temper};
  n.setSource(controllerHands(t => {
    const u = clamp01((t-start-9)/55);
    const p = lerp3(first.hands.right.wrist.p, pinch, u);
    p[1] += .335 * Math.min(1,(1-u)/.4) * clamp01((t-start)/9);
    const wrist = lerp3(p, hover, clamp01((t-open)/12));
    return {
      head: {...first.head, p:add(first.head.p,scale(lean,u))},
      left: {grip:{p:sub(first.hands.left.wrist.p,GRIP_TO_WRIST),q:[0,0,0,1]},trigger:0,squeeze:0},
      right: {grip:{p:sub(wrist,GRIP_TO_WRIST),q:[0,0,0,1]},trigger:Number(t>=close && t<open),squeeze:0},
    };
  },first));
  const samples: World[] = [], blocks: unknown[] = [], grabs: unknown[] = [];
  let arm=0, leaned=0, held=0, commands=0, changed=0, maxTravel=0, maxLag=0;
  for (let t=start; t<close+240; t++) {
    engine.step(1);
    const by = sub(w.hands.head.p,first.head.p);
    leaned = Math.max(leaned,dist(w.hands.head.p,first.head.p));
    for (const side of HAND_SIDES) {
      const h=w.hands[side];
      arm=Math.max(arm,dist(h.wrist.p,add(shoulderOf(side,config),by)));
      if (h.holds || !h.tracked) held++;
    }
    commands+=engine.lastInputs!.presses.length+w.hands.moves.filter(m=>m.do!=="thing").length;
    if (!ready() || balances().some((v,i)=>v!==cash[i])) changed++;
    for (const r of w.things.happened) if (r.what==="grabbed") grabs.push([t,r.id,r.on]);
    const m=w.hands.more.right;
    if (t>=still) {
      maxTravel=Math.max(maxTravel,dist(m.real.p,hover));
      maxLag=Math.max(maxLag,m.lag);
      if (m.blockedBy) blocks.push([t,m.blockedBy]);
    }
    if (w.tick>=close-4 && w.tick%k===0) samples.push(structuredClone(w));
  }
  const events=shop.dispatchedEvents().slice(count).map(e=>[e.dispatchedTick,e.event]);
  console.log("LIVE",JSON.stringify({seed,start,close,open,still,end:w.tick,k,pinch,hover,lean,arm,leaned,
    armBound:SLEEVE.upperArmM+SLEEVE.forearmM,leanBound:MOUSE_LEAN.mostM,held,commands,changed,
    cash,endCash:balances(),turn:w.game.pending?.what,events,grabs,before,after:w.shop.temper,blocks,maxTravel,maxLag}));

  for (const tier of ["rough","film"] as const) {
    const seated=await seatThree(tier,true);
    try {
      const man=seated.men.Donnie;
      const at=(name:string)=>man.root.getObjectByName(name)!.getWorldPosition(new Vector3()).toArray() as Vec3;
      // Dominant skin influence, not a bone centre masquerading as skin.
      const patches: {mesh:SkinnedMesh; vertices:[number,string][]}[]=[];
      man.root.traverseVisible(obj=>{
        const mesh=obj as SkinnedMesh;
        if (!mesh.isSkinnedMesh) return;
        const {skinIndex:ix,skinWeight:wt}=mesh.geometry.attributes;
        const vertices:[number,string][]=[];
        for(let i=0;i<ix.count;i++) {
          let j=0;
          for(let b=1;b<4;b++) if(wt.getComponent(i,b)>wt.getComponent(i,j)) j=b;
          const name=mesh.skeleton.bones[ix.getComponent(i,j)]?.name ?? "";
          if (/^(forearm|hand|(?:thumb|index|middle|ring|little|pinky)_\d+)_R$/.test(name)) vertices.push([i,name]);
        }
        if(vertices.length) patches.push({mesh,vertices});
      });
      const rows=samples.map(s=>{
        const tick=s.tick, pose=linePoseAt(s,"Donnie",tick,k);
        const {order}=man.drawAt(s,tick) as {order:string[]};
        man.root.updateMatrixWorld(true);
        const wrist=at("hand_R"), elbow=at("forearm_R"), index=at("index_3_R"), middle=at("middle_1_R");
        const solids=manSolids(s,"Donnie"), hand=solids.find(a=>a.part==="handR")!, arm=solids.find(a=>a.part==="forearmR")!;
        const points=clay(s);
        const gap=(a:Vec3,b:Vec3|null,r:number)=>{
          const d=b?sub(b,a):[0,0,0] as Vec3;
          return Math.min(...points.map(p=>dist(p.c,add(a,scale(d,clamp01(dot(sub(p.c,a),d)/dot(d,d)))))-p.r-r));
        };
        let skin=Infinity, hit:unknown=null;
        const v=new Vector3();
        for(const {mesh,vertices} of patches) {
          if(!mesh.visible) continue;
          for(const [i,bone] of vertices) {
            mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
            const xyz=v.toArray() as Vec3;
            for(const p of points) {
              const g=dist(xyz,p.c)-p.r;
              if(g<skin){skin=g;hit={mesh:mesh.name,i,bone,xyz,p};}
            }
          }
        }
        const line=pose?.id==="glass.donnie" && order.includes("line");
        const m=s.hands.more.right;
        return {tick,line,share:line?pose!.R.share:0,order,skin,hit,wrist,elbow,middle,index,
          apiHand:hand.a,apiElbow:arm.a,handR:hand.radius,armR:arm.radius,
          apiGap:Math.min(gap(hand.a,null,hand.radius),gap(arm.a,arm.b,arm.radius)),
          palmAxis:gap(wrist,middle,0),armAxis:gap(elbow,wrist,0),lag:m.lag,block:m.blockedBy,
          passive:tick>still && s.hands.right.pinch===0 && dist(m.real.p,hover)<1e-6};
      });
      const guard=rows.filter(r=>r.line && r.passive);
      const peak=guard.slice().sort((a,b)=>a.skin-b.skin)[0];
      const released=rows.filter(r=>r.tick>(guard.at(-1)?.tick ?? Infinity) && !r.line);
      console.log("GEOMETRY",JSON.stringify({tier,vertices:patches.map(p=>[p.mesh.name,p.vertices.length]),
        first:guard[0],peak,last:guard.at(-1),released:released[0],
        columns:["tick","line","share","passive","skinGapM","apiGapM","palmAxisGapM","armAxisGapM","lagM","block"],
        rows:rows.map(r=>[r.tick,r.line,r.share,r.passive,r.skin,r.apiGap,r.palmAxis,r.armAxis,r.lag,r.block])}));
      expect.soft(guard.some(r=>r.share===1)).toBe(true);
      expect.soft(released.some(r=>r.skin>0)).toBe(true);
      expect.soft(Number.isFinite(peak?.skin)).toBe(true);
      expect.soft(peak?.skin,tier+" minimum right skin vertex clearance (m)").toBeGreaterThanOrEqual(0);
    } finally {seated.leave();}
  }
  expect(arm).toBeLessThanOrEqual(SLEEVE.upperArmM+SLEEVE.forearmM);
  expect(leaned).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
  expect([held,commands,changed]).toEqual([0,0,0]);
  expect(maxTravel).toBeLessThan(1e-6);
  expect(grabs).toEqual([[close,"glass.Donnie","Donnie"]]);
  expect(events).toEqual([[close,"hands.grab.glass.donnie"]]);
});

// CPU-only probe: like tests/join.oneglass.walk.ts, ask the table to draw
// after seating the built men. In Node the table's instance matrices are
// real but its meshes are placeholders. Pair the rows with the SAME raw
// geometry the browser takes from table_props, never the Node fallback.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as T from "three";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { markStandIn } from "../../src/core/parts";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../../src/core/world";
import { headOf } from "../../src/faces/head";
import { readTheList } from "../../src/sound/testing/listread";
import { builtDonnie } from "../../src/scenes/donnie/built";
import { joinDonnie } from "../../src/scenes/donnie/built/man";
import { DONNIE } from "../../src/scenes/donnie/character";
import { heldBy, holdsGlassAt, mayCarryGlass, sipHomeTicks, type HeldNow } from "../../src/scenes/men/holds";
import { builtSal } from "../../src/scenes/sal/built";
import { joinSal } from "../../src/scenes/sal/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../../src/scenes/sal/built/testing";
import { SAL } from "../../src/scenes/sal/character";
import { ACTIONS, TURN_TO_MAN, TURN_TO_PLAYER } from "../../src/scenes/sal/puppet/actions";
import { system as table } from "../../src/scenes/table";
import { CARD_HELD_SEAT_CODE, disposeTable, PROP_GLB_NAME } from "../../src/scenes/table/draw";
import { salHoldsGlassAt, tiltOf } from "../../src/scenes/table/glass";
import { kindOf } from "../../src/scenes/table/kinds";
import { drawnOnMove } from "../../src/scenes/table/onmove";
import { builtVince } from "../../src/scenes/vince/built";
import { joinVince } from "../../src/scenes/vince/built/man";
import { VINCE } from "../../src/scenes/vince/character";
import { EPS, propSurface, skin } from "./surface";

const MEN = ["Sal","Vince","Donnie"] as const;
type Man = typeof MEN[number];
type Side = "L" | "R";
type Tier = "rough" | "film";
type Kind = "card" | "glass" | "stack" | "roll" | "cigar";
type Read = NonNullable<ReturnType<ReturnType<typeof skin>["measure"]>>;
const clock = clockNumbers();
const k = clock.tickHz / clock.puppetStepHz;
const ctx = (): Ctx => ({ config, clock, random: createRandom(config.seed) });
const byMan = <V>(f: (m: Man) => V) => ({ Sal: f("Sal"), Vince: f("Vince"), Donnie: f("Donnie") });
const noStandIn = (): never => { throw Error("Missing built actor"); };

async function build(tier: Tier) {
  const files: Record<string,string> = {};
  const file = (path: string) => {
    const disk = repoPath("public", path + "." + tier + ".glb");
    files[path] = createHash("sha256").update(readFileSync(disk)).digest("hex");
    return parseGlb(disk);
  };
  const cache = new Map<string,ReturnType<typeof lineOnDisk>>();
  const lines = { get(id?: string | null) {
    if (!id) return null;
    if (!cache.has(id)) cache.set(id,lineOnDisk(id));
    return cache.get(id) ?? null;
  }};
  const load = async (who: Man) => {
    const base = "assets/men/" + who.toLowerCase();
    const b = await file(base + "-body"), h = await file(base + "-head");
    return { config, tier, body:b.scene, animations:b.animations, head:headOf(who,tier,h.scene), lines, stepped:false };
  };
  const men = { Sal:joinSal(await load("Sal")), Vince:joinVince(await load("Vince")), Donnie:joinDonnie(await load("Donnie")) };
  const root = new T.Group();
  const stage = { root, scene:new T.Scene(), camera:new T.PerspectiveCamera(), tier,
    standIn:(id:string,o:T.Object3D) => markStandIn(id,o) } as Stage;
  stage.scene.add(root);
  const c = ctx(), options = { site:"/", standIn:noStandIn };
  const drawers = [
    await builtSal({ ...options, load:async () => men.Sal })(SAL,stage,c),
    await builtVince({ ...options, load:async () => men.Vince })(VINCE,stage,c),
    await builtDonnie({ ...options, load:async () => men.Donnie })(DONNIE,stage,c),
  ];
  await table.build!(stage,c);
  const glb = await file("models/table/table_props");
  function geometry(kind: Exclude<Kind,"cigar">) {
    const node = glb.scene.getObjectByName(PROP_GLB_NAME[kind].replaceAll(".",""));
    if (!(node instanceof T.Mesh) || node instanceof T.SkinnedMesh || node.morphTargetInfluences?.length)
      throw Error("Expected static prop geometry: " + kind);
    return propSurface(node.geometry);
  }
  // Sal's hand carries the entire rigid cigar, not just its first material.
  // On film the parent is a Group; on rough it is itself a Mesh.
  const own = men.Sal.head.own!.node;
  own.updateWorldMatrix(true,true);
  const cigar = { triangles:[] as ReturnType<typeof propSurface>["triangles"], bounds:new T.Box3() };
  const toCigar = own.matrixWorld.clone().invert();
  own.traverseVisible(o => {
    if (!(o instanceof T.Mesh)) return;
    if (o instanceof T.SkinnedMesh || o.morphTargetInfluences?.length) throw Error("Nonrigid cigar");
    const g = o.geometry.clone().applyMatrix4(toCigar.clone().multiply(o.matrixWorld));
    const part = propSurface(g);
    cigar.bounds.union(part.bounds);
    for (const face of part.triangles) cigar.triangles.push({ ...face, face:cigar.triangles.length });
    g.dispose();
  });
  if (!cigar.triangles.length) throw Error("Missing cigar");
  const props = { card:geometry("card"), glass:geometry("glass"), stack:geometry("stack"), roll:geometry("roll"), cigar };
  const hands = byMan(m => ({ L:skin(men[m].root,"L"), R:skin(men[m].root,"R") }));
  const summary = {
    tier, files, skin:byMan(m => ({ L:hands[m].L.summary, R:hands[m].R.summary })),
    propTriangles:Object.fromEntries(Object.entries(props).map(([name,p]) => [name,p.triangles.length])),
    cardThicknessMm:props.card.bounds.max.y - props.card.bounds.min.y,
  };
  const close = () => { disposeTable(); for (const d of drawers) d.dispose?.(); };
  return { men, root, props, hands, summary, close };
}

interface Sample {
  tick:number; action:string; variant:number; name:string; step:number;
  id:string; move?:string; crossing:Read;
}
interface Row {
  man:Man; side:Side; kind:Kind; role:string;
  pairs:number; crossingPairs:number; bothFacesPairs:number; first?:Sample; through?:Sample;
  pad?:{ ticks:number; belowZero:number; aboveThree:number; minMm:number; maxMm:number };
}

function observe(scene: Awaited<ReturnType<typeof build>>, seed:number) {
  const { root, men, props, hands, summary } = scene;
  const rows = new Map<string,Row>();
  const clips = byMan(() => new Set<string>());
  let ticks = 0, crossingTicks = 0, bothFacesTicks = 0;
  const matrix = new T.Matrix4();
  function frame(world:World) {
    const tick = world.tick;
    const f:FrameInfo = { tick, seed, tier:summary.tier, shutter:0, next:null, frame:0, diagnostic:"none", captions:false };
    const sal = men.Sal.drawAt(world,tick);
    const now:Record<Man,HeldNow> = { Sal:sal.now, Vince:men.Vince.drawAt(world,tick).now, Donnie:men.Donnie.drawAt(world,tick).now };
    for (const m of MEN) if (now[m].as === "PLAYS") clips[m].add(now[m].name);
    table.draw!(world,f);
    root.updateMatrixWorld(true);
    const posed = new Set<string>();
    const nearest = new Map<Row,number>();
    let cross = false, through = false;
    const check = (m:Man, side:Side, kind:Kind, id:string, role:string, transform:T.Matrix4, move?:string) => {
      const key = [m,side,role,kind].join("/");
      const r:Row = rows.get(key) ?? { man:m, side, kind, role, pairs:0, crossingPairs:0, bothFacesPairs:0 };
      rows.set(key,r);
      const hand = hands[m][side];
      if (!posed.has(m+side)) { hand.pose(); posed.add(m+side); }
      r.pairs++;
      if (role === "fan" || role === "carry") {
        const d = hand.nearestPad(transform,kindOf(kind).size,kind === "glass");
        nearest.set(r,Math.min(nearest.get(r) ?? Infinity,d));
      }
      const crossing = hand.measure(props[kind],transform,kind === "card");
      if (!crossing) return;
      cross = true; r.crossingPairs++;
      const { name, step } = now[m], { action, variant } = world.men[m];
      const sample = { tick, action, variant, name, step, id, move, crossing };
      r.first ??= sample;
      if (crossing.opposite) {
        through = true; r.bothFacesPairs++;
        r.through ??= sample;
      }
    };
    const things = new Map(world.things.list.map(t => [t.id,t]));
    for (const kind of ["card","glass","stack","roll"] as const) {
      const mesh = root.getObjectByName("every " + kind) as T.InstancedMesh | undefined;
      if (!mesh && kind === "roll") continue;
      if (!mesh?.isInstancedMesh || mesh.userData.rows.length !== mesh.count) throw Error("Invalid table rows: " + kind);
      for (let i = 0; i < mesh.count; i++) {
        const id:string = mesh.userData.rows[i], t = things.get(id);
        if (!t || t.kind !== kind) throw Error("Mismatched table instance: " + id);
        const pose = () => { mesh.getMatrixAt(i,matrix); return matrix.premultiply(mesh.matrixWorld); };
        if (kind === "glass") {
          const m = MEN.find(m => id === "glass." + m);
          if (!m || t.where !== "table" || t.data.on !== "felt" || tiltOf(t) >= 0.25 ||
              !mayCarryGlass(world.men[m],tick,sipHomeTicks(m))) continue;
          const steps = men[m].clips.get(now[m].name)?.steps;
          if (m === "Sal" ? salHoldsGlassAt(now[m],steps) : holdsGlassAt(m,now[m],steps))
            check(m,m === "Sal" ? "L" : heldBy(m)!.glassHand,kind,id,"carry",pose());
          continue;
        }
        if (kind === "card") {
          const code = mesh.userData.cardHeldSeats[i];
          const m = MEN.find(m => code === CARD_HELD_SEAT_CODE[m]);
          if (m) { check(m,"L",kind,id,"fan",pose()); continue; }
        }
        const m = MEN.find(m => t.data.mvSeat === m);
        if (!m || t.heldBy !== null) continue;
        const on = drawnOnMove(world,t,tick);
        if (!on || on.hidden || on.part !== "rides") continue;
        // The giver names the actor, not always a side. Both hands are
        // tested; never infer the carrying side from the nearest fingers.
        for (const side of ["L","R"] as const) check(m,side,kind,id,"rides",pose(),String(t.data.mvKind));
      }
    }
    if (sal.cigar === "L" || sal.cigar === "R") {
      const node = men.Sal.head.own!.node;
      if (node.visible) check("Sal",sal.cigar,"cigar",node.name,"hand",node.matrixWorld);
    }
    // A fan is one grip; take the nearest pad over all of its held cards.
    for (const [r,d] of nearest) {
      const p = r.pad ??= { ticks:0, belowZero:0, aboveThree:0, minMm:Infinity, maxMm:-Infinity };
      p.ticks++; p.minMm = Math.min(p.minMm,d); p.maxMm = Math.max(p.maxMm,d);
      if (d < 0) p.belowZero++;
      if (d > 3) p.aboveThree++;
    }
    ticks++;
    if (cross) crossingTicks++;
    if (through) bothFacesTicks++;
  }
  const report = () => ({ ticks, crossingTicks, bothFacesTicks,
    playedClips:byMan(m => clips[m].size), rows:[...rows.values()] });
  return { frame, report };
}

// A bench, not a claim that the game deals this state. A five-card fan
// apiece; all three actors get the same action and variant, as in the
// carryglass fixture. Include every tick of the longest selected clip.
const actions = config.acting.frequentActions.map(a =>
  a === "look at another man" ? TURN_TO_MAN : a === "look at the player" ? TURN_TO_PLAYER : a);

function variants(scene:Awaited<ReturnType<typeof build>>, seed:number, names:readonly string[]) {
  const read = observe(scene,seed);
  const cases = [];
  for (const action of names) {
    for (let variant = 0; variant < (ACTIONS[action].byArgs ?? ACTIONS[action].variants); variant++) {
      const w = emptyWorld(config,seed);
      table.init!(w,ctx());
      const deck = w.things.list.filter(t => t.kind === "card");
      if (deck.length < 15) throw Error("Missing deck");
      const since = clock.tickHz;
      for (const m of MEN) {
        Object.assign(w.men[m],{ action, variant, actionSince:since, actionUntil:Number.MAX_SAFE_INTEGER });
        for (let slot = 0; slot < 5; slot++) {
          const t = deck.pop()!;
          t.where = "man";
          Object.assign(t.data,{ seat:m, spot:"fan", slot, fanUp:undefined });
        }
      }
      w.tick = since;
      const selected = byMan(m => {
        const now = scene.men[m].drawAt(w,since).now;
        return { name:now.name, as:now.as, steps:scene.men[m].clips.get(now.name)?.steps ?? 0 };
      });
      const length = Math.max(1,...MEN.map(m => selected[m].steps)) * k;
      for (const m of MEN) w.men[m].actionUntil = since + length;
      const before = read.report();
      for (let i = 0; i < length; i++) { w.tick = since + i; read.frame(w); }
      const after = read.report();
      cases.push({ action, variant, length, selected, crossingTicks:after.crossingTicks - before.crossingTicks });
    }
  }
  return { cases, ...read.report() };
}

export async function probe(tier:Tier, seed:number, nightTicks:number, names:readonly string[] = actions) {
  const list = await readTheList();
  const scene = await build(tier);
  try {
    const night = startNight({ preset:"night.first", mode:"capture", autoplay:true, seed });
    const live = observe(scene,seed);
    const world = night.engine.world as World;
    for (let i = 0; i < nightTicks && !world.game.over; i++) { night.engine.step(1); live.frame(world); }
    const autoplay = { seed, list:list.said, lastTick:world.tick, over:world.game.over, ...live.report() };
    const bench = variants(scene,seed,names);
    return { ...scene.summary, autoplay, bench };
  } finally { scene.close(); }
}

export function result(runs:Awaited<ReturnType<typeof probe>>[]) {
  const fail = runs.some(r => r.autoplay.crossingTicks || r.bench.crossingTicks);
  return {
    status:fail ? "FAIL" : "NOT MEASURED",
    coverage:"PARTIAL", tickHz:clock.tickHz, puppetStepHz:clock.puppetStepHz,
    rule:"kit/14-FACES §9: strict transverse mesh crossings only; no inference of a pass from their absence",
    units:"prop-local mm; chord is intersection length, not penetration depth. bothFaces = same hand triangle pierces both card faces",
    pad:"B621/B651 diagnostic only: nearest distal vertex across one held fan or glass per tick, 0–3 mm outside kindOf box/solid cylinder, negative inside. Not the GLB crossing rule.",
    resolutionMm:EPS,
    counts:"pairs = hand × visible held instance × tick; crossingTicks = any crossing in a tick; fan L, carried glass per table, Sal hand cigar, both hands for actor rides",
    missing:"Not all seeds, clips, transitions, shop interactions, held items, mixed wrist faces, containment or between-tick sweeps. Bench is a forced five-card state, not a live hand.",
    runs,
  };
}

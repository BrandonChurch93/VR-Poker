// B13909: gestures adapted from hands.mouse-beer; no fixture edits or calls into the table.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3, SpokenLine } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
beforeAll(async () => { console.log((await readTheList()).said); });
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const SIDES = ["left", "right"] as const;


it("sealed case take and opener pop before the first deal", () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode:"live", byHands:true, autoplay:false });
  const w = night.engine.world, world = w;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  night.setSource(mouse);

  while (w.tick < 7200 && w.game.pending?.actor !== "You") night.engine.step(1);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  const wager = () => JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.seats.You.dollars,w.game.view!.potDollars]);
  const before = wager();
  const cues: [string,string,number][] = [], told: [string,number|undefined,number][] = [], lines: SpokenLine[] = [];
  function step(ticks:number) {
    for(let i=0;i<ticks;i++) {
      const t=w.tick;
      night.engine.step(1);
      if(wager()!==before || w.game.happenings.some(h=>h.kind==="move" && h.seat==="You")) throw Error("wager "+t);
      for(const h of w.things.happened) if(h.what==="activity" && h.cue?.startsWith("beer.")) cues.push([h.cue,h.id,t]);
      for(const e of w.game.happenings) if(e.kind==="thing_done" && e.name.startsWith("beer.")) told.push([e.name,e.happenedTick,t]);
      for(const l of w.talk.started) if(l.lineId.startsWith("C4.")) lines.push(l);
    }
  }
  let x = 0;
  let y = -0.2;
  const to = (sx: number, sy: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((sx - x0) * i) / ticks;
      y = y0 + ((sy - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const on = (p: Readonly<Vec3>): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    return !!s && Math.abs(s[0]) < 0.85 && Math.abs(s[1]) < 0.85;
  };
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (p: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    to(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const tap = (what: MouseDo, after: number) => {
    key(what, true);
    step(2);
    key(what, false);
    step(after);
  };
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const looking = (): boolean => (mouse.save() as { s?: { looking?: boolean } }).s?.looking === true;
  /** One look: a drag on empty space, by `by` across and `dy` up the picture. */
  const look = (by: number, dy: number): boolean => {
    const ys = dy < 0 ? [0.95, 0.9, 0.8] : dy > 0 ? [0.0, 0.1, -0.1] : [0.9, 0.95, 0.8];
    const xs = [-by / 2 - 0.1, -by / 2, -by / 2 + 0.1];
    for (let k = 0; k < 3; k++) {
      to(xs[k]!, ys[k]!, 20);
      step(5);
      down();
      step(2);
      if (!looking()) {
        up();
        step(20);
        continue;
      }
      to(xs[k]! + by, ys[k]! + dy, 40);
      step(5);
      up();
      step(20);
      return true;
    }
    return false;
  };
  /** He looks until the place is in the picture; the looks it took. */
  const see = (p: Readonly<Vec3>): number => {
    let n = 0;
    while (n < 6 && !on(p)) {
      const s = mouse.screenOf([p[0], p[1], p[2]]);
      if (!s) break;
      if (!look(s[0] > 0.85 ? 0.75 : s[0] < -0.85 ? -0.75 : 0, s[1] < -0.85 ? -0.5 : s[1] > 0.85 ? 0.5 : 0)) break;
      n++;
    }
    return n;
  };
  /** The thing in the hand is carried to a place: straight there where it is in the picture, else left where it is (Tab), looked to, and followed again. */
  const bring = (p: Vec3) => {
    if (!on(p)) {
      tap("switch", 10);
      up();
      step(20);
      see(p);
      tap("switch", 10);
      down();
      step(10);
    }
    expect(point(p, 60), "the place is in the picture").toBe(true);
    step(60);
  };
  /** A press on a thing with a lean to it (E), held: the hand that has it after `ticks`, or null. */
  const take = (t: Thing, ticks = 150): HandSide | null => {
    see(t.p);
    expect(point(t.p, 24), `${t.kind} is in the picture`).toBe(true);
    step(10);
    key("lean", true);
    step(60);
    point(t.p, 10);
    step(5);
    down();
    step(ticks);
    return world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
  };
  const kinds = (k: string): Thing[] => world.things.list.filter((t) => t.kind === k && t.where !== "away");

  const n = {tap,see,point,down,up,kinds,key,bring,take};
  const crate = kinds("beer_case")[0]!, opener=kinds("bottle_opener")[0]!;
  const feltY = tablePort.layout(w).feltY;
  console.log("prompt",w.tick,before);
  try {
    // 1. the left hand (Tab); the pointer on the beers in the near half of the open top; a lean; the press, held
    n.tap("switch", 10);
    const half = tablePort.shape(w, crate.id)!.halfHeight;
    const toSeat = Math.hypot(seatHead[0] - crate.p[0], seatHead[2] - crate.p[2]);
    const top: Vec3 = [crate.p[0] + ((seatHead[0] - crate.p[0]) / toSeat) * 0.07, crate.p[1] + half, crate.p[2] + ((seatHead[2] - crate.p[2]) / toSeat) * 0.07];
    n.see(top);
    expect(n.point(top, 24), "the case's top is in the picture").toBe(true);
    step(10);
    // NOT LEANING: the case is past the arm of the seated shoulder; the press does nothing (no beer, no case in a hand)
    const crateAt: Vec3 = [crate.p[0], crate.p[1], crate.p[2]];
    n.down();
    step(120);
    n.up();
    step(30);
    expect(n.kinds("beer_bottle").length, "no beer without the lean").toBe(0);
    expect(w.hands.left.holds ?? w.hands.right.holds, "nothing in a hand without the lean").toBeNull();
    expect(dist(crate.p, crateAt), "the case has not moved").toBeLessThan(1e-6);
    expect([cues,told,lines]).toEqual([[],[],[]]);
    console.log("near miss",w.tick);
    /** Leaning (E) with the pointer on the beers, the press held: the hand a new beer is in, and the ticks from the press. */
    const outOfCase = (): { hand: HandSide | null; ticks: number; beer: Thing | undefined } => {
      const had = new Set(n.kinds("beer_bottle").map((t) => t.id));
      n.see(top);
      expect(n.point(top, 24), "the case's top is in the picture").toBe(true);
      step(10);
      n.key("lean", true);
      step(60);
      n.point(top, 10);
      step(5);
      const from = w.tick;
      n.down();
      let got: HandSide | null = null;
      for (let i = 0; i < 240 && got === null; i++) {
        step(1);
        for (const sd of SIDES) if (w.hands[sd].holds !== null && !had.has(w.hands[sd].holds!) && w.things.list.find((t) => t.id === w.hands[sd].holds)?.kind === "beer_bottle") got = sd;
      }
      return { hand: got, ticks: w.tick - from, beer: n.kinds("beer_bottle").find((t) => !had.has(t.id)) };
    };
    const first = outOfCase();
    const hand = first.hand;
    expect(hand, "a beer is in his hand within 240 ticks of the press").toBe("left");
    expect(first.ticks).toBeLessThanOrEqual(240);
    const beer = first.beer!;
    expect(beer.data.sealed, "its cap is on").toBe(true);

    step(40);
    // 2. sat back; carried over the felt and stood there
    n.key("lean", false);
    step(60);
    n.bring([-0.15, feltY, 0.38]);
    n.up();
    step(120);
    expect(beer.where, "the beer is on the table").toBe("table");
    expect(rot(beer.q, [0, 1, 0])[1], "it stands").toBeGreaterThan(0.99);
    expect(beer.data.sealed, "still sealed").toBe(true);

    // 3. the opener off the crate (a lean), sat back, the pointer on the beer: the cap is popped
    const opHand = n.take(opener);
    expect(opHand, "the opener is in a hand").not.toBeNull();
    n.key("lean", false);
    step(60);
    if (!n.point(beer.p, 40)) {
      // (left where it is by Tab, looked to, followed again)
      n.tap("switch", 10);
      n.up();
      step(20);
      n.see(beer.p);
      n.tap("switch", 10);
      n.down();
      step(10);
      expect(n.point(beer.p, 40), "the beer is in the picture").toBe(true);
    }

    step(600);
    expect(beer.data.sealed).toBe(false);
    expect(beer.data.from).toBe(crate.id);
    expect(w.hands[opHand!].holds).toBe(opener.id);
    expect(cues).toEqual([["beer.take",beer.id,beer.data.takenTick],["beer.pop",beer.id,beer.data.poppedTick]]);
    expect(told).toEqual(cues.map(([cue,,t])=>[cue,t,t]));
    expect(lines.map(l=>[l.lineId,l.speaker,l.momentId,l.setOffTick])).toEqual([
      ["C4.03","Sal","C4.m01",beer.data.takenTick],["C4.05","Donnie","C4.m03",beer.data.poppedTick]]);
    for(const l of lines) expect(l.startTick).toBeGreaterThanOrEqual(l.setOffTick!);
  } finally {
    console.log(JSON.stringify({tick:w.tick,wager:wager(),cues,told,lines:lines.map(l=>[l.lineId,l.speaker,l.momentId,l.setOffTick,l.startTick])}));
  }
},90000);

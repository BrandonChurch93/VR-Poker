// kit/09 #2, kit/11 §3. Exercise the turn reader, not just the talk hook.
// A fast caller can pick up the next ten during the deal but only releases
// it when the table asks for the money. Space performs the mouse-hand knock.
import { beforeAll, expect, it } from "vitest";
import { nightKeeper, type NightKeeper } from "../../src/capture/remember";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3 } from "../../src/core/world";
import type { GameEvent, TurnStarted } from "../../src/game/events";
import { sub } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { cardsAt } from "../../src/scenes/table/cards";
import { isPastLineOf, moneyOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

function play(keeper: NightKeeper, seed: number, pace: "early" | "underway" | "wait", price: number) {
  const fast = pace !== "wait";
  const memory = keeper.start(), first = !memory.nightsPlayed;
  const night = startNight({ preset: "night.first", memory, seed, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(aim, from),
  });
  night.setSource(mouse);
  const inputs: [number, MouseEvent][] = [], reads: [number, string][] = [];
  const events: GameEvent[] = [], turns: TurnStarted[] = [], lines: SpokenLine[] = [];
  const presses: string[] = [];
  const view = () => w.game.view!;
  function step(ticks: number, done = () => false) {
    for (let i = 0; i < ticks && !done(); ++i) {
      const t = w.tick;
      night.engine.step(1);
      if (w.mode !== "live" || w.hands.autoplay || night.engine.lastInputs!.presses.some(p => p.startsWith("move:")))
        throw Error("not manual live play at " + t);
      if (Object.values(view().seats).reduce((a, s) => a + s.dollars, view().potDollars) !== 800)
        throw Error("cash mismatch at " + t);
      presses.push(...w.hands.presses);
      for (const m of w.hands.moves) reads.push([t, m.do]);
      for (const e of w.game.happenings) {
        if (("seat" in e && e.seat === "You") || e.kind === "hand_ended" || e.kind === "move_refused" ||
            e.kind === "night_started" || e.kind === "player_left") events.push(e);
        if (e.kind === "turn_started" && e.seat === "You") turns.push(e);
      }
      for (const l of w.talk.started) {
        lines.push(l);
        if (!/^(E2|A3)\./.test(l.lineId)) continue;
        expect(l.startTick).toBe(t);
        expect(l.notLoaded).not.toBe(true);
        expect(w.talk.speaking.some(s => s.lineId === l.lineId)).toBe(true);
        const plays = w.sound.events.filter(s => s.action === "play" && s.id === l.lineId && s.tick === t);
        expect(plays).toHaveLength(1);
        expect(plays[0].silent).not.toBe(true);
      }
    }
  }
  function until(done: () => boolean, limit = 12000) {
    step(limit, done);
    expect(done(), JSON.stringify([w.tick, w.game.pending, reads, presses])).toBe(true);
  }
  function send(e: MouseEvent) {
    inputs.push([w.tick, e]); mouse.push(w.tick, e);
  }
  function tap(code: string) {
    send({ type: "key", code, down: true }); step(2);
    send({ type: "key", code, down: false }); step(12);
  }
  function point(p: Vec3, ticks: number) {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    send({ type: "move", x, y }); step(ticks);
  }
  function ready(ten: boolean) {
    const side = ten ? "left" : "right";
    if (mouse.active() !== side) tap("Tab");
    const pick = ten ? moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" &&
      !t.data.path && !isPastLineOf("You", [t.p[0], t.p[2]]))
      .sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0])[0] :
      // The fan's grip plate is 5 cm behind the cards and outside room.v1.
      { id: "fan.You", p: cardsAt(w.things, "row", "You")[2].p };
    point(pick.p, 32);
    send({ type: "down" });
    until(() => w.hands[side].holds === pick.id, 160);
    step(45);
    point([ten ? -.065 : 0, config.seat.tableHeightM, ten ? .074 : .06], 96);
    expect(w.hands[side].holds).toBe(pick.id);
  }
  function commit(read: string) {
    const n = reads.length;
    if (read === "knock") {
      send({ type: "move", x: 0, y: .8 }); step(18); tap("Space");
    } else send({ type: "up" });
    until(() => reads.length > n, 600);
    expect(reads.slice(n).map(r => r[1])).toEqual([read]);
  }
  const mine = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const call = (l: SpokenLine) => l.momentId?.startsWith("A3.") || /^E2\.0[23]$/.test(l.lineId);
  const prompt = (t: TurnStarted) => lines.filter(l => l.setOffTick === t.tick && call(l));
  const target = () => turns.filter(t => t.toCallStacks === price && (!price || t.round === "before_draw"));
  const drops = () => night.set.talk.talk()!.takeNotes().filter(n => n.note.includes("the turn it calls is over"));
  let dismissed: ReturnType<typeof drops> = [];
  try {
    for (let hand = 1; hand <= 10; hand++) {
      until(() => mine("ante"));
      step(90); ready(true); commit("push_stacks");
      const prepared = hand === 1 && fast && price === 1;
      if (prepared) { step(60); ready(true); }
      until(() => mine("turn"));
      const turn = turns.at(-1)!;
      expect(turn).toMatchObject({ hand, round: "before_draw" });
      if (hand === 1) expect(turn.toCallStacks).toBe(price);
      if (hand === 1 && fast) {
        commit(prepared ? "push_stacks" : "knock");
      } else {
        until(() => prompt(turn).length > 0, 1200);
        until(() => w.tick > prompt(turn)[0].endTick, 1200);
        // Once the first draw is covered, fold each later deal after hearing
        // its prompt. Don't control what the men draw or the price they set.
        if (hand > 1) { ready(false); commit("cards_past_line"); }
        else if (turn.toCallStacks === 1) { ready(true); commit("push_stacks"); }
        else if (!turn.toCallStacks) commit("knock");
        else { ready(false); commit("cards_past_line"); }
      }
      until(() => w.game.pending?.actor === "You");
      if (mine("draw")) {
        step(420); commit("knock");
        until(() => mine("turn"));
      }
      if (mine("turn")) {
        const next = turns.at(-1)!;
        until(() => prompt(next).length > 0, 1200);
        until(() => w.tick > prompt(next)[0].endTick, 1200);
        ready(false); commit("cards_past_line");
      }
      until(() => mine("ante"));
      if (target().length >= (fast ? 2 : 1)) break;
    }
    step(100);
    tap("KeyW"); tap("KeyH"); step(180);
    send({ type: "key", code: "KeyL", down: true });
    until(() => presses.includes("watch.leave"), 300);
    send({ type: "key", code: "KeyL", down: false });
    until(() => w.game.over);
    expect(keeper.keep(w)).toBe(true);
    expect(keeper.kept()).toBe("page");
    dismissed = drops();
    expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
    expect(target().length).toBeGreaterThanOrEqual(fast ? 2 : 1);
    const expected = price ? "E2.03" : "E2.02";
    const teaching = price ? "E2.m03" : "E2.m02", ordinary = price ? "A3.m02" : "A3.m01";
    const moves = events.filter(e => e.kind === "move");
    expect(moves[0]).toMatchObject({ move: price ? "call" : "check", stacks: price, round: "before_draw" });
    expect(dismissed.map(n => [n.tick, n.moment])).toEqual(pace === "early" ? [[moves[0].tick, teaching]] : []);
    for (const l of lines.filter(call)) {
      const t = turns.find(t => t.tick === l.setOffTick)!;
      expect(t).toBeDefined();
      expect(l.startTick).toBeGreaterThanOrEqual(t.tick);
      expect(l.startTick).toBeLessThan(moves.find(m => m.tick >= t.tick)!.tick);
      expect(l.cutTick).toBeNull();
      if (l.lineId === "E2.03") expect(t).toMatchObject({ round: "before_draw", toCallStacks: 1 });
      if (l.lineId === "E2.02") expect(t.toCallStacks).toBe(0);
    }
    expect(prompt(target()[0]).map(l => l.momentId)).toEqual(pace === "early" ? [] : [first ? teaching : ordinary]);
    if (fast) expect(prompt(target()[1]).map(l => l.momentId)).toEqual([pace === "early" ? teaching : ordinary]);
    if (pace === "underway") expect(moves[0].tick).toBeLessThan(prompt(target()[0])[0].endTick);
    if (pace === "wait") expect(moves[0].tick).toBeGreaterThan(prompt(target()[0])[0].endTick);
    const learned = lines.filter(l => l.lineId.startsWith("E2.")).map(l => l.lineId);
    if (first) {
      expect(new Set(learned).size).toBe(learned.length);
      expect(learned).toEqual(expect.arrayContaining(["E2.01", expected, "E2.04", "E2.05"]));
    } else expect(learned).toEqual([]);
  } finally {
    console.log(JSON.stringify({ seed, price, pace, night: memory.nightsPlayed + 1, tick: w.tick, inputs, reads, presses, events,
      dismissed: [...dismissed, ...drops()],
      starts: lines.map(l => [l.lineId, l.setOffTick, l.startTick, l.endTick, l.cutTick]),
      sound: w.sound.events.filter(e => /^(E2|A3)\./.test(e.id)).map(e => [e.id, e.tick, e.action, !!e.silent]) }));
  }
}

// Same first-tick release of the ten, opposite sides of the boundary:
// Donnie's longer bet on 67, shorter bet on 1060.
it.each([{ seed: 1987, price: 0 }, { seed: 1060, price: 1 }, { seed: 67, price: 1 }])(
  "mouse seed $seed: immediate answer then wait", ({ seed, price }) => {
    play(nightKeeper("live", () => null), seed, seed === 1060 ? "underway" : "early", price);
  }, 180_000);
it.each([{ seed: 1987, price: 0 }, { seed: 1060, price: 1 }])(
  "mouse seed $seed: wait both nights", ({ seed, price }) => {
    const keeper = nightKeeper("live", () => null);
    play(keeper, seed, "wait", price);
    expect(keeper.kept()).toBe("page");
    play(keeper, seed, "wait", price);
  }, 180_000);

// A NIGHT PLAYED BY THE REAL MOUSE, FOR THE TABLE'S POUR ROWS (the lead's B8113, B8124: "a small test-only
// real-input pour sequence or helper ... using the hands owner's controls"). Test-only. Nothing here writes a
// hand, a thing or the table: only events of the page are pushed into the hands' mouse source
// (src/hands/sources/mouse.ts: pointer moves, the button, the wheel, and the keys of src/hands/mouse-keys.json:
// F turns the held thing to him, T held tips it, E held leans him), as tests/hands.sip.test.ts does.
// Every event pushed is kept with its tick (`sent`), so a sequence can be handed on and replayed (`replay`).
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, Vec3, World } from "../src/core/world";
import { mouseHands, mouseKeys, type MouseDo, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { wetSpotsOf } from "../src/scenes/table/pour";

export const hz = config.clock.tickHz;
export interface Sent { tick: number; event: MouseEvent }
export interface Wet { x: number; z: number; litres: number; on: string; from: string }
type Row = World["things"]["happened"][number];

/** The night at the player's first turn (seed 2 unless given), the mouse its hands. */
export const mouseNight = (seed = 2) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  const start = world.tick;
  const sent: Sent[] = [];
  const rows: { tick: number; h: Row }[] = [];
  const thing = (id: string): Thing => world.things.list.find((t) => t && t.id === id)!;
  const push = (event: MouseEvent): void => {
    sent.push({ tick: world.tick - start, event });
    mouse.push(world.tick, event);
  };
  const run = (n = 1): void => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      for (const h of world.things.happened) rows.push({ tick: world.tick, h });
    }
  };
  let x = 0;
  let y = -0.2;
  /** The pointer goes to where `point` of the room is in the picture, a straight line over `ticks` ticks. */
  const to = (point: Vec3, ticks: number): boolean => {
    const s = mouse.screenOf(point);
    if (!s) return false;
    const [x0, y0] = [x, y];
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      push({ type: "move", x, y });
      run(1);
    }
    return true;
  };
  /** The pointer goes to (sx, sy) of the picture (each -1 to 1), a straight line over `ticks` ticks. */
  const screen = (sx: number, sy: number, ticks: number): void => {
    const [x0, y0] = [x, y];
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((sx - x0) * i) / ticks;
      y = y0 + ((sy - y0) * i) / ticks;
      push({ type: "move", x, y });
      run(1);
    }
  };
  /** A drag on empty space: the pointer to `from` of the picture, the button down, to `to`, the button up. He looks around. */
  const look = (from: readonly [number, number], to2: readonly [number, number], ticks = 30): void => {
    screen(from[0], from[1], 12);
    run(4);
    push({ type: "down" });
    run(2);
    screen(to2[0], to2[1], ticks);
    run(2);
    push({ type: "up" });
    run(20);
  };
  const code = (d: MouseDo): string => mouseKeys.keys.find((k) => k.do === d)!.codes[0]!;
  const key = (d: MouseDo, down: boolean): void => push({ type: "key", code: code(d), down });
  const holds = (): string | null => world.hands.right.holds ?? world.hands.left.holds;
  /** The pointer on a thing, E held if it is past the arm, the button pressed and kept down: it is in the hand. */
  const take = (id: string, lean: boolean): boolean => {
    to(thing(id).p, 24);
    run(10);
    if (lean) {
      key("lean", true);
      run(hz);
      to(thing(id).p, 18);
      run(10);
    }
    push({ type: "down" });
    for (let i = 0; i < 150 && holds() !== id; i++) run(1);
    run(20);
    if (lean) key("lean", false);
    run(90);
    return holds() === id;
  };
  /** F tapped: the held thing is turned to him. */
  const turn = (): void => {
    key("turn", true);
    run(2);
    key("turn", false);
    run(90);
  };
  /** T held until `until` says so (asked after each tick) or `most` ticks, then let go and `after` ticks more. The ticks it was held. */
  const tip = (until: () => boolean, most: number, after = 90): number => {
    key("tip", true);
    let held = 0;
    while (held < most && !until()) {
      run(1);
      held += 1;
    }
    key("tip", false);
    run(after);
    return held;
  };
  const wets = (): Wet[] => {
    const w: Wet[] = [];
    wetSpotsOf(world.things, (wx, _y, wz, litres, _t, on, from) => w.push({ x: wx, z: wz, litres, on, from: from.id }));
    return w;
  };
  const acts = (cue?: string, from = 0) => rows.filter((r) => r.tick > from && r.h.what === "activity" && (cue === undefined || r.h.cue === cue));
  return { engine, world, mouse, start, sent, rows, thing, push, run, to, screen, look, key, take, turn, tip, wets, acts, holds };
};
export type MouseNight = ReturnType<typeof mouseNight>;

/** The events of a night, pushed again into another night's mouse at the same ticks from its start. */
export const replay = (n: MouseNight, sent: readonly Sent[]): void => {
  let i = 0;
  const last = sent.length ? sent[sent.length - 1]!.tick : 0;
  while (n.world.tick - n.start <= last) {
    while (i < sent.length && sent[i]!.tick === n.world.tick - n.start) n.mouse.push(n.world.tick, sent[i++]!.event);
    n.run(1);
  }
};

/** A sequence in words and numbers, for a hand-over: runs of pointer moves are one line each. */
export const tell = (sent: readonly Sent[]): string[] => {
  const out: string[] = [];
  for (let i = 0; i < sent.length; i++) {
    const { tick, event } = sent[i]!;
    if (event.type === "move") {
      let j = i;
      while (j + 1 < sent.length && sent[j + 1]!.event.type === "move" && sent[j + 1]!.tick === sent[j]!.tick + 1) j++;
      const end = sent[j]!.event as { x: number; y: number };
      out.push(`+${tick}..+${sent[j]!.tick} pointer to (${end.x.toFixed(3)}, ${end.y.toFixed(3)})`);
      i = j;
    } else if (event.type === "key") out.push(`+${tick} ${event.code} ${event.down ? "down" : "up"}`);
    else if (event.type === "wheel") out.push(`+${tick} wheel ${event.dy}`);
    else out.push(`+${tick} button ${event.type}`);
  }
  return out;
};

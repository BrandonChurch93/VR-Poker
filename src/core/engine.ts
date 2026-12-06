// The engine: one loop for every mode (kit/05-ARCHITECTURE.md, Modes and Determinism; src/core/CONTRACT.md).
// It owns the world and steps the systems, in the fixed order, one tick at a time. Whoever calls step()
// decides when: live play from real time in whole ticks (at most clock.maxCatchUpTicks for a drawn frame),
// a capture from the frame index, a test by itself. The engine never reads a clock and never draws.
import { clockNumbers, config as showcase, type ShowcaseConfig } from "./config";
import { createRandom } from "./random";
import { TickClock, type ClockNumbers } from "./tick";
import { SYSTEM_ORDER, emptyWorld, stillInputs, type Ctx, type FrameInfo, type InputSource, type Inputs, type Mode, type Stage, type System, type World } from "./world";

export interface EngineOptions {
  seed: number;
  mode?: Mode;
  preset?: string;
  config?: ShowcaseConfig;
  /** The systems, in any order: the engine sorts them into the fixed order, keeping the given order inside a slot. */
  systems: readonly System[];
  /** Where the inputs come from. Left out: the head and hands at rest. */
  source?: InputSource;
  /** True: a made-up player plays the player's moves. */
  autoplay?: boolean;
  /** Changes the fresh world before any system's init: the memory of earlier nights, a preset's own starting values. */
  before?: (world: World) => void;
  /** Called with the world after every tick stepped (and nothing of the world may be written there): what a page keeps for drawing (keepWrists). */
  after?: (world: Readonly<World>) => void;
}

export interface Engine {
  readonly world: World;
  readonly ctx: Ctx;
  readonly systems: readonly System[];
  readonly clock: TickClock;
  /** The inputs of the tick just stepped; null before the first. */
  readonly lastInputs: Inputs | null;
  setSource(source: InputSource): void;
  /** Steps that many ticks. */
  step(ticks?: number): World;
  /** Live play: the real milliseconds since the last drawn frame become whole ticks, at most clock.maxCatchUpTicks. Returns how many were stepped. */
  follow(elapsedMs: number): number;
  /** Calls build() of every system that has one, in the fixed order, once: the shapes go into the stage. Resolves when all are built. */
  build(stage: Stage): Promise<void>;
  /** Calls draw() of every system that has one, in the fixed order, for one drawn sample. Reads the given world (this night's, unless a take's frame is given) and writes nothing to it. */
  draw(frame: FrameInfo, of?: Readonly<World>): void;
}

/** build() of every system in a list, in the fixed order. For a page that draws a take with no night of its own. */
export const buildSystems = async (systems: readonly System[], stage: Stage, ctx: Ctx): Promise<void> => {
  for (const s of inOrder(systems)) await s.build?.(stage, ctx);
};
/** draw() of every system in a list, in the fixed order, for one drawn sample. */
export const drawSystems = (systems: readonly System[], world: Readonly<World>, frame: FrameInfo): void => {
  for (const s of systems) s.draw?.(world, frame);
};

export const inOrder = (systems: readonly System[]): System[] => {
  const names = new Set<string>();
  for (const s of systems) {
    if (names.has(s.name)) throw new Error(`Two systems are named ${s.name}.`);
    if (!SYSTEM_ORDER.includes(s.slot)) throw new Error(`System ${s.name} names the slot ${String(s.slot)}, which is not one of ${SYSTEM_ORDER.join(", ")}.`);
    names.add(s.name);
  }
  return SYSTEM_ORDER.flatMap((slot) => systems.filter((s) => s.slot === slot));
};

export const stillSource = (c: ShowcaseConfig): InputSource => ({ name: "still", at: (tick) => stillInputs(tick, c) });

export const createEngine = (o: EngineOptions): Engine => {
  const config = o.config ?? showcase;
  const numbers: ClockNumbers = clockNumbers(config);
  const clock = new TickClock(numbers);
  const ctx: Ctx = { config, random: createRandom(o.seed), clock: numbers };
  const systems = inOrder(o.systems);
  const world = emptyWorld(config, o.seed, o.mode ?? "capture", o.preset ?? "");
  world.hands.autoplay = o.autoplay ?? false;
  o.before?.(world);
  for (const s of systems) s.init(world, ctx);
  let source = o.source ?? stillSource(config);
  let lastInputs: Inputs | null = null;

  const one = () => {
    const tick = world.tick;
    const inputs = source.at(tick, world);
    for (const s of systems) s.step(world, inputs, tick, ctx);
    lastInputs = inputs;
    world.tick = tick + 1;
    clock.advance();
    o.after?.(world);
  };
  return {
    world,
    ctx,
    systems,
    clock,
    get lastInputs() {
      return lastInputs;
    },
    setSource: (next) => void (source = next),
    step: (ticks = 1) => {
      const n = Math.max(0, Math.floor(ticks));
      for (let i = 0; i < n; i++) one();
      return world;
    },
    follow: (elapsedMs) => {
      const owed = clock.owed(elapsedMs);
      for (let i = 0; i < owed; i++) one();
      return owed;
    },
    build: (stage) => buildSystems(systems, stage, ctx),
    draw: (frame, of = world) => drawSystems(systems, of, frame),
  };
};

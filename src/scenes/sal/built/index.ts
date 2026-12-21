// THE BUILT SAL FOR THE GAME, behind one function. src/scenes/sal/index.ts takes him with one line:
//   export const system = makeManSystem(SAL, { drawer: builtSal() });
// The puppet's system keeps writing world.men.Sal; this only draws from it. Where a built file is not
// there (today: all four, see shipped.ts) the stand-in is drawn exactly as before and nothing is thrown.
// No three.js is imported here: the heavy part is loaded only when there is a file to load.
import type { Ctx, FrameInfo, Stage, World } from "../../../core/world";
import { shippedHeadUrl } from "../../../faces/names";
import type { Character } from "../puppet/character";
import type { BuiltFiles } from "./load";
import type { BuiltSal } from "./man";
import { BUILT_FILES_ON_MAIN } from "./shipped";

export interface Drawer {
  draw(world: Readonly<World>, frame: FrameInfo): void;
  dispose?(): void;
}
export interface BuiltSalOptions {
  /** The site's address, ending in "/". Left out: the page's own (import.meta.env.BASE_URL). */
  site?: string;
  /**
   * Other files than the shipped ones: the addresses of the body and the head without ".film.glb". For the
   * dev server, the bench and the tests (copies under out/work/). Given, they are asked for whatever shipped.ts says.
   */
  files?: BuiltFiles;
  /** The face in steps (true, and left out) or smooth (false). `setStepped` changes it later. */
  stepped?: boolean;
  /** For a test: override BUILT_FILES_ON_MAIN when checking the unshipped stand-in fallback path. */
  shipped?: boolean;
  /** For a test: the stand-in's builder, in place of src/scenes/sal/puppet/draw.ts. */
  standIn?: (ch: Character, stage: Stage, ctx: Ctx) => Drawer;
  /** For a test: the loader, in place of ./load. */
  load?: (o: { files: BuiltFiles; tier: Stage["tier"]; config: Ctx["config"]; facesUrl: string; stepped: boolean }) => Promise<BuiltSal>;
}
/** What the last build drew, and why: for the bench, the tests and anybody who asks. */
export interface BuiltState {
  drawn: "not built yet" | "stand-in" | "built";
  why: string;
  man: BuiltSal | null;
}
const state: BuiltState = { drawn: "not built yet", why: "", man: null };
export const builtState = (): Readonly<BuiltState> => state;
let liveCigarTip: (() => [number, number, number]) | null = null;
/** Live world-space position of the built Sal's cigar tip, or null when the stand-in is active. */
export const builtCigarTip = (): [number, number, number] | null => (state.drawn === "built" && liveCigarTip ? liveCigarTip() : null);

// The sound drawer runs after Sal. Never offer a different night's tip, an
// old frame after a step, or an unposed model. No value goes into a step.
let drawnWorld: Readonly<World> | undefined;
let drawnTick = -1;
export const cigarTipForDraw = (world: Readonly<World>) =>
  drawnWorld === world && drawnTick === world.tick ? builtCigarTip() : null;

let stepped = false;
/** The switch a capture sets before it draws: true, the face in steps of faces.stepHz; false, smooth. The body's pose stays on the puppet step either way. */
export const setStepped = (on: boolean): void => {
  stepped = on;
};

/** The shipped files' addresses on a site (B91). */
export const shippedFiles = (site: string): BuiltFiles => ({ body: `${site}assets/men/sal-body`, head: shippedHeadUrl(site, "Sal") });

/**
 * The drawer of the built Sal, for `makeManSystem(SAL, { drawer: builtSal() })`.
 * Fails loudly when built files are missing or fail to join (B441 #3: nothing ships with a silent stand-in).
 */
export const builtSal =
  (options: BuiltSalOptions = {}) =>
  async (_ch: Character, stage: Stage, ctx: Ctx): Promise<Drawer> => {
    if (options.stepped !== undefined) stepped = options.stepped;
    const failLoudly = (why: string): Error => {
      state.drawn = "not built yet";
      state.why = why;
      state.man = null;
      drawnWorld = undefined;
      liveCigarTip = null;
      return new Error(`Built Sal failed to load (${why})`);
    };
    const site = options.site ?? import.meta.env.BASE_URL;
    const isShipped = options.shipped ?? BUILT_FILES_ON_MAIN;
    const files = options.files ?? (isShipped ? shippedFiles(site) : null);
    if (!files) throw failLoudly("the four built files are not configured (src/scenes/sal/built/shipped.ts)");
    let man: BuiltSal;
    try {
      const load = options.load ?? (await import("./load")).loadBuiltSal;
      man = await load({ files, tier: stage.tier, config: ctx.config, facesUrl: `${site}faces`, stepped });
    } catch (e) {
      throw failLoudly(`a built file was not found or did not join: ${e instanceof Error ? e.message : String(e)}`);
    }
    const { seatSal } = await import("./man");
    const { cigarTipNow, cigarTipOf } = await import("./measure");
    const { registerSalHandSteps } = await import("./handsteps");
    seatSal(man, ctx.config);
    const unregSteps = registerSalHandSteps(man, ctx.config);
    const tip = cigarTipOf(man.head);
    drawnWorld = undefined;
    liveCigarTip = tip ? () => cigarTipNow(man.head, tip) : null;
    stage.root.add(man.root);
    state.drawn = "built";
    state.why = `body ${files.body}, head ${files.head}`;
    state.man = man;
    let disposed = false;
    return {
      draw(world, frame) {
        if (disposed) return;
        man.stepped = stepped;
        man.drawAt(world, frame.tick);
        if (state.man === man) {
          drawnWorld = world;
          drawnTick = frame.tick;
        }
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        unregSteps();
        man.dispose();
        if (state.man === man) {
          drawnWorld = undefined;
          state.man = null;
          state.drawn = "not built yet";
          state.why = "disposed";
          liveCigarTip = null;
        }
      },
    };
  };

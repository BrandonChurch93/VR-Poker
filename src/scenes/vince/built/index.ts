// THE BUILT VINCE FOR THE GAME, behind one function. src/scenes/vince/index.ts takes him with one line:
//   export const system = makeManSystem(VINCE, { drawer: builtVince() });
// The puppet's system keeps writing world.men.Vince; this only draws from it. Where the built files are not
// shipped (see shipped.ts) the stand-in is drawn exactly as before and nothing is thrown. Where a file that was
// asked for is missing (his body's or his head's), the error is printed (console.error) and the stand-in is
// drawn whole: his built body is never drawn with a plain ball for a head (the lead's ruling B480).
// No three.js is imported here: the heavy part is loaded only when there is a file to load.
import type { Ctx, FrameInfo, Stage, World } from "../../../core/world";
import { shippedHeadUrl } from "../../../faces/names";
import type { Character } from "../../sal/puppet/character";
import type { BuiltFiles } from "./load";
import type { BuiltVince } from "./man";
import { BUILT_FILES_ON_MAIN } from "./shipped";

export interface Drawer {
  draw(world: Readonly<World>, frame: FrameInfo): void;
  dispose?(): void;
}

export interface BuiltVinceOptions {
  /** The site's address, ending in "/". Left out: import.meta.env.BASE_URL. */
  site?: string;
  /** Override file path without ".film.glb" / ".rough.glb" (for dev server, bench, and tests). */
  files?: BuiltFiles;
  /** For a test: stand-in builder override. */
  standIn?: (ch: Character, stage: Stage, ctx: Ctx) => Drawer;
  /** For a test: loader override. */
  load?: (o: { files: BuiltFiles; tier: Stage["tier"]; config: Ctx["config"]; facesUrl?: string; stepped?: boolean }) => Promise<BuiltVince>;
  /** The face in steps of faces.stepHz (true, the default) or smooth. */
  stepped?: boolean;
}

export interface BuiltState {
  drawn: "not built yet" | "stand-in" | "built";
  why: string;
  man: BuiltVince | null;
}

const state: BuiltState = { drawn: "not built yet", why: "", man: null };
export const builtState = (): Readonly<BuiltState> => state;

let stepped = false;
/** The switch a capture sets before it draws: true, the face in steps of faces.stepHz; false, smooth. */
export const setVinceStepped = (on: boolean): void => {
  stepped = on;
};

/** The shipped files' addresses on a site (B91, B480): his body and his head. */
export const shippedFiles = (site: string): BuiltFiles => ({ body: `${site}assets/men/vince-body`, head: shippedHeadUrl(site, "Vince") });

/**
 * The drawer of the built Vince, for `makeManSystem(VINCE, { drawer: builtVince() })`.
 * Falls back to the stand-in drawer when the files are not shipped, not found, or fail validation.
 */
export const builtVince =
  (options: BuiltVinceOptions = {}) =>
  async (ch: Character, stage: Stage, ctx: Ctx): Promise<Drawer> => {
    if (options.stepped !== undefined) stepped = options.stepped;
    const asBefore = async (why: string): Promise<Drawer> => {
      state.drawn = "stand-in";
      state.why = why;
      state.man = null;
      const build = options.standIn ?? (await import("../../sal/puppet/draw")).buildMan;
      return build(ch, stage, ctx);
    };
    const site = options.site ?? import.meta.env.BASE_URL;
    const files = options.files ?? (BUILT_FILES_ON_MAIN ? shippedFiles(site) : null);
    if (!files) return asBefore("vince's built body files are not on main (src/scenes/vince/built/shipped.ts): none was asked for");
    let man: BuiltVince;
    try {
      const load = options.load ?? (await import("./load")).loadBuiltVince;
      man = await load({ files, tier: stage.tier, config: ctx.config, facesUrl: `${site}faces`, stepped });
    } catch (e) {
      // Said aloud, not only kept in the state: a built file that was asked for and is not there (B480).
      const why = `a built file of Vince's was not found or did not join: ${e instanceof Error ? e.message : String(e)}`;
      console.error(why);
      return asBefore(why);
    }
    const { seatVince, reachVince } = await import("./man");
    seatVince(man, ctx.config);
    // His right hand's reach to his stacks, and its steps given to the table (the lead's B795 (1)): a stack of
    // his goes to the pot from the tick his hand is at it, with the hand.
    const reach = reachVince(man, ctx.config);
    const { registerReach } = await import("../../men/reach");
    const unregister = reach ? registerReach(reach) : null;
    stage.root.add(man.root);
    state.drawn = "built";
    state.why = `body ${files.body}, head ${files.head}`;
    state.man = man;
    return {
      draw(world, frame) {
        man.stepped = stepped;
        man.drawAt(world, frame.tick);
      },
      dispose() {
        unregister?.();
        man.dispose();
      },
    };
  };

// THE BUILT VINCE FOR THE GAME, behind one function. src/scenes/vince/index.ts takes him with one line:
//   export const system = makeManSystem(VINCE, { drawer: builtVince() });
// The puppet's system keeps writing world.men.Vince; this only draws from it. Where a built file is not
// shipped yet (see shipped.ts) the stand-in is drawn exactly as before and nothing is thrown.
// No three.js is imported here: the heavy part is loaded only when there is a file to load.
import type { Ctx, FrameInfo, Stage, World } from "../../../core/world";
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
  load?: (o: { files: BuiltFiles; tier: Stage["tier"]; config: Ctx["config"] }) => Promise<BuiltVince>;
}

export interface BuiltState {
  drawn: "not built yet" | "stand-in" | "built";
  why: string;
  man: BuiltVince | null;
}

const state: BuiltState = { drawn: "not built yet", why: "", man: null };
export const builtState = (): Readonly<BuiltState> => state;

/** The shipped body file address on a site (B91). */
export const shippedFiles = (site: string): BuiltFiles => ({ body: `${site}assets/men/vince-body` });

/**
 * The drawer of the built Vince, for `makeManSystem(VINCE, { drawer: builtVince() })`.
 * Falls back to the stand-in drawer when the files are not shipped, not found, or fail validation.
 */
export const builtVince =
  (options: BuiltVinceOptions = {}) =>
  async (ch: Character, stage: Stage, ctx: Ctx): Promise<Drawer> => {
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
      man = await load({ files, tier: stage.tier, config: ctx.config });
    } catch (e) {
      return asBefore(`a built file was not found or did not join: ${e instanceof Error ? e.message : String(e)}`);
    }
    const { seatVince } = await import("./man");
    seatVince(man, ctx.config);
    stage.root.add(man.root);
    state.drawn = "built";
    state.why = `body ${files.body}`;
    state.man = man;
    return {
      draw(world, frame) {
        man.drawAt(world, frame.tick);
      },
      dispose() {
        man.dispose();
      },
    };
  };

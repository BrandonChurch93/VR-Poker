// THE BUILT DONNIE FOR THE GAME, behind one drawer function:
//   export const system = makeManSystem(DONNIE, { drawer: builtDonnie() });
// Loads Donnie's shipped body GLB (skeleton, seated/table actions) and his built head (the face shapes).
// When a file is absent or fails to load, the error is printed (console.error) and the procedural stand-in is
// drawn whole: his built body is never drawn with a plain ball for a head (the lead's ruling B480).
import type { Ctx, FrameInfo, Stage, World } from "../../../core/world";
import { shippedHeadUrl } from "../../../faces/names";
import type { Character } from "../../sal/puppet/character";
import type { BuiltDonnieFiles } from "./load";
import type { BuiltDonnie } from "./man";
import { BODY_FILES_ON_MAIN, HEAD_FILES_ON_MAIN } from "./shipped";

export interface Drawer {
  draw(world: Readonly<World>, frame: FrameInfo): void;
  dispose?(): void;
}

export interface BuiltDonnieOptions {
  site?: string;
  files?: BuiltDonnieFiles;
  stepped?: boolean;
  standIn?: (ch: Character, stage: Stage, ctx: Ctx) => Drawer;
  load?: (o: {
    files: BuiltDonnieFiles;
    tier: Stage["tier"];
    config: Ctx["config"];
    facesUrl?: string;
    stepped: boolean;
  }) => Promise<BuiltDonnie>;
}

export interface BuiltDonnieState {
  drawn: "not built yet" | "stand-in" | "built";
  why: string;
  man: BuiltDonnie | null;
}

const state: BuiltDonnieState = { drawn: "not built yet", why: "", man: null };
export const builtDonnieState = (): Readonly<BuiltDonnieState> => state;

let stepped = false;
export const setDonnieStepped = (on: boolean): void => {
  stepped = on;
};

/** Shipped Donnie asset addresses on a site: his body and his head. */
export const shippedDonnieFiles = (site: string): BuiltDonnieFiles => ({
  body: `${site}assets/men/donnie-body`,
  ...(HEAD_FILES_ON_MAIN ? { head: shippedHeadUrl(site, "Donnie") } : {}),
});

export const builtDonnie =
  (options: BuiltDonnieOptions = {}) =>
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
    const files = options.files ?? (BODY_FILES_ON_MAIN ? shippedDonnieFiles(site) : null);
    if (!files) return asBefore("Donnie's built body files are not on main (src/scenes/donnie/built/shipped.ts)");
    let man: BuiltDonnie;
    try {
      const load = options.load ?? (await import("./load")).loadBuiltDonnie;
      man = await load({
        files,
        tier: stage.tier,
        config: ctx.config,
        facesUrl: HEAD_FILES_ON_MAIN ? `${site}faces` : undefined,
        stepped,
      });
    } catch (e) {
      // Said aloud, not only kept in the state: a built file that was asked for and is not there (B480).
      const why = `a built file of Donnie's was not found or did not join: ${e instanceof Error ? e.message : String(e)}`;
      console.error(why);
      return asBefore(why);
    }
    const { seatDonnie, reachDonnie } = await import("./man");
    seatDonnie(man, ctx.config);
    // His right hand's reach to his stacks, and its steps given to the table (the lead's B795 (1)): a stack of
    // his goes to the pot from the tick his hand is at it, with the hand.
    const reach = reachDonnie(man, ctx.config);
    const { registerReach } = await import("../../men/reach");
    const unregister = reach ? registerReach(reach) : null;
    stage.root.add(man.root);
    state.drawn = "built";
    state.why = `body ${files.body}${files.head ? `, head ${files.head}` : " (stand-in head)"}`;
    state.man = man;
    return {
      draw(world, frame) {
        man.stepped = stepped;
        man.drawAt(world, frame.tick);
      },
      dispose() {
        unregister?.();
        man.dispose();
        if (state.man === man) {
          state.man = null;
          state.drawn = "not built yet";
        }
      },
    };
  };

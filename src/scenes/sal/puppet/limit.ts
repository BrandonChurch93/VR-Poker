// HOW LONG A PAGE WAITS FOR THE MEN'S BUILT FILES (the lead's ruling B208, 3a). Every system's build is
// awaited before the page is ready (src/core/engine.ts, buildSystems), so a file that never comes would hold
// the page for ever. One limit runs for all the men's files of one page (one stage): it starts when the first
// man's drawer is asked for, and a man whose drawer has not come when it ends is drawn as the stand-in, with
// the reason kept (menDrawn, below). A drawer that comes after the limit is not let into the scene.
//
// The men's code reads no wall clock (tests/men.test.ts holds it): the timer is GIVEN. The page's scene gives
// the wall's (src/capture/gamescene.ts calls useFilesTimer before it builds the systems); a test gives one it
// steps by hand, so no test waits by the wall's clock. Where none is given (a build outside a page) there is
// no limit and a build waits as it did before.
import type { ManName } from "../../../game/events";

/** TUNING, not in the config: seconds a page waits for the men's built files before it draws the stand-ins. The lead's ruling B208. */
export const MEN_FILES_LIMIT_SECONDS = 30;

/** Starts a timer that calls `fire` once after `ms` milliseconds. */
export type Timer = (ms: number, fire: () => void) => void;
let given: Timer | null = null;
/** The page's own timer for the limit, or null for none. Called by whoever builds the page's scene. */
export const useFilesTimer = (timer: Timer | null): void => void (given = timer);

/** One limit: `over` turns true when the time is up, and `ended` then resolves. */
export interface Limit {
  readonly seconds: number;
  over: boolean;
  readonly ended: Promise<void>;
}
export const startLimit = (seconds: number = MEN_FILES_LIMIT_SECONDS, timer: Timer | null = given): Limit => {
  let end!: () => void;
  const limit: { seconds: number; over: boolean; ended: Promise<void> } = { seconds, over: false, ended: new Promise<void>((r) => (end = r)) };
  // With no timer the limit never ends.
  timer?.(seconds * 1000, () => {
    limit.over = true;
    end();
  });
  return limit;
};

const limits = new WeakMap<object, Limit>();
/** The one limit of a stage: started by the first who asks. */
export const limitOf = (stage: object, timer?: Timer | null, seconds?: number): Limit => {
  let l = limits.get(stage);
  if (!l) {
    l = startLimit(seconds, timer);
    limits.set(stage, l);
  }
  return l;
};

/** The work's answer if it comes before the limit ends, else null. A work that fails before the limit fails here too. */
export const within = async <T>(work: Promise<T>, limit: Limit): Promise<{ value: T } | null> => {
  if (limit.over) return null;
  return Promise.race([work.then((value) => ({ value })), limit.ended.then(() => null)]);
};

/** What the puppet's system last drew a man as, and why: "given" is the drawer it was handed (the built man or, by that drawer's own word, the stand-in). */
export interface ManDrawn {
  drawn: "not built yet" | "stand-in" | "given";
  why: string;
}
const drawnAs = new Map<ManName, ManDrawn>();
export const noteDrawn = (man: ManName, d: ManDrawn): void => void drawnAs.set(man, d);
export const menDrawn = (man: ManName): Readonly<ManDrawn> => drawnAs.get(man) ?? { drawn: "not built yet", why: "" };

/** The sentence kept when the limit ends first. */
export const lateWhy = (seconds: number): string => `his built files did not come within ${seconds} seconds (B208): the stand-in is drawn`;

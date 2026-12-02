// What src/ui gives the rest of the game (src/core/CONTRACT.md, section G).
//   system            the ui system, for src/core/systems.ts
//   mountPage(page)   src/main.ts calls it once with the Page of src/core/world.ts
//   showNoWebgl(), showFailedStart(), showNoSound()   the picture and one sentence
//   showGameFrame()   the game has drawn the first view into #view: the stand-in still goes
//   noteFrame(ms)     one drawn frame's time stamp, for ?stats=1 and ?mode=probe in a headset
import type { Page } from "../core/world";
import { buildPage } from "./page/page";

export { system } from "./system";

/** Hands the page its Page. In capture, autopilot and face modes the page stays the bare picture. */
export const mountPage = (page: Page): void => buildPage().attach(page);

/** No WebGL2: the picture of the room and one sentence. */
export const showNoWebgl = (): void => buildPage().fail("noWebgl");

/** The game did not start: the picture of the room and one sentence. */
export const showFailedStart = (): void => buildPage().fail("failedStart");

/**
 * The browser cannot decode the game's sound in either shipped set (kit/addenda/005): the picture of
 * the room and one sentence naming the browsers the game is made for. src/sound calls this.
 */
export const showNoSound = (): void => buildPage().fail("noSound");

/** The engine has drawn the first view (the room from the seat, the men looking at the player) into #view. */
export const showGameFrame = (): void => buildPage().showGameFrame();

/**
 * Optional: the engine gives each drawn frame's time stamp in milliseconds (the headset session's
 * frame time in a headset). From the first call on, the readout and the probe use these stamps
 * instead of the page's own frame callback, which a browser may stop during a headset session.
 */
export const noteFrame = (stampMs: number): void => buildPage().noteFrame(stampMs);

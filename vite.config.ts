import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
// @ts-expect-error plain JavaScript helper shared with the tools
import { pageFacts } from "./tools/lib/facts.mjs";
// @ts-expect-error plain JavaScript helper shared with the tools
import { prepareReferences } from "./tools/lib/reference-setup.mjs";

// Direct Vite and Vitest launches do not pass through tools/build.mjs.
prepareReferences();

// Tells the page which of the files the config names exist, with the commit and the config's hash,
// so startup validation can fail on a missing approved picture without the page shipping the pictures.
const facts = (): Plugin => {
  const id = "virtual:vr-poker-facts";
  return {
    name: "vr-poker-facts",
    resolveId: (source) => (source === id ? "\0" + id : null),
    load: (loaded) => (loaded === "\0" + id ? `export default ${JSON.stringify(pageFacts())};` : null),
  };
};

// B3343 (2), B3361 (2): THE BUILT PAGE TAKES FROM config/showcase.json ONLY WHAT IT READS. The page's script took
// in the whole file, and with it two groups written for the people and the tools of the build, not for the page:
// `manager` (the address of a chat, his words) and `repo` (addresses, a note that names a file of the kit, limits
// on files). They stood in the script of the built folder for anyone who opens the page's source.
// Of those two groups the BUILD takes in only the keys named below; a group with nothing left is left out whole.
// config/showcase.json itself is unchanged: the tools and the tests read it from disk or outside a build and see
// all of it, and so does the build's first step (tools/build.mjs, "Config: valid with what is on disk"), which
// holds every key of src/core/required-keys.json before this runs.
// The startup check on the built page (src/core/validate.ts) reads that same list, so the list as the BUILD takes
// it in loses the keys of the two groups that were left out; no other line of it changes.
// A key goes on this list when a file of the page's script reads it, in the same commit. Two rows hold it:
// tests/page.b3361-unreadkeys.test.ts (a key not read is not carried; a key read is there) and
// tests/page.b3343-brandstrings.test.ts (no chat address, no kit file name).
const THE_PAGE_READS: Record<string, readonly string[]> = { manager: [], repo: ["hostedFileMaxMb"] };
// B3389 (a): THE WORDS OF THE OTHER GROUPS THAT THE PAGE DOES NOT READ. Notes, quoted words and names written for
// the people and the tools of the build, a group a line; each key below holds a string (or a list of strings) that
// no file of the page's script reads, by tests/page.b3389-unreadstrings.test.ts, which is red when one of them is
// read and when a string the page does not read is carried. `*` stands for every entry of a list. The key is
// left out; what it stood in stays, empty if it held nothing else. A number is never on this list.
const THE_PAGE_DOES_NOT_READ: Record<string, readonly string[]> = {
  slug: ["slug"],
  kind: ["kind"],
  plan: ["plan"],
  seedNote: ["seedNote"],
  host: ["host.whileBuilding", "host.after", "host.xrCheck", "host.note"],
  quality: ["quality.pickedOn", "quality.measures.note"],
  review: ["review.words", "review.note", "review.stops.*.shows", "review.stops.2.accepts"],
  export: ["export.pattern"],
  elevenlabs: ["elevenlabs.capWords", "elevenlabs.capWordsDec7", "elevenlabs.capRule", "elevenlabs.voiceModel", "elevenlabs.voiceModelWords", "elevenlabs.soundModel", "elevenlabs.priceTest.note", "elevenlabs.soundFormats", "elevenlabs.checks.sameWords.note", "elevenlabs.checks.sameWords.same.*.said", "elevenlabs.checks.sameWords.same.*.heard", "elevenlabs.checks.sameWords.same.*.added", "elevenlabs.checks.sameWords.wordless.note", "elevenlabs.checks.sameWords.wordless.syllables", "elevenlabs.checks.sameWords.wordless.breath", "elevenlabs.checks.sameWords.wordless.breathNote", "elevenlabs.checks.note", "elevenlabs.capNote", "elevenlabs.capNoteWords", "elevenlabs.directionWords", "elevenlabs.takesPerSound", "elevenlabs.voices.Sal.name", "elevenlabs.voices.Vince.name", "elevenlabs.voices.Donnie.name", "elevenlabs.order"],
  music: ["music.words", "music.artist", "music.licence", "music.licenceUrl", "music.swap", "music.radio.*.isrc", "music.radio.*.sha256", "music.radio.*.what", "music.radio.*.page", "music.tape.isrc", "music.tape.sha256", "music.tape.what", "music.tape.page"],
  acting: ["acting.words", "acting.frequentActions", "acting.note"],
  settled: ["settled.*.id", "settled.*.point", "settled.*.from"],
  mix: ["mix.trimNote", "mix.note"],
  game: ["game.cardsSeenNote", "game.menNote", "game.triggers.note", "game.orderedRowsWholeNote", "game.splitNote", "game.allInNote"],
  seat: ["seat.note"],
  clock: ["clock.note"],
  talk: ["talk.levels.1", "talk.levels.2", "talk.levels.3", "talk.levels.4", "talk.reviewNote", "talk.gapNote"],
  captions: ["captions.captureSwitch", "captions.note"],
  faces: ["faces.words", "faces.method", "faces.shapes.parts", "faces.expressions.note", "faces.expressions.order", "faces.templates.note", "faces.templates.candidates.*.id", "faces.templates.candidates.*.what", "faces.templates.candidates.*.licence", "faces.templates.candidates.*.page", "faces.templates.fallback", "faces.curveSources.note", "faces.curveSources.candidates.*.id", "faces.curveSources.candidates.*.what", "faces.curveSources.candidates.1.page", "faces.checks.note", "faces.checks.lipsClosedOn", "faces.checks.lipToTeethOn", "faces.budgets.rough.shapes", "faces.budgets.rough.shapesLeftOut", "faces.budgets.note"],
  hands: ["hands.genericGrips", "hands.words", "hands.checks.note", "hands.motion.note"],
  shop: ["shop.note"],
  table: ["table.serve.note"],
  tiers: ["tiers.rough.what", "tiers.preview.what", "tiers.film.what"],
  look: ["look.note"],
  budgets: ["budgets.rough.note", "budgets.rough.shares.note", "budgets.rough.shares.table.note", "budgets.rough.shares.eachMan.note", "budgets.rough.shares.eachMan.head.note", "budgets.rough.shares.hands.note", "budgets.rough.shares.shop.note", "budgets.rough.shares.words.note", "budgets.film.note", "budgets.site.note"],
};
const fileOf = (id: string): string => id.split("?")[0].replace(/\\/g, "/");
type Group = Record<string, unknown>;
const leaveOut = (inside: unknown, keys: string[], dotted: string, fail: (words: string) => never): void => {
  if (inside === null || typeof inside !== "object") fail(`vite.config.ts, pageConfig: config/showcase.json has no key ${dotted}`);
  if (keys[0] === "*") { for (const one of inside as unknown[]) leaveOut(one, keys.slice(1), dotted, fail); return; }
  if (!(keys[0] in (inside as Group))) fail(`vite.config.ts, pageConfig: config/showcase.json has no key ${dotted}`);
  if (keys.length === 1) delete (inside as Group)[keys[0]];
  else leaveOut((inside as Group)[keys[0]], keys.slice(1), dotted, fail);
};
/** config/showcase.json as the built page takes it. */
const forThePage = (whole: Record<string, Group | undefined>, fail: (words: string) => never): Record<string, Group | undefined> => {
  for (const [group, kept] of Object.entries(THE_PAGE_READS)) {
    const all = whole[group];
    if (!all) fail(`vite.config.ts, pageConfig: config/showcase.json has no group ${group}`);
    for (const key of kept) if (!(key in all)) fail(`vite.config.ts, pageConfig: config/showcase.json has no key ${group}.${key}`);
    if (kept.length) whole[group] = Object.fromEntries(kept.map((key) => [key, all[key]]));
    else delete whole[group];
  }
  for (const dotted of Object.values(THE_PAGE_DOES_NOT_READ).flat()) leaveOut(whole, dotted.split("."), dotted, fail);
  return whole;
};
const has = (whole: unknown, dotted: string): boolean => dotted.split(".").reduce<unknown>((v, k) => (v !== null && typeof v === "object" ? (v as Group)[k] : undefined), whole) !== undefined;
const pageConfig = (): Plugin => ({
  name: "vr-poker-page-config",
  apply: "build",
  enforce: "pre",
  transform(code, id) {
    const fail = (words: string): never => this.error(words);
    if (fileOf(id).endsWith("/config/showcase.json")) return { code: JSON.stringify(forThePage(JSON.parse(code), fail)), map: null };
    if (fileOf(id).endsWith("/src/core/required-keys.json")) {
      // The startup check's list as the built page takes it: a key that was left out above is not asked for. A key
      // that config/showcase.json itself lacks stays on the list, so the built page still stops on it.
      const onDisk = readFileSync(new URL("./config/showcase.json", import.meta.url), "utf8");
      const page = forThePage(JSON.parse(onDisk), fail);
      const list = JSON.parse(code) as { keys: string[] };
      list.keys = list.keys.filter((dotted) => has(page, dotted) || !has(JSON.parse(onDisk), dotted));
      return { code: JSON.stringify(list), map: null };
    }
    return null;
  },
});

// Tests that launch headless Chromium (via tools/lib/browser.mjs or tools/lib/page.mjs).
// Software WebGL (SwiftShader) saturates every CPU core when multiple browsers run side by side
// or beside unit tests; running them in a dedicated sequential group after unit tests removes
// that contention without changing any test, assertion, or timeout inside tests/.
//
// Four files of the light's (tests/world.donnie.sockets, tests/world.eye.knee, tests/world.sal.sockets,
// tests/world.vince.eyewhite) stood in `unit` although each opens a page and draws both tiers, the film tier
// among them. Side by side on 4 cores three of them fell on their TIME and passed alone (the back reader on
// 748043e0 and the joiner on e225c54c: tests/world.vince.eyewhite's film row, the film hooks of
// tests/world.sal.sockets and tests/world.eye.knee). Moved here by the joiner on the lead's B2107 (4), so that
// each runs alone; no test, assertion or limit inside tests/ is changed. What a named command runs now:
//   npx vitest run --project unit tests/world.       runs the world's unit files WITHOUT the four
//   npx vitest run --project browser tests/world.    runs the four and tests/world.sal.bodymask, one at a time
const BROWSER_TESTS = [
  "tests/engine.headset.test.ts",
  "tests/engine.headset.b8649.test.ts",
  "tests/engine.headset.b8662.test.ts",
  "tests/engine.headsetgrade.test.ts",
  "tests/faces.downward-head-cap.test.ts",
  "tests/faces.viewer-loading.browser.test.ts",
  // tests/faces.eye-disc-drawn opens a page (the faces' 689a0fa4 brought it unlisted); listed here by the joiner by rule 7.
  "tests/faces.eye-disc-drawn.test.ts",
  "tests/faces.sal-laugh-eye-arch.test.ts",
  "tests/faces.sal-laugh-cigar-lip-gap.browser.test.ts",
  "tests/faces.sal-laugh-upper-lip-drawn.browser.test.ts",
  "tests/faces.vince-pick-lip-crossing.browser.test.ts",
  "tests/faces.sal-smile-teeth-band.test.ts",
  "tests/faces.vince-laugh-brow.test.ts",
  "tests/faces.vince-pick-teeth-slit.browser.test.ts",
  "tests/join.drawlines.test.ts",
  "tests/join.glass.test.ts",
  "tests/join.heads.test.ts",
  "tests/join.shaderconsole.test.ts",
  "tests/livesound.browser.test.ts",
  "tests/page.b2821.test.ts",
  "tests/page.b3131-idlewire.test.ts",
  "tests/page.b3198-portraits.test.ts",
  "tests/page.b3531-worker.test.ts",
  "tests/page.worker-audio-reload.test.ts",
  "tests/page.b3635-reload.test.ts",
  "tests/page.b4045-reloadparts.test.ts",
  // B4797 (3), a trial: opens a seated page; read after the others, one at a time.
  "tests/page.b4797-uploads.test.ts",
  "tests/page.b5071-heldframe.test.ts",
  "tests/page.bust.test.ts",
  "tests/page.contextlost.test.ts",
  "tests/page.firstframe.test.ts",
  "tests/page.opaquesort.test.ts",
  "tests/page.prebake.test.ts",
  "tests/page.seatpress.test.ts",
  "tests/page.settier.test.ts",
  "tests/page.soundlist.test.ts",
  "tests/page.test.ts",
  "tests/page.restart.test.ts",
  "tests/page.restart-session.test.ts",
  "tests/page.wrist-session.test.ts",
  "tests/shop.canvas.browser.test.ts",
  // tests/shop.flaredraws.browser opens a page (the lead's B4000 (2a)); listed here by the shop by rule 7.
  "tests/shop.flaredraws.browser.test.ts",
  "tests/shop.flareglow.browser.test.ts",
  // tests/shop.flarewall.browser opens a page (the lead's B5269, B5338 (a)); listed here by the shop by rule 7.
  "tests/shop.flarewall.browser.test.ts",
  // tests/shop.dartsapart.browser opens a page (the lead's B4430, B4576 (3)); listed here by the shop by rule 7.
  "tests/shop.dartsapart.browser.test.ts",
  // tests/shop.leveledge.browser opens a page (the lead's B4642); listed here by the shop by rule 7.
  "tests/shop.leveledge.browser.test.ts",
  // tests/shop.printpicture.browser opens pages (the lead's B5253 (4), B5338 (b)); listed here by the shop by rule 7.
  "tests/shop.printpicture.browser.test.ts",
  "tests/room.shaders.test.ts",
  "tests/room.effects-contact-reset.browser.test.ts",
  "tests/scene.sal.collar.browser.test.ts",
  // tests/scene.sal.collar-fold-dark.browser opens a page (the lead's B4611); listed here by Sal's second builder by rule 7.
  "tests/scene.sal.collar-fold-dark.browser.test.ts",
  // The faces' three browser files of 689a0fa4, listed by the joiner on the lead's B2345 (5b) with the faces' owner's yes.
  "tests/scene.sal.eye-glint.browser.test.ts",
  "tests/scene.sal.eyewhite-film.browser.test.ts",
  "tests/scene.sal.lid-rim.browser.test.ts",
  "tests/scene.sal.under-eye-color.browser.test.ts",
  // tests/scene.sal.lower-lip-step.browser (Sal's head, B3372): listed at the lay of the first mouth's e07e3969 by the lead's B3366 and B3372.
  "tests/scene.sal.lower-lip-step.browser.test.ts",
  // Six files of Sal's head's abe087ed5, each opens a page; listed here by the joiner by rule 7.
  "tests/scene.sal.blink-slit.browser.test.ts",
  "tests/scene.sal.closed-lid-colour.browser.test.ts",
  "tests/scene.sal.closed-lid-spread.browser.test.ts",
  "tests/scene.sal.laugh-flap.browser.test.ts",
  "tests/scene.sal.rough-lid-wedge-block.browser.test.ts",
  "tests/scene.sal.whole-blink.browser.test.ts",
  "tests/scene.sal.b2611-brow-holes.browser.test.ts",
  "tests/scene.sal.b2617-laugh-eye-opening.browser.test.ts",
  "tests/scene.sal.b2701-iris-lower-arc.browser.test.ts",
  "tests/scene.sal.b2712-laugh-pupil-hidden.browser.test.ts",
  "tests/table.far.browser.test.ts",
  "tests/table.wholehand.browser.test.ts",
  "tests/tools.bed.test.ts",
  "tests/tools.browser.test.ts",
  "tests/tools.emulator.test.ts",
  "tests/tools.page.test.ts",
  "tests/ui.words.pass5.browser.test.ts",
  "tests/ui.words3d.test.ts",
  // tests/world.donnie.eyewhite opens a page and draws both tiers; it stood in `unit`. Moved here by the joiner
  // on the lead's B2389 (1), as the four of B2107 (4) were; no test, assertion or limit inside tests/ is changed.
  "tests/world.donnie.eyewhite.test.ts",
  // tests/world.donnie.mouthbox opens a page and draws both tiers (the light's 4afd7ee6); listed here by the
  // joiner by rule 7 (a new browser test file goes into this list), as the lead's B2345 (5b) rules for such files.
  "tests/world.donnie.mouthbox.test.ts",
  "tests/world.donnie.sockets.test.ts",
  "tests/world.eye.knee.test.ts",
  "tests/world.hand.fan-skin.browser.test.ts",
  "tests/world.hand.sleeve.near.test.ts",
  "tests/world.hand.sleeve.sat.test.ts",
  "tests/world.sal.bodymask.test.ts",
  "tests/world.sal.sockets.test.ts",
  "tests/world.vince.eyewhite.test.ts",
  "tests/world.vince.mouth-inside.browser.test.ts",
  "tests/world.donnie.forehead-r240.browser.test.ts",
  "tests/world.head.forehead-collateral.browser.test.ts",
  "tests/world.vince.face-lift.browser.test.ts",
  "tests/world.vince.left-balance.browser.test.ts",
  "tests/world.vince.cheek-redness.browser.test.ts",
  "tests/world.vince.crease-seam.browser.test.ts",
  "tests/world.donnie.laugh-lip-r255.browser.test.ts",
  // tests/world.vince.mouthbox opens a page and draws both tiers (the light's 2ed3193b); listed by the joiner by rule 7,
  // as the lead's B2389 (1) rules for tests/world.donnie.mouthbox.
  "tests/world.vince.mouthbox.test.ts",
];

// Whole-night files and the rows that have fallen on their TIME, not on their value, when they ran beside
// other long files (B1387 (3)). In a whole test (no file named on the command line) they run as a group of
// their own, the project `nights`: one file at a time, after the unit files and before the browser files.
// No test, assertion or limit inside tests/ is changed by this.
//
// A line that names one of them still runs it where it always ran (B1393 (5)):
//   npx vitest run --project unit tests/men.cuts.test.ts      runs the file, in `unit`, as before
//   npx vitest run tests/scene.sal.                           runs Sal's files, each once, in `unit`
//   npx vitest run --project nights                           runs the 28, one at a time
//   npx vitest run --project unit                             runs the unit files WITHOUT the 28
//   npm test                                                  runs every file: unit, then nights, then browser
//
// Six of them are not whole-night files: tests/hands.stroke-calls, tests/scene.sal.draw-cost,
// tests/table.bought.spread, tests/table.firstcall, tests/table.refusedkeys and tests/ui.placer-budget each
// judge milliseconds measured on the machine (a tick's, a call's or a draw's) against a bar. They run one at a
// time because of that: beside 61 other files tests/hands.stroke-calls read 2.12 ms against its bar of 2.0 with
// a collection of 1.85 ms inside the tick, and alone 0.70 ms (the back reader on 7585d666). Put here by the
// joiner on the lead's B2131 (3); the bars are as they were and no limit is lengthened.
// A seventh goes with them on the lead's B2136 (1): tests/faces.eased-step judges a mean of measured
// milliseconds (the cost of 1,200 frames of three men's faces, under 2.0 ms a frame); its bar is as it was.
// tests/scene.sal.serve is here on the lead's B2161 (2): its first row loads Sal's film files and fell on its
// own limit of 30,000 ms beside two heavy files (30,209 to 31,109 ms; alone 24,616 ms, Sal's scene's second
// builder). The limit is as it was.
// tests/world.hand.skin.seat is here on the lead's B2218 (4): its film row opens a browser page and fell on its
// own limit of 120,000 ms beside the unit group's other files (120,030 ms, the back reader on b22ffad2; alone
// 95,734 ms there, 94,239 ms on the joiner's machine). The limit is as it was; the light's builder makes the row
// cheaper. tests/world.sal.bodymask (114,563 ms of 120,000 alone) is in the browser list, one at a time already.
const NIGHT_TESTS = [
  "tests/faces.backed22.test.ts",
  "tests/faces.eased-step.test.ts",
  "tests/hands.mouse-press.test.ts",
  "tests/hands.stroke-calls.test.ts",
  "tests/join.oneglass.film.2.test.ts",
  "tests/join.oneglass.film.5.test.ts",
  "tests/join.oneglass.film.9.test.ts",
  "tests/join.oneglass.rough.2.test.ts",
  "tests/join.oneglass.rough.5.test.ts",
  "tests/join.oneglass.rough.9.test.ts",
  "tests/men.cuts.test.ts",
  "tests/men.headturn.test.ts",
  "tests/men.lookstand.test.ts",
  "tests/men.rowswhole.test.ts",
  "tests/scene.sal.b707-sip-look.test.ts",
  "tests/scene.sal.b720-hand-rule.test.ts",
  "tests/scene.sal.b798-holdsteps.test.ts",
  "tests/scene.sal.b931-gather.test.ts",
  "tests/scene.sal.draw-cost.test.ts",
  "tests/scene.sal.handsteps.test.ts",
  "tests/scene.sal.serve.test.ts",
  "tests/scene.sal.sip-glass.test.ts",
  "tests/scene.sal.sync-fan.test.ts",
  "tests/shop.takeoff-night.test.ts",
  "tests/shop.takeoff-table.test.ts",
  // tests/shop.printpicture.film-nights opens a page and draws 21 film stills (the film tier's dear rows of the
  // print's picture, out of tests/shop.printpicture.browser.test.ts); listed here by the shop's builder on the
  // lead's B5491 (1).
  "tests/shop.printpicture.film-nights.test.ts",
  "tests/table.bought.spread.test.ts",
  "tests/table.firstcall.test.ts",
  "tests/table.reserve-price.test.ts",
  "tests/table.refusedkeys.test.ts",
  "tests/ui.placer-budget.test.ts",
  "tests/world.hand.skin.seat.test.ts",
  // tests/world.sal.bodymask.whole opens a page and draws the whole game (the packer's f98a3e5d); listed here by the
  // joiner, in the nights' list and not the browser list, on the lead's B2594 (2) and B2602 (3).
  "tests/world.sal.bodymask.whole.test.ts",
];

// The group stands apart unless the command line names a night file (vitest's file filter is a part of a
// path, so `tests/hands.` names tests/hands.mouse-press.test.ts) without asking for the project `nights`.
const cliArgs = process.argv.slice(2);
const asksNights = cliArgs.some(
  (arg, i) => arg === "--project=nights" || (arg === "nights" && cliArgs[i - 1] === "--project"),
);
const namesNight = cliArgs.some(
  (arg) => !arg.startsWith("-") && arg.length > 2 && NIGHT_TESTS.some((file) => file.includes(arg.replace(/^\.\//, ""))),
);
const NIGHTS_APART = asksNights || !namesNight;

type VitestProject = {
  extends: true;
  test: {
    name: string;
    include: string[];
    exclude?: string[];
    fileParallelism?: boolean;
    maxWorkers?: number;
    testTimeout?: number;
    sequence?: { groupOrder: number };
  };
};

export default defineConfig({
  root: ".",
  base: "./",
  publicDir: "public",
  plugins: [facts(), pageConfig()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2022",
    sourcemap: false,
    chunkSizeWarningLimit: 4000,
    // Keep the recording bundle and its single-script cache policy unchanged.
    // In the framed player, let the browser fetch code, models' motion data and
    // the drawing library in parallel, without a service worker or a held tag.
    rollupOptions: { output: process.env.VRPOKER_PLAY_BUILD === "1" ? {
      codeSplitting: { groups: [
        { name: "drawing", test: /node_modules\/three\// },
        { name: "performances", test: /\.json(?:\?|$)/, includeDependenciesRecursively: false },
      ] },
    } : { inlineDynamicImports: true } },
  },
  server: { host: "127.0.0.1" },
  // The tests of the build live in tests/ and beside the pipelines; a scratch file under out/ never counts.
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["tests/**/*.test.ts", "pipeline/**/*.test.mjs"],
          exclude: ["**/node_modules/**", ...BROWSER_TESTS, ...(NIGHTS_APART ? NIGHT_TESTS : [])],
          testTimeout: 30_000,
          sequence: { groupOrder: 0 },
        },
      },
      ...(NIGHTS_APART
        ? [
            {
              extends: true as const,
              test: {
                name: "nights",
                include: NIGHT_TESTS,
                fileParallelism: false,
                maxWorkers: 1,
                testTimeout: 30_000,
                sequence: { groupOrder: 1 },
              },
            },
          ]
        : []),
      {
        extends: true,
        test: {
          name: "browser",
          include: BROWSER_TESTS,
          fileParallelism: false,
          maxWorkers: 1,
          testTimeout: 30_000,
          sequence: { groupOrder: 2 },
        },
      },
    ],
  },
} as Parameters<typeof defineConfig>[0] & { test: { projects: VitestProject[] } });

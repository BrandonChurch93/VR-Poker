// THE SOUND OF THE GAME, as the rest of the build sees it (kit/12-SOUND.md, section 8).
//
//   the event log    world.sound.events is the one truth, in live play and in capture alike. Other
//                    systems add what they see happen with `sounding`; the system below adds what
//                    follows from the state of the world (the beds, the fan, the radio, the lines).
//   live playing     the browser's audio plays the log's rows. Silent until "Sit down".
//   capture          nothing plays: no audio context is ever made. `npm run mix` reads the log.
//   the loader       the order of kit/02-SUBJECT.md; the talk engine asks `lineReady`.
//   the start        kit/addenda/005, road A (Decision B14): the first set's probe, then the second
//                    set's, then the failed start. No game runs without its sound and without a word
//                    about it.
//
// How the page uses it (src/main.ts and src/core, which this folder does not edit):
//   0. at load in a capture:   await sound.prepareList();   (the list only: a line's measured length)
//   1. at load, in every mode but capture:   const start = await sound.prepare();
//      if (sound.mustFail(start)) the page takes the failed start of kit/02: the picture of the room
//      and copy's sentence, and no "Sit down" button.
//   2. in the press of "Sit down", before anything is awaited:   sound.sitDown();
//   3. `system` is registered in the slot "sound". Its draw plays the log in a live night.
//   4. `?stats=1` and the text of `?mode=probe` show sound.statsLine().
import format from "../../audio/FORMAT.json";
import { clockNumbers, config as theConfig } from "../core/config";
import type { AudioPackNotice } from "../core/packs";
import { canFetchLooseAudio, fetchPackedAudio, getWatchedAudioTransfers, getWatchedListTransfers, hasPackedOpening, hasSeparateAudioPack, isPackedAudioReady, isPurchaseAudioReady, onPageBroughtBack, packListStills, packListStoodStill, packsGeneration, pageShutDown, probeStandsForNoPacks, watchAudioPackStalls, watchListStalls, watchPageShutdown } from "../core/packs";
import type { FrameInfo, System, World } from "../core/world";
import { gesturePairReady, privatePairsReady } from "../faces/gesture-pulse";
import { bindPrivateList } from "./gesture-private";
import type { AudioLike } from "./audio-types";
import { isMenuReply, paidLead, purchaseReader } from "./purchases";
import { createLoader, MANIFEST_URL, PackedAudioUnavailable, statsLine as lineOf, type Loader, type LoaderDeps, type SoundStart } from "./loader";
import { lineSecondsFrom, lineTimingFrom, readManifest, type LineTiming, type Manifest } from "./manifest";
import { checkBands, createPlayer, laterLinesOfRow, type Player } from "./player";
import { takeDrawnFans } from "./card-fan";
import { liveGestures, type LiveGestures } from "./wordless";
import { createSoundSystem } from "./system";
import { SOUND_IS_SHIPPED } from "./tuning";
import { soundVisibility } from "./visibility";
import { pageWants, type LinesSetOff, type SoundsWanted } from "./wants";

export { sounding, isSounding, quiet, resound, useBook, forceOfSpeed, gainOfForce, unknownSoundIds, type Sounding } from "./log";
export { radioAt, radioRound } from "./radio";
export { setPlaces, clearPlaces, placeOf } from "./places";
export { bookFromManifest, lineSecondsFrom, lineTimingFrom, readManifest, type LineTiming, type Manifest, type WordTime, type WordlessStart } from "./manifest";
export { createLoader, isFirstNightLine, loadRank, statsLine, MANIFEST_URL, type Loader, type SoundStart, type StartState } from "./loader";
export { createPlayer, bandOf, busOf, checkBands, levelClassOf, liveLevelOf, type Player } from "./player";
export { SoundListError, gainDbOf, classOf, isBedRow, bedIdsFrom, fallsWithDistance, turnedDownUnderVoice, targetLufsOf, plainDbOf, type LevelAnswer, type LevelClass, type LevelPiece, type MixLevels } from "./levels";
export { createSoundSystem, lineKey, noteWordCut, RADIO_KEY, STATIC_KEY } from "./system";
export { SOUND, BED_IDS, plannedBook, soundingSpanOf, type SoundingSpan } from "./book";
export { peanutOnHead, PEANUT_ON_HAIR, PEANUT_ON_SCALP, type PeanutOnHead } from "./peanut";
export { hasHair, peanutsOnMen, stepPeanutsOnMen, PEANUT_ON_MAN, type PeanutOnMan } from "./peanutman";
export { SOUND_IS_SHIPPED } from "./tuning";
export { pageWants, type LinesSetOff, type PageWantsDeps, type SoundsWanted } from "./wants";

export class NoSoundError extends Error {
  constructor(readonly start: SoundStart) {
    super(`VR Poker: no game runs without its sound (kit/addenda/005): ${start.reason}`);
    this.name = "NoSoundError";
  }
}

export interface SoundDeps extends LoaderDeps {
  /** Makes the browser's audio context. Null when the browser has none. */
  makeAudio(): AudioLike | null;
}
export interface SoundOptions {
  manifestUrl?: string;
  /** Are the buyer's files on main yet (src/sound/tuning.ts, SOUND_IS_SHIPPED). */
  shipped?: boolean;
  /** How much memory the decoded lines may take; TUNING.decodedLinesMb when not given. */
  decodedLinesMb?: number;
}

/**
 * The sound of one page. The page has one (`sound`, below); a test makes its own with a made-up
 * audio context and a made-up site.
 */
export const createSound = (deps: Partial<SoundDeps> = {}, options: SoundOptions = {}) => {
  const c = theConfig;
  const clock = clockNumbers(c);
  const shipped = options.shipped ?? SOUND_IS_SHIPPED;
  let audio: AudioLike | null = null;
  let loader: Loader | null = null;
  let player: Player | null = null;
  let gestures: LiveGestures;
  let start: SoundStart | null = null;
  let preparing: Promise<SoundStart> | null = null;
  let sat = false;
  const purchaseLines = purchaseReader();
  const paid = new Set<string>();
  const menu = new Set<string>();
  let purchaseIds: string[] = [];
  const clearPurchases = () => {
    purchaseLines(null, paid);
    purchaseIds = [];
    menu.clear();
    loader?.preferPurchases([]);
  };
  // A desktop hide can span zero draws. End the speculative wait on the
  // seat signal itself, not on a later frame or native suspend completion.
  const visibility = soundVisibility(() => (sat && player && !pageShutDown() ? audio : null),
    () => { gestures?.pause(); player?.pauseJackets(); loader?.readBlockedPrefix(false); },
    // sitDown supplies player.resume, which also opens the master on success.
    { xrPlayerSitRetry: true });
  let list: Manifest | null = null;
  let listing: Promise<Manifest | null> | null = null;
  let extraLineReady: ((lineId: string) => boolean) | null = null;
  /** The talk's reader of the plays that are set off, handed in where the night is put together (src/core/systems.ts); none until then. */
  let linesSetOff: LinesSetOff | null = null;
  /** The faces' reader of the wordless sounds the men wait to make (B11507), handed in the same way; none until then. */
  let soundsWanted: SoundsWanted | null = null;
  const lineReady = (lineId: string): boolean => (loader?.lineReady(lineId) ?? true) && (extraLineReady ? extraLineReady(lineId) : true);

  /**
   * For a capture: reads the list of sounds and nothing else, so that a line lasts in a capture what
   * it lasts in live play. No audio context is made and no sound file is fetched.
   */
  const prepareList = (): Promise<Manifest | null> => {
    if (listing) return listing;
    listing = (async () => {
      try {
        const bytes = await (deps.fetchBytes ?? browserFetch)(options.manifestUrl ?? MANIFEST_URL);
        const raw = bytes ? JSON.parse(new TextDecoder().decode(bytes)) : null;
        list = bytes ? readManifest(raw).manifest : null;
        if (list) bindPrivateList(list, raw);
      } catch {
        list = null;
      }
      return list;
    })();
    return listing;
  };

  /**
   * True when the page must take the failed start and run no game:
   *   "cannot-decode"    this browser decoded neither set's probe (kit/addenda/005);
   *   "nothing-shipped"  the site has no list of sounds or no probe: a fault of the build. Until the
   *                      buyer's files are on main it runs silent with the stats line saying so (the
   *                      lead, Dec 2, 2026, 1:07 AM MT); from then on it is a failed start too.
   * Before `prepare` has answered it is true: nothing is known to play yet.
   */
  const mustFail = (s: SoundStart | null = start): boolean => !s || s.state === "cannot-decode" || (s.state === "nothing-shipped" && shipped);

  // B12735, B12747 (trial): the site's own files, with every ask of the sound's counted by the browser's frames
  // while it waits (`countStallsWhileAsked`), and the start's lists waited for no longer than a pack is (`waitedPacked`,
  // `watchedListFetch`).
  const counted = countStallsWhileAsked(() => (deps.now ? deps.now() : performance.now() / 1000));
  // B12801 (trial): on a site whose sound is in packs only, the loose probe does not stand in for a list of what is
  // in the packs that is not in hand (src/core/packs.ts, probeStandsForNoPacks): the probe's ask is then a failed
  // ask, and the start that has no other probe is the failed start, with its "Retry". Never a night with no file.
  const looseAllowed = async (url: string): Promise<boolean> => (await canFetchLooseAudio(url)) && !(await probeStandsForNoPacks(url));
  // B12840 (trial): where that list is not in hand because its last ask was let go of for standing still, the
  // list's own asks are spent and each cost the trial's seconds: the probe's ask says so (listsOver), and the
  // start does not ask the probe again (src/sound/loader.ts). A list that was refused or is not there is not this.
  // B12851 (trial): only a list let go of DURING this start counts (`stillsAtStart`, taken when the start begins):
  // what stood still before it, for another start on this page, ends nothing here. The answer is the real number
  // of asks made of that list, for the private error alone; 0 where the start asks as before.
  let stillsAtStart = packListStills();
  const listsOver = async (url: string): Promise<number> => {
    const asks = packListStills() > stillsAtStart ? packListStoodStill() : 0;
    return asks > 0 && (await probeStandsForNoPacks(url)) ? asks : 0;
  };
  // B12916 (trial): a start that has answered that it failed asks for nothing more. An ask of a probe that was let
  // go of while a list was still on its way is not carried on to the probe's pack when that list comes after.
  const startOver = (): boolean => start !== null && mustFail(start);
  const siteAsk = siteFetch({ packed: (url, told) => waitedPacked(url, startOver, told), looseAllowed, listsOver, fetch: watchedListFetch });
  const siteBytes = (url: string): Promise<ArrayBuffer | null> => counted(siteAsk(url));

  const prepare = (prepareOptions?: { deferLoad?: boolean }): Promise<SoundStart> => {
    if (preparing) return preparing;
    preparing = (async () => {
      try {
        audio = deps.makeAudio ? deps.makeAudio() : browserAudio();
      } catch {
        audio = null;
      }
      if (!audio) {
        start = { state: "cannot-decode", set: null, reason: "this browser gave no audio context: the game's sound cannot be decoded or played", probes: [] };
        (deps.log ?? ((t: string) => console.warn(`VR Poker sound: ${t}`)))(start.reason);
        return start;
      }
      const context = audio;
      // Silent until "Sit down": a browser that lets a page's audio run without a press is held all the same.
      if (context.state === "running") await context.suspend().catch(() => {});
      // B11463: the start is let go when the page shuts down for good (a pagehide that does not keep the page) or
      // when the pack caches are cleared after it began: from then on it makes no request. A request the browser
      // interrupts while the page lives is not this: it is a failed ask, asked again.
      const born = packsGeneration();
      const letGo = () => pageShutDown() || deps.letGo?.() === true || packsGeneration() !== born;
      stillsAtStart = packListStills();
      watchPageShutdown();
      loader = createLoader(
        {
          fetchBytes: deps.fetchBytes ?? siteBytes,
          decode: deps.decode ?? ((bytes) => context.decodeAudioData(bytes)),
          log: deps.log,
          now: deps.now,
          letGo,
        },
        {
          manifestUrl: options.manifestUrl,
          onPrivatePair: pair => {
            if (!loader || letGo()) return;
            gestures = liveGestures(loader.manifest(), c,
              id => !letGo() && pair.current() && privatePairsReady() && loader?.isLineLoaded(id) === true,
              pair.cuts, pair.windows, "table", true);
          },
          packedOpening: deps.fetchBytes ? undefined : hasPackedOpening,
          purchaseReady: deps.fetchBytes ? undefined : isPurchaseAudioReady,
          packedReady: deps.fetchBytes ? undefined : isPackedAudioReady,
          separatePack: deps.fetchBytes ? undefined : hasSeparateAudioPack,
          decodedLinesMb: options.decodedLinesMb,
          // A line is decoded at the context's rate, in the channels of audio/FORMAT.json's talk (one).
          decodedLineBytesPerSecond: context.sampleRate * ((format as { game?: { talk?: { channels?: number } } }).game?.talk?.channels ?? 1) * 4,
        },
      );
      // B11524 (trial): a page the browser kept and brings back whole gives the files this loader gave up their
      // asks once over. The pageshow asks nothing and starts nothing (src/sound/loader.ts, broughtBack).
      const mine = loader;
      onPageBroughtBack(() => mine.broughtBack());
      // B12689, B12735 (trial, over S1): the page does not always draw (before the start has answered; before "Sit
      // down", where one still frame is drawn and no more). The sound's own asks of a pack are counted by the
      // browser's frames meanwhile (`siteBytes`, `countStallsWhileAsked`).
      start = await loader.start();
      if (start.state === "ready") {
        // The check at load (M39): a row through a band with a loudness and no lufsAfterBand stops the
        // start here, with the error that names it, and not a night in the middle.
        const listed = loader.manifest();
        // Private F1 only. This onset-only read cannot request a file or delay a line.
        gestures = liveGestures(listed, c, id => gesturePairReady(id) && loader?.isLineLoaded(id) === true);
        if (listed) {
          try {
            checkBands(listed, c.mix);
          } catch (e) {
            (deps.log ?? ((t: string) => console.warn(`VR Poker sound: ${t}`)))((e as Error).message);
            throw e;
          }
        }
        // Made at load, and silent: its master level is 0 and the context is not resumed before the press.
        player = createPlayer({ audio: context, loader, config: c, clock, ownsPause: visibility.ownsPause,
          canResumeBed: () => sat && !visibility.isHidden() && !letGo() });
        if (!prepareOptions?.deferLoad) loader.begin();
      }
      return start;
    })();
    return preparing;
  };

  const draw = (world: Readonly<World>, frame: FrameInfo) => {
    // In capture nothing plays (kit/12-SOUND.md, section 8). A capture's frame has a number; a live one has -1.
    if (world.mode === "capture" || frame.frame >= 0 || !player || !loader) return;
    // B12624 (trial): once a frame, a sound pack whose transfer stands still is stopped (src/core/packs.ts). Only on
    // the site's own packs, and by the same clock as the loader's waits.
    if (!deps.fetchBytes) watchAudioPackStalls(deps.now ? deps.now() : performance.now() / 1000);
    // The page's wants (wants.ts): the radio's pieces, the lines the talk has answered with, and the first lines
    // of the plays that are set off, where the talk's reader has been handed in (`setLinesSetOff`).
    const held = loader;
    // Leave can precede standUp by the whole farewell.
    const live = sat && world.mode === "live" && !world.game?.view?.nightOver;
    if (!live && (menu.size || purchaseIds.length)) clearPurchases();
    const before = menu.size;
    // Only what the talk has actually queued, or the remaining entries of
    // the fixed goodbye sequence already speaking. Nothing survives a draw.
    const farewell: string[] | null = sat && world.mode === "live" && world.game?.view?.nightOver ? [] : null;
    const resident: string[] = [];
    const wanted = pageWants(world, { fileState: (id) => held.fileState(id), clock, config: c, linesSetOff, soundsWanted,
      pendingSound: live ? id => resident.push(id) : undefined,
      pendingLine: live ? id => {
        if (isMenuReply(id)) menu.add(id);
        if (id.startsWith("A2.")) resident.push(id);
      } : farewell ? id => {
        if (id === "E9.03" || id === "E9.04" || id === "E9.05") farewell.push(id);
      } : undefined });
    if (farewell) {
      for (const line of world.talk.speaking) {
        if (line.momentId === "E9.m02" && line.cutTick === null && line.endTick > world.tick)
          farewell.push(...laterLinesOfRow(line.momentId, line.lineId));
      }
      if (farewell.length) held.readFarewell(farewell);
    }
    if (live) {
      const lines = purchaseLines(world.shop, paid);
      if (lines) purchaseIds = lines;
      if (lines || menu.size !== before) held.preferPurchases(purchaseIds, paidLead(world.shop, world.game?.view?.nightNumber ?? 0), paid, menu);
      // The transfer can finish between draws with no change in the shop.
      if (paid.size || menu.size) held.readPaidReply();
      // pageWants visits speech before gestures. Offer the resident-only slot
      // to shuffle calls first, then waiting gestures, after paid replies.
      if (resident.length) held.readFarewell(resident);
    }
    if (wanted.length) loader.want(wanted);
    player.sync(world, gestures, sat && world.mode === "live" ? frame.xrListenerHead : undefined,
      live ? takeDrawnFans(world, frame) : undefined);
    held.readBlockedPrefix(live && !visibility.isHidden(), world.talk.speaking, world.tick);
  };

  const logged = createSoundSystem({
      observeReach(world) {
        if (sat && world.mode !== "capture") player?.observeReach(world);
        if (gestures && sat && !visibility.isHidden()) gestures.step(world);
      },
      guard(world) {
        // No game runs without its sound and without a word about it. A capture needs no sound to run:
        // nothing plays in it, and its log is the same with or without the files.
        if (world.mode === "capture") return;
        // A page that never asked for the sound at all (a test of another folder) is let through; its
        // stats line says "sound: not started".
        if (preparing && mustFail(start)) throw new NoSoundError(start ?? { state: "cannot-decode", set: null, reason: "the sound's start has not answered yet", probes: [] });
      },
    });
  const system: System = {
    ...logged,
    step(world, inputs, tick, ctx) {
      const rows = world.sound.events, first = rows.length;
      logged.step(world, inputs, tick, ctx);
      if (sat && player && world.mode === "live" && !visibility.isHidden()) {
        for (let i = first; i < rows.length; i++)
          if (rows[i].id === "money.jacket") player.observeJacket(world, i);
      }
    },
    draw,
  };

  return {
    system,
    /** At load, in every mode but capture. Decodes the probes, picks the set, starts the loading. Asked twice, it answers the same. */
    prepare,
    mustFail,
    /** What `prepare` found; null before it has answered. */
    started: () => start,
    /**
     * "Sit down" was pressed. Call it from the press itself, before anything is awaited: a browser
     * lets sound start only from a press. False when no game may run: the failed start, or the
     * start has not answered yet (the page shows the button only after `prepare` has).
     */
    sitDown(): boolean {
      if (mustFail(start)) return false;
      sat = true;
      loader?.begin();
      if (player) visibility.start(player.resume(), player.resume);
      return true;
    },
    /** Live seat: desktop tab visibility, graphics holds on either display, and trusted gesture retries. */
    visibility: visibility.visibility,
    /** Starts fetching queued voice/sfx clips when `prepare({ deferLoad: true })` deferred them until after frame 0. */
    beginLoading(): void {
      loader?.begin();
    },
    /** The night ended or the player left: silent again. */
    standUp() {
      sat = false;
      gestures?.pause();
      loader?.readBlockedPrefix(false);
      clearPurchases();
      visibility.leave();
      player?.standUp();
    },
    /** Resolves when the button's share of the files is loaded (kit/02-SUBJECT.md, Progressive loading). */
    buttonReady: (): Promise<void> => prepare().then(() => loader?.buttonReady),
    /** True only when the line's sound is decoded and can start on this tick. */
    isLineLoaded: (lineId: string): boolean => loader?.isLineLoaded(lineId) ?? false,
    /** Read by talk at line start (B2264): true only when the row's voice file and any registered extra gate (e.g. face file) are both in. */
    lineReady,
    /** Registers an extra readiness gate (e.g. face file ready) combined into `lineReady`, read by talk at line start (B2264). */
    setExtraLineReady: (fn: ((lineId: string) => boolean) | null): void => {
      extraLineReady = fn;
    },
    /** Hands in the reader of the first lines of the plays that are set off (B11161): the page asks for them as it asks for the lines that are coming. */
    setLinesSetOff: (fn: LinesSetOff | null): void => {
      linesSetOff = fn;
    },
    /** Hands in the reader of the wordless sounds the men wait to make (B11507): the page asks for their files as it asks for the lines that are coming. */
    setSoundsWanted: (fn: SoundsWanted | null): void => {
      soundsWanted = fn;
    },
    /** The measured length of a line's voice file, from the list; undefined: the line plays silent, timed by its words. */
    lineSeconds: (lineId: string): number | undefined => (loader ? loader.lineSeconds(lineId) : list ? lineSecondsFrom(list)(lineId) : undefined),
    /** A line's word times and checked start and end as the list carries them; undefined when it carries none, or before the list is read. */
    lineTiming: (lineId: string): LineTiming | undefined => (loader ? loader.lineTiming(lineId) : list ? lineTimingFrom(list)(lineId) : undefined),
    prepareList,
    /** A thing was just bought, or is about to sound: its files first. */
    want: (ids: readonly string[]) => loader?.want(ids),
    stats: () => ({ start, loader: loader?.stats() ?? null, player: player?.stats() ?? null, sat }),
    /** The one line for `?stats=1` and for the text of `?mode=probe`: which set was loaded. */
    statsLine: (): string => {
      if (!start) return preparing ? "sound: finding which set this browser decodes" : "sound: not started";
      const line = loader ? lineOf(loader.stats(), start) : `sound: NONE (${start.state}): ${start.reason}`;
      if (start.state === "nothing-shipped" && !shipped) return `${line} [the game runs silent: the sound files are not on main yet]`;
      const p = player?.stats();
      return p ? `${line}; ${p.running ? `playing ${p.playing}` : 'silent until "Sit down"'}${p.notLoaded ? `, ${p.notLoaded} skipped for a file not loaded${p.skipped.length ? ` (${p.skipped.map((r) => `${r.id} piece ${r.piece + 1} at tick ${r.tick}: its file was ${r.file}`).join("; ")})` : ""}` : ""}${p.noLevel ? `, ${p.noLevel} played with no listed level` : ""}${p.heldByPeak ? `, ${p.heldByPeak} lines held by their peak` : ""}${p.guardWatched ? `, guard held ${p.guardHolds} times, ${(p.guardHeldSeconds * 1000).toFixed(1)} ms in all, deepest ${p.guardDeepestDb.toFixed(2)} dB${p.guardUnseenSeconds > 0 ? ` (${p.guardUnseenSeconds.toFixed(2)} s not seen)` : ""}` : ""}, ${p.limiter === "on" ? "limiter on, the fixed curve behind it" : p.limiter === "loading" ? "limiter loading, the fixed curve alone until it is in" : `limiter NOT on (${p.limiterWhy ?? "no reason given"}): the fixed curve alone`}` : line;
    },
    /** For tests. */
    parts: () => ({ audio, loader, player }),
  };
};
export type Sound = ReturnType<typeof createSound>;

/** What the browser's own fetch is here: given, so that a test can stand in for the site. */
export interface SiteIo {
  /** Transfer and wait information for this ask alone. */
  packed(url: string, told?: AudioPackNotice): Promise<ArrayBuffer | null>;
  looseAllowed(url: string): Promise<boolean>;
  /** B12840, B12851 (trial). Not allowed, and asking again cannot mend it in this start: the list it needs stood
   * still. The number of asks made of that list; 0 when it is not so. */
  listsOver?(url: string): Promise<number>;
  fetch(url: string): Promise<{ ok: boolean; status: number; headers: { get(name: string): string | null }; arrayBuffer(): Promise<ArrayBuffer> }>;
}
/**
 * A file of the site. It answers null only where the site SAYS the file is not there (the loader then asks no
 * more): HTTP 404 or 410, or the site's own page in the file's place. Everything else that brings no bytes is a
 * failed load and THROWS (the loader asks again, LOAD_ASKS times in all; the lead's B9255): the fetch itself
 * failing, a body cut short, any other status, and a file of a site in packs that no pack gave. That last one
 * cannot be told apart here from a file that is in no pack: src/core/packs.ts answers null for both (read, not
 * changed), so it is asked the same three times, and each further ask of a file that is in no pack costs no fetch.
 */
export const siteFetch =
  (io: SiteIo) =>
  async (url: string): Promise<ArrayBuffer | null> => {
    // A pack that returns after a reset can answer null. That is NOT
    // permission for the abandoned loader to start a loose decoder probe.
    const born = packsGeneration();
    const gone = () => pageShutDown() || packsGeneration() !== born;
    if (gone()) return null;
    const told: AudioPackNotice = {};
    const packed = await io.packed(url, told);
    if (gone()) return null;
    if (packed) return packed;
    const allowed = await io.looseAllowed(url);
    if (gone()) return null;
    if (!allowed) {
      const listAsks = (await io.listsOver?.(url)) ?? 0;
      if (gone()) return null;
      // The number is on this error alone (it is caught by the start and shown nowhere): no word of the page changes.
      throw Object.assign(new PackedAudioUnavailable("no pack gave it: a pack or the list of packs did not come, or the file is in no pack"), listAsks > 0 ? { listsOver: true, listAsks } : {}, told);
    }
    const answer = await io.fetch(url);
    if (answer.status === 404 || answer.status === 410) return null;
    // B11455: an answer under 500 that is not ok is the site's own word (it is not asked again at the start); a
    // 5xx is a failed request as a thrown one is.
    if (!answer.ok) throw Object.assign(new Error(`the site answered ${answer.status}`), { siteSaysNo: answer.status < 500 });
    // A site that answers a missing file with its own page is "not on the site" too.
    if ((answer.headers.get("content-type") ?? "").startsWith("text/html")) return null;
    return answer.arrayBuffer();
  };
/**
 * B12689, B12735 (trial). Looks at the sound packs on their way once for every frame the BROWSER gives
 * (requestAnimationFrame), for as long as an ask of a file made by the sound has not answered: before the start has
 * answered, before "Sit down", and in the night as well (there the sound's own draw looks too: the seconds are the
 * clock's, so two looks in one frame count no more than one). A page that is hidden gets no frame, so its time is
 * not counted; a long pause counts one small step (watchAudioPackStalls). It asks the browser for no frame when the
 * sound waits for no file, after the page shut down for good, or for asks made before the packs were cleared; and
 * where the browser gives no frames nothing is counted (as before). It asks nothing and decides nothing of the
 * game: a pack it stops is a failed ask, asked again by the rules already there.
 */
const countStallsWhileAsked = (now: () => number): (<T>(ask: Promise<T>) => Promise<T>) => {
  const g = globalThis as { requestAnimationFrame?: (f: () => void) => number; cancelAnimationFrame?: (id: number) => void };
  let born = packsGeneration();
  let asked = 0;
  let id: number | null = null;
  const frame = () => {
    id = null;
    if (asked <= 0 || pageShutDown()) return;
    // The packs were cleared: what was asked before is let go (the list of sounds' request with it), and counted no more.
    if (packsGeneration() !== born) return watchListWaits(now());
    watchAudioPackStalls(now());
    // B12760 (trial): the body of a list of the packs that stands still is let go of there, by the same frames.
    watchListStalls(now());
    watchListWaits(now());
    id = g.requestAnimationFrame!(frame);
  };
  return (ask) => {
    if (typeof g.requestAnimationFrame !== "function") return ask;
    const mine = packsGeneration();
    if (mine !== born) {
      born = mine;
      asked = 0;
    }
    asked++;
    if (id === null) {
      listsLookedAt = null;
      id = g.requestAnimationFrame(frame);
    }
    const over = () => {
      if (mine !== born || --asked > 0 || id === null) return;
      if (typeof g.cancelAnimationFrame === "function") g.cancelAnimationFrame(id);
      id = null;
    };
    ask.then(over, over);
    return ask;
  };
};

/**
 * B12714, B12747 (trial). The three lists the sound reads before any sound pack (the list of sounds, the list of
 * packs, the list of what is in the packs) are waited for HERE, at the sound's own asks, and nowhere else: what
 * src/core/packs.ts watches is not widened (sound packs only). Counted by the same frames as the packs
 * (`countStallsWhileAsked`: a hidden page counts nothing, a long pause counts one small step).
 *   - The list of sounds is the sound's own request: it is stopped when it has brought no byte for
 *     LIST_STALL_SECONDS, never while it moves. A stopped ask is a failed ask.
 *   - The two lists of the packs are asked inside src/core/packs.ts, which gives them no way to be stopped and
 *     shows no byte of them. So only the WAIT is ended here, after LIST_STALL_SECONDS in which the ask waited and
 *     nothing was on its way (no sound pack, and no body of a list: B12760): the ask is taken as failed; the request itself stays with the browser, and an
 *     answer that comes late is taken by the next ask.
 * A failed ask goes the way it always went (src/sound/loader.ts: asked LOAD_ASKS times, then the failed start, or
 * the file given up). The two numbers repeat S1's (src/core/packs.ts); they are the trial's, not the buyer's.
 */
const LIST_STALL_SECONDS = 30;
const LIST_STEP_SECONDS = 0.25;
interface ListWait { born: number; still: number; moved: boolean; counted(): boolean; stop(): void; drop?(): void }
const listWaits = new Set<ListWait>();
let listsLookedAt: number | null = null;
const watchListWaits = (now: number): void => {
  const step = listsLookedAt === null ? 0 : Math.min(Math.max(now - listsLookedAt, 0), LIST_STEP_SECONDS);
  listsLookedAt = now;
  for (const w of [...listWaits]) {
    // Of asks made before the packs were cleared: let go with them, not counted.
    if (w.born !== packsGeneration()) {
      listWaits.delete(w);
      w.drop?.();
      continue;
    }
    if (w.moved || !w.counted()) {
      w.moved = false;
      w.still = 0;
      continue;
    }
    w.still += step;
    if (w.still < LIST_STALL_SECONDS) continue;
    listWaits.delete(w);
    w.stop();
  }
};
/** For tests: the sound's asks of a list that are being counted now. */
export const getListWaits = (): number => listWaits.size;
const framesGiven = (): boolean => typeof (globalThis as { requestAnimationFrame?: unknown }).requestAnimationFrame === "function";

/**
 * B12916 (trial). A probe file asked of its pack, in two steps, so that the pack is not asked for by a start that
 * is over. The first step waits for the two lists exactly as the one ask did (the folder's own name is in no pack:
 * src/core/packs.ts reads its lists for it, asks no pack and answers null); the second is the ask as it was. A
 * list that comes while the start still waits is used as before, by the ask that is waiting for it then, and
 * nothing here counts time. Over: this ask was let go of, the start answered that it failed, the page shut down
 * for good, or the pack caches were cleared.
 */
const PROBE_FILE = /(^|\/)audio\/[^/]+\/decode-test\.[^/]+$/;
const packedProbe = async (url: string, askOver: () => boolean, told?: AudioPackNotice): Promise<ArrayBuffer | null> => {
  const born = packsGeneration();
  // A page that shut down, or caches that were cleared, answer null as they did (siteFetch then asks nothing);
  // an ask nobody waits for any more ends as a failed ask.
  const gone = () => pageShutDown() || packsGeneration() !== born;
  const stopped = () => new Error("this ask of a probe is over: its pack is not asked for");
  if (gone()) return null;
  if (askOver()) throw stopped();
  await fetchPackedAudio(url.slice(0, url.indexOf("audio/") + "audio/".length));
  if (gone()) return null;
  if (askOver()) throw stopped();
  return fetchPackedAudio(url, told);
};

const waitedPacked = (url: string, startOver?: () => boolean, told?: AudioPackNotice): Promise<ArrayBuffer | null> => {
  // An ask that was let go of here (its list stood still) is over too: the loader has already taken it as failed.
  let letGo = false;
  const asked = startOver && PROBE_FILE.test(url.split("?")[0].split("#")[0]) ? packedProbe(url, () => letGo || startOver(), told) : fetchPackedAudio(url, told);
  if (!framesGiven()) return asked;
  return new Promise<ArrayBuffer | null>((give, refuse) => {
    const w: ListWait = {
      born: packsGeneration(), still: 0, moved: true, counted: () => getWatchedAudioTransfers() === 0 && getWatchedListTransfers() === 0,
      stop: () => {
        letGo = true;
        refuse(new Error("the list of packs, or the list of what is in them, stood still: the ask is taken as failed"));
      },
    };
    listWaits.add(w);
    void asked.then(give, refuse).finally(() => listWaits.delete(w));
  });
};

const watchedListFetch = async (url: string): Promise<Response> => {
  // B12862 (trial): a probe file asked for as a file of its own is waited for as the list of sounds is. It is asked
  // only by the start, before "Sit down"; with no watch, one that stood still kept the start waiting with no end.
  if (!framesGiven() || !/(^|\/)audio\/(manifest\.json|[^/]+\/decode-test\.[^/]+)$/.test(url) || typeof AbortController !== "function" || typeof TransformStream !== "function") return fetch(url);
  const stop = new AbortController();
  const abort = () => {
    try {
      stop.abort();
    } catch {
      /* already over */
    }
  };
  const w: ListWait = { born: packsGeneration(), still: 0, moved: true, counted: () => true, stop: abort, drop: abort };
  listWaits.add(w);
  try {
    const res = await fetch(url, { signal: stop.signal });
    w.moved = true;
    if (!res.ok || !res.body) {
      listWaits.delete(w);
      return res;
    }
    const body = res.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform: (piece, to) => {
        w.moved = true;
        to.enqueue(piece);
      },
      flush: () => {
        listWaits.delete(w);
      },
    }));
    return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
  } catch (e) {
    listWaits.delete(w);
    throw e;
  }
};

const browserFetch = siteFetch({ packed: fetchPackedAudio, looseAllowed: canFetchLooseAudio, fetch: (url) => fetch(url) });

const browserAudio = (): AudioLike | null => {
  const w = globalThis as unknown as { AudioContext?: new (o?: object) => unknown; webkitAudioContext?: new (o?: object) => unknown };
  const Make = w.AudioContext ?? w.webkitAudioContext;
  if (!Make) return null;
  // The files are decoded in a context of their own rate where the browser allows one (pipeline/format:
  // a loop then keeps its length to the sample). The rate is read from audio/FORMAT.json, never repeated.
  const rate = (format as { game?: { effectsAndLoops?: { sampleRate?: number } } }).game?.effectsAndLoops?.sampleRate;
  let made: unknown;
  try {
    made = rate ? new Make({ sampleRate: rate, latencyHint: "interactive" }) : new Make();
  } catch {
    made = new Make();
  }
  return made as AudioLike;
};

/** The page's own sound. Nothing is made, fetched or played until `sound.prepare()` is called. */
export const sound = createSound();
/** The system for the slot "sound" (src/core/systems.ts). */
export const system: System = sound.system;
/** The same three, by the names the page and the talk engine may import alone. */
export const prepareSound = () => sound.prepare();
export const sitDownSound = () => sound.sitDown();
export const isLineLoaded = (lineId: string) => sound.isLineLoaded(lineId);

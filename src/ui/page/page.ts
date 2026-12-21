// The page of kit/02-SUBJECT.md, "The page and the seat": the picture of the room from the seat, one
// main button "Sit down", under it, small, How to play and Credits, and nothing over the men. On a
// phone or tablet, with no WebGL2, after a failed start or when the sound cannot be decoded
// (kit/addenda/005): the picture and one sentence. Every word comes from src/copy.ts.
//
// The page is not the world: it may use the browser's frame callback for its own readout
// (?stats=1, ?mode=probe) and to see the night end. Nothing here reaches a pixel of the game or a
// decision, and nothing here makes a sound.
import { copy } from "../../copy";
import { onPackProgress, onPageShutdown, pageShutDown } from "../../core/packs";
import { siteWorker } from "../../core/release";
import type { Page } from "../../core/world";
import { ui } from "../tuning";
import { createWindow, probeText, statsLine, summarise, type FrameSummary } from "./meter";
import { LOBBY_STILL_META, lobbyStillImg, type LobbyStillMeta } from "./still";
import { openOwnPage, ownPageOf, readFrame } from "./ownpage";

export type PageState = "first" | "phone" | "noWebgl" | "failedStart" | "noSound" | "sitting" | "seated";
export type Failure = "noWebgl" | "failedStart" | "noSound";

export interface PageHandle {
  /** src/main.ts hands over the Page (src/core/CONTRACT.md, section G). */
  attach(page: Page): void;
  /** The picture and one sentence. */
  fail(kind: Failure): void;
  /** The game has drawn the first view into #view: the still and its stand-in flag go. */
  showGameFrame(): void;
  /** One drawn frame's time stamp from the engine, for the readout and the probe (a headset's frames). */
  noteFrame(stampMs: number): void;
  state(): PageState | "bare";
}

type Tag = keyof HTMLElementTagNameMap;
const el = <K extends Tag>(tag: K, attrs: Record<string, string> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
};

const bare: PageHandle = { attach: () => {}, fail: () => {}, showGameFrame: () => {}, noteFrame: () => {}, state: () => "bare" };
let built: PageHandle | null = null;

/** True when this browser can give a WebGL2 context. Also reads the graphics card's name for the probe. */
const graphics = (): { webgl2: boolean; renderer: string } => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return { webgl2: false, renderer: "" };
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { webgl2: true, renderer };
  } catch {
    return { webgl2: false, renderer: "" };
  }
};

/** Builds the page once. In capture, autopilot and face modes the page stays the bare picture. */
export const buildPage = (): PageHandle => {
  if (built) return built;
  const params = new URLSearchParams(location.search);
  const mode = params.get("mode") ?? "live";
  if (mode === "capture" || mode === "autopilot" || mode === "face") return (built = bare);
  const probing = mode === "probe";
  const stage = document.getElementById("stage");
  if (!stage) return (built = bare);

  document.title = copy.title;
  let state: PageState = "first";
  let page: Page | null = null;
  let headset: boolean | null = null;
  let inHeadset = false;
  let engineFrames = false;
  let loadingSeat = false;
  let restoreLoading: (() => void) | null = null;

  // ---- the picture ----
  // B2821 (1): Real frame of the game from the same commit as the built folder (never the old stand-in drawing).
  const still = el("div", { id: "still", role: "img", "aria-label": copy.page.pictureName });
  still.append(lobbyStillImg(copy.page.pictureName));
  stage.prepend(still);
  fetch(LOBBY_STILL_META)
    .then((r) => (r.ok ? (r.json() as Promise<Partial<LobbyStillMeta>>) : null))
    .then((meta) => {
      if (meta?.commit && !pageShutDown()) still.dataset.lobbyCommit = meta.commit;
    })
    .catch(() => {});
  document.getElementById("view")?.setAttribute("aria-label", copy.page.pictureName);

  // ---- the controls ----
  const loadBar = el("div", { id: "load-bar", "aria-hidden": "true", hidden: "" });
  const loadLabel = el("span", { id: "load-label", role: "status", "aria-live": "polite", hidden: "" });
  const say = el("p", { id: "say", role: "status" });
  const sit = el("button", { id: "sit", type: "button", "aria-label": copy.page.sitDownName }, copy.page.sitDown);
  const howOpen = el("button", { id: "how-open", type: "button", class: "small", "aria-haspopup": "dialog" }, copy.page.howToPlay);
  const creditsOpen = el("button", { id: "credits-open", type: "button", class: "small", "aria-haspopup": "dialog" }, copy.page.credits);
  // The game as its own page (src/ui/page/ownpage.ts): only inside a frame that is not allowed the headset's
  // feature. On a host that serves nothing as a top page, a sentence and no link. Elsewhere a real link to this
  // document's own address (nothing after its path), opened by the visitor's press; the words and the address
  // under it come up only after that press, and go when the visitor sits down.
  const framePolicy = readFrame(window);
  const own = ownPageOf(framePolicy, location.href);
  const ownAddressText = own.kind === "link" ? own.address : "";
  const ownOpen = el("a", { id: "own-page", class: "small", href: ownAddressText, target: "_blank", rel: "noopener" }, copy.page.ownPage);
  const ownSay = el("p", { id: "own-say" });
  const ownAddress = el("input", { id: "own-address", type: "text", readonly: "", value: ownAddressText, "aria-label": copy.page.ownPageAddressName });
  const ownHelp = el("div", { id: "own-help", role: "status", hidden: "" }, ownSay, ownAddress);
  ownOpen.addEventListener("click", (e) => {
    e.preventDefault();
    if (own.kind !== "link") return;
    const opened = openOwnPage(window, own.address);
    ownSay.textContent = opened ? copy.page.ownPageOpened : copy.page.ownPageFailed;
    ownHelp.hidden = false;
    document.body.dataset.ownPage = opened ? "opened" : "failed";
  });
  ownAddress.addEventListener("focus", () => ownAddress.select());
  if (own.kind !== "none") document.body.dataset.ownPage = own.kind;
  const controls = el("div", { id: "controls" }, sit, el("div", { id: "small" }, howOpen, creditsOpen, ...(own.kind === "link" ? [ownOpen] : [])));
  const retry = el("button", { id: "retry", type: "button", class: "small", hidden: "" }, copy.page.retry);
  retry.addEventListener("click", () => location.reload());
  const panel = el("div", { id: "panel" }, loadBar, el("h1", { id: "title" }, copy.title), say, controls, retry, loadLabel, ...(own.kind === "link" ? [ownHelp] : []));
  const hideLoading = () => {
    loadLabel.hidden = true;
    loadBar.hidden = true;
  };
  const main = el("main", { id: "page" });
  stage.replaceWith(main);
  main.append(stage, panel);

  // ---- How to play and Credits ----
  const dialog = (id: string, title: string, body: Node[]): HTMLDialogElement => {
    const heading = el("h2", { id: `${id}-title` }, title);
    const close = el("button", { type: "button", class: "close" }, copy.page.close);
    const box = el("dialog", { id, "aria-labelledby": heading.id }, el("header", {}, heading, close), ...body);
    close.addEventListener("click", () => box.close());
    // A press on the dim around the card closes it, as Escape does.
    box.addEventListener("click", (e) => {
      if (e.target !== box) return;
      // The backdrop and the card's own padding both target the dialog.
      const { left, right, top, bottom } = box.getBoundingClientRect();
      if (e.clientX < left || e.clientX >= right || e.clientY < top || e.clientY >= bottom) box.close();
    });
    document.body.append(box);
    return box;
  };
  const rows = (pairs: readonly (readonly [string, string])[]): HTMLElement => {
    const list = el("dl");
    for (const [name, what] of pairs) list.append(el("dt", {}, name), el("dd", {}, what));
    return list;
  };
  const headsetBrowser = ui.page.headsetBrowsers.some((name) => navigator.userAgent.includes(name));
  const liveHeadset = mode === "live" && headsetBrowser && own.kind === "none";
  // A top-page policy denial is fixed for this document; device support can change.
  const topDenied = liveHeadset && !framePolicy.framed && framePolicy.allowed === false;
  const h = copy.howTo;
  const howTo = dialog("how-to", h.title, [
    el("p", {}, h.intro),
    el("h3", {}, h.pokerTitle),
    el("p", {}, h.pokerIntro),
    Object.assign(rows(h.pokerKeys), { id: "poker-keys" }),
    el("h3", {}, h.movesTitle),
    rows(h.moves),
    el("h3", {}, h.helpTitle),
    el("p", {}, h.help),
    el("h3", {}, h.headsetTitle),
    ...(own.kind === "unavailable" ? [] : [el("p", {}, topDenied ? copy.page.headsetTrackingDenied : h.headset)]),
    ...(own.kind === "none" ? [] : [el("p", { id: "how-own-page" }, own.kind === "link" ? h.headsetFramed : h.headsetNotHere)]),
    el("h3", {}, h.mouseTitle),
    el("p", {}, h.mouseIntro),
    Object.assign(rows(h.mouseKeys), { id: "mouse-keys" }),
  ]);
  const credits = dialog("credits-box", copy.credits.title, copy.credits.lines.map((line) => el("p", {}, line)));
  howOpen.addEventListener("click", () => howTo.showModal());
  creditsOpen.addEventListener("click", () => credits.showModal());

  // ---- the readout and the probe's text end ----
  let stats: HTMLOutputElement | null = null;
  const showStats = (enabled: boolean) => {
    if (enabled && !stats) {
      stats = el("output", { id: "stats", "aria-label": copy.stats.name }, copy.stats.waiting);
      document.body.append(stats);
    } else if (!enabled && stats) {
      stats.remove();
      stats = null;
    }
  };
  // The lobby boots before main and can also run alone. At mount the parsed flag wins.
  showStats(params.get("stats") === "1");
  const probeSay = el("p", { id: "probe-say", role: "status" }, copy.probe.running);
  const probeOut = el("textarea", { id: "probe-text", readonly: "", rows: "14", "aria-label": copy.probe.textName });
  const probeCopy = el("button", { id: "probe-copy", type: "button" }, copy.probe.copy);
  const probeBox = el("section", { id: "probe", "aria-label": copy.probe.title, hidden: "" }, probeSay, probeOut, probeCopy);
  if (probing) document.body.append(probeBox);
  probeCopy.addEventListener("click", () => {
    probeOut.select();
    const done = (ok: boolean) => void (probeCopy.textContent = ok ? copy.probe.copied : copy.probe.notCopied);
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(probeOut.value).then(() => done(true), () => done(false));
    else done(false);
  });

  // ---- the states ----
  const sentences: Partial<Record<PageState, string>> = {
    phone: copy.page.phone,
    noWebgl: copy.page.noWebgl,
    failedStart: copy.page.failedStart,
    noSound: copy.page.noSound,
  };
  // Keep the farewell separate: a new support check retires only the previous hint.
  // A blocked frame already has its own directions. The press uses this same page policy.
  let lobbySentence = "";
  const refreshLobbyHint = () => {
    if (state !== "first" || pageShutDown()) return;
    let hint = "";
    if (topDenied) hint = copy.page.headsetTrackingDenied;
    else if (liveHeadset && headset === false) hint = copy.page.headsetUnavailable;
    const words = [lobbySentence, hint].filter(Boolean).join(" ");
    if (say.textContent !== words) say.textContent = words;
  };
  const set = (next: PageState, sentence = sentences[next] ?? "") => {
    state = next;
    document.body.dataset.page = next;
    if (next === "first") {
      lobbySentence = sentence;
      refreshLobbyHint();
    } else say.textContent = sentence;
    const playable = next === "first" || next === "sitting";
    controls.hidden = !playable;
    retry.hidden = next !== "failedStart";
    if (next !== "first") ownHelp.hidden = true;
    sit.textContent = next === "sitting" ? copy.page.sitting : copy.page.sitDown;
    // A narrow window can hide and then restore the lobby during the same
    // download. Hiding controls never completes that download.
    sit.disabled = next !== "first" || loadingSeat;
    sit.setAttribute("aria-busy", String(next === "sitting" || (next === "first" && loadingSeat)));
    if (!playable) hideLoading();
    else if (next === "first" && loadingSeat) restoreLoading?.();
    panel.hidden = next === "seated" && sentence === "";
    if (!playable) for (const box of [howTo, credits]) if (box.open) box.close();
  };
  const now = (): PageState => state;
  const failed = (): boolean => state === "noWebgl" || state === "failedStart" || state === "noSound";
  const fail = (kind: Failure) => {
    if (state === "noWebgl" || pageShutDown()) return;
    if ((state === "seated" || state === "sitting") && page) {
      try {
        page.standUp();
      } catch {
        // The start had already failed; the sentence is what the visitor needs.
      }
    }
    set(kind);
  };

  const narrow = matchMedia(`(max-width: ${ui.page.phoneMaxWidthPx}px)`);
  const touchOnly = matchMedia("(hover: none) and (pointer: coarse)");
  // A headset's browser is never a phone's, at any width (the lead's B8044 (7)): its windows can be made narrow,
  // and the game is played there. What a real headset's browser sends is UNKNOWN; the names are the tuning's.
  const isPhone = () => !headsetBrowser && (narrow.matches || touchOnly.matches);
  // A headset's browser inside such a frame is told at once, in the page's one sentence; a desk has the small link,
  // or on a host that serves nothing as a top page nothing new but a line in How to play.
  if (own.kind !== "none" && headsetBrowser) sentences.first = own.kind === "link" ? copy.page.ownPageHeadset : copy.page.headsetNotHere;
  const fit = () => {
    if (state === "first" && isPhone()) set("phone");
    else if (state === "phone" && !isPhone()) set("first");
  };
  narrow.addEventListener("change", fit);
  touchOnly.addEventListener("change", fit);

  const card = graphics();
  set("first");
  document.body.dataset.picture = "still";
  if (!card.webgl2) set("noWebgl");
  else fit();
  window.dispatchEvent(new Event("vr-poker-lobby"));
  // A start that throws before the Page is handed over (src/main.ts marks it on window.vrPoker.failed).
  window.addEventListener("error", () => {
    const api = (window as unknown as { vrPoker?: { failed?: string } }).vrPoker;
    if (api?.failed && !failed() && state !== "seated") fail("failedStart");
  });

  // ---- Sit down ----
  const seated = (answer?: { sessionRefused?: boolean }) => {
    // Do not let a late answer hide a failed-start screen or a return to the lobby.
    if (state !== "sitting" || pageShutDown()) return;
    // B8022 (b): a session that was asked for and not given is no headset session; the probe's text must not
    // name its frames a headset's.
    if (answer?.sessionRefused) inHeadset = false;
    set("seated", answer?.sessionRefused ? copy.seated.noSession : "");
    sit.blur();
    if (probing) startProbe();
  };
  const go = (withHeadset: boolean) => {
    if (!page) return seated();
    inHeadset = withHeadset;
    page.sitDown({ headset: withHeadset }).then(seated, () => fail("failedStart"));
  };
  sit.addEventListener("click", () => {
    if (state !== "first" || loadingSeat || pageShutDown()) return;
    set("sitting");
    // Keep sound and requestSession on this click's stack. The latest support check may still
    // be pending (or never answer). Only a known headset browser tries VR in that case.
    go(framePolicy.allowed !== false && (headset ?? headsetBrowser));
  });

  // ---- the page's own frame callback: the readout, the probe, and the end of the night ----
  const window120 = createWindow(ui.stats.window);
  let drawn = 0;
  let probeStamps: number[] | null = null;
  let probeLeft = 0;
  const info = (): { tier?: string; format?: { width: number; height: number }; hashes?: { commit?: string } } => {
    try {
      return (window as unknown as { vrPoker?: { info?: () => ReturnType<typeof info> } }).vrPoker?.info?.() ?? {};
    } catch {
      return {};
    }
  };
  const tierNow = () => info().tier ?? params.get("tier") ?? copy.probe.unknown;
  const finishProbe = (summary: FrameSummary | null) => {
    const view = document.getElementById("view") as HTMLCanvasElement | null;
    const size = info().format ?? { width: view?.width ?? 0, height: view?.height ?? 0 };
    probeOut.value = probeText({
      commit: info().hashes?.commit ?? "",
      tier: tierNow(),
      width: size.width,
      height: size.height,
      renderer: card.renderer,
      userAgent: navigator.userAgent,
      emulator: params.get("xr") === "emulator",
      inHeadset,
      summary,
      settleFrames: ui.probe.settle,
    });
    probeSay.textContent = copy.probe.done;
    probeBox.dataset.done = "1";
  };
  const startProbe = () => {
    probeSay.textContent = copy.probe.running;
    probeOut.value = "";
    probeCopy.textContent = copy.probe.copy;
    delete probeBox.dataset.done;
    probeBox.hidden = false;
    probeLeft = ui.probe.settle;
    probeStamps = [];
  };
  const frame = (stamp: number) => {
    drawn++;
    if (stats) {
      window120.add(stamp);
      if (drawn % ui.stats.every === 0) stats.textContent = statsLine(window120.summary(), tierNow());
    }
    if (probeStamps) {
      if (probeLeft > 0) probeLeft--;
      else {
        probeStamps.push(stamp);
        if (probeStamps.length > ui.probe.frames) {
          finishProbe(summarise(probeStamps));
          probeStamps = null;
        }
      }
    }
  };
  const loop = (stamp: number) => {
    if (pageShutDown()) return;
    if (!engineFrames) frame(stamp);
    if (state === "seated" && page) {
      let over = false;
      try {
        // A full live stage also draws the room's fade. A bare Page has only the farewell.
        over = page.readyForLobby?.() ?? page.world().game.over;
      } catch {
        over = false;
      }
      if (over) {
        page.standUp();
        inHeadset = false;
        set("first", own.kind === "unavailable" && headsetBrowser
          ? `${copy.page.over} ${copy.page.headsetNotHere}`
          : copy.page.over);
        fit();
        if (now() === "first") sit.focus();
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /**
   * The engine says a headset session has ended (Page.onSessionEnd): by the headset's own button, by the
   * browser, or with the night. The page's own frames do not run while a session draws, so this is how
   * the page hears of it. Back to the state before "seated": the panel shows and "Sit down" can be pressed again.
   */
  const sessionEnded = () => {
    if (state !== "seated" || !page || pageShutDown()) return;
    let over = false;
    try {
      over = page.world().game.over;
    } catch {
      over = false;
    }
    page.standUp();
    inHeadset = false;
    set("first", over ? copy.page.over : "");
    fit();
    if (now() === "first") sit.focus();
  };

  return (built = {
    attach(given) {
      page = given;
      if (given.stats !== undefined) showStats(given.stats);
      given.onSessionEnd(sessionEnded);
      // A headset can arrive or leave while this page stays open. Only update
      // the choice for the next press; never start or stop a session here.
      let generation = 0;
      const refresh = () => {
        const check = ++generation;
        headset = null;
        refreshLobbyHint();
        const answer = (can: boolean) => {
          if (check !== generation) return;
          headset = can;
          refreshLobbyHint();
        };
        given.canHeadset().then(answer, () => answer(false));
      };
      refresh();
      // Some browsers deny even the getter. Keep the ordinary support check
      // and mouse play available where the device event is unavailable.
      let xr: XRSystem | undefined;
      try {
        if (framePolicy.allowed !== false) xr = navigator.xr;
        xr?.addEventListener("devicechange", refresh);
      } catch {
        xr = undefined;
      }
      onPageShutdown(() => {
        generation++;
        xr?.removeEventListener("devicechange", refresh);
      });
      given.ready.catch(() => {
        if (!failed()) fail("failedStart");
      });
      if (given.buttonReady) {
        loadingSeat = true;
        sit.disabled = true;
        sit.setAttribute("aria-busy", String(state === "first"));
        const warm = Boolean(siteWorker()?.controller);
        let shownPct = 0;
        let latestPct = 0;
        const setLoadPct = (raw: number) => {
          shownPct = Math.max(shownPct, Math.min(100, Math.round(raw)));
          loadLabel.textContent = `Loading the room ${shownPct}%`;
          loadBar.style.width = `${shownPct}%`;
        };
        const showLoad = () => {
          if (state !== "first" || !sit.disabled || pageShutDown()) return;
          loadLabel.hidden = false;
          loadBar.hidden = false;
          setLoadPct(latestPct);
        };
        let unsub: (() => void) | null = onPackProgress(({ pct }) => {
          latestPct = Math.max(latestPct, pct);
          if (!loadLabel.hidden) setLoadPct(latestPct);
        });
        let warmTimer: ReturnType<typeof setTimeout> | null = null;
        if (!warm) {
          restoreLoading = showLoad;
          showLoad();
        } else {
          // B2907 (2b): on warm loads, reveal the label and bar whenever Sit down stays off > 0.5 s.
          warmTimer = setTimeout(() => {
            warmTimer = null;
            restoreLoading = showLoad;
            showLoad();
          }, 500);
        }
        let readyTimer: ReturnType<typeof setTimeout> | undefined;
        const stopLoading = () => {
          if (warmTimer !== null) {
            clearTimeout(warmTimer);
            warmTimer = null;
          }
          if (unsub) {
            unsub();
            unsub = null;
          }
        };
        const stopOnExit = onPageShutdown(() => {
          stopLoading();
          clearTimeout(readyTimer);
          restoreLoading = null;
        });
        const finishButtonReady = () => {
          stopLoading();
          if (pageShutDown()) return;
          const done = () => {
            stopOnExit();
            if (pageShutDown()) return;
            loadingSeat = false;
            restoreLoading = null;
            hideLoading();
            sit.disabled = state !== "first";
            if (state !== "sitting") sit.setAttribute("aria-busy", "false");
          };
          if (!loadLabel.hidden && state === "first") {
            setLoadPct(100);
            readyTimer = setTimeout(done, 20);
          } else {
            done();
          }
        };
        given.buttonReady.then(finishButtonReady, () => {
          if (!pageShutDown() && !failed()) fail("failedStart");
          finishButtonReady();
        });
      }
    },
    fail,
    showGameFrame() {
      document.body.dataset.picture = "game";
    },
    noteFrame(stampMs) {
      engineFrames = true;
      frame(stampMs);
    },
    state: () => state,
  });
};

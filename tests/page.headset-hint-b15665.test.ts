// B15665: real lobby, synthetic Page and DOM. No browser, network, XR session or drawing.
import { afterEach, expect, it, vi } from "vitest";
import { copy } from "../src/copy";

const denied = "This page does not allow headset tracking. Sit down starts mouse and keyboard play.";
const unavailable = "VR is unavailable here right now. Sit down starts mouse and keyboard play.";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

interface Options {
  visitor?: string;
  frame?: "private" | "public";
  policy?: boolean;
  api?: "absent" | "throws";
  narrow?: boolean;
  dark?: boolean;
  refusal?: boolean;
  loading?: boolean;
  probe?: boolean;
}

async function lobby(o: Options = {}) {
  const ids = new Map<string, ElementStub>();
  let focus: ElementStub | null = null;
  class ElementStub extends EventTarget {
    dataset: Record<string, string> = {};
    style = {};
    textContent = "";
    hidden = false;
    disabled = false;
    links: ElementStub[] = [];
    children: ElementStub[] = [];
    constructor(readonly tag: string) { super(); }
    setAttribute(name: string, value: string) {
      if (name === "id") ids.set(value, this);
      if (name === "hidden") this.hidden = true;
    }
    getAttribute() { return null; }
    append(...children: unknown[]) {
      for (const child of children) {
        if (typeof child === "string") this.textContent += child;
        if (child instanceof ElementStub) {
          this.children.push(child);
          this.links.push(...(child.tag === "a" ? [child] : child.links));
        }
      }
    }
    prepend() {}
    replaceWith() {}
    focus() { focus = this; }
    blur() { focus = null; }
    getContext() { return o.dark ? null : { getExtension: () => null, getParameter: () => "stub" }; }
  }
  ids.set("stage", new ElementStub("div"));
  const doc = {
    body: new ElementStub("body"),
    createElement: (tag: string) => new ElementStub(tag),
    getElementById: (id: string) => ids.get(id) ?? null,
    featurePolicy: o.policy === undefined ? undefined : { allowsFeature: () => o.policy },
  };
  const win = Object.assign(new EventTarget(), { document: doc, top: {} });
  if (!o.frame) win.top = win;
  const xr = new EventTarget();
  const nav = {
    userAgent: o.visitor ?? "Quest",
    get xr() {
      if (o.api === "throws") throw new Error("unreadable");
      return o.api === "absent" ? undefined : xr;
    },
  };
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("window", win);
  vi.stubGlobal("addEventListener", win.addEventListener.bind(win));
  vi.stubGlobal("document", doc);
  const url = new URL(o.frame === "private" ? "https://fixture.pplx.app/" : "https://example.org/");
  if (o.probe) url.search = "?mode=probe";
  vi.stubGlobal("location", url);
  vi.stubGlobal("navigator", nav);
  vi.stubGlobal("HTMLImageElement", ElementStub);
  vi.stubGlobal("fetch", async () => ({ ok: false }));
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: !!o.narrow }));
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => frames.push(fn));
  const { buildPage } = await import("../src/ui/page/page");
  const page = buildPage();
  const answers: Array<(answer: boolean | "reject") => void> = [];
  const check = vi.fn(async () => {
    if (!nav.xr) return false;
    return new Promise<boolean>((resolve, reject) => {
      answers.push(value => value === "reject" ? reject(new Error("probe failed")) : resolve(value));
    });
  });
  let end!: () => void;
  let ready!: () => void;
  const start = vi.fn(async () => ({ seed: 1, nightNumber: 1, sessionRefused: o.refusal }));
  const stop = vi.fn();
  page.attach({
    mode: o.probe ? "probe" : "live", ready: Promise.resolve(),
    buttonReady: o.loading ? new Promise<void>(resolve => { ready = resolve; }) : undefined,
    canHeadset: check, sitDown: start, standUp: stop, readyForLobby: () => true,
    onSessionEnd: fn => { end = fn; },
    world: () => { throw new Error("No game in this fixture"); },
  });
  const get = (id: string) => ids.get(id)!;
  const sit = get("sit");
  const flush = () => new Promise<void>(resolve => setImmediate(resolve));
  await flush();
  expect(check).toHaveBeenCalledTimes(1);
  expect(start).not.toHaveBeenCalled();
  return {
    page, sit, get, start, check, stop, end, ready, flush,
    status: () => get("say").textContent,
    focused: () => focus === sit,
    own: doc.body.dataset.ownPage,
    change: () => xr.dispatchEvent(new Event("devicechange")),
    exit: () => win.dispatchEvent(new Event("pagehide")),
    fade: () => frames.shift()!(1),
    answer: async (value: boolean | "reject", n = 0) => { answers[n](value); await flush(); },
    press: async (headset: boolean) => {
      const checks = check.mock.calls.length;
      expect(sit.disabled).toBe(false);
      expect(start).not.toHaveBeenCalled();
      sit.dispatchEvent(new Event("click"));
      expect(start).toHaveBeenCalledExactlyOnceWith({ headset });
      expect(page.state()).toBe("sitting");
      expect(get("say").textContent).toBe("");
      await flush();
      expect(page.state()).toBe("seated");
      expect(check).toHaveBeenCalledTimes(checks);
      expect(get("say").textContent).toBe(o.refusal ? copy.seated.noSession : "");
    },
  };
}

it.each([
  { name: "private denied", options: { frame: "private", policy: false }, kind: "unavailable" },
  { name: "public denied", options: { frame: "public", policy: false }, kind: "link" },
  { name: "normal top page", options: { policy: true }, kind: "none" },
] as const)("How to play: $name", async ({ options, kind }) => {
  const p = await lobby(options);
  expect(p.own).toBe(kind === "none" ? undefined : kind);
  const guide = p.get("how-to");
  expect(document.body.children).toContain(guide);
  const h = copy.howTo;
  const words = guide.children.map(child => child.textContent);
  expect(words).toContain(h.help);
  const from = words.indexOf(h.headsetTitle);
  expect(from).toBeGreaterThanOrEqual(0);
  expect(guide.children[from].tag).toBe("h3");
  const section = guide.children.slice(from + 1, words.indexOf(h.mouseTitle));
  const notice = p.get("how-own-page");
  if (kind === "none") {
    expect(notice).toBeUndefined();
  } else {
    expect(section.at(-1)).toBe(notice);
    expect(notice.textContent).toBe(kind === "link" ? h.headsetFramed : h.headsetNotHere);
  }
  expect(words.filter(text => text === h.headset)).toHaveLength(kind === "unavailable" ? 0 : 1);
  expect(section.map(child => child.textContent)).toEqual(
    kind === "unavailable" ? [h.headsetNotHere] : kind === "link" ? [h.headset, h.headsetFramed] : [h.headset],
  );
});

const cases: [string, Options, boolean | "reject" | null, string, boolean][] = [
  ["explicit top denial, still pending", { policy: false }, null, denied, false],
  ["explicit top denial beats positive", { policy: false }, true, denied, false],
  ["desktop denial", { visitor: "desktop", policy: false }, false, "", false],
  ["desktop without API", { visitor: "desktop", api: "absent" }, null, "", false],
  ["headset without API", { api: "absent" }, null, unavailable, false],
  ["unreadable API", { api: "throws" }, null, unavailable, false],
  ["unknown policy, rejected", {}, "reject", unavailable, false],
  ["allowed narrow headset", { visitor: "OculusBrowser", narrow: true, policy: true }, false, unavailable, false],
  ["allowed frame", { frame: "public", policy: true }, false, unavailable, false],
  ["unknown policy, pending", {}, null, "", true],
  ["unknown policy, supported", {}, true, "", true],
  ["probe is not live", { probe: true }, false, "", false],
  ["private denied", { frame: "private", policy: false }, false, copy.page.headsetNotHere, false],
  ["public denied", { frame: "public", policy: false }, true, copy.page.ownPageHeadset, false],
];
it.each(cases)("%s", async (_, options, result, words, headset) => {
  const p = await lobby(options);
  if (result !== null) await p.answer(result);
  expect(p.page.state()).toBe("first");
  expect(p.get("panel").hidden).toBe(false);
  const frame = options.policy === false && options.frame;
  expect(p.own).toBe(frame ? (frame === "private" ? "unavailable" : "link") : undefined);
  expect(p.get("panel").links).toHaveLength(frame === "public" ? 1 : 0);
  expect.soft(p.status()).toBe(words);
  if (options.probe) return;
  await p.press(headset);
  if (frame === "private") {
    p.fade();
    expect(p.focused()).toBe(true);
    expect(p.status()).toBe([copy.page.over, words].join(" "));
  }
});

it.each([true, false])("ignores a stale opposite answer after %s", async latest => {
  const p = await lobby();
  p.change();
  expect(p.status()).toBe("");
  await p.answer(latest, 1);
  expect.soft(p.status()).toBe(latest ? "" : unavailable);
  await p.answer(!latest);
  expect.soft(p.status()).toBe(latest ? "" : unavailable);
  expect(p.check).toHaveBeenCalledTimes(2);
  await p.press(latest);
});

it("keeps farewell and focus as current support changes", async () => {
  const p = await lobby();
  await p.answer(false);
  await p.press(false);
  p.fade();
  expect(p.stop).toHaveBeenCalledTimes(1);
  expect.soft(p.status()).toBe([copy.page.over, unavailable].join(" "));
  p.change();
  expect(p.status()).toBe(copy.page.over);
  await p.answer(true, 1);
  expect(p.status()).toBe(copy.page.over);
  expect(p.focused()).toBe(true);
  expect(p.start).toHaveBeenCalledTimes(1);
});

it("late support never replaces a refusal or starts another session", async () => {
  const p = await lobby({ refusal: true });
  await p.press(true);
  await p.answer(false);
  expect(p.status()).toBe(copy.seated.noSession);
  expect(p.stop).not.toHaveBeenCalled();
  p.end();
  expect(p.focused()).toBe(true);
  expect(p.start).toHaveBeenCalledTimes(1);
  expect.soft(p.status()).toBe(unavailable);
});

it("support changes never unlock a loading seat", async () => {
  const p = await lobby({ loading: true });
  await p.answer(false);
  expect(p.sit.disabled).toBe(true);
  p.sit.dispatchEvent(new Event("click"));
  expect(p.start).not.toHaveBeenCalled();
  p.ready();
  await vi.waitFor(() => expect(p.sit.disabled).toBe(false));
  expect.soft(p.status()).toBe(unavailable);
  p.change();
  expect(p.status()).toBe("");
  await p.press(true);
});

it.each(["failedStart", "noSound", "noWebgl", "phone"] as const)("preserves %s", async state => {
  const p = await lobby(state === "phone" ? { narrow: true, visitor: "desktop" } : { dark: state === "noWebgl" });
  if (state === "failedStart" || state === "noSound") p.page.fail(state);
  await p.answer(false);
  expect(p.page.state()).toBe(state);
  expect(p.status()).toBe(copy.page[state]);
  expect(p.get("controls").hidden).toBe(true);
});

it("ignores answers and drops devicechange on permanent exit", async () => {
  const p = await lobby();
  p.exit();
  await p.answer(false);
  p.change();
  expect(p.check).toHaveBeenCalledTimes(1);
  expect(p.status()).toBe("");
  expect(p.start).not.toHaveBeenCalled();
});

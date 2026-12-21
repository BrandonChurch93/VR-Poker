import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { createContextHold } from "../../src/core/contexthold";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { soundVisibility } from "../../src/sound/visibility";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

// Exercise the actual live binding, not a test-only third argument that the page could forget.
// Only this JS-compatible call expression from main is evaluated, never the app entry point.
const source = readFileSync("src/main.ts", "utf8");
const calls = [...source.matchAll(/if \(livePage\) unwatchSeat = (watchSeatVisibility\([\s\S]*?\n      \));/g)];
if (calls.length !== 1) throw Error("expected one live seat watch binding");
const bind = new Function("watchSeatVisibility", "pageShutDown", "api", "sound", "canvas", "return " + calls[0][1]);
afterEach(() => vi.unstubAllGlobals());

async function visit(opts: { lost?: boolean; headset?: boolean; externalPause?: boolean } = {}) {
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const keys = new EventTarget(), canvas = new EventTarget();
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", keys);
  const audio = new FakeAudio();
  const suspend = vi.spyOn(audio, "suspend");
  const resume = vi.spyOn(audio, "resume");
  let seated = true;
  const sound = soundVisibility(() => seated ? audio : null);
  if (!opts.externalPause) sound.start(audio.resume());
  await settle();
  let unwatch: (() => void) | undefined;
  const leave = () => { seated = false; unwatch?.(); sound.leave(); };
  const hold = createContextHold({ timers: { set: () => 1, clear: () => {} }, end: leave });
  // createStage registers these first. Even loss + restore between frames must reach the watcher.
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); hold.lose(); });
  canvas.addEventListener("webglcontextrestored", () => hold.restore());
  const loss = () => canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
  const restore = () => canvas.dispatchEvent(new Event("webglcontextrestored"));
  if (opts.lost) loss();
  const api = { seated: () => seated, headset: { state: () => ({ on: !!opts.headset }) }, contextHold: hold };
  unwatch = bind(watchSeatVisibility, () => false, api, sound, canvas);
  await settle();
  const hide = (hidden: boolean) => { doc.hidden = hidden; doc.dispatchEvent(new Event("visibilitychange")); };
  const press = (trusted = true) => {
    const event = new Event("keydown");
    if (trusted) Object.defineProperty(event, "isTrusted", { value: true });
    keys.dispatchEvent(event);
  };
  const snapshot = () => [hold.lost(), doc.hidden, audio.state, suspend.mock.calls.length, resume.mock.calls.length];
  return { loss, restore, hide, press, hold, leave, snapshot, resume, suspend };
}

it("visible loss without any frame: suspend the running clock once, then resume once", async () => {
  const v = await visit();
  expect(v.snapshot()).toEqual([false, false, "running", 0, 1]);
  v.loss(); v.loss(); await settle();
  expect(v.snapshot()).toEqual([true, false, "suspended", 1, 1]);
  v.restore(); v.restore(); await settle();
  expect(v.snapshot()).toEqual([false, false, "running", 1, 2]);
  v.leave();
});

it.each([true, false])("neither pause clears the other, tab hidden first = %s", async tabFirst => {
  const v = await visit();
  if (tabFirst) { v.hide(true); v.loss(); } else { v.loss(); v.hide(true); }
  await settle();
  expect(v.snapshot()).toEqual([true, true, "suspended", 1, 1]);
  if (tabFirst) v.hide(false); else v.restore();
  v.press(); await settle();
  expect(v.snapshot()).toEqual([tabFirst, !tabFirst, "suspended", 1, 1]);
  if (tabFirst) v.restore(); else v.hide(false);
  await settle();
  expect(v.snapshot()).toEqual([false, false, "running", 1, 2]);
  v.leave();
});

it("a seat taken during loss is paused; after timeout restoration cannot wake it", async () => {
  const v = await visit({ lost: true });
  expect(v.snapshot()).toEqual([true, false, "suspended", 1, 1]);
  expect(v.hold.fire()).toBe(true);
  v.restore(); v.hide(true); v.hide(false); v.press(); await settle();
  expect(v.snapshot()).toEqual([false, false, "suspended", 1, 1]);
});

it("a restore racing a pending native pause resumes only after that pause", async () => {
  const v = await visit();
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  v.suspend.mockImplementationOnce(async function(this: FakeAudio) { await waiting; await FakeAudio.prototype.suspend.call(this); });
  v.loss(); v.restore();
  expect(v.snapshot()).toEqual([false, false, "running", 1, 1]);
  release(); await settle();
  expect(v.snapshot()).toEqual([false, false, "running", 1, 2]);
  v.leave();
});

it("refused restore cannot retry while lost or on an untrusted press", async () => {
  const v = await visit();
  v.loss(); await settle();
  v.resume.mockRejectedValueOnce(Error("denied"));
  v.restore(); await settle();
  v.press(false); await settle();
  expect(v.snapshot()).toEqual([false, false, "suspended", 1, 2]);
  v.loss(); v.press(); await settle();
  expect(v.snapshot()).toEqual([true, false, "suspended", 1, 2]);
  v.resume.mockRejectedValueOnce(Error("denied again"));
  v.restore(); await settle();
  v.press(); await settle();
  expect(v.snapshot()).toEqual([false, false, "running", 1, 4]);
  v.leave();
});

it.each(["headset", "externalPause", "stand"] as const)("no control of %s", async kind => {
  const v = await visit({ headset: kind === "headset", externalPause: kind === "externalPause" });
  const before = v.snapshot();
  if (kind === "stand") v.leave();
  v.loss(); await settle(); v.restore(); await settle();
  expect(v.snapshot()).toEqual(before);
  v.leave();
});

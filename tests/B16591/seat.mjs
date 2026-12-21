// One local page, one trusted press. All results go outside the source tree.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, appendFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { browserArgs } from "../../tools/lib/browser.mjs";
import { findBrowser } from "../../tools/lib/paths.mjs";
import { siteHash, serveDirs } from "../../tools/lib/frozen.mjs";
import { score } from "./score.mjs";

const dir = "out/work/voice-turn";
mkdirSync(dir);
const sha = b => createHash("sha256").update(b).digest("hex");
const raw = x => appendFileSync(dir + "/observations.jsonl", JSON.stringify(x) + "\n");
const stamp = JSON.parse(readFileSync("dist.stamp.json"));
if (stamp.commit !== "820c05988a2248a8526374a07d5bd0b11d5f620c" || stamp.embedded || stamp.changes) throw Error("not the clean joined build");
const site = siteHash("dist");
const manifestBytes = readFileSync("dist/audio/manifest.json");
const manifest = JSON.parse(manifestBytes);
const voice = {};
for (const [id, item] of Object.entries(manifest.items)) if (item.kind === "line") {
  for (const p of item.pieces) for (const set of Object.values(manifest.sets)) {
    const file = set.dir + "/" + p.file + "." + set.ext;
    const digest = sha(readFileSync("dist/audio/" + file));
    (voice[digest] ??= []).push({ id, file });
  }
}

// Forward every native call once, with its original receiver, arguments and return
// value. No connects, parameter writes, playback requests or context changes of our own.
function observe(index) {
  const buffers = new WeakMap(), edges = new WeakMap(), writes = new WeakMap();
  const playing = [], faults = [], clicks = [];
  let ctx, frame = 0;
  const safe = f => { try { f(); } catch (e) { faults.push(String(e)); } };
  const wrap = (owner, key, after) => {
    owner[key] = new Proxy(owner[key], { apply(fn, self, args) {
      const result = Reflect.apply(fn, self, args);
      safe(() => after(self, args, result));
      return result;
    } });
  };
  document.addEventListener("click", e => clicks.push([e.target?.id, e.isTrusted]), true);
  // Chromium detaches the bytes on decode. Digest the input before forwarding,
  // then use the *returned buffer's identity*, not a guessed line duration.
  const base = BaseAudioContext.prototype;
  base.decodeAudioData = new Proxy(base.decodeAudioData, { apply(fn, self, args) {
    let hash;
    safe(() => { hash = crypto.subtle.digest("SHA-256", args[0]); });
    const result = Reflect.apply(fn, self, args);
    result.then(b => {
      const meta = {};
      buffers.set(b, meta);
      hash?.then(d => {
        meta.sha = Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, "0")).join("");
        meta.lines = index[meta.sha];
      }).catch(e => faults.push(String(e)));
    }, () => {});
    return result;
  } });
  wrap(AudioParam.prototype, "setValueAtTime", (p, [v, t]) => writes.set(p, [v, t, frame]));
  wrap(AudioNode.prototype, "connect", (n, [to]) => {
    if (!edges.has(n)) edges.set(n, new Set());
    edges.get(n).add(to);
  });
  wrap(AudioNode.prototype, "disconnect", (n, args) => {
    if (!args.length) edges.delete(n);
    else if (args[0] instanceof AudioNode) edges.get(n)?.delete(args[0]);
    for (const x of playing) if (x.path?.includes(n)) x.removed ??= n.context.currentTime;
  });
  function route(n, path = []) {
    if (path.length > 6 || path.includes(n)) return;
    const next = [...path, n];
    if (n instanceof PannerNode) return next;
    for (const to of edges.get(n) ?? []) {
      const result = route(to, next);
      if (result) return result;
    }
  }
  wrap(AudioBufferSourceNode.prototype, "start", (s, [when = 0, offset = 0, duration]) => {
    if (!(s.context instanceof AudioContext)) return;
    ctx = s.context;
    const meta = buffers.get(s.buffer);
    if (!meta || s.loop) return;
    const x = { s, meta, when, offset, duration, frame, path: route(s), now: ctx.currentTime,
      rate: s.playbackRate.value, detune: s.detune.value, serial: playing.length, stops: [] };
    playing.push(x);
    s.addEventListener("ended", () => { x.ended = s.context.currentTime; }, { once: true });
  });
  wrap(AudioScheduledSourceNode.prototype, "stop", (s, [when = 0]) => {
    const x = playing.find(x => x.s === s);
    if (x) x.stops.push([s.context.currentTime, when]);
  });
  const xyz = (n, prefix) => ["X","Y","Z"].map(c => n[prefix + c]);
  const params = a => ({ actual: a.map(p => p.value), calls: a.map(p => writes.get(p) ?? null) });
  function sample() {
    if (!ctx) return null;
    const now = ctx.currentTime, l = ctx.listener;
    const listener = params([...xyz(l,"position"), ...xyz(l,"forward"), ...xyz(l,"up")]);
    const active = [];
    for (const x of playing) {
      if (!x.meta.lines || x.ended != null || x.removed != null || now < x.when ||
          (x.stops.length && x.stops.at(-1)[1] <= now)) continue;
      const s = x.s, b = s.buffer, pan = x.path?.at(-1);
      if (!b || !pan) continue;
      const at = x.offset + (now - x.when) * x.rate;
      if (at < 0 || at >= b.duration) continue;
      // A private copy of 10 ms of the decoded first channel around the estimated
      // cursor, never an edit to the browser's buffer or a tap on its output.
      const block = new Float32Array(Math.round(b.sampleRate / 100));
      b.copyFromChannel(block, 0, Math.max(0, Math.round(at * b.sampleRate - block.length / 2)));
      const rms = Math.sqrt(block.reduce((sum,v) => sum + v*v, 0) / block.length);
      active.push({ serial: x.serial, at, rms, rate: s.playbackRate.value, detune: s.detune.value,
        gain: x.path[1]?.gain?.value, pan: params(xyz(pan,"position")), model: pan.panningModel });
    }
    return { now, after: ctx.currentTime, state: ctx.state, listener, active };
  }
  window.turnProbe = {
    begin() { frame++; return frame; }, sample,
    info: () => ({ clicks, faults, starts: playing.length, voices: playing.filter(x => x.meta.lines)
      .map(({ s, path, ...x }) => ({ ...x, nodes: path?.map(n => n.constructor.name), seconds: s.buffer?.duration })) })
  };
}

const local = await serveDirs(["dist"]);
const query = "?xr=emulator&seed=1987&tier=rough&w=640&h=360";
let browser;
try {
  browser = await chromium.launch({ executablePath: findBrowser(), args: browserArgs, headless: true });
  const page = await browser.newPage({ viewport: { width: 960, height: 480 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", e => { errors.push(e.message); raw({ error: e.message }); });
  page.on("console", m => { if (m.type() === "error") raw({ page: m.text().slice(0,400) }); });
  const about = { site, commit: stamp.commit, manifest: sha(manifestBytes), query, chromium: browser.version() };
  raw(about);
  console.log(about);
  await page.addInitScript(observe, voice);
  await page.goto(local.address + query, { waitUntil: "load", timeout: 100000 });
  const sit = await page.evaluate(async () => {
    const from = performance.now();
    const head = { p: [0,1.55,0], q: [0,0,0,1] };
    while (performance.now() - from < 150000) {
      const em = window.vrPokerEmulator;
      if (em) { em.setHead(head); em.pump(1); }
      const button = document.querySelector("#sit");
      if (em && window.vrPoker?.headset && document.body.dataset.picture === "game" && button && !button.disabled) {
        const r = button.getBoundingClientRect();
        if (r.width && r.height) return { x:r.left+r.width/2, y:r.top+r.height/2, profile:em.profile, version:em.version };
      }
      await new Promise(resolve => setTimeout(resolve, 15));
    }
    throw Error("lobby did not become ready: " + document.body.dataset.page);
  });
  raw({ sit });
  console.log("seat", sit);
  await page.mouse.click(sit.x, sit.y);
  const frames = [], pictures = [];
  const start = Date.now();
  let info;
  while (Date.now() - start < 160000) {
    const batch = await page.evaluate(async () => {
      const vr = window.vrPoker, em = window.vrPokerEmulator, probe = window.turnProbe;
      const progress = window.turnProgress ??= { i:0, pics:[], targets:[0,1,-1,0] };
      const frames = [], pictures = [];
      for (let n=0; n<10; n++) {
        const begin = performance.now();
        const prior = vr.headset.state(), tickBefore = vr.state().tick;
        const seated = prior.on && prior.head && vr.seated();
        const i = seated ? progress.i++ : 0;
        const amount = i < 4 ? 0 : [0,.5,1,.5,0,-.5,-1,-.5][(i-4)%8];
        // Yaw up to 18 degrees with a short lateral/vertical lean. A slight
        // pitch varies the listener's up vector as well as its forward vector.
        const y = amount*Math.PI/20, x = -Math.abs(amount)*Math.PI/60;
        const input = { p:[.08*amount,1.55+.02*amount,.03*amount],
          q:[Math.cos(y)*Math.sin(x), Math.sin(y)*Math.cos(x), -Math.sin(y)*Math.sin(x), Math.cos(y)*Math.cos(x)] };
        em.setHead(input);
        const frame = probe.begin();
        const active = probe.sample()?.active.length;
        const which = progress.pics.length;
        const want = seated && i >= 2 && amount === progress.targets[which] &&
          (which === 0 || (active && i-progress.pics.at(-1) >= 3) || i >= 40*which);
        const still = want ? vr.headset.still() : null;
        em.pump(1);
        const after = probe.sample();
        const w = vr.state(), xr = vr.headset.state();
        const row = { frame, i, begin, amount, input, tickBefore, tick:w.tick, mode:w.mode,
          head:structuredClone(w.hands?.head), xr:structuredClone(xr), seated:vr.seated(), after, mouths:{}, drawnMs:performance.now()-begin };
        if (seated) {
          for (const name of ["Sal","Donnie","Vince"]) {
            const mouth = w.men?.[name]?.headDrawn?.mouth;
            if (mouth) row.mouths[name] = [...mouth];
          }
          row.rows = vr.events().filter(e => e.kind === "line").slice(-10);
        }
        if (still) {
          const png = await Promise.race([still, new Promise(r => setTimeout(()=>r(null),1800))]);
          if (png) { pictures.push({ frame, png }); progress.pics.push(i); }
        }
        // Never advance a supplied time, stop the game's live clock, or play a take.
        // Cap at 90 callbacks/s and leave a render quantum for AudioParam getters.
        await new Promise(resolve => setTimeout(resolve, Math.max(5, 1000/90 - (performance.now()-begin))));
        row.read = probe.sample();
        if (row.read && row.read.now === after?.now) {
          await new Promise(resolve => setTimeout(resolve, 6));
          row.read = probe.sample();
        }
        frames.push(row);
        if (pictures.length) break;
      }
      return { frames, pictures, info:probe.info() };
    });
    info = batch.info;
    frames.push(...batch.frames);
    for (const f of batch.frames) raw(f);
    raw(info);
    for (const { frame, png } of batch.pictures) {
      const data = Buffer.from(png.split(",")[1],"base64");
      const file = "xr-" + frame + ".png";
      writeFileSync(dir + "/" + file, data);
      pictures.push({ frame, file, sha256:sha(data) });
    }
    const end = frames.at(-1);
    if (batch.pictures.length || frames.length%50 < 10) console.log("XR", end.frame,end.tick,end.xr.presenting,info.voices.length,pictures.length);
    if (end.tick >= 1170 && pictures.length === 4) break;
  }
  const report = { about, sit, info, pictures, errors, missing:local.missing, count:frames.length,
    siteAfter:siteHash("dist"), last:frames.at(-1)?.tick };
  writeFileSync(dir + "/session.json", JSON.stringify(report,null,2));
  console.log("session", report.count, report.last, info.voices.length, info.faults, errors.length, pictures);
  const result = score(report, frames, manifest);
  writeFileSync(dir + "/receipt.json", JSON.stringify(result,null,2) + "\n");
  console.log("measured", result.coverage);
} finally {
  await browser?.close();
  await local.close();
}

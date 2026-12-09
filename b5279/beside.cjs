// beside.cjs, B5279 (4c), outside the repo. A preload (node --require) that stands BESIDE tools/clip.mjs in its own
// process and changes no file of the tree. It wraps chromium.launch of the playwright-core the recorder itself loads
// ($S16_PW) and, on the page the recorder opens:
//   - puts the tenth job's reader in as an init script ($S16_READER), as the fifteenth job's tool did;
//   - after every call of the recorder's own window.vrPoker.still(view, i) that came back: the sha256 and the bytes of
//     the PNG the recorder was given, then the three top lights' maps (window.__eight.maps()) and whether the
//     context reads lost; one line a frame to $S16_LOG. Frames $S16_KEEP_FROM..$S16_KEEP_TO are also written as the
//     PNG the recorder was given, to $S16_KEEP;
//   - a still() that threw: one line with what was thrown, and the throw goes on to the recorder untouched;
//   - the browser's launch, disconnect and close, and a page crash: one line each.
// It reads only. A read of its own that fails is written down and never thrown to the recorder.
const fs = require("fs");
const crypto = require("crypto");
const LOG = process.env.S16_LOG;
if (LOG && process.env.S16_PW) {
  const T0 = Date.now();
  const w = (o) => {
    try { fs.appendFileSync(LOG, JSON.stringify({ atMs: Date.now(), pid: process.pid, tag: process.env.S16_TAG || null, ...o }) + "\n"); } catch {}
  };
  const KEEP = process.env.S16_KEEP || null;
  const KF = Number(process.env.S16_KEEP_FROM ?? -1), KT = Number(process.env.S16_KEEP_TO ?? -1);
  const WHO = ["sal", "vince", "donnie"];
  let pw = null;
  try { pw = require(process.env.S16_PW); } catch (e) { w({ ev: "no playwright", why: String(e).slice(0, 200) }); }
  const c = pw && pw.chromium;
  if (c && !c.__s16) {
    c.__s16 = true;
    let n = 0;
    const orig = c.launch;
    c.launch = async function (...a) {
      const id = ++n;
      let b;
      try { b = await orig.apply(this, a); } catch (e) { w({ ev: "launch failed", browser: id, why: String(e).split("\n")[0].slice(0, 300) }); throw e; }
      let asked = false;
      w({ ev: "launched", browser: id, version: b.version(), sinceStartMs: Date.now() - T0 });
      b.on("disconnected", () => w({ ev: "disconnected", browser: id, closeAsked: asked }));
      const oc = b.close;
      b.close = function (...x) { asked = true; w({ ev: "close asked", browser: id }); return oc.apply(this, x); };
      const hookPage = async (p) => {
        if (p.__s16) return;
        p.__s16 = true;
        p.on("crash", () => w({ ev: "page crash", browser: id }));
        try { if (process.env.S16_READER) await p.addInitScript({ path: process.env.S16_READER }); } catch (e) { w({ ev: "reader not put in", why: String(e).slice(0, 200) }); }
        const oe = p.evaluate;
        p.evaluate = async function (fn, arg) {
          const isStill = typeof fn === "function" && /vrPoker\.still\(/.test(String(fn)) && arg && typeof arg.i === "number";
          if (!isStill) return oe.apply(this, arguments);
          const t = Date.now();
          let r;
          try { r = await oe.apply(this, arguments); } catch (e) {
            w({ ev: "still threw", browser: id, i: arg.i, drawS: (Date.now() - t) / 1000, why: String(e && e.message ? e.message : e).split("\n")[0].slice(0, 300) });
            throw e;
          }
          const row = { ev: "frame", browser: id, i: arg.i, view: arg.view, drawS: Number(((Date.now() - t) / 1000).toFixed(2)) };
          try {
            const png = Buffer.from(String(r).split(",")[1] || "", "base64");
            row.bytes = png.length;
            row.sha256 = crypto.createHash("sha256").update(png).digest("hex");
            if (KEEP && arg.i >= KF && arg.i <= KT) { fs.mkdirSync(KEEP, { recursive: true }); fs.writeFileSync(`${KEEP}/f${arg.i}.png`, png); }
          } catch (e) { row.shaError = String(e).slice(0, 200); }
          try {
            const tm = Date.now();
            const m = await oe.call(this, () => { try { return window.__eight.maps(); } catch (e) { return { error: String(e).slice(0, 200) }; } });
            const lost = await oe.call(this, () => { const c = document.querySelector("canvas"); const gl = c && c.getContext("webgl2"); return gl ? gl.isContextLost() : null; });
            const tops = (m && m.tops) || [];
            const rows = WHO.map((who) => {
              const x = tops.find((y) => y.who === who);
              if (!x || !x.tex || !x.size) return { who, read: false, why: String((x && x.map) || (m && m.error) || "no such light found").slice(0, 120) };
              const all = x.size[0] * x.size[1];
              return { who, read: true, size: x.size[0], pxAt0: x.tex[0], pxAtFar: x.tex[1], pxBetween: x.tex[2], onlyZero: x.tex[0] === all };
            });
            const red = rows.filter((x) => x.read && x.onlyZero).map((x) => x.who), notRead = rows.filter((x) => !x.read).map((x) => x.who);
            row.mapsS = Number(((Date.now() - tm) / 1000).toFixed(2));
            row.contextLost = lost;
            row.gate = red.length ? "RED" : notRead.length ? "NOT READ" : "GREEN";
            row.onlyZero = red;
            row.notRead = notRead;
            row.maps = rows.map((x) => (x.read ? [x.who, x.size, x.pxAt0, x.pxAtFar, x.pxBetween] : [x.who, null, x.why]));
          } catch (e) { row.gate = "NOT READ"; row.readError = String(e).split("\n")[0].slice(0, 200); }
          w(row);
          return r;
        };
      };
      const hookCtx = (ctx) => {
        if (ctx.__s16) return;
        ctx.__s16 = true;
        const np = ctx.newPage;
        ctx.newPage = async function (...x) { const p = await np.apply(this, x); await hookPage(p); return p; };
      };
      const nc = b.newContext;
      b.newContext = async function (...x) { const ctx = await nc.apply(this, x); hookCtx(ctx); return ctx; };
      const np = b.newPage;
      b.newPage = async function (...x) { const p = await np.apply(this, x); await hookPage(p); return p; };
      return b;
    };
  }
}

// watch.cjs, B5196: a preload (NODE_OPTIONS=--require) that writes the browser's launch, disconnect, close and
// page crash events to $M2_EVENTS with the Mountain clock and the memory available. It changes no file of the tree:
// it wraps chromium.launch of the playwright-core the tests themselves load ($M2_PW). Scratch only.
const fs = require("fs");
const LOG = process.env.M2_EVENTS;
if (LOG && process.env.M2_PW) {
  const now = () => new Date().toLocaleTimeString("en-US", { timeZone: "America/Boise" });
  const mem = () => {
    try { return Math.round(+/MemAvailable:\s+(\d+)/.exec(fs.readFileSync("/proc/meminfo", "utf8"))[1] / 1024); } catch { return -1; }
  };
  const w = (s) => {
    try { fs.appendFileSync(LOG, `${now()} node=${process.pid} file=${process.env.M2_FILE || "?"} mem=${mem()}MB ${s}\n`); } catch {}
  };
  let pw = null;
  try { pw = require(process.env.M2_PW); } catch {}
  const c = pw && pw.chromium;
  if (c && !c.__m2) {
    c.__m2 = true;
    let n = 0;
    const orig = c.launch;
    c.launch = async function (...a) {
      const id = `${process.pid}.${++n}`;
      let b;
      try { b = await orig.apply(this, a); } catch (e) { w(`browser ${id} LAUNCH FAILED: ${String(e).split("\n")[0]}`); throw e; }
      let asked = false;
      w(`browser ${id} launched`);
      b.on("disconnected", () => w(`browser ${id} DISCONNECTED, ${asked ? "after its close() was asked" : "NO close() asked"}`));
      const oc = b.close;
      b.close = function (...x) { asked = true; w(`browser ${id} close() asked`); return oc.apply(this, x); };
      const watchPage = (p, k) => {
        if (p.__m2) return;
        p.__m2 = true;
        let pasked = false;
        const pc = p.close;
        p.close = function (...x) { pasked = true; return pc.apply(this, x); };
        p.on("crash", () => w(`browser ${id} page ${k} CRASH`));
        p.on("close", () => {
          let casked = false;
          try { casked = !!p.context().__m2asked; } catch {}
          if (!asked && !pasked && !casked) w(`browser ${id} page ${k} CLOSED, no close() asked of it, of its context or of its browser`);
        });
      };
      const watchCtx = (ctx) => {
        if (ctx.__m2) return;
        ctx.__m2 = true;
        let k = 0, casked = false;
        const cc = ctx.close;
        ctx.close = function (...x) { casked = true; ctx.__m2asked = true; return cc.apply(this, x); };
        ctx.on("page", (p) => watchPage(p, ++k));
        ctx.on("close", () => { if (!asked && !casked) w(`browser ${id} context CLOSED, no close() asked of it or of its browser`); });
        for (const p of ctx.pages()) watchPage(p, ++k);
      };
      const nc = b.newContext;
      b.newContext = async function (...x) { const ctx = await nc.apply(this, x); watchCtx(ctx); return ctx; };
      const np = b.newPage;
      b.newPage = async function (...x) { const p = await np.apply(this, x); watchCtx(p.context()); watchPage(p, 1); return p; };
      return b;
    };
  }
}

// B2127 (1): keeps the page's console lines and the page's and browser's close and crash events of a test,
// from outside the test. Loaded with NODE_OPTIONS=--require; it wraps chromium.launch of the tree's own
// playwright-core and only listens. No test file, no tool of the tree and no browser argument is changed
// (but for the net log asked for by PW_WATCH_NETLOG and the arguments asked for by PW_WATCH_ARGS, below).
const out = process.env.PW_WATCH_LOG;
if (out) {
  try {
    const fs = require("node:fs");
    const pw = require("/home/user/workspace/VR-Poker/node_modules/playwright-core");
    const t0 = Date.now();
    const log = (s) => {
      try { fs.appendFileSync(out, `${new Date().toISOString()} +${((Date.now() - t0) / 1000).toFixed(1)}s node=${process.pid} ${s}\n`); } catch {}
    };
    const chromium = pw.chromium;
    const launch = chromium.launch;
    let n = 0;
    chromium.launch = async function (...args) {
      const id = ++n;
      // Only when PW_WATCH_NETLOG is set (a reading of what the browser asks the network for): one argument more,
      // the browser's own net log, written beside the test. Without it no browser argument is changed.
      if (process.env.PW_WATCH_NETLOG) {
        const o = { ...(args[0] || {}) };
        o.args = [...(o.args || []), `--log-net-log=${process.env.PW_WATCH_NETLOG}.${id}.json`];
        args[0] = o;
      }
      // B2299 (4): only when PW_WATCH_ARGS is set (a reading of what a browser flag changes): its arguments,
      // split at spaces, are handed to the browser after the test's own.
      if (process.env.PW_WATCH_ARGS) {
        const o = { ...(args[0] || {}) };
        o.args = [...(o.args || []), ...process.env.PW_WATCH_ARGS.split(/\s+/).filter(Boolean)];
        args[0] = o;
      }
      const browser = await launch.apply(this, args);
      log(`browser#${id} launched version=${browser.version()}`);
      browser.on("disconnected", () => log(`browser#${id} DISCONNECTED`));
      const newContext = browser.newContext;
      browser.newContext = async function (...a) {
        const context = await newContext.apply(this, a);
        context.on("close", () => log(`browser#${id} context closed`));
        context.on("page", (page) => {
          log(`browser#${id} page opened`);
          page.on("console", (m) => log(`browser#${id} console ${m.type()}: ${String(m.text()).slice(0, 600).replace(/\n/g, "\\n")}`));
          page.on("pageerror", (e) => log(`browser#${id} pageerror: ${String(e && e.message).slice(0, 600).replace(/\n/g, "\\n")}`));
          page.on("crash", () => log(`browser#${id} PAGE CRASH event`));
          page.on("close", () => log(`browser#${id} page closed`));
        });
        return context;
      };
      const close = browser.close;
      browser.close = async function (...a) {
        log(`browser#${id} close() called by the test`);
        return close.apply(this, a);
      };
      return browser;
    };
  } catch (e) {
    try { require("node:fs").appendFileSync(out, `hook failed in node=${process.pid}: ${e && e.message}\n`); } catch {}
  }
}

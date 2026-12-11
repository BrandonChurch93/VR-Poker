// B6547 (3): the profile taken beside a9.mjs, through the browser's debug port 9333. Run: node --experimental-websocket prof.mjs <out file>
// It starts the browser's own trace (the timeline's tasks, the page thread's CPU samples, the drawer's tasks) as soon as the port answers, asks the page
// once a second how many turns have been given since the press (one small evaluate, named as a thing beside the press), ends the trace when turn 7 has
// begun, and writes the trace down. It changes nothing in the page.
import { writeFileSync, createWriteStream } from "node:fs";
const outFile = process.argv[2]; const log = (s) => console.log(`${new Date().toISOString().slice(11, 23)} ${s}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ver = null;
for (let i = 0; i < 300 && !ver; i++) { try { ver = await (await fetch("http://127.0.0.1:9333/json/version")).json(); } catch { await sleep(100); } }
if (!ver) { log("no debug port"); process.exit(2); }
log(`port up: ${ver.Browser}`);
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const waits = new Map(); const events = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waits.has(d.id)) { const w = waits.get(d.id); waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); } else if (d.method) events.push(d); };
const send = (method, params = {}, sessionId) => new Promise((r, j) => { const n = ++id; waits.set(n, { r, j }); ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) })); });
await send("Tracing.start", { transferMode: "ReturnAsStream", streamFormat: "json", traceConfig: { recordMode: "recordUntilFull", traceBufferSizeInKb: 600000, includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-v8.cpu_profiler", "v8.execute", "blink.user_timing", "toplevel", "gpu"] } });
log("trace started");
let session = null; let turns = -1; const t0 = Date.now(); let polls = 0;
while (Date.now() - t0 < 150000) {
  try {
    if (!session) { const { targetInfos } = await send("Target.getTargets"); const t = targetInfos.find((x) => x.type === "page" && x.url.includes("tier=rough")); if (t) { session = (await send("Target.attachToTarget", { targetId: t.targetId, flatten: true })).sessionId; log(`page found: ${t.url}`); } }
    else { const r = await send("Runtime.evaluate", { expression: "(()=>{const s=window.__b4561;return s&&s.press>=0?s.frames-s.framesAtPress:-1})()", returnByValue: true }, session); polls++; const v = r.result.value; if (v !== turns) { turns = v; log(`turns since the press: ${v}`); } if (v >= 7) break; }
  } catch (e) { log(`poll error ${String(e).slice(0, 120)}`); break; }
  await sleep(session ? 1000 : 200);
}
log(`ending the trace; polls made ${polls}`);
await send("Tracing.end");
let stream = null; for (let i = 0; i < 600 && !stream; i++) { const e = events.find((x) => x.method === "Tracing.tracingComplete"); if (e) stream = e.params.stream; else await sleep(50); }
if (!stream) { log("no stream"); process.exit(3); }
const w = createWriteStream(outFile); let bytes = 0;
for (;;) { const r = await send("IO.read", { handle: stream, size: 4 * 1024 * 1024 }); w.write(r.data); bytes += r.data.length; if (r.eof) break; }
await new Promise((r) => w.end(r)); log(`trace written: ${bytes} bytes`);
try { await send("IO.close", { handle: stream }); } catch {}
ws.close(); process.exit(0);

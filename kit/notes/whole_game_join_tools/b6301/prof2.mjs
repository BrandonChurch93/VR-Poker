// B6560 (2): the page's own CPU profiler taken beside a9.mjs, through the browser's debug port 9333. Run: node --experimental-websocket prof2.mjs <out file>
// When the page is found: Profiler.enable, Profiler.setSamplingInterval 1000 us (1 ms, no finer), Profiler.start, with performance.now() read just before and
// just after the start (so the profile's clock can be set beside the page's). Then once a second one small evaluate: turns since the press, the press's own
// time, performance.now(). When turn 7 has begun: Profiler.stop, and the profile is written down. Nothing in the page is changed. The drawer's process is not read.
import { writeFileSync } from "node:fs";
const outFile = process.argv[2]; const log = (s) => console.log(`${new Date().toISOString().slice(11, 23)} ${s}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ver = null;
for (let i = 0; i < 300 && !ver; i++) { try { ver = await (await fetch("http://127.0.0.1:9333/json/version")).json(); } catch { await sleep(100); } }
if (!ver) { log("no debug port"); process.exit(2); }
log(`port up: ${ver.Browser}`);
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let id = 0; const waits = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waits.has(d.id)) { const w = waits.get(d.id); waits.delete(d.id); d.error ? w.j(new Error(JSON.stringify(d.error))) : w.r(d.result); } };
const send = (method, params = {}, sessionId) => new Promise((r, j) => { const n = ++id; waits.set(n, { r, j }); ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) })); });
const pn = (session) => send("Runtime.evaluate", { expression: "performance.now()", returnByValue: true }, session).then((r) => r.result.value);
let session = null; const t0 = Date.now();
while (!session && Date.now() - t0 < 60000) { const { targetInfos } = await send("Target.getTargets"); const t = targetInfos.find((x) => x.type === "page" && x.url.includes("tier=rough")); if (t) { session = (await send("Target.attachToTarget", { targetId: t.targetId, flatten: true })).sessionId; log(`page found: ${t.url}`); } else await sleep(50); }
if (!session) { log("no page"); process.exit(4); }
const pre = [send("Profiler.enable", {}, session), send("Profiler.setSamplingInterval", { interval: 1000 }, session), pn(session), send("Profiler.start", {}, session), pn(session)];
const got = await Promise.all(pre); const startBracket = [got[2], got[4]];
log(`profiler started; performance.now() just before ${got[2].toFixed(1)} ms and just after ${got[4].toFixed(1)} ms`);
let turns = -2; let polls = 0; let last = null;
while (Date.now() - t0 < 150000) {
  const r = await send("Runtime.evaluate", { expression: "(()=>{const s=window.__b4561;return [s&&s.press>=0?s.frames-s.framesAtPress:-1,s?s.press:-1,performance.now()]})()", returnByValue: true }, session); polls++; last = r.result.value;
  if (last[0] !== turns) { turns = last[0]; log(`turns since the press: ${turns}`); } if (turns >= 7) break;
  await sleep(1000);
}
const stop = [pn(session), send("Profiler.stop", {}, session), pn(session)]; const g2 = await Promise.all(stop);
const profile = g2[1].profile;
writeFileSync(outFile, JSON.stringify({ profile, startBracket, stopBracket: [g2[0], g2[2]], pressNow: last[1], polls }));
log(`profiler stopped; polls made ${polls}; samples ${profile.samples.length}; nodes ${profile.nodes.length}; written`);
ws.close(); process.exit(0);

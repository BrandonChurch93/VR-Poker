import { readFileSync } from "node:fs";
const t = JSON.parse(readFileSync(process.argv[2], "utf8"));
const lines = t.sound.filter((e) => e.kind === "line" || e.kind === "voice");
console.log("kinds", [...new Set(t.sound.map((e) => e.kind + "/" + e.action))].join(" "));
console.log("sound line events", lines.length, JSON.stringify(lines.slice(0, 2)));
const started = []; for (const [tick, s] of t.slices.talk) for (const l of s.started) started.push({ sliceTick: tick, ...l });
console.log("talk started", started.length, [...new Set(started.map((s) => s.what))].join(","));
const cap = new Map(); let prev = new Set();
for (const [tick, s] of t.slices.ui) { const now = new Set(s.captions.map((c) => c.lineId)); for (const c of s.captions) if (!cap.has(c.lineId)) cap.set(c.lineId, { first: tick, gone: null, fromTick: c.fromTick, toTick: c.toTick, n: s.captions.length }); for (const id of prev) if (!now.has(id) && cap.get(id).gone === null) cap.get(id).gone = tick; prev = now; }
console.log("captions", cap.size, "most at once", Math.max(...t.slices.ui.map(([, s]) => s.captions.length)));
for (const s of started.slice(0, 40)) { const ev = lines.filter((e) => e.id === s.lineId); const c = cap.get(s.lineId); console.log(s.lineId.padEnd(8), s.speaker.padEnd(7), s.what.padEnd(6), "talk", s.sliceTick, s.startTick, s.endTick, s.cutTick, "| sound", ev.map((e) => `${e.action}@${e.tick}`).join(" ") || "NONE", "| plate", c ? `${c.first}..${c.gone} (from ${c.fromTick} to ${c.toTick})` : "NONE"); }

import fs from "node:fs"; import path from "node:path";
const tree = "/home/user/workspace/VR-Poker";
const { findMouth, measurePose, loadHead } = await import(path.join(tree, "pipeline/faces/lib/mouth.mjs"));
const d = process.argv[2];
for (const f of fs.readdirSync(d).sort()) { try { const head = loadHead(path.join(d, f)); const mouth = findMouth(head); console.log(f.slice(0, 22), Math.round(measurePose(head, mouth, {}).lipGap * 1e6) / 1000); } catch (e) { console.log(f.slice(0, 22), "error", String(e.message).slice(0, 80)); } }

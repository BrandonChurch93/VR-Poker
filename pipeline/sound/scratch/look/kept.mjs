import fs from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const { stopStartOf, nearTheLines } = await import(`${root}/pipeline/sound/lib/noword.mjs`);
const ids = ["F1.31","F1.32","F1.33","F1.34","F1.35","F1.03","F1.04","D1.r01","D1.r03","C6.21","D2.r01","D2.r04"];
for (const id of ids) {
  const j = JSON.parse(fs.readFileSync(`${root}/audio/voice/cuts/${id}.json`, "utf8"));
  const lengths = j.bursts.map(([a, b]) => Math.round((b - a) * 100) / 100);
  const gaps = j.bursts.slice(1).map(([a], i) => Math.round((a - j.bursts[i][1]) * 100) / 100);
  let ss; try { ss = stopStartOf({ lengths, gaps }); } catch (e) { ss = { err: String(e) }; }
  let near; try { near = nearTheLines({ lengths, gaps }); } catch (e) { near = String(e); }
  console.log(`${id} ${j.speaker} ${j.seconds} s | ${lengths.length} bursts ${lengths.join(", ")} | gaps ${gaps.join(", ") || "none"} | named ${ss.named} ${JSON.stringify(ss.by)} | near ${JSON.stringify(near)} | take ${j.take}`);
}

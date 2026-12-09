import { readFileSync } from "node:fs";
import { roadRow } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
import { characterKinds, sendsNoWord } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/scene.mjs";
const row = JSON.parse(readFileSync("script/lines.json", "utf8")).find((l) => l.id === "C6.21");
console.log(row);
for (const c of [{ v4: "[bursting out laughing] Hahahahahaha!" }, { v4: "[bursting out laughing] Hahahahahaha!", spelled: "Hahahahahaha!" }, { v4: "[starts laughing] [laughs harder] [wheezing]" }]) {
  try { const r = roadRow(row, c); if (c.spelled) r.spoken = c.spelled; console.log(JSON.stringify(c.v4), "noWord", sendsNoWord(r), characterKinds(r, c.v4).join("")); } catch (e) { console.log("THROWS", e.message); }
}

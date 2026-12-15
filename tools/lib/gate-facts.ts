// npx tsx tools/lib/gate-facts.ts
// Facts of the game's own source that tools/gate.mjs reads, printed as one JSON object: the names of the game's
// presets (src/capture/presets.ts), the names of the shop's gags (src/shop/gags.ts), the lines of the Credits page (src/copy.ts) and the music's credit lines.
// It reads; it draws nothing and runs no tick.
import { gamePresets } from "../../src/capture/presets";
import { copy, musicCredits } from "../../src/copy";
import { gagNames } from "../../src/shop/gags";

console.log(JSON.stringify({ presets: Object.keys(gamePresets), gags: gagNames(), creditsPage: copy.credits.lines, musicCredits: musicCredits() }));

// The talk as the night's hook, for the game's own night on paper:
//   npm run night -- --seed 3 --hook src/talk/hook.ts
// tools/night.mjs calls nightHook with the night's seed and hands the answer to the night.
// A first night on the device is assumed: the night on paper has no browser storage to read.
import { talkForANight, type NightTalk } from "./adapter";

export const nightHook = (seed: number): NightTalk => talkForANight({ seed });
export default nightHook;

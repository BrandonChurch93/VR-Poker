// The named presets a take or an address may start from (kit/05-ARCHITECTURE.md, The state).
// Phase 0 has the two the test scene needs. Phase 2 adds the game's: the first night, a later night,
// every phase of a hand, the keys hand, and one per gag and per bought thing.
import type { ClockNumbers } from "../core/tick";
import { defaultHands } from "../scenes/phase0/sim";
import type { HandMove } from "./take";

export interface Preset {
  what: string;
  seconds: number;
  hands: (clock: ClockNumbers) => HandMove[];
}

export const presets: Record<string, Preset> = {
  "phase0.throw": { what: "The test scene: the right hand lifts a chip and throws it across the felt.", seconds: 4, hands: defaultHands },
  "phase0.still": { what: "The test scene with the hands at rest.", seconds: 1, hands: () => [] },
};

export const defaultPreset = "phase0.throw";

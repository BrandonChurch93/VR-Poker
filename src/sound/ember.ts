import type { SoundEvent } from "../core/world";
import { finiteMouth } from "./line-mouth";

// Sal's tobacco only. Not the ash, an item in a player's hands, a bed,
// speech, or a generic sound at his seat. Keep the original logged place.
export const emberPlay = (row: Readonly<SoundEvent>) =>
  row.id === "cigar.draw" && row.kind === "sound" && row.action === "play" &&
  row.source === "seat:Sal" && row.key === null && row.loop === false &&
  !row.silent && finiteMouth(row.at);

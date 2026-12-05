// The planner's data, read once: the lines, the moments and the shop's events (kit/11-TALK.md, section 2).
// Nothing here writes, cuts or rewords a line. No line's words appear in code.
import linesRaw from "../../script/lines.json";
import momentsRaw from "../../script/moments.json";
import shopRaw from "../../script/shop_events.json";
import type { Man } from "./facts";

export interface LineRow {
  id: string;
  part: string;
  block: string;
  speaker: string;
  kind: string; // "line", "sound" or "cue"
  text: string;
  spoken: string;
  lands: string;
  sound_id?: string;
}

export interface Entry {
  id: string;
  kind: string;
  speaker: Man;
  lands: string;
  repeat: string; // "once" a night, or "plain"
  nth: number | null;
  needs: string[];
  after: string[];
  chance: number;
  then: string | null;
  act: string;
  detail: string;
}

export interface Moment {
  id: string;
  block: string;
  block_title: string;
  when: string;
  level: number;
  play: string; // "pick", "who" or "sequence"
  optional: boolean;
  needs: string[];
  reply_to: string | null;
  speakers: string[];
  entries: Entry[];
  teller?: string;
}

export interface ShopEvent {
  event: string;
  when: string;
  man: string | null;
  moment: string | null;
  temper: number;
}

export const LINES = linesRaw as unknown as LineRow[];
export const LINE: ReadonlyMap<string, LineRow> = new Map(LINES.map((row) => [row.id, row]));
export const MOMENTS = (momentsRaw as unknown as { moments: Moment[] }).moments;
export const MOMENT: ReadonlyMap<string, Moment> = new Map(MOMENTS.map((m) => [m.id, m]));
export const CONDITION_WORDS = (momentsRaw as unknown as { conditions: Record<string, string> }).conditions;
export const SHOP_EVENTS = (shopRaw as unknown as { events: ShopEvent[] }).events;
export const SHOP_EVENT: ReadonlyMap<string, ShopEvent> = new Map(SHOP_EVENTS.map((e) => [e.event, e]));

/** The moments that answer one line of another moment (a reply chain), by the line they answer. */
export const REPLIES: ReadonlyMap<string, Moment[]> = (() => {
  const map = new Map<string, Moment[]>();
  for (const m of MOMENTS) if (m.reply_to) map.set(m.reply_to, [...(map.get(m.reply_to) ?? []), m]);
  return map;
})();

/** The moment an entry belongs to. An entry belongs to one moment only. */
export const MOMENT_OF_ENTRY: ReadonlyMap<string, Moment> = (() => {
  const map = new Map<string, Moment>();
  for (const m of MOMENTS) for (const e of m.entries) map.set(e.id, m);
  return map;
})();

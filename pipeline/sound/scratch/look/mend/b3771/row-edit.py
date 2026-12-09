# B3771 (2): a row's later lines are asked for at the row's start. src/sound/player.ts alone.
root='/home/user/workspace/VR-Poker/'
p=root+'src/sound/player.ts'; s=open(p).read()

old='import { roomEars } from "./room";\n'
assert s.count(old)==1
s=s.replace(old, old+'import { MOMENT } from "../talk/data";\n')

old='export const createPlayer = ({ audio, loader, config, clock, guard = true, tableAtLoad = true }: PlayerDeps) => {\n'
assert s.count(old)==1
fn='''/**
 * THE LATER LINES OF A ROW OF THE TALK (the lead's B3771 (2)). A row is a moment (script/moments.json); the talk
 * tells of a line on the tick it starts and no sooner, so a line whose file is not decoded is held. But a row's
 * first line tells which lines can come after it, by the row's own play:
 *   "sequence": the lines after it in the file's order;
 *   "pick":     the lines that answer a line of the row (one line is said, and what answers it follows);
 *   "who":      those, and the other men's own lines (the next man the event is about says his).
 * These are asked of the loader while a line of the row is speaking, so they are decoded before they start.
 * An entry of kind "cue" or "sound" is named too: each is a voice file on the list (B2.r01, D2.106). It names
 * entries only: which of them the talk says, it says itself; the loader asks for none that has no file.
 */
export const laterLinesOfRow = (momentId: string, lineId: string): string[] => {
  const m = MOMENT.get(momentId);
  if (!m) return [];
  const at = m.entries.findIndex((e) => e.id === lineId);
  const mine = at < 0 ? null : m.entries[at];
  const answers = (e: { after: string[] }) => e.after.some((id) => m.entries.some((x) => x.id === id));
  const later =
    m.play === "sequence"
      ? m.entries.slice(at + 1)
      : m.entries.filter((e) => e.id !== lineId && (answers(e) || (m.play === "who" && e.speaker !== mine?.speaker)));
  return later.map((e) => e.id);
};

'''
s=s.replace(old, fn+old)

old='  const ON_DEMAND_PREFIX = "__ondemand:";\n'
assert s.count(old)==1
state='''  /** The rows of the talk whose later lines have been asked for: the row, and the night's tick of the last asking. */
  const rowAsked = new Map<string, number>();
  /**
   * While a line of a row is speaking, the row's later lines are asked of the loader: at once when the line is
   * first seen, and again once a second, so the want (WANTED_HOLD_SECONDS in the loader) stays fresh while the
   * row is said and lapses by itself after its last line.
   */
  const askRows = (world: Readonly<World>) => {
    const talk = world.talk;
    if (!talk) return;
    for (const line of [...(talk.started ?? []), ...(talk.speaking ?? [])]) {
      if (!line.momentId || line.cutTick !== null || line.endTick <= world.tick) continue;
      const name = `${line.momentId} ${line.lineId}`;
      const asked = rowAsked.get(name);
      if (asked !== undefined && world.tick >= asked && world.tick - asked < clock.tickHz) continue;
      rowAsked.set(name, world.tick);
      const ids = laterLinesOfRow(line.momentId, line.lineId);
      if (ids.length) loader.want(ids);
    }
    if (rowAsked.size > 64) for (const [name, asked] of rowAsked) if (world.tick < asked || world.tick - asked > 2 * clock.tickHz) rowAsked.delete(name);
  };
'''
s=s.replace(old, state+old)

old='''      hear(world);
      for (; cursor < world.sound.events.length; cursor++) handle(world.sound.events[cursor], world);
'''
assert s.count(old)==1
s=s.replace(old, old+'      askRows(world);\n')
open(p,'w').write(s)

// STAND-IN for src/sound (slot "sound"). The real system places and mixes every sound live and writes the
// whole log. This one writes the rows a stand-in night can honestly name: the room's bed, the radio's first
// piece, each line as it starts and stops, and the plain sounds of the game's happenings. No sound plays.
import type { GameEvent, SeatName } from "../../game/events";
import { standIn } from "../parts";
import { addSound, type System, type Vec3 } from "../world";
import { feltSpot, mouthOf, tableCentre } from "./layout";

/** Which sound of sound/sounds.json a happening makes, and at whose place. */
const soundOf = (e: GameEvent): { id: string; seat: SeatName | null } | null => {
  switch (e.kind) {
    case "shuffle_started":
      return { id: "cards.riffle", seat: "Sal" };
    case "deal_started":
      return { id: "cards.deal", seat: "Sal" };
    case "ante_paid":
      return { id: "money.push", seat: e.seat };
    case "move":
      return e.move === "check" ? { id: "table.knock", seat: e.seat } : e.move === "fold" ? { id: "cards.toss", seat: e.seat } : { id: "money.push", seat: e.seat };
    case "cards_swapped":
      return { id: "cards.slide", seat: e.seat };
    case "hand_shown":
      return { id: "cards.flip", seat: e.seat };
    case "pot_pushed":
      return { id: "money.rake", seat: null };
    case "keys_staked":
      return { id: "keys.drop", seat: "You" };
    default:
      return null;
  }
};

export const soundStandIn = (known: ReadonlySet<string>): System => ({
  name: "sound",
  slot: "sound",
  init(world) {
    standIn("sound.mix");
    world.sound.events = [];
  },
  step(world, _inputs, tick, ctx) {
    const c = ctx.config;
    if (tick === 0) {
      if (known.has("bed.room_tone")) addSound(world, { id: "bed.room_tone", source: "room", loop: true, key: "bed.room_tone" });
      if (world.room.radio.pieceId) addSound(world, { id: world.room.radio.pieceId, kind: "music", source: "radio", key: "radio" });
    }
    for (const e of world.game.happenings) {
      const s = soundOf(e);
      if (!s || !known.has(s.id)) continue;
      const at: Vec3 = s.seat ? feltSpot(c, s.seat, 0.2) : tableCentre(c);
      addSound(world, { id: s.id, at, source: s.seat ? `seat:${s.seat}` : "table" });
    }
    for (const line of world.talk.started) addSound(world, { id: line.lineId, kind: "line", at: mouthOf(c, line.speaker), source: `${line.speaker}.mouth`, key: `line:${line.speaker}` });
    for (const line of [...world.talk.speaking, ...world.talk.coming]) if (line.cutTick === tick) addSound(world, { id: line.lineId, kind: "line", action: "stop", source: `${line.speaker}.mouth`, key: `line:${line.speaker}` });
  },
});

// One reader per night. Table contact, liquid and die results are authoritative;
// attempting a gesture, striking a sound cue or re-drawing a frame is not a result.
import type { ManName } from "../game/events";
import { dist, dot, norm, rot, sub, toLocal } from "../hands/math";
import { isClosed } from "../hands/system";
import { lampPlaces, neonAt } from "../scenes/room/room";
import { fanAimIn } from "../scenes/table/fanhold";
import { gripPointOf } from "../scenes/table/queries";
import type { TableKind } from "../talk/facts";
import type { System, Thing, Vec3, World } from "./world";

type Give = (name: TableKind, man?: ManName | null, at?: number) => void;
const MEN = ["Vince", "Donnie", "Sal"] as const;
const manOf = (name: unknown): ManName | null =>
  name === "Sal" || name === "Vince" || name === "Donnie" ? name : null;
const cone = (degrees: number) => Math.cos(degrees * Math.PI / 180);
const IN_FACE = cone(7), AT_CARDS = cone(25), AT_PINK = cone(12);
const inSight = (world: World, man: ManName): Vec3 | undefined => {
  const m = world.men[man];
  const head = m.headDrawn;
  return head?.next?.p ?? head?.p ?? m.head;
};
const atRest = (die: Thing, pair: string, thrown: number, face: number) =>
  die.where === "table" && die.heldBy === null && die.data.pair === pair &&
  die.data.throwTick === thrown && die.data.face === face;

/** No shared timers, even when two takes of the same seed run side by side. */
export const activityReader = (activeTeller: () => ManName | null): System => {
  let pulls = 0, on = true, chain = false, ranking = false;
  let stare: ManName | null = null, away: ManName | null = null;
  let behind = 0, pink = 0, pinkAway = 0, pinkArmed = false, leaning = 0, toward: ManName | null = null;
  // A bought pair and the house pair can both be in flight, even from one tick.
  // Retain only the latest throw per pair, never just the previous die to land.
  const rolls = new Map<string, { tick: number; id: string; face: number; done: boolean }>();
  let aspect = 1, tangent = 1, behindZ = 0, seatZ = 0;

  function table(world: World, tick: number, give: Give): void {
    for (const h of world.things.happened) {
      if (h.what === "tipped" || (h.what === "left_table" && h.on === "floor")) {
        const t = world.things.list.find((item) => item?.id === h.id);
        if (h.what === "tipped") {
          if (t?.kind === "glass") give("glass.over", manOf(t.owner));
        } else if (t?.kind === "die") {
          give("dice.off_table");
        } else if (t?.kind === "card" && (t.owner === "You" || t.data.seat === "You")) {
          give("cards.floor");
        }
        continue;
      }
      if (h.what !== "activity") continue;
      const man = manOf(h.on);
      switch (h.cue) {
        case "pour.for":
          // Only the game can extend the tell. Its drink_poured_for is already
          // translated to pour.for by talk, so do not also send a thing_done.
          if (man && !world.hands.moves.some((m) => m.do === "pour_for" && m.man === man)) {
            world.hands.moves.push({ do: "pour_for", man });
          }
          break;
        case "pot.take": give("money.take.pot"); break;
        case "glass.up": case "pour.overfill": give(h.cue, man); break;
        case "sip": case "drink.bottle": case "pour.own": case "bottle.pickup":
        case "beer.take": case "beer.struggle": case "beer.pop":
          give(h.cue);
          break;
        case "die.rest": {
          const die = world.things.list.find((item) => item?.id === h.id);
          if (!die || die.kind !== "die" || die.where !== "table" || die.heldBy !== null || die.data.restTick !== tick) break;
          const { face, throwTick, pair } = die.data;
          if (typeof face !== "number" || !Number.isInteger(face) || face < 1 || face > 6 ||
              typeof throwTick !== "number" || !Number.isInteger(throwTick) || throwTick < 0 || throwTick > tick) break;
          // A loose, unpaired die can be rolled, but never makes seven.
          const paired = typeof pair === "string" && pair.length > 0;
          const key = paired ? "pair:" + pair : "single:" + die.id;
          const first = rolls.get(key);
          if (!first || first.tick < throwTick) {
            give("dice.roll");
            rolls.set(key, { tick: throwTick, id: die.id, face, done: !paired });
          } else if (paired && first.tick === throwTick && first.id !== die.id && !first.done) {
            first.done = true;
            const other = world.things.list.find((t) => t?.id === first.id && t.kind === "die");
            if (other && atRest(other, pair, throwTick, first.face) && first.face + face === 7) give("dice.seven");
          }
          break;
        }
        // beer.drink, glass.clink and breakage have sounds, not extra talk rows.
        // Purchases, lighter, cigar and peanuts belong to shop.gives.
      }
    }
  }

  return {
    name: "game.activity",
    slot: "game",
    init(world, ctx) {
      pulls = world.room.lamp.pulls;
      on = world.room.lamp.on;
      chain = ranking = false;
      stare = away = toward = null;
      behind = pink = pinkAway = leaning = 0;
      pinkArmed = false;
      rolls.clear();
      const { seat, formats } = ctx.config;
      seatZ = seat.tableDiameterM / 2 + 0.30;
      behindZ = seatZ + 0.35;
      aspect = formats.preview.width / formats.preview.height;
      tangent = Math.tan(formats.seatFovDegrees * Math.PI / 360);
    },
    step(world, inputs, tick, ctx) {
      if (!world.game.started || world.game.over) return;
      const hand = world.hands, lamp = world.room.lamp;
      const hz = ctx.clock.tickHz;
      const give: Give = (name, man = null, at = tick) => {
        const moves = hand.moves;
        if (!moves.some((m) => m.do === "thing" && m.name === name && m.man === man)) {
          moves.push({ do: "thing", name, man, happenedTick: at });
        }
      };
      table(world, tick, give);
      if (hand.presses.includes("watch.help") && world.ui.helpPressedAt !== tick - 1 && !world.ui.helpOpen) give("watch.help");
      const held = world.things.list.some((t) => t?.kind === "ranking_card" && t.where === "hand" &&
        t.heldBy !== null && hand[t.heldBy].holds === t.id);
      if (held && !ranking) give("ranking_card.pickup");
      ranking = held;

      // Room follows game. Observe the successful switch on the following
      // step, preserving its actual time. Loading a dark room is not a pull.
      if (lamp.pulls > pulls && lamp.on !== on && lamp.changedAt >= 0) {
        give(lamp.on ? "lamp.on" : "lamp.out", null, lamp.changedAt);
      }
      pulls = lamp.pulls;
      on = lamp.on;
      const grip = lampPlaces(world.room).handle;
      const close = (hand.left.tracked && dist(gripPointOf(hand.left.wrist), grip) <= 0.15) ||
        (hand.right.tracked && dist(gripPointOf(hand.right.wrist), grip) <= 0.15);
      if (close && !chain) give("lamp.reach");
      chain = close;

      const head = hand.head, eye = head.p;
      const aim = rot(head.q, [0, 0, -1]);
      const faces = (at: Vec3, limit: number) => dot(aim, norm(sub(at, eye))) >= limit;
      // A source supplying the untouched, dead-ahead resting pose is not
      // staring at Sal. Enter his cone by actually moving to look at him.
      let looking: ManName | null = null;
      const resting = eye[0] === 0 && eye[1] === ctx.config.seat.eyeHeightM &&
        Math.abs(eye[2] - (behindZ - 0.35)) < 1e-6 && aim[0] === 0 && aim[1] === 0 && aim[2] < 0;
      if (lamp.on && !resting) {
        for (const man of MEN) {
          // Head geometry is evaluated lazily. Skip the expensive skin read
          // when the whole head is far outside the narrow gaze cone.
          const near = world.men[man].head;
          if (near && dist(near, eye) > 0.55 && !faces(near, 0.82)) continue;
          const at = inSight(world, man);
          if (at && faces(at, IN_FACE)) { looking = man; break; }
        }
      }
      if (looking !== stare) {
        if (stare) give("stare.end", stare);
        if (looking) give("stare.start", looking);
        stare = looking;
      }
      const teller = activeTeller();
      const pos = !resting && teller && inSight(world, teller);
      let hidden: ManName | null = null;
      if (!resting && pos) {
        const [x, y, z] = toLocal(head, pos);
        if (z >= 0 || Math.abs(y) > -z * tangent || Math.abs(x) > -z * tangent * aspect) hidden = teller;
      }
      if (hidden !== away) {
        if (away) give("teller.in_view", away);
        if (hidden) give("teller.out_of_view", hidden);
        away = hidden;
      }
      behind = eye[2] > behindZ ? behind + 1 : 0;
      const onPink = world.room.neon.on && faces(neonAt, AT_PINK);
      pink = onPink ? pink + 1 : 0;
      if (behind === hz) give("lean.back");
      if (pink === 2 * hz) {
        pinkArmed = true;
        pinkAway = 0;
        give("look.pink_light");
      } else if (pinkArmed) {
        if (onPink) {
          pinkAway = 0;
        } else if (++pinkAway >= Math.round(hz / 2)) {
          pinkArmed = false;
          pinkAway = 0;
          give("look.pink_light.end");
        }
      }
      let neighbour: ManName | null = null;
      if (lamp.on) {
        // B8, night.later 1987, E aimed at the cards: Vince's row 0.672 m
        // away after 0.424 m advance; Donnie's drawn fan 0.655 after 0.274.
        // A glance, a hand doing business, or a tilt down isn't that lean.
        const dx = eye[0], dz = eye[2] - seatZ;
        const seated = Math.abs(dx) + Math.abs(dz) + Math.abs(eye[1] - ctx.config.seat.eyeHeightM) < 1e-6;
        const peeking = dx * dx + dz * dz >= 0.24 * 0.24 && !looking &&
          !hand.left.holds && !hand.right.holds && !hand.reading.length &&
          !inputs.hands.left.pendingPickup && !inputs.hands.right.pendingPickup &&
          !isClosed(hand.left) && !isClosed(hand.right) &&
          !world.things.happened.some(h => h.what === "grabbed");
        let fan: ReturnType<typeof fanAimIn> | undefined;
        for (const t of world.things.list) {
          if (t?.kind !== "card" || (t.owner !== "Vince" && t.owner !== "Donnie") ||
              (t.where !== "table" && t.where !== "man") || t.data.path) continue;
          // A motionless seated viewer cannot lean into a distant fan. No
          // body lookup at idle; share one pure port across the tick's cards.
          if (seated && dist(eye, t.p) > 0.45) continue;
          const moving = t.data.spot === "fan" || (t.data.spot === "row" && Number(t.data.fanUp) > 0);
          const at = moving ? (fan ??= fanAimIn(world, tick))(t) ?? t.p : t.p;
          const range = dist(eye, at);
          if (range > 0.45) {
            // At full lean Vince's raised fan (seed 4) is still 0.777 m
            // away after 0.438 m advance. Never extend a flat row that far.
            if (!peeking || range > 0.81 || (range > 0.72 && !moving)) continue;
            // Project actual horizontal eye travel onto seat -> card. Do
            // not credit sideways motion, a lower head or a moving card.
            const x = at[0], z = at[2] - seatZ;
            const length = Math.hypot(x, z);
            if (!length || dx * x + dz * z < (range > 0.72 ? 0.38 : 0.24) * length) continue;
          }
          if (faces(at, AT_CARDS)) { neighbour = t.owner; break; }
        }
      }
      leaning = neighbour ? (neighbour === toward ? leaning + 1 : 1) : 0;
      toward = neighbour;
      if (leaning === Math.round(hz / 2)) give("lean.cards", neighbour);
    },
  };
};

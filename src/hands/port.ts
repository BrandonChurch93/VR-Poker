// What the hands need from the table (src/scenes/table owns world.things). The hands never write a
// thing: they say in their own slice what each hand holds, where the grip puts it and how fast the
// real hand was moving, and the table moves its things from that. Everything the hands READ about
// things goes through this one interface, so the table's own functions can be fitted in one place.
// Until src/scenes/table is merged, src/hands/fake-table.ts stands behind it.
import type { HandSide, Pose, Quat, Vec3, World } from "../core/world";

export const isSightPlate = (kind: string): boolean =>
  kind === "house_card" || kind === "ranking_card" || kind === "stack" || kind === "bill";

/** A thing as a hand meets it. */
export interface ThingShape {
  /** Visible while aiming but not a possible hold: committed money, deck or discards. */
  reserved?: true;
  id: string;
  kind: string;
  p: Vec3;
  q: Quat;
  /** The stand-in's size: a round thing's radius; for a flat thing its half width. Metres. */
  radius: number;
  /** Half its height when it stands or lies at rest. */
  halfHeight: number;
  /** A flat thing longer than wide: half its length along its own z (a port that does not say: the radius). */
  halfLength?: number;
  /** A flat thing's own rectangle as the table's kind says it: half across (its own x) and half deep (its own z), metres. A port that does not say: the radius and the half length. */
  flatHalf?: [number, number];
  /** The footprint of a bill roll resting on its side (half length along x, radius along z).
   * This is not a flat grip or a box grip. Older ports only supply its radius. */
  rollHalf?: [number, number];
  /** A box that is not flat and whose across and deep differ (the cigar cutter, the bottle opener), as the table's kind says it: half across (its own x), half tall (y), half deep (z), metres. A port that does not say: the radius, the half height, the radius. */
  boxHalf?: Vec3;
  /** Flat on the table (a card, the row of five, the ranking card): picked up in two stages. */
  flat: boolean;
  /** The fan: how many cards are in it (a port that does not say: five). */
  count?: number;
  /** The fan: the turn from one card to the next, radians, as the table draws it (a port that does not say: a man's fan's, 0.2). */
  step?: number;
  /** Corners of the cards of a fan in its plate frame. The wrist clears the table with them, not just the plate's middle. */
  floorCorners?: readonly Vec3[];
  /** Where it is now, as world.things says. */
  where: string;
  /** Whose it is, as world.things says (a seat's name, "pot", null). A port that does not say: nobody's. */
  owner?: string | null;
}
/** A solid the clay hand cannot enter: a ball (a man's head, his body) or the inside of a box (the room). */
/**
 * A solid the clay hand cannot enter: a ball (a man's head, his body) or the inside of a box (the room).
 * A ball that carries `q` and `half` is an ellipsoid (a man's head as drawn, the lead's B2948): its middle c, its
 * turn q and its half sizes along its own axes, metres; `r` is then the least of the three (src/hands/egg.ts).
 */
export type Solid = { kind: "ball"; name: string; c: Vec3; r: number; q?: Quat; half?: Vec3 } | { kind: "room"; name: string; min: Vec3; max: Vec3 };
/**
 * A PIECE OF FURNITURE BY THE PLAYER'S CHAIR, as an upright solid (the lead's B9891, B9918): from the floor to
 * `top` over a rectangle of the floor, the room's metres. What a boombox carried in a hand may not be put through
 * (src/hands/sources/mouse.ts, pastFurniture). No hand is kept out of it: it is not one of `solids`.
 */
export interface Upright {
  name: string;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  top: number;
}

export interface TableLayout {
  /** The top of the felt, the table's radius, and the radius of the line on the felt around the centre. */
  feltY: number;
  tableRadius: number;
  lineRadius: number;
  /** Inner radius of the raised leather rail (defaults to tableRadius when omitted). */
  feltRadius?: number;
  /** Height of the leather rail above the felt (defaults to 0 when omitted). */
  railRise?: number;
  /** The table's knock rule for a descending grip point (metres, metres/second). Omitted means unknown. */
  knock?: { nearM: number; minSpeed: number };
  /** Where each man's eyes are, for "turned to face the men". */
  menEyes: Record<"Donnie" | "Vince" | "Sal", Vec3>;
}
export interface PlayerCard {
  id: string;
  /** Its place 0 to 4 in the player's hand as dealt (world.game.view.seats.You.cards order). */
  place: number;
  /** Lying on the felt: its face is up. In a hand: undefined meaning; see `faceNormal`. */
  faceUp: boolean;
  /** The way its face points, room space. */
  faceNormal: Vec3;
  heldBy: HandSide | null;
  /** Still one of the fan (the row of five, or what is left of it), not a single card on its own. */
  inFan: boolean;
  onFelt: boolean;
  pastLine: boolean;
  atRest: boolean;
}
export interface PastTheLine {
  /** The player's money past the line, at rest and in nobody's hand: ids and stack units (a roll is rollValue / stackValue). */
  money: { id: string; units: number }[];
  /** The player's cards past the line, at rest, in nobody's hand. */
  cards: PlayerCard[];
  keys: boolean;
}

export interface TablePort {
  layout(world: Readonly<World>): TableLayout;
  /** The shape of a thing, or null if there is none of that id. */
  shape(world: Readonly<World>, id: string): ThingShape | null;
  /** At rest on the felt, not held or following a path. Unknown is not a confirmed rest. */
  settledOnTable?(world: Readonly<World>, id: string): boolean;
  /** The settled table dice from all("aim"), in order. Undefined asks the caller to filter the full list. */
  settledDice?(world: Readonly<World>): ThingShape[] | undefined;
  /** What this hand can grab within `reach` of a point, nearest first. Things in the other hand are left out, except single cards of a fan it holds. */
  near(world: Readonly<World>, point: Vec3, reach: number, side: HandSide, intent?: "aim"): ThingShape[];
  /** Equivalent to near(...).filter(isWrapped) for thumb preparation; undefined defers to near. */
  nearWrapped?(world: Readonly<World>, point: Vec3, reach: number, side: HandSide): ThingShape[] | undefined;
  /**
   * What a MAN holds in his hand (the cards of his fan, his glass, his cigar): to be reached for and closed on, never
   * taken. Read only: the hands write nothing to these and name none of them as held. A port that does not say: none.
   */
  theirs?(world: Readonly<World>): ThingShape[];
  /**
   * What hangs in the room to be pulled (the lamp's chain): where its handle is now, how near a pinching wrist has
   * hold of it, how hard the pinch and how far down one pull is (the room's own numbers; the room reads the hand).
   * `pinchOff`: the pinch under which the room lets it go; `maxPullM`: the farthest the handle comes down;
   * `heldBy`: the hand the room says has it now, or null. The hands show their own grip on it (system.ts, the chain
   * in the hand). Read only. A port that does not say: none.
   */
  pulls?(world: Readonly<World>): { id: string; p: Vec3; grabM: number; pinchOn: number; pullM: number; pinchOff: number; maxPullM: number; heldBy: HandSide | null }[];
  /** Current airborne opaque plates for sight only, never retained across ticks. Falls back to all("aim"). */
  airbornePlates?(world: Readonly<World>): readonly ThingShape[];
  /** For picking, "aim" includes reserved shapes in the ranking. Never take a reserved winner. */
  all(world: Readonly<World>, intent?: "aim"): ThingShape[];
  pastTheLine(world: Readonly<World>): PastTheLine;
  /** The player's money that lies at rest on the table, on his side or past the line: for a script that picks what to push. */
  playerMoney(world: Readonly<World>): { id: string; units: number; pastLine: boolean; p: Vec3 }[];
  /** All of the player's cards, wherever they are. */
  playerCards(world: Readonly<World>): PlayerCard[];
  /**
   * The car keys lie over the line in nobody's hand, at rest or not (a port that does not say falls back on
   * pastTheLine().keys). The reader forgets a stake it has told only when this is false: keys that still lie
   * in the middle and are nudged awake by a stack are the old stake, not a new move.
   */
  keysOverLine?(world: Readonly<World>): boolean;
  /** True while one of the player's money things or cards is in a hand or still moving. */
  playerThingsBusy(world: Readonly<World>, what: "money" | "cards" | "keys"): boolean;
  /** Only incoming dealer change and, optionally, its spent roll are moving. Absent means never defer a payment. */
  onlyDealerChangeMoving?(world: Readonly<World>): boolean;
  /**
   * A KEY PAYS FROM THE TABLE (the lead's B12083, Dec 18, 2026). True when a payment of `stacks` made by a desktop
   * key would have to take money of the player's that is not on the table: it lies on the floor, or a man has it
   * and is putting it back, including the tick that return lands. Ordinary dealer change is checked separately.
   * Only what the payment needs: a stack on the floor that the payment leaves alone does
   * not count. Money in his hand, in the air or still moving is `playerThingsBusy`, as before. Absent means never.
   */
  keyPaymentAway?(world: Readonly<World>, stacks: number): boolean;
  /** Refuse the stake shortcut on unheld keys in flight, on the floor or in a man's custody. Absent means never. */
  keyStakeAway?(world: Readonly<World>): boolean;
  solids(world: Readonly<World>): Solid[];
  /**
   * The furniture by the player's chair (Upright, above). Read only and the same on every tick: one list, made
   * once, handed out as it is. A port that does not say: none, and nothing is kept out of anything.
   */
  furniture?(world: Readonly<World>): readonly Upright[];
  /**
   * THE OPENING A HAND CLOSES IN (the lead's B2858, 4): the id of the bowl of peanuts that stands free with this
   * wrist's grip point, as the TABLE reads it (its own stand-in point before the wrist), inside its opening; null
   * when there is none. A closing hand that names nothing is not given the hold of that bowl: the table makes a
   * peanut at the grip point instead. A port that does not say: no thing has an opening.
   */
  openingAt?(world: Readonly<World>, wrist: Pose, side: HandSide): string | null;
  /** Id of the depleted bowl at a wrist's grip point or a loose nut's center, including a bowl in the other hand. */
  emptyBowlAt?(world: Readonly<World>, at: Pose | Vec3, side: HandSide): string | null;
  /**
   * THE PRINTED FACE A FINGERTIP PRESSES (the lead's B8224: the visitor reads the house card and picks a price while
   * he holds it): the middle of the face as the shop has it, its turn (+y out of the print, +x across it), half its
   * width (x) and half its length (z), and the hand that holds it. Null: no such face in the room, or it is in no
   * hand. A port that does not say: nothing is pressed by a fingertip.
   */
  pressFace?(world: Readonly<World>): { p: Vec3; q: Quat; half: [number, number]; heldBy: HandSide } | null;
  /** The printed face where it lies, or tilted up on the felt. Never an alternative grip point. */
  feltFace?(world: Readonly<World>): { id: string; p: Vec3; q: Quat; half: [number, number]; open: boolean } | null;
  /** Identity of the printed control under a ray. Only a fingertip can activate it. */
  cardTarget?(world: Readonly<World>, u: number, v: number): string | undefined;
  /**
   * Where a held thing would come to rest if it were let go with its middle at `from`, at speed `v`, the table as
   * it lies this tick: the table's own way for a thing let go (its fall, its slide, what it meets), played ahead
   * on a copy. Writes nothing. Null where the table cannot say (no such thing). For the hand that lets a thing go
   * at its reach's bound toward a place past it (src/hands/sources/mouse.ts, the last stroke; ruling B1319, 2 c).
   */
  restOf?(world: Readonly<World>, id: string, from: Vec3, v: Vec3, turn?: Quat): Vec3 | null;
  /** A low, stationary put-down of our stack has bare felt under its entire outline.
   * A missing or negative answer means to ask restOf as usual. Never steps the table. */
  clearStackLay?(world: Readonly<World>, id: string, at: Vec3, turn: Quat): boolean;
  /**
   * The same let-go played ahead by the table's own steps in the table's own order, where the table in this tree
   * has the call (src/scenes/table, restOfLetGo; the lead's B1408, 3): where the thing lies at rest, and whether
   * it FLEW there. False: the table took it by a way of its own (home), because no flight from that place is
   * clear of what stands (a let-go inside a standing thing's outline, at its height). Writes nothing.
   */
  letGoAhead?(world: Readonly<World>, id: string, from: Vec3, v: Vec3): { at: Vec3; flew: boolean } | null;
  /**
   * Whether the thing is a stack or a roll of the player's money, a card of his not in a fan, or the keys, lying on
   * the table in nobody's hand, at rest or still sliding (playerMoney lists only what is asleep). For the stroke in
   * reverse (src/hands/reach.ts, STROKE_BACK; the lead's B1347, 1).
   */
  playersLying?(world: Readonly<World>, id: string): boolean;
  /**
   * THE SLIDE PLAYED BACKWARD (the table's own call, src/scenes/table/letgo.ts slideBack; the lead's B1366, 2 and 3):
   * the player's own stack, roll, bill or card, or the keys, lying at rest on the table, slides over the felt to
   * `to` [x, z], straight where that arrives and round what stands between where it does not. The one thing the
   * hands ask the table to move: from the call on the thing is on a way of the table's, and `ticks` steps of the
   * table later it lies at `ends`, at rest (`arrives` false: something stood between and it lies short). Null when
   * it is no such thing; ticks 0 when it does not move. Absent on a table that has no such call: the hands then
   * give the hold from where the hand waits, as before (reach.ts, STROKE_BACK).
   */
  slideBack?(world: World, id: string, to: [number, number]): { ticks: number; ends: [number, number]; arrives: boolean; stoppedBy: string } | null;
  /**
   * THE SAME SLIDE READ AHEAD, nothing of the world written: where the slide that slideBack would ask now for `id` to
   * `to` would end, and whether it arrives. For a hand that asks a thing back only where the slide brings it within
   * its reach (src/hands/sources/mouse.ts, the press with the other hand busy; the lead's B1548, 2). Null when it is
   * no such thing. Absent on a table that has no slide.
   */
  slideBackAhead?(world: Readonly<World>, id: string, to: [number, number]): { ticks: number; ends: [number, number]; arrives: boolean } | null;
  /**
   * HIS ROW'S OWN PLACE, FOR THE FAN IN A HAND (the lead's B1572, 3): `own` is the middle of his row's own place on
   * the felt [x, z], `mid` the middle of the cards of the fan where they are now, in the room. A hand at rest that
   * lets the fan go lays it with the cards' middle over `own` (src/hands/sources/mouse.ts, release), unless the
   * cards' middle would lie past his line where he lets it go (`past`): that is his fold, and it is laid there.
   * Null when no hand holds his fan.
   */
  rowOfFan?(world: Readonly<World>): { own: [number, number]; mid: Vec3; past: (x: number, z: number) => boolean } | null;
  /**
   * THE NEAREST FREE PLACE FOR A THING LAID DOWN (the lead's B1545, 3; the table's call freePlaceNear): where the
   * thing `id`, laid with its middle over `at` (x, z), may lie clear of what stands: `at` itself where it is free.
   * Null where the table has no such place. A table that has no such call leaves this out, and the hand lays the
   * thing where the pointer stands, as before.
   */
  freePlace?(world: Readonly<World>, id: string, at: [number, number]): [number, number] | null;
  /** Exact fit only, with the current neighbours. Discard at the end of the release. */
  standingLayTest?(world: Readonly<World>, id: string): ((x: number, z: number) => boolean) | null;
  /** Mouth of an available, drained bottle for this held rocket. Not a place command. */
  rocketMouth?(world: Readonly<World>, rocketId: string, bottleId: string): Vec3 | null;
  /** A stable place and crossing height for a bought glass, in metres, checked against the current grip. */
  boughtGlassPlace?(world: Readonly<World>, id: string, near: [number, number],
    reaches: (centre: Vec3, overY: number) => boolean): { centre: Vec3; overY: number } | null;
  /**
   * THE MIDDLE OF A MAN'S HEAD AS IT IS DRAWN (the lead's B8382, B8385): asked only by a hand that holds a thing
   * that is aimed (a spray can, the extinguisher), for the place its nozzle is turned to. A READ: Sal's is a sum
   * made when it is asked, so nothing asks it on plain play. Null where his row writes none; a table that has no
   * such reading leaves this out, and the hand aims by his eyes of the layout.
   */
  headOf?(world: Readonly<World>, man: "Donnie" | "Vince" | "Sal"): Vec3 | null;
  /**
   * A MAN'S HEAD AS IT IS DRAWN, WHOLE (the lead's B8499): its middle, its turn and its half sizes, the same reading
   * the hands' solid of his head is made from. Asked only by a hand that carries a tool brought to a head (clippers,
   * the tonic) while he leans, for the place just off the skin the tool is taken to. Null where his row writes no
   * head; a table that has no such reading leaves this out, and the tool is taken toward the middle of his head.
   */
  headEggOf?(world: Readonly<World>, man: "Donnie" | "Vince" | "Sal"): { p: Vec3; q: Quat; half: Vec3 } | null;
  /** Preview the table's upright clipper solid without moving a thing or writing carry history. */
  clearClippers?(world: Readonly<World>, shape: ThingShape, at: Vec3): Vec3;
  /** Preview the tipping envelope and the table's path from the last carried pose. */
  clearTonic?(world: Readonly<World>, shape: ThingShape, at: Vec3, wrist?: Pose): Vec3;
  /** Would descending at the previous bottle centre meet a seat post? */
  tonicOverPost?(world: Readonly<World>, shape: ThingShape, y: number): boolean;
  /** Proposed dart or ball flight against this tick's solids. No movement or collision events. */
  clearThrowArc?(world: Readonly<World>, shape: ThingShape, from: Vec3, velocity: Vec3, dt: number, substeps: number): boolean;
  /**
   * WHERE A THING THAT IS AIMED SENDS WHAT IT SENDS (the shop's WORKING_END, src/shop/things.ts), in the thing's own
   * frame: `from` metres from its middle, `along` a unit way. Null for a thing with no such end; a table that has
   * no such reading leaves this out, and the hand aims the thing's middle along its own +z.
   */
  aimOf?(world: Readonly<World>, id: string): { from: Vec3; along: Vec3 } | null;
  /**
   * THE TABLE'S LET-GO TAKES A NAMED PLACE (the lead's B1908, 2; the table's LET_GO_TAKES_PLACE): true where the
   * table reads world.hands.more[side].sentTo (state.ts) on the tick a hand lets a thing go and brings the thing to
   * that place on a way of its own. The last stroke is then made at one set speed and asks the table's play
   * (restOf, letGoAhead) nothing. Absent on a table that does not: the stroke reads its speed from the table's play,
   * as before.
   */
  letGoTakesPlace?: boolean;
}

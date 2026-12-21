// Observe the table, not the size of a movement, to decide who owns it.
// The probe and the uninterrupted night use the same observer.
import * as THREE from "three";
import type { World } from "../../src/core/world";
import { STEPS } from "../../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { KEYS_ACTION, keysTakeEnd, keysTakeIn } from "../../src/scenes/sal/built/keys";
import { marksOf } from "../../src/scenes/sal/puppet/api";

const step = STEPS.stepMostM * 1000;
type Card = { start: THREE.Vector3; last: THREE.Vector3; release: number };
type Deal = { since: number; first: number; lift: number; remaining: Map<string, Card>; count: number };
type Take = { since: number; grab: number; release: number; until: number; last: number; origin: THREE.Vector3; contacts: number; letGo: number };

export class Transfers {
  readonly deck = { started: 0, lifted: 0, finished: 0, waiting: 0, pairs: 0, off: 0, drift: 0, maxStep: 0 };
  readonly keys = { started: 0, finished: 0, carried: 0, contact: 0, maxStep: 0, maxElbow: 0, off: 0, coincident: 0 };
  readonly money = { drawn: 0, world: 0 };
  readonly errors: string[] = [];
  currentDrift = 0;
  private deal?: Deal;
  private take?: Take;
  private hold = new THREE.Vector3();
  private ring = new THREE.Vector3();
  private lastTick = -1;
  private dealSince = -1;
  deals = 0;
  constructor(private readonly still: number) {}

  private check(ok: boolean, tick: number, error: string): void {
    if (!ok && this.errors.length < 12) this.errors.push(tick + ": " + error);
  }

  // The table tags cards as riding while the hand is still coming to the
  // stationary deck. As in men.dealride, first lift is >0.5 mm from the
  // pick. Measure *into* that tick, including cards released on this tick.
  readDeck(w: World, left: THREE.Vector3, oldLeft: THREE.Vector3, between: boolean): number {
    this.currentDrift = 0;
    const t = w.tick, s = w.men.Sal;
    if (s.action !== "deal") {
      this.check(!this.deal, t, "deal ended before last release");
      return 0;
    }
    if (this.dealSince !== s.actionSince) {
      this.dealSince = s.actionSince;
      this.deals++;
    }
    const cards = new Map<string, { p: THREE.Vector3; release: number }>();
    for (const card of w.things.list) {
      if (!card || card.kind !== "card" || card.data.mvSeat !== "Sal") continue;
      const sm = stepsOnMove(w.things.list, card);
      if (!sm || sm.alone) continue;
      const dr = drawnOnMove(w, card, t);
      if (dr?.part !== "rides") continue;
      cards.set(card.id, { p: new THREE.Vector3().fromArray(dr.p), release: sm.steps.letGo });
    }
    if (!this.deal && cards.size) {
      this.deal = { since: s.actionSince, first: t, lift: -1, remaining: new Map(), count: cards.size };
      this.deck.started++;
    }
    const d = this.deal;
    if (!d) return 0;
    this.check(d.since === s.actionSince, t, "crossed deals");
    for (const [id, card] of d.remaining) this.check(cards.has(id), t, id + " vanished before " + card.release);
    if (d.lift < 0 && [...cards].some(([id, c]) => {
      const a = d.remaining.get(id);
      return a && c.p.distanceTo(a.start) > 0.0005;
    })) {
      d.lift = t;
      this.deck.lifted++;
      this.check(d.first < t && d.count === cards.size, t, "incomplete deck on lift");
    }
    const mm = left.distanceTo(oldLeft) * 1000;
    let riding = 0;
    for (const [id, { p, release }] of cards) {
      const a = d.remaining.get(id);
      this.check(t === d.first || !!a, t, id + " joined after pick");
      if (a) {
        this.check(a.release === release && t <= release, t, id + " changed release");
        const drift = this.hold.copy(p).sub(left).distanceTo(a.last.sub(oldLeft)) * 1000;
        this.currentDrift = Math.max(this.currentDrift, drift);
        if (d.lift < 0) {
          this.deck.waiting++;
          this.check(p.distanceTo(a.start) * 1000 <= 0.001, t, id + " moved before lift");
        } else {
          this.deck.pairs++;
          riding++;
        }
        if (between) this.deck.off++;
        if (between || d.lift >= 0) {
          this.deck.drift = Math.max(this.deck.drift, drift);
          this.deck.maxStep = Math.max(this.deck.maxStep, mm);
          this.check(drift <= this.still && mm <= step, t, id + " drift " + drift + " mm, hold " + mm + " mm");
        }
      }
      if (t === release) {
        this.check(d.lift >= 0 && !!a, t, id + " released before carry");
        d.remaining.delete(id);
      } else d.remaining.set(id, { start: a?.start ?? p.clone(), last: p, release });
    }
    if (!d.remaining.size) {
      this.deck.finished++;
      this.deal = undefined;
    }
    return riding;
  }

  readKeys(w: World, slide: boolean, right: THREE.Vector3, rightMm: number, leftMm: number, elbowMm: number, between: boolean, money: boolean) {
    const t = w.tick, s = w.men.Sal;
    const start = s.action === KEYS_ACTION && t === s.actionSince;
    if (!this.take && !start) return false;
    const ring = w.things.list.find(x => x.kind === "keys");
    this.check(!!ring && ring.owner === "Sal", t, "lost ring or owner");
    if (!ring) return false;
    if (start) {
      this.check(!this.take, t, "overlapping key plans");
      const marks = marksOf(s, "Sal");
      const grab = marks.find(m => m.mark === "grab")!.tick;
      const release = marks.find(m => m.mark === "release")!.tick;
      this.take = { since: t, grab, release, until: s.actionUntil, last: -1, contacts: 0, letGo: -1, origin: new THREE.Vector3().fromArray(ring.p) };
      this.keys.started++;
    } else this.check(this.lastTick === t - 1, t, "missing key tick");
    this.lastTick = t;
    const a = this.take!;
    const plan = keysTakeIn(w.things.list, t, s);
    const dr = drawnOnMove(w, ring, t);
    const p = this.ring.fromArray(dr?.p ?? ring.p);
    this.keys.maxStep = Math.max(this.keys.maxStep, rightMm);
    this.check(rightMm <= step, t, "key step " + rightMm + " mm");
    if (t === a.last) {
      this.check(!plan && !slide && !dr && elbowMm <= step, t, "key plan did not return cleanly");
      this.check(a.contacts === a.letGo - a.grab + 2, t, "incomplete ring contact interval");
      const cues = w.sound.events.filter(e => e.action === "play" && e.id === "keys.handle" && e.tick >= a.since);
      this.check(cues.length === 1 && cues[0]!.tick === a.grab, t, "key cue not on grab");
      this.keys.finished++;
      this.take = undefined;
      return false;
    }
    if (!plan || plan.since !== a.since || plan.side !== "R" || plan.cut !== null || slide !== (t > a.since)) {
      this.check(false, t, "missing or mismatched key arm plan");
      return false;
    }
    this.check(plan.touch === a.grab - 1, t, "wrong touch");
    if (t < a.grab) this.check(p.distanceTo(a.origin) <= 1e-6, t, "ring moved before grab");
    if (t === a.grab) {
      this.check(plan.stamped && dr?.part === "rides" && p.distanceTo(a.origin) > 1e-6, t, "no lift on grab");
      this.check(plan.letGo === a.release || plan.letGo === a.until, t, "release not at a mark");
      a.letGo = plan.letGo;
      a.last = keysTakeEnd(plan);
    }
    if (t >= a.grab) this.check(plan.letGo === a.letGo && keysTakeEnd(plan) === a.last, t, "changed key window");
    if (t >= a.grab - 1 && t <= plan.letGo) {
      const gap = right.distanceTo(p);
      this.check(plan.stamped && dr?.part === "rides" && gap <= STEPS.touchMostM, t, "lost key contact " + gap * 1000 + " mm");
      this.keys.contact = Math.max(this.keys.contact, gap * 1000);
      this.keys.carried++;
      a.contacts++;
    } else if (t > plan.letGo) {
      this.check(dr?.part !== "rides" && p.distanceTo(this.hold.fromArray(plan.to)) <= 1e-6, t, "ring not at landing");
    }
    if (between) {
      this.keys.off++;
      if (money) this.keys.coincident++;
      this.keys.maxElbow = Math.max(this.keys.maxElbow, elbowMm);
      this.check(rightMm > this.still || elbowMm <= this.still, t, "key elbow moved alone");
      this.check(leftMm <= (t === a.since + 1 ? step : this.still), t, "free hand moved away from plan entry");
    }
    return slide;
  }
}

// Negative observations of the very same draws. Each gets its own reader:
// one bad lift can fill a reader's diagnostics with twenty card failures.
export class TransferControls {
  readonly slip = new Transfers(0.01);
  readonly missed = new Transfers(0.01);
  readonly separated = new Transfers(0.01);
  private injected = false;

  deck(pairs: number, ...args: Parameters<Transfers["readDeck"]>): void {
    if (this.injected) return;
    if (pairs > 0) {
      this.injected = true;
      args[1] = args[1].clone().addScalar(0.001);
    }
    this.slip.readDeck(...args);
  }

  keys(...args: Parameters<Transfers["readKeys"]>): void {
    const [w] = args;
    const plan = keysTakeIn(w.things.list, w.tick, w.men.Sal);
    if (plan && w.tick === plan.touch) args[2] = args[2].clone().addScalar(0.1);
    else this.missed.readKeys(...args);
    this.separated.readKeys(...args);
  }
}

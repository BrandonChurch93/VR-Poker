// Test-only, one reader per observed action. No admission API and no SoundEvent.
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { ACT_SECONDS, actFileOf, firstRowSince, hitsKnown } from "../../src/faces/acts";
import { bodyActClock } from "../../src/faces/body-act";
import { gesturesAt } from "../../src/faces/gesture-cue";
import { carriedGlassOf, GLASS_ID } from "../../src/scenes/table/glasshold";
import type { BuiltVince, Shown } from "../../src/scenes/vince/built/man";
import { ownDrawnAt, SIPS, TELL_WORD } from "../../src/scenes/vince/built/played";
import { finiteMouth } from "../../src/sound/line-mouth";
import { nextLineTick, sirenDue, sirenStartTick } from "../../src/talk/system";

const hz = config.clock.tickHz, k = hz / config.clock.puppetStepHz;
const recent = Math.round(ACT_SECONDS * hz);
type PickSample = { local: readonly number[]; bite: number };
type Mark = "blocked" | "contact" | "swallow" | "return" | "cut" | "click-window";

// Only for a native draw. The stand-in's mouthThing and the world-space
// contact anchor cannot establish motion relative to the head.
export function pickSample(man: BuiltVince, drawn: Shown): PickSample | undefined {
  const p = man.head?.own, bite = drawn.face?.shapes.vince_toothpickBite;
  if (!p || p.node.name !== "toothpick" || p.heldBy !== null || !p.node.visible ||
      p.node.parent !== p.home || bite == null) return;
  return { local: p.node.position.toArray(), bite };
}

export function observe(w: World) {
  const s = w.men.Vince, log = w.sound.events;
  const { action, variant, actionSince: since, actionUntil: until } = s;
  const glass = w.things.list.find(g => g.id === GLASS_ID.Vince);
  const clip = `vince.action.sip.${variant + 1}`, sip = SIPS[clip];
  let last = since - 1, finished = false, opened = false;
  let prevPick: PickSample | undefined, prevStep = -1, contact = -1;

  return function sample(world: World, pick?: PickSample): { mark: Mark; tick: number; active: false; mouth?: readonly number[] } | null {
    const t = world.tick;
    if (finished) return null;
    const mark = (name: Mark) => ({ mark: name, tick: t, active: false as const });
    const stop = () => {
      finished = true;
      return mark(opened ? "cut" : "blocked");
    };
    if (world !== w || world.sound.events !== log || world.men.Vince !== s ||
        s.action !== action || s.actionSince !== since || s.variant !== variant || s.actionUntil !== until ||
        !Number.isSafeInteger(t) || t < since || t < last || t > last + 1 ||
        !w.game.started || w.game.over || w.ui.screen !== "seated" ||
        w.game.happenings.some(x => x.kind === "player_left") ||
        s.cut || s.lineId || s.faceLineId || s.lineUntil > t || (s.faceLineUntil ?? 0) > t ||
        w.talk.started.length || w.talk.speaking.length || sirenDue(w) || sirenStartTick(w) !== null ||
        (["Vince", "Sal", "Donnie"] as const).some(m => firstRowSince(w, m, t - 1, t) !== null) ||
        hitsKnown(w, "Vince", t, recent).length ||
        s.tells.includes(TELL_WORD) || s.tellSince[TELL_WORD] != null ||
        (s.tellUntil[TELL_WORD]?.until ?? -Infinity) > t - recent ||
        w.game.view?.seats.Vince.tellsShowing.includes(TELL_WORD) ||
        s.counter || s.catchMotion || s.gesture || s.carried.length || s.replacingPick) return stop();
    const mouth = s.headDrawn?.mouth;
    if (!finiteMouth(mouth)) return stop();
    const repeat = t === last;
    last = t;
    const clock = bodyActClock(w, "Vince", t, config);
    if (action === "idle") {
      if (!pick || !finiteMouth(pick.local) || !Number.isFinite(pick.bite) ||
          !finiteMouth(s.own?.toothpick) || (opened && !clock)) return stop();
      if (repeat) return null;
      const before = prevPick;
      prevPick = { local: [...pick.local], bite: pick.bite };
      if (!clock || clock.id !== "F1.28" || clock.since !== t || opened) return null;
      // Neither a head turn nor unrelated lip drift is evidence of a bite.
      if (!gesturesAt(w, "Vince", config).some(g => g.id === "F1.28" && g.since === t) ||
          !before || before.bite === pick.bite || !pick.local.some((v, i) => v !== before.local[i])) return stop();
      opened = true;
      return { ...mark("click-window"), mouth: [...mouth] };
    }
    if (action !== "sip" || !sip || actFileOf("F1.30")?.man !== "Vince" || t >= until || !glass ||
        glass.owner !== "Vince" || glass.data.broken || !w.things.list.includes(glass) ||
        typeof glass.data.fill !== "number" || !Number.isFinite(glass.data.fill) ||
        glass.data.fill <= 0 || glass.data.fill > 1) return stop();
    const d = ownDrawnAt(s, t, k);
    if (d.name !== clip || d.as !== "PLAYS" || d.step < prevStep || d.step > prevStep + 1) return stop();
    const held = carriedGlassOf(w, glass, t, k);
    if (!!held !== (d.step > sip.grab && d.step < sip.back)) return stop();
    if (repeat) return null;
    const entered = prevStep !== d.step;
    prevStep = d.step;
    if (!entered) return null;
    if (d.step === sip.top) {
      const back = t + (sip.back - sip.top) * k;
      if (opened || !held || glass.data.manSip === since || until < back ||
          (nextLineTick(w) ?? Infinity) < back) return stop();
      contact = t;
      opened = true;
      return { ...mark("contact"), mouth: [...mouth] };
    }
    if (d.step === sip.lowers) {
      if (!opened || t !== contact + (sip.lowers - sip.top) * k ||
          clock?.id !== "F1.30" || clock.since !== t || glass.data.manSip !== since ||
          !gesturesAt(w, "Vince", config).some(g => g.id === "F1.30" && g.since === t)) return stop();
      return mark("swallow"); // landmark within the same proposed piece, not a second start
    }
    if (d.step === sip.back) {
      if (!opened || t !== contact + (sip.back - sip.top) * k) return stop();
      finished = true;
      return mark("return");
    }
    return null;
  };
}

// Direction for the silent F1 rows, stored as curves, not runtime presets.
// The nine observer beats use the live layer's normal ease as their time
// unit. Body accents share the phase of the physical action. None asks for
// a mouth, eye aim, blink, head turn, line, or sound.
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

export function gestureValues(id, f, last, config) {
  const live = config.faces.live;
  const ease = Math.max(1, Math.round(live.lineEaseSeconds * config.faces.bakeHz));
  const time = f / ease, tail = (last - f) / ease;
  const pulse = (start, peak, hold, end) =>
    smooth(Math.min((time - start) / (peak - start), (end - time) / (end - hold), tail));
  const values = {};
  const up = live.browUpMix, pinch = live.temperMix;
  if (id === "F1.07") {
    // Sal dismisses the raise: a heavy, short frown, then the nose creases.
    const drop = pulse(0, 1, 1.25, 2.5), nose = pulse(.5, 1.5, 1.75, 3.5);
    values.browDownLeft = pinch.browDownLeft * drop;
    values.browDownRight = pinch.browDownRight * .85 * drop;
    values.noseSneerLeft = pinch.noseSneerLeft * nose;
    values.noseSneerRight = pinch.noseSneerRight * nose;
  } else if (id === "F1.09") {
    // Sal sees the loss: inner brow first, a rueful narrowing after it.
    // Out by tick 42: he can start naming the pot at tick 44.
    values.browInnerUp = up.browInnerUp * .8 * pulse(0, 1, 1.5, 3.25);
    values.eyeSquintLeft = pinch.eyeSquintLeft * pulse(.75, 1.75, 2, 3.5);
    values.eyeSquintRight = pinch.eyeSquintRight * pulse(.75, 1.75, 2, 3.5);
  } else if (id === "F1.37") {
    // Donnie winces at the beat. Squeeze then release, nose trailing.
    const wince = pulse(0, 1, 1.25, 2.75), nose = pulse(.25, 1.25, 1.5, 3.25);
    values.eyeSquintLeft = pinch.eyeSquintLeft * wince;
    values.eyeSquintRight = pinch.eyeSquintRight * wince;
    values.noseSneerLeft = pinch.noseSneerLeft * nose;
    values.noseSneerRight = pinch.noseSneerRight * nose;
  } else if (id === "F1.38") {
    // Impressed by trips or better: a cocked brow, the other follows less.
    values.browOuterUpLeft = up.browOuterUpLeft * pulse(.25, 1.5, 2.5, 4.5);
    values.browOuterUpRight = up.browOuterUpRight * .4 * pulse(1, 2, 2.5, 4);
  } else if (id === "F1.39") {
    // Without the radio his eyebrows chase two uneven notes, out of time.
    values.browOuterUpRight = up.browOuterUpRight * .8 * pulse(0, 1, 1.25, 3);
    values.browOuterUpLeft = up.browOuterUpLeft * .65 * pulse(1.75, 3.25, 3.5, 5.75);
  } else if (id === "F1.40") {
    // Two equal beats with the radio, the second one smaller.
    const beat = pulse(0, 1, 1.25, 2.5) + .65 * pulse(2.5, 3.5, 3.75, 5);
    values.browInnerUp = up.browInnerUp * .6 * beat;
    values.browOuterUpRight = up.browOuterUpRight * .35 * beat;
    values.browOuterUpLeft = up.browOuterUpLeft * .35 * beat;
  } else if (id === "F1.43") {
    // A quick, one-sided scoff at somebody's move.
    values.eyeSquintLeft = pinch.eyeSquintLeft * pulse(0, 1, 1.25, 2.75);
    values.noseSneerLeft = pinch.noseSneerLeft * pulse(0, 1, 1.75, 3.5);
    values.browOuterUpRight = up.browOuterUpRight * .7 * pulse(.5, 1.5, 2, 3.5);
  } else if (id === "F1.46") {
    // Fighting a yawn late in the night. Eye squeeze, then an effort to
    // look alert. No eyelid closure is substituted for an actual blink.
    const squeeze = pulse(0, 2, 3.25, 5);
    values.eyeSquintLeft = pinch.eyeSquintLeft * squeeze;
    values.eyeSquintRight = pinch.eyeSquintRight * squeeze;
    values.browInnerUp = up.browInnerUp * .75 * pulse(2.5, 4, 4.5, 6);
  } else if (id === "F1.36") {
    // The long look as the money goes: a slower, sustained double lift.
    const lift = pulse(.5, 2.25, 4, 6);
    values.browInnerUp = up.browInnerUp * lift;
    values.browOuterUpLeft = up.browOuterUpLeft * .8 * lift;
    values.browOuterUpRight = up.browOuterUpRight * .8 * lift;
  } else if (id === "F1.13") {
    // The three draws are steps 4, 11 and 18 of the *played* cigar clip.
    // The face spans 24 puppet steps, not the four draws of the source.
    const step = 24 * f / last;
    const puff = Math.max(...[4, 11, 18].map(at => smooth(1 - Math.abs(step - at) / 3.25)));
    values.eyeSquintLeft = pinch.eyeSquintLeft * .8 * puff;
    values.eyeSquintRight = pinch.eyeSquintRight * puff;
    values.browDownRight = pinch.browDownRight * .35 * puff;
  } else if (id === "F1.14") {
    // Glass moving down: squeeze of satisfaction, then the brow lifts.
    const easeOut = pulse(0, 1, 1.5, 3);
    values.eyeSquintLeft = pinch.eyeSquintLeft * easeOut;
    values.eyeSquintRight = pinch.eyeSquintRight * easeOut;
    values.browInnerUp = up.browInnerUp * .7 * pulse(.75, 2.5, 3, 5.75);
  } else if (id === "F1.15") {
    // Two lopsided notes and a small third as he shuffles.
    values.browOuterUpLeft = up.browOuterUpLeft * (.65 * pulse(0, 1, 1.25, 2) + .4 * pulse(3.5, 4.5, 4.75, 6));
    values.browOuterUpRight = up.browOuterUpRight * .58 * pulse(1.5, 2.5, 2.75, 4);
  } else if (id === "F1.28") {
    // Two small, asymmetric pinches when the toothpick is free to move.
    const click = pulse(.25, 1.25, 1.5, 2.5) + .75 * pulse(2.5, 3.5, 3.75, 5);
    values.noseSneerRight = pinch.noseSneerRight * click;
    values.eyeSquintRight = pinch.eyeSquintRight * .68 * click;
  } else if (id === "F1.30") {
    const swallow = pulse(0, 1.25, 1.75, 3.75);
    values.eyeSquintLeft = pinch.eyeSquintLeft * .85 * swallow;
    values.eyeSquintRight = pinch.eyeSquintRight * .85 * swallow;
    values.browInnerUp = up.browInnerUp * .36 * pulse(1, 2.25, 2.75, 5);
  } else if (id === "F1.44") {
    // Follow each of the six knocks. Alternate the emphasis like his fingers.
    for (let i = 0; i < 6; i++) {
      const at = Math.round((.12 + i * .13) * last);
      const tap = smooth(1 - Math.abs(f - at) / (.085 * last));
      const name = i % 2 ? "browOuterUpRight" : "browOuterUpLeft";
      values[name] = Math.max(values[name] ?? 0, up[name] * .36 * tap);
    }
  }
  return values;
}

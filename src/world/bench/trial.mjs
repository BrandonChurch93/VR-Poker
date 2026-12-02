// A light tried on one page, for the bench's own stills only (heads.mjs, still.mjs --trial). Nothing of it is in
// config/look.json or in src/world/lights.ts: the page's live lights are changed after the page has loaded, and the
// change is gone when the page closes. A trial is JSON:
//   { "wide":   { "strength": 0.764, "angleDegrees": 89, "softness": 0.1, "shadow": false },
//     "bounce": 0.5,     the lamp's bounce stand-in times this
//     "fill":   4,       the live fill times this
//     "hide":   ["sal", "vince", "donnie"] }   every thing whose name starts with one of these is not drawn
// `wide` is a twin of the bake's wide light for what moves: a copy of the lamp's own light at the bulb, as wide as
// three.js lets a cone be, that does not fall with distance (`strength` is then the light that falls on a surface
// facing it: the bake's wide light is a plain bulb's light 2.5 m away at half the lamp's weight, 0.5 x 2.4 x 3.98
// candela / 2.5^2 = 0.764). It dims and goes out with the lamp. With "shadow": true it has a shadow picture of its own.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const lampGroup = JSON.parse(readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../../config/look.json"), "utf8")).lightGroups.lamp;
/** The lamp's own light at its full level, in candela: the wide light dims and goes out with it. */
const lampFull = lampGroup.baked * lampGroup.candelaPerBaked;

/**
 * Whether the game's own wide light (world.light.lamp-wide) stays lit in a try of men.mjs. It goes dark only when
 * a try says `"ownWide": false`, so that the try's wide light stands in its place and not on top of it. A try that
 * does not say the word, and a try with `"built": true` (the page's own lights as they are), change nothing.
 */
export const ownWideShown = (trial) => trial?.built === true || trial?.ownWide !== false;

export const applyTrial = (page, trial) =>
  page.evaluate(({ trial, lampFull }) => {
    const lights = window.vrPokerWorld.lights;
    if (!lights) throw new Error("The page has no live lights to try a light on.");
    const group = lights.group;
    const named = (name) => group.children.find((o) => o.name === name);
    const done = {};
    if (trial.wide) {
      const lamp = lights.lamp;
      const wide = lamp.clone();
      wide.name = "bench.trial.wide";
      wide.angle = ((trial.wide.angleDegrees ?? 89) * Math.PI) / 180;
      wide.penumbra = trial.wide.softness ?? 0.1;
      wide.decay = 0;
      wide.distance = 0;
      wide.intensity = trial.wide.strength;
      wide.castShadow = trial.wide.shadow === true;
      if (wide.castShadow) wide.shadow.focus = 1;
      group.add(wide, wide.target);
      // It follows the lamp's own light: same place, straight down from it, set again before every drawing.
      const follow = () => {
        wide.intensity = trial.wide.strength * (lamp.intensity / lampFull);
        wide.position.copy(lamp.position);
        wide.target.position.copy(lamp.target.position);
        wide.updateMatrixWorld(true);
        wide.target.updateMatrixWorld(true);
      };
      let top = group;
      while (top.parent) top = top.parent;
      const before = top.onBeforeRender;
      top.onBeforeRender = function (...given) {
        follow();
        return before.apply(this, given);
      };
      done.wide = { strength: wide.intensity, angleDegrees: (wide.angle * 180) / Math.PI, softness: wide.penumbra, shadow: wide.castShadow };
    }
    for (const [key, name] of [["bounce", "world.light.lamp-bounce"], ["fill", "world.light.fill"]]) {
      if (trial[key] === undefined) continue;
      const light = named(name);
      light.color.multiplyScalar(trial[key]);
      light.groundColor.multiplyScalar(trial[key]);
      done[key] = trial[key];
    }
    if (trial.hide) {
      // For a still of the room alone (the band's ends behind the men): the page's own things, switched off by name.
      let top = group;
      while (top.parent) top = top.parent;
      done.hidden = [];
      top.traverse((o) => {
        if (o.visible && o.name && trial.hide.some((start) => o.name.startsWith(start)) && !done.hidden.some((n) => o.name.startsWith(n + "."))) {
          o.visible = false;
          done.hidden.push(o.name);
        }
      });
    }
    return done;
  }, { trial, lampFull });

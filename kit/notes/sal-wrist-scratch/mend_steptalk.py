# The scratch edit of the talk's mend: stepFaceAt and the step's quiet read are handed the talk as it stood on the step.
import shutil
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
o1 = '''      /** His face as it stood on his body's last step, `gone` ticks ago, on the row his body plays. */
      const stepFaceAt = (gone: number): Face => {
        const toldThen = faceBodyOf(s, safeTick - gone, safeWorld.seed, SAL, c, man.stepped);
        return sanitizeFace(
          faceAt({
            man: "Sal",
            world: faceShift === 0 ? safeWorld : { ...safeWorld, men: { ...safeWorld.men, Sal: shiftManTicks(safeWorld.men.Sal, faceShift) } },
'''
n1 = '''      /** The world his step's face is read from: this tick's, with the talk as it stood on his step (steptalk.ts; B2905 (C)). */
      const stepWorldAt = (gone: number): Readonly<FaceWorld> => {
        const told = { ...safeWorld, talk: { ...safeWorld.talk, speaking: speakingOnStep(safeWorld.talk.speaking, safeWorld.men, safeTick - gone, safeTick) } };
        return faceShift === 0 ? told : { ...told, men: { ...told.men, Sal: shiftManTicks(told.men.Sal, faceShift) } };
      };
      /** His face as it stood on his body's last step, `gone` ticks ago, on the row his body plays. */
      const stepFaceAt = (gone: number): Face => {
        const toldThen = faceBodyOf(s, safeTick - gone, safeWorld.seed, SAL, c, man.stepped);
        return sanitizeFace(
          faceAt({
            man: "Sal",
            world: stepWorldAt(gone),
'''
assert s.count(o1) == 1
s = s.replace(o1, n1)
o2 = '''            quietShapes = quietRead(
              faceShift === 0 ? safeWorld : { ...safeWorld, men: { ...safeWorld.men, Sal: shiftManTicks(safeWorld.men.Sal, faceShift) } },
              faceTick - gone,
'''
n2 = '''            quietShapes = quietRead(
              stepWorldAt(gone),
              faceTick - gone,
'''
assert s.count(o2) == 1
s = s.replace(o2, n2)
o3 = 'import type { ShopServe, Thing } from "../../../core/world";\n'
n3 = o3 + 'import { speakingOnStep } from "./steptalk";\n'
assert s.count(o3) == 1
s = s.replace(o3, n3)
open(p, "w").write(s)
shutil.copy("/tmp/zz/steptalk.ts", "src/scenes/sal/built/steptalk.ts")

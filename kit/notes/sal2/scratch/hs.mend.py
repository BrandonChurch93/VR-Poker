p='/home/user/workspace/vr/src/scenes/sal/puppet/drawnhead.ts'; s=open(p).read()
old="""/**
 * `sum`: his head on the tick asked. `next`: his head on the tick after `tick`, from the state of `tick` (left out:
 * `sum` asked for the tick after, which is short where the state says his action ends there; see Sal's).
 */
export const withHeadDrawn = (
  system: System,
  man: keyof World["men"],
  sum: HeadDrawnSum,
  next?: HeadDrawnSum,
  size?: HeadDrawnSize,
): System => {"""
new="""/**
 * THE KEEPING (the lead's B3739, B3773, Dec 8, 2026), the wrapper's last argument, left out by default.
 * `forHisTick`: a sum is kept for the tick of the man's state it is of, until his next step, and not let go
 * when the world's tick goes on. The table steps before the men and the shop after them, so without it the sum
 * of his state's tick t+1 that the shop asked in the step from t is made again when the table asks it in the step
 * from t+1 (MEASURED on f4a01da7, night.first seeds 2 and 1987, 40,000 ticks: 12 such a seed, each second sum the
 * same as the first to the last bit). Nothing is kept from one tick of his state to the next.
 *
 * What it gives up, and why the game's lines do not give it until their owners say so: a sum asked by a system
 * that steps after the men is made of a world in which the systems after that one (the talk, after the shop)
 * have not stepped, and with the keeping the table's read in the next step gets that sum, not one made of the
 * whole world of the tick. It is one object, read each time a sum would be let go.
 */
export interface HeadDrawnKeep {
  readonly forHisTick: boolean;
}

/**
 * `sum`: his head on the tick asked. `next`: his head on the tick after `tick`, from the state of `tick` (left out:
 * `sum` asked for the tick after, which is short where the state says his action ends there; see Sal's).
 * `keep`: see `HeadDrawnKeep`; left out, a sum is kept for the engine's step it was asked in, as before.
 */
export const withHeadDrawn = (
  system: System,
  man: keyof World["men"],
  sum: HeadDrawnSum,
  next?: HeadDrawnSum,
  size?: HeadDrawnSize,
  keep?: HeadDrawnKeep,
): System => {"""
assert old in s; s=s.replace(old,new)
old="""    // The kept sums are let go when his state or the world has gone a tick on since they were made.
    const settle = (): void => {
      if (k.stale || k.sumOf !== k.tick || k.sumOn !== world.tick) {"""
new="""    // The kept sums are let go when his state or the world has gone a tick on since they were made; with the
    // keeping (`keep.forHisTick`), only when his state has.
    const settle = (): void => {
      if (
        k.stale ||
        k.sumOf !== k.tick ||
        (k.sumOn !== world.tick && !keep?.forHisTick)
      ) {"""
assert old in s; s=s.replace(old,new)
open(p,'w').write(s)

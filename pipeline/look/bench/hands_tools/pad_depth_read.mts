// A read of hands_unit_twentyfive's, never committed: how deep the thumb's pad lies in the top card's face today, by the
// same measure tests/hands.fan-hold.test.ts binds (0 to 0.5 mm), on the standing files. No draw, nothing changed.
const R = `${process.cwd()}/`;
const { cardsAt, loadClay, measure, PLAYER_FAN_STEP } = await import(`${R}pipeline/look/bench/hands_tools/hold_fit`);
const { gripFor, FAN_HOLD_WIDE_STEP } = await import(`${R}src/hands/grips`);
const step = Number(process.argv[2] ?? PLAYER_FAN_STEP);
const fan = (count: number, st: number) => ({ id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count, step: st });
console.log(`the player's step ${PLAYER_FAN_STEP}, the wide hold's ${FAN_HOLD_WIDE_STEP}; read at ${step}`);
for (const side of ["left", "right"] as const) for (const tier of ["rough", "film"] as const) {
  const clay = await loadClay(side, tier); const out: string[] = [];
  for (let n = 1; n <= 5; n++) { const up = gripFor(side, fan(n, step)).up!; const m = measure(clay, up.curl, 0, 0, cardsAt(up.thingInHand, n, step)); out.push(`${n}: ${(m.top["thumb pad"] * 1000).toFixed(2)} (${m.overTop["thumb pad"]} points over it; under-cards ${(m.front["thumb pad"] * 1000).toFixed(2)})`); }
  console.log(`${side} ${tier}, the pad in the top card's face, mm, by the count of cards: ${out.join("; ")}`);
}

import { coinsStep as original } from "../../src/shop/coins.ts";
export * from "../../src/shop/coins.ts";
export function coinsStep(...args) {
  const result = original(...args);
  const [, tick, mem, free] = args;
  globalThis.coinSample = {tick, free, hit: [...mem.hit.keys()], ask: [...result.ask]};
  return result;
}

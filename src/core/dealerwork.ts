// Shared by the shop, the dealer's puppet and the game's hands gate. A
// reach can be abandoned; once Sal touches the item he must put it away.
export const CLEARING = { touchTicks: 48, restTicks: 228 } as const;

export function clearingAt(takeOff: { since: number } | null | undefined, tick: number): boolean {
  if (!takeOff) return false;
  const age = tick - takeOff.since;
  return age >= CLEARING.touchTicks && age < CLEARING.restTicks;
}

// Standing pat is a nod or a knock, not a deal. The two draw actions
// have different arguments: [seat, count] for others and [count] for Sal.
export function dealsCards(order: { action?: string; args?: readonly (string | number)[] }): boolean {
  if (order.action === "deal") return true;
  if (order.action === "deal the draw") return Number(order.args?.[1]) > 0;
  return order.action === "dealer draws" && Number(order.args?.[0]) > 0;
}

// Only observe the isolated diagnostic's post-step bench call, not a production import.
export function resolve(name, context, next) {
  if (context.parentURL?.endsWith("/seat.probe.ts") && name === "../../src/hands/bench")
    return next(new URL("./observe.ts", import.meta.url).href, context);
  return next(name, context);
}

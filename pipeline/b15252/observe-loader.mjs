export function resolve(name,context,next) {
  if (context.parentURL?.endsWith("/wrist.probe.ts") && name === "../../src/ui/words3d")
    return next(new URL("./observe.ts",import.meta.url).href,context);
  return next(name,context);
}

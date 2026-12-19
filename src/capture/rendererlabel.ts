// The debug label belongs to a WebGL context, not to a frame. Querying it can
// block on the GPU even when the caller only wants the current tier from info().
interface RendererContext {
  isContextLost(): boolean;
  getExtension(name: "WEBGL_debug_renderer_info"): { readonly UNMASKED_RENDERER_WEBGL: number } | null;
  getParameter(name: number): unknown;
}

export const createRendererLabel = (gl: RendererContext) => {
  let label: string | undefined;
  const reset = () => { label = undefined; };
  const read = (): string => {
    // Loss can precede the canvas event. Never retain a value across it.
    if (gl.isContextLost()) {
      reset();
      return "unknown";
    }
    if (label !== undefined) return label;
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    const value = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : "unknown";
    if (gl.isContextLost() || value == null) return "unknown";
    label = String(value);
    return label;
  };
  return { read, reset };
};

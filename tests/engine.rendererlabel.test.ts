import { describe, expect, it, vi } from "vitest";
import { createRendererLabel } from "../src/capture/rendererlabel";

const context = () => ({
  isContextLost: vi.fn(() => false),
  getExtension: vi.fn((_name: string): { UNMASKED_RENDERER_WEBGL: number } | null => ({ UNMASKED_RENDERER_WEBGL: 0x9246 })),
  getParameter: vi.fn((_name: number): string | null => "first"),
});

describe("the renderer label in stage info", () => {
  it("queries only on demand and only once per context, even under repeated stats reads", () => {
    const a = context(), b = context();
    const first = createRendererLabel(a), second = createRendererLabel(b);
    expect(a.getExtension).not.toHaveBeenCalled();
    expect(a.getParameter).not.toHaveBeenCalled();
    for (let i = 0; i < 200; i++) expect(first.read()).toBe("first");
    expect(a.getExtension).toHaveBeenCalledExactlyOnceWith("WEBGL_debug_renderer_info");
    expect(a.getParameter).toHaveBeenCalledExactlyOnceWith(0x9246);
    b.getParameter.mockReturnValue("second");
    expect(second.read()).toBe("second");
    expect(first.read()).toBe("first");
  });

  it("respects a disabled debug extension, then asks again on restoration", () => {
    const gl = context(), label = createRendererLabel(gl);
    gl.getExtension.mockReturnValueOnce(null);
    expect([label.read(), label.read()]).toEqual(["unknown", "unknown"]);
    expect(gl.getParameter).not.toHaveBeenCalled();
    label.reset();
    expect(label.read()).toBe("first");
    expect(gl.getExtension).toHaveBeenCalledTimes(2);
  });

  it("forgets the old device before the loss event and does not query while lost", () => {
    const gl = context(), label = createRendererLabel(gl);
    expect(label.read()).toBe("first");
    gl.isContextLost.mockReturnValue(true);
    expect([label.read(), label.read()]).toEqual(["unknown", "unknown"]);
    expect(gl.getExtension).toHaveBeenCalledTimes(1);
    expect(gl.getParameter).toHaveBeenCalledTimes(1);
    gl.isContextLost.mockReturnValue(false);
    gl.getParameter.mockReturnValue("restored");
    expect(label.read()).toBe("restored");
    expect(gl.getParameter).toHaveBeenCalledTimes(2);
  });

  it("does not save a null or a result returned during context loss", () => {
    const gl = context(), label = createRendererLabel(gl);
    gl.getParameter.mockReturnValueOnce(null);
    expect(label.read()).toBe("unknown");
    gl.getParameter.mockImplementationOnce(() => {
      gl.isContextLost.mockReturnValue(true);
      return "discarded";
    });
    expect(label.read()).toBe("unknown");
    gl.isContextLost.mockReturnValue(false);
    expect(label.read()).toBe("first");
    expect(gl.getParameter).toHaveBeenCalledTimes(3);
  });
});

import { describe, expect, it } from "vitest";
import { currentVariant } from "../../src/page/page";

describe("the phone page's colours (D36)", () => {
  it("follows the system until the switch is used", () => {
    const root = { dataset: {} } as HTMLElement;
    expect(currentVariant(root, false)).toBe("dark");
    expect(currentVariant(root, true)).toBe("light");
    root.dataset.variant = "dark";
    expect(currentVariant(root, true)).toBe("dark");
  });
});

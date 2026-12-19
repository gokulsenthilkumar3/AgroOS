import { describe, expect, it } from "vitest";
import { canReadModule, canWriteModule } from "./module-policy";

describe("module record policy", () => {
  it("lets customers read commerce without managing catalogue records", () => {
    expect(canReadModule("CUSTOMER", "marketplace")).toBe(true);
    expect(canWriteModule("CUSTOMER", "marketplace")).toBe(false);
  });

  it("lets accountants manage finance but not crop operations", () => {
    expect(canWriteModule("ACCOUNTANT", "finance")).toBe(true);
    expect(canWriteModule("ACCOUNTANT", "crops")).toBe(false);
  });

  it("keeps support access read-only", () => {
    expect(canReadModule("SUPPORT_AGENT", "administration")).toBe(true);
    expect(canWriteModule("SUPPORT_AGENT", "administration")).toBe(false);
  });
});

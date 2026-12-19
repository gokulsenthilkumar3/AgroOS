import { describe, expect, it } from "vitest";
import { can, isOrganisationRole, isRole, permissionsFor, roleLabels, roles } from "./roles";

describe("role policies", () => {
  it("allows owners to delete farms", () => expect(can("OWNER", "farm:delete")).toBe(true));
  it("denies viewers mutations", () => expect(can("VIEWER", "farm:write")).toBe(false));
  it("keeps customer permissions separate from farm records", () => {
    expect(permissionsFor("CUSTOMER")).toContain("order:read");
    expect(permissionsFor("CUSTOMER")).not.toContain("farm:read");
  });
  it("uses manager as the only farm-manager authority", () => {
    expect(roleLabels.MANAGER).toBe("Farm manager");
    expect(roles).not.toContain("FARM_MANAGER");
  });
  it("validates known roles and rejects client-invented roles", () => {
    expect(isRole("SPECIALIST")).toBe(true);
    expect(isRole("FARM_MANAGER")).toBe(false);
  });
  it("keeps platform grants out of organisation role assignment", () => {
    expect(isOrganisationRole("MANAGER")).toBe(true);
    expect(isOrganisationRole("PLATFORM_ADMIN")).toBe(false);
  });
});

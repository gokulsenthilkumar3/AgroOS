import { describe, expect, it } from "vitest";
import { getNavigationForRole } from "./farm-workspace-shell";

const labelsFor = (role: string) =>
  getNavigationForRole(role).flatMap((group) => group.items.map((item) => item.label));

describe("farm workspace navigation", () => {
  it("gives customers a focused commerce and service navigation", () => {
    expect(labelsFor("CUSTOMER")).toEqual([
      "Home",
      "Shop",
      "Orders",
      "Services",
      "Notifications",
      "Account",
    ]);
  });

  it("shows organisation owners the complete management navigation", () => {
    const labels = labelsFor("OWNER");

    expect(labels).toContain("Farms");
    expect(labels).toContain("Team");
    expect(labels).toContain("Billing");
    expect(labels).toContain("Integrations");
    expect(labels).toContain("Administration");
  });

  it("does not expose privileged management destinations to operators", () => {
    const labels = labelsFor("OPERATOR");

    expect(labels).toContain("Tasks");
    expect(labels).toContain("Settings");
    expect(labels).not.toContain("Team");
    expect(labels).not.toContain("Billing");
    expect(labels).not.toContain("Administration");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  demoIdentities,
  getDemoIdentityByRole,
  getDemoIdentityBySession,
  isDemoAuthEnabled,
} from "@/lib/demo-auth";

describe("demo authentication identities", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("provides every principal product role", () => {
    expect(demoIdentities.map((identity) => identity.role)).toEqual(expect.arrayContaining([
      "PLATFORM_ADMIN",
      "SUPPORT_AGENT",
      "OWNER",
      "MANAGER",
      "SPECIALIST",
      "OPERATOR",
      "ACCOUNTANT",
      "CUSTOMER",
      "VIEWER",
    ]));
  });

  it("defaults local demo sign-in to the farm manager", () => {
    expect(getDemoIdentityByRole(undefined)?.role).toBe("MANAGER");
    expect(getDemoIdentityBySession("demo-farm-manager")?.roleKey).toBe("manager");
  });

  it("rejects unknown role and session values", () => {
    expect(getDemoIdentityByRole("super-user")).toBeNull();
    expect(getDemoIdentityBySession("unknown-session")).toBeNull();
  });

  it("can be disabled locally", () => {
    vi.stubEnv("DEMO_AUTH_ENABLED", "false");
    expect(isDemoAuthEnabled()).toBe(false);
  });

  it("is always disabled in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DEMO_AUTH_ENABLED", "true");
    expect(isDemoAuthEnabled()).toBe(false);
  });
});

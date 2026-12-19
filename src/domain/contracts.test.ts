import { describe, expect, it } from "vitest";
import {
  apiProblemSchema,
  cursorRequestSchema,
  idempotencyKeySchema,
  providerEnvelope,
  sessionContextSchema,
} from "./contracts";
import { z } from "zod";

describe("public API contracts", () => {
  it("applies bounded pagination defaults", () => {
    expect(cursorRequestSchema.parse({})).toEqual({ limit: 25 });
    expect(cursorRequestSchema.safeParse({ limit: 101 }).success).toBe(false);
  });

  it("rejects weak idempotency keys", () => {
    expect(idempotencyKeySchema.safeParse("short").success).toBe(false);
    expect(idempotencyKeySchema.parse("checkout:customer-1:2026-09-27")).toContain("checkout");
  });

  it("does not accept client-invented roles in session context", () => {
    const valid = { userId: "u1", organisationId: "o1", role: "MANAGER", permissions: ["farm:read"] };
    expect(sessionContextSchema.safeParse(valid).success).toBe(true);
    expect(sessionContextSchema.safeParse({ ...valid, role: "SUPERUSER" }).success).toBe(false);
  });

  it("requires RFC 7807 metadata and a correlation id", () => {
    expect(apiProblemSchema.safeParse({ title: "Denied", status: 403, detail: "No access", code: "FORBIDDEN" }).success).toBe(false);
  });

  it("labels sandbox provider data", () => {
    const schema = providerEnvelope(z.object({ temperature: z.number() }));
    const result = schema.parse({
      data: { temperature: 28 },
      provider: { provider: "agroos-weather-sandbox", observedAt: new Date().toISOString(), mode: "sandbox" },
    });
    expect(result.provider.mode).toBe("sandbox");
    expect(result.provider.stale).toBe(false);
  });
});

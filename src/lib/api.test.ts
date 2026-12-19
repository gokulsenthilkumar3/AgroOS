import { describe, expect, it } from "vitest";
import { apiError, apiSuccess, correlationId } from "./api";

describe("API responses", () => {
  it("preserves a valid caller correlation id", () => {
    const request = new Request("http://localhost/api/v1/farms", { headers: { "x-correlation-id": "request-12345678" } });
    expect(correlationId(request)).toBe("request-12345678");
  });

  it("replaces malformed correlation ids", () => {
    const value = correlationId(new Request("http://localhost", { headers: { "x-correlation-id": "bad value" } }));
    expect(value).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("returns problem details without public caching", async () => {
    const response = apiError(403, "FORBIDDEN", "This action is not allowed.");
    expect(response.status).toBe(403);
    expect(response.headers.get("content-type")).toContain("application/problem+json");
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toMatchObject({ code: "FORBIDDEN", status: 403 });
  });

  it("marks authenticated success responses private", () => {
    expect(apiSuccess({ ok: true }).headers.get("cache-control")).toBe("private, no-store");
  });
});

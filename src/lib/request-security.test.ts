import { describe, expect, it } from "vitest";
import { parseIfMatch, verifyMutationRequest } from "./request-security";

function request(headers: Record<string, string>) {
  return new Request("http://localhost/api/v1/orders", { method: "POST", headers });
}

describe("mutation request security", () => {
  it("accepts matching origin and CSRF tokens", () => {
    expect(verifyMutationRequest(request({ host: "localhost", origin: "http://localhost", cookie: "agroos_csrf=same", "x-csrf-token": "same" }))).toEqual({ ok: true });
  });

  it("rejects cross-origin mutations before checking CSRF", () => {
    expect(verifyMutationRequest(request({ host: "localhost", origin: "https://attacker.test" }))).toMatchObject({ ok: false, code: "ORIGIN_REJECTED" });
  });

  it("rejects missing and mismatched CSRF tokens", () => {
    expect(verifyMutationRequest(request({ host: "localhost" }))).toMatchObject({ ok: false, code: "CSRF_REJECTED" });
    expect(verifyMutationRequest(request({ host: "localhost", cookie: "agroos_csrf=a", "x-csrf-token": "b" }))).toMatchObject({ ok: false, code: "CSRF_REJECTED" });
  });

  it("requires idempotency for financial and stock writes", () => {
    const base = { host: "localhost", cookie: "agroos_csrf=same", "x-csrf-token": "same" };
    expect(verifyMutationRequest(request(base), { requireIdempotencyKey: true })).toMatchObject({ ok: false, code: "IDEMPOTENCY_KEY_REQUIRED" });
    expect(verifyMutationRequest(request({ ...base, "idempotency-key": "checkout:customer-1:attempt-01" }), { requireIdempotencyKey: true })).toMatchObject({ ok: true });
  });

  it("parses optimistic concurrency versions", () => {
    expect(parseIfMatch(request({ "if-match": 'W/"4"' }))).toBe(4);
    expect(parseIfMatch(request({ "if-match": "invalid" }))).toBeNull();
  });
});

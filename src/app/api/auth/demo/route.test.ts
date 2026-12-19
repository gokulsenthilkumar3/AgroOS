import { afterEach, describe, expect, it, vi } from "vitest";
import { CSRF_COOKIE, SESSION_COOKIE } from "@/lib/auth";
import { POST } from "@/app/api/auth/demo/route";
import { demoIdentities } from "@/lib/demo-auth";

function request(role = "manager", origin = "http://127.0.0.1:3000") {
  return new Request("http://127.0.0.1:3000/api/auth/demo", {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      host: "127.0.0.1:3000",
      origin,
    },
    body: new URLSearchParams({ role }),
  });
}

describe("demo login route", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("establishes both the session and browser-readable CSRF cookies", async () => {
    const response = await POST(request("customer"));

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/dashboard");
    expect(response.cookies.get(SESSION_COOKIE)).toMatchObject({ value: "demo-customer", httpOnly: true });
    expect(response.cookies.get(CSRF_COOKIE)?.value).toBeTruthy();
    expect(response.cookies.get(CSRF_COOKIE)?.httpOnly).toBe(false);
  });

  it.each(demoIdentities)("signs in the $role workspace persona", async (identity) => {
    const response = await POST(request(identity.roleKey));
    expect(response.status).toBe(303);
    expect(response.cookies.get(SESSION_COOKIE)?.value).toBe(identity.sessionValue);
  });

  it("rejects an unknown role", async () => {
    const response = await POST(request("root"));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ error: { code: "INVALID_DEMO_ROLE" } });
  });

  it("rejects cross-origin login submissions", async () => {
    const response = await POST(request("manager", "https://attacker.example"));
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({ error: { code: "ORIGIN_REJECTED" } });
  });

  it("is unavailable when demo authentication is disabled", async () => {
    vi.stubEnv("DEMO_AUTH_ENABLED", "false");
    const response = await POST(request());
    expect(response.status).toBe(404);
  });
});

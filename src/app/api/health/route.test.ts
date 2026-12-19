import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

describe("service health", () => {
  it("identifies the AgroOS web service without allowing response caching", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toMatchObject({
      status: "ok",
      service: "agroos",
      fingerprint: "agroos-web-v1",
    });
  });
});

import type { FullConfig } from "@playwright/test";

export default async function assertAgroOSServer(config: FullConfig) {
  const baseURL = config.projects[0]?.use.baseURL;
  if (typeof baseURL !== "string") throw new Error("Playwright needs an AgroOS baseURL.");

  const response = await fetch(new URL("/api/health", baseURL));
  if (!response.ok) throw new Error(`AgroOS health check failed with ${response.status}.`);

  const health = await response.json() as { service?: string; fingerprint?: string };
  if (health.service !== "agroos" || health.fingerprint !== "agroos-web-v1") {
    throw new Error(`Refusing to test an unrelated service at ${baseURL}. Expected the AgroOS service fingerprint.`);
  }
}
